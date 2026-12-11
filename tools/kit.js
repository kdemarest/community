#!/usr/bin/env node
// Writes a culture's kit (canon.js, Canon.kitShape; Generation.md, "Towns from kits") into the world
// (canonWorld.js, kits): what every town of that culture shares, so code can build a town of it before any
// model writes the town's story. Its first pieces: names, and what the sim's jobs and kinds of place are
// called among them. Written once per culture, when a town of it is first wanted.
//   node tools/kit.js <culture id> [<culture id>...] [--model opus] [--again] [--prompt]
// --again writes a kit the culture already has anew; --prompt prints what the writer is given, asking nothing.
// Each answer is kept in .cache/kit/ before it is checked, and asked once more with its errors if it fails.
// Through claude -p on the subscription (tools/claude.js); every call's cost is printed, at API prices.
const fs = require("fs");
const path = require("path");
const model = require("./model.js");
const { ask, jsonBlock } = require("./claude.js");
const { readWorld, writeWorld } = require("./worldFile.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const MODEL = value("--model") || "opus"; // written once a culture, so the best
const CACHE = path.join(model.ROOT, ".cache", "kit");
const ids = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--model");
if (!ids.length) throw new Error("kit: name the cultures: node tools/kit.js <culture id> [...]");

// The model through canon.js and canonCore.js only: the world is read as data (worldFile.js), so a world without its
// kits, which no longer passes canon.js's checks, can still be given them.
const { Canon } = model.load({}, { through: "canonCore.js" });
const { world, notes } = readWorld();
world.kits = world.kits || {};	// a world written before kits existed has none: this tool is what gives them
ids.forEach(id => { if (!world.cultures.some(c => c.id === id)) throw new Error(`kit: no culture "${id}" in the world (it has ${world.cultures.map(c => c.id).join(", ")})`); });

const coreCanon = fs.readFileSync(path.join(model.ROOT, "..", "vox", "guidance", "Core Canon.md"), "utf8");
const generation = fs.readFileSync(path.join(model.ROOT, "Generation.md"), "utf8");
const rules = generation.match(/<!-- tools\/world\.js gives the writer[^>]*-->\s*([\s\S]*?)<!-- end of the rules for the writer -->/);
if (!rules) throw new Error("kit: Generation.md has no rules for the writer between its two markers");
const system = [
    "You write one culture's kit for a game's world: what every town of that culture shares, so the game's code can build such a town. Names, and what the game's jobs and kinds of place are among them.",
    "The world is fixed by Core Canon.md, and this game's world by its canon; the culture is given whole. Never contradict any of it.",
    "", "--- Core Canon.md ---", coreCanon,
    "", "--- The rules for the writer (Generation.md) ---", rules[1].trim()
].join("\n");
const userFor = c => [
    `Write the kit of ${c.name} (id "${c.id}", ${c.people}).`,
    "", "The culture, whole:", JSON.stringify(c, null, 1),
    "", "This game's world, briefly: " + world.summary,
    "", "The sim's kinds of place (the keys of places): " + Canon.mapKeys.places().join(", ") + ".",
    "The sim's jobs (the keys of trades): " + Canon.mapKeys.trades().join(", ") + ". The sim keeps its own ids; say what each is among them, fitted to the world (a shepherd may keep chickens or cave beasts; a beeKeeper some other small creature, since there are no bees below; a bowyer may make crossbows).",
    `Names follow their tongue (${c.language.split(".")[0]}) and their naming (${c.names.slice(0, 2).join(" ")}); give each family name as [man's form, woman's form]. Never a real word of the language their tongue is modelled on, and never a name from a borrowed work.`,
    "", "Answer with one ```json block, an object with exactly these fields, and nothing else:", Canon.describe(Canon.kitShape, "  ")
].join("\n");

if (argv.includes("--prompt")) {
    console.log(`--- system (${system.length} characters) ---\n${system}\n\n--- ${ids[0]} ---\n${userFor(world.cultures.find(c => c.id === ids[0]))}`);
    process.exit(0);
}

(async () => {
    let spent = 0;
    for (const id of ids) {
        if (world.kits[id] && !argv.includes("--again")) { console.log(`kit: ${id} has its kit already (--again writes it anew)`); continue; }
        const c = world.cultures.find(x => x.id === id);
        let errors = [], data = null;
        for (let attempt = 1; attempt <= 2 && !data; attempt++) {
            const keep = path.join(CACHE, `${id}.try${attempt}.json`);
            let answer;
            if (!argv.includes("--again") && fs.existsSync(keep)) { answer = JSON.parse(fs.readFileSync(keep, "utf8")); console.log(`kit: ${id}, answer ${attempt} kept from before; checking it again`); }
            else {
                const a = await ask(MODEL, system, attempt === 1 ? userFor(c) : `${userFor(c)}\n\nYour last answer had these errors; answer again, whole, with them fixed:\n- ${errors.join("\n- ")}`, { role: "tool", reason: `kit: ${id}` });
                spent += a.cost;
                console.log(`kit: ${id}${attempt > 1 ? " (again)" : ""}: ${a.seconds.toFixed(0)} s, $${a.cost.toFixed(2)} at API prices`);
                try { answer = jsonBlock(a.text, `kit: ${id}`); } catch (e) { errors = [e.message]; continue; }
                fs.mkdirSync(CACHE, { recursive: true });
                fs.writeFileSync(keep, JSON.stringify(answer, null, 1));
            }
            errors = Canon.check(answer, Canon.kitShape, `kits.${id}`);
            if (!errors.length) data = answer;
        }
        if (!data) throw new Error(`kit: ${id} failed its checks twice; nothing written:\n  ${errors.join("\n  ")}`);
        world.kits[id] = data;
    }
    const errors = Canon.validateWorld(world);
    if (errors.length) throw new Error(`kit: the world fails its checks with the kits; nothing written:\n  ${errors.join("\n  ")}`);
    const kept = notes.filter(n => !n.startsWith("// Kits:"));
    const size = writeWorld(world, kept.concat([`// Kits: ${Object.keys(world.kits).join(", ")}, written by node tools/kit.js (latest ${new Date().toISOString().slice(0, 10)}).`]));
    console.log(`kit: wrote canonWorld.js (${(size / 1024).toFixed(1)} KB) with the kits of ${Object.keys(world.kits).join(", ")}; $${spent.toFixed(2)} spent, at API prices`);
})().catch(e => {
    console.error(e.message);
    process.exit(1);
});
