#!/usr/bin/env node
// Prints minds (Plan.md, phases 5 and 6): every part of the m-list (mind.js), labeled with who writes
// it (sim, author, actor), and, for a part still empty, the phase that fills it.
//   node tools/mind.js <person> [--seed N] [--hours N] [--json]
//   node tools/mind.js --roll N [--write] [--model sonnet] [--seed N]
// <person> is an id or a first name. The town (default seed 42) runs N game hours first (default 30,
// so needs, thoughts and mood have had a day to move). --json prints the parts as data.
// --roll N: N of the town's grown-ups, spread across it, as rolled (generate.js). --write then has the
// author model write their prose (tools/prose.js; kept, so only once) and shows them again with it.
// Prose already kept is always shown.
const model = require("./model.js");
const { writeProse, applyProse } = require("./prose.js");

const argv = process.argv.slice(2);
const option = (name, fallback) => {
    const i = argv.indexOf(name);
    if (i < 0) return fallback; // optional: the default is given at each call
    const v = Number(argv[i + 1]);
    if (!Number.isInteger(v) || v < 0) throw new Error(`mind: ${name} needs a whole number`);
    return v;
};
const valueOf = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; };
const SEED = option("--seed", 42);
const ROLL = option("--roll", 0);
const HOURS = option("--hours", ROLL ? 0 : 30);
const WRITE = argv.includes("--write");
const MODEL = valueOf("--model") || "sonnet";
const JSON_OUT = argv.includes("--json");
const who = argv.find((a, i) => !a.startsWith("--") && !["--seed", "--hours", "--roll", "--model"].includes(argv[i - 1]));
if (!who && !ROLL) throw new Error("mind: name a person (node tools/mind.js <id or first name>), or --roll N");

const context = model.load();
const sim = new context.Sim({ population: 30, clockRate: 1.0, seed: SEED, story: false });
for (let m = 0; m < HOURS * 60; m++) sim.step(1000);
const world = sim.world;
const v = world.verbs;
applyProse(context, world, SEED);

const name = id => v.name(id).replace(/^the late /i, "");
const signed = n => (n > 0 ? "+" : "") + n;

function print(person) {
    const parts = context.Mind.read(person);
    if (JSON_OUT) {
        console.log(JSON.stringify(parts.map(p => ({ id: p.id, part: p.key, writers: p.derived ? ["sim (read from it)"] : p.writers, value: p.value })), null, 2));
        return;
    }
    const t = v.time();
    console.log(`=== ${v.name(person.id)} (${person.id}), seed ${SEED}, day ${t.day} ${String(t.hour).padStart(2, "0")}:${String(t.minute).padStart(2, "0")}`);
    const isEmpty = x => x === null || (Array.isArray(x) && !x.length) || (typeof x === "object" && Object.values(x).every(isEmpty));
    for (const p of parts) {
        const writer = p.derived ? "sim, read" : p.writers.join("+");
        const head = `${p.id.padEnd(4)} ${p.title.padEnd(14)} [${writer}]`;
        const val = p.value;
        let lines;
        if (p.key === "identity") lines = [`${val.name}, ${val.age}, ${val.gender}${val.alive ? "" : ", dead"}`];
        else if (p.key === "body") lines = [`${val.build}; ${[...val.marks, ...val.ailments].join("; ") || "nothing to remark"}`];
        else if (p.key === "role") lines = val ? [`${val.job}${val.skill ? ", " + val.skill : ""}${person.venue ? ", at the " + person.venue.text.name + " (" + val.workplace + ")" : ""}; ${context.Canon.salt(val.salt)}${val.coworkers.length ? "; works with " + val.coworkers.map(name).join(", ") : ""}`] : ["none"];
        else if (p.key === "backstory") {
            lines = [`family (sim): ${val.lineage.map(r => `${r.relation} ${name(r.id)}${r.alive ? "" : " (dead)"}`).join(", ") || "none"}`];
            val.events.forEach(e => lines.push(`age ${String(e.age).padStart(2)}: ${e.text}  (${e.by})`));
            lines.push(val.prose ? `prose: ${val.prose}` : "prose: not written yet (tools/prose.js, or --write)");
        }
        else if (p.key === "needs") lines = [Object.entries(val).map(([k, n]) => `${k} ${n}`).join(", ")];
        else if (p.key === "mood") lines = [`${val.mood}, ${val.word}`];
        else if (p.key === "thoughts") lines = val.length ? val.map(th => `${th.text} (${signed(th.mood)}, ${th.until === null ? "while it lasts" : "for a while"}, ${th.by})`) : ["none"];
        else if (p.key === "relationships") lines = Object.keys(val).length ? Object.entries(val).sort((a, b) => b[1].value - a[1].value).map(([id, r]) => `${name(id)} ${signed(r.value)}${r.reasons.length ? ": " + r.reasons.join("; ") : ""}${r.knot ? ` [knot, ${r.knot.id}: ${r.knot.text}]` : ""}`) : ["none"];
        else if (p.key === "opinions") lines = Object.keys(val).length ? Object.entries(val).map(([t, s]) => `${t}: ${s}`) : ["none"];
        else if (p.key === "secrets") lines = val.length ? val.map(s => s.text) : ["none"];
        else if (p.key === "speech") lines = [`tics: ${val.style.join("; ") || "none"}`, ...(val.samples.length ? val.samples.map(s => `"${s}"`) : ["samples: not written yet"])];
        else if (p.key === "perception") lines = [`notices ${val.notices.join(", ") || "nothing in particular"}; misses ${val.misses.join(", ") || "little"}`];
        else if (p.key === "habits") lines = val ? [`routine ${val.routine}; now ${val.doing.activity}${val.doing.at ? " at " + val.doing.at : ""}${val.doing.until === null ? "" : " until " + val.doing.until + ":00"}`] : ["none"];
        else if (p.key === "limits") lines = [...(val.length ? val : ["none"]), ...person.mind.exceptions.map(x => `exception (${x.id}): ${x.how}${x.by ? ", " + name(x.by) : ""}`)];
        else if (p.key === "possessions") lines = [`${context.Canon.salt(val.salt)}; carries ${val.carries.join(", ") || "nothing"}; at home ${val.atHome.join(", ") || "nothing much"}`];
        else if (p.key === "home") lines = val ? [`${val.id}, with ${val.with.map(w => `${w.relation} ${name(w.id)}`).join(", ") || "no one"}`] : ["none"];
        else if (isEmpty(val)) lines = [p.phase ? `empty: phase ${p.phase} fills it` : "none"];
        else lines = Array.isArray(val) ? val.map(String) : [JSON.stringify(val)];
        console.log(`${head}  ${lines[0]}`);
        lines.slice(1).forEach(l => console.log(`${" ".repeat(26)}${l}`));
    }
    console.log("");
}

if (!ROLL) {
    const all = [...world.personList.list, ...world.settlement.ancestorList.list];
    const person = all.find(p => p.id === who) || all.find(p => p.text.nameFirst.toLowerCase() === who.toLowerCase());
    if (!person) throw new Error(`mind: no one in seed ${SEED}'s town has the id or first name "${who}"`);
    print(person);
} else {
    const grown = world.personList.list.filter(p => p.isAlive && !p.noHabits && !p.isMinor);
    if (ROLL > grown.length) throw new Error(`mind: the town has ${grown.length} grown-ups, not ${ROLL}`);
    const step = grown.length / ROLL;
    const chosen = Array.from({ length: ROLL }, (_, i) => grown[Math.floor(i * step)]);
    chosen.forEach(print);
    if (WRITE) {
        console.log(`--- The author model (${MODEL}) writes their prose...\n`);
        writeProse(context, world, SEED, chosen, MODEL).then(results => {
            applyProse(context, world, SEED);
            chosen.forEach(print);
            const cost = results.reduce((s, r) => s + r.cost, 0);
            console.log(`${results.filter(r => !r.cached).length} written, ${results.filter(r => r.cached).length} kept already; $${cost.toFixed(2)} at API prices`);
        }).catch(e => {
            console.error(e.message);
            process.exit(1);
        });
    }
}
