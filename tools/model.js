// Loads community's model in Node, with no page: the files sim/files.js lists,
// in a vm context that stands for the window. Every tool and test that needs the sim uses it.
//   const context = require("./model.js").load({ production: true });  // context.Sim, context.Verbs...
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");

const MODEL = require("../sim/files.js");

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
    // What vox has, read from vox when first asked (tools/vox.js): its kinds of creature (the verb makePerson), and how it furnishes its
    // spaces (talk/around.js).
    context.VoxNatures = () => require("./vox.js").natures();
    context.VoxPurposes = () => require("./vox.js").purposes();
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
