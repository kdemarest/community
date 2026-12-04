#!/usr/bin/env node
// Prints one person's whole mind (Plan.md, phase 5): every part of the m-list (mind.js), labeled with
// who writes it (sim, author, actor), and, for a part still empty, the phase that fills it.
//   node tools/mind.js <person> [--seed N] [--hours N] [--json]
// <person> is an id or a first name. The town (default seed 42) runs N game hours first (default 30,
// so needs, thoughts and mood have had a day to move). --json prints the parts as data.
const model = require("./model.js");

const argv = process.argv.slice(2);
const option = (name, fallback) => {
    const i = argv.indexOf(name);
    if (i < 0) return fallback; // optional: the default is given at each call
    const v = Number(argv[i + 1]);
    if (!Number.isInteger(v) || v < 0) throw new Error(`mind: ${name} needs a whole number`);
    return v;
};
const SEED = option("--seed", 42);
const HOURS = option("--hours", 30);
const JSON_OUT = argv.includes("--json");
const who = argv.find((a, i) => !a.startsWith("--") && !["--seed", "--hours"].includes(argv[i - 1]));
if (!who) throw new Error("mind: name a person: node tools/mind.js <id or first name>");

const context = model.load();
const sim = new context.Sim({ population: 30, clockRate: 1.0, seed: SEED });
for (let m = 0; m < HOURS * 60; m++) sim.step(1000);
const world = sim.world;
const all = [...world.personList.list, ...world.community.ancestorList.list];
const person = all.find(p => p.id === who) || all.find(p => p.text.nameFirst.toLowerCase() === who.toLowerCase());
if (!person) throw new Error(`mind: no one in seed ${SEED}'s town has the id or first name "${who}"`);

const parts = context.Mind.read(person);
if (JSON_OUT) {
    console.log(JSON.stringify(parts.map(p => ({ id: p.id, part: p.key, writers: p.derived ? ["sim (read from it)"] : p.writers, value: p.value })), null, 2));
    process.exit(0);
}

const t = world.verbs.time();
console.log(`The mind of ${world.verbs.name(person.id)} (${person.id}), seed ${SEED}, day ${t.day} ${String(t.hour).padStart(2, "0")}:${String(t.minute).padStart(2, "0")}`);
console.log("");
const isEmpty = v => v === null || (Array.isArray(v) && !v.length) || (typeof v === "object" && Object.values(v).every(isEmpty));
const show = v => typeof v === "object" && v !== null ? JSON.stringify(v) : String(v);
for (const p of parts) {
    const writer = p.derived ? "sim, read from it" : p.writers.join(" and ");
    let text;
    if (p.key === "backstory") {
        const lineage = p.value.lineage.map(r => `${r.relation} ${r.id}${r.alive ? "" : " (dead)"}`).join(", ");
        text = `lineage (sim): ${lineage || "none"}` + (p.value.events.length || p.value.prose ? `; ${show({ events: p.value.events, prose: p.value.prose })}` : `; events and prose empty, phase ${p.phase} writes them`);
    } else if (p.key === "thoughts") {
        text = p.value.length ? p.value.map(th => `${th.text} (${th.mood > 0 ? "+" : ""}${th.mood}, ${th.until === null ? "while it lasts" : "until day " + Math.floor(th.until / 86400000) + " " + String(Math.floor(th.until / 3600000) % 24).padStart(2, "0") + ":00"}, by ${th.by})`).join("; ") : "none";
    } else if (isEmpty(p.value)) {
        text = `empty: phase ${p.phase} fills it`;
    } else {
        text = show(p.value);
    }
    console.log(`${p.id.padEnd(4)} ${p.title.padEnd(14)} [${writer}]  ${text}`);
}
