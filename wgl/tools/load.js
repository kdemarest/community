// The language alone, with nothing else present but what adds a module; and vox, whole, with the maker beside it.
//   require("./load.js").language()   -> { Wgl }
//   require("./load.js").vox()        -> vox's modules, WglWords and WglMake (once a process: vox's modules are globals)
//   require("./load.js").places()     -> { the file's name: its text }
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, ".."), VOX = path.resolve(ROOT, "../../vox");
let made = null;
function language() {
    if (made) return made;
    const context = vm.createContext({});
    vm.runInContext("var window = globalThis;", context);
    for (const f of [path.join(ROOT, "../sim/utilModule.js"), path.join(ROOT, "read.js"), path.join(ROOT, "check.js")]) vm.runInContext(fs.readFileSync(f, "utf8"), context, { filename: f });
    vm.runInContext("Module.realize();", context);
    return made = { Wgl: context.Wgl };
}
function vox() {
    const ours = f => path.relative(path.join(VOX, "js"), path.join(ROOT, "vox", f));
    return require(path.join(VOX, "tools/voxload.js"))([...require(path.join(VOX, "tools/files.js")).through("entities"), ours("words"), ours("make")]);
}
const places = () => Object.fromEntries(fs.readdirSync(path.join(ROOT, "places")).filter(f => f.endsWith(".wgl")).sort().map(f => [f.slice(0, -4), fs.readFileSync(path.join(ROOT, "places", f), "utf8")]));
module.exports = { language, vox, places, ROOT };
