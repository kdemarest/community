#!/usr/bin/env node
// Writes the town's canon (canon.js, Canon.shape; Generation.md, layer 3) with the author model, into
// canonData.js: one town of this game's world (canonWorld.js), of one of its cultures, with newcomers
// of another, inside vox's Core Canon. The page and the tools load it.
//   node tools/canon.js --culture ostrel --newcomers vesari --place Lanternfall [--residents N] [--fortune id] [--model opus] [--brief "<more>"]
// The town's size is drawn on Canon.rollResidents's bell (1 to 99, most about 20), seeded by the place's
// name so the same place draws the same; --residents gives it instead.
//   node tools/canon.js --print                                       prints the town as it is
// Through claude -p on the subscription (tools/claude.js). The answer is kept in .cache/town/ before it
// is checked, and checked against canon.js's shape before anything is written; a bad answer is asked
// once more with its errors, and writes nothing if it fails again.
const fs = require("fs");
const path = require("path");
const model = require("./model.js");
const { ask, jsonBlock } = require("./claude.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const MODEL = value("--model") || "opus"; // the default writer: the town is written once, so the best
const MORE = value("--brief") || "";       // optional: Ken's wishes for this town
const OUT = path.join(model.ROOT, "canonData.js");
const CACHE = path.join(model.ROOT, ".cache", "town");

if (argv.includes("--print")) {
    const { Canon } = model.load();
    if (!Canon.Data) throw new Error("canon: there is no town yet: node tools/canon.js writes it");
    console.log(Canon.asText(Canon.Data));
    process.exit(0);
}

// Writing: through the world (canonWorld.js), without the old town (which may be missing, or of an
// older shape) and the quests that read it.
const context = model.load({}, { through: "canonWorld.js" });
const { Canon } = context;
const town = { culture: value("--culture"), newcomers: value("--newcomers"), place: value("--place") };
const missing = Object.entries(town).filter(([, v]) => !v).map(([k]) => "--" + k);
if (missing.length) throw new Error(`canon: name the town's ${missing.join(", ")} (node tools/canon.js --culture <id> --newcomers <id> --place <name>); the world's cultures are ${Canon.World.cultures.map(c => c.id).join(", ")}`);
const townErrors = Canon.check(town, Canon.shape.town, "town");
if (townErrors.length) throw new Error("canon: " + townErrors.join("; "));
const culture = Canon.culture(town.culture), newcomers = Canon.culture(town.newcomers);
const place = Canon.World.places.find(p => p.name === town.place);

// The size: given, or drawn from a generator seeded by the place's name (mulberry32 over a string hash).
function seeded(text) {
    let h = 1779033703;
    for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 3432918353), h = h << 13 | h >>> 19;
    return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const draw = seeded(town.place);
const RESIDENTS = value("--residents") ? Number(value("--residents")) : Canon.rollResidents(draw);
const FORTUNE = value("--fortune") ? Canon.fortunes.find(f => f.id === value("--fortune")) : Canon.rollFortune(draw);
if (!FORTUNE) throw new Error(`canon: --fortune is one of ${Canon.fortunes.map(f => f.id).join(", ")}`);
if (!Number.isInteger(RESIDENTS) || RESIDENTS < 1 || RESIDENTS > Canon.maxResidents) throw new Error(`canon: --residents is a whole number from 1 to ${Canon.maxResidents}`);

const coreCanon = fs.readFileSync(path.join(model.ROOT, "..", "vox", "guidance", "Core Canon.md"), "utf8");
const generation = fs.readFileSync(path.join(model.ROOT, "Generation.md"), "utf8");
const rules = generation.match(/<!-- tools\/world\.js gives the writer[^>]*-->\s*([\s\S]*?)<!-- end of the rules for the writer -->/);
if (!rules) throw new Error("canon: Generation.md has no rules for the writer between its two markers");

const writes = Object.fromEntries(Object.entries(Canon.shape).filter(([k]) => k !== "town"));
const describe = ([type, a, b, c]) => type === "fortune" ? `one of: ${Canon.fortunes.map(f => f.id).join(", ")}` : type === "number" ? `a whole number from ${b} to ${c}` : type === "list" ? "a list of strings" : type === "map" ? "an object whose keys are exactly the sim's ids listed below, each a string"
    : type === "words" ? `a list of ${a} or more strings` : type === "pairs" ? `a list of ${a} or more two-string lists` : "a string";
const docOf = f => f[0] === "words" || f[0] === "pairs" ? f[2] : f[1];
const shape = Object.entries(writes).map(([part, fields]) => Array.isArray(fields) ? `${part} (${describe(fields)}): ${docOf(fields)}`
    : `${part}:\n` + Object.entries(fields).map(([k, f]) => `  ${k} (${describe(f)}): ${docOf(f)}`).join("\n")).join("\n");

const system = [
    "You write one town of a game's world: the shared truth every person in it knows. AI-played townsfolk will speak from it, and quests will be written against it, so it must be concrete, consistent and usable in conversation: names, prices, places, offices and their holders, sayings, troubles.",
    "The world is fixed by Core Canon.md, and this game's world by its canon, both below; the town's culture and its newcomers' are given whole. Never contradict any of it, and don't restate it: build the town on it. Its people speak and live by their culture.",
    "", "--- Core Canon.md ---", coreCanon,
    "", "--- The rules for the writer (Generation.md) ---", rules[1].trim()
].join("\n");

const world = Object.assign({}, Canon.World, { cultures: Canon.World.cultures.map(c => `${c.name} (${c.people}, ${c.id}): ${c.home}`) });
const user = [
    `Write the town of ${town.place}, of ${culture.name}, with ${newcomers.name} living among them as its newest arrivals.`,
    `${RESIDENTS} people live there (settlement.residents is ${RESIDENTS}, settlement.fortune is ${FORTUNE.id}): every one will be a person in the game. Build everything to that size (rule 11): its houses, its offices and their holders, its newcomers (a household or two), its guilds and seers.`,
    `Its fortune (rule 15): ${FORTUNE.text}. Build it to that: its beggars and orphans, its empty, burned and makeshift buildings (rule 14), its troubles and rumors.`,
    "", "This game's world:", JSON.stringify(world, null, 1),
    "", `The place, as the world has it:`, JSON.stringify(place, null, 1),
    "", `The town's culture, whole:`, JSON.stringify(culture, null, 1),
    "", `The newcomers' culture, whole:`, JSON.stringify(newcomers, null, 1),
    "", "The sim's kinds of place (the keys of places): " + Canon.mapKeys.places().join(", ") + ".",
    "The sim's jobs (the keys of trades): " + Canon.mapKeys.trades().join(", ") + ". The sim keeps its own ids; say what each is in this town, fitted to the world (a shepherd may keep chickens or cave beasts; a beeKeeper some other small creature, since there are no bees below; a bowyer may make crossbows).",
    `Names are the town's culture's (${culture.language.split(".")[0]}); family names follow its rule, so give each as [man's form, woman's form]. Salt is counted in whole ${culture.measure[1]}; the sim pays about 4 for a day's work and 10 for a night's bed and board for a stranger.`,
    MORE,
    "", "Answer with one ```json block, an object with exactly these parts and fields, and nothing else:", shape
].join("\n");

(async () => {
    let errors = [], data = null, spent = 0;
    for (let attempt = 1; attempt <= 2; attempt++) {
        const keep = path.join(CACHE, `${town.place}-${town.culture}-${town.newcomers}-${RESIDENTS}-${FORTUNE.id}.try${attempt}.json`);
        if (!argv.includes("--again") && fs.existsSync(keep)) {
            data = JSON.parse(fs.readFileSync(keep, "utf8"));
            console.log(`canon: answer ${attempt} kept from before; checking it again`);
        } else {
            console.log(`canon: asking ${MODEL}${attempt > 1 ? " again, with the errors" : ""}...`);
            const answer = await ask(MODEL, system, attempt === 1 ? user : `${user}\n\nYour last answer had these errors; answer again, whole, with them fixed:\n- ${errors.join("\n- ")}`);
            spent += answer.cost;
            console.log(`canon: ${answer.seconds.toFixed(0)} s, $${answer.cost.toFixed(2)} at API prices`);
            try { data = jsonBlock(answer.text, "canon"); } catch (e) { errors = [e.message]; continue; }
            fs.mkdirSync(CACHE, { recursive: true });
            fs.writeFileSync(keep, JSON.stringify(data, null, 1));
        }
        data = Object.assign({ town }, data);
        errors = Canon.validate(data);
        if (!errors.length && data.settlement.residents !== RESIDENTS) errors = [`settlement.residents: ${RESIDENTS}, as asked, not ${data.settlement.residents}`];
        if (!errors.length && data.settlement.fortune !== FORTUNE.id) errors = [`settlement.fortune: ${FORTUNE.id}, as asked, not ${data.settlement.fortune}`];
        if (!errors.length) break;
    }
    if (errors.length) throw new Error("canon: the answer doesn't fit canon.js's shape; nothing written:\n  " + errors.join("\n  "));
    const text = [
        "Module.add('canonData',function() {",
        "",
        `// The town, written by ${MODEL} through node tools/canon.js on ${new Date().toISOString().slice(0, 10)}${MORE ? ", with the brief: " + JSON.stringify(MORE) : ""}.`,
        "// Of this game's world (canonWorld.js), inside vox's Core Canon. canon.js says what each field is, and checks it here.",
        "Canon.Data = " + JSON.stringify(data, null, "\t") + ";",
        "",
        "let errors = Canon.validate(Canon.Data);",
        "if( errors.length ) throw new Error( 'The town (canonData.js) has errors:\\n  '+errors.join('\\n  ') );",
        "",
        "return {};",
        "",
        "});",
        ""
    ].join("\n");
    fs.writeFileSync(OUT, text);
    console.log(`canon: wrote ${path.relative(process.cwd(), OUT)} (${(text.length / 1024).toFixed(1)} KB); $${spent.toFixed(2)} at API prices`);
    console.log(`  ${data.settlement.name}, of ${culture.name}, with ${newcomers.name}. node tools/canon.js --print shows it all.`);
})().catch(e => {
    console.error(e.message);
    process.exit(1);
});
