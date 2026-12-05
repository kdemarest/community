#!/usr/bin/env node
// Writes the world of this game (Generation.md; canon.js, Canon.worldShape) with the author model, into
// canonWorld.js: Delkus as this game has it, inside vox's Core Canon, the fixed layer true in every game (../vox/guidance/Core Canon.md).
//   node tools/world.js [--model opus] [--brief "<more>"] [--again]   writes canonWorld.js
//   node tools/world.js --print                                       prints the world as it is
// Two steps: the sketch (everything, the cultures only sketched), then each culture whole, four at a
// time. Each step's answer is checked, asked once more with the errors if it fails, and kept in
// .cache/world/ so a failure costs only that step; --again writes everything anew. Every answer is kept as it came before
// it is checked, so a run after a fix re-checks those first and asks again only where they still fail. Through claude -p on
// the subscription (tools/claude.js); every call's cost is printed, at API prices.
const fs = require("fs");
const path = require("path");
const model = require("./model.js");
const { ask, pool, jsonBlock } = require("./claude.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const MODEL = value("--model") || "opus"; // written once, so the best
const MORE = value("--brief") || "";       // optional: Ken's wishes for this world
const OUT = path.join(model.ROOT, "canonWorld.js");
const CACHE = path.join(model.ROOT, ".cache", "world");

if (argv.includes("--print")) {
    const { Canon } = model.load();
    if (!Canon.World) throw new Error("world: there is no world yet: node tools/world.js writes it");
    console.log(Canon.asText(Canon.World));
    process.exit(0);
}

const { Canon } = model.load({}, { through: "canon.js" });

// What the writer is given: Core Canon.md, Generation.md's rules, the Flogue material as examples.
const GUIDANCE = path.join(model.ROOT, "..", "vox", "guidance");
const read = (file, why) => {
    if (!fs.existsSync(file)) throw new Error(`world: no ${file} (${why})`);
    return fs.readFileSync(file, "utf8");
};
const coreCanon = read(path.join(GUIDANCE, "Core Canon.md"), "vox's world guidance: clone vox beside community");
const sources = read(path.join(GUIDANCE, "Sources.md"), "vox's digest of the Flogue documents");
const generation = read(path.join(model.ROOT, "Generation.md"), "community's generation rules");
const rules = generation.match(/<!-- tools\/world\.js gives the writer[^>]*-->\s*([\s\S]*?)<!-- end of the rules for the writer -->/);
if (!rules) throw new Error("world: Generation.md has no rules for the writer between its two markers");

const describe = (shape, indent = "  ") => Object.entries(shape).map(([k, [type, doc, min, max]]) =>
    type === "objects" ? `${indent}${k} (a list of ${min} to ${max} objects, each with these fields):\n${describe(doc, indent + "    ")}` :
    `${indent}${k} (${type === "list" ? "a list of strings" : type === "pair" ? "a list of two words" : "a string"}): ${doc}`).join("\n");

const system = [
    "You write the world of one game: the generated layer of a fantasy world whose bedrock is fixed by Core Canon.md, below. AI-played townsfolk will speak from what you write, and quests will be written against it, so it must be concrete, consistent and usable in conversation: names, beliefs, norms, prices, sayings, things a person would mention.",
    "Core Canon.md holds in everything you write: never contradict it, and don't restate it; build on it. The rules after it say what to generate and how.",
    "", "--- Core Canon.md ---", coreCanon,
    "", "--- The rules for the writer (Generation.md) ---", rules[1].trim(),
    "", "--- The Flogue material (Sources.md): earlier documents' ideas, to draw on as examples, never as the only answer; where they disagree with Core Canon.md, Core Canon.md wins ---", sources
].join("\n");

const fixed = `The fixed ages, for history: ${Canon.ages.join("; ")}. The peoples a culture may belong to: ${Canon.peoples.join(", ")}.`;
const sketchShape = Object.assign({}, Canon.worldShape, { cultures: ["objects", Canon.cultureSketchShape, 5, 8] });

let spent = 0;
const keep = (name, data) => { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(path.join(CACHE, name), JSON.stringify(data, null, 1)); };
const kept = name => { const f = path.join(CACHE, name); return !argv.includes("--again") && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null; };

// Asks, checks, and asks once more with the errors if the answer fails. Every answer is kept as it
// came (.cache/world/<name>.try<n>.json) before it is checked, so a fault in a check costs no call: the
// next run checks the kept answers first.
async function write(what, name, user, check) {
    let errors = [];
    for (let attempt = 1; attempt <= 2; attempt++) {
        const tryName = name.replace(/\.json$/, `.try${attempt}.json`);
        let data = kept(tryName);
        if (data) console.log(`world: ${what}, answer ${attempt} kept from before; checking it again`);
        else {
            const ask2 = attempt === 1 ? user : `${user}\n\nYour last answer had these errors; answer again, whole, with them fixed:\n- ${errors.join("\n- ")}`;
            const answer = await ask(MODEL, system, ask2);
            spent += answer.cost;
            console.log(`world: ${what}${attempt > 1 ? " (again)" : ""}: ${answer.seconds.toFixed(0)} s, $${answer.cost.toFixed(2)} at API prices`);
            try { data = jsonBlock(answer.text, `world: ${what}`); } catch (e) { errors = [e.message]; continue; }
            keep(tryName, data);
        }
        errors = check(data);
        if (!errors.length) return data;
    }
    throw new Error(`world: ${what} failed its checks twice:\n  ${errors.join("\n  ")}`);
}

(async () => {
    // 1. The sketch.
    let sketch = kept("sketch.json");
    if (!sketch) {
        sketch = await write("the sketch", "sketch.json", [
            "Write this game's world, with each culture only sketched (each will be written whole next, from your sketch).",
            fixed, MORE,
            "Answer with one ```json block, an object with exactly these fields, and nothing else:", describe(sketchShape)
        ].join("\n"), data => {
            const errors = Canon.check(data, sketchShape, "world");
            if (errors.length) return errors;
            data.history.forEach((h, i) => { if (!Canon.ages.some(a => h.toLowerCase().startsWith(a.toLowerCase() + ":"))) errors.push(`history[${i}] begins with one of the fixed ages and a colon`); });
            data.cultures.forEach((c, i) => { if (!Canon.peoples.includes(c.people)) errors.push(`cultures[${i}].people is one of ${Canon.peoples.join(", ")}, not "${c.people}"`); });
            return errors;
        });
        keep("sketch.json", sketch);
    } else console.log("world: the sketch, kept from before");

    // 2. Each culture whole, from the sketch.
    const others = sketch.cultures.map(c => `${c.name} (${c.people}, id ${c.id}): ${c.sketch}`).join("\n");
    const sketchText = JSON.stringify(Object.assign({}, sketch, { cultures: undefined }), null, 1);
    // Each culture's failure is held and reported at the end, so the others' calls aren't lost.
    const tried = await pool(sketch.cultures.map(c => async () => { try { return await whole(c); } catch (e) { return { failed: e.message }; } }), 4);
    const failures = tried.filter(t => t.failed).map(t => t.failed);
    if (failures.length) throw new Error(`world: ${failures.length} of ${tried.length} cultures failed; nothing written (every answer is kept in ${CACHE}):\n${failures.join("\n")}`);
    // The short name the others use is the sketch's (each regards the others by it); answers written
    // before selfName existed put their own name, long, in name.
    const cultures = tried.map((c, i) => c.selfName ? c : Object.assign({ id: c.id, name: sketch.cultures[i].name, selfName: c.name }, c, { name: sketch.cultures[i].name }));
    async function whole(c) {
        const name = `culture-${c.id}.json`;
        const had = kept(name);
        if (had) { console.log(`world: ${c.name}, kept from before`); return had; }
        const result = await write(c.name, name, [
            `Write one culture of this game's world whole: ${c.name} (id "${c.id}", ${c.people}).`,
            `Your sketch of it: ${c.sketch} They live: ${c.home}`,
            "", "The world, as sketched:", sketchText,
            "", "All the world's cultures, as sketched (regard each of the others, by name):", others,
            "", MORE,
            "Answer with one ```json block, an object with exactly these fields, and nothing else:", describe(Canon.cultureShape)
        ].join("\n"), data => {
            const errors = Canon.check(data, Canon.cultureShape, c.id);
            if (errors.length) return errors;
            if (data.id !== c.id) errors.push(`id is "${c.id}", as sketched`);
            return errors.concat(Canon.checkCulture(data, sketch.cultures.filter(o => o.id !== c.id).map(o => o.name), c.id));
        });
        keep(name, result);
        return result;
    }

    // 3. The whole world, checked.
    const world = Object.assign({}, sketch, { cultures });
    const errors = Canon.validateWorld(world);
    if (errors.length) throw new Error(`world: the world fails its checks; nothing written (the steps are kept in ${CACHE}):\n  ${errors.join("\n  ")}`);
    const text = [
        "Module.add('canonWorld',function() {",
        "",
        `// The world of this game, written by ${MODEL} through node tools/world.js on ${new Date().toISOString().slice(0, 10)}${MORE ? ", with the brief: " + JSON.stringify(MORE) : ""}.`,
        "// Inside vox's Core Canon.md (fixed); Generation.md says how. canon.js says what each field is, and checks it here.",
        "Canon.World = " + JSON.stringify(world, null, "\t") + ";",
        "",
        "let errors = Canon.validateWorld(Canon.World);",
        "if( errors.length ) throw new Error( 'The world (canonWorld.js) has errors:\\n  '+errors.join('\\n  ') );",
        "",
        "return {};",
        "",
        "});",
        ""
    ].join("\n");
    fs.writeFileSync(OUT, text);
    console.log(`world: wrote ${path.relative(process.cwd(), OUT)} (${(text.length / 1024).toFixed(1)} KB); $${spent.toFixed(2)} spent this run, at API prices`);
    console.log(`  cultures: ${cultures.map(c => `${c.name} (${c.people})`).join(", ")}. node tools/world.js --print shows it all.`);
})().catch(e => {
    console.error(e.message);
    if (spent) console.error(`($${spent.toFixed(2)} spent, at API prices)`);
    process.exit(1);
});
