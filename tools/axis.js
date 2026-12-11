#!/usr/bin/env node
// Draws ONE axis of the world, and one entry of it (axes.js; vox's guidance/Axes.md): a first piece of
// what quests will be built from. Calls no model.
//   node tools/axis.js [--axis <id>] [--seed <text>] [--list]
// --axis: draw from this axis (node tools/axis.js --list names them); optional, any axis without. --seed: the draw's seed, to draw the same again; optional,
//   a fresh one without, printed. --list: every axis, how many entries it has, and those not drawn, with why.
const model = require("./model.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const { Axes, Canon, Generate } = model.load();

if (argv.includes("--list")) {
    Axes.list.forEach(a => console.log(`${String(a.num).padStart(2)}  ${a.id.padEnd(13)} ${a.entries(Canon.World, Canon.Data).length} entries  (${a.name})`));
    Object.entries(Axes.notDrawn).forEach(([num, why]) => console.log(`${num.padStart(2)}  not drawn: ${why}`));
    process.exit(0);
}

const SEED = value("--seed") || String(Date.now());
const { axis, entry } = Axes.pick(Generate.generatorFor(SEED), Canon.World, Canon.Data, value("--axis"));
const ix = Canon.refIndex(Canon.World, Canon.Data);
const touches = entry.refs.map(id => `${ix[id].entry.name} (${ix[id].list})`).join(", ");
console.log(`${axis.name} (axis ${axis.num}): ${entry.name} [${entry.id}]\n  ${entry.text}\n  touches: ${touches || "nothing named"}\n(seed ${SEED})`);
