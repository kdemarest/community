// Routines (sim/routine.js) over a week, so the rest day comes: everyone reaches the place of every package of theirs, in the step it
// begins, and is there till it ends. Prints how many packages of each routine ran, the rest day's and the night watch's included.
//   node tests/routines.js [--seed N]
const { Routine, Sim } = require("../tools/model.js").load();
const at = process.argv.indexOf("--seed"), DAYS = 7, DAY = 24 * 60 * 60 * 1000;
const sim = new Sim({ population: 30, clockRate: 1.0, seed: at < 0 ? 42 : Number(process.argv[at + 1]), story: false }), people = sim.world.home.personList;
const clockText = () => `day ${sim.clock.day} ${String(sim.clock.hour).padStart(2, "0")}:${String(sim.clock.minute).padStart(2, "0")}`;

// home...) in every step of it, and the tallies.
const seen = { ran: {}, missed: [], conditions: {} };
const tracked = new Map(); // person: { doing, reached, since }
function checkRoutines() {
    people.list.forEach(p => {
        if (!p.isAlive || p.noHabits || p.destination) return; // the player, and errands (goTo), have no routine to keep
        const d = p.habit.doing;
        if (!d) return;
        const t = tracked.get(p);
        if (!t || t.doing !== d) {
            if (t && !t.reached) seen.missed.push(`${p.id}: ${t.doing.routineId} ${t.doing.pkg.do} ${t.doing.pkg.from}-${t.doing.pkg.to} at ${t.doing.place.id}, from ${t.since}: never got there`);
            tracked.set(p, { doing: d, reached: false, since: clockText() });
            const key = `${d.routineId}: ${d.pkg.do} ${d.pkg.from}-${d.pkg.to}${d.pkg.if ? " if " + d.pkg.if : ""}`;
            seen.ran[key] = (seen.ran[key] || 0) + 1;
            if (d.pkg.if) seen.conditions[d.pkg.if] = (seen.conditions[d.pkg.if] || 0) + 1;
        }
        if (p.at === d.place) tracked.get(p).reached = true; // there in the step it began: no walking (tw)
        else if (!tracked.get(p).wrong) { tracked.get(p).wrong = true; seen.missed.push(`${p.id}: ${d.routineId} ${d.pkg.do} ${d.pkg.from}-${d.pkg.to} at ${d.place.id}, from ${clockText()}: is at ${p.at ? p.at.id : "no place"} instead`); }
    });
}

while (sim.clock.time < DAYS * DAY) { sim.step(1000); checkRoutines(); } // a game minute a step

Object.keys(seen.ran).sort().forEach(k => console.log(`  ${String(seen.ran[k]).padStart(4)}  ${k}`));
console.log(`Packages begun under a condition: ${Object.keys(Routine.conditionHash).map(c => `${c} ${seen.conditions[c] || 0}`).join(", ")}`); // none of a condition: 0
seen.missed.forEach(m => console.log("  missed: " + m));
console.log(`routines: ${Object.values(seen.ran).reduce((a, b) => a + b, 0)} packages in ${DAYS} days, ${seen.missed.length ? `${seen.missed.length} whose place was never reached: FAILED` : "each at its place: all passed"}`);
if (seen.missed.length) process.exitCode = 1;
