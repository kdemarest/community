#!/usr/bin/env node
// Writes a faction's culture whole (canon.js, Canon.factionCultureShape; Generation.md, rule 24) into the world
// (canonWorld.js, factions[].culture): what a mind of it uses in talk, and its names. Written once per faction, when a
// quest first needs one of them (Ken, 21 Dec 2026, hp3), from the faction's sketch, its secret and its traces, which it
// keeps: the world was written around them (tr4).
//   node tools/faction.js <faction id> [--model opus] [--again] [--prompt]
// --again writes a culture the faction already has anew; --prompt prints what the writer is given, asking nothing.
// Each answer is kept in .cache/faction/ before it is checked, and asked once more with its errors if it fails.
// Through claude -p on the subscription (tools/claude.js); every call's cost is printed, at API prices.
// Also a module: needFaction(Canon, id) writes it the first time it is wanted, into canonWorld.js and the caller's
// loaded world, and is a no-op once it is written (as tools/kit.js's needKit).
const fs = require("fs");
const path = require("path");
const model = require("./model.js");
const { ask, jsonBlock } = require("./claude.js");
const { readWorld, writeWorld } = require("./worldFile.js");

const CACHE = path.join(model.ROOT, ".cache", "faction");

// Writes one faction's culture into canonWorld.js. Returns { world, spent }: the world as written, and the dollars spent
// at API prices.
async function writeFaction({ id, again = false, model: MODEL = "opus", prompt = false, log = console.log } = {}) {
    const { Canon } = model.load({}, { through: "canonCore.js" });
    const { world, notes } = readWorld();
    if (!world.factions) throw new Error("faction: the world has no factions: node tools/world.js --factions writes them");
    const f = world.factions.find(x => x.id === id);
    if (!f) throw new Error(`faction: no faction "${id}" in the world (it has ${world.factions.map(x => x.id).join(", ")})`);
    if (f.culture && !again && !prompt) { log(`faction: ${id} has its culture already (--again writes it anew)`); return { world, spent: 0 }; }

    const generation = fs.readFileSync(path.join(model.ROOT, "Generation.md"), "utf8");
    const rules = generation.match(/<!-- tools\/world\.js gives the writer[^>]*-->\s*([\s\S]*?)<!-- end of the rules for the writer -->/);
    if (!rules) throw new Error("faction: Generation.md has no rules for the writer between its two markers");
    const system = [
        "You write one faction's culture for a game's world: how its people think, speak, rule and believe, for AI-played characters of it to speak from, and their names.",
        "The world is fixed by Core Canon.md, and this game's world by its canon; the faction's sketch, its secret and its traces are part of it, and the world was written around them. Never contradict any of it.",
        "", "--- Core Canon.md ---", fs.readFileSync(path.join(model.ROOT, "..", "vox", "guidance", "Core Canon.md"), "utf8"),
        "", "--- The rules for the writer (Generation.md) ---", rules[1].trim()
    ].join("\n");
    const others = [
        ...world.cultures.map(c => `${c.name} (a culture, ${c.people}, id ${c.id}): ${c.home}`),
        ...world.factions.filter(x => x !== f).map(x => `${x.name} (a faction, ${x.people}, id ${x.id}): known: ${x.known} Secret: ${x.secret}`)
    ].join("\n");
    const brief = Object.assign({}, world, { kits: undefined, mixes: undefined, cultures: undefined, factions: undefined, outlands: undefined });
    const user = [
        `Write the culture of ${f.name} (id "${f.id}", ${f.people}) whole.`,
        "", "The faction, as the world has it (keep all of it: its culture's refs name every one of its traces):", JSON.stringify(Object.assign({}, f, { culture: undefined }), null, 1),
        "", "The world's other cultures and factions (regard the two or three they feel most strongly about, by name):", others,
        "", "The world:", JSON.stringify(brief, null, 1),
        "", `Every entry has refs, the ids of what it touches. Name only ids that exist: the world's own, and these fixed ones, every game's:\n${Canon.fixedIdsText()}`,
        "", "Answer with one ```json block, an object with exactly these fields, and nothing else:", Canon.describe(Canon.factionCultureShape, "  ")
    ].join("\n");
    if (prompt) {
        log(`--- system (${system.length} characters) ---\n${system}\n\n--- ${id} ---\n${user}`);
        return { world, spent: 0 };
    }

    const names = [...world.cultures.map(c => c.name), ...world.factions.map(x => x.name)].filter(n => n !== f.name);
    const check = answer => {
        const errors = Canon.check(answer, Canon.factionCultureShape, `factions.${id}.culture`);
        if (errors.length) return errors;
        return Canon.checkFactionCulture(Object.assign({}, f, { culture: answer }), names, `factions.${id}.culture`, world)
            .concat(Canon.checkRefs(Object.assign({}, world, { factions: world.factions.map(x => x === f ? Object.assign({}, f, { culture: answer }) : x) })));
    };
    let spent = 0, errors = [], data = null;
    for (let attempt = 1; attempt <= 2 && !data; attempt++) {
        const keep = path.join(CACHE, `${id}.try${attempt}.json`);
        let answer;
        if (!again && fs.existsSync(keep)) { answer = JSON.parse(fs.readFileSync(keep, "utf8")); log(`faction: ${id}, answer ${attempt} kept from before; checking it again`); }
        else {
            const a = await ask(MODEL, system, attempt === 1 ? user : `${user}\n\nYour last answer had these errors; answer again, whole, with them fixed:\n- ${errors.join("\n- ")}`, { role: "tool", reason: `faction: ${id}` });
            spent += a.cost;
            log(`faction: ${id}${attempt > 1 ? " (again)" : ""}: ${a.seconds.toFixed(0)} s, $${a.cost.toFixed(2)} at API prices`);
            try { answer = jsonBlock(a.text, `faction: ${id}`); } catch (e) { errors = [e.message]; continue; }
            fs.mkdirSync(CACHE, { recursive: true });
            fs.writeFileSync(keep, JSON.stringify(answer, null, 1));
        }
        errors = check(answer);
        if (!errors.length) data = answer;
    }
    if (!data) throw new Error(`faction: ${id} failed its checks twice; nothing written:\n  ${errors.join("\n  ")}`);
    f.culture = data;
    const all = Canon.validateWorld(world);
    if (all.length) throw new Error(`faction: the world fails its checks with ${id}'s culture; nothing written:\n  ${all.join("\n  ")}`);
    const kept = notes.filter(n => !n.startsWith("// Factions' cultures:"));
    const size = writeWorld(world, kept.concat([`// Factions' cultures: ${world.factions.filter(x => x.culture).map(x => x.id).join(", ")}, written by node tools/faction.js (latest ${new Date().toISOString().slice(0, 10)}).`]));
    log(`faction: wrote canonWorld.js (${(size / 1024).toFixed(1)} KB) with the culture of ${f.name}; $${spent.toFixed(2)} spent, at API prices`);
    return { world, spent };
}

// The lazy chain's link for factions: a faction's culture in the caller's loaded world (Canon, a loaded model's), written
// first if it has none. One writing per faction at a time. Resolves to the dollars spent.
const writing = new Map();
function needFaction(Canon, id, log = console.log) {
    const f = Canon.faction(id);
    if (!f) throw new Error(`needFaction: no faction "${id}" in the world`);
    if (f.culture) return Promise.resolve(0);
    if (!writing.has(id)) writing.set(id, writeFaction({ id, log }).then(({ world, spent }) => {
        f.culture = world.factions.find(x => x.id === id).culture;
        return spent;
    }).finally(() => writing.delete(id)));
    return writing.get(id);
}

module.exports = { writeFaction, needFaction };

if (require.main === module) {
    const argv = process.argv.slice(2);
    const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
    const ids = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--model");
    if (ids.length !== 1) throw new Error("faction: name one faction: node tools/faction.js <faction id> [--prompt] [--again] [--model opus]");
    // the model: opus, since a faction's culture is written once
    writeFaction({ id: ids[0], again: argv.includes("--again"), prompt: argv.includes("--prompt"), model: value("--model") || "opus" }).catch(e => {
        console.error(e.message);
        process.exit(1);
    });
}
