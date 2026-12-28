// The page that watches the town (index.html, page/watch.js), run whole in Node with linkedom's DOM, no browser: nothing is drawn or laid
// out, but every part of it is made. Any console.error fails it.
//   node tests/page/watch.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { ROOT } = require("../../tools/model.js");
const TOOLS = path.join(process.env.HOME, ".local/share/devenv-tools/node_modules");
let linkedom;
try { linkedom = require(path.join(TOOLS, "linkedom")); }
catch (e) { throw new Error(`watch: no linkedom in ${TOOLS}: run setup.sh (it installs dev/tools/package.json there)`, { cause: e }); }

let checks = 0;
const must = (what, ok) => { if (!ok) throw new Error(`watch: ${what}`); checks++; };
function page(search) {
    const { document, window: dom } = linkedom.parseHTML(fs.readFileSync(path.join(ROOT, "index.html"), "utf8")), errors = [];
    let queue = [], now = 0;
    const ctx = { console: Object.assign(Object.create(console), { log() {}, error: (...a) => errors.push(a.join(" ")) }), document, location: { search }, URLSearchParams,
        performance: { now: () => now }, requestAnimationFrame: fn => queue.push(fn) };
    ctx.window = ctx;
    vm.createContext(ctx);
    const run = file => vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), ctx, { filename: file });
    run("sim/files.js");
    vm.runInContext("ModelFiles", ctx).forEach(run);
    run("page/watch.js");
    vm.runInContext("watch()", ctx);
    return {
        ctx, sim: ctx.sim, text: id => document.getElementById(id).textContent,
        frame(dt) { now += dt; const fns = queue; queue = []; fns.forEach(fn => fn()); if (errors.length) throw new Error(`watch: the page's console.error: ${errors.join("; ")}`); },
        click(id, name) { const a = [...document.querySelectorAll(`#${id} a`)].find(x => x.textContent === name); must(`${name} can be tapped in ${id}`, a); a.dispatchEvent(new dom.Event("click")); }
    };
}
const p = page(""), world = p.sim.world, DAY = 24 * 60 * 1000; // a game day, in the page's milliseconds
must("the canon's town, with its story", world.story && p.sim.seed === p.ctx.Canon.Data.town.seed);
p.frame(16);
const folk = world.home.personList.list.filter(x => x.isAlive && x !== world.player && world.areaOf(x) === world.homeArea), parent = folk.find(x => x.childList.length && x.household);
must("it says who is where, everyone here", folk.every(x => p.text("places").includes(x.text.called)) && p.text("places").includes(world.area(world.homeArea).name));
p.click("places", parent.text.called);
must("a name shows them, and their children", p.text("who").includes(parent.text.called) && parent.childList.every(c => p.text("who").includes(c.text.called)));
p.click("who", `the ${parent.household.text.title} home`);
must("their home shows who lives there", parent.household.memberList.every(x => p.text("who").includes(x.text.called)));
const then = p.text("places");
while (world.clock.day < 2) p.frame(DAY / 144);
must("two days on, people have moved and the news is told", p.text("places") !== then && world.happenings.list.length && world.happenings.list.every(h => p.text("news").includes(h.text)));
must("another seed's town, with no story", !page("?seed=7").sim.world.story);
console.log(`watch: ${checks} checks, all passed`);
