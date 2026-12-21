#!/usr/bin/env node
// What the model playing one person is sent for one turn (context.js; Plan.md, phase 9), exactly, with
// each part's size and what a call costs.
//   node tools/context.js <person|job> [--hour H] [--say "<words>"] [--talk] [--stage quest:N] [--only c7,c9]
//                         [--sizes] [--count] [--seed N] [--check]
// <person|job>: an id, a first name, or a job ("medic": the first who has it).
// The player is put beside them, since a context is always for a talk with the player.
// --hour H: the town runs to that hour of day 0 first (default 11: the sample's late morning).
// --say: the player's words this turn (c21). --talk: the player starts a talk first (Quest.talkStart),
//   so the quests' greeting lands in c20. --stage quest:N: sets a quest's stage first, as the author.
// --only: just those parts. --sizes: only the table of sizes and costs.
// --count: counts the tokens exactly, with two calls to Sonnet through Claude Code (about $0.10 at API
//   prices; reported), instead of estimating from the length.
// --check: builds every resident's context and checks what must hold (the cache order, no person in a
//   part cached for everyone, each part non-empty, the player's place).
const model = require("./model.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const SEED = Number(value("--seed") || 42); // optional: the test town's seed, as the other tools
const HOUR = Number(value("--hour") || 11); // optional: late morning, when most are at work
const who = argv.find((a, i) => !a.startsWith("--") && (i === 0 || !argv[i - 1].startsWith("--")));

// List prices in US dollars per million tokens (claude-api skill, models.md, 5 Dec 2026). Cache writes
// are 1.25 times input, as on every Claude model; Haiku 5.5's cache read isn't listed there, so it is
// taken as a tenth of input, as for the others.
const PRICES = {
    "Sonnet 5.5": { input: 2, write: 2.5, read: 0.10, output: 10 },
    "Haiku 5.5": { input: 0.10, write: 0.125, read: 0.01, output: 0.50, tokens: 1.3 } // its tokenizer counts about 30% more
};
const OUT_TOKENS = 150; // a reply of one to four sentences, its tool calls and three suggested replies
const CHARS_PER_TOKEN = 2.64; // measured with --count on seed 42, Jarosz at 11:00, 5 Dec 2026 (Polish names, diacritics and the verbs' JSON make it far lower than English prose's 4)

const context = model.load();
const { Sim, Context, Quest } = context;
const sim = new Sim({ population: 30, clockRate: 1.0, seed: SEED, story: false });
const world = sim.world, v = world.verbs;
const withProse = require("./prose.js").applyProse(context, world, SEED); // backstory prose and sample lines, where written (tools/prose.js)
const people = world.community.personList.list.filter(p => p.isAlive && p.mind && p !== world.player);
while (v.time().hour < HOUR) sim.step(60 * 1000); // a step of 60000 is an hour of game time

function find(name) {
    const p = world.find(name) || people.find(p => p.text.nameFirst.toLowerCase() === name.toLowerCase()) || people.find(p => p.jobType.id === name);
    if (!p) throw new Error(`context: no one "${name}" (an id, a first name, or a job)`);
    return p;
}
function besidePlayer(p) {
    const c = p.circle;
    world.player.circle.x = c.x + c.radius;
    world.player.circle.y = c.y;
}

if (argv.includes("--check")) {
    let checks = 0;
    const must = (what, ok) => { if (!ok) throw new Error("context: " + what); checks++; };
    let biggest = { n: 0 };
    people.forEach(p => {
        besidePlayer(p);
        const parts = Context.build(world, p.id);
        const order = parts.map(x => Context.caches.indexOf(x.cache));
        must(`${p.id}: parts go from cached for everyone to fresh`, order.every((o, i) => i === 0 || o >= order[i - 1]));
        must(`${p.id}: all 23 parts, each once`, parts.length === 23 && new Set(parts.map(x => x.id)).size === 23);
        const shared = parts.filter(x => x.cache === "everyone" && x.id !== "c2").map(x => x.text).join("\n"); // c2's examples use the test cast's ids
        must(`${p.id}: no part cached for everyone names them`, !shared.includes(p.text.nameFull) && !shared.includes(p.id));
        must(`${p.id}: the player is in reach (c17)`, !parts.find(x => x.id === "c17").text.includes("beyond your senses"));
        const n = Context.text(parts).length;
        if (n > biggest.n) biggest = { n, id: p.id };
    });
    // Presence (the verb meet): the one the traveller talks with knows they are with them; no one else is told so.
    v.meet(people[0].id);
    const place = id => Context.build(world, id).find(x => x.id === "c12").text;
    must("presence: the one met is told the traveller is here with them, since when", /The traveller is here with you, since \d+:\d\d/.test(place(people[0].id)));
    must("presence: no one else is", !/here with you/.test(place(people[1].id)));
    const first = Context.build(world, people[0].id).filter(x => x.cache === "everyone").map(x => x.text).join();
    must("the parts cached for everyone are the same for everyone", Context.build(world, people[5].id).filter(x => x.cache === "everyone").map(x => x.text).join() === first);
    // The factions' traces (Generation.md, rule 24): those at the town's place or of its cultures are known in town by their
    // face, never their truth; a faction no one knows exists is never spoken of.
    const { Canon } = context;
    const town = Canon.Data.town, home = Canon.World.places.find(p => p.name === town.place);
    const near = [home.id, town.culture, town.newcomers];
    const told = Context.chatWorldText();
    const traces = Canon.World.factions.flatMap(f => f.traces.map(t => Object.assign({ f }, t)));
    const here = traces.filter(t => t.refs.some(r => near.includes(r)));
    must(`the factions' traces at ${home.name} or of the town's cultures are told by their face (${here.map(t => t.name).join(", ") || "none here"})`, here.every(t => told.includes(t.seen.split(/(?<=\.) /)[0])));
    must("no trace's truth is told", traces.every(t => !told.includes(t.truth.split(/(?<=\.) /)[0])));
    must("no faction's secret is told", Canon.World.factions.every(f => !told.includes(f.secret.split(/(?<=\.) /)[0])));
    must("a faction no one knows exists is never named", Canon.World.factions.filter(Canon.unknown).every(f => !told.includes(f.name + ":")));
    console.log(`Context check passed: ${checks} checks on ${people.length} people; the longest is ${biggest.id}'s, ${biggest.n} characters.`);
    process.exit(0);
}

if (!who) throw new Error("context: name a person, a first name or a job (or --check)");
const p = find(who);
besidePlayer(p);
if (value("--stage")) {
    const [quest, stage] = value("--stage").split(":");
    v.setStage(quest, Number(stage));
}
if (argv.includes("--talk")) {
    const far = Quest.canTalk(world, p.id);
    if (far) throw new Error("context: --talk: " + far);
    Quest.talkStart(world, p.id);
}
const parts = Context.build(world, p.id, { say: value("--say") || undefined });

function table(ratio, exact) {
    const tok = x => Math.round(x.text.length / CHARS_PER_TOKEN * ratio);
    const rows = parts.map(x => ({ id: x.id, title: x.title, cache: x.cache, tokens: tok(x) }));
    const sum = c => rows.filter(r => r.cache === c).reduce((a, r) => a + r.tokens, 0);
    const everyone = sum("everyone"), mine = sum("person"), fresh = sum("fresh");
    console.log(`\n# Sizes (${exact ? "counted with Sonnet 5.5" : "estimated: characters / " + CHARS_PER_TOKEN}; tokens)`);
    rows.forEach(r => console.log(`${r.id.padEnd(4)} ${String(r.tokens).padStart(6)}  ${r.cache.padEnd(8)}  ${r.title}`));
    console.log(`Cached for everyone ${everyone}, for ${p.text.nameFirst} ${mine}, fresh ${fresh}: ${everyone + mine + fresh} in all.`);
    console.log("\n# Cost of a call, in US dollars at list prices (reply about " + OUT_TOKENS + " tokens)");
    Object.entries(PRICES).forEach(([name, pr]) => {
        const k = (pr.tokens || 1) / 1e6;
        const out = OUT_TOKENS * k * pr.output;
        const firstEver = (everyone + mine) * k * pr.write + fresh * k * pr.input + out;
        const newPerson = everyone * k * pr.read + mine * k * pr.write + fresh * k * pr.input + out;
        const nextTurn = (everyone + mine) * k * pr.read + fresh * k * pr.input + out;
        console.log(`${name}: the town's first call $${firstEver.toFixed(4)}; a new person's first turn $${newPerson.toFixed(4)}; each later turn $${nextTurn.toFixed(4)} (a 10-turn talk about $${(newPerson + 9 * nextTurn).toFixed(3)})`);
    });
    console.log("(A cache lasts 5 minutes after its last use; through Ken's subscription it is usage, not money.)");
}

(async () => {
    if (!argv.includes("--sizes")) {
        const only = value("--only") ? value("--only").split(",") : null;
        console.log(`# ${p.text.nameFull}, ${v.job(p.id)}, ${p.age}: day ${v.time().day}, ${v.time().hour}:${String(v.time().minute).padStart(2, "0")} (backstory prose written for ${withProse} of the town: node tools/prose.js writes the rest)\n`);
        console.log(Context.text(only ? parts.filter(x => only.includes(x.id)) : parts));
    }
    if (!argv.includes("--count")) return table(1, false);
    const { ask } = require("./claude.js");
    const system = "Reply with the single word ok.";
    const base = await ask("sonnet", system, "ok");
    const full = await ask("sonnet", system, Context.text(parts));
    const tokens = u => u.input_tokens + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0); // the cache fields are optional: absent when nothing was cached
    const counted = tokens(full.usage) - tokens(base.usage);
    const estimated = Context.text(parts).length / CHARS_PER_TOKEN;
    console.log(`\nCounted ${counted} tokens (estimated ${Math.round(estimated)}: ${(Context.text(parts).length / counted).toFixed(2)} characters a token); the two calls cost $${(base.cost + full.cost).toFixed(3)}.`);
    table(counted / estimated, true);
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
