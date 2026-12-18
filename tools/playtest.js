#!/usr/bin/env node
// A playtest's driver (Quest Writing.md, "Testing a quest"): plays the talk simulator as a player would, many moves in
// one run, against a test server of its own (tools/serve.js --apart, port 8094). Never a guessed wait: after a turn
// that moved a quest on, it waits on the server (GET /api/idle) until the Author's step is written, then prints the
// quest log's new line. Each person's talk is kept in <dir>/talks.json, as talk.html keeps it in the browser.
// The game is saved in <dir> too (game.json, tools/chat.js): a playtest started again in its dir goes on where it was.
//   node tools/playtest.js start <dir> [--plan plans/<folder>]...   a blind test server, its talk, journal and item kinds in <dir>
//   node tools/playtest.js stop                                      stops it
//   node tools/playtest.js <dir> '<move>' '<move>' ...               the moves, in order; the first that fails stops the rest
// Moves (a person by id, or by first name when only one has it, of those the menu lists to talk with):
//   greet <person>                   walk up to them; they speak first
//   say <person>: <words>            say it to them; "say Nóra: Here it is. | give <thing>" does a reply's act as it is said
//                                    (give, pay <amount>, take <thing>, drop <thing>)
//   bye <person>                     leave them; what the talk leaves behind is written to their mind
//   act <json>                       a menu act: {"act":"travel","to":"<area>"}, {"act":"wait","hours":N}, {"act":"take","thing":"<id>"}
//   menu                             where the traveller is, who is here, where they may go, what they see and carry
//   log                              the quest log
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const PORT = 8094; // the playtests' own (8091 is Ken's, 8092 talkcheck's)
const BASE = `http://localhost:${PORT}`;
const argv = process.argv.slice(2);

async function get(url) { const r = await fetch(BASE + url); if (!r.ok) throw new Error(`playtest: GET ${url}: ${r.status} ${await r.text()}`); return r.json(); }
async function post(url, body) {
    const r = await fetch(BASE + url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`playtest: POST ${url}: ${r.status} ${await r.text()}`);
    return r;
}
const serve = args => execFileSync("node", [path.join(__dirname, "serve.js"), ...args, "--port", String(PORT)], { encoding: "utf8" }).trim();

async function main() {
    if (argv[0] === "start") {
        if (!argv[1]) throw new Error("playtest: start <dir>: where its talk, journal and item kinds go");
        fs.mkdirSync(argv[1], { recursive: true });
        console.log(serve(["start", "--apart", path.resolve(argv[1]), "--blind", ...argv.slice(2)]));
        for (let i = 0; ; i++) { // the server's own answer says it is up: no guessed wait
            try { await get("/api/idle"); return; } catch (e) { if (i > 300) throw new Error(`playtest: the server didn't answer: ${e.message}`, { cause: e }); await new Promise(r => setTimeout(r, 200)); }
        }
    }
    if (argv[0] === "stop") return console.log(serve(["stop"]));
    const dir = argv[0];
    if (!dir || !fs.existsSync(dir)) throw new Error("playtest: <dir> '<move>'...: the playtest's folder (playtest.js start <dir> makes it)");
    const FILE = path.join(dir, "talks.json");
    const talks = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : {};
    const who = async name => {
        const v = await get("/api/play");
        if (v.talk.some(p => p.id === name)) return name;
        const m = v.talk.filter(p => p.name.split(" ")[0].toLowerCase() === name.toLowerCase());
        if (m.length !== 1) throw new Error(`playtest: "${name}" is ${m.length ? "more than one" : "no one"} here to talk with (${v.talk.map(p => p.name).join(", ")})`);
        return m[0].id;
    };
    const lastLog = {};
    const showLog = async () => { (await get("/api/play")).quests.forEach(q => { const l = q.log[q.log.length - 1]; if (l !== lastLog[q.card]) console.log(`  QUEST LOG: ${l}`); lastLog[q.card] = l; }); };
    (await get("/api/play")).quests.forEach(q => { lastLog[q.card] = q.log[q.log.length - 1]; });
    async function talk(person, q) {
        const lines = (await (await post("/api/talk", { person, talk: talks[person] || [], ...q })).text()).split("\n").filter(Boolean).map(l => JSON.parse(l));
        const err = lines.find(l => l.error);
        if (err) throw new Error(`playtest: talk with ${person}: ${err.error}`);
        const d = lines.find(l => l.done).done;
        talks[person] = talks[person] || [];
        if (q.say) talks[person].push({ who: "traveller", text: q.say });
        talks[person].push({ who: "them", text: d.correction ? d.text + " " + d.correction : d.text });
        fs.writeFileSync(FILE, JSON.stringify(talks, null, 1));
        console.log(`${person}: ${d.text}`);
        if (d.correction) console.log(`  (corrected: ${d.correction})`);
        if (d.acts.length) console.log(`  DID: ${d.acts.join("; ")}`);
        if (d.refused) console.log(`  REFUSED: ${d.refused}`);
        if (d.replies && d.replies.length) console.log(`  replies: ${d.replies.map(x => x.say).join(" | ")}`);
        if (d.moved.length) await get("/api/idle"); // the Author's next step, written
        await showLog();
    }
    for (const move of argv.slice(1)) {
        console.log(`> ${move}`);
        const [verb, ...rest] = move.split(" "), arg = rest.join(" ");
        if (verb === "greet") await talk(await who(arg), { greet: true });
        else if (verb === "say") {
            const m = arg.match(/^([^:]+):\s*(.*?)(?:\s*\|\s*(give|pay|take|drop) (\S+))?$/s);
            if (!m) throw new Error(`playtest: say <person>: <words> [| give <thing>]: not "${move}"`);
            const does = m[3] ? (m[3] === "pay" ? { verb: "pay", amount: Number(m[4]) } : { verb: m[3], thing: m[4] }) : null;
            await talk(await who(m[1].trim()), { say: m[2], ...(does ? { does } : {}) });
        } else if (verb === "bye") {
            const person = await who(arg);
            const b = await (await post("/api/bye", { person, talk: talks[person] || [] })).json();
            console.log(`  they remember: ${b.memory}${b.feeling ? ` (feels ${b.feeling.change > 0 ? "+" : ""}${b.feeling.change}: ${b.feeling.why})` : ""}`);
        } else if (verb === "act") {
            const v = await (await post("/api/act", JSON.parse(arg))).json();
            if (v.error) throw new Error(`playtest: ${move}: ${v.error}`);
            await get("/api/idle"); // an act's check may have moved a quest on
            console.log(`  ${v.location.name}, day ${v.time.day} hour ${v.time.hour}; carrying: ${v.carrying.map(t => `${t.is} [${t.id}]`).join(", ") || "nothing"}`);
            await showLog();
        } else if (verb === "menu") {
            const v = await get("/api/play");
            console.log([`  at ${v.location.name}${v.location.shows ? ": " + v.location.shows : ""}; day ${v.time.day} hour ${v.time.hour}; ${v.salt} salt`,
                `  talk: ${v.talk.map(p => `${p.name} (${p.job})`).join(", ")}`,
                v.location.id !== "town" && v.fight && v.fight.length ? `  fight: ${v.fight.map(p => p.name).join(", ")}` : null,
                `  go: ${v.travel.map(t => `${t.name} [${t.id}], ${t.hours} h`).join("; ")}`,
                `  see: ${v.find.map(t => `${t.is} [${t.id}]${t.carriedBy ? ", " + t.carriedBy + " has it" : ""}`).join("; ") || "nothing"}`,
                `  carrying: ${v.carrying.map(t => `${t.is} [${t.id}]`).join(", ") || "nothing"}`,
                v.company.length ? `  with you: ${v.company.map(p => p.name).join(", ")}` : null].filter(Boolean).join("\n"));
        } else if (verb === "log") (await get("/api/play")).quests.forEach(q => console.log(`  quest${q.done ? " (done)" : ""}:\n${q.log.map(l => "    " + l).join("\n")}`));
        else throw new Error(`playtest: no move "${verb}" (greet, say, bye, act, menu, log)`);
    }
}
main().catch(e => { console.error(e.message); process.exit(1); });
