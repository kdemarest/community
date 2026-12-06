// Calls a model through Claude Code on Ken's subscription: claude -p, no tools, no settings, no MCP,
// our own system prompt. No API charges, but it counts against his usage limits. Used by the tools
// that ask a model to write (author.js, canon.js, prose.js).
//   const { ask, pool, jsonBlock } = require("./claude.js");
//   await ask("sonnet", system, user, meta) -> { text, cost (US dollars at API prices), usage, seconds }
//     meta (optional): { role ('author', 'actor', 'director' or 'tool'), reason (an offer, a callback and its
//     watch, a conversation turn...), quest, person, day, at (game time) }, for the ledger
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

function ask(modelName, system, user, meta) {
    // meta is optional for the tools: a call without it is the running tool's own, named after its script.
    meta = meta || { role: "tool", reason: path.basename(process.argv[1] || "node") };
    if (!ROLES.includes(meta.role)) throw new Error(`ask: meta.role "${meta.role}" isn't one of ${ROLES.join(", ")}`);
    if (!meta.reason) throw new Error("ask: meta.reason says why the model is called (the ledger needs it)");
    return new Promise((resolve, reject) => {
        const args = ["-p", "--model", modelName, "--tools", "", "--strict-mcp-config", "--setting-sources", "",
            "--no-session-persistence", "--disable-slash-commands", "--system-prompt", system, "--output-format", "json"];
        const started = Date.now();
        const proc = spawn("claude", args, { stdio: ["pipe", "pipe", "pipe"] });
        let out = "", err = "";
        proc.stdout.on("data", d => out += d);
        proc.stderr.on("data", d => err += d);
        proc.on("error", reject);
        proc.on("close", code => {
            let j;
            try { j = JSON.parse(out); } catch (e) {
                return reject(new Error(`claude -p --model ${modelName} exited ${code} without JSON: ${(err || out).slice(0, 500)}`));
            }
            if (j.is_error || j.subtype && j.subtype !== "success") return reject(new Error(`claude -p --model ${modelName}: ${j.result || j.subtype}`));
            const seconds = (Date.now() - started) / 1000;
            try { record(modelName, meta, j, seconds); } catch (e) { return reject(e); }
            resolve({ text: j.result, cost: j.total_cost_usd, usage: j.usage, seconds });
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

module.exports = { ask, pool, jsonBlock, readLedger, spentLastHour, LEDGER, BUDGET_PER_HOUR };
