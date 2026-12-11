// One running claude, kept warm (Ken, 11 Dec 2026: "we currently use a bridge for lens to talk to claude CLI,
// so startup costs can be eliminated"): claude -p with stream-json both ways, as Lens's bridge runs it. Each
// message is a turn of one conversation; clear() empties it (/clear, about 0.1 s) for the next. Its text
// streams as it is written (--include-partial-messages). Starting claude costs about a second; a warm one, none.
//   const a = Actor("sonnet", systemText, { role, reason });
//   const r = await a.send(text, delta => ..., meta);   // { text, cost, seconds }
//   await a.clear(); a.close();
// One message at a time: a send waits for the one before. If claude exits, what was waiting fails loudly,
// and the next send starts it again.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");
const { record } = require("./claude.js");

function Actor(modelName, system, meta) {
    const file = path.join(os.tmpdir(), `community-actor-${process.pid}-${Date.now()}.txt`);
    fs.writeFileSync(file, system);
    let proc = null, buf = "", waiting = null, queue = Promise.resolve(), total = 0, closed = false;

    function start() {
        proc = spawn("claude", ["-p", "--model", modelName, "--input-format", "stream-json", "--output-format", "stream-json", "--verbose",
            "--include-partial-messages", "--tools", "", "--strict-mcp-config", "--setting-sources", "", "--no-session-persistence",
            "--system-prompt-file", file], { stdio: ["pipe", "pipe", "pipe"] });
        let err = "";
        total = 0;
        proc.stderr.on("data", d => err += d);
        proc.stdout.on("data", d => {
            buf += d;
            let n;
            while ((n = buf.indexOf("\n")) >= 0) {
                const line = buf.slice(0, n);
                buf = buf.slice(n + 1);
                if (line.trim()) take(JSON.parse(line));
            }
        });
        proc.on("close", code => {
            proc = null;
            if (waiting) waiting.reject(new Error(`actor: claude -p --model ${modelName} exited ${code} mid-turn: ${err.slice(-500)}`));
            waiting = null;
        });
    }
    function take(j) {
        if (!waiting) return; // between turns: init and status lines
        if (j.type === "stream_event" && j.event.type === "content_block_delta" && j.event.delta.type === "text_delta") waiting.onText(j.event.delta.text);
        if (j.type !== "result") return;
        const w = waiting;
        waiting = null;
        // total_cost_usd adds up over the process's life (tested 11 Dec 2026): this turn's is the difference.
        const cost = j.total_cost_usd >= total ? j.total_cost_usd - total : j.total_cost_usd;
        total = j.total_cost_usd;
        if (j.is_error || j.subtype && j.subtype !== "success") return w.reject(new Error(`actor: claude -p --model ${modelName}: ${j.result || j.subtype}`));
        const seconds = (Date.now() - w.started) / 1000;
        if (w.meta) record(modelName, w.meta, Object.assign({}, j, { total_cost_usd: cost }), seconds);
        w.resolve({ text: j.result, cost, seconds });
    }
    // One message; resolves when its turn's result comes. meta: the ledger's line (null for /clear, which costs nothing).
    function send(text, onText, turnMeta) {
        if (closed) throw new Error("actor: closed");
        const turn = queue.then(() => new Promise((resolve, reject) => {
            if (!proc) start();
            waiting = { resolve, reject, onText: onText || (() => null), meta: turnMeta, started: Date.now() }; // optional: a caller that doesn't stream
            proc.stdin.write(JSON.stringify({ type: "user", message: { role: "user", content: text } }) + "\n");
        }));
        queue = turn.then(() => null, () => null); // the next waits for this one, done or failed; the failure is this caller's
        return turn;
    }
    return {
        send: (text, onText, turnMeta) => send(text, onText, Object.assign({}, meta, turnMeta)),
        clear: () => send("/clear", null, null),
        close() {
            closed = true;
            if (proc) proc.stdin.end();
            if (fs.existsSync(file)) fs.unlinkSync(file);
        }
    };
}

module.exports = { Actor };
