#!/usr/bin/env node
// Runs community's whole page in Node, with linkedom's DOM: every script index.html loads, its own
// main(), and the GUI's views, with no browser. Nothing is drawn or laid out (sizes are 0), but every
// view builds its DOM, so a page bug shows here in a second, without Ocular (as vox's test boxes do,
// vox/README.md). Use Ocular only for what needs real pixels.
//   node tools/page.js [--seed N] [--days N]   (without --seed, the canon's town, as the page opens)
// Builds the town, opens a person's, a household's and the journal's views, runs the days through the
// page's own frame loop, and checks the views' text. Any error, or any console.error, fails it (exit 1).
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const TOOLS = path.join(process.env.HOME, ".local/share/devenv-tools/node_modules");

function arg(name, fallback) {
    const i = process.argv.indexOf(name);
    if (i < 0) return fallback; // the option is optional: its default is given at each call
    const v = Number(process.argv[i + 1]);
    if (!Number.isFinite(v)) throw new Error(`page: ${name} needs a number`);
    return v;
}
const SEED = arg("--seed", null); // optional: without it, the canon's town, with its story, as the page opens
const DAYS = arg("--days", 2);

let linkedom;
try { linkedom = require(path.join(TOOLS, "linkedom")); }
catch (e) { throw new Error(`page: no linkedom in ${TOOLS}: run setup.sh (it installs dev/tools/package.json there)`, { cause: e }); }

const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const { document, window: domWindow } = linkedom.parseHTML(html);

// A canvas draws nothing here. Its 2D context takes any call or setting and ignores it (the panels draw
// with many); measureText gives a plausible width, since layout code does arithmetic with it.
function nullContext() {
    const fields = {};
    const ignore = new Proxy(function () {}, { get: () => ignore, apply: () => ignore });
    return new Proxy(fields, {
        get: (t, k) => k === "measureText" ? (s => ({ width: 7 * String(s).length })) : (k in t ? t[k] : ignore),
        set: (t, k, v) => { t[k] = v; return true; }
    });
}
const canvasProto = Object.getPrototypeOf(document.createElement("canvas"));
canvasProto.getContext = () => nullContext();
canvasProto.toDataURL = () => "data:,";

// No layout here, so every element claims one modest size: the panels divide it up, and 0 would fail their asserts.
const elementProto = Object.getPrototypeOf(Object.getPrototypeOf(canvasProto));
Object.defineProperty(elementProto, "clientWidth", { get: () => 400, configurable: true });
Object.defineProperty(elementProto, "clientHeight", { get: () => 300, configurable: true });

// The page's frame loop: requestAnimationFrame callbacks wait here until we run a frame.
let frameQueue = [];
let now = 0;
const errors = [];
const pageConsole = Object.assign(Object.create(console), {
    log() {}, // the page's own chatter (its seed, production logs) isn't wanted here
    warn() {},
    error(...args) { errors.push(args.join(" ")); }
});

const ctx = {
    console: pageConsole, document, navigator: { userAgent: "node" },
    location: { search: SEED === null ? "" : `?seed=${SEED}` }, URLSearchParams,
    performance: { now: () => now },
    requestAnimationFrame: fn => { frameQueue.push(fn); return frameQueue.length; },
    setTimeout, clearTimeout,
    addEventListener: () => {}, removeEventListener: () => {},
    innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1,
    Node: domWindow.Node, HTMLElement: domWindow.HTMLElement, Image: function () { return document.createElement("img"); },
    getComputedStyle: () => ({ getPropertyValue: () => "" }),
    // The author's bridge (tools/serve.js), stood in for: the test sees what Insight sends, and answers.
    fetch: (url, opts) => {
        fetched.push({ url, body: JSON.parse(opts.body) });
        return Promise.resolve({ ok: true, json: () => Promise.resolve({ text: "You sense she is weighing you up.", cost: 0.02, seconds: 1 }) });
    }
};
const fetched = [];
ctx.window = ctx;
ctx.self = ctx;
vm.createContext(ctx);

// The scripts index.html loads, in its order, then its inline script (main) and the body's starter.
const srcs = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (inline.length !== 2) throw new Error(`page: index.html has ${inline.length} inline scripts; this tool expects main's and the body's starter`);
for (const src of srcs) {
    const file = path.join(ROOT, src);
    vm.runInContext(fs.readFileSync(file, "utf8"), ctx, { filename: file });
}
vm.runInContext(inline[0], ctx, { filename: "index.html (main)" });
vm.runInContext("main()", ctx, { filename: "index.html (start)" });

function frame(dt) {
    now += dt;
    const fns = frameQueue;
    frameQueue = [];
    fns.forEach(fn => fn(now));
}
function check(what, ok) {
    if (!ok) throw new Error(`page: ${what}`);
    console.log(`ok   ${what}`);
}
function failOnErrors(when) {
    if (errors.length) throw new Error(`page: console.error ${when}:\n  ${errors.join("\n  ")}`);
}

const sim = ctx.sim;
check(SEED === null ? `the page built the canon's town, with its story (seed ${sim.seed}, ${sim.world.community.population} people)` : `the page built seed ${SEED}'s town (${sim.world.community.population} people)`, sim && (SEED === null ? sim.world.story && sim.seed === ctx.Canon.Data.town.seed : sim.seed === SEED));
frame(16);
failOnErrors("while starting");

const community = sim.world.community;
// Who is where (viewPlaces.js), the page's way in now the map is gone: each place with people at it, and a name opens their view.
const placesText = document.getElementById("viewPlaces").textContent;
const someone = community.personList.list.find(p => p.isAlive && p !== sim.world.player);
check(`the places view says who is where (${someone.text.nameFull} among them)`, placesText.includes(someone.text.nameFull) && placesText.includes(sim.world.area(sim.world.currentArea).name));
const link = [...document.querySelectorAll("#viewPlaces a")].find(a => a.textContent === someone.text.nameFull);
link.dispatchEvent(new domWindow.Event("click"));
frame(16);
check("a name in it opens their view", document.getElementById("viewPerson").textContent.includes(someone.text.nameFirst));
const parent = community.personList.list.find(p => p.isAlive && p.childList.length);
check(`someone has children (${parent.text.nameFull})`, !!parent);
vm.runInContext("guiMessage", ctx)("showPerson", parent);
frame(16);
const personText = document.getElementById("viewPerson").textContent;
check("the person view names them", personText.includes(parent.text.nameFirst));
vm.runInContext("guiMessage", ctx)("showHousehold", parent.household);
frame(16);
check("the household view shows their home", document.getElementById("viewHousehold").textContent.includes(parent.household.text.title));
vm.runInContext("guiMessage", ctx)("showJournal");
frame(16);
check("the journal view has its heading", document.getElementById("viewJournal").textContent.includes("Journal"));
failOnErrors("opening the views");

// Talk, as a player does: shift-click Jagna. She is out of earshot, so the dialog offers the walk
// to her; walk, then talk, pick a choice in the dialog, and leave.
const jagna = sim.world.find("jagna");
const Quest = vm.runInContext("Quest", ctx);
const dialogDiv = document.getElementById("viewDialog");
const leaf = text => [...dialogDiv.querySelectorAll("*")].filter(e => e.children.length === 0 && e.textContent.includes(text))[0];
vm.runInContext("guiMessage", ctx)("talkPerson", jagna);
frame(16);
check(`out of reach, the dialog says so: "${Quest.canTalk(sim.world, "jagna")}"`, dialogDiv.textContent.includes("out of earshot"));
const walk = leaf("Walk over to");
check("and offers the walk to her", !!walk);
walk.dispatchEvent(new document.defaultView.Event("click", { bubbles: true }));
let walkFrames = 0;
while (Quest.canTalk(sim.world, "jagna") && walkFrames < 60) { frame(1000); walkFrames++; }
check(`the player walked within reach of Jagna (${walkFrames} frames of a second)`, Quest.canTalk(sim.world, "jagna") === null);
vm.runInContext("guiMessage", ctx)("untalkPerson");
vm.runInContext("guiMessage", ctx)("talkPerson", jagna);
frame(16);
check("the dialog shows Jagna's greeting", dialogDiv.textContent.includes("Welcome to the Pod Stropnikiem."));
const bellRoom = leaf("the room under the roof-tree");
check("the dialog offers the room under the roof-tree", !!bellRoom);
bellRoom.dispatchEvent(new document.defaultView.Event("click", { bubbles: true }));
frame(16);
check("picking it: Jagna answers, and the quest moves on", dialogDiv.textContent.includes("No one's asked for that in years") && sim.world.verbs.quest("theKeepersSecret").stage === 10);
// Influence and Insight, at the foot of the choices (influence.js, insight.js).
const influence = leaf("Influence");
check("the dialog offers Influence", !!influence);
influence.dispatchEvent(new document.defaultView.Event("click", { bubbles: true }));
frame(16);
const toldNow = JSON.stringify(sim.world.influence.told);
check(`Influence: Jagna says something, and it is remembered (${toldNow})`, toldNow !== "{}" || dialogDiv.textContent.includes("You aren't after"));
const insight = leaf("Insight");
check("the dialog offers Insight", !!insight);
const Manager = vm.runInContext("Dialog", ctx).Manager;
let talkOpen = null;
const select = Manager.prototype.select;
Manager.prototype.select = function (choice) { talkOpen = this; return select.call(this, choice); };
insight.dispatchEvent(new document.defaultView.Event("click", { bubbles: true }));
Manager.prototype.select = select;
frame(16);
check("while the Author thinks, the dialog says so", dialogDiv.textContent.includes("You look closer"));
check("Insight asks the bridge, with Jagna's mind and the talk so far", fetched.length === 1 && fetched[0].url === "/api/author" && fetched[0].body.kind === "insight" &&
    fetched[0].body.context.includes("Jagna") && fetched[0].body.context.includes("room under the roof-tree"));
const insightShown = new Promise(resolve => setImmediate(() => setImmediate(() => resolve(talkOpen.insight))));
vm.runInContext("guiMessage", ctx)("untalkPerson");
vm.runInContext("guiMessage", ctx)("showJournal");
frame(16);
check("the journal has the quest's new objective", document.getElementById("viewJournal").textContent.includes("Enter the room"));
failOnErrors("talking");

// The page's own loop runs the days, in frames of ten seconds (ten game minutes at rate 1): the
// browser's sixtieth of a second would take a minute a day here.
const day = 24 * 60 * 60 * 1000;
const t0 = Date.now();
while (sim.clock.time < (DAYS + 0.01) * day) frame(10000);
failOnErrors("running the days");
check(`the page ran ${DAYS} game days (to day ${sim.clock.day}) in ${((Date.now() - t0) / 1000).toFixed(1)} s`, true);
check("the situation view logged the town's news", document.getElementById("viewSituation").textContent.length > 0);
sim.world.verbs.say("jagna", "Mind the <b>stairs</b>.", "player");
frame(16);
check("the situation view shows what someone said, as text, not markup", document.getElementById("viewSituation").textContent.includes('jagna to player: "Mind the <b>stairs</b>."'));

const text = sim.save();
check(`the page's sim saves and loads (${Math.round(text.length / 1024)} KB)`, vm.runInContext("Sim", ctx).load(text).save() === text);
insightShown.then(shown => {
    check(`the Author's answer comes back, with its cost: "${shown}"`, shown.includes("You sense she is weighing you up.") && shown.includes("$0.020"));
    failOnErrors("Insight");
    console.log("Page check passed.");
});
