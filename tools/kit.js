#!/usr/bin/env node
// Writes a culture's kit (canon.js, Canon.kitShape; Generation.md, "Towns from kits") into the world
// (canonWorld.js, kits): what every settlement of that culture shares, a town or a camp (SettlementKindHash), so
// code can build one before any model writes its story. Its first pieces: names, and what the sim's jobs and kinds
// of place are called among them. Written once per culture, when a settlement of it is first wanted.
//   node tools/kit.js <culture id> [<culture id>...] [--model opus] [--again] [--prompt]
// --again writes a kit the culture already has anew; --prompt prints what the writer is given, asking nothing.
//   node tools/kit.js --fill [--model sonnet]   when the sim has gained jobs or kinds of place (dataAspect.js), asks
//                                               each kit for only those it lacks, and keeps the rest as written
// Each answer is kept in .cache/kit/ before it is checked, and asked once more with its errors if it fails.
// Through claude -p on the subscription (tools/claude.js); every call's cost is printed, at API prices.
// Also a module (Quests.md, the Areas plan, step 3): needKit(Canon, id) writes a culture's kit the first time a
// settlement of it is wanted, into canonWorld.js and the caller's loaded world, and is a no-op once it has one.
const fs = require("fs");
const path = require("path");
const model = require("./model.js");
const { ask, jsonBlock } = require("./claude.js");
const { readWorld, writeWorld } = require("./worldFile.js");

const CACHE = path.join(model.ROOT, ".cache", "kit");

// Writes kits into canonWorld.js. ids: the cultures to write; again: write anew those that have one; fill: ask every
// kit for the jobs and places it lacks; model: the writer; prompt: print what the writer is given, asking nothing.
// Returns { world, spent }: the world as written, and the dollars spent at API prices.
async function writeKits({ ids = [], again = false, fill = false, model: MODEL = "opus", prompt = false, log = console.log } = {}) {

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
        "You write one culture's kit for a game's world: what every settlement of that culture shares, whether a town or a camp, so the game's code can build one. Names, and what the game's jobs and kinds of place are among them.",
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

    if (prompt) {
        log(`--- system (${system.length} characters) ---\n${system}\n\n--- ${ids[0]} ---\n${userFor(world.cultures.find(c => c.id === ids[0]))}`);
        return { world, spent: 0 };
    }

    // What a kit lacks of the sim's keys: { trades: [...], places: [...] }.
    const lacks = kit => Object.fromEntries(["trades", "places"].map(k => [k, Canon.mapKeys[k]().filter(x => typeof kit[k][x] !== "string" || !kit[k][x].trim())]));
    const fillFor = (c, want) => [
        `The kit of ${c.name} (id "${c.id}", ${c.people}) was written before the sim gained some jobs and kinds of place. Say what each is among them, a few words, fitted to the world, as the kit says the others.`,
        "", "The culture, whole:", JSON.stringify(Object.assign({}, c, { names: undefined }), null, 1),
        "", "The kit's trades and places as written, for their voice:", JSON.stringify({ trades: world.kits[c.id].trades, places: world.kits[c.id].places }, null, 1),
        "", "This game's world, briefly: " + world.summary,
        "", "Answer with one ```json block: { \"trades\": { <each of these jobs>: \"...\" }, \"places\": { <each of these kinds of place>: \"...\" } }, and nothing else.",
        `The jobs: ${want.trades.join(", ") || "(none)"}. The kinds of place: ${want.places.join(", ") || "(none)"}.`
    ].join("\n");

    let spent = 0;
    if (fill) {
        for (const id of Object.keys(world.kits)) {
            const want = lacks(world.kits[id]);
            if (!want.trades.length && !want.places.length) { log(`kit: ${id} lacks nothing`); continue; }
            const c = world.cultures.find(x => x.id === id);
            const a = await ask(MODEL, system, fillFor(c, want), { role: "tool", reason: `kit fill: ${id}` });
            spent += a.cost;
            log(`kit: ${id}, filling ${[...want.trades, ...want.places].join(", ")}: ${a.seconds.toFixed(0)} s, $${a.cost.toFixed(3)} at API prices`);
            const got = jsonBlock(a.text, `kit fill: ${id}`);
            const missed = [...want.trades.filter(k => !(got.trades && typeof got.trades[k] === "string" && got.trades[k].trim())), ...want.places.filter(k => !(got.places && typeof got.places[k] === "string" && got.places[k].trim()))];
            if (missed.length) throw new Error(`kit: ${id}'s fill lacks ${missed.join(", ")}; nothing written. The answer:\n${a.text}`);
            want.trades.forEach(k => { world.kits[id].trades[k] = got.trades[k]; log(`  ${k}: ${got.trades[k]}`); });
            want.places.forEach(k => { world.kits[id].places[k] = got.places[k]; log(`  ${k}: ${got.places[k]}`); });
        }
    }
    for (const id of ids) {
        if (world.kits[id] && !again) { log(`kit: ${id} has its kit already (--again writes it anew)`); continue; }
        const c = world.cultures.find(x => x.id === id);
        let errors = [], data = null;
        for (let attempt = 1; attempt <= 2 && !data; attempt++) {
            const keep = path.join(CACHE, `${id}.try${attempt}.json`);
            let answer;
            if (!again && fs.existsSync(keep)) { answer = JSON.parse(fs.readFileSync(keep, "utf8")); log(`kit: ${id}, answer ${attempt} kept from before; checking it again`); }
            else {
                const a = await ask(MODEL, system, attempt === 1 ? userFor(c) : `${userFor(c)}\n\nYour last answer had these errors; answer again, whole, with them fixed:\n- ${errors.join("\n- ")}`, { role: "tool", reason: `kit: ${id}` });
                spent += a.cost;
                log(`kit: ${id}${attempt > 1 ? " (again)" : ""}: ${a.seconds.toFixed(0)} s, $${a.cost.toFixed(2)} at API prices`);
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
    log(`kit: wrote canonWorld.js (${(size / 1024).toFixed(1)} KB) with the kits of ${Object.keys(world.kits).join(", ")}; $${spent.toFixed(2)} spent, at API prices`);
    return { world, spent };
}

// The lazy chain's first link (Ken, 13 Dec 2026: "if kit y doesn't exist, then clearly kit y must be made first"):
// a culture's kit in the caller's loaded world (Canon, a loaded model's), written first if it has none. One writing
// per culture at a time: callers who want it meanwhile wait on the same one. Resolves to the dollars spent.
const writing = new Map();
function needKit(Canon, id, log = console.log) {
    if (Canon.World.kits[id]) return Promise.resolve(0);
    if (!writing.has(id)) writing.set(id, writeKits({ ids: [id], log }).then(({ world, spent }) => {
        Canon.World.kits[id] = world.kits[id];
        return spent;
    }).finally(() => writing.delete(id)));
    return writing.get(id);
}

module.exports = { writeKits, needKit };

if (require.main === module) {
    const argv = process.argv.slice(2);
    const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
    const ids = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--model");
    const fill = argv.includes("--fill");
    if (!ids.length && !fill) throw new Error("kit: name the cultures: node tools/kit.js <culture id> [...], or --fill");
    // the model: opus, since a kit is written once a culture; sonnet is enough for --fill
    writeKits({ ids, fill, again: argv.includes("--again"), prompt: argv.includes("--prompt"), model: value("--model") || "opus" }).catch(e => {
        console.error(e.message);
        process.exit(1);
    });
}
