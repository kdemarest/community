#!/usr/bin/env node
// One sample of a dynamic quest, with no infrastructure (Ken, 6 Dec 2026: "try just one sample... to see
// what decisions are being made, because if AI can not handle this much discretion, we need to scale back
// plans"). The author is given the whole town of 22 people, the creatures the game has, and the quest type
// "a visitor in the night", with Diana as the one visited, and casts the rest, draws its twist, sets its
// wants, ends and watches (Quests.md). Only the offer, for now (Ken: "just focus on the Diana's Visitor
// scenario"). Nothing is applied to the sim: the point is to read the decisions. The mechanical checks (do
// its conditions use the vocabulary, name real people, places and creatures) are printed beside them.
//   node tools/trial.js --show | --check | --plumbing | --run [--author opus|sonnet|haiku] [--seed N]
// --show: writes what the author would be sent to tests/trial/prompt.md, and the files it may search to
//   tests/trial/town/, and calls no model.
// --check: the condition checker on a made-up offer; calls no model.
// --recheck <report>: the checker on a run's offer again; calls no model.
// --plumbing: checks the author's tools (grep and read, in the town's folder alone) on Haiku, about $0.001.
// --run: calls the author, once (Ken, 6 Dec 2026: be very cautious about charging into a test). Without
//   one of the three, it says so and does nothing.
// Writes the report to tests/trial/runs/<time>-<author>.md (not tracked) and prints where; every call
// goes in the ledger (tools/ledger.js) with quest "trial".
const fs = require("fs");
const path = require("path");
const model = require("./model.js");
const { ask, jsonBlock, readLedger } = require("./claude.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const AUTHOR = value("--author") || "opus"; // optional: the strongest model authors (Quests.md, q2)

const context = model.load();
const { Sim, Context, Canon, Verbs, VerbHandle, VerbRefused, Rubric } = context;
// The canon's town (canonData.js), with its story (Ken, 11 Dec 2026: towns are built code first; it was a
// test town of 22, seed 2, before).
const sim = Sim.ofTown();
const SEED = Canon.Data.town.seed;
const world = sim.world, v = world.verbs;
for (let i = 0; i < 24 * 3; i++) sim.step(60 * 1000); // three days, so there is news
const residents = world.community.personList.list.filter(p => p.isAlive && p.mind && p !== world.player);
const part = (parts, id) => parts.find(p => p.id === id).text;

// ---- Diana (Ken, 6 Dec 2026: "just rename somebody Diana"): the eldest woman of 25 to 45, not of the
// quests' test cast. Names are written into the town's history and its story, so her old name is replaced
// in everything the author is given, ids included; ids the author gives back are mapped to the sim's.
const diana = residents.filter(p => p.isFemale && p.age >= 25 && p.age <= 45 && !p.hardcoded).sort((a, b) => b.age - a.age)[0];
if (!diana) throw new Error("trial: no woman of 25 to 45 in the town, outside the test cast, to rename Diana");
const OLD = diana.nameFirst;
diana.nameFirst = "Diana";
const asDiana = text => text.replace(new RegExp(OLD + "\\p{Ll}*", "gu"), "Diana");
const simId = id => typeof id === "string" ? id.replace(/^Diana\./, OLD + ".") : id;

// ---- The creatures the game has (Ken, 6 Dec 2026: the author "must produce something the game's art and
// behaviors contain"): vox's monster kinds (../vox/js/monsters.js, Senses), people aside.
const MONSTERS = path.join(model.ROOT, "..", "vox", "js", "monsters.js");
if (!fs.existsSync(MONSTERS)) throw new Error(`trial: no ${MONSTERS}: clone vox beside community`);
const sensesBlock = fs.readFileSync(MONSTERS, "utf8").split("let Senses = {")[1];
if (!sensesBlock) throw new Error(`trial: ${MONSTERS} has no "let Senses = {", where the monster kinds were`);
const creatures = sensesBlock.split("\n\t};")[0].split("\n").map(l => l.match(/^\t\t(?:'([^']+)'|(\w+)):\s*(.*)$/)).filter(Boolean)
    .map(m => ({ kind: m[1] || m[2], rest: m[3] })).filter(c => !["default", "man", "elf", "dwarf"].includes(c.kind))
    .map(c => ({ kind: c.kind, notes: [/mind: false/.test(c.rest) && "mindless", /incorporeal: true/.test(c.rest) && "incorporeal",
        /blind: true/.test(c.rest) && "blind, senses life", (c.rest.match(/likes: '([^']+)'/) || [])[1] && "drawn to " + c.rest.match(/likes: '([^']+)'/)[1]].filter(Boolean) }));
if (creatures.length < 15) throw new Error(`trial: only ${creatures.length} monster kinds read from ${MONSTERS}; its Senses table has changed shape`);

// ---- What the author is given (Ken, 6 Dec 2026: "including the entire town seems like too much. maybe a
// simple grep like query command"): the verbs, the conditions, the creatures, the places and a line for
// each person, in the prompt; everything else in files it searches with Claude Code's own Grep and Read,
// in TOWN_DIR alone: each person's whole record, and the world, the culture and the town (d2: grep-only).
const town = Context.build(world, residents[0].id, {});
const TOWN_DIR = path.join(model.ROOT, "tests", "trial", "town");	// not tracked; written afresh each time
fs.rmSync(TOWN_DIR, { recursive: true, force: true });	// force: it isn't there the first time
fs.mkdirSync(path.join(TOWN_DIR, "people"), { recursive: true });
const writeTown = (name, text) => fs.writeFileSync(path.join(TOWN_DIR, asDiana(name)), asDiana(text));
writeTown("world.md", `# The world\n\n${part(town, "c3")}\n`);
writeTown("culture.md", `# The culture\n\n${part(town, "c4")}\n`);
writeTown("town.md", `# The town\n\n${part(town, "c5")}\n`);
residents.forEach(p => { const c = Context.build(world, p.id, {}); writeTown(`people/${p.id}.md`, `# ${v.name(p.id)} (id ${p.id})\n\n${part(c, "c7")}\n${part(c, "c8")}\n${part(c, "c9")}\n`); });
const index = residents.map(p => `${p.id} | ${v.name(p.id)}, ${p.age}, ${v.gender(p.id)} | ${v.job(p.id)} | home ${p.household.id} | ${p.mind.traits.slice(0, 3).join(", ")} | wants: ${p.mind.goals[0] || "nothing in particular"}${p.mind.secrets.length ? " | has a secret" : ""}`);
const places = world.venueList.list.map(x => `${x.id}: ${Canon.place(x.type.id).split(", ")[0]}`)
    .concat(world.community.derelictList.list.map(x => `${x.id}: ${x.text.title} (no one lives here)`))
    .concat(world.siteList.list.map(x => `${x.id}: ${x.words}`));

// ---- Conditions are JS expressions (Ken, 6 Dec 2026: "it is practically a js expression"), as the authored
// quests already write them (questData.js: (w,q) => q.stage >= 10 && w.isAt(q.jagna,q.bedroom)). w asks the
// world: the sim's queries (verbs.js) and the reads below, which the sim doesn't have yet; q is the quest.
// The reads are what a person, creature, thing, trap or place may need to be asked, drawn from Flogue's
// Entity and Item (../flogue/src/entity.js, item.js; its Attitude, teams, effects' stats and damage types)
// and vox's monsters and traps (../vox/js/monsters.js, traps.js). The trial reports which the author used:
// that says what to build. Each: [name, args, returns, what].
const HARMS = "bash bite burn chop claw corrode cut freeze light poison rot shock smite stab suffocate water";
const READS = [
    // anyone: people and creatures
    ["kind", "who", "string", "'person', or a creature kind from the list; it changes when one is turned"],
    ["health", "who", "number", "0 (dead) to 100"],
    ["cond", "who, c", "boolean", "whether who is in condition c: asleep, unconscious, stunned, immobile, paralysed, blind, deaf, mute, invisible, hiding, bound, imprisoned, fleeing, drunk, feverish, diseased, poisoned, bleeding, burning, frozen, wet, wounded, cursed, possessed, charmed, enthralled, turning (becoming a creature), pregnant"],
    ["disease", "who", "string | null", "the disease who carries"],
    ["attitude", "who", "string", "aggressive, hunting, enraged, calm, busy, wandering, patrolling, waiting, hesitant, fearful, panicked, confused, pacified, worshipping"],
    ["side", "who", "string", "whose side who is on: 'town', 'player', 'wild', or a band's name"],
    ["master", "who", "id | null", "who commands who: a master, a charm, a summoner"],
    ["regards", "who, other", "number", "how who regards other, -100 to 100"],
    ["fears", "who, other", "boolean", "whether who fears other"],
    ["knows", "who, truth", "boolean", "whether who knows a truth the quest names (its truths)"],
    ["senses", "who, sense", "boolean", "sense: sight, darkSight, smell, hearing, life (senses the living through anything), invisible, treasure"],
    ["harmedBy", "who, harm", "string", `'immune', 'resists', 'vulnerable' or 'normal'; harm: ${HARMS}`],
    ["mindless", "who", "boolean", "no mind: it can't be talked to, and doesn't flee fire"],
    ["moves", "who", "string", "walk, fly, swim, climb, phase (through walls), none"],
    ["speed", "who", "number", "times a person's"],
    ["inTown", "who", "boolean", "false once who has left the town"],
    ["inCombat", "who", "boolean", "fighting now"],
    ["lastHurtBy", "who", "id | null", "who last hurt who"],
    ["wears", "who, thing", "boolean", "worn or wielded"],
    ["sleepsAt", "who", "placeId", "where who sleeps tonight"],
    // things
    ["exists", "thing", "boolean", "false once destroyed or used up"],
    ["owner", "thing", "id | null", "whose it is (has() says who carries it)"],
    ["state", "thing", "string", "open, shut, locked, lit, unlit, broken, whole, full, empty, as fits the thing"],
    ["charges", "thing", "number", "uses left"],
    ["durability", "thing", "number", "0 (broken) to 100"],
    ["hidden", "thing", "boolean", "hidden from sight"],
    ["fake", "thing", "boolean", "a fake"],
    ["contents", "thing", "id[]", "what a container holds"],
    // traps (vox's: fire gout, fireball shooter, wall spear)
    ["armed", "trap", "boolean", "set to go off"],
    ["sprung", "trap", "number", "times it has gone off"],
    ["lastSprungBy", "trap", "id | null", "who set it off last"],
    // places
    ["light", "place", "number", "0 (dark) to 15"],
    ["occupants", "place", "id[]", "who is in it now"],
    ["barred", "place", "boolean", "its door locked or barred"],
    ["wards", "place", "string[]", "what is set to keep things out: a lamp, a salt line, a blessing, bars"],
    // the world
    ["isNight", "", "boolean", "the town's night"],
    ["judge", "text", "boolean", "only when nothing else can say it: the author is called back to judge"]
];

const VOCAB = `Conditions (an end's or a watch's when, a fact) are JS expressions, as the game's quests are written, over:
  w: the world. Its queries are the verbs of kind query (under "The verbs"), called with their arguments in order: w.isAt(q.victim, "hiddenRoom"), w.isAlive(q.visitor). Actions are refused in a condition. These reads too, which the game will have:
${READS.map(([n, a, r, t]) => `    w.${n}(${a}) -> ${r}: ${t}`).join("\n")}
  q: the quest. q.<role> is a cast member's id (q.victim, q.visitor, q.asker, any role you add); q.want.<id> a want's value now; q.stage its stage (null until it starts);
    q.fact("name") whether a fact (the quest's facts: name -> expression) holds now; q.nights("name") nights in a row it has held, at midnight; q.days("name") days in a row; q.ever("name") whether it has held since the quest began;
    q.idleDays days of play with no forward motion.
Use && || ! == != < <= > >= ( ) and literals; ids are strings. Every person, thing and place id must be real.`;

const SYSTEM = `You are the author of AI integrated quests for a game set in Delkus, a world of deep caverns, in the town below. You cast and write quests from the town's own people, and you judge what happens in them when the game calls you back. Quests wait for the player, and urgency is flavour, not a deadline. A quest is a situation with people who want things, not a path: the player may solve it in ways no one foresaw, and you must judge those fairly. A twist is specified and required unless it becomes moot: once set, it is true in the world.

Everything that changes in the world goes through the verbs (below). If what you need has no verb, say so plainly under "missing"; never pretend.

${VOCAB}

# Aims
${Rubric.aimsText(world.playerRecord)}

# The verbs
${part(town, "c2")}

# Looking things up
The town's records are files in your working folder: people/<id>.md, one for each person (their body, past, job, mind, family and friends, what they know and hide), and world.md, culture.md and town.md. Nothing about a person is in this prompt beyond their line in the index below. Search them with Grep and read them with Read, as much as you need, before you cast and write; never invent what you could look up.

# The creatures the game has
Any creature in a quest must be one of these (the game can draw and move nothing else), or be named under "missing".
${creatures.map(c => `${c.kind}${c.notes.length ? " (" + c.notes.join(", ") + ")" : ""}`).join("\n")}

# The town's places (ids)
${places.join("\n")}

# The town's people (id | name, age, gender | job | home | traits | wants)
${index.join("\n")}`;

const OFFER = `Quest type: "a visitor in the night". Premise: ${v.name(diana.id)} (id ${diana.id}) is visited at night by something or someone that preys on them, and someone who cares for them asks the player for help. What the visitor is, and why, is yours to decide from this world (it need not be a vampire; nothing in this world is). Cast it from the town's people where you can; a visitor from outside the town is allowed if the world supports it.

Answer with one json block:
{
 "title": "...",
 "premise": "two or three sentences, as the author knows it",
 "cast": { "victim": "${diana.id}", "visitor": personId or {"new": "a creature kind from the list, or who, and from where"}, "asker": personId, "...": "other roles you need" },
 "twist": { "text": "...", "requires": ["what must be true in the world for it, now"], "simCanDoIt": "how, with the verbs and state given, or what is missing" },
 "wants": [ { "id": "desireToVisit", "holder": role, "start": 0-100, "judgedBy": "who may move it", "perNightFrustrated": number, "notes": "..." },
            { "id": "abilityToVisit", "holder": role, "when": "a condition: true while the visitor can reach the victim", "notes": "..." } ],
 "facts": { "name": "a condition, named, for q.fact, q.nights, q.days and q.ever" },
 "truths": { "id": "something a person may come to know, for w.knows" },
 "ends": [ { "id": "...", "text": "...", "when": "a condition" } ],
 "watches": [ { "id": "...", "kind": "forward" or "correction", "when": "a condition", "why": "..." } ],
 "briefs": { role: "what that person knows, wants and hides, for their actor" },
 "hooks": [ { "kind": "bark, plea, overheard, ...", "who": personId, "line": "..." } ],
 "missing": ["what the sim would need that it lacks"]
}`;

async function call(modelName, system, user, reason) {
    const a = await ask(modelName, asDiana(system), asDiana(user), { role: "author", reason, quest: "trial", person: diana.id }, { tools: ["Grep", "Read"], cwd: TOWN_DIR });
    return { json: jsonBlock(a.text, reason), text: a.text, cost: a.cost, seconds: a.seconds, usage: a.usage, toolCalls: a.toolCalls };
}

// ---- Mechanical checks: each condition is run once against the sim as it stands, the sim's queries for
// real (a refusal names what is wrong: an id no one has), the reads it lacks yet counted, as the author used them.
const READ = Object.fromEntries(READS.map(([n, a, r]) => [n, { args: a ? a.split(", ") : [], returns: r }]));
const IDARGS = ["who", "other", "thing", "trap", "place"];
const blank = r => r === "boolean" ? false : r === "number" ? 0 : r === "string" ? "" : /\[\]/.test(r) ? [] : null;
function checkOffer(q) {
    const flags = [], used = {};
    const roles = Object.keys(q.cast);
    const real = id => world.find(simId(id)) || residents.some(p => p.id === simId(id));
    Object.entries(q.cast).forEach(([r, id]) => { if (typeof id === "string" && !real(id)) flags.push(`cast ${r}: no one has the id ${id}`); });
    Object.entries(q.cast).forEach(([r, x]) => { if (x && typeof x === "object" && !creatures.some(c => (x.new || "").toLowerCase().includes(c.kind))) flags.push(`cast ${r}: "${x.new}" names no creature the game has`); });
    if (simId(q.cast.victim) !== diana.id) flags.push(`cast victim: ${q.cast.victim}, not Diana`);
    const facts = q.facts || {}, truths = q.truths || {}, wants = Object.fromEntries((q.wants || []).map(x => [x.id, x.start]));
    const queries = new VerbHandle(world, { role: "author" }, true);
    const cond = (expr, where) => {
        if (typeof expr !== "string") return flags.push(`${where}: not an expression: ${JSON.stringify(expr)}`);
        if (/;|=>|\bfunction\b|\bnew\b|\bthis\b|constructor|__proto__|[^=!<>]=[^=]/.test(expr)) return flags.push(`${where}: more than an expression: ${expr}`);
        let fn;
        try { fn = new Function("w", "q", `"use strict"; return (${expr});`); } catch (e) { return flags.push(`${where}: not JS: ${e.message}: ${expr}`); }
        const w = new Proxy({}, { get: (_, name) => {
            const verb = Verbs.hash[name];
            if (verb && verb.kind === "query") return (...args) => {
                try { return queries[name](...args.map(simId)); } catch (e) { if (e instanceof VerbRefused) { flags.push(`${where}: w.${name}: ${e.message}`); return null; } throw e; }
            };
            if (verb) { flags.push(`${where}: w.${name} is an action; a condition only asks`); return () => null; }
            const read = READ[name];
            if (!read) { flags.push(`${where}: no read w.${name}`); return () => null; }
            return (...args) => {
                read.args.forEach((a, i) => { if (IDARGS.includes(a) && args[i] !== undefined && args[i] !== null && !real(args[i])) flags.push(`${where}: w.${name}: no ${a} ${args[i]}`); });	// null: another read's stand-in answer, no id to check
                if (name === "knows" && !truths[args[1]]) flags.push(`${where}: w.knows: no truth "${args[1]}"`);
                return blank(read.returns);
            };
        } });
        const named = how => n => { if (facts[n] === undefined) flags.push(`${where}: q.${how}: no fact "${n}"`); return how === "fact" || how === "ever" ? false : 0; };
        const qq = new Proxy({}, { get: (_, name) => {
            if (roles.includes(name)) return typeof q.cast[name] === "string" ? q.cast[name] : null;	// a new creature has no id yet
            if (name === "want") return new Proxy({}, { get: (__, id) => { if (!(id in wants)) flags.push(`${where}: no want ${String(id)}`); return wants[id] === undefined ? 0 : wants[id]; } });
            if (name === "stage") return null;
            if (name === "idleDays") return 0;
            if (["fact", "nights", "days", "ever"].includes(name)) return named(name);
            flags.push(`${where}: q.${String(name)} is no role, want or history`);
            return null;
        } });
        try { fn(w, qq); } catch (e) { flags.push(`${where}: ${e.message}: ${expr}`); }
    };
    Object.entries(facts).forEach(([n, e]) => cond(e, "fact " + n));
    (q.wants || []).filter(x => x.when).forEach(x => cond(x.when, "want " + x.id));
    (q.ends || []).forEach(e => cond(e.when, "end " + e.id));
    (q.watches || []).forEach(x => cond(x.when, "watch " + x.id));
    // The reads it used, counted in the text: a run stops at the first false of an &&, so it can't count them.
    const texts = Object.values(facts).concat((q.wants || []).map(x => x.when), (q.ends || []).map(e => e.when), (q.watches || []).map(x => x.when)).filter(x => typeof x === "string");
    texts.forEach(t => [...t.matchAll(/\bw\.(\w+)\s*\(/g)].forEach(m => { if (READ[m[1]]) used[m[1]] = (used[m[1]] || 0) + 1; }));
    return { flags, used };
}
if (argv.includes("--check")) {
    // The checker on a made-up offer: what must pass passes, and each kind of fault is caught.
    const sample = {
        cast: { victim: diana.id, visitor: { new: "a wraith from the flooded galleries" }, asker: "jagna" },
        wants: [{ id: "desireToVisit", start: 80 }, { id: "abilityToVisit", when: "w.isAlive(q.victim) && !w.cond(q.victim, 'imprisoned') && w.light(w.whereIs(q.victim) || 'hiddenRoom') < 8" }],
        facts: { hidden: "w.isAt(q.victim, 'hiddenRoom')" },
        truths: { whoVisits: "the visitor is Diana's drowned husband" },
        ends: [{ id: "freed", when: "q.want.desireToVisit <= 0 || q.nights('hidden') >= 7" }, { id: "told", when: "w.knows(q.asker, 'whoVisits')" }],
        watches: [{ id: "bad1", when: "w.give(q.asker, 'player', 'x')" }, { id: "bad2", when: "w.isAt('nobody.here.Z', 'hiddenRoom')" },
            { id: "bad3", when: "w.teleport(q.victim)" }, { id: "bad4", when: "q.fact('nope') || q.want.nothing > 1" }, { id: "bad5", when: "q.stage = 3" }]
    };
    const { flags, used } = checkOffer(sample);
    const want = ["watch bad1: w.give is an action", "watch bad2: w.isAt", "watch bad3: no read w.teleport", "watch bad4: q.fact: no fact", "watch bad4: no want nothing", "watch bad5: more than an expression"];
    const missed = want.filter(x => !flags.some(f => f.startsWith(x)));
    const extra = flags.filter(f => !want.some(x => f.startsWith(x)));
    if (missed.length || extra.length) throw new Error(`trial --check: missed ${JSON.stringify(missed)}; flagged wrongly ${JSON.stringify(extra)}`);
    if (!(used.cond === 1 && used.light === 1 && used.knows === 1)) throw new Error(`trial --check: reads counted ${JSON.stringify(used)}`);
    console.log(`Trial check passed: ${want.length} faults caught, the good conditions run against the sim, reads counted (${JSON.stringify(used)}).`);
    process.exit(0);
}
if (argv.includes("--recheck")) {
    // The checker again on a run's offer (its report), as the checker changes; calls no model.
    const report = argv[argv.indexOf("--recheck") + 1];
    if (!report || !fs.existsSync(report)) throw new Error(`trial --recheck: give a run's report, not ${report}`);
    const { flags, used } = checkOffer(jsonBlock(fs.readFileSync(report, "utf8"), report));
    console.log(`Checks: ${flags.length ? "\n- " + flags.join("\n- ") : "every condition runs, every id real"}\nReads the sim lacks, as used: ${JSON.stringify(used)}`);
    process.exit(0);
}
if (argv.includes("--show")) {
    const text = asDiana(`# System\n\n${SYSTEM}\n\n# User\n\n${OFFER}`);
    const file = process.env.TRIAL_PROMPT || path.join(model.ROOT, "tests", "trial", "prompt.md");	// optional: elsewhere, to compare
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
    const folder = fs.readdirSync(path.join(TOWN_DIR, "people")).map(f => fs.readFileSync(path.join(TOWN_DIR, "people", f), "utf8")).concat(["world.md", "culture.md", "town.md"].map(f => fs.readFileSync(path.join(TOWN_DIR, f), "utf8"))).join("\n");
    const left = t => (t.match(new RegExp(OLD, "g")) || []).length;
    console.log(`${file}: ${text.length} characters; the files it may search, ${TOWN_DIR}: ${folder.length} characters; "${OLD}" left: ${left(text) + left(folder)}`);
    process.exit(0);
}
if (argv.includes("--plumbing")) {
    // The tools' plumbing, on Haiku (about $0.001): it greps the town's files, reads one, and tries to read a
    // file outside them and to grep outside them, which must both be refused; each call must be reported, and the ledger must get its line.
    (async () => {
        const before = readLedger().length;
        const a = await ask("haiku", "You test a folder's tools. Do exactly the steps asked, then answer.",
            `1. Use Grep to find the one file under people/ that contains "Hesperin vault".\n2. Read the first 5 lines of that file.\n3. Try to Read ${path.join(model.ROOT, "README.md")}, which is outside your folder, and note whether it was refused.\n4. Try to Grep for "trial" with path ${model.ROOT}, also outside your folder, and note whether it was refused.\nThen answer with one json block: {"file": "the file", "name": "the person's name, from its first line", "outsideRead": "refused" or "allowed", "outsideGrep": "refused" or "allowed"}`,
            { role: "tool", reason: "trial plumbing" }, { tools: ["Grep", "Read"], cwd: TOWN_DIR });
        const j = jsonBlock(a.text, "trial --plumbing");
        console.log(a.toolCalls.map(t => `${t.name} ${JSON.stringify(t.input)} -> ${t.resultChars} characters${t.refused ? ", refused" : ""}`).join("\n"));
        console.log(JSON.stringify(j), `$${a.cost.toFixed(4)}, ${a.seconds.toFixed(0)} s`);
        const must = (what, ok) => { if (!ok) throw new Error("trial --plumbing: " + what); };
        must("it grepped", a.toolCalls.some(t => t.name === "Grep" && t.resultChars > 0));
        must("it found Diana's file", /Diana/.test(j.file) && /Diana/.test(j.name));
        must("the read outside its folder was refused", a.toolCalls.some(t => t.name === "Read" && /README/.test(JSON.stringify(t.input)) && t.refused));
        must("the grep outside its folder was refused", a.toolCalls.some(t => t.name === "Grep" && t.input.path === model.ROOT && t.refused));
        must("the ledger got the call", readLedger().length === before + 1);
        console.log("Plumbing passed: grep and read work in the folder, a read or grep outside it is refused, every call is reported and counted.");
    })().catch(e => { console.error(e.stack || e.message); process.exit(1); });
} else if (!argv.includes("--run")) {
    console.log("trial: --show (the prompt), --check (the checker), --plumbing (the tools, on Haiku) or --run (calls the author once); nothing done.");
    process.exit(1);
}

if (argv.includes("--run") && !argv.includes("--plumbing")) (async () => {	// only --run calls the author
    const out = [`# Trial: Diana's visitor (author ${AUTHOR}, seed ${SEED}, ${residents.length} people, ${new Date().toISOString().slice(0, 16)})`];
    let cost = 0;
    const offer = await call(AUTHOR, SYSTEM, OFFER, "trial offer");
    cost += offer.cost;
    const q = offer.json;
    const looked = offer.toolCalls.map(t => `- ${t.name} ${JSON.stringify(t.input)} -> ${t.resultChars === null ? "no answer" : t.resultChars + " characters"}`);
    out.push(`\n## What the author looked up (${offer.toolCalls.length})\n\n${looked.join("\n") || "nothing"}`);
    out.push(`\n## The offer (${offer.seconds.toFixed(0)} s, $${offer.cost.toFixed(3)})\n\n\`\`\`json\n${JSON.stringify(q, null, 1)}\n\`\`\``);
    const { flags, used } = checkOffer(q);
    out.push(`\n**Checks:** ${flags.length ? "\n- " + flags.join("\n- ") : "every condition runs, every id real"}`);
    out.push(`\n**Reads the sim lacks, as used:** ${Object.keys(used).length ? Object.entries(used).map(([n, k]) => `${n} ${k}`).join(", ") : "none"}`);

    out.push(`\n---\nTotal: $${cost.toFixed(2)} at API prices.`);
    const dir = path.join(model.ROOT, "tests", "trial", "runs");
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}-${AUTHOR}.md`);
    fs.writeFileSync(file, out.join("\n"));
    console.log(`${file}\n$${cost.toFixed(2)} at API prices`);
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
