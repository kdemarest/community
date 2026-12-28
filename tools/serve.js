#!/usr/bin/env node
// Serves community's pages, and the addresses the talk page, vox and Lens call. Only addresses: what each does is the game's
// (game/game.js) and the door's (game/simDoor.js). Runs detached, as dev/CLAUDE.md asks of test servers.
//   node tools/serve.js start [--port 8091] [--fake] [--apart <dir>] [--new-game]     starts it in the background, and prints the URL
//        --apart: real AIs, but the games, the journal and the item kinds in <dir>: a playtest's. --fake: stand-ins for the AIs
//        (tools/fakeModels.js), nothing spent, in a folder of its own. --new-game: start over, whatever was saved
//   node tools/serve.js stop | status [--port 8091]     stops it; says whether it runs, and where
//   node tools/serve.js run [...]                       runs it here, in the foreground
//
// The town's own game is at /talk.html, and asks for all it needs under /api/. Each quest of the quest language that can be played is a
// game of its own at an address of its own: /bori/talk.html, asking under /bori/api/ (plan-bori.md, n1).
//   GET  /api/play                 the menu (game/menu.js)
//   POST /api/act { act, ... }     the player does something: the menu, after it
//   POST /api/talk { person, talk, say | greet, does, command, undone }     a turn of talk, as lines of JSON: { text } as it is written, then
//        { done } (game.talk's return, keeping an id for /api/kept) or { error }
//   POST /api/chose { person, talk, name, answer }     a name tapped, answered already: { taps, ..., keeping }
//   GET  /api/kept?id=             what was kept of what was said, once it is
//   POST /api/pick { person, id, after }     a reply given to a quest, in its set words: { line, said, once, did, view }
//   POST /api/bye { person, talk }           goodbye: what the talk leaves behind
//   POST /api/undo { person, talk, said, reason }     the last turn taken back: { facts, undone }, undone sent with the next turn
//   POST /api/note { text, person, talk }    a note in the journal: { notes, save }
//   GET  /api/commands?person=     the slash commands, for the hint list; POST /api/command { line }: one done from the menu, and the menu
//   POST /api/newgame              a new game, over the last: its menu
//   GET  /api/context?person=      all the AI playing someone is sent: { person, parts }
//   GET  /api/idle                 answers once nothing set going by talk is left to do (a test waits on it)
//   GET  /api/sim/game, POST /api/sim/ask, /api/sim/tell     vox's door (Join.md), open to vox's page too (its server, port 8093)
//   GET  /api/report               Go's pin for community (lens/bridge/pins.json): { line, problems }, from status.md
//   GET  /api/lens-link?url=       Open in Lens, with the Community folder's Claude (lens/link.js): { link }
// The game is saved as it changes. The log and the pid file are in ~/.cache/community/.
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const { spawn } = require("child_process");
const { ROOT } = require("./model.js");
const { Game, MODELS, FILES } = require("../game/game.js");
const { PLAYABLE } = require("../game/questParts.js");
const { SimDoor } = require("../game/simDoor.js");
const fake = require("./fakeModels.js");

const argv = process.argv.slice(2), command = argv[0];
const valueOf = name => { const i = argv.indexOf(name); if (i >= 0 && !argv[i + 1]) throw new Error(`serve: ${name} needs a value`); return i < 0 ? null : argv[i + 1]; };
const PORT = Number(valueOf("--port") || 8091); // 8091 unless asked: Layout has 8080, vox 8093
const DIR = path.join(os.homedir(), ".cache", "community"), own = PORT === 8091 ? "serve" : `serve-${PORT}`; // one server a port: a test's beside the real one
const PID = path.join(DIR, `${own}.pid`), LOG = path.join(DIR, `${own}.log`);
const FAKE = argv.includes("--fake"), APART = FAKE ? path.join(os.tmpdir(), `community-fake-${process.pid}`) : valueOf("--apart"), NEW_GAME = argv.includes("--new-game");

const running = () => {
    if (!fs.existsSync(PID)) return null;
    const at = JSON.parse(fs.readFileSync(PID, "utf8"));
    try { process.kill(at.pid, 0); return at; } catch (e) {
        if (e.code === "ESRCH") return null; // the pid file outlived its server: stale
        throw e;
    }
};
const log = text => console.log(`${new Date().toISOString()} ${text}`);

// Go's pin for community (Ken, 26 Dec 2026, lw2): how many big areas and small items are open in status.md, and the bullets under
// "## Problems". A status.md without its sections throws: the pin then says what's wrong.
function statusReport() {
    const file = path.join(ROOT, "status.md"), sections = {};
    let at = null;
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
        if (line.startsWith("## ")) sections[at = line.slice(3).trim()] = [];
        else if (at && line.startsWith("- ")) sections[at].push(line.slice(2).trim().replace(/\*\*|`/g, ""));
    }
    for (const need of ["Big picture", "Problems", "Pending, small"]) if (!sections[need]) throw new Error(`tools/serve.js: ${file} has no "## ${need}" section (the pin's report reads it)`);
    return { line: `${sections["Big picture"].length} big areas, ${sections["Pending, small"].length} small items open`, problems: sections.Problems };
}

// The page's own commands, beside the verbs': /note anywhere, /undo in talk, /newgame on the menu.
const PAGE_COMMANDS = [
    { command: "note", args: ["text"], summary: "Save a note on this moment in the journal (.cache/notes): what you say, the talk, all they are told, and the sim." },
    { command: "undo", args: ["[why]"], summary: "Take back their last answer and everything it did, and ask again; they are told it was unacceptable, and why. Kept as a note.", talk: true },
    { command: "newgame", args: [], summary: "Start a new game: the town as it began, nothing said or done, every conversation forgotten. The game so far is written over.", menu: true }
];

function serve() {
    if (FAKE) { // its games go with it
        ["SIGTERM", "SIGINT"].forEach(s => process.on(s, () => process.exit(0)));
        process.on("exit", () => fs.rmSync(APART, { recursive: true, force: true }));
    }
    const models = FAKE ? fake : MODELS, files = APART ? fake.files(APART) : FILES;
    // The games, each made at its first use, so a page alone never waits for one.
    const games = new Map([null, ...Object.keys(PLAYABLE)].map(quest => [quest, null]));
    const gameOf = (quest, newGame = NEW_GAME) => { if (!games.get(quest)) games.set(quest, Game({ quest, newGame, models, files })); return games.get(quest); };
    const keepings = { last: 0 }; // what each answer said, being kept: a promise each, until the page asks for it
    function keep(job) {
        const id = ++keepings.last;
        keepings[id] = job;
        job.catch(e => log(`KEEPING FAILED: ${e.message}`)); // told again to the page, when it asks
        return id;
    }

    // Each address: (q, game, quest) => what it answers, or a promise of it. q: the POST's body, or a GET's words after the ?.
    const GET = {
        "/api/play": (q, g) => g().view(),
        "/api/idle": async (q, g) => { await g().idle(); return { idle: true }; },
        "/api/context": (q, g) => g().prompt(q.person),
        "/api/commands": (q, g) => [...PAGE_COMMANDS.filter(c => q.person ? !c.menu : !c.talk).map(({ command: name, args, summary }) => ({ command: name, args, summary })), ...g().commands(q.person || null)],
        async "/api/kept"(q) {
            if (!keepings[q.id]) throw new Error(`play: no keeping ${q.id} (the server restarted?)`);
            const k = await keepings[q.id];
            delete keepings[q.id];
            return k;
        },
        "/api/sim/game": (q, g) => SimDoor(g()).now(),
        "/api/report": statusReport,
        "/api/lens-link": q => ({ link: require(path.join(ROOT, "..", "lens", "link.js")).openLink("Community", q.url) })
    };
    const POST = {
        "/api/act": (q, g) => g().act(q),
        "/api/pick": (q, g) => g().pick(q.person, q.id, q.after),
        "/api/bye": (q, g) => g().bye(q.person, q.talk),
        "/api/undo": (q, g) => g().undo(q.person, { reason: q.reason || null, talk: q.talk, said: q.said }), // a reason is Ken's to give or not
        "/api/note": (q, g) => g().note(q.text, q.person || null, q.talk || null), // on the menu, with no one
        "/api/command": (q, g) => g().command(q.line),
        async "/api/chose"(q, g) { const a = await g().tap(q.person, q.talk, q.name, q.answer); return { ...a, keeping: keep(a.keeping) }; },
        async "/api/newgame"(q, g, quest) {
            const old = games.get(quest);
            if (old) { await old.idle(); old.close(); }
            games.set(quest, null);
            log("NEW GAME");
            return gameOf(quest, true).view();
        },
        "/api/sim/ask": (q, g) => SimDoor(g()).ask(q),
        "/api/sim/tell": (q, g) => SimDoor(g()).tell(q)
    };
    // A turn of talk, written as it comes.
    async function talk(q, res, g) {
        res.writeHead(200, { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" });
        const line = x => res.write(JSON.stringify(x) + "\n");
        try {
            const a = await g().talk(q.person, q.talk, q, text => line({ text }));
            line({ done: a.picked ? a : { ...a, keeping: keep(a.keeping) } });
        } catch (e) { line({ error: e.message }); }
        res.end();
    }

    const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".txt": "text/plain", ".ico": "image/x-icon", ".md": "text/markdown; charset=utf-8", ".quest": "text/plain; charset=utf-8" };
    function sendFile(at, res, fail) {
        const rel = decodeURIComponent(at).replace(/^\/+/, "") || "index.html", file = path.resolve(ROOT, rel);
        if (!file.startsWith(ROOT + path.sep)) return fail(403, "outside community");
        fs.readFile(file, (err, data) => {
            if (err) return fail(404, `no file ${rel}`);
            res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
            res.end(data);
        });
    }
    async function answer(req, res) {
        const fail = (code, msg) => { res.writeHead(code, { "Content-Type": "text/plain" }); res.end(msg); log(`${code} ${req.method} ${req.url}: ${msg}`); };
        const url = new URL(req.url, "http://x"), under = url.pathname.match(/^\/(\w+)(\/.*)$/), quest = under && games.has(under[1]) ? under[1] : null;
        const at = quest ? under[2] : url.pathname, g = () => gameOf(quest);
        // vox's page may call the door to the game (jd4), and only that.
        if (at.startsWith("/api/sim/") && /^http:\/\/(127\.0\.0\.1|localhost):8093$/.test(req.headers.origin || "")) { // no origin: a tool, or this server's own page
            res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
            res.setHeader("Access-Control-Allow-Headers", "Content-Type");
            if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
        }
        if (!at.startsWith("/api/")) return req.method === "GET" ? sendFile(at, res, fail) : fail(405, "files are read, with GET");
        let q = Object.fromEntries(url.searchParams);
        if (req.method === "POST") {
            let body = "";
            for await (const d of req.setEncoding("utf8")) body += d;
            try { q = JSON.parse(body); } catch (e) { return fail(400, `the body isn't JSON: ${e.message}`); }
            if (at === "/api/talk") return talk(q, res, g);
        }
        const f = (req.method === "POST" ? POST : GET)[at];
        if (!f) return fail(404, `no ${req.method} ${at} here (tools/serve.js says what there is)`);
        try { const a = await f(q, g, quest); res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(a)); }
        catch (e) { fail(/^(play|talk|simDoor):/.test(e.message) ? 400 : 500, e.message); } // asked for what can't be; else something broke
    }
    const server = http.createServer((req, res) => { answer(req, res).catch(e => { log(`BROKE ${req.method} ${req.url}: ${e.stack}`); res.destroy(); }); });
    server.listen(PORT, "127.0.0.1", () => log(`community at http://localhost:${PORT}/ (pid ${process.pid})`));
}

if (command === "run") serve();
else if (command === "start") {
    const now = running();
    if (now) { console.log(`serve: already running, pid ${now.pid}, http://localhost:${now.port}/`); process.exit(0); }
    fs.mkdirSync(DIR, { recursive: true });
    const out = fs.openSync(LOG, "a");
    const child = spawn(process.execPath, [__filename, "run", ...argv.slice(1)], { detached: true, stdio: ["ignore", out, out] });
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
