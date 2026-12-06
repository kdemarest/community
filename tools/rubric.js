#!/usr/bin/env node
// Scores quests and leads on the rubric's eight data criteria (rubric.js; Quests.md, "The rubric's role now").
//   node tools/rubric.js [--class <class>] [--days N] [--quests] [--leads] [--top N] [--source s] [--seed N] [--check]
// --class: the player's class (Rubric.classes: archer, blaster, brawler, druid, illusionist, monk, ninja,
//   soldier, tinker, airMage); left out, the player has none yet and class fit (r6) goes unscored.
// --days N: the town runs N days first (default 3), so there are happenings to lead from.
// --quests (the default): the authored quests, each criterion with its score and why.
// --leads: every lead, ranked; --top N shows the best N with their reasons (default 10); --source keeps one source.
// --check: checks the tables, that every quest names its activities, that scores stay in range, and
//   that the fit half follows the player (a class, what they have done).
const model = require("./model.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const SEED = Number(value("--seed") || 42); // optional: the test town's seed, as the other tools
const DAYS = Number(value("--days") || 3); // optional: a few days, for some happenings
const TOP = Number(value("--top") || 10); // optional: the best ten leads
const CLASS = value("--class"); // optional: no class until session zero

const context = model.load();
const { Sim, Rubric, Happen, Quest } = context;
const sim = new Sim({ population: 30, clockRate: 1.0, seed: SEED, playerClass: CLASS || null });
const world = sim.world, v = world.verbs;
const runDays = n => { const end = v.time().day + n; while (v.time().day < end) sim.step(60 * 1000); }; // an hour a step
runDays(DAYS);

const quests = () => Object.keys(Quest.Data).filter(id => !Quest.Data[id].endless);
function show(c, s, full) {
    const gates = Object.entries(s.gates).map(([g, r]) => `${g} ${r.pass === null ? "?" : r.pass ? "pass" : "FAIL"}`).join(", ");
    console.log(`\n## ${String(s.total).padStart(3)}  ${c.title}  (quest ${s.quest}, fit ${s.fit === null ? "-" : s.fit}; ${s.scored} of 8 scored; ${gates})`);
    if (!full) return;
    Object.entries(s.criteria).forEach(([id, r]) => console.log(`  ${id.padEnd(3)} ${r.score === null ? "-" : r.score}  ${Rubric.criteria[id].title}: ${r.why}`));
    Object.entries(s.gates).filter(([, r]) => r.pass !== true).forEach(([g, r]) => console.log(`  ${g}: ${r.why}`));
}

if (argv.includes("--check")) {
    let checks = 0;
    const must = (what, ok) => { if (!ok) throw new Error("rubric: " + what); checks++; console.log("ok   " + what); };
    must("every class's strengths, weaknesses and kit are activities", Object.values(Rubric.classes).every(k => [...k.strong, ...k.weak, ...k.kit.flatMap(x => x.activities)].every(a => Happen.activities[a])));
    must("ten classes, and Flogue's other sixteen named", Object.keys(Rubric.classes).length === 10 && Rubric.otherClasses.length === 16);
    must("every quest that isn't endless names its activities", quests().every(id => Quest.Data[id].activities));
    const all = quests().map(id => Rubric.fromQuest(world, id)).concat(Happen.leads(world, { need: "lodging" }).map(l => Rubric.fromLead(world, l)));
    const scores = all.map(c => Rubric.score(world, c));
    must(`every score is 0 to 100 and every criterion 0 to 3 (${all.length} quests and leads)`, scores.every(s => s.total >= 0 && s.total <= 100 && Object.values(s.criteria).every(r => r.score === null || r.score >= 0 && r.score <= 3)));
    const ring = Rubric.fromQuest(world, "aRingInTheWrongPocket");
    const before = Rubric.score(world, ring).criteria.r7.score;
    ring.activities.forEach(a => { world.playerRecord.did[a] += 3; });
    world.playerRecord.recent.unshift({ id: "x", source: "authored", giver: null, activities: ring.activities.slice() });
    const after = Rubric.score(world, ring).criteria.r7.score;
    world.playerRecord.recent.shift();
    must(`novelty falls once its activities are done and a quest like it was played (r7 ${before}, then ${after})`, before > after);
    world.playerRecord.class = "ninja";
    const ninja = Rubric.score(world, ring).criteria.r6.score;
    world.playerRecord.class = "soldier";
    const soldier = Rubric.score(world, ring).criteria.r6.score;
    must(`the ring job fits a ninja better than a soldier (r6 ${ninja} and ${soldier})`, ninja > soldier);
    world.playerRecord.class = null;
    must("a need's lead is relevant (r8 at least 2)", all.filter(c => c.source === "need").every(c => Rubric.score(world, c).criteria.r8.score >= 2));
    must("eight criteria, no more (Ken, 6 Dec 2026: halved, all data)", Object.keys(Rubric.criteria).length === 8);
    const loaded = Sim.load(sim.save());
    must("a save keeps the player's record", JSON.stringify(loaded.world.playerRecord) === JSON.stringify(world.playerRecord));
    console.log(`Rubric check passed: ${checks} checks.`);
    process.exit(0);
}

(() => {
    console.log(`# The rubric, seed ${SEED}, day ${v.time().day}; the player: ${CLASS || "no class yet"}, ${Rubric.actsDone(world.playerRecord)} things done`);
    if (argv.includes("--leads")) {
        const only = value("--source");
        const list = Happen.leads(world).filter(l => !only || l.source === only).map(l => Rubric.fromLead(world, l));
        const ranked = list.map(c => ({ c, s: Rubric.score(world, c) })).sort((a, b) => b.s.total - a.s.total);
        console.log(`\n# ${list.length} leads, the best ${TOP}`);
        ranked.slice(0, TOP).forEach(x => show(x.c, x.s, true));
        console.log("\n# The best of each source");
        Happen.sources.forEach(src => { const x = ranked.find(r => r.c.source === src); if (x) console.log(`${String(x.s.total).padStart(3)}  ${src.padEnd(9)} ${x.c.text.slice(0, 110)}`); });
        const bySource = {};
        ranked.forEach(x => (bySource[x.c.source] = bySource[x.c.source] || []).push(x.s.total));
        console.log("\n# Average by source: " + Object.entries(bySource).map(([s, l]) => `${s} ${Math.round(l.reduce((a, b) => a + b, 0) / l.length)} (${l.length})`).join(", "));
        return;
    }
    const list = quests().map(id => Rubric.fromQuest(world, id));
    list.map(c => ({ c, s: Rubric.score(world, c) })).sort((a, b) => b.s.total - a.s.total).forEach(x => show(x.c, x.s, true));
})();
