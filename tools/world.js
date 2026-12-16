#!/usr/bin/env node
// Writes the world of this game (Generation.md; canon.js, Canon.worldShape) with the author model, into
// canonWorld.js: Delkus as this game has it, inside vox's Core Canon, the fixed layer true in every game (../vox/guidance/Core Canon.md).
//   node tools/world.js [--model opus] [--brief "<more>"] [--again]   writes canonWorld.js
//   node tools/world.js --print                                       prints the world as it is
//   node tools/world.js --prompt                                      prints what the writer is given, asking nothing
//   node tools/world.js --outlands [--again]                          writes only the last layer, the Outlands and each
//                                                                     culture's Mix, into the world as it stands
// In layers (Ken, 11 Dec 2026), each reading all that came before and free to rewrite any of it to fit a
// better idea: the bones (civilizations, history), where (places, deep powers), the stakes (arcs,
// conflicts), the peoples (each culture sketched, the shared human Ways), what a player collects (guilds,
// gifts, relics); then each culture whole, four at a time; then an editor's pass over the whole; then the Outlands and
// each culture's Mix, a layer of their own after the rest (Ken, 16 Dec 2026), which a world written before them is given
// alone (--outlands). Nobody checks between layers: that is the point. Each step's answer is checked by machine, asked once more with
// the errors if it fails, and kept in .cache/world/, so a failure costs only that step; a step asked anew
// makes every later step be asked anew; --again writes everything anew. Every answer is kept as it came
// before it is checked, so a run after a fix re-checks those first. Through claude -p on the subscription
// (tools/claude.js); every call's cost is printed, at API prices.
const fs = require("fs");
const path = require("path");
const model = require("./model.js");
const { ask, pool, jsonBlock } = require("./claude.js");
const { readWorld, writeWorld } = require("./worldFile.js");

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

const { Canon } = model.load({}, { through: "canonCore.js" });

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

const describe = shape => Canon.describe(shape, "  ");

// The same for every call, so it is cached after the first.
const system = [
    "You write the world of one game: the generated layer of a fantasy world whose bedrock is fixed by Core Canon.md, below. AI-played townsfolk will speak from what you write, and quests will be written against it, so it must be concrete and usable in conversation: names, beliefs, prices, sayings, things a person would mention.",
    "Core Canon.md holds in everything you write: never contradict it, and don't restate it; build on it. The rules after it say what to generate and how.",
    "", "--- Core Canon.md ---", coreCanon,
    "", "--- The rules for the writer (Generation.md) ---", rules[1].trim(),
    "", "--- The Flogue material (Sources.md): earlier documents' ideas, to draw on as examples, never as the only answer; where they disagree with Core Canon.md, Core Canon.md wins ---", sources
].join("\n");

// The three guilds' roots, drawn at random once and kept, so a rerun asks for the same (Canon.drawGuilds).
const GUILDS_FILE = path.join(CACHE, "guilds.json");
const guildsFrom = !argv.includes("--again") && fs.existsSync(GUILDS_FILE) ? JSON.parse(fs.readFileSync(GUILDS_FILE, "utf8")) : Canon.drawGuilds(Math.random);
const rootText = g => Canon.legacies[g] ? `${g} (a Legacy, a way of adventuring: ${Canon.legacies[g]})` : `${g} (a profession)`;

// The world's fields with the cultures only sketched; each culture is written whole after the layers.
const sketchShape = Object.assign({}, Canon.worldShape, { cultures: ["objects", Canon.cultureSketchShape, 5, 8] });

// The layers, in order: each writes its fields, reading everything before it.
const LAYERS = [
    { id: "bones", fields: ["summary", "ceiling", "civilizations", "history"],
        what: "the bones of this game's world: what it is like now, its tech ceiling, its civilizations ranked, and its history through the fixed ages",
        given: `The fixed ages, for history: ${Canon.ages.join("; ")}.` },
    { id: "where", fields: ["places", "powers"],
        what: "where things are: the world's places across the layers, and the deep powers that prey on the free" },
    { id: "stakes", fields: ["arcs", "conflicts"],
        what: "what is at stake: the world arcs, and the political conflicts" },
    { id: "peoples", fields: ["cultures", "humanWays"],
        what: "the peoples: each living culture, only sketched (each will be written whole later, from your sketch), and the Ways every human culture shares",
        given: `The peoples a culture may belong to: ${Canon.peoples.join(", ")}.` },
    { id: "collect", fields: ["guilds", "gifts", "relics", "transformations"],
        what: "what a player collects: three guilds, the extraordinary powers, the great objects, the transformations",
        given: `The three guilds grow from these, one each (guilds[].from is the word before the parenthesis): ${guildsFrom.map(rootText).join("; ")}.` }
];
// Every entry names, in refs, the ids of what it touches (Canon.refsDoc): the fixed ones every game has, and the
// world's own written so far. Code reads what goes with what from them (axes.js, questSeed.js).
const REFS = `Every entry has an id and refs: the ids of what it touches. Name only ids that exist: the fixed ones below, and the world's own as written so far (an id of a later layer is named once it exists; the editor's pass at the end adds any that are missing). The fixed ids, every game's:\n${Canon.fixedIdsText()}`;
const pick = (shape, keys) => Object.fromEntries(keys.map(k => [k, shape[k]]));

const LIBERTY = [
    "You may change anything the earlier layers wrote, to fit a better idea of yours: give that field again in your answer, whole, and it replaces theirs.",
    "Keep a reasonable consistency, but a storyteller's, not a programmer's. Be strict only where the game is mechanical: a creature, an item, a place the game must build has to be one that exists. In the fiction, and above all between people, contradiction is life: legends disagree, peoples misremember each other, a faith's teaching and its practice differ, two tellings of one war both go round. Leave those be."
].join(" ");

// The machine's checks on the world so far: each field present of its shape, and the bounds a machine can
// check (the ages, the civilizations' axioms, the peoples, the guilds' roots).
function checkSoFar(world) {
    const errors = Canon.check(world, pick(sketchShape, Object.keys(world)), "world");
    if (errors.length) return errors;
    if (world.history) world.history.forEach((h, i) => { if (!Canon.ages.some(a => h.toLowerCase().startsWith(a.toLowerCase() + ":"))) errors.push(`history[${i}] begins with one of the fixed ages and a colon`); });
    if (world.civilizations) errors.push(...Canon.checkCivilizations(world.civilizations));
    errors.push(...Canon.checkRefs(world, null, true));
    if (world.cultures) world.cultures.forEach((c, i) => { if (!Canon.peoples.includes(c.people)) errors.push(`cultures[${i}].people is one of ${Canon.peoples.join(", ")}, not "${c.people}"`); });
    if (world.guilds) {
        const from = world.guilds.map(g => g.from).sort().join(", ");
        if (from !== guildsFrom.slice().sort().join(", ")) errors.push(`guilds[].from are ${guildsFrom.join(", ")}, one each, not ${from}`);
    }
    return errors;
}

const layerUser = (layer, world) => {
    const earlier = Object.keys(world);
    return [
        `Write ${layer.what}.`,
        earlier.length ? `\nThe world so far, as the earlier layers wrote it:\n${JSON.stringify(world, null, 1)}\n\n${LIBERTY}` : "",
        layer.given || "", REFS, MORE,
        "", "Answer with one ```json block, an object with these fields, and nothing else:", describe(pick(sketchShape, layer.fields)),
        earlier.length ? `It may also hold any of the earlier fields (${earlier.join(", ")}), whole, to replace them.` : ""
    ].filter(x => x !== "").join("\n");
};

// --prompt: print what the writer is given, and ask nothing.
if (argv.includes("--prompt")) {
    console.log(`--- system (${system.length} characters) ---\n${system}`);
    const so = {};	// the earlier layers' fields, as placeholders
    LAYERS.forEach(l => { console.log(`\n--- layer "${l.id}" ---\n${layerUser(l, so)}`); l.fields.forEach(k => { so[k] = `<${k}, as written>`; }); });
    console.log(`\n--- each culture whole: these fields ---\n${describe(Canon.cultureShape)}`);
    process.exit(0);
}

let spent = 0;
const file = name => path.join(CACHE, name);
const keep = (name, data) => { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(file(name), JSON.stringify(data, null, 1)); };
// A step's kept answer: none after --again, or once an earlier step was asked anew this run (stale).
let stale = argv.includes("--again");
const asked = new Set();	// the steps whose model was asked this run
const kept = name => !stale && fs.existsSync(file(name)) ? JSON.parse(fs.readFileSync(file(name), "utf8")) : null;

// Asks, checks, and asks once more with the errors if the answer fails. Every answer is kept as it
// came (.cache/world/<name>.try<n>.json) before it is checked, so a fault in a check costs no call: the
// next run checks the kept answers first. Asking makes every later step stale.
async function write(what, name, user, check, useKept) {
    let errors = [];
    for (let attempt = 1; attempt <= 2; attempt++) {
        const tryName = name.replace(/\.json$/, `.try${attempt}.json`);
        let data = useKept && fs.existsSync(file(tryName)) ? JSON.parse(fs.readFileSync(file(tryName), "utf8")) : null;
        if (data) console.log(`world: ${what}, answer ${attempt} kept from before; checking it again`);
        else {
            const ask2 = attempt === 1 ? user : `${user}\n\nYour last answer had these errors; answer again, whole, with them fixed:\n- ${errors.join("\n- ")}`;
            asked.add(name);
            const answer = await ask(MODEL, system, ask2, { role: "tool", reason: `world: ${what}` });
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
// A step: its kept answer, or asked; once one is asked, every later step is too (its kept answer would
// rest on what was there before).
async function step(what, name, ask2) {
    const had = kept(name);
    if (had) { console.log(`world: ${what}, kept from before`); return had; }
    const data = await ask2(!stale);
    keep(name, data);
    if (asked.has(name)) stale = true;
    return data;
}

// The last layer (Ken, 16 Dec 2026: "an opus layer after the other layers"): the Outlands, four far lands no traveller
// of this game will reach, whose people turn up in the world's towns and may tell anything of home, since no one can
// check; and each culture's Mix, how many newcomers its settlements hold and from where (Canon.outlandShape, mixShape).
const LATER = ["outlands", "mixes"];	// the world's fields this layer writes: the checks before it leave them out
const outlandsBrief = world => ({
    summary: world.summary,
    places: world.places.map(p => `${p.name}: ${p.summary}`),
    cultures: world.cultures.map(c => ({ id: c.id, name: c.name, people: c.people, home: c.home, government: c.government, norms: c.norms, opinions: c.opinions, regard: c.regard }))
});
const outlandsUser = world => [
    "Write the last layer of this game's world: the Outlands, and each culture's Mix.",
    "The Outlands are four lands so far from the world's places that no traveller of this game will ever go there; the world knows them only from the few of their people who turn up in its towns. Each is one sentence of the place and one of its people, strange, unlike each other and unlike the world's own places: islands amidst lava; a ruined topland city whose thermal power still works; a deep land of dusty passages. Core Canon.md holds there too: the sun is as dead there as here.",
    "A Mix says how many of a culture's settlements are newcomers of another culture living among them, and from where. few: a closed or proud people, among whom a newcomer is rare (as in Japan or Korea); some: a few households of others; many: a crossroads, up to half of them newcomers (as in New York). from: the one to three cultures or Outlands whose people most often settle among them, those who would want to and whom they would let in. Let the cultures' natures, homes and regard decide it.",
    "", "The world:", JSON.stringify(outlandsBrief(world), null, 1), MORE,
    "", "Answer with one ```json block, an object with these fields, and nothing else:",
    describe(pick(Canon.worldShape, LATER))
].filter(x => x !== "").join("\n");
const outlandsStep = world => step("the outlands", "outlands.json", useKept => write("the outlands", "outlands.json", outlandsUser(world), data => {
    const errors = Canon.check(data, pick(Canon.worldShape, LATER), "world");
    return errors.length ? errors : Canon.checkOutlands(Object.assign({}, world, data));
}, useKept));

// --outlands: the last layer alone, into the world as it stands (one written before it).
async function outlandsOnly() {
    const { world, notes } = readWorld();
    const answer = await outlandsStep(world);
    const whole = Object.assign({}, world, answer);
    const errors = Canon.validateWorld(whole);
    if (errors.length) throw new Error(`world: the world with its Outlands fails its checks; nothing written (the answer is kept in ${CACHE}):\n  ${errors.join("\n  ")}`);
    const size = writeWorld(whole, notes.concat([`// Its Outlands and Mixes written by ${MODEL} through node tools/world.js --outlands on ${new Date().toISOString().slice(0, 10)}.`]));
    console.log(`world: wrote the Outlands (${answer.outlands.map(o => o.name).join(", ")}) and the Mixes into ${path.relative(process.cwd(), OUT)} (${(size / 1024).toFixed(1)} KB); $${spent.toFixed(2)} spent, at API prices`);
}

async function whole() {
    keep("guilds.json", guildsFrom);

    // 1. The layers.
    let world = {};
    for (const layer of LAYERS) {
        const answer = await step(`the ${layer.id}`, `layer-${layer.id}.json`, useKept => write(`the ${layer.id}`, `layer-${layer.id}.json`, layerUser(layer, world), data => {
            const errors = [];
            layer.fields.forEach(k => { if (!(k in data)) errors.push(`${k}: missing (this layer writes it)`); });
            Object.keys(data).forEach(k => { if (!layer.fields.includes(k) && !(k in world)) errors.push(`${k}: not a field this layer or an earlier one writes`); });
            return errors.concat(checkSoFar(Object.assign({}, world, data)));
        }, useKept));
        const changed = Object.keys(answer).filter(k => k in world);
        if (changed.length) console.log(`  the ${layer.id} rewrote ${changed.join(", ")}`);
        world = Object.assign({}, world, answer);
    }

    // 2. Each culture whole, from its sketch, four at a time. The cultures are written side by side, so
    // each may reshape only itself.
    const sketch = world;
    const others = sketch.cultures.map(c => `${c.name} (${c.people}, id ${c.id}): ${c.sketch}`).join("\n");
    const worldText = JSON.stringify(Object.assign({}, sketch, { cultures: undefined }), null, 1);
    const cultureStale = stale;
    const tried = await pool(sketch.cultures.map(c => async () => { try { return await whole(c); } catch (e) { return { failed: e.message }; } }), 4);
    const failures = tried.filter(t => t.failed).map(t => t.failed);
    if (failures.length) throw new Error(`world: ${failures.length} of ${tried.length} cultures failed; nothing written (every answer is kept in ${CACHE}):\n${failures.join("\n")}`);
    async function whole(c) {
        const name = `culture-${c.id}.json`;
        const had = cultureStale ? null : kept(name);
        if (had) { console.log(`world: ${c.name}, kept from before`); return had; }
        const result = await write(c.name, name, [
            `Write one culture of this game's world whole: ${c.name} (id "${c.id}", ${c.people}).`,
            `Your sketch of it: ${c.sketch} They live: ${c.home}`,
            "", "The world:", worldText,
            "", "All the world's cultures, as sketched (regard the two or three of the others they feel most strongly about, by name):", others,
            "", REFS, MORE,
            "Answer with one ```json block, an object with exactly these fields, and nothing else:", describe(Canon.cultureShape)
        ].join("\n"), data => {
            const errors = Canon.check(data, Canon.cultureShape, c.id);
            if (errors.length) return errors;
            if (data.id !== c.id) errors.push(`id is "${c.id}", as sketched`);
            if (data.name !== c.name) errors.push(`name is "${c.name}", as sketched (the others regard them by it)`);
            return errors.concat(Canon.checkCulture(data, sketch.cultures.filter(o => o.id !== c.id).map(o => o.name), c.id),
                Canon.checkRefs(Object.assign({}, sketch, { cultures: sketch.cultures.map(o => o.id === c.id ? data : o) }), null, true));
        }, !cultureStale);
        keep(name, result);
        if (asked.has(name)) stale = true;
        return result;
    }
    world = Object.assign({}, world, { cultures: tried, kits: {} });	// kits: tools/kit.js's (below)
    const before = Canon.validateWorld(world, LATER);
    if (before.length) throw new Error(`world: the world fails its checks before the editor's pass; nothing written (the steps are kept in ${CACHE}):\n  ${before.join("\n  ")}`);

    // 3. The editor's pass (Ken, 11 Dec 2026: a critique, at the end): the whole world read once, and
    // rewritten where it helps.
    const edit = await step("the editor's pass", "edit.json", useKept => write("the editor's pass", "edit.json", [
        "Here is this game's world, written in layers by writers who each built on the last. Read it whole, as its editor.",
        "", JSON.stringify(world, null, 1), "",
        "Mend the refs too: each entry's refs should name every id it touches, and only ids that exist. " + REFS,
        "Mend what breaks the rules for the writer or Core Canon.md: above all, too many asks (a custom with a word of their tongue for a name, a named rite or office that a stranger must learn but isn't one of the Ways, more Ways or superstitions than the rules allow), anything owed to a borrowed work, a Way whose name a stranger wouldn't understand.",
        "Then make it better as fiction: where a layer forgot what an earlier one made, where something is flat, where the world would surprise and move a player more. Don't tidy away the contradictions people and legends hold: those are life. Change only what is worth changing.",
        "", "Answer with one ```json block: { \"notes\": [what you changed and why, a line each], \"world\": { any of the world's fields but cultures, each whole, to replace it }, \"cultures\": { a culture's id: { any of its fields, each whole, to replace it } } }. Leave out what you don't change."
    ].join("\n"), data => {
        if (!Array.isArray(data.notes)) return ["notes: a list of what you changed and why"];
        const errors = [];
        Object.keys(data.world || {}).forEach(k => { if (!Canon.worldShape[k] || ["cultures", "kits", ...LATER].includes(k)) errors.push(`world.${k}: not a field you may replace here`); });
        Object.keys(data.cultures || {}).forEach(id => { if (!world.cultures.some(c => c.id === id)) errors.push(`cultures.${id}: no such culture`); });
        if (errors.length) return errors;
        return Canon.validateWorld(edited(world, data), LATER);
    }, useKept));
    function edited(w, e) {
        return Object.assign({}, w, e.world || {}, {
            cultures: w.cultures.map(c => Object.assign({}, c, (e.cultures || {})[c.id] || {}, { id: c.id, name: c.name }))
        });
    }
    console.log(`world: the editor changed:\n  ${edit.notes.join("\n  ") || "nothing"}`);
    world = edited(world, edit);

    // 4. The last layer: the Outlands, and each culture's Mix.
    world = Object.assign({}, world, await outlandsStep(world));

    // 5. The whole world, checked, and written. Its kits are tools/kit.js's, written a culture at a time
    // when a town of it is first built, so a world written anew has none.
    const errors = Canon.validateWorld(world);
    if (errors.length) throw new Error(`world: the world fails its checks; nothing written (the steps are kept in ${CACHE}):\n  ${errors.join("\n  ")}`);
    const size = writeWorld(world, [
        `// The world of this game, written by ${MODEL} through node tools/world.js on ${new Date().toISOString().slice(0, 10)}${MORE ? ", with the brief: " + JSON.stringify(MORE) : ""}.`,
        "// Inside vox's Core Canon.md (fixed); Generation.md says how. canon.js says what each field is, and checks it here."
    ]);
    console.log(`world: wrote ${path.relative(process.cwd(), OUT)} (${(size / 1024).toFixed(1)} KB); $${spent.toFixed(2)} spent this run, at API prices`);
    console.log(`  cultures: ${world.cultures.map(c => `${c.name} (${c.people})`).join(", ")}. It has no kits yet: node tools/kit.js <culture> writes one before a town of it. node tools/world.js --print shows it all.`);
}

(argv.includes("--outlands") ? outlandsOnly() : whole()).catch(e => {
    console.error(e.message);
    if (spent) console.error(`($${spent.toFixed(2)} spent, at API prices)`);
    process.exit(1);
});
