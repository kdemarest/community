#!/usr/bin/env node
// Happenings, and the leads every source gives (happenings.js; Plan.md, "Happenings and leads").
//   node tools/happen.js [--days N] [--leads] [--source s] [--need <need>] [--all-kinds] [--seed N] [--check]
// Without flags: runs the town 30 days and prints each day's happenings, who knew within the day, and
// how many know now.
// --leads: then every lead live now, by source, with who would ask and the activities it calls for, and
//   a count of how often each activity is asked for. --source: only that source's leads.
// --need <need>: the reverse driver: what the player needs (lodging, salt, gear, healing, teacher, guide,
//   passage, lore), who can give it and what they'd want.
// --all-kinds: renders every kind of happening once, on a person or place it fits.
// --check: checks the tables, that a month brings happenings of each scope, that they spread at their
//   urgency, that every activity is asked for by some source, the reverse driver, and a save.
const model = require("./model.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const SEED = Number(value("--seed") || 42); // optional: the test town's seed, as the other tools
const DAYS = Number(value("--days") || 30); // optional: a month

const context = model.load();
const { Sim, Happen, Knowledge } = context;
const sim = new Sim({ population: 30, clockRate: 1.0, seed: SEED, story: false });
const world = sim.world, v = world.verbs;
const people = () => world.community.personList.list.filter(p => p.isAlive && p.mind && p !== world.player);
const knowers = h => people().filter(p => Knowledge.holding(world, p.id, world.knowledge.facts[h.fact])).length;

function run(days, each, night) { // each: a happening, as night falls on its day; night (optional): each nightfall
    let seen = 0;
    const end = v.time().day + days;
    while (v.time().day < end) {
        sim.step(60 * 1000); // an hour of game time
        if (v.time().hour === 23 && each) { world.happenings.list.slice(seen).forEach(each); seen = world.happenings.list.length; }
        if (v.time().hour === 23 && night) night();
    }
}

if (argv.includes("--check")) {
    let checks = 0;
    const must = (what, ok) => { if (!ok) throw new Error("happen: " + what); checks++; console.log("ok   " + what); };
    must("the tables are whole (kinds, needs, every goal's activities)", Happen.checkTables().length === 0);
    const rendered = Object.keys(Happen.kinds).filter(id => {
        const k = Happen.kinds[id];
        const targets = k.scope === "person" ? people() : k.scope === "place" ? world.venueList.list.concat(world.community.derelictList.list) : [people().slice(0, 3)];
        return targets.some(t => Happen.render(world, id, t, world.home));
    });
    const unrendered = Object.keys(Happen.kinds).filter(id => !rendered.includes(id));
    must(`every kind fits someone or somewhere in seed 42's town, but ${unrendered.join(", ") || "none"}`, unrendered.length <= 2);
    const dayOne = [];
    // The activities leads ask for, each nightfall of the month (a happening's leads last only while it does).
    const asked = new Set();
    const ask = leads => Object.entries(Happen.activityCounts(leads)).filter(([, n]) => n).forEach(([a]) => asked.add(a));
    run(DAYS, h => dayOne.push({ h, n: knowers(h) }), () => ask(Happen.leads(world, { need: "lodging" })));
    const scopes = new Set(world.happenings.list.map(h => h.scope));
    must(`${DAYS} days bring ${world.happenings.list.length} happenings, of every scope`, scopes.size === 3);
    const alarm = dayOne.filter(x => Happen.kinds[x.h.kind].urgency === "alarm");
    const news = dayOne.filter(x => Happen.kinds[x.h.kind].urgency === "news");
    const avg = l => l.reduce((s, x) => s + x.n, 0) / l.length;
    must(`alarms are all over town by nightfall (${alarm.length ? avg(alarm).toFixed(1) : "none"} know), news isn't (${news.length ? avg(news).toFixed(1) : "none"})`, !alarm.length || !news.length || avg(alarm) > avg(news));
    const leads = Happen.leads(world, { need: "lodging" });
    ask(leads);
    const unasked = Object.keys(Happen.activities).filter(a => !asked.has(a));
    must(`every activity is asked for by some lead over the month (${leads.length} leads at its end), but ${unasked.join(", ") || "none"}`, unasked.length === 0);
    // Troubles come from the town's story, which a test town of another seed hasn't (story: false).
    must(`every source gives leads${world.story ? "" : ", but trouble (no story here)"}`, Happen.sources.filter(s => world.story || s !== "trouble").every(s => leads.some(l => l.source === s)));
    must("a person's happening is brought by the person; a place's by one who knows of it", leads.filter(l => l.source === "happening" && l.giver).every(l => Knowledge.holding(world, l.giver, Object.values(world.knowledge.facts).find(f => f.text === l.text))));
    // tw4 (Ken, 22 Dec 2026): happenings and news run in every running settlement, each its own.
    const camp = sim.settle("testCamp", { culture: "saltmeadow", kind: "camp", population: 12, fortune: context.Canon.fortunes[0], seed: 7 });
    world.areaHash.testCamp = { id: "testCamp", name: "the test camp", kind: "camp", from: world.homeArea, light: null };
    world.lastArea = world.homeArea; world.currentArea = "testCamp"; // the camp ticks, the home settlement still too
    const campBefore = world.happenings.list.length;
    run(20);
    const inCamp = world.happenings.list.slice(campBefore).filter(h => h.settlement === "testCamp");
    const campFolk = new Set(camp.personList.list.map(p => p.id));
    must(`a running settlement beyond home has happenings of its own (${inCamp.length} in 20 days in the camp), about its people and places`, inCamp.length
        && inCamp.every(h => h.about.every(id => campFolk.has(id) || camp.venueList.list.some(x => x.id === id) || camp.derelictList.list.some(x => x.id === id))));
    must("every happening names its settlement", world.happenings.list.every(h => world.communityHash[h.settlement]));
    const life = Object.values(world.knowledge.facts).find(f => f.scope === "settlement" && f.settlement === world.homeArea);
    must("what everyone in one settlement knows, the other's people don't", camp.personList.list.filter(p => p.mind).every(p => !Knowledge.holding(world, p.id, life)));
    world.currentArea = world.homeArea; world.lastArea = null;
    const loaded = Sim.load(sim.save());
    must("a save keeps the happenings", JSON.stringify(loaded.world.happenings) === JSON.stringify(world.happenings));
    console.log(`Happenings check passed: ${checks} checks; ${world.happenings.list.length} happenings in ${DAYS} days, ${leads.length} leads.`);
    process.exit(0);
}

if (argv.includes("--all-kinds")) {
    Object.entries(Happen.kinds).forEach(([id, k]) => {
        const targets = k.scope === "person" ? people() : k.scope === "place" ? world.venueList.list.concat(world.community.derelictList.list) : [people().slice(0, 3)];
        const out = targets.map(t => Happen.render(world, id, t, world.home)).find(x => x);
        console.log(`${id.padEnd(16)} ${k.scope.padEnd(6)} ${k.urgency.padEnd(5)} ${out ? out.text : "(fits no one in this town)"}\n${" ".repeat(30)}ways: ${k.ways.map(w => w.text + " [" + w.activities.join(", ") + "]").join("; ")}`);
    });
    process.exit(0);
}

console.log(`# ${DAYS} days in ${context.Canon.Data.settlement.name} (${context.Canon.fortune().id}), seed ${SEED}`);
run(DAYS, h => console.log(`day ${String(h.day).padStart(2)}  ${h.scope.padEnd(6)} ${Happen.kinds[h.kind].urgency.padEnd(5)} ${h.text} (${knowers(h)} of ${people().length} know by nightfall)`));

if (argv.includes("--leads") || value("--need")) {
    const leads = Happen.leads(world, { need: value("--need") || undefined });
    const only = value("--source") || (value("--need") ? "need" : null);
    console.log(`\n# Leads on day ${v.time().day} (${leads.length})`);
    Happen.sources.filter(s => !only || s === only).forEach(source => {
        const mine = leads.filter(l => l.source === source);
        if (!mine.length) return;
        console.log(`\n## ${source} (${mine.length})`);
        mine.forEach(l => console.log(`- ${l.text}${l.giver ? " [asks: " + v.name(l.giver) + "]" : ""} {${l.activities.join(", ")}}${l.ways.length ? "\n    ways: " + l.ways.map(w => w.text).join("; ") : ""}`));
    });
    console.log("\n# How often each activity is asked for");
    Object.entries(Happen.activityCounts(leads)).sort((a, b) => b[1] - a[1]).forEach(([a, n]) => console.log(`${a.padEnd(9)} ${String(n).padStart(4)}  ${Happen.activities[a].text}${Happen.activities[a].verbs.length ? "" : " (no verb yet)"}`));
}
