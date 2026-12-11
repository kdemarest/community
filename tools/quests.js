#!/usr/bin/env node
// Plays every quest through, offline, in Node, as a player would (Plan.md, phase 3): the quest
// validator grown into an automatic playthrough. A quest that can't be finished fails it.
//   node tools/quests.js [<quest>...] [--seed N] [--lines] [--budget N] [--load <file>]...
// First the quests' types are checked against verbs.d.ts (tools/typecheck.js), in strict mode: any
// error fails the run. --load adds a quest file to the town's quests (Quest.Data.<id> = {...}): how
// tools/author.js plays what a model wrote.
// For each quest (all, or those named), a town is built with the seed (default 42), and an automatic
// player searches for a way to complete it: it talks with the quests' people and picks their
// choices, walks to their places, takes, gives, opens and closes their things, and waits. It acts
// only through the player's own verbs and the talk the page uses, so what it finds a real player can
// do. It prints the way it found, stage by stage (--lines adds every line said).
// An endless quest (small talk) can't be completed: instead it talks with many people and picks every
// choice they offer, and fails if a topic is never offered or a line throws.
// The search: best first. It goes on from the state that got furthest in the quest (the fewest actions
// first), trying every action there on a saved copy of the sim, and never visits the same state twice
// (the quests' stages, where the player is, who holds what, what people offer). --budget caps the
// actions tried (default 3000).
// Exit 1 if any quest fails, with what it reached and why.
const model = require("./model.js");
const { typecheck } = require("./typecheck.js");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");
const vm = require("vm");

const argv = process.argv.slice(2);
const option = (name, fallback) => {
    const i = argv.indexOf(name);
    if (i < 0) return fallback; // optional: the default is given at each call
    const v = Number(argv[i + 1]);
    if (!Number.isInteger(v)) throw new Error(`quests: ${name} needs a whole number`);
    return v;
};
const SEED = option("--seed", 42);
const BUDGET = option("--budget", 3000);
const LINES = argv.includes("--lines");
const VALUED = ["--seed", "--budget", "--load"]; // options that take a value
const named = argv.filter((a, i) => !a.startsWith("--") && !VALUED.includes(argv[i - 1]));
const loads = argv.map((a, i) => a === "--load" ? argv[i + 1] : null).filter(a => a !== null);
for (const f of loads) if (!f || !fs.existsSync(f)) throw new Error(`quests: --load needs a quest file; there is none at ${f}`);

const context = model.load();
const { Sim, Quest } = context;
for (const f of loads) vm.runInContext(fs.readFileSync(f, "utf8"), context, { filename: path.resolve(f) });
if (loads.length) context.Save.recatalog(); // so saves name the loaded quests by path, as questData.js's
const MINUTE = 1000; // one sim.step(1000) is a game minute at clock rate 1, as tools/sim.js steps
const PLAYER = { role: "actor", person: "player" };
const DEPTH_MAX = 80;
const RANK_COST = 0.5; // what passing over a better-ranked action costs the search (play, pick)

for (const id of named) if (!Quest.Data[id]) throw new Error(`quests: no quest "${id}" (they are ${Object.keys(Quest.Data).join(", ")})`);
const questIds = named.length ? named : Object.keys(Quest.Data);
const CHILD = process.env.QUESTS_CHILD === "1"; // one quest of a parallel run (below)

// ---- The sim, its copies, and what happens in it ---------------------------------------------

let sim = null;
let heard = []; // what happened since the last action: stages reached and lines said
function listen() {
    sim.events.listen((type, p) => {
        if (type === "questStage") heard.push({ stage: p });
        if (type === "said") heard.push({ said: p });
    });
}
function snapshot() {
    return { text: sim.save(), rng: context.Math.rngState() };
}
function restore(snap) {
    sim = Sim.load(snap.text);
    context.Math.rngRestore(snap.rng);
    listen();
}
const world = () => sim.world;
const runOf = id => world().questList.find(r => r.id === id);
const time = () => {
    const c = sim.clock;
    return `day ${c.day} ${String(c.hour).padStart(2, "0")}:${String(c.minute).padStart(2, "0")}`;
};

// Whoever is walking somewhere they were sent (goTo) and isn't there yet.
const walking = () => world().personList.list.some(p => p.isAlive && p.destination && !p.habit.atDestination);
// After an action: the game goes on until everyone sent somewhere has arrived (four hours at most),
// and at least a minute, so quests waiting to start get their try.
function settle() {
    sim.step(MINUTE);
    for (let i = 0; i < 240 && walking(); i++) sim.step(MINUTE);
}

// ---- What the player can do --------------------------------------------------------------------

// The ids in the quests' aliases, by kind, the target quest's first, then each stage's marker first;
// then the things the quests made.
function cast(targetId) {
    const w = world();
    const runs = [runOf(targetId), ...w.questList.filter(r => r.id !== targetId)].filter(r => r.status !== "waiting" && !r.data.endless);
    const people = [], places = [], things = [];
    const add = (list, id) => { if (!list.includes(id)) list.push(id); };
    for (const r of runs) {
        const stage = r.stage === null ? null : r.data.stages[r.stage];
        const ids = Object.entries(r.alias);
        if (stage && stage.marker) ids.sort(([a], [b]) => (b === stage.marker) - (a === stage.marker));
        for (const [, id] of ids) {
            if (w.personList.find(p => p.id === id)) add(people, id);
            else if (w.itemList.find(t => t.id === id)) add(things, id);
            else add(places, id);
        }
    }
    // The things the running quests made (w.make), as the verb log records them: as much the quest's as its aliases.
    const making = new Set(runs.map(r => "quest:" + r.id));
    // mine: the target quest's own cast and made things, which actions() ranks before the other quests'.
    const mine = new Set(Object.values(runOf(targetId).alias));
    w.verbLog.forEach(e => {
        if (e.verb !== "make" || e.refused || !making.has(e.by) || !w.itemList.find(t => t.id === e.args.thing)) return;
        add(things, e.args.thing);
        if (e.by === "quest:" + targetId) mine.add(e.args.thing);
    });
    w.player.inventory.list.forEach(t => add(things, t.id)); // and whatever the player carries
    return { people: people.filter(id => id !== "player"), places, things, mine };
}

// The player's choices in a conversation: the target quest's first, small talk last.
function rank(targetId, questId) {
    if (questId === targetId) return 0;
    return Quest.Data[questId].endless ? 2 : 1;
}

function actions(targetId) {
    const w = world();
    const v = w.verbs;
    if (w.talk) {
        const state = Quest.talkState(w);
        // Not small talk (an endless quest's): it moves no quest on, and has its own check (exercise).
        const list = state.choices.filter(c => !Quest.Data[c.quest].endless).map(c => ({ kind: "choose", n: c.n, text: c.text, quest: c.quest, topic: c.topic }));
        list.sort((a, b) => rank(targetId, a.quest) - rank(targetId, b.quest));
        // The target quest's choices, then leaving, then the rest: other quests' talk is a detour.
        const mine = list.filter(c => c.quest === targetId);
        return [...mine, { kind: "leave" }, ...list.filter(c => c.quest !== targetId)];
    }
    const { people, places, things, mine } = cast(targetId);
    const list = [];
    // Talking and handing things over need reach (Verbs.inReach): out of reach, the player walks to
    // the person, or to the thing, as a player who sees them on the map would.
    const near = id => v.inReach("player", id);
    const goes = places.slice();
    for (const id of people) {
        if (!v.isAlive(id)) continue;
        if (near(id)) list.push({ kind: "talk", who: id });
        else goes.push(id);
    }
    things.filter(id => !near(id)).forEach(id => goes.push(id));
    goes.filter(id => !places.includes(id) || !v.isAt("player", id)).forEach(id => list.push({ kind: "go", to: id }));
    for (const id of things) {
        const t = w.itemList.find(x => x.id === id);
        if (!t.holder && near(id)) list.push({ kind: "take", thing: id });
        if (t.holder === w.player) people.filter(p => v.isAlive(p) && near(p)).forEach(p => list.push({ kind: "give", thing: id, to: p }));
        if (t.isOpen === true && near(id)) list.push({ kind: "close", thing: id });
        if (t.isOpen === false && near(id)) list.push({ kind: "open", thing: id });
    }
    list.push({ kind: "wait" });
    // What the target quest's objective marks comes first: going there, or talking with them.
    const run = runOf(targetId);
    const stage = run.stage === null ? null : run.data.stages[run.stage];
    const marked = stage && stage.marker ? run.alias[stage.marker] : null;
    const first = a => a.to === marked && a.kind === "go" || a.who === marked || a.thing === marked && a.kind !== "give";
    // Then waiting: what can't be done now often can later (the inn opens, a shift ends), and the
    // rest is mostly detours.
    // The target quest's own people, places and things before the other quests'.
    const rest = list.filter(a => !first(a) && a.kind !== "wait");
    const own = a => mine.has(a.who) || mine.has(a.to) || mine.has(a.thing);
    return [...list.filter(first), { kind: "wait" }, ...rest.filter(own), ...rest.filter(a => !own(a))];
}

const describe = a =>
    a.kind === "choose" ? `choose "${a.text}"` :
    a.kind === "talk" ? `talk with ${a.who}` :
    a.kind === "go" ? `go to ${a.to}` :
    a.kind === "give" ? `give ${a.thing} to ${a.to}` :
    a.kind === "wait" ? "wait" :
    a.kind === "leave" ? "leave the conversation" :
    `${a.kind} ${a.thing}`;

// Does the action. False when the world refuses it (a refusal is a way that doesn't work, not a bug).
function apply(a, targetId) {
    const w = world();
    const pv = w.verbsFor(PLAYER);
    try {
        if (a.kind === "talk") { if (Quest.talkStart(w, a.who).ended) Quest.talkEnd(w); }
        else if (a.kind === "choose") { if (Quest.talkChoose(w, a.n).ended) Quest.talkEnd(w); }
        else if (a.kind === "leave") Quest.talkEnd(w);
        else if (a.kind === "go") pv.goTo(a.to);
        else if (a.kind === "take") pv.take(a.thing);
        else if (a.kind === "give") pv.give(a.to, a.thing);
        else if (a.kind === "open") pv.open(a.thing);
        else if (a.kind === "close") pv.close(a.thing);
        else if (a.kind === "wait") return wait(targetId);
    } catch (e) {
        if (e.name === "VerbRefused" && !e.questWhere) return false;
        throw e;
    }
    settle();
    return true;
}

// Waits until something changes (a stage, what people offer...), or a day.
// Waits until something changes for the quest (stages, things, what people offer), or someone the
// quest needs comes within reach; not when someone walks away, which is no reason to stop waiting.
function wait(targetId) {
    const key = () => { const k = JSON.parse(stateKey(targetId)); const near = k.near; delete k.near; return { k: JSON.stringify(k), near }; };
    const before = key();
    for (let m = 0; m < 24 * 60; m += 10) {
        for (let i = 0; i < 10; i++) sim.step(MINUTE);
        const now = key();
        if (now.k !== before.k || now.near.some(id => !before.near.includes(id))) return true;
    }
    return true;
}

// The state the search never visits twice. Not the time or the gold: waiting and paying alone don't
// make a new place to be.
function stateKey(targetId) {
    const w = world();
    const { people } = cast(targetId);
    return JSON.stringify({
        runs: w.questList.map(r => [r.id, r.status, r.stage, Object.keys(r.said).sort()]),
        at: w.verbs.whereIs("player"),
        near: people.filter(id => context.Verbs.inReach(w, w.player, w.personList.find(p => p.id === id))), // who the player can talk with
        things: w.itemList.list.map(t => [t.id, t.holder ? t.holder.id : null, t.isOpen]),
        talk: w.talk ? [w.talk.person, w.talk.choices.map(c => c.quest + "." + c.topic)] : null,
        offers: people.map(id => [id, Quest.offers(w, id)])
    });
}

// ---- Playing one quest ---------------------------------------------------------------------------

function play(targetId) {
    const started = Date.now();
    sim = new Sim({ population: 30, clockRate: 1.0, seed: SEED, story: false });
    heard = [];
    listen();
    settle(); // the first minute: quests start
    const opening = heard;
    const stageOf = () => { const st = runOf(targetId).stage; return st === null ? -1 : st; };
    const root = { snap: snapshot(), path: [], stage: stageOf(), cost: 0, actions: null };
    const visited = new Set([stateKey(targetId)]);
    // The frontier holds the next action to try at each state: one at a time, so a state's later
    // (less likely) actions wait until they are the most promising thing left.
    const frontier = [{ node: root, i: 0, cost: 1, order: 0 }];
    let current = root; // the node the sim is in now, untouched; null once an action changed it
    let best = root;
    let trials = 0;
    let order = 0;
    let result = null;
    // The most promising try: the furthest stage, then the lowest cost, then the first found. A try
    // costs one per action on its way, plus RANK_COST for each better-ranked action passed over
    // (actions() ranks the marker's first): so the search follows the marker, and still comes back
    // to the rest.
    const pick = () => {
        let k = 0;
        frontier.forEach((e, j) => {
            const b = frontier[k];
            if (e.node.stage > b.node.stage || e.node.stage === b.node.stage && (e.cost < b.cost || e.cost === b.cost && e.order < b.order)) k = j;
        });
        return frontier.splice(k, 1)[0];
    };
    search:
    while (frontier.length) {
        const { node, i, cost } = pick();
        if (node.path.length >= DEPTH_MAX) continue;
        if (current !== node) { restore(node.snap); current = node; }
        if (!node.actions) node.actions = actions(targetId);
        if (i >= node.actions.length) continue;
        if (i + 1 < node.actions.length) frontier.push({ node, i: i + 1, cost: cost + RANK_COST, order: ++order });
        const a = node.actions[i];
        if (trials >= BUDGET) break search;
        trials++;
        heard = [];
        let done;
        try {
            done = apply(a, targetId);
        } catch (e) {
            result = { ok: false, why: e.message, path: [...node.path, { a, heard, at: time() }], stack: e.stack };
            break search;
        }
        if (!done) continue; // refused: nothing changed but the record of the refusal
        current = null;
        const run = runOf(targetId);
        const step = { a, heard, at: time() };
        if (run.status === "complete") {
            // Those it was for like the player better (influence.js): each grateful alias says why.
            const ungrateful = (run.data.grateful || []).filter(alias => {
                const p = world().find(run.alias[alias]);
                const r = p && p.isAlive && p.mind.relationships.player;
                return p && p.isAlive && !(r && r.reasons.some(x => x.includes(run.data.title)));
            });
            result = ungrateful.length ? { ok: false, why: `it completed, but ${ungrateful.join(", ")} didn't come to like the player for it (grateful, influence.js)`, path: [...node.path, step] }
                : { ok: true, path: [...node.path, step] };
            break search;
        }
        if (run.status === "failed") continue;
        const key = stateKey(targetId);
        if (visited.has(key)) continue;
        visited.add(key);
        const child = { snap: snapshot(), path: [...node.path, step], stage: stageOf(), cost, actions: null };
        current = child;
        if (child.stage > best.stage) best = child;
        frontier.push({ node: child, i: 0, cost: cost + 1, order: ++order });
    }
    if (!result) {
        const run = runOf(targetId);
        const why = run.status === "waiting" ? `it never started: ${run.waitingFor}`
            : trials >= BUDGET ? `no way found in ${BUDGET} actions (--budget raises it)`
            : "every way leads nowhere";
        result = { ok: false, why, path: best.path };
    }
    result.trials = trials;
    result.seconds = (Date.now() - started) / 1000;
    result.opening = opening;
    result.visited = visited.size;
    return result;
}

// ---- An endless quest: talk with many, and pick everything ---------------------------------------

function exercise(targetId) {
    const started = Date.now();
    sim = new Sim({ population: 30, clockRate: 1.0, seed: SEED, story: false });
    heard = [];
    listen();
    settle();
    const w = world();
    const data = Quest.Data[targetId];
    const chosen = new Set();
    const greeted = new Set();
    let talks = 0;
    for (const person of w.personList.list.filter(p => p.isAlive && p !== w.player)) {
        // Beside them, put there: this checks what they say, not the way to them (the player otherwise walks).
        w.player.circle.x = person.circle.x;
        w.player.circle.y = person.circle.y;
        let state = Quest.talkStart(w, person.id);
        talks++;
        heard.filter(h => h.said).forEach(() => greeted.add(person.id));
        const mine = new Set();
        for (let picks = 0; picks < 40 && !state.ended; picks++) {
            const c = state.choices.find(x => x.quest === targetId && !mine.has(x.topic)) || null;
            if (!c) break;
            mine.add(c.topic);
            chosen.add(c.topic);
            state = Quest.talkChoose(w, c.n);
        }
        if (w.talk) Quest.talkEnd(w);
    }
    const never = Object.keys(data.topics || {}).filter(t => data.topics[t].player !== undefined && !chosen.has(t));
    return {
        ok: !never.length,
        why: never.length ? `topics never offered: ${never.join(", ")}` : null,
        talks, chosen: chosen.size, greeted: greeted.size,
        seconds: (Date.now() - started) / 1000
    };
}

// ---- The report ----------------------------------------------------------------------------------

function printHeard(list, targetId, indent) {
    for (const h of list) {
        if (h.stage) {
            const s = h.stage;
            const mark = s.quest === targetId ? "" : `${s.quest} `;
            console.log(`${indent}${mark}stage ${s.stage} (${s.why})${s.objective ? ": " + s.objective : ""}`);
        } else if (LINES) {
            const p = h.said;
            console.log(`${indent}  ${p.who}${p.to ? " to " + p.to : ""}: "${p.text}"`);
        }
    }
}

// Several quests: each in its own process, on every core at once, and their reports in order
// (Ken: toolchain speed). One quest runs here.
// The types, once, by the first process: every quest file, in strict mode.
function checkTypes() {
    const files = { "questData.js": fs.readFileSync(path.join(model.ROOT, "questData.js"), "utf8") };
    loads.forEach(f => files[path.basename(f)] = fs.readFileSync(f, "utf8"));
    const errors = typecheck(files, { wrap: loads.map(f => path.basename(f)) });
    errors.forEach(e => console.log(`types: ${e.file}:${e.line}: ${e.message}`));
    console.log(errors.length ? `types: ${errors.length} errors` : `types: ok (${Object.keys(files).join(", ")} against verbs.d.ts)`);
    return errors.length;
}

if (questIds.length > 1 && !CHILD) {
    const flags = argv.filter((a, i) => a.startsWith("--") || VALUED.includes(argv[i - 1]));
    const outputs = new Array(questIds.length);
    let next = 0, running = 0, failedCount = 0, typeErrors = 0;
    const startOne = () => {
        if (next >= questIds.length) return;
        const i = next++;
        running++;
        const child = spawn(process.execPath, [__filename, questIds[i], ...flags], { env: Object.assign({}, process.env, { QUESTS_CHILD: "1" }) });
        let out = "";
        child.stdout.on("data", d => out += d);
        child.stderr.on("data", d => out += d);
        child.on("close", code => {
            outputs[i] = out;
            if (code !== 0) failedCount++;
            running--;
            startOne();
            if (!running && next >= questIds.length) {
                outputs.forEach(o => process.stdout.write(o));
                if (typeErrors) failedCount++;
                console.log(failedCount ? `${failedCount} of ${questIds.length} quests failed.` : `All ${questIds.length} quests played through.`);
                process.exit(failedCount ? 1 : 0);
            }
        });
    };
    // os.cpus() is empty on Android; availableParallelism() counts the cores there too.
    for (let k = 0; k < os.availableParallelism(); k++) startOne();
    typeErrors = checkTypes(); // while the quests play; reported first
} else {
    runHere();
}

function runHere() {
let failed = CHILD ? 0 : checkTypes() ? 1 : 0;
for (const id of questIds) {
    const data = Quest.Data[id];
    if (data.endless) {
        const r = exercise(id);
        console.log(`${id} (${data.title}, endless): ${r.ok ? "ok" : "FAILED"}: ${r.talks} people talked with, ${r.greeted} greeted, ${r.chosen} topics chosen; ${r.seconds.toFixed(1)} s`);
        if (!r.ok) { failed++; console.log(`  ${r.why}`); }
        continue;
    }
    const r = play(id);
    const head = r.ok ? `complete in ${r.path.length} actions` : "FAILED";
    console.log(`${id} (${data.title}): ${head}; ${r.trials} actions tried, ${r.visited} states, ${r.seconds.toFixed(1)} s`);
    printHeard(r.opening.filter(h => !h.stage || h.stage.quest === id), id, "  ");
    r.path.forEach((step, i) => {
        console.log(`  ${String(i + 1).padStart(2)}. ${step.at}  ${describe(step.a)}`);
        printHeard(step.heard, id, "        ");
    });
    if (!r.ok) {
        failed++;
        console.log(`  Failed: ${r.why}${r.path.length ? " (the way shown is the furthest it got)" : ""}`);
        if (r.stack) console.log(r.stack.split("\n").slice(0, 6).map(l => "    " + l).join("\n"));
    }
}
if (!CHILD) console.log(failed ? `${failed} of ${questIds.length} quests failed.` : `All ${questIds.length} quests played through.`);
process.exit(failed ? 1 : 0);
}
