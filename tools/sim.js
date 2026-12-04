#!/usr/bin/env node
// Runs community's model in Node, with no page: the same modules index.html loads, minus the GUI.
//   node tools/sim.js [--days N] [--population N] [--seed N] [--quiet] [--check-save]
// Builds a town (world.js's Sim), runs it N game days (default 5), and prints the town and each
// day's figures. The same --seed gives the same town and days; without one, a new town, whose seed
// it prints. Any error stops it, with the stack.
// --check-save: after the days, saves the sim, loads the save, runs both a day more, and checks that
// their saves match byte for byte (and that a loaded save writes back the same text). For debugging the model fast, and later for
// the minds, which need the sim without a browser (NPC Minds.md).
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");

// The model's files, in index.html's order, without the GUI's.
const MODEL = [
    "utilModule.js", "utilDebug.js", "utilities.js", "utilClone.js", "utilPick.js",
    "time.js", "clock.js",
    "dataNames.js", "dataCulture.js", "dataAspect.js", "journal.js", "quest.js", "dialog.js",
    "cLayout.js", "cBuilder.js",
    "stats.js", "person.js", "habit.js", "venue.js", "household.js", "aspect.js", "community.js",
    "world.js", "save.js"
];

function arg(name, fallback) {
    const i = process.argv.indexOf(name);
    if (i < 0) return fallback; // the option is optional: its default is given at each call
    const v = Number(process.argv[i + 1]);
    if (!Number.isFinite(v)) throw new Error(`sim: ${name} needs a number`);
    return v;
}
const DAYS = arg("--days", 5);
const POPULATION = arg("--population", 30);
const QUIET = process.argv.includes("--quiet");
const CHECK_SAVE = process.argv.includes("--check-save");
const SEED_GIVEN = arg("--seed", null); // optional: without it, a new town

// The modules write their globals onto window: here the context is the window.
const context = {
    console, Date, Math, JSON, Object, Array, String, Number, Boolean, Error, TypeError, Map, Set,
    performance: { now: () => Number(process.hrtime.bigint()) / 1e6 }
};
context.window = context;
vm.createContext(context);
for (const file of MODEL) {
    const code = fs.readFileSync(path.join(ROOT, file), "utf8");
    vm.runInContext(code, context, { filename: path.join(ROOT, file) });
}
vm.runInContext(`
    Module.realize();
    window.Debug = DebugSetup({ inception: false, production: ${!QUIET}, household: false, script: false, validator: false });
`, context);

const { Sim } = context;
const seed = SEED_GIVEN === null ? context.Math.freshSeed() : SEED_GIVEN;
const sim = new Sim({ population: POPULATION, clockRate: 1.0, seed });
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
while (sim.clock.time < DAYS * DAY) {
    sim.step(FRAME * 60); // a second of real time per step: habits move people, days turn over
    frames++;
    if (sim.clock.time % DAY < FRAME * 60 * sim.clock.rate) {
        const a = community.aspect;
        console.log(`Day ${sim.clock.day}: morale ${community.morale.toFixed(2)}, food stored ${a.food.silos.amount.toFixed(1)}, water ${a.water.cisterns.amount.toFixed(1)}`);
    }
}
console.log(`Ran ${DAYS} game days (${frames} steps) in ${((Date.now() - start) / 1000).toFixed(1)} s; events: ${JSON.stringify(eventCounts)}`);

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
    const rngAfterSave = context.Math.rngState();
    runDay(sim);
    const a = sim.save();
    context.Math.rngRestore(rngAfterSave);
    runDay(loaded);
    const b = loaded.save();
    if (a !== b) {
        let i = 0;
        while (a[i] === b[i]) i++;
        throw new Error(`check-save: after a day, the original and the loaded sim differ at character ${i}:\n  ${a.slice(i - 80, i + 80)}\n  ${b.slice(i - 80, i + 80)}`);
    }
    console.log(`Save check passed: ${(text.length / 1024).toFixed(0)} KB, ${JSON.parse(text).objects.length} objects; saved in ${saveMs} ms, loaded in ${loadMs} ms; a day later both match.`);
}
