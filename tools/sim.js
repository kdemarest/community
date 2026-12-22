#!/usr/bin/env node
// Runs community's model in Node, with no page: the same modules index.html loads, minus the GUI.
//   node tools/sim.js [--days N] [--population N] [--seed N] [--no-cast] [--quiet] [--check-save] [--follow <person>]
// --no-cast: no quest test cast (a town under 20 needs it off, Sim.castNeeds), and so no quests that need them.
// Builds a town (world.js's Sim), runs it N game days (default 5), and prints the town and each
// day's figures. The same --seed gives the same town and days; without one, a new town, whose seed
// it prints. Any error stops it, with the stack.
// --follow <person>: prints each thing they do, as their routine (routine.js) or a goTo has it: when
// it begins, where, why, and when they get there. <person> is an id or a first name. --days defaults
// to 1 with it, and the town's figures are left out.
// --check-routines: over the days (default 7, so the rest day comes), checks that everyone reaches
// the place of every package of their routine before it ends, and prints how many packages of each
// routine ran, the rest day's and the night watch's included. Exit 1 if anyone never got somewhere.
// --check-save: after the days, saves the sim, loads the save, runs both a day more, and checks that
// their saves match byte for byte (and that a loaded save writes back the same text). For debugging the model fast, and later for
// the minds, which need the sim without a browser (NPC Minds.md).
const model = require("./model.js");

function arg(name, fallback) {
    const i = process.argv.indexOf(name);
    if (i < 0) return fallback; // the option is optional: its default is given at each call
    const v = Number(process.argv[i + 1]);
    if (!Number.isFinite(v)) throw new Error(`sim: ${name} needs a number`);
    return v;
}
const FOLLOW_AT = process.argv.indexOf("--follow");
const FOLLOW = FOLLOW_AT < 0 ? null : process.argv[FOLLOW_AT + 1]; // optional: no one followed
if (FOLLOW_AT >= 0 && (!FOLLOW || FOLLOW.startsWith("--"))) throw new Error("sim: --follow needs a person's id or first name");
const CHECK_ROUTINES = process.argv.includes("--check-routines");
const DAYS = arg("--days", FOLLOW ? 1 : CHECK_ROUTINES ? 7 : 5);
const POPULATION = arg("--population", 30);
const CAST = !process.argv.includes("--no-cast");
const QUIET = process.argv.includes("--quiet") || FOLLOW !== null || CHECK_ROUTINES;
const CHECK_SAVE = process.argv.includes("--check-save");
const SEED_GIVEN = arg("--seed", null); // optional: without it, a new town

const context = model.load({ production: !QUIET });
const { Sim } = context;
const seed = SEED_GIVEN === null ? context.Math.freshSeed() : SEED_GIVEN;
const sim = new Sim({ population: POPULATION, clockRate: 1.0, seed, testCast: CAST, story: false });	// a test town: the canon's story is written for its own seed (Sim.ofTown)
console.log(`Seed ${seed}`);
const community = sim.world.community;
const eventCounts = {};
sim.events.listen((type, payload) => {
    eventCounts[type] = (eventCounts[type] || 0) + 1;
    if (!QUIET && type === "situation") console.log("  situation:", payload);
});

console.log(`Town: ${community.population} people (the player included), ${community.ancestorList.length} dead ancestors, ` +
    `${community.householdList.length} households, ${community.venueList.length} venues`);
if (!QUIET) {
    community.venueList.traverse(v => console.log("  venue: " + v.text.text));
    community.householdList.traverse(h => console.log("  home: " + h.text.text));
}

// Step in frames of a sixtieth of a second, as the page does: one game day is 24 real minutes at rate 1.
const FRAME = 1000 / 60;
const DAY = 24 * 60 * 60 * 1000;
const start = Date.now();
let frames = 0;

// --follow: the person, and what was last printed about them.
let followed = null;
if (FOLLOW) {
    const all = community.personList.list.filter(p => p.isAlive);
    followed = all.find(p => p.id === FOLLOW) || all.find(p => p.text.nameFirst.toLowerCase() === FOLLOW.toLowerCase()) || null;
    if (!followed) throw new Error(`sim: --follow: no one living has the id or first name "${FOLLOW}"`);
    if (followed.noHabits) throw new Error(`sim: --follow: ${followed.id} has no routine (the player moves themselves)`);
    console.log(`Following ${followed.text.nameFull} (${followed.id}), ${followed.age}, ${followed.text.job}, routine "${context.Routine.idFor(followed)}"`);
}
let shown = { doing: null, override: null, onBreak: null, arrived: false, since: null };
const clockText = () => `day ${sim.clock.day} ${String(sim.clock.hour).padStart(2, "0")}:${String(sim.clock.minute).padStart(2, "0")}`;
const placeName = place => place.id + (place.isVenue ? "" : ` (${place === followed.household ? "home" : "the home of " + place.id.split("-")[0] + "s"})`);
function showFollowed() {
    const habit = followed.habit;
    const d = habit.doing;
    const override = followed.destination;
    if (override !== shown.override) {
        shown.override = override;
        shown.arrived = false;
        shown.since = clockText();
        if (override) console.log(`${clockText()}  sent by goTo (a quest or a mind) to ${override.id}, until resume()`);
        else console.log(`${clockText()}  back to the routine`);
    }
    if (habit.onBreak !== shown.onBreak) {
        const b = habit.onBreak;
        shown.onBreak = b;
        shown.arrived = false;
        shown.since = clockText();
        if (b) console.log(`${clockText()}  breaks off the errand: ${context.Routine.activityHash[b.do].text}, at ${placeName(b.place)}  (${b.need} ${followed.mind.needs[b.need]})`);
        else if (override) console.log(`${clockText()}  back to the errand, to ${override.id}  (needs ${JSON.stringify(followed.mind.needs)})`);
    }
    if (!override && d && d !== shown.doing) {
        shown.doing = d;
        shown.arrived = false;
        shown.since = clockText();
        const p = d.pkg;
        const why = `${d.routineId}: ${p.do} ${p.from}-${p.to}${p.if ? ", if " + p.if : ""}${p.unless ? ", unless " + p.unless : ""}`;
        console.log(`${clockText()}  ${context.Routine.activityHash[p.do].text}, at ${placeName(d.place)}  (${why})`);
    }
    if (!shown.arrived && habit.atDestination) {
        shown.arrived = true;
        if (clockText() !== shown.since) console.log(`${clockText()}    arrived`); // not when already there
    }
}

// --check-routines: each person's current package, whether they are at its place (work at their workplace, sleep at
// home...) in every step of it, and the tallies.
const routineCheck = { ran: {}, missed: [], conditions: {} };
const tracked = new Map(); // person: { doing, reached, since }
function checkRoutines() {
    community.personList.list.forEach(p => {
        if (!p.isAlive || p.noHabits || p.destination) return; // the player, and errands (goTo), have no routine to keep
        const d = p.habit.doing;
        if (!d) return;
        const t = tracked.get(p);
        if (!t || t.doing !== d) {
            if (t && !t.reached) routineCheck.missed.push(`${p.id}: ${t.doing.routineId} ${t.doing.pkg.do} ${t.doing.pkg.from}-${t.doing.pkg.to} at ${t.doing.place.id}, from ${t.since}: never got there`);
            tracked.set(p, { doing: d, reached: false, since: clockText() });
            const key = `${d.routineId}: ${d.pkg.do} ${d.pkg.from}-${d.pkg.to}${d.pkg.if ? " if " + d.pkg.if : ""}`;
            routineCheck.ran[key] = (routineCheck.ran[key] || 0) + 1;
            if (d.pkg.if) routineCheck.conditions[d.pkg.if] = (routineCheck.conditions[d.pkg.if] || 0) + 1;
        }
        if (p.at === d.place) tracked.get(p).reached = true; // there in the step it began: no walking (tw)
        else if (!tracked.get(p).wrong) { tracked.get(p).wrong = true; routineCheck.missed.push(`${p.id}: ${d.routineId} ${d.pkg.do} ${d.pkg.from}-${d.pkg.to} at ${d.place.id}, from ${clockText()}: is at ${p.at ? p.at.id : "no place"} instead`); }
    });
}

while (sim.clock.time < DAYS * DAY) {
    sim.step(FOLLOW || CHECK_ROUTINES ? 1000 : FRAME * 60); // a second of real time per step (a game minute when following): habits move people, days turn over
    frames++;
    if (followed) { showFollowed(); continue; }
    if (CHECK_ROUTINES) { checkRoutines(); continue; }
    if (sim.clock.time % DAY < FRAME * 60 * sim.clock.rate) {
        const a = community.aspect;
        console.log(`Day ${sim.clock.day}: morale ${community.morale.toFixed(2)}, food stored ${a.food.silos.amount.toFixed(1)}, water ${a.water.cisterns.amount.toFixed(1)}`);
    }
}
console.log(`Ran ${DAYS} game days (${frames} steps) in ${((Date.now() - start) / 1000).toFixed(1)} s; events: ${JSON.stringify(eventCounts)}`);

if (CHECK_ROUTINES) {
    Object.keys(routineCheck.ran).sort().forEach(k => console.log(`  ${String(routineCheck.ran[k]).padStart(4)}  ${k}`));
    const conds = Object.keys(context.Routine.conditionHash).map(c => `${c} ${routineCheck.conditions[c] || 0}`).join(", ");
    console.log(`Packages begun under a condition: ${conds}`);
    if (routineCheck.missed.length) {
        routineCheck.missed.forEach(m => console.log("  missed: " + m));
        console.log(`Routine check failed: ${routineCheck.missed.length} packages whose place was never reached.`);
        process.exit(1);
    }
    console.log(`Routine check passed: every package's place was reached, ${Object.values(routineCheck.ran).reduce((a, b) => a + b, 0)} packages in ${DAYS} days.`);
}

if (CHECK_SAVE) {
    const { Sim: SimClass } = context;
    let t = Date.now();
    const text = sim.save();
    const saveMs = Date.now() - t;
    t = Date.now();
    const loaded = SimClass.load(text);
    const loadMs = Date.now() - t;
    const again = loaded.save();
    if (again !== text) throw new Error("check-save: a loaded save writes back different text");
    // Both go on a game day, from the same random state, and must end the same.
    const runDay = s => { for (let i = 0; i < 24 * 60; i++) s.step(FRAME * 60); };
    // and the same next id: a day may make people and homes now (visitors.js), each taking one
    const rngAfterSave = context.Math.rngState(), uidAfterSave = context.Date.makeUid.getCount();
    runDay(sim);
    const a = sim.save();
    context.Math.rngRestore(rngAfterSave);
    context.Date.makeUid.setCount(uidAfterSave);
    runDay(loaded);
    const b = loaded.save();
    if (a !== b) {
        let i = 0;
        while (a[i] === b[i]) i++;
        throw new Error(`check-save: after a day, the original and the loaded sim differ at character ${i}:\n  ${a.slice(i - 80, i + 80)}\n  ${b.slice(i - 80, i + 80)}`);
    }
    console.log(`Save check passed: ${(text.length / 1024).toFixed(0)} KB, ${JSON.parse(text).objects.length} objects; saved in ${saveMs} ms, loaded in ${loadMs} ms; a day later both match.`);
}
