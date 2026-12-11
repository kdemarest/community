// Calls a model through Claude Code on Ken's subscription: claude -p, no tools, no settings, no MCP,
// our own system prompt. No API charges, but it counts against his usage limits. Used by the tools
// that ask a model to write (author.js, canon.js, prose.js).
//   const { ask, pool, jsonBlock } = require("./claude.js");
//   await ask("sonnet", system, user, meta, opts) -> { text, cost (US dollars at API prices), usage, seconds, toolCalls }
//     meta (optional): { role ('author', 'actor', 'director' or 'tool'), reason (an offer, a callback and its
//     watch, a conversation turn...), quest, person, day, at (game time) }, for the ledger
//     opts (optional): { tools: ["Grep", "Read"], cwd }: Claude Code's own tools, only these, in cwd; without
//     it, none. toolCalls: each [{ name, input, resultChars, refused }] the model made, in order.
//   LEDGER: every call's line, appended to .cache/models.jsonl (not tracked; tools/ledger.js reports it)
//   await pool(jobs, n): runs async jobs (functions), n at a time, results in order
//   jsonBlock(text, what): the one ```json block in a model's answer, parsed; throws, naming what, if none
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

// The ledger of model calls (Quests.md, "Model calls"; Ken, 6 Dec 2026): if quests call the models too
// often, they must be simplified, so every call is counted. A game role (author, actor, director) over
// BUDGET_PER_HOUR in the last hour is warned of loudly; nothing is stopped.
const LEDGER = path.join(__dirname, "..", ".cache", "models.jsonl");
const BUDGET_PER_HOUR = 6;	// US dollars at API prices, per hour of play (Ken, 6 Dec 2026)
const ROLES = ["author", "actor", "director", "tool"];

function record(modelName, meta, j, seconds) {
    const u = j.usage;
    if (!u || u.input_tokens === undefined || u.output_tokens === undefined) throw new Error(`claude -p --model ${modelName}: no usage in its answer, so the ledger can't count it: ${JSON.stringify(u)}`);
    const line = {
        when: new Date().toISOString(), role: meta.role, reason: meta.reason, quest: meta.quest || null, person: meta.person || null,
        day: meta.day === undefined ? null : meta.day, at: meta.at === undefined ? null : meta.at,	// game time, for game roles; a tool has none
        model: modelName, in: u.input_tokens, cacheRead: u.cache_read_input_tokens || 0, cacheWrite: u.cache_creation_input_tokens || 0,	// 0: no cache used
        out: u.output_tokens, cost: j.total_cost_usd, seconds
    };
    fs.mkdirSync(path.dirname(LEDGER), { recursive: true });
    fs.appendFileSync(LEDGER, JSON.stringify(line) + "\n");
    if (line.role === "tool") return;
    const spent = spentLastHour(readLedger(), Date.now());
    if (spent > BUDGET_PER_HOUR) console.warn(`\n*** MODEL BUDGET: $${spent.toFixed(2)} spent by the game's models in the last hour, over the $${BUDGET_PER_HOUR} budget (tools/ledger.js says on what) ***\n`);
}

// What the game's models (not the tools) cost in the hour before now (ms).
function spentLastHour(lines, now) {
    return lines.filter(l => l.role !== "tool" && Date.parse(l.when) >= now - 3600 * 1000).reduce((s, l) => s + l.cost, 0);
}

function readLedger() {
    if (!fs.existsSync(LEDGER)) return [];	// no call made yet on this device: an empty ledger
    return fs.readFileSync(LEDGER, "utf8").split("\n").filter(x => x).map((x, i) => {
        try { return JSON.parse(x); } catch (e) { throw new Error(`${LEDGER}, line ${i + 1}, doesn't parse: ${e.message}`, { cause: e }); }
    });
}

function ask(modelName, system, user, meta, opts) {
    opts = opts || { tools: [] };	// optional: most calls only write
    // meta is optional for the tools: a call without it is the running tool's own, named after its script.
    meta = meta || { role: "tool", reason: path.basename(process.argv[1] || "node") };
    if (!ROLES.includes(meta.role)) throw new Error(`ask: meta.role "${meta.role}" isn't one of ${ROLES.join(", ")}`);
    if (!meta.reason) throw new Error("ask: meta.reason says why the model is called (the ledger needs it)");
    return new Promise((resolve, reject) => {
        // The system prompt goes through a file, removed when the call ends: Linux caps one argument at
        // 128 KiB (E2BIG), and the author's (the whole town) is longer. One path for every call (Ken, 6 Dec 2026).
        const file = path.join(require("os").tmpdir(), `community-system-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.txt`);
        fs.writeFileSync(file, system);
        // stream-json, so the tools it used can be reported; its last line is the result, as json would give it.
        // Only the tools named, and only in cwd: Claude Code lets the reading tools work in its own folder
        // unasked, and dontAsk refuses whatever would need a yes, such as a read outside it. (Naming them in
        // --allowedTools too would let them read anywhere: it did, 10 Dec 2026.)
        if (opts.tools.length && !opts.cwd) throw new Error("ask: tools need opts.cwd, the folder they may work in");
        const args = ["-p", "--model", modelName, "--tools", opts.tools.join(","), "--strict-mcp-config", "--setting-sources", "",
            "--no-session-persistence", "--disable-slash-commands", "--system-prompt-file", file, "--output-format", "stream-json", "--verbose",
            ...(opts.tools.length ? ["--permission-mode", "dontAsk"] : [])];
        const started = Date.now();
        const proc = spawn("claude", args, { stdio: ["pipe", "pipe", "pipe"], cwd: opts.cwd || process.cwd() });
        let out = "", err = "";
        proc.stdout.on("data", d => out += d);
        proc.stderr.on("data", d => err += d);
        proc.on("error", e => { if (fs.existsSync(file)) fs.unlinkSync(file); reject(e); });	// claude never started: close may not come
        proc.on("close", code => {
            if (fs.existsSync(file)) fs.unlinkSync(file);	// error may have removed it already
            let lines;
            try { lines = out.split("\n").filter(x => x.trim()).map(x => JSON.parse(x)); } catch (e) {
                return reject(new Error(`claude -p --model ${modelName} exited ${code} without JSON lines: ${(err || out).slice(0, 500)}`));
            }
            const j = lines.filter(x => x.type === "result").pop();
            if (!j) return reject(new Error(`claude -p --model ${modelName} exited ${code} with no result line: ${(err || out).slice(-500)}`));
            const blocks = (type, role) => lines.filter(x => x.type === role && x.message && Array.isArray(x.message.content)).flatMap(x => x.message.content).filter(b => b.type === type);
            const results = Object.fromEntries(blocks("tool_result", "user").map(b => [b.tool_use_id, { chars: typeof b.content === "string" ? b.content.length : JSON.stringify(b.content).length, refused: b.is_error === true }]));
            const toolCalls = blocks("tool_use", "assistant").map(b => ({ name: b.name, input: b.input, resultChars: results[b.id] ? results[b.id].chars : null, refused: results[b.id] ? results[b.id].refused : null }));	// null: it never came back
            if (j.is_error || j.subtype && j.subtype !== "success") return reject(new Error(`claude -p --model ${modelName}: ${j.result || j.subtype}`));
            const seconds = (Date.now() - started) / 1000;
            try { record(modelName, meta, j, seconds); } catch (e) { return reject(e); }
            resolve({ text: j.result, cost: j.total_cost_usd, usage: j.usage, seconds, toolCalls });
        });
        proc.stdin.end(user);
    });
}

async function pool(jobs, n) {
    const results = new Array(jobs.length);
    let next = 0;
    const worker = async () => {
        while (next < jobs.length) {
            const i = next++;
            results[i] = await jobs[i]();
        }
    };
    await Promise.all(Array.from({ length: Math.min(n, jobs.length) }, worker));
    return results;
}

function jsonBlock(text, what) {
    const blocks = [...text.matchAll(/```json\s*\n([\s\S]*?)```/g)].map(m => m[1]);
    if (!blocks.length) throw new Error(`${what}: the answer has no \`\`\`json block: ${text.slice(0, 300)}`);
    try {
        return JSON.parse(blocks[blocks.length - 1]);
    } catch (e) {
        throw new Error(`${what}: the answer's json doesn't parse: ${e.message}`, { cause: e });
    }
}

module.exports = { ask, pool, jsonBlock, readLedger, record, spentLastHour, LEDGER, BUDGET_PER_HOUR };
