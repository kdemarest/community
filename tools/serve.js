#!/usr/bin/env node
// Serves community's page, and the author's bridge it calls (Insight, insight.js): the model through
// claude -p on Ken's subscription (tools/claude.js). Runs detached, as dev/CLAUDE.md asks of test servers.
//   node tools/serve.js start [--port 8091]   starts it in the background; prints the URL
//   node tools/serve.js stop                  stops it
//   node tools/serve.js status                says whether it runs, and where
//   node tools/serve.js run [--port 8091]     runs it here, in the foreground
// POST /api/author { kind: "insight", context } -> { text, cost, seconds }. Each call's cost is logged.
// The log and the pid file are in ~/.cache/community/.
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const { spawn } = require("child_process");
const model = require("./model.js");
const { ask } = require("./claude.js");

const argv = process.argv.slice(2);
const command = argv[0];
const portArg = argv.indexOf("--port");
const PORT = portArg < 0 ? 8091 : Number(argv[portArg + 1]); // 8091: Layout has 8080
const DIR = path.join(os.homedir(), ".cache", "community");
const PID = path.join(DIR, "serve.pid");
const LOG = path.join(DIR, "serve.log");

const running = () => {
    if (!fs.existsSync(PID)) return null;
    const { pid, port } = JSON.parse(fs.readFileSync(PID, "utf8"));
    try { process.kill(pid, 0); return { pid, port }; } catch (e) {
        if (e.code === "ESRCH") return null; // the pid file outlived its server: stale
        throw e;
    }
};

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".txt": "text/plain", ".ico": "image/x-icon" };

function serve() {
    const context = model.load();
    const kinds = { insight: { system: () => context.Insight.system(), model: context.Insight.model } };
    const server = http.createServer((req, res) => {
        const fail = (code, msg) => { res.writeHead(code, { "Content-Type": "text/plain" }); res.end(msg); console.log(`${new Date().toISOString()} ${code} ${req.method} ${req.url}: ${msg}`); };
        if (req.method === "POST" && req.url === "/api/author") {
            let body = "";
            req.on("data", d => body += d);
            req.on("end", () => {
                let q;
                try { q = JSON.parse(body); } catch (e) { return fail(400, `the body isn't JSON: ${e.message}`); }
                const kind = kinds[q.kind];
                if (!kind) return fail(400, `no kind "${q.kind}" (there are ${Object.keys(kinds).join(", ")})`);
                if (typeof q.context !== "string" || !q.context.trim()) return fail(400, "no context");
                ask(kind.model, kind.system(), q.context, { role: "author", reason: q.kind }).then(a => {
                    console.log(`${new Date().toISOString()} ${q.kind}: ${a.seconds.toFixed(1)} s, $${a.cost.toFixed(4)} at API prices`);
                    res.writeHead(200, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ text: a.text, cost: a.cost, seconds: a.seconds }));
                }, e => fail(502, e.message));
            });
            return;
        }
        if (req.method !== "GET") return fail(405, "GET files, or POST /api/author");
        const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html";
        const file = path.resolve(model.ROOT, rel);
        if (!file.startsWith(model.ROOT + path.sep)) return fail(403, "outside community");
        fs.readFile(file, (err, data) => {
            if (err) return fail(404, `no file ${rel}`);
            res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
            res.end(data);
        });
    });
    server.listen(PORT, "127.0.0.1", () => console.log(`${new Date().toISOString()} community at http://localhost:${PORT}/ (pid ${process.pid})`));
}

if (command === "run") serve();
else if (command === "start") {
    const now = running();
    if (now) { console.log(`serve: already running, pid ${now.pid}, http://localhost:${now.port}/`); process.exit(0); }
    fs.mkdirSync(DIR, { recursive: true });
    const out = fs.openSync(LOG, "a");
    const child = spawn(process.execPath, [__filename, "run", "--port", String(PORT)], { detached: true, stdio: ["ignore", out, out] });
    fs.writeFileSync(PID, JSON.stringify({ pid: child.pid, port: PORT }));
    child.unref();
    console.log(`serve: started, pid ${child.pid}, http://localhost:${PORT}/ (log ${LOG})`);
} else if (command === "stop") {
    const now = running();
    if (!now) { console.log("serve: not running"); process.exit(0); }
    process.kill(now.pid);
    fs.unlinkSync(PID);
    console.log(`serve: stopped pid ${now.pid}`);
} else if (command === "status") {
    const now = running();
    console.log(now ? `serve: running, pid ${now.pid}, http://localhost:${now.port}/` : "serve: not running");
} else {
    console.error("serve: start, stop, status or run (node tools/serve.js start [--port N])");
    process.exit(1);
}
