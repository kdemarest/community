#!/usr/bin/env node
// Draws a quest's seed in the canon's town (questSeed.js): a giver, someone the player is talking to,
// and ONE axis of the world with one entry of it. Calls no model.
//   node tools/seed.js [--seed <text>]
// --seed: the draw's seed, to draw the same again; optional, a fresh one without, printed.
const model = require("./model.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const { Sim, QuestSeed, Generate, Mind, Canon } = model.load();
const sim = Sim.ofTown();
const world = sim.world, v = world.verbs;

const SEED = value("--seed") || String(Date.now());
const ix = Canon.refIndex(Canon.World, Canon.Data);
const seed = QuestSeed.pick(world, Generate.generatorFor(SEED));
const p = world.find(seed.giver);
const m = Mind.sheet(p, ["role", "traits", "values", "secrets", "goals", "home"]);
// What the town's story (canonData.js) says of them: the offices they hold, and the troubles, rumors and opening about them.
const s = Canon.Data.settlement;
const story = s.offices.filter(o => o.holder === p.id).map(o => "holds the office of " + o.office)
    .concat(["opening", "troubles", "rumors"].flatMap(k => s[k].filter(x => x.about.includes(p.id)).map(x => `(${k === "opening" ? "the opening" : k.slice(0, -1)}) ${x.text}`)));
const strong = Object.entries(p.mind.relationships).filter(([id, r]) => id !== "player" && Math.abs(r.value) >= 20 && v.isAlive(id))
    .map(([id, r]) => `${v.name(id)} ${r.value > 0 ? "+" : ""}${r.value}${r.reasons.length ? " (" + r.reasons[0] + ")" : ""}`);
console.log([
    `The giver: ${v.name(p.id)} (${p.id}), ${p.age}, ${v.gender(p.id)}, ${Canon.Data.settlement.name}`,
    `  work: ${m.role ? `${m.role.job}${m.role.trade ? ", " + m.role.trade : ""}${p.venue ? ", at " + p.venue.text.name : ""}` : "none"}`,
    `  home: ${m.home && m.home.length ? m.home.join(", ") : "lives alone"}`,
    `  traits: ${p.mind.traits.join(", ")}; values: ${(m.values || []).join(", ")}`,
    strong.length ? `  feels strongly: ${strong.join("; ")}` : null,
    p.mind.secrets.length ? `  secrets: ${p.mind.secrets.map(s => s.text).join("; ")}` : null,
    p.mind.goals.length ? `  wants: ${p.mind.goals.join("; ")}` : null,
    ...story.map(x => `  in the town's story: ${x}`),
    "",
    `The axis: ${seed.axis.name} (axis ${seed.axis.num}): ${seed.entry.name}`,
    `  ${seed.entry.text}`,
    `  touches: ${seed.entry.refs.map(id => `${ix[id].entry.name} (${ix[id].list})`).join(", ") || "nothing named"}`,
    "",
    `(seed ${SEED})`
].filter(x => x !== null).join("\n"));
