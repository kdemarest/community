#!/usr/bin/env node
// Writes the town (canon.js, Canon.shape; Generation.md, "Towns from kits") into canonData.js, code first
// (Ken, 11 Dec 2026): code draws the town's frame (its seed, size and fortune), the sim builds its people,
// homes, workplaces and minds from that seed, named from its culture's kit (tools/kit.js), and then the
// author model writes its story over the town as built: offices held by its real residents, troubles and
// rumors about them, its places from its real workplaces and homes (each a page tied to the sim's), its theme, arc and opening.
// Quests before the fiction (Ken, 12 Dec 2026; Quests.md, "Cards before people"): the town's quest cards are drawn
// first; the town builds the workplaces they need, casts them onto its people and leans their minds to their roles
// (Sim, cards); then the writer writes each card's story with the town's, and both are kept (canonData.js quests).
//   node tools/canon.js --culture saltmeadow --newcomers corrani --place "The Ebbing Mere" [--residents N] [--fortune id] [--seed N] [--model opus] [--brief "<more>"]
// The size, fortune and seed are drawn from a generator seeded by the place's name, so the same place
// draws the same; --residents, --fortune and --seed give them instead.
//   node tools/canon.js --print                                       prints the town as it is
//   node tools/canon.js ... --town                                    prints the town as built, asking nothing
//   node tools/canon.js ... --prompt                                  prints what the writer is given, asking nothing
//   node tools/canon.js --fill [--model opus] [--prompt]              the town as it is, its quests' stories given only the
//                                                                     fields canon.js has gained since (Canon.questStoryShape)
// Through claude -p on the subscription (tools/claude.js). The answer is kept in .cache/town/ before it
// is checked, and checked against canon.js's shape, and every resident it names against the town as
// built, before anything is written; a bad answer is asked once more with its errors.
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

// Writing: the whole model but the old town (which may be missing, or of an older shape); Canon.Data is
// set to the new town's frame below, and the sim builds the town from it without a story.
const context = model.load({}, { without: ["canonData.js"] });
const { Canon, Sim, Mind, Cards, QuestTypes, Generate } = context;
// --fill: the town as written, read as data (it may no longer pass canon.js's checks, which is why it is filled).
const FILL = argv.includes("--fill");
const stored = FILL ? (() => {
    const text = fs.readFileSync(OUT, "utf8"), m = text.match(/Canon\.Data = ([\s\S]*?);\n\nlet errors/);
    if (!m) throw new Error("canon --fill: canonData.js has no 'Canon.Data = ...;' to read");
    const data = JSON.parse(m[1]);
    if (!data.quests) throw new Error("canon --fill: the town has no quests to fill: node tools/canon.js writes it anew");
    return data;
})() : null;
const town = stored ? { culture: stored.town.culture, newcomers: stored.town.newcomers, place: stored.town.place } : { culture: value("--culture"), newcomers: value("--newcomers"), place: value("--place") };
const missing = Object.entries(town).filter(([, v]) => !v).map(([k]) => "--" + k);
if (missing.length) throw new Error(`canon: name the town's ${missing.join(", ")} (node tools/canon.js --culture <id> --newcomers <id> --place <name>); the world's cultures are ${Canon.World.cultures.map(c => c.id).join(", ")}`);
const culture = Canon.culture(town.culture), newcomers = Canon.culture(town.newcomers);
Canon.kit(town.culture); Canon.kit(town.newcomers); // loud if either kit isn't written yet
const place = Canon.World.places.find(p => p.name === town.place);
if (!place) throw new Error(`canon: no place "${town.place}" in the world (its places: ${Canon.World.places.map(p => p.name).join("; ")})`);

// The frame: drawn from a generator seeded by the place's name (mulberry32 over a string hash).
function seeded(text) {
    let h = 1779033703;
    for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 3432918353), h = h << 13 | h >>> 19;
    return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const draw = seeded(town.place);
const RESIDENTS = stored ? stored.settlement.residents : value("--residents") ? Number(value("--residents")) : Canon.rollResidents(draw);
const FORTUNE = stored ? Canon.fortunes.find(f => f.id === stored.settlement.fortune) : value("--fortune") ? Canon.fortunes.find(f => f.id === value("--fortune")) : Canon.rollFortune(draw);
const SEED = stored ? stored.town.seed : value("--seed") ? Number(value("--seed")) : 1 + Math.floor(draw() * 2147483646);
if (!FORTUNE) throw new Error(`canon: --fortune is one of ${Canon.fortunes.map(f => f.id).join(", ")}`);
if (!Number.isInteger(RESIDENTS) || RESIDENTS < Sim.castNeeds || RESIDENTS > Canon.maxResidents) throw new Error(`canon: --residents is a whole number from ${Sim.castNeeds} (the quests' test cast needs that many; the page places it) to ${Canon.maxResidents}`);
town.seed = SEED;
// Its newcomers, of every hundred: rolled from its culture's Mix, and at least a household's worth, since the town's
// newcomers are named and written about (Canon.shape.newcomers); a town written before Mixes keeps its 0.
town.newcomerShare = stored ? stored.town.newcomerShare : Math.max(Canon.mixBands.some[0], Canon.rollShare(town.culture, draw));
const townErrors = Canon.check(town, Canon.shape.town, "town");
if (townErrors.length) throw new Error("canon: " + townErrors.join("; "));

// The town as built: the sim, as the page builds it (Sim.ofTown), without the story it is about to get.
Canon.Data = { town, settlement: { name: town.place, fortune: FORTUNE.id, residents: RESIDENTS } };
// The cards: drawn from the seed, before anyone exists; the sim casts them (Sim, cards).
const drawn = stored ? stored.quests.cards : Cards.draw(Generate.generatorFor(`${SEED}:draw`), Canon.World, Canon.Data);
const sim = new Sim({ population: Sim.populationFor(RESIDENTS), seed: SEED, clockRate: 1.0, story: false, cards: drawn });
const cards = sim.world.cards;
const world = sim.world, v = world.verbs;
const people = world.community.personList.list.filter(p => p.isAlive && p.mind && p !== world.player);
const ids = people.map(p => p.id);
const sims = { // the sim's workplaces and homes, which the town's places are (Canon.checkResidents)
    all: [...world.venueList.list, ...world.householdList.list].map(x => x.id),
    worked: world.venueList.list.filter(x => x.workerArray.some(w => w.isAlive)).map(x => x.id)
};

// Each resident, briefly: what the story is written from.
function resident(p) {
    const m = Mind.sheet(p, ["identity", "role", "relationships", "secrets", "goals", "home"]);
    const strong = Object.entries(p.mind.relationships).filter(([id, r]) => id !== "player" && Math.abs(r.value) >= 20 && v.isAlive(id))
        .map(([id, r]) => `${id} ${r.value > 0 ? "+" : ""}${r.value}${r.reasons.length ? " (" + r.reasons.slice(0, 2).join("; ") + ")" : ""}`);
    return [
        `${p.id}: ${v.name(p.id)}, ${p.age}, ${p.isMale ? "man" : "woman"}; ${p.jobType.id}${p.venue ? " at " + p.venue.text.name : ""}`,
        m.home ? `  home with: ${m.home.join(", ")}` : "  lives alone",
        strong.length ? `  strong feelings: ${strong.join("; ")}` : null,
        p.mind.secrets.length ? `  secrets: ${p.mind.secrets.map(s => s.text).join("; ")}` : null,
        p.mind.goals.length ? `  wants: ${p.mind.goals.join("; ")}` : null
    ].filter(Boolean).join("\n");
}
// The cards as the writer reads them.
const placeName = id => Canon.World.places.find(p => p.id === id).name;
function cardText(c, i) {
    const t = QuestTypes.find(c.type), index = Canon.refIndex(Canon.World);
    const e = index[c.subject.id] && index[c.subject.id].entry; // the town, as a subject, has no entry
    const about = e ? `: ${e.text || e.seed || e.what || e.summary}` : "";
    const who = id => `${v.name(id)} (${id})`;
    const roles = Object.entries(c.roles).map(([id, x]) => `    ${id} (${t.roles[id].is}${t.roles[id].refuses ? "; refuses to act" : ""}${t.roles[id].claimant ? "; a claimant the ending may choose" : ""}): ${x.person ? who(x.person) + (x.becomes ? `, who takes up the work of a ${x.becomes} for it` : "") : "someone from outside town, unnamed here"}`);
    const away = c.away.map(a => a.kind === null
        ? `    ${a.hint}: a new Area, ${a.area}, off ${placeName(a.region)} (a region, ${Canon.regionKinds[Canon.World.places.find(p => p.id === a.region).regionKind].text}; it lets onto: ${Canon.regionKinds[Canon.World.places.find(p => p.id === a.region).regionKind].letsOnto.join(", ")})`
        : `    ${a.hint}: ${a.name}, a place of the world (${a.kind})`);
    const where = id => id === null ? "in town" : (c.away.find(a => a.area === id).name || id);
    return [
        `Card ${i + 1}, ${c.slot === "concern" ? "the Town Concern" : c.slot === "arc" ? "the world arc" : "one of the others"}: ${t.name}, ${t.shape}. About ${c.subject.name} (${c.subject.axis})${about}`,
        `  Its twist: ${c.twist}.${c.complication ? ` Its complication: ${QuestTypes.complications.find(x => x.id === c.complication).is}.` : ""}`,
        `  The player may: ${t.acts.join(", ")}. It may end: ${t.ends.join("; ")}.`,
        "  Cast:", ...roles,
        c.pointers.length ? `  Points the way to it: ${c.pointers.map(who).join(", ")}` : null,
        `  Its hooks, in order: ${c.hooks.map(h => `${h} (${QuestTypes.hooks[h].is})`).join("; ")}`,
        away.length ? "  It goes to:" : "  It stays in town.", ...away,
        c.things.length ? `  Things it puts in the world: ${c.things.map(x => `"${x.is}" ${x.with ? "carried by the " + x.with : x.town ? "in town" : "at " + where(x.at)}`).join("; ")}` : null,
        c.foes.length ? `  Fought: ${c.foes.map(f => `the ${f.role}${f.at ? " at " + where(f.at) : ""}`).join("; ")}` : null
    ].filter(Boolean).join("\n");
}
const cardsText = cards.map(cardText).join("\n\n");

const built = [
    `${people.length} people in ${world.householdList.list.length} homes; its fortune: ${FORTUNE.id} (${FORTUNE.text}).`,
    "", "Its workplaces and other places the sim built (id: the sim's kind of place, what it is among them; who works there). Every one with workers is one of the town's places (is):",
    ...world.venueList.list.map(x => `- ${x.id}: ${x.type.id}, ${Canon.kit(town.culture).places[x.type.id]}; ${x.workerArray.filter(w => w.isAlive).map(w => w.id).join(", ") || "no one works here"}`),
    "", "Its homes (id: who lives there):",
    ...world.householdList.list.map(h => `- ${h.id}: ${h.memberList.filter(p => p.isAlive).map(p => p.id).join(", ") || "empty"}`),
    "", "Its empty and fallen buildings:",
    ...world.community.derelictList.list.map(d => `- ${d.text.title}: ${d.why}`),
    "", "Its residents (id: name, age, sex; the sim's job, and where they work):",
    ...people.map(resident)
].join("\n");

if (argv.includes("--town")) {
    console.log(`Seed ${SEED}, ${RESIDENTS} residents drawn (the builder made ${people.length}), ${FORTUNE.id}\n\n${built}\n\nIts quest cards:\n\n${cardsText}\n\n(${built.length + cardsText.length} characters)`);
    process.exit(0);
}

const coreCanon = fs.readFileSync(path.join(model.ROOT, "..", "vox", "guidance", "Core Canon.md"), "utf8");
const generation = fs.readFileSync(path.join(model.ROOT, "Generation.md"), "utf8");
const rules = generation.match(/<!-- tools\/world\.js gives the writer[^>]*-->\s*([\s\S]*?)<!-- end of the rules for the writer -->/);
if (!rules) throw new Error("canon: Generation.md has no rules for the writer between its two markers");

// What the author writes: the settlement but what code gave it (its name, fortune and size), and the newcomers.
const writes = {
    settlement: Object.fromEntries(Object.entries(Canon.shape.settlement).filter(([k]) => !["name", "fortune", "residents"].includes(k))),
    newcomers: Canon.shape.newcomers,
    quests: { stories: ["objects", Canon.questStoryShape, cards.length, cards.length, "each card's story, in the cards' order"] }
};
const shape = Canon.describe(writes);

const system = [
    "You write the story of one town of a game's world, over the town as the game has already built it: its people, homes, workplaces, feelings, secrets and wants are given, and are true. AI-played townsfolk will speak from what you write, and quests will be written against it, so it must be concrete and usable in conversation, and about these people.",
    "The world is fixed by Core Canon.md, and this game's world by its canon, both below; the town's culture and its newcomers' are given whole. Never contradict any of it, and don't restate it: build the town on it. Its people speak and live by their culture.",
    "Anyone your story names is one of the residents listed, by their id, in the fields that take ids, and by their name in its text. Invent no other townsfolk; people elsewhere (in another town, or long dead) may be named in text.",
    "", "--- Core Canon.md ---", coreCanon,
    "", "--- The rules for the writer (Generation.md) ---", rules[1].trim()
].join("\n");

// The world, briefly where the town needs little of it: other places and the guilds' Ways in a line.
const worldBrief = Object.assign({}, Canon.World, {
    cultures: Canon.World.cultures.map(c => `${c.name} (${c.people}, ${c.id}): ${c.home}`),
    places: Canon.World.places.filter(p => p !== place).map(p => `${p.name} (${p.layer}): ${p.summary}`),
    guilds: Canon.World.guilds.map(g => Object.assign({}, g, { ways: g.ways.map(w => `${w.name}: ${w.what}`) })),
    kits: undefined
});
const user = [
    `Write the story of ${town.place}, a town of ${culture.name}, with ${newcomers.name} living among them as its newest arrivals.`,
    `Its fortune (rule 15): ${FORTUNE.text}. Its offices, troubles and rumors grow from what the town as built holds: its fortune, its people's feelings, secrets and wants, its empty houses.`,
    "The newcomers: no resident below is of their culture yet (the game names everyone from the town's own culture for now), so write them as a household or two who are here, without naming them; they come in later.",
    "", "The town as built:", built,
    "", `Its quests, drawn first and cast onto its people (their minds lean to their parts). Write each card's story in quests.stories, in order, over the card as given: the people cast are its people, its subject and places are the world's; a new Area gets a name and a kind its region lets onto, or a new kind in their spirit. The town's troubles and rumors touch these cards; its arc grows from the world arc card; its opening is one card's hook as it shows when the player arrives.`,
    cardsText,
    "", "This game's world:", JSON.stringify(worldBrief, null, 1),
    "", "The place, as the world has it:", JSON.stringify(place, null, 1),
    "", "The town's culture, whole:", JSON.stringify(Object.assign({}, culture, { names: undefined }), null, 1),
    "", "The newcomers' culture, whole:", JSON.stringify(Object.assign({}, newcomers, { names: undefined }), null, 1),
    `Salt is counted in whole ${culture.measure[1]}; the sim pays about 4 for a day's work and 10 for a night's bed and board for a stranger.`,
    MORE,
    "", "Answer with one ```json block, an object with exactly these parts and fields, and nothing else:", shape
].join("\n");

// The town as written to the file, with its checks; returns its size.
function writeTown(data, how) {
    const text = [
        "Module.add('canonData',function() {",
        "",
        `// The town, built by the sim from seed ${SEED} and its story written over it by ${how}.`,
        "// Of this game's world (canonWorld.js), inside vox's Core Canon. canon.js says what each field is, and checks it here;",
        "// the sim checks each resident it names when it builds the town (Sim.ofTown).",
        "Canon.Data = " + JSON.stringify(data, null, "\t") + ";",
        "",
        "let errors = Canon.validate(Canon.Data);",
        "if( errors.length ) throw new Error( 'The town (canonData.js) has errors; if canon.js\\'s shape has changed since it was written, node tools/canon.js writes it anew:\\n  '+errors.join('\\n  ') );",
        "",
        "return {};",
        "",
        "});",
        ""
    ].join("\n");
    fs.writeFileSync(OUT, text);
    return text.length;
}

// --fill: ask only for the story fields each card's story lacks, and keep the rest as written.
if (FILL) {
    const lacking = Object.keys(Canon.questStoryShape).filter(k => Canon.questStoryShape[k][0] !== "maybe" && stored.quests.stories.some(st => st[k] === undefined));
    if (!lacking.length) { console.log("canon --fill: the quests' stories lack nothing"); process.exit(0); }
    const fields = Object.fromEntries(lacking.map(k => [k, Canon.questStoryShape[k]]));
    const fillUser = [
        `The town of ${town.place} and its quests are written; the game has since asked more of each quest's story. Write only these fields for each card's story, in the cards' order, fitting what is written.`,
        "", "The town as built:", built,
        "", "The town's story as written:", JSON.stringify(stored.settlement, null, 1),
        "", "The world's cultures (name, people, id: where they live):", ...worldBrief.cultures.map(c => "- " + c),
        "", "Its quests, each card with its story as written:",
        cards.map((c, i) => cardText(c, i) + "\n  Its story: " + JSON.stringify(stored.quests.stories[i], null, 1)).join("\n\n"),
        "", `Answer with one \`\`\`json block: { "stories": [ one object per card, in order, with exactly these fields ] }, and nothing else:`, Canon.describe(fields, "  ")
    ].join("\n");
    if (argv.includes("--prompt")) { console.log(`--- system (${system.length} characters) ---\n${system}\n\n--- the fill (${fillUser.length} characters) ---\n${fillUser}`); process.exit(0); }
    (async () => {
        let errors = [], spent = 0;
        for (let attempt = 1; attempt <= 2; attempt++) {
            const a = await ask(MODEL, system, attempt === 1 ? fillUser : `${fillUser}\n\nYour last answer had these errors; answer again, whole, with them fixed:\n- ${errors.join("\n- ")}`, { role: "author", reason: `town fill: ${town.place}` });
            spent += a.cost;
            console.log(`canon --fill: ${lacking.join(", ")}: ${a.seconds.toFixed(0)} s, $${a.cost.toFixed(2)} at API prices`);
            let got;
            try { got = jsonBlock(a.text, "canon --fill"); } catch (e) { errors = [e.message]; continue; }
            if (!Array.isArray(got.stories) || got.stories.length !== cards.length) { errors = [`stories: one for each of the ${cards.length} cards`]; continue; }
            const data = JSON.parse(JSON.stringify(stored));
            data.quests.stories.forEach((st, i) => lacking.forEach(k => { st[k] = got.stories[i][k]; }));
            errors = Canon.validate(data);
            if (!errors.length) errors = Canon.checkResidents(data, ids, sims);
            if (errors.length) continue;
            const size = writeTown(data, `its writer, its quests' ${lacking.join(" and ")} filled by ${MODEL} through node tools/canon.js --fill on ${new Date().toISOString().slice(0, 10)}`);
            console.log(`canon --fill: wrote canonData.js (${(size / 1024).toFixed(1)} KB); $${spent.toFixed(2)} at API prices`);
            return;
        }
        throw new Error("canon --fill: the answer doesn't fit; nothing written:\n  " + errors.join("\n  "));
    })().catch(e => { console.error(e.message); process.exit(1); });
    return;
}

// --prompt: print what the writer is given, and ask nothing (to review the shapes).
if (argv.includes("--prompt")) {
    console.log(`--- system (${system.length} characters) ---\n${system}\n\n--- the town (${user.length} characters) ---\n${user}`);
    process.exit(0);
}

(async () => {
    let errors = [], data = null, spent = 0;
    for (let attempt = 1; attempt <= 2; attempt++) {
        const keep = path.join(CACHE, `${town.place}-${town.culture}-${town.newcomers}-${SEED}-${RESIDENTS}-${FORTUNE.id}.try${attempt}.json`);
        let answer;
        if (!argv.includes("--again") && fs.existsSync(keep)) {
            answer = JSON.parse(fs.readFileSync(keep, "utf8"));
            console.log(`canon: answer ${attempt} kept from before; checking it again`);
        } else {
            console.log(`canon: asking ${MODEL}${attempt > 1 ? " again, with the errors" : ""}...`);
            const a = await ask(MODEL, system, attempt === 1 ? user : `${user}\n\nYour last answer had these errors; answer again, whole, with them fixed:\n- ${errors.join("\n- ")}`, { role: "author", reason: `town: ${town.place}` });
            spent += a.cost;
            console.log(`canon: ${a.seconds.toFixed(0)} s, $${a.cost.toFixed(2)} at API prices`);
            try { answer = jsonBlock(a.text, "canon"); } catch (e) { errors = [e.message]; continue; }
            fs.mkdirSync(CACHE, { recursive: true });
            fs.writeFileSync(keep, JSON.stringify(answer, null, 1));
        }
        data = {
            town,
            settlement: Object.assign({ name: town.place, fortune: FORTUNE.id, residents: RESIDENTS }, answer.settlement),
            newcomers: answer.newcomers,
            quests: { cards, stories: answer.quests && answer.quests.stories }
        };
        errors = Canon.validate(data);
        if (!errors.length) errors = Canon.checkResidents(data, ids, sims);
        if (!errors.length) break;
    }
    if (errors.length) throw new Error("canon: the answer doesn't fit canon.js's shape or the town as built; nothing written:\n  " + errors.join("\n  "));
    const size = writeTown(data, `${MODEL}, through node tools/canon.js on ${new Date().toISOString().slice(0, 10)}${MORE ? ", with the brief: " + JSON.stringify(MORE) : ""}`);
    console.log(`canon: wrote ${path.relative(process.cwd(), OUT)} (${(size / 1024).toFixed(1)} KB); $${spent.toFixed(2)} at API prices`);
    console.log(`  ${data.settlement.name}, of ${culture.name}, with ${newcomers.name}; seed ${SEED}, ${people.length} people. node tools/canon.js --print shows it all.`);
})().catch(e => {
    console.error(e.message);
    process.exit(1);
});
