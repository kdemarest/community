#!/usr/bin/env node
// Serves community's page, and the author's bridge it calls (Insight, insight.js): the model through
// claude -p on Ken's subscription (tools/claude.js). Runs detached, as dev/CLAUDE.md asks of test servers.
//   node tools/serve.js start [--port 8091] [--fake] [--apart <dir>] [--blind] [--new-game] [--plan <dir>]...   starts it in the background; prints
//                                             the URL. --blind: a blind playtest's menu and log; --plan: a quest's plan made already
//                                             (tools/questPlan.js), which its steps follow. --apart: real
//                                             models, but the talk kept, the journal and item kinds in <dir>: a playtest's. --fake: the
//                                             models stood in for (tools/fakeModels.js), for tools/talkcheck.js
//   node tools/serve.js stop                  stops it
//   node tools/serve.js status                says whether it runs, and where
//   node tools/serve.js run [--port 8091]     runs it here, in the foreground
// POST /api/author { kind: "insight", context } -> { text, cost, seconds }. Each call's cost is logged.
// For talk.html (a chat with one resident, tools/chat.js): GET /api/people -> { town, hour, people: [{ id, name, age, job }] },
// POST /api/talk { person, talk: [{ who, text }], say } -> lines of JSON: { text } as the reply is written, then
// { done: { text, taps: { name: answer }, cost, seconds, keeping: id } } or { error }.
// POST /api/chose { person, talk, name, answer } -> { taps, cost, seconds, keeping: id }: a tap, answered already.
// GET /api/kept?id=<id> -> { kept, cost, seconds } when what was said is kept.
// GET /api/context?person=<id> -> { person, parts: [{ id, title, cache, text }], traveller }: what their actor is sent (What's around).
// GET /api/idle -> { idle: true } once the quests' steps being written are written (a test waits on it, never a guess).
// GET /api/play -> the traveller's menu (tools/play.js view); POST /api/act { act, ... } -> the same, after the act.
// POST /api/pick { person, id, after } -> { once, did, play }: a reply given to a quest of the quest language (tools/questHost.js), in its
// fixed words, with no model: what is said once, what they did, and the menu. after: how many lines of talk came before it.
// Each quest of the quest language that can be played on the page is a game of its own, at an address of its own (plan-bori.md,
// n1): http://localhost:8091/bori/talk.html, and all its page asks for under /bori/ too. The AI-written quests aren't in it, and
// the town's own game, at /talk.html, is never touched by it.
// GET /api/commands[?person=<id>] -> the slash commands, for the hint list; POST /api/command { line } -> the menu, after it.
// The game is saved (tools/chat.js, .cache/game/<seed>.json; a playtest's in its own dir) and resumed at start; --new-game, or
// POST /api/newgame (/newgame) -> the menu of a new game, starts it over.
// POST /api/note { text, person?, talk? } -> { notes, save }: /note, in the journal (tools/play.js note).
// POST /api/up { person, talk } -> { notes, save }: the thumbs up on their last line, in the journal with the talk, and in the log.
// Every talk is logged as it goes (tools/play.js logTalk): .cache/notes/talks.jsonl; a test's, or a playtest's, in its own dir.
// POST /api/undo { person, answer, reason } -> { facts }: /undo, the last turn of talk taken back, and nothing more (Plan.md
// 10.5; Ken, 14 Dec 2026: "undo should stop after the thing is undone"); the next turn, { ..., undone: { answer, reason } },
// tells them what was taken back, and why.
// The door to the game (vox's seam, vox/js/sim.js; Ken, 26 Dec 2026, wn4, Join.md), by tools/simDoor.js: GET /api/sim/game ->
// { game, clock, player, home, here } (the game being played, which vox keeps in its save; its clock, which vox's starts from; the traveller, the home Area, where they are); POST /api/sim/ask { game, asks: [{ verb, args }] } ->
// { answers }; POST /api/sim/tell { game, act, args, clock, pack } -> { ok }. Open to vox's page (its server, port 8093; jd4).
// GET /api/report -> { line, problems }: Go's pin for community (lens/bridge/pins.json), read from status.md (Ken, 26 Dec 2026, lw2).
// GET /api/lens-link?url=<address> -> { link }: Open in Lens, Lens's Claude in the Community folder (lens/link.js). The town is built once, run to 11.
// The log and the pid file are in ~/.cache/community/.
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const { spawn } = require("child_process");
const model = require("./model.js");
const { ask } = require("./claude.js");
const { Chat } = require("./chat.js");
const { Play } = require("./play.js");
const { SimDoor } = require("./simDoor.js");
const { PLAYABLE } = require("./questHost.js");

const argv = process.argv.slice(2);
const command = argv[0];
const portArg = argv.indexOf("--port");
const PORT = portArg < 0 ? 8091 : Number(argv[portArg + 1]); // 8091: Layout has 8080
const DIR = path.join(os.homedir(), ".cache", "community");
const PID = path.join(DIR, PORT === 8091 ? "serve.pid" : `serve-${PORT}.pid`); // one server per port: a test's beside the real one
const LOG = path.join(DIR, PORT === 8091 ? "serve.log" : `serve-${PORT}.log`);
const SAVES = argv.indexOf("--apart") < 0 ? null : argv[argv.indexOf("--apart") + 1]; // --apart <dir>: a playtest's own talk kept, journal and item kinds, there, never the town's (real models, apart from Ken's play)
const BLIND = argv.includes("--blind"); // a blind playtest (Quest Writing.md, "Testing a quest"): the menu and the log show only what a player sees
const PLANS = argv.flatMap((x, i) => x === "--plan" ? [path.resolve(argv[i + 1])] : []); // --plan <dir>, any number: plans made already (tools/questPlan.js)
const NEW_GAME = argv.includes("--new-game"); // start a new game, whatever was saved (a playtest has its own game, in its --apart dir)
const FAKE = argv.includes("--fake"); // for tests (tools/talkcheck.js): the models stood in for by tools/fakeModels.js, nothing spent

const running = () => {
    if (!fs.existsSync(PID)) return null;
    const { pid, port } = JSON.parse(fs.readFileSync(PID, "utf8"));
    try { process.kill(pid, 0); return { pid, port }; } catch (e) {
        if (e.code === "ESRCH") return null; // the pid file outlived its server: stale
        throw e;
    }
};

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".txt": "text/plain", ".ico": "image/x-icon", ".md": "text/markdown; charset=utf-8" };

// Go's pin for community (lens/bridge/pins.json, report; Ken, 26 Dec 2026, lw2, as vox's tools/serve.py): { line, problems }
// from status.md, which community's Claude keeps. line: how many big-picture areas and small items are open; problems: the
// bullets under "## Problems". A status.md without its sections throws: the pin then says what's wrong.
function statusReport() {
    const file = path.join(__dirname, "..", "status.md");
    const sections = {};
    let at = null;
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
        if (line.startsWith("## ")) sections[at = line.slice(3).trim()] = [];
        else if (at && line.startsWith("- ")) sections[at].push(line.slice(2).trim().replace(/\*\*|`/g, ""));
    }
    for (const need of ["Big picture", "Problems", "Pending, small"]) if (!sections[need]) throw new Error(`tools/serve.js: ${file} has no "## ${need}" section (the pin's report reads it)`);
    return { line: `${sections["Big picture"].length} big areas, ${sections["Pending, small"].length} small items open`, problems: sections.Problems };
}

function serve() {
    const context = model.load();
    const kinds = { insight: { system: () => context.Insight.system(), model: context.Insight.model } };
    const HOUR = 11; // late morning: most people at work, where a traveller would find them
    // The games: the town's (quest null), and one for each quest played on the page. chat (tools/chat.js) and play, the traveller's
    // state beside it (tools/play.js), are built at a game's first talk, so the page alone never waits for them. lastTurn: the
    // last turn of talk, for /undo, { person, mark } (tools/play.js mark); anything done since (an act, a command) ends it.
    const games = new Map([null, ...Object.keys(PLAYABLE)].map(quest => [quest, { quest, chat: null, play: null, lastTurn: null }]));
    const apart = () => { fs.mkdirSync(SAVES, { recursive: true }); const k = path.join(SAVES, "itemKinds.json"); if (!fs.existsSync(k)) fs.copyFileSync(require("./things.js").FILE, k); /* a playtest starts from the kinds judged so far */ return { Actor: require("./actor.js").Actor, ask: require("./claude.js").ask, game: path.join(SAVES, "game.json"), notes: path.join(SAVES, "notes"), kinds: path.join(SAVES, "itemKinds.json") }; };
    // The game (tools/chat.js): resumed from its save, or a new one (--new-game, or /newgame from the menu).
    const models = () => FAKE ? require("./fakeModels.js") : SAVES ? apart() : undefined;
    const chatOf = g => g.chat || (g.chat = Chat(HOUR, models(), { newGame: NEW_GAME, quest: g.quest }));
    const playOf = g => g.play || (g.play = Play(chatOf(g), { blind: BLIND, plans: g.quest ? [] : PLANS, planRoot: FAKE ? path.join(os.tmpdir(), `community-fake-plans-${process.pid}`) : undefined })); // plans made in play are logged in plans/, a playtest's too; the stand-ins' never // in memory: a restart starts the traveller over
    // The page's own commands, beside the verbs': /note anywhere, /undo in talk (Plan.md 10.4, 10.5; Ken, 14 Dec 2026).
    const PAGE_COMMANDS = [
        { command: "note", args: ["text"], summary: "Save a note on this moment in the journal (.cache/notes): what you say, the talk, their whole context, and the sim." },
        { command: "undo", args: ["[why]"], summary: "Take back their last answer and everything it did, and ask again; they are told it was unacceptable, and why. Kept as a note.", talk: true },
        { command: "newgame", args: [], summary: "Start a new game: the town as it began, nothing said or done, every conversation forgotten. The game so far is written over.", menu: true }
    ];
    const keepings = { last: 0 }; // what each reply said, being kept: a promise each, until the page asks for it
    const json = (res, value) => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(value)); };
    const server = http.createServer((req, res) => {
        const own = req.url.match(/^\/(\w+)(\/.*)$/), g = games.get(own && games.has(own[1]) ? own[1] : null);
        if (g.quest) req.url = own[2];
        const theChat = () => chatOf(g), thePlay = () => playOf(g);
        // The game is saved after each change the page asks for (what is done behind, chat and play save themselves).
        if (req.method === "POST" && req.url !== "/api/author") res.on("finish", () => { if (g.chat) g.chat.save(); });
        // vox's page (its server, port 8093) may call the door to the game (jd4), and only that.
        if (req.url.startsWith("/api/sim/") && /^http:\/\/(127\.0\.0\.1|localhost):8093$/.test(req.headers.origin || "")) {
            res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
            res.setHeader("Access-Control-Allow-Headers", "Content-Type");
            if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
        }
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
        const kept = req.method === "GET" && req.url.match(/^\/api\/kept\?id=(\d+)$/);
        if (kept) {
            const keeping = keepings[kept[1]];
            if (!keeping) return fail(404, `no keeping ${kept[1]} (the server restarted?)`);
            keeping.then(k => { delete keepings[kept[1]]; json(res, k); }, e => fail(502, e.message));
            return;
        }
        // "Open in Lens" (the two-part apps' "!"; Ken, 11 Dec 2026): a signed Lens link to this page, Lens's Claude in
        // the Community folder beside it (lens/link.js openLink, which says how).
        const lens = req.method === "GET" && req.url.match(/^\/api\/lens-link\?url=(.+)$/);
        if (lens) {
            try { return json(res, { link: require(path.join(model.ROOT, "..", "lens", "link.js")).openLink("Community", decodeURIComponent(lens[1])) }); } catch (e) { return fail(500, e.message); }
        }
        if (req.method === "GET" && req.url === "/api/people") {
            try { return json(res, { town: theChat().town, hour: HOUR, people: theChat().people() }); } catch (e) { return fail(500, e.message); }
        }
        // A reply streams as lines of JSON: { text: <more of it> } as it is written, then { done: { text, taps, cost,
        // seconds, keeping } } or { error }. A tap is answered by the page at once; /api/chose tells the actor which.
        const body = then => {
            let b = "";
            req.on("data", d => b += d);
            req.on("end", () => {
                let q;
                try { q = JSON.parse(b); } catch (e) { return fail(400, `the body isn't JSON: ${e.message}`); }
                then(q);
            });
        };
        const keepingOf = (person, keeping) => {
            const id = ++keepings.last;
            keepings[id] = keeping;
            keeping.then(k => console.log(`${new Date().toISOString()} kept ${k.kept.length} from ${person}: ${k.seconds.toFixed(1)} s, $${k.cost.toFixed(4)}`),
                e => console.log(`${new Date().toISOString()} KEEPING FAILED for ${person}: ${e.message}`));
            return id;
        };
        if (req.method === "GET" && req.url === "/api/idle") { // for a test: answers once every quest step being written is written
            thePlay().idle().then(() => json(res, { idle: true }), e => fail(500, e.message));
            return;
        }
        // What a person's actor is sent, every part of it (talk.html: What's around, and everything): GET /api/context?person=<id>.
        if (req.method === "GET" && req.url.startsWith("/api/context?")) {
            const person = new URL(req.url, "http://x").searchParams.get("person");
            if (!person) return fail(400, "/api/context needs ?person=<id>");
            try { return json(res, theChat().contextFor(person)); } catch (e) { return fail(500, e.message); }
        }
        if (req.method === "GET" && req.url === "/api/play") {
            try { return json(res, thePlay().view()); } catch (e) { return fail(500, e.message); }
        }
        // Slash commands (tools/play.js commands): the hint list, and one done from the menu.
        if (req.method === "GET" && req.url.startsWith("/api/commands")) {
            const person = new URL(req.url, "http://x").searchParams.get("person");
            try { json(res, [...PAGE_COMMANDS.filter(c => person ? !c.menu : !c.talk).map(({ talk, menu, ...c }) => c), ...thePlay().commands(person)]); } catch (e) { fail(500, e.message); }
            return;
        }
        if (req.method === "POST" && req.url === "/api/command") {
            g.lastTurn = null;
            body(q => thePlay().command(q.line, null).then(() => json(res, thePlay().view()), e => fail(e.message.startsWith("play:") ? 400 : 500, e.message)));
            return;
        }
        // A new game (/newgame, from the menu): built now, and saved over the last; the page forgets its talk with it (its
        // talk is kept by game, talk.html key).
        if (req.method === "POST" && req.url === "/api/newgame") {
            g.lastTurn = null;
            body(async () => {
                try {
                    if (g.play) await g.play.leave(); // the Author's steps in hand, and what was said kept, written into the game being left
                    if (g.chat) await g.chat.idle();
                    g.chat = Chat(HOUR, models(), { newGame: true, quest: g.quest });
                    g.play = null;
                    g.chat.save();
                    console.log(`${new Date().toISOString()} NEW GAME`);
                    json(res, thePlay().view());
                } catch (e) { fail(500, e.message); }
            });
            return;
        }
        if (req.method === "POST" && req.url === "/api/note") {
            body(q => {
                if (typeof q.text !== "string" || !q.text.trim()) return fail(400, "/note needs what to note: /note <text>");
                try { const n = thePlay().note({ kind: "note", text: q.text.trim(), person: q.person || null, talk: q.talk || null }); console.log(`${new Date().toISOString()} noted: ${q.text.trim().slice(0, 80)}`); json(res, n); } catch (e) { fail(500, e.message); }
            });
            return;
        }
        // The thumbs up (talk.html, by Goodbye; Ken, 26 Dec 2026): their last line liked, kept whole as a note is.
        if (req.method === "POST" && req.url === "/api/up") {
            body(q => {
                const last = Array.isArray(q.talk) && q.talk[q.talk.length - 1];
                if (typeof q.person !== "string" || !last || last.who !== "them") return fail(400, "/api/up needs { person, talk }, the talk ending with the line of theirs that is liked");
                try {
                    const n = thePlay().note({ kind: "up", text: last.text, person: q.person, talk: q.talk });
                    thePlay().logTalk(q.person, "up", { answer: last.text });
                    console.log(`${new Date().toISOString()} THUMBS UP for ${q.person}: ${last.text.slice(0, 80)}`);
                    json(res, n);
                } catch (e) { fail(500, e.message); }
            });
            return;
        }
        if (req.method === "POST" && req.url === "/api/undo") {
            body(async q => {
                if (!g.lastTurn || g.lastTurn.person !== q.person) return fail(400, "/undo takes back only the last answer, in this talk, before anything else is done (the menu, a command, another undo, the server restarted)");
                if (typeof q.answer !== "string" || !q.answer) return fail(400, "/undo needs the answer taken back");
                try {
                    const facts = await thePlay().undo(g.lastTurn.mark);
                    g.lastTurn = null;
                    thePlay().note({ kind: "undo", text: q.reason || null, person: q.person, talk: q.talk || null, said: q.said || null, answer: q.answer });
                    thePlay().logTalk(q.person, "undo", { reason: q.reason || null, answer: q.answer });
                    console.log(`${new Date().toISOString()} UNDO with ${q.person}${q.reason ? ` (${q.reason})` : ""}: the sim put back, ${facts} fact(s) kept taken back`);
                    json(res, { facts });
                } catch (e) { fail(500, e.message); }
            });
            return;
        }
        // Goodbye (talk.html): what the visit's talk leaves behind in them (tools/chat.js leave).
        if (req.method === "POST" && req.url === "/api/bye") {
            g.lastTurn = null;
            body(q => {
                if (typeof q.person !== "string" || !Array.isArray(q.talk)) return fail(400, "/api/bye needs { person, talk }: the visit's talk");
                let job;
                try { job = theChat().leave(q.person, q.talk, thePlay().visited(q.person)); } catch (e) { return fail(400, e.message); }
                job.then(r => { thePlay().logTalk(q.person, "bye", { remembers: r.memory, feeling: r.feeling, cost: r.cost }); json(res, r); }).catch(e => { console.log(`${new Date().toISOString()} what the talk with ${q.person} leaves behind FAILED: ${e.message}`); fail(500, e.message); });
            });
            return;
        }
        if (req.method === "POST" && req.url === "/api/act") {
            g.lastTurn = null;
            body(q => thePlay().act(q).then(view => json(res, view), e => fail(e.message.startsWith("play:") ? 400 : 500, e.message)));
            return;
        }
        if (req.method === "POST" && req.url === "/api/pick") {
            g.lastTurn = null;
            body(q => {
                try {
                    const { line, said, once, did, view } = thePlay().pick(q.person, q.id);
                    thePlay().logTalk(q.person, "quest", { after: q.after, line, said, once, did });
                    console.log(`${new Date().toISOString()} quest, with ${q.person}: "${said}"${did.length ? `: ${did.join("; ")}` : ""}`);
                    json(res, { once, did, play: view });
                } catch (e) { fail(e.message.startsWith("play:") ? 400 : 500, e.message); }
            });
            return;
        }
        if (req.method === "POST" && req.url === "/api/talk") {
            body(async q => {
                res.writeHead(200, { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" });
                const line = x => res.write(JSON.stringify(x) + "\n");
                // A reply's act, done as it is said (q.does: { verb, ... }, tools/chat.js REPLY_VERBS; talk.html's replies), or a
                // button pressed ({ button }, tools/play.js BUTTONS).
                // A trade is said, and done by the turn's acts (enact, below).
                // A slash command typed in talk (q.command, tools/play.js command): done first, and the person told, as a reply's act.
                g.lastTurn = { person: q.person, mark: thePlay().mark() };
                // An answer of theirs /undo took back (POST /api/undo), told with this turn, whatever the traveller says now.
                if (q.undone && (typeof q.undone.answer !== "string" || !q.undone.answer)) { line({ error: "undone needs the answer taken back" }); return res.end(); }
                const undone = q.undone ? { answer: q.undone.answer, reason: q.undone.reason || null } : undefined;
                let note, answer = null; // answer: theirs, once written, for the log if what follows it fails
                try {
                    note = q.does ? thePlay().does(q.person, q.does) : null;
                    if (q.command) note = await thePlay().command(q.command, q.person);
                } catch (e) { line({ error: e.message }); return res.end(); }
                const quests = thePlay().watching(q.person); // live quests talk with them would move on, for them to judge
                const standing = thePlay().standing(q.person); // the Author's replies, already taps: not to be offered again
                // q.greet: the traveller comes to them, and they speak first (chat.greet); else what the traveller says.
                (q.greet ? theChat().greet(q.person, q.talk, text => line({ text }), { quests, standing, undone })
                    : theChat().turn(q.person, q.talk, q.say, text => line({ text }), { note, quests, standing, undone })).then(async a => {
                    answer = a.text;
                    a.moved.forEach(card => { console.log(`${new Date().toISOString()} ${q.person} moved quest ${card} on`); thePlay().moved(card, q.person, q.greet ? null : q.say, a.text); });
                    // The Author's standing replies the person set aside, as not fitting this moment (chat.js "dropped"): the
                    // page hides them with this line only.
                    if (a.dropped.length) console.log(`${new Date().toISOString()} ${q.person} set aside standing replies for this line: ${a.dropped.map(x => JSON.stringify(x)).join(", ")}`);
                    // What the turn did in the world (chat.js "acts"), done by the sim; a refusal is set right in one more line.
                    const e = await thePlay().enact(q.person, a.acts, q.does && q.does.button || null);
                    const unfit = thePlay().turnOn(q.person, a.button);
                    if (unfit) console.log(`${new Date().toISOString()} ${unfit}: not shown`);
                    if (e.done.length) console.log(`${new Date().toISOString()} talk with ${q.person} did: ${e.done.join("; ")}`);
                    let correction = null;
                    if (e.refused) {
                        console.log(`${new Date().toISOString()} talk with ${q.person} REFUSED: ${e.refused}`);
                        const c = await theChat().correct(q.person, [...q.talk, ...(q.greet ? [] : [{ who: "traveller", text: q.say }]), { who: "them", text: a.text }], e.refused);
                        correction = c.text;
                        a.cost += c.cost;
                    }
                    const learned = thePlay().learn(a.text, q.person); // the places and things it names, now known to the traveller
                    if (learned.length) console.log(`${new Date().toISOString()} learned ${learned.join(", ")}`);
                    console.log(`${new Date().toISOString()} ${q.greet ? "greeting" : "talk"} ${q.person}: ${a.seconds.toFixed(1)} s, $${a.cost.toFixed(4)} at API prices${a.retries ? `; RETRIED the answers for taps ${a.retries}x` : ""}`);
                    // after: how many lines came before it (0: a talk begun, or started over).
                    thePlay().logTalk(q.person, q.greet ? "greeting" : "say", { after: q.talk.length, said: q.greet ? null : q.say, command: q.command, does: q.does, answer: a.text, acts: e.done, refused: e.refused, correction, cost: a.cost, seconds: a.seconds });
                    line({ done: { text: a.text, acts: e.done, refused: e.refused, correction, fight: e.fight, gone: e.gone, buttons: thePlay().buttons(q.person), dropped: a.dropped, moved: a.moved, replies: thePlay().offered(q.person, a.replies), taps: a.taps, retries: a.retries, cost: a.cost, seconds: a.seconds, keeping: keepingOf(q.person, a.keeping) } });
                    res.end();
                }).catch(e => { // the turn's failure, or a correction's after it
                    console.log(`${new Date().toISOString()} talk ${q.person} FAILED: ${e.message}`);
                    line({ error: e.message });
                    res.end();
                    thePlay().logTalk(q.person, "failed", { after: q.talk.length, said: q.greet ? null : q.say, command: q.command, does: q.does, answer, error: e.message });
                });
            });
            return;
        }
        if (req.method === "POST" && req.url === "/api/chose") {
            body(q => theChat().chose(q.person, q.talk, q.name, q.answer).then(a => {
                thePlay().learn(q.answer, q.person); // a tap's answer, as the traveller saw it
                thePlay().logTalk(q.person, "tap", { after: q.talk.length, said: q.name, answer: q.answer, cost: a.cost, seconds: a.seconds });
                console.log(`${new Date().toISOString()} chose ${q.name} with ${q.person}: ${a.seconds.toFixed(1)} s, $${a.cost.toFixed(4)} at API prices${a.retries ? `; RETRIED the answers for taps ${a.retries}x` : ""}`);
                json(res, { taps: a.taps, retries: a.retries, cost: a.cost, seconds: a.seconds, keeping: keepingOf(q.person, a.keeping) });
            }, e => fail(e.message.startsWith("chat:") ? 400 : 502, e.message)));
            return;
        }
        // The door to the game (tools/simDoor.js): built on the game being played, each call (a new game is a new chat).
        if (req.method === "GET" && req.url === "/api/sim/game") return json(res, SimDoor(theChat(), thePlay()).now());
        if (req.method === "POST" && req.url === "/api/sim/ask") {
            body(q => { try { json(res, SimDoor(theChat(), thePlay()).ask(q)); } catch (e) { fail(400, e.message); } });
            return;
        }
        if (req.method === "POST" && req.url === "/api/sim/tell") {
            g.lastTurn = null; // anything done since a turn of talk ends its /undo
            body(q => SimDoor(theChat(), thePlay()).tell(q).then(a => json(res, a), e => fail(400, e.message)));
            return;
        }
        if (req.method === "GET" && req.url === "/api/report") {
            try { return json(res, statusReport()); } catch (e) { return fail(500, e.message); }
        }
        if (req.method !== "GET") return fail(405, "GET files, or POST /api/author, /api/talk, /api/chose or /api/act");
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
    const child = spawn(process.execPath, [__filename, "run", "--port", String(PORT), ...(FAKE ? ["--fake"] : []), ...(SAVES ? ["--apart", SAVES] : []), ...(BLIND ? ["--blind"] : []), ...PLANS.flatMap(d => ["--plan", d])], { detached: true, stdio: ["ignore", out, out] });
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
