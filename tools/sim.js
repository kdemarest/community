#!/usr/bin/env node
// Runs community's model in Node, with no page (tools/model.js): the same files index.html loads. For debugging the model fast.
//   node tools/sim.js [--days N] [--population N] [--seed N] [--no-cast] [--quiet] [--follow <person>]
// Builds a town, runs it N game days (default 5), and prints the town and each day's figures. The same --seed gives the same town and
// days; without one, a new town, whose seed it prints. Any error stops it, with the stack.
// --no-cast: without the five the town's story names (a town under 20 needs it so: Sim.castNeeds).
// --follow <person>: prints each thing they do, as their routine (sim/routine.js) or a goTo has it: when it begins, where, why, and when
//   they get there. <person> is an id or a first name. --days defaults to 1 with it, and the town's figures are left out.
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
const DAYS = arg("--days", FOLLOW ? 1 : 5);
const POPULATION = arg("--population", 30);
const CAST = !process.argv.includes("--no-cast");
const QUIET = process.argv.includes("--quiet") || FOLLOW !== null;
const SEED_GIVEN = arg("--seed", null); // optional: without it, a new town

const context = model.load({ production: !QUIET });
const { Sim } = context;
const seed = SEED_GIVEN === null ? context.Math.freshSeed() : SEED_GIVEN;
const sim = new Sim({ population: POPULATION, clockRate: 1.0, seed, namedCast: CAST, story: false });	// a test town: the canon's story is written for its own seed (Sim.ofTown)
console.log(`Seed ${seed}`);
const settlement = sim.world.settlement;
const eventCounts = {};
sim.events.listen((type, payload) => {
    eventCounts[type] = (eventCounts[type] || 0) + 1;
    if (!QUIET && type === "situation") console.log("  situation:", payload);
});

console.log(`Town: ${settlement.population} people (the player included), ${settlement.ancestorList.length} dead ancestors, ` +
    `${settlement.householdList.length} households, ${settlement.venueList.length} venues`);
if (!QUIET) {
    settlement.venueList.traverse(v => console.log("  venue: " + v.text.text));
    settlement.householdList.traverse(h => console.log("  home: " + h.text.text));
}

// Step in frames of a sixtieth of a second, as the page does: one game day is 24 real minutes at rate 1.
const FRAME = 1000 / 60;
const DAY = 24 * 60 * 60 * 1000;
const start = Date.now();
let frames = 0;

// --follow: the person, and what was last printed about them.
let followed = null;
if (FOLLOW) {
    const all = settlement.personList.list.filter(p => p.isAlive);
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
        const p = d.stint;
        const why = `${d.routineId}: ${p.do} ${p.from}-${p.to}${p.if ? ", if " + p.if : ""}${p.unless ? ", unless " + p.unless : ""}`;
        console.log(`${clockText()}  ${context.Routine.activityHash[p.do].text}, at ${placeName(d.place)}  (${why})`);
    }
    if (!shown.arrived && habit.atDestination) {
        shown.arrived = true;
        if (clockText() !== shown.since) console.log(`${clockText()}    arrived`); // not when already there
    }
}

while (sim.clock.time < DAYS * DAY) {
    sim.step(FOLLOW ? 1000 : FRAME * 60); // a second of real time per step (a game minute when following): habits move people, days turn over
    frames++;
    if (followed) { showFollowed(); continue; }
    if (sim.clock.time % DAY < FRAME * 60 * sim.clock.rate) {
        const a = settlement.aspect;
        console.log(`Day ${sim.clock.day}: morale ${settlement.morale.toFixed(2)}, food stored ${a.food.silos.amount.toFixed(1)}, water ${a.water.cisterns.amount.toFixed(1)}`);
    }
}
console.log(`Ran ${DAYS} game days (${frames} steps) in ${((Date.now() - start) / 1000).toFixed(1)} s; events: ${JSON.stringify(eventCounts)}`);
