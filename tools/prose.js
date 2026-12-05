#!/usr/bin/env node
// The "then write" of Plan.md phase 6: the author model writes each person's prose once (a backstory
// paragraph and three sample lines of speech), held to what was rolled for them (generate.js) and to
// the canon (canonData.js). The prose is kept in .cache/prose/seed-<seed>/<id>.json (not tracked),
// keyed by what it was written from: a mind rolled differently is written again, the same one never.
//   node tools/prose.js [--seed N] [--model sonnet] [--only id,id] [--population N]   writes what's missing
// As a module, for the tools that show minds:
//   const { writeProse, applyProse } = require("./prose.js");
//   await writeProse(context, world, seed, people, model) -> [{ id, cached, cost }]
//   applyProse(world, seed) puts what is kept into the minds (backstory.prose, speech.samples)
// The page has no model to call: its minds go without prose until the bridge (phase 10).
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const model = require("./model.js");
const { ask, pool, jsonBlock } = require("./claude.js");

const CACHE = path.join(model.ROOT, ".cache", "prose");

// What the writer is given about one person: the rolled mind, the facts, nothing the sim will change
// later (needs, mood, where they are now).
function sheetFor(context, person) {
    const keep = ["identity", "body", "backstory", "role", "traits", "values", "relationships", "opinions", "secrets", "goals", "quirks", "speech", "perception", "limits", "possessions", "home"];
    const v = person.world.verbs;
    const parts = context.Mind.read(person).filter(p => keep.includes(p.key));
    const out = {};
    parts.forEach(p => {
        let value = p.value;
        if (p.key === "backstory") value = { lineage: value.lineage.map(r => `${r.relation}: ${v.name(r.id)}${r.alive ? "" : " (dead)"}`), events: value.events.map(e => `age ${e.age}: ${e.text}`) };
        if (p.key === "relationships") value = Object.entries(value).map(([id, r]) => `${v.name(id)} (${v.isAlive(id) ? v.job(id) : "dead"}): ${r.value > 0 ? "+" : ""}${r.value}${r.reasons.length ? ", " + r.reasons.join("; ") : ""}`);
        if (p.key === "speech") value = { tics: value.style };
        if (p.key === "role" && value) value = Object.assign({}, value, { workplace: person.venue ? person.venue.text.name : null, coworkers: value.coworkers.map(id => v.name(id)) });
        if (p.key === "home") value = value ? value.with.map(w => `${w.relation}: ${v.name(w.id)}`) : null;
        out[p.title.toLowerCase()] = value;
    });
    return out;
}

function systemPrompt(context) {
    const { Canon } = context;
    const c = Canon.Data.culture;
    return [
        `You write the people of ${Canon.Data.settlement.name}, a town in ${Canon.Data.region.name}, for a simulation in which AI plays each of them. For one person at a time you are given everything rolled for them: their body, life events, traits, values, relationships with reasons, secrets, goals, quirks, speech tics, what they notice, their limits and belongings. Write from it:`,
        "1. backstory: one paragraph, 90 to 140 words, in the third person, past and present: who they are, how they came to be so, what drives them now. It is their own mind's knowledge, so it may name their secrets. Use only the people and events given; add color and detail, never a new person, a new event of consequence, or anything that contradicts a fact.",
        "2. samples: three lines they might say, each a sentence or two, in their own voice: their speech tics, their traits, the town's way of talking. One to a stranger, one about their work or day, one about someone in their life. Lines never give away a secret.",
        "", "The town's way of talking: " + c.speech,
        "Forms of address: " + c.address.join(" "),
        "Some sayings: " + c.sayings.slice(0, 8).join(" "),
        "Money: " + c.money.split(". ").slice(0, 3).join(". ") + ".",
        "The town: " + Canon.Data.settlement.summary,
        "Faith: " + Canon.Data.world.faith.split(". ").slice(0, 3).join(". ") + ".",
        "", "Answer with one ```json block: {\"backstory\": \"...\", \"samples\": [\"...\", \"...\", \"...\"]}, and nothing else."
    ].join("\n");
}

const hashOf = sheet => crypto.createHash("sha256").update(JSON.stringify(sheet)).digest("hex").slice(0, 16);
const fileFor = (seed, id) => path.join(CACHE, `seed-${seed}`, `${id.replace(/[^A-Za-z0-9.-]/g, "_")}.json`);

function kept(seed, person, sheet) {
    const f = fileFor(seed, person.id);
    if (!fs.existsSync(f)) return null;
    const k = JSON.parse(fs.readFileSync(f, "utf8"));
    return k.from === hashOf(sheet) ? k : null; // rolled differently since: written again
}

async function writeProse(context, world, seed, people, modelName) {
    const system = systemPrompt(context);
    return pool(people.map(person => async () => {
        const sheet = sheetFor(context, person);
        if (kept(seed, person, sheet)) return { id: person.id, cached: true, cost: 0 };
        const answer = await ask(modelName, system, "The person:\n" + JSON.stringify(sheet, null, 1));
        const prose = jsonBlock(answer.text, `prose for ${person.id}`);
        if (typeof prose.backstory !== "string" || !prose.backstory.trim()) throw new Error(`prose for ${person.id}: no backstory`);
        if (!Array.isArray(prose.samples) || prose.samples.length !== 3 || !prose.samples.every(s => typeof s === "string" && s.trim())) throw new Error(`prose for ${person.id}: samples must be three lines`);
        fs.mkdirSync(path.dirname(fileFor(seed, person.id)), { recursive: true });
        fs.writeFileSync(fileFor(seed, person.id), JSON.stringify({ id: person.id, from: hashOf(sheet), model: modelName, backstory: prose.backstory, samples: prose.samples }, null, 1));
        return { id: person.id, cached: false, cost: answer.cost, seconds: answer.seconds };
    }), 4);
}

// The kept prose into the minds, as the author writes it. Returns how many had prose.
function applyProse(context, world, seed) {
    let n = 0;
    world.personList.list.filter(p => p.isAlive && !p.noHabits).forEach(person => {
        const k = kept(seed, person, sheetFor(context, person));
        if (!k) return; // not written yet: the mind goes without prose (tools/prose.js writes it)
        const m = person.mind;
        m.write("backstory", Object.assign({}, m.backstory, { prose: k.backstory }), "author");
        m.write("speech", Object.assign({}, m.speech, { samples: k.samples.slice() }), "author");
        n++;
    });
    return n;
}

module.exports = { writeProse, applyProse, sheetFor };

if (require.main === module) {
    const argv = process.argv.slice(2);
    const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
    const SEED = Number(value("--seed") || 42);
    const MODEL = value("--model") || "sonnet";
    const POP = Number(value("--population") || 30);
    const only = value("--only") ? value("--only").split(",") : null;
    const context = model.load();
    const sim = new context.Sim({ population: POP, clockRate: 1.0, seed: SEED });
    let people = sim.world.personList.list.filter(p => p.isAlive && !p.noHabits);
    if (only) {
        const missing = only.filter(id => !people.some(p => p.id === id));
        if (missing.length) throw new Error(`prose: no one living has the id ${missing.join(", ")}`);
        people = people.filter(p => only.includes(p.id));
    }
    console.log(`prose: ${people.length} people of seed ${SEED}, by ${MODEL}`);
    writeProse(context, sim.world, SEED, people, MODEL).then(results => {
        const written = results.filter(r => !r.cached);
        console.log(`prose: ${written.length} written, ${results.length - written.length} kept already; $${written.reduce((s, r) => s + r.cost, 0).toFixed(2)} at API prices`);
    }).catch(e => {
        console.error(e.message);
        process.exit(1);
    });
}
