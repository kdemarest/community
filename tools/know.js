#!/usr/bin/env node
// What one person knows (knowledge.js; Plan.md, phase 8), and how it spreads.
//   node tools/know.js <person|job> [--about <id|words>] [--query '<js>'] [--days N] [--seed N] [--check]
// <person|job>: an id, a first name, or a job ("medic": the first who has it).
// Without --about or --query: what they know, by kind, with how they came to know it, and the gap
// between that and the Author's truth for illnesses and secrets.
// --about: recall(about), as the mind's tool will (an id, or words).
// --query: a JS function of the person's read-only view k (k.me, k.people(), k.facts({kind, about}),
//   k.recall(about)), run as them within 200 ms: e.g. --query 'k => k.facts({kind:"illness"}).map(f => f.text)'.
// --days N: runs the town N days first, so gossip spreads; prints what they learned and from whom.
// --check: checks what must hold (the healer's knowledge, secrets, spreading, read-only queries, the
//   deadline, gaps, establish and correct, an alarm's speed, a save's round trip).
const model = require("./model.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const SEED_GIVEN = value("--seed"); // optional: the test town's seed, as the other tools (42)
const DAYS = Number(value("--days") || 0); // optional: no days run
const who = argv.find((a, i) => !a.startsWith("--") && (i === 0 || !argv[i - 1].startsWith("--")));

const context = model.load();
const { Sim, Knowledge } = context;
const build = seed => new Sim({ population: 30, clockRate: 1.0, seed, story: false });
const hasHealer = s => s.world.community.personList.list.some(p => p.isAlive && Knowledge.healerJobs.includes(p.jobType.id));
// --check needs a town with a healer. Which seeds have one changes whenever the town's names change (a
// culture's kit), so without --seed the check takes the first seed from 42 whose town has one, and says so.
let SEED = SEED_GIVEN === null ? 42 : Number(SEED_GIVEN);
let sim = build(SEED);
if (argv.includes("--check") && SEED_GIVEN === null) {
    while (!hasHealer(sim) && SEED < 42 + 50) sim = build(++SEED);
    if (!hasHealer(sim)) throw new Error("know: no town of seeds 42 to 92 has a healer (Knowledge.healerJobs); the check needs one");
    console.log(`(seed ${SEED}: the first from 42 whose town has a healer)`);
}
const world = sim.world, v = world.verbs;
const people = world.community.personList.list.filter(p => p.isAlive && p.mind && p !== world.player);
const runDays = n => { const end = v.time().day + n; while (v.time().day < end) sim.step(60 * 1000); }; // a step of 60000 is an hour of game time

function find(name) {
    const p = world.find(name) || people.find(p => p.text.nameFirst.toLowerCase() === name.toLowerCase()) || people.find(p => p.jobType.id === name);
    if (!p) throw new Error(`know: no one "${name}" (an id, a first name, or a job)`);
    return p;
}

if (argv.includes("--check")) {
    let checks = 0;
    const must = (what, ok) => { if (!ok) throw new Error("know: " + what); checks++; console.log("ok   " + what); };
    const facts = () => Object.values(world.knowledge.facts);
    const healer = people.find(p => Knowledge.healerJobs.includes(p.jobType.id));
    must(`the town has a healer (${healer && healer.id})`, !!healer);
    const illnesses = facts().filter(f => f.kind === "illness");
    const seen = illnesses.filter(f => Knowledge.holding(world, healer.id, f));
    const unseen = illnesses.filter(f => !Knowledge.holding(world, healer.id, f));
    must(`the healer knows the ailments of those who'd see them (${seen.length} of ${illnesses.length})`, seen.length > 0);
    const ailmentOf = f => f.text.slice(f.text.indexOf(": ") + 2);
    must(`and not of those who wouldn't, each for a reason (${unseen.length})`, unseen.length > 0 && unseen.every(f => { const pt = world.find(f.about[0]); return typeof Knowledge.toldHealer(world, pt, healer, ailmentOf(f)) === "string"; }));
    const secret = facts().find(f => f.kind === "secret");
    const outsider = people.find(p => !Knowledge.holding(world, p.id, secret) && !secret.about.includes(p.id));
    must(`a secret is held only by its holders at first ("${secret.text}")`, !!outsider && Object.keys(secret.holders).length <= 2);
    must("everyone knows a town fact; the player doesn't", people.every(p => Knowledge.holding(world, p.id, facts().find(f => f.scope === "settlement"))) && !Knowledge.holding(world, "player", facts().find(f => f.scope === "settlement")));
    const fire = Knowledge.add(world, { text: "the mill burned down", kind: "event", scope: "holders", juice: 0.9, urgency: "alarm", holders: { [people[3].id]: { from: "saw it", day: v.time().day, sure: 1 } }, by: "sim" });
    for (let m = 0; m < 30; m += 5) sim.step(5 * 1000); // five game minutes a step
    const alarmed = people.filter(p => Knowledge.holding(world, p.id, fire)).length;
    must(`an alarm travels in minutes: ${alarmed} of ${people.length} knew the mill burned within half an hour`, alarmed > people.length / 2);
    const before = world.knowledge.told;
    const teller = people.find(p => p.mind.traits.includes("gossip")) || people[0];
    const news = Knowledge.establish(world, { text: "the Sunwarden dropped the chain's pin at the dawn hoisting", about: [], scope: "holders", juice: 0.9, holders: { [teller.id]: { from: "saw it", day: v.time().day, sure: 1 } } }, "author");
    runDays(10);
    const heard = people.filter(p => Knowledge.holding(world, p.id, news)).length;
    must(`fresh news travels: ${heard} of ${people.length} heard it in ten days, from one who saw it`, heard > 3);
    must(`in ten days, people told each other things (${world.knowledge.told - before} tellings)`, world.knowledge.told > before);
    const told = facts().flatMap(f => Object.values(f.holders)).filter(h => world.find(h.from));
    must("each telling says who told it and when", told.length > 0 && told.every(h => Number.isInteger(h.day)));
    const answer = Knowledge.query(world, healer.id, k => { const f = k.facts(); f.length = 0; return k.facts().length; });
    must(`a query can't change what is known (${answer} facts after it emptied its copy)`, answer > 0);
    let late = null;
    try { Knowledge.query(world, healer.id, k => { const end = Date.now() + 30; while (Date.now() < end); return k.facts(); }, 10); } catch (e) { late = e.message; }
    must(`a query past its time fails loudly ("${late}")`, !!late && /ran past its time/.test(late));
    const nothing = Knowledge.recall(world, healer.id, "the price of moon-silver in Szalvar");
    must("recalling what no one knows says so, and logs a gap for Ken", nothing.none && world.knowledge.gaps.includes("the price of moon-silver in Szalvar"));
    let refused = null;
    try { Knowledge.establish(world, { text: "x", about: [], scope: "nowhere" }, "author"); } catch (e) { refused = e.message; }
    must("establish refuses a fact out of shape", !!refused && /scope/.test(refused));
    const fav = Knowledge.establish(world, { text: v.name(healer.id) + "'s favourite food is smoked eel with barley", about: [healer.id] }, "actor", healer.id);
    must("an actor's fact is held by the one it plays, and no one else", Knowledge.holding(world, healer.id, fav) && !Knowledge.holding(world, outsider.id, fav));
    // A test town has no story (its rumors are the canon's town's), so the check whispers one of its own.
    const rumor = Knowledge.add(world, { text: v.name(outsider.id) + " waters the salt", about: [outsider.id], kind: "rumor", scope: "holders", holders: { [people[2].id]: { from: "heard it", day: v.time().day, sure: 0.5 } }, juice: 0.6, sure: 0.5, by: "sim" });
    const knower = Object.keys(rumor.holders)[0];
    Knowledge.correct(world, rumor.id, "It was never true: " + rumor.text, { [knower]: { from: "saw for themself", day: v.time().day, sure: 1 } }, "author");
    must("a correction replaces what its holder recalls", Knowledge.known(world, knower).some(x => x.f.supersedes === rumor.id) && !Knowledge.known(world, knower).some(x => x.f.id === rumor.id));
    const loaded = Sim.load(sim.save());
    must("a save keeps it all", JSON.stringify(loaded.world.knowledge) === JSON.stringify(world.knowledge));
    console.log(`Knowledge check passed: ${checks} checks; ${facts().length} facts, ${world.knowledge.told} tellings in ten days.`);
    process.exit(0);
}

if (!who) throw new Error("know: name a person, a first name or a job (or --check)");
const p = find(who);
const learnedBefore = new Set(Knowledge.known(world, p.id).map(x => x.f.id));
if (DAYS) runDays(DAYS);
console.log(`# ${p.text.nameFull}, ${v.job(p.id)}, ${p.age}${DAYS ? `, after ${DAYS} days` : ""}`);

if (value("--about")) {
    const r = Knowledge.recall(world, p.id, value("--about"));
    console.log(r.none ? `Knows nothing of "${r.about}".` : r.seen.concat(r.facts.map(f => `${f.text} (${f.from}${f.sure < 1 ? `, ${Math.round(f.sure * 100)}% sure` : ""})`)).map(s => "- " + s).join("\n"));
} else if (value("--query")) {
    const fn = new Function("return (" + value("--query") + ")")();
    console.log(JSON.stringify(Knowledge.query(world, p.id, fn), null, 1));
} else {
    const known = Knowledge.known(world, p.id);
    const byKind = {};
    known.forEach(x => { (byKind[x.f.kind] = byKind[x.f.kind] || []).push(x); });
    console.log(`Knows ${known.length} facts: ` + Object.entries(byKind).map(([k, l]) => `${l.length} ${k}`).join(", ") + ".");
    ["illness", "secret", "life", "rumor"].forEach(kind => {
        const mine = (byKind[kind] || []).filter(x => x.h.from !== "the town knows");
        if (!mine.length) return;
        console.log(`\n## ${kind}`);
        mine.forEach(x => console.log(`- ${x.f.text} (${world.find(x.h.from) ? "told by " + v.name(x.h.from) + " on day " + x.h.day : x.h.from}${x.h.sure < 1 ? `, ${Math.round(x.h.sure * 100)}% sure` : ""})`));
    });
    if (Knowledge.healerJobs.includes(p.jobType.id)) {
        const missed = Object.values(world.knowledge.facts).filter(f => f.kind === "illness" && !Knowledge.holding(world, p.id, f));
        console.log(`\n## Ailments in town ${p.text.nameFirst} doesn't know of (${missed.length})`);
        missed.forEach(f => console.log(`- ${f.text}: ${Knowledge.toldHealer(world, world.find(f.about[0]), p, f.text.slice(f.text.indexOf(": ") + 2))}`));
    }
    if (DAYS) {
        const learned = known.filter(x => !learnedBefore.has(x.f.id));
        console.log(`\n## Learned in ${DAYS} days (${learned.length})`);
        learned.forEach(x => console.log(`- ${x.f.text} (from ${world.find(x.h.from) ? v.name(x.h.from) : x.h.from})`));
    }
}
