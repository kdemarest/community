// Saves (sim/save.js): two days in, a saved sim, loaded, writes back the same text; and both run a day more, from the same random state,
// to the same save. Then the snapshot /undo rests on: a day on, put back, the save is as it was.
//   check:save; its program takes [--seed N]
const context = require("../../tools/model.js").load();
const { Save, Sim } = context;
const at = process.argv.indexOf("--seed");
const sim = new Sim({ population: 30, clockRate: 1.0, seed: at < 0 ? 42 : Number(process.argv[at + 1]), story: false });
const runDays = (s, n) => { for (let i = 0; i < n * 24 * 60; i++) s.step(1000); };
function same(a, b, what) {
    if (a === b) return;
    let i = 0;
    while (a[i] === b[i]) i++;
    throw new Error(`save: ${what}: they differ at character ${i}:\n  ${a.slice(i - 80, i + 80)}\n  ${b.slice(i - 80, i + 80)}`);
}
runDays(sim, 2);
const text = Save.write(sim), loaded = Save.read(text);
same(Save.write(loaded), text, "a loaded save writes back different text");
const rng = context.Math.rngState(), uid = context.Date.makeUid.getCount(); // and the same next id: a day may make people and homes (visitors), each taking one
const kept = Save.snapshot(sim);
runDays(sim, 1);
const after = Save.write(sim);
context.Math.rngRestore(rng);
context.Date.makeUid.setCount(uid);
runDays(loaded, 1);
same(after, Save.write(loaded), "after a day, the original and the loaded sim");
kept.restore();
same(Save.write(sim), text, "a snapshot put back");
console.log(`save: ${(text.length / 1024).toFixed(0)} KB, ${JSON.parse(text).objects.length} objects: written back the same, a day on the same, and put back the same: all passed`);
