#!/usr/bin/env node
// What one person knows (knowledge.js; Plan.md, phase 8), and how it spreads.
//   node tools/know.js <person|job> [--about <id|words>] [--days N] [--seed N]
// <person|job>: an id, a first name, or a job ("medic": the first who has it).
// Without --about: what they know, by kind, with how they came to know it, and the gap
// between that and the Author's truth for illnesses and secrets.
// --about: what they recall of it (an id, or words).
// --days N: runs the town N days first, so gossip spreads; prints what they learned and from whom.
const model = require("./model.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const SEED = Number(value("--seed") || 42); // optional: the test town's seed, as the other tools
const DAYS = Number(value("--days") || 0); // optional: no days run
const who = argv.find((a, i) => !a.startsWith("--") && (i === 0 || !argv[i - 1].startsWith("--")));

const context = model.load();
const { Sim, Knowledge } = context;
const sim = new Sim({ population: 30, clockRate: 1.0, seed: SEED, story: false });
const world = sim.world, v = world.verbs;
const people = world.settlement.personList.list.filter(p => p.isAlive && p.mind && p !== world.player);
const runDays = n => { const end = v.time().day + n; while (v.time().day < end) sim.step(60 * 1000); }; // a step of 60000 is an hour of game time

function find(name) {
    const p = world.find(name) || people.find(p => p.text.nameFirst.toLowerCase() === name.toLowerCase()) || people.find(p => p.jobType.id === name);
    if (!p) throw new Error(`know: no one "${name}" (an id, a first name, or a job)`);
    return p;
}

if (!who) throw new Error("know: name a person, a first name or a job");
const p = find(who);
const learnedBefore = new Set(Knowledge.known(world, p.id).map(x => x.f.id));
if (DAYS) runDays(DAYS);
console.log(`# ${p.text.nameFull}, ${v.job(p.id)}, ${p.age}${DAYS ? `, after ${DAYS} days` : ""}`);

if (value("--about")) {
    const r = Knowledge.recall(world, p.id, value("--about"));
    console.log(r.none ? `Knows nothing of "${r.about}".` : r.seen.concat(r.facts.map(f => `${f.text} (${f.from}${f.sure < 1 ? `, ${Math.round(f.sure * 100)}% sure` : ""})`)).map(s => "- " + s).join("\n"));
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
