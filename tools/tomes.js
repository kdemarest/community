#!/usr/bin/env node
// Tomes (tomes.js; Ken, 17 Dec 2026): books of one trade, leveled I to III. Given to a worker of its trade, a tome goes
// on a glowing plinth where they work, and every worker of that trade in the settlement is that many steps more skilled
// while it stands there; taken off, their skill falls back.
//   node tools/tomes.js    the tomes a town could use: its trades, their workers and their skill
// The canon's town (Sim.ofTown), with whatever trades it has: no person, trade or seed is named.
const model = require("./model.js");

const { Sim, Tomes, JobTypeHash } = model.load();
const sim = Sim.ofTown();
const world = sim.world, v = world.verbs, town = world.home;
const skillNames = ["unskilled", "skilled", "excellent", "epic"];
const workersOf = (c, jobId) => c.personList.list.filter(p => p.isAlive && !p.isMinor && !p.visit && p.venue && p.jobType.id === jobId);
// The trades the town has workers in, that tomes teach, the most worked first.
const trades = [...new Set(town.personList.list.filter(p => !p.isMinor && !p.visit && p.venue).map(p => p.jobType.id))]
    .filter(id => Tomes.taught(JobTypeHash[id])).sort((a, b) => workersOf(town, b).length - workersOf(town, a).length);

trades.forEach(id => console.log(`${Tomes.title(id, 1).replace(/ I$/, "").padEnd(18)} ${workersOf(town, id).map(p => `${v.name(p.id)} (${skillNames[p.skillAt(id)]})`).join(", ")}`));
