#!/usr/bin/env node
// Happenings (sim/happenings.js).
//   node tools/happen.js [--days N] [--all-kinds] [--seed N]
// Without flags: runs a test town 30 days and prints each day's happenings, who knew within the day, and how many know now.
// --all-kinds: renders every kind of happening once, on a person or place it fits.
//   const { happenings } = require("./happen.js")    the town and its counts, for tests/checks/happen.js
const model = require("./model.js");

// A test town of a seed: the model's names, its sim, people, knowers(happening), run(days, each).
function happenings(seed) {
    const context = model.load(), { Sim, Knowledge } = context;
    const sim = new Sim({ population: 30, clockRate: 1.0, seed, story: false });
    const world = sim.world, v = world.verbs;
    const people = () => world.home.personList.list.filter(p => p.isAlive && p.mind && p !== world.player);
    const knowers = h => people().filter(p => Knowledge.holding(world, p.id, world.knowledge.facts[h.fact])).length;
    function run(days, each = null) { // each: a happening, as night falls on its day
        let seen = world.happenings.list.length;
        const end = v.time().day + days;
        while (v.time().day < end) {
            sim.step(60 * 1000); // an hour of game time
            if (v.time().hour === 23 && each) { world.happenings.list.slice(seen).forEach(each); seen = world.happenings.list.length; }
        }
    }
    return { ...context, sim, people, knowers, run };
}
module.exports = { happenings };

if (require.main === module) {
    const argv = process.argv.slice(2);
    const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
    const SEED = Number(value("--seed") || 42), DAYS = Number(value("--days") || 30); // optional: a month of the test town, as the other tools
    const { Canon, HappeningKinds, Happen, sim, people, knowers, run } = happenings(SEED), world = sim.world;
    if (argv.includes("--all-kinds")) Object.entries(HappeningKinds).forEach(([id, k]) => {
        const targets = k.scope === "person" ? people() : k.scope === "place" ? world.venueList.list.concat(world.home.derelictList.list) : [people().slice(0, 3)];
        const out = targets.map(t => Happen.render(world, id, t, world.home)).find(x => x);
        console.log(`${id.padEnd(16)} ${k.scope.padEnd(6)} ${k.urgency.padEnd(5)} ${out ? out.text : "(fits no one in this town)"}\n${" ".repeat(30)}ways: ${k.ways.map(w => w.text + " [" + w.activities.join(", ") + "]").join("; ")}`);
    });
    else {
        console.log(`# ${DAYS} days in ${Canon.Data.settlement.name} (${Canon.fortune().id}), seed ${SEED}`);
        run(DAYS, h => console.log(`day ${String(h.day).padStart(2)}  ${h.scope.padEnd(6)} ${HappeningKinds[h.kind].urgency.padEnd(5)} ${h.text} (${knowers(h)} of ${people().length} know by nightfall)`));
    }
}
