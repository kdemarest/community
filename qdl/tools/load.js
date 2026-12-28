// The quest language and its engine in Node, with nothing else present but what adds a module (../../sim/utilModule.js), so
// anything they'd reach for outside this folder fails here.
//   const { Qdl, QuestEngine } = require("./load.js").load();
//   require("./load.js").quest("bori")      the text of one of ours (quests/)
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
// In the order a page loads them (try.html). pretend.js, the pretend world, is for tests and for trying a quest on.
const PARTS = ["read.js", "rules.js", "check.js", "engine.js"];

function load({ pretend = false } = {}) {
    const context = vm.createContext({});
    vm.runInContext("var window = globalThis;", context);
    const run = f => vm.runInContext(fs.readFileSync(f, "utf8"), context, { filename: f });
    run(path.join(ROOT, "..", "sim", "utilModule.js"));
    [...PARTS, ...(pretend ? ["pretend.js"] : [])].forEach(f => run(path.join(ROOT, f)));
    vm.runInContext("Module.realize();", context);
    return context;
}
const quests = () => fs.readdirSync(path.join(ROOT, "quests")).filter(f => f.endsWith(".quest")).map(f => f.slice(0, -6));
const quest = name => fs.readFileSync(path.join(ROOT, "quests", `${name}.quest`), "utf8");

module.exports = { load, quest, quests, ROOT, PARTS };
