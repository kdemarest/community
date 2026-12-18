// Loads community's model in Node, with no page: the same modules index.html loads, minus the GUI,
// in a vm context that stands for the window. tools/sim.js and tools/verbs.js use it.
//   const context = require("./model.js").load({ production: true });  // context.Sim, context.Verbs...
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");

// The model's files, in index.html's order, without the GUI's.
const MODEL = [
    "utilModule.js", "utilDebug.js", "utilities.js", "utilClone.js", "utilPick.js",
    "time.js", "clock.js",
    "dataNames.js", "dataCulture.js", "dataAspect.js", "journal.js",
    "cLayout.js", "cBuilder.js",
    "stats.js", "person.js", "habit.js", "venue.js", "household.js", "aspect.js", "community.js",
    "world.js", "staging.js", "verbs.js", "routine.js", "mind.js", "mindTables.js", "nudge.js", "perception.js", "generate.js", "canon.js", "canonCore.js", "canonWorld.js", "axes.js", "questSeed.js", "questTypes.js", "cards.js", "canonData.js", "influence.js", "insight.js", "knowledge.js", "happenings.js", "folk.js", "visitors.js", "hirelings.js", "tomes.js", "rubric.js", "context.js", "quest.js", "questData.js", "dialog.js", "save.js"
];

// debug: DebugSetup's switches (which logs print); production defaults to off.
// through: load only the modules up to and including this one (tools/kit.js stops at canon.js).
// without: modules to leave out (tools/canon.js leaves out canonData.js, the town it writes, and sets
// Canon.Data itself to the town's frame, to build the town before its story exists).
function load(debug = {}, { through = null, without = [] } = {}) {
    const last = through === null ? MODEL.length - 1 : MODEL.indexOf(through);
    if (last < 0) throw new Error(`model: no module ${through} to load through (MODEL lists them)`);
    const context = {
        console, Date, Math, JSON, Object, Array, String, Number, Boolean, Error, TypeError, Map, Set,
        performance: { now: () => Number(process.hrtime.bigint()) / 1e6 }
    };
    context.window = context;
    // vox's entity kinds (tools/natures.js), read from vox when first asked (the verb makePerson's entity); in Node only.
    context.VoxNatures = () => require("./natures.js").read();
    // What vox furnishes its spaces with (tools/environs.js), read when first asked (Context.around); in Node only.
    context.VoxPurposes = () => require("./environs.js").read();
    vm.createContext(context);
    without.forEach(f => { if (!MODEL.includes(f)) throw new Error(`model: no module ${f} to leave out (MODEL lists them)`); });
    for (const file of MODEL.slice(0, last + 1).filter(f => !without.includes(f))) {
        const code = fs.readFileSync(path.join(ROOT, file), "utf8");
        vm.runInContext(code, context, { filename: path.join(ROOT, file) });
    }
    const switches = Object.assign({ inception: false, production: false, household: false, script: false, validator: false }, debug);
    vm.runInContext(`Module.realize(); window.Debug = DebugSetup(${JSON.stringify(switches)});`, context);
    return context;
}

module.exports = { load, ROOT, MODEL };
