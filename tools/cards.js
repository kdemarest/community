#!/usr/bin/env node
// Draws a town's quest cards and casts them onto its people (cards.js; Quests.md, "Cards before people"):
// one Town Concern, one world arc and six others, no axis or type twice. Calls no model.
//   node tools/cards.js [--seed <text>] [--check]
// --seed: the draw's seed, to draw the same again; optional, a fresh one without, printed.
// --check: checks the types, then draws and casts 50 seeds, each checked (Cards.check).
const model = require("./model.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const { Sim, Cards, QuestTypes, Generate, Canon, JobTypeHash } = model.load();
const sim = Sim.ofTown();
const world = sim.world, v = world.verbs;
const deal = seed => {
    const rng = Generate.generatorFor(seed);
    const cards = Cards.cast(rng, world, Cards.draw(rng, Canon.World, Canon.Data));
    return { cards, figures: Cards.check(world, cards) };
};

if (argv.includes("--check")) {
    const n = QuestTypes.check();
    const most = [];
    for (let i = 0; i < 50; i++) most.push(deal("check " + i).figures.mostRoles);
    console.log(`Cards check passed: ${n} types; 50 draws cast and checked (most roles one person carried: ${Math.max(...most)}).`);
    process.exit(0);
}

QuestTypes.check();
const SEED = value("--seed") || String(Date.now());
const { cards, figures } = deal(SEED);
const who = id => { const p = world.find(id); return `${v.name(id)} (${p.age}, ${v.job(id)})`; };
const slot = { concern: "Town Concern", arc: "World arc", other: "Other" };
const leans = new Map();
console.log(`Cards for ${Canon.Data.settlement.name}, seed "${SEED}"\n`);
cards.forEach((c, i) => {
    const t = QuestTypes.find(c.type);
    console.log(`${i + 1}. ${slot[c.slot]}: ${t.name}, about ${c.subject.name} (${c.subject.axis})`);
    console.log(`   ${t.shape}.`);
    console.log(`   twist: ${c.twist}${c.complication ? `; with ${QuestTypes.complications.find(x => x.id === c.complication).is}` : ""}`);
    console.log(`   hooks: ${c.hooks.map(h => `${h} (${QuestTypes.hooks[h].is})`).join("; ")}`);
    Object.entries(t.roles).forEach(([id, r]) => {
        const x = c.roles[id];
        if (!x) return;
        const marks = [r.giver && "giver", r.claimant && "claimant", r.refuses && "refuses"].filter(Boolean);
        const kin = r.kinOf ? `, kin of the ${r.kinOf}` : "";
        const becomes = x.becomes ? `, who becomes the town's ${x.becomes}${JobTypeHash[x.becomes] ? "" : " (a job the sim must add)"}` : "";
        console.log(`   ${id}: ${x.person ? who(x.person) + becomes : `someone not in town${kin}, made by the story`}${marks.length ? ` [${marks.join(", ")}]` : ""}${r.foe ? " [fought]" : ""}: ${r.is}`);
        if (x.person && r.leans) leans.set(x.person, [...(leans.get(x.person) || []), ...r.leans]);
    });
    const at = id => { const a = c.away.find(x => x.area === id); return a.name || `a new Area (${a.hint})`; };
    const regionName = id => id ? Canon.World.places.find(p => p.id === id).name : "no region yet";
    c.away.forEach(a => console.log(`   away: ${a.hint}: ${a.name ? `${a.name} (${a.kind}${a.kind === "region" ? "" : ", off " + regionName(a.region)}), a place of the world` : `a new Area off ${regionName(a.region)}, its kind and name written by the story`}`));
    c.things.forEach(t => console.log(`   to find: ${t.is}, ${t.with ? "carried by the " + t.with : t.town ? "in town" : "at " + at(t.at)}`));
    c.foes.forEach(f => console.log(`   to fight: the ${f.role}${f.at ? ", at " + at(f.at) : ""}`));
    if (c.pointers.length) console.log(`   points the way: ${c.pointers.map(who).join(", ")}`);
    console.log(`   acts beyond talk: ${t.needs.length ? t.needs.join(", ") : "none"}\n`);
});
console.log(`${figures.people} residents: ${figures.cast} cast in roles (the most, ${figures.mostRoles}), ${figures.pointers} pointing the way.`);
if (leans.size) console.log("Minds lean, when rolled: " + [...leans].map(([id, l]) => `${v.name(id)} to ${[...new Set(l)].join("/")}`).join("; "));
