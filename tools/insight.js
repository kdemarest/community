#!/usr/bin/env node
// Insight from Node, as the page's Insight choice asks it (insight.js): talks with a person in seed N's
// town, then asks the Author why the talk is going as it is, and prints the context it was given and
// the answer, with its cost.
//   node tools/insight.js <person> [--seed N] [--hours N] [--choose 0,1] [--context] [--model sonnet]
// <person>: an id or a first name. --choose picks those choices in turn after the greeting. --context
// prints only the context, with no call.
const model = require("./model.js");
const { ask } = require("./claude.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const SEED = Number(value("--seed") || 42);
const HOURS = Number(value("--hours") || 10);
const CHOOSE = value("--choose") ? value("--choose").split(",").map(Number) : [];
const who = argv.find((a, i) => !a.startsWith("--") && !["--seed", "--hours", "--choose", "--model"].includes(argv[i - 1]));
if (!who) throw new Error("insight: name a person (node tools/insight.js <id or first name>)");

const context = model.load();
const sim = new context.Sim({ population: 30, clockRate: 1.0, seed: SEED, story: false });
for (let m = 0; m < HOURS * 60; m++) sim.step(1000);
const world = sim.world;
const person = world.personList.list.find(p => p.id === who) || world.personList.list.find(p => p.text.nameFirst.toLowerCase() === who.toLowerCase());
if (!person) throw new Error(`insight: no one in seed ${SEED}'s town is "${who}"`);

// Walk over, as the page's dialog does, then talk.
world.verbsFor({ role: "actor", person: "player" }).goTo(person.id);
for (let s = 0; context.Quest.canTalk(world, person.id) && s < 6 * 60; s++) sim.step(1000);
const transcript = [];
let state = context.Quest.talkStart(world, person.id);
transcript.push(...state.lines);
for (const n of CHOOSE) {
    if (!state.choices[n]) throw new Error(`insight: no choice ${n}; the choices are: ${state.choices.map((c, i) => `${i} "${c.text}"`).join(", ")}`);
    state = context.Quest.talkChoose(world, n); // its lines begin with the player's choice
    transcript.push(...state.lines);
}
const text = context.Insight.context(world, person.id, transcript);
console.log(text);
if (argv.includes("--context")) process.exit(0);
const MODEL = value("--model") || context.Insight.model;
console.log(`\n--- Insight, from ${MODEL} ---`);
ask(MODEL, context.Insight.system(), text).then(a => {
    console.log(a.text);
    console.log(`\n(${a.seconds.toFixed(0)} s, $${a.cost.toFixed(4)} at API prices, on the subscription)`);
}).catch(e => { console.error(e.message); process.exit(1); });
