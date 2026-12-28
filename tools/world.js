#!/usr/bin/env node
// Writes the world of this game (Generation.md; canon.js, Canon.worldShape) with the author model, into
// data/canonWorld.js: Delkus as this game has it, inside vox's Core Canon, the fixed layer true in every game (../vox/guidance/Core Canon.md).
//   node tools/world.js [--model opus] [--brief "<more>"] [--again]   writes it
//   node tools/world.js --print                                       prints the world as it is
//   node tools/world.js --prompt                                      prints what the writer is given, asking nothing
//   node tools/world.js --outlands [--again]                          writes only the last layer, the Outlands and each
//                                                                     culture's Mix, into the world as it stands
//   node tools/world.js --factions [--again]                          writes only the factions of the peoples with no
//                                                                     culture, and their traces, into the world as it stands
// In layers (Ken, 11 Dec 2026), each reading all that came before and free to rewrite any of it to fit a
// better idea: the bones (civilizations, history), where (places, deep powers, the factions of the peoples with no culture
// and their traces: Generation.md, rule 24), the stakes (arcs,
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
const { pool } = require("./claude.js");
const { given, written, today } = require("./writer.js");
const { readWorld, writeWorld } = require("./worldFile.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const MODEL = value("--model") || "opus"; // written once, so the best
const MORE = value("--brief") || "";       // optional: Ken's wishes for this world
const OUT = path.join(model.ROOT, "data", "canonWorld.js");
const CACHE = path.join(model.ROOT, ".cache", "world");

if (argv.includes("--print")) {
    const { Canon } = model.load();
    if (!Canon.World) throw new Error("world: there is no world yet: node tools/world.js writes it");
    console.log(Canon.asText(Canon.World));
    return;
}

const { Canon, Legacies } = model.load({}, { through: "data/canonCore.js" });

// What the writer is given: Core Canon.md, Generation.md's rules, the Flogue material as examples.
const { coreCanon, rules, sources } = given();

const describe = shape => Canon.describe(shape, "  ");

// The same for every call, so it is cached after the first.
const system = [
    "You write the world of one game: the generated layer of a fantasy world whose bedrock is fixed by Core Canon.md, below. AI-played townsfolk will speak from what you write, and quests will be written against it, so it must be concrete and usable in conversation: names, beliefs, prices, sayings, things a person would mention.",
    "Core Canon.md holds in everything you write: never contradict it, and don't restate it; build on it. The rules after it say what to generate and how.",
    "", "--- Core Canon.md ---", coreCanon,
    "", "--- The rules for the writer (Generation.md) ---", rules,
    "", "--- The Flogue material (Sources.md): earlier documents' ideas, to draw on as examples, never as the only answer; where they disagree with Core Canon.md, Core Canon.md wins ---", sources
].join("\n");

// The three guilds' roots, drawn at random once and kept, so a rerun asks for the same (Canon.drawGuilds).
const GUILDS_FILE = path.join(CACHE, "guilds.json");
const guildsFrom = !argv.includes("--again") && fs.existsSync(GUILDS_FILE) ? JSON.parse(fs.readFileSync(GUILDS_FILE, "utf8")) : Canon.drawGuilds(Math.random);
const rootText = g => Legacies[g] ? `${g} (a Legacy, a way of adventuring: ${Legacies[g].text})` : `${g} (a profession)`;

// The world's fields with the cultures only sketched; each culture is written whole after the layers.
// The factions are only sketched too: each faction's culture is written whole when first needed (tools/faction.js).
const sketchShape = Object.assign({}, Canon.worldShape, { cultures: ["objects", Canon.cultureSketchShape, 5, 8], factions: ["objects", Canon.factionSketchShape, 2, 15, Canon.worldShape.factions[4]] });

// The layers, in order: each writes its fields, reading everything before it.
const LAYERS = [
    { id: "bones", fields: ["summary", "ceiling", "civilizations", "history"],
        what: "the bones of this game's world: what it is like now, its tech ceiling, its civilizations ranked, and its history through the fixed ages",
        given: `The fixed ages, for history: ${Canon.ages.join("; ")}.` },
    { id: "where", fields: ["places", "powers", "factions"],
        what: "where things are: the world's places across the layers, the deep powers that prey on the free, and the factions of the peoples who will have no culture in the world's towns (rule 24), with their secrets and the traces they leave through the world, so that everything written after can grow around them",
        given: `The factions: one to three each of the ${Canon.hostilePeoples.join(" and the ")}, always; and of any of the peoples (${Canon.peoples.join(", ")}) you mean to leave without a culture in the towns, which the peoples layer will then not give one. A deep power may be a faction's hands: name the faction in its refs.` },
    { id: "stakes", fields: ["arcs", "conflicts"],
        what: "what is at stake: the world arcs, and the political conflicts" },
    { id: "peoples", fields: ["cultures", "humanWays"],
        what: "the peoples: each living culture, only sketched (each will be written whole later, from your sketch), and the Ways every human culture shares",
        given: `The peoples a culture may belong to: ${Canon.peoples.join(", ")}. A people with factions has no culture; every people of these with no culture has one to three factions (rule 24): give the factions field again, whole, if you leave a people out that has none yet, or give a culture to a people whose factions you remove.` },
    { id: "collect", fields: ["guilds", "gifts", "relics", "transformations"],
        what: "what a player collects: three guilds, the extraordinary powers, the great objects, the transformations",
        given: `The three guilds grow from these, one each (guilds[].from is the word before the parenthesis): ${guildsFrom.map(rootText).join("; ")}.` }
];
// Every entry names, in refs, the ids of what it touches (Canon.refsDoc): the fixed ones every game has, and the
// world's own written so far. Code reads what goes with what from them (axes.js, cards.js).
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
    if (world.factions && world.places) errors.push(...Canon.checkFactions(world));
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

let spent = 0;
const file = name => path.join(CACHE, name);
const keep = (name, data) => { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(file(name), JSON.stringify(data, null, 1)); };
// A step's kept answer: none after --again, or once an earlier step was asked anew this run (stale).
let stale = argv.includes("--again");
const kept = name => !stale && fs.existsSync(file(name)) ? JSON.parse(fs.readFileSync(file(name), "utf8")) : null;

// A step's answer, its AI asked and asked again with its errors (tools/writer.js): { data, fresh }. Its every answer is kept as it came, at
// .cache/world/<name>.try<n>.json, and checked again first when useKept.
async function write(what, name, user, check, useKept) {
    const got = await written({ what: `world: ${what}`, model: MODEL, system, user, check, meta: { role: "tool", reason: `world: ${what}` }, keep: n => file(name.replace(/\.json$/, `.try${n}.json`)), useKept });
    spent += got.cost;
    return got;
}
// A step: its kept answer, or asked; once one is asked, every later step is too (its kept answer would
// rest on what was there before).
async function step(what, name, ask2) {
    const had = kept(name);
    if (had) { console.log(`world: ${what}, kept from before`); return had; }
    const { data, fresh } = await ask2(!stale);
    keep(name, data);
    if (fresh) stale = true;
    return data;
}

// The last layer (Ken, 16 Dec 2026: "an opus layer after the other layers"): the Outlands, four far lands no player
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
    "The Outlands are four lands so far from the world's places that no player of this game will ever go there; the world knows them only from the few of their people who turn up in its towns. Each is one sentence of the place and one of its people, strange, unlike each other and unlike the world's own places: islands amidst lava; a ruined topland city whose thermal power still works; a deep land of dusty passages. Core Canon.md holds there too: the sun is as dead there as here.",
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
    const size = writeWorld(whole, notes.concat([`// Its Outlands and Mixes written by ${MODEL} through node tools/world.js --outlands on ${today()}.`]));
    console.log(`world: wrote the Outlands (${answer.outlands.map(o => o.name).join(", ")}) and the Mixes into ${path.relative(process.cwd(), OUT)} (${(size / 1024).toFixed(1)} KB); $${spent.toFixed(2)} spent, at API prices`);
}

// The factions alone (Ken, 21 Dec 2026, tr2): into a world written before them, as the Outlands were. They weave
// themselves into it by refs and by what they write, and rewrite none of it (fx6). The world is given without its kits
// and Mixes, its cultures briefly.
const factionsBrief = world => Object.assign({}, world, {
    kits: undefined, mixes: undefined, factions: undefined,
    cultures: world.cultures.map(c => ({ id: c.id, name: c.name, people: c.people, home: c.home, gods: c.gods, spearing: c.spearing, government: c.government, superstitions: c.superstitions, customs: c.customs, mysteries: c.mysteries, regard: c.regard, ways: (c.ways || []).map(w => `${w.name} (${w.id}): ${w.what}`) }))
});
const factionsUser = (world, prompt = false) => {
    const lacking = prompt ? "<the peoples with no culture>" : Canon.factionPeoples(world).join(", ");
    return [
        `This game's world is written. Write one more layer into it: the factions of the peoples who have no culture in its towns (${lacking}), one to three of each, with their secrets and their traces (rule 24).`,
        "Weave them into the world as it stands, as if they had been there from the start: the places they hold, the cultures they prey on or use, the deep powers that may be their hands, the arcs and conflicts they drive, the relics they want; and lay their traces through its places, cultures, Ways and history, at least one of each faction's in a place of the inhabited deep. Set them against each other, within a people and across peoples.",
        "You may not rewrite anything already written: tie to it by refs and by what you write. A deep power that is a faction's work is named in that faction's refs.",
        "", "The world:", prompt ? "<the world, without its kits and Mixes, its cultures briefly>" : JSON.stringify(factionsBrief(world), null, 1),
        "", REFS, MORE,
        "", "Answer with one ```json block, an object with this one field, and nothing else:", describe(pick(sketchShape, ["factions"]))
    ].filter(x => x !== "").join("\n");
};
async function factionsOnly() {
    const { world, notes } = readWorld();
    if (world.factions) throw new Error("world: the world has its factions already; node tools/world.js --again writes the whole world anew");
    const answer = await step("the factions", "factions.json", useKept => write("the factions", "factions.json", factionsUser(world), data => {
        const errors = Canon.check(data, pick(sketchShape, ["factions"]), "world");
        if (errors.length) return errors;
        const whole = Object.assign({}, world, data);
        return Canon.checkFactions(whole).concat(Canon.checkRefs(whole));
    }, useKept));
    const whole = Object.assign({}, world, answer);
    const errors = Canon.validateWorld(whole);
    if (errors.length) throw new Error(`world: the world with its factions fails its checks; nothing written (the answer is kept in ${CACHE}):\n  ${errors.join("\n  ")}`);
    const size = writeWorld(whole, notes.concat([`// Its factions written by ${MODEL} through node tools/world.js --factions on ${today()}.`]));
    console.log(`world: wrote the factions (${answer.factions.map(f => `${f.name}, ${f.people}`).join("; ")}) into ${path.relative(process.cwd(), OUT)} (${(size / 1024).toFixed(1)} KB); $${spent.toFixed(2)} spent, at API prices. world/Factions.md shows them.`);
}

// --prompt: print what the writer is given, and ask nothing.
if (argv.includes("--prompt")) {
    console.log(`--- system (${system.length} characters) ---\n${system}`);
    const so = {};	// the earlier layers' fields, as placeholders
    LAYERS.forEach(l => { console.log(`\n--- layer "${l.id}" ---\n${layerUser(l, so)}`); l.fields.forEach(k => { so[k] = `<${k}, as written>`; }); });
    console.log(`\n--- each culture whole: these fields ---\n${describe(Canon.cultureShape)}`);
    console.log(`\n--- the factions alone, into a world written before them (--factions) ---\n${factionsUser({ cultures: [{ id: "<id>", name: "<the cultures, briefly>" }] }, true)}`);
    return;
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
        const { data: result, fresh } = await write(c.name, name, [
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
        if (fresh) stale = true;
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
        `// The world of this game, written by ${MODEL} through node tools/world.js on ${today()}${MORE ? ", with the brief: " + JSON.stringify(MORE) : ""}.`,
        "// Inside vox's Core Canon.md (fixed); Generation.md says how. canon.js says what each field is, and checks it here."
    ]);
    console.log(`world: wrote ${path.relative(process.cwd(), OUT)} (${(size / 1024).toFixed(1)} KB); $${spent.toFixed(2)} spent this run, at API prices`);
    console.log(`  cultures: ${world.cultures.map(c => `${c.name} (${c.people})`).join(", ")}. It has no kits yet: node tools/kit.js <culture> writes one before a town of it. node tools/world.js --print shows it all.`);
}

(argv.includes("--outlands") ? outlandsOnly() : argv.includes("--factions") ? factionsOnly() : whole()).catch(e => {
    console.error(e.message);
    if (spent) console.error(`($${spent.toFixed(2)} spent, at API prices)`);
    process.exit(1);
});
