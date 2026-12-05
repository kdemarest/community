// Calls a model through Claude Code on Ken's subscription: claude -p, no tools, no settings, no MCP,
// our own system prompt. No API charges, but it counts against his usage limits. Used by the tools
// that ask a model to write (author.js, canon.js, prose.js).
//   const { ask, pool, jsonBlock } = require("./claude.js");
//   await ask("sonnet", system, user) -> { text, cost (US dollars at API prices), usage, seconds }
//   await pool(jobs, n): runs async jobs (functions), n at a time, results in order
//   jsonBlock(text, what): the one ```json block in a model's answer, parsed; throws, naming what, if none
const { spawn } = require("child_process");

function ask(modelName, system, user) {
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
            resolve({ text: j.result, cost: j.total_cost_usd, usage: j.usage, seconds: (Date.now() - started) / 1000 });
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

module.exports = { ask, pool, jsonBlock };
