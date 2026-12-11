#!/usr/bin/env node
// Talk with one person of the canon's town (Ken, 11 Dec 2026: "I'd like to be able to hold a conversation
// with one of them"). The actor model plays them from Context.chat (context.js): their world in brief,
// their culture, their town, their own life and moment. They only talk, for now: no verbs, no quests.
//   node tools/talk.js <person> ["what you say"] [--new] [--hour H]
// <person>: an id or a first name. With words, one turn: you say them, they answer, and the conversation
// is kept in .cache/talk/<id>.json for the next turn. Without words, in a terminal: a conversation you
// type into, line by line (an empty line or Ctrl-D ends it). --new starts the conversation over.
// --hour: the hour of the first day the town has run to before you meet them (default 11, at work).
// Each reply's cost is printed, at API prices, and goes in the ledger; so are the facts kept from it (tools/chat.js).
const fs = require("fs");
const path = require("path");
const readline = require("readline");
const model = require("./model.js");
const { Chat, plain } = require("./chat.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const HOUR = Number(value("--hour") || 11);
const words = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--hour");
const who = words[0];
const said = words.slice(1).join(" ");
if (!who) throw new Error('talk: name a person: node tools/talk.js <id or first name> ["what you say"]');

const chat = Chat(HOUR);
const person = chat.find(who);
const v = chat.world.verbs;
const CACHE = path.join(model.ROOT, ".cache", "talk");
const file = path.join(CACHE, person.id.replace(/[^\w.-]/g, "_") + ".json");
let talk = !argv.includes("--new") && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];
const name = v.name(person.id);

async function turn(text) {
    process.stdout.write(`\n${name}: `);
    const a = await chat.turn(person.id, talk, text, delta => process.stdout.write(plain(delta)));
    talk.push({ who: "traveller", text }, { who: "them", text: a.text });
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(talk, null, 1));
    console.log(`\n(${a.seconds.toFixed(0)} s, $${a.cost.toFixed(3)} at API prices; answers ready for ${Object.keys(a.taps).join(", ") || "nothing"})`);
    const k = await a.keeping;
    k.kept.forEach(f => console.log(f.mistaken ? `  kept on ${f.page}, mistaken: ${f.fact} (really: ${f.mistaken.truth}; ${f.mistaken.source})` : `  kept on ${f.page}: ${f.fact}`));
    console.log(`(kept in ${k.seconds.toFixed(0)} s more, $${k.cost.toFixed(3)})\n`);
}

(async () => {
    if (!talk.length) console.log(`${name}, ${person.age}, ${v.job(person.id)}. (${chat.system(person.id).length} characters of context)`);
    if (said) return turn(said).then(() => chat.close());
    if (!process.stdin.isTTY) throw new Error("talk: give what you say as words, or run it in a terminal to type");
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    process.stdout.write("> ");
    for await (const line of rl) {
        if (!line.trim()) break;
        await turn(line.trim());
        process.stdout.write("> ");
    }
    rl.close();
    chat.close();
})().catch(e => {
    console.error(e.message);
    chat.close();
    process.exit(1);
});

