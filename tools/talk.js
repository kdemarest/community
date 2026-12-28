#!/usr/bin/env node
// Talk with one person of the canon's town from the terminal, the real AI playing them (Ken, 11 Dec 2026), in a game of its own, never the
// one played on the page: it is kept in .cache/talk/, and taken up again the next time, with the talk so far.
//   node tools/talk.js <person> ["what you say"] [--new] [--fake]
// <person>: an id or a first name. With words, one turn. Without, in a terminal: a conversation you type into, line by line (an empty line
// or Ctrl-D ends it). --new starts the game and the talk over. --fake: the stand-in AIs (tools/fakeModels.js), which cost nothing.
// Each reply's cost is printed, at API prices, and goes in the ledger.
const fs = require("fs");
const path = require("path");
const readline = require("readline");
const fake = require("./fakeModels.js");
const { ROOT } = require("./model.js");
const { FILE } = require("./things.js");
const { Game, MODELS } = require("../game/game.js");

const argv = process.argv.slice(2), [who, ...rest] = argv.filter(a => !a.startsWith("--")), said = rest.join(" "), DIR = path.join(ROOT, ".cache", "talk");
if (!who) throw new Error('talk: name a person: node tools/talk.js <id or first name> ["what you say"]');

const fresh = argv.includes("--new");
const game = Game({ newGame: fresh, models: argv.includes("--fake") ? fake : MODELS, files: { saves: DIR, notes: path.join(DIR, "notes"), kinds: FILE } });
const person = game.find(who), name = person.text.called, file = path.join(DIR, `${person.id}.talk.json`);
const talk = !fresh && game.resumed && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];

async function turn(text) {
    process.stdout.write(`\n${name}: `);
    const r = await game.talk(person.id, talk, { say: text }, delta => process.stdout.write(delta));
    talk.push({ who: "player", text }, { who: "them", text: r.picked ? r.picked.line : r.text });
    fs.writeFileSync(file, JSON.stringify(talk, null, 1));
    if (r.picked) return console.log(`${r.picked.line}\n`);
    console.log(`\n(${r.seconds.toFixed(0)} s, $${r.cost.toFixed(3)} at API prices${r.acts.length ? `; ${r.acts.join(", ")}` : ""})\n`);
    await r.keeping;
}

(async () => {
    if (!talk.length) console.log(`${name}, ${person.age}, ${person.text.job}.`);
    if (said) return turn(said);
    if (!process.stdin.isTTY) throw new Error("talk: give what you say as words, or run it in a terminal to type");
    const lines = readline.createInterface({ input: process.stdin, output: process.stdout });
    process.stdout.write("> ");
    for await (const line of lines) {
        if (!line.trim()) break;
        await turn(line.trim());
        process.stdout.write("> ");
    }
    lines.close();
})().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(async () => { game.close(); await game.idle(); });
