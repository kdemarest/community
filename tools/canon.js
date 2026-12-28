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
//   node tools/canon.js --kinds                                       each thing of its quests' stories given its item kind,
//                                                                     where it has none (tools/things.js; Sonnet, about $0.003 a thing)
// Each thing a story names gets its item kind from code, after the story is written (Ken, 21 Dec 2026, vc6): the game
// builds it as that kind (vox reads it with the verb staged).
// Through claude -p on the subscription (tools/claude.js). The answer is kept in .cache/town/ before it
// is checked, and checked against canon.js's shape, and every resident it names against the town as
// built, before anything is written; a bad answer is asked once more with its errors.
const fs = require("fs");
const path = require("path");
const model = require("./model.js");
const { ask, jsonBlock } = require("./claude.js");
const { needFaction } = require("./faction.js");
const { Things, FILE: KINDS_FILE } = require("./things.js");
const natures = require("./natures.js").read(); // vox's entity kinds, for whom a card fights (Canon.foeStoryShape)
const voxText = require("./voxText.js"); // a creature new to the world, as vox reads one (a foe's newKind; plan-new-creatures.md)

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
const { Canon, Sim, Cards, Generate } = context;
// --fill: the town as written, read as data (it may no longer pass canon.js's checks, which is why it is filled).
const FILL = argv.includes("--fill"), KINDS = argv.includes("--kinds");
const stored = FILL || KINDS ? (() => {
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
const world = sim.world;
const people = world.community.personList.list.filter(p => p.isAlive && p.mind && p !== world.player);
const ids = people.map(p => p.id);
const sims = { // the sim's workplaces and homes, which the town's places are (Canon.checkResidents)
    all: [...world.venueList.list, ...world.householdList.list].map(x => x.id),
    worked: world.venueList.list.filter(x => x.workerArray.some(w => w.isAlive)).map(x => x.id)
};

// Each resident, and each card, as the writer reads them (tools/questText.js, shared with tools/questPlan.js).
const { resident, cardText } = require("./questText.js")(context, world);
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
// How a creature new to the world is written, as vox prints it; none can be till vox can make one. (--kinds asks nothing of the writer.)
const form = KINDS ? null : voxText.form();
if (!KINDS && !form) console.log("canon: vox can't make a creature new to the world yet (its tools/abilities.js --json has no creatures), so the writer is told there can be none");
const newCreature = form ? ["A creature new to the world (a foe's newKind), rarely: a text in the game's own form, saying which of its creatures it is like, how it looks, and only what else differs. It makes that one creature and nothing more, but a condition its own lines may name. All the form may say:", form]
    : ["There can be no creature new to the world yet, for the game can't make one: leave every foe's newKind out."];
const creatures = ["The game's creatures (for a foe's kind), each with its people, if it has a mind:", ...Object.entries(natures).map(([k, n]) => `- ${k}: ${n.people ? "of the " + n.people : "no mind"} (${n.is.join(", ")})`),
    "The cultures and factions a foe with a mind may be of, by id:", ...Canon.culturesAway(town).map(c => c.traces ? `- ${c.id}: ${c.name}, a faction of the ${c.people}. Known: ${c.known} Secret: ${c.secret}` : `- ${c.id}: ${c.name}, of the ${c.people}`), "", ...newCreature];
// A foe of a faction whose culture is only sketched has it written now (Ken, 21 Dec 2026, hp3: when a card first needs one).
const factionsFor = async data => {
    let spent = 0;
    for (const id of new Set(data.quests.stories.flatMap(st => st.foes.map(f => f.culture)).filter(id => Canon.faction(id) && !Canon.faction(id).culture))) {
        const s = await needFaction(Canon, id);
        console.log(`canon: the faction ${id}'s culture written for its foe: $${s.toFixed(2)} at API prices`);
        spent += s;
    }
    return spent;
};
// Each thing of the stories given its item kind where it has none (vc6): judged by tools/things.js, which proposes a
// placeholder kind for one vox lacks. One that couldn't exist in the world is loud: its story names it.
const kindsFor = async data => {
    const judge = Things({ ask, world: context.Context.chatWorldText(), file: KINDS_FILE });
    let spent = 0;
    for (const [i, st] of data.quests.stories.entries()) for (const t of st.things.filter(x => !x.kind)) {
        const j = await judge.judge(t.name);
        spent += j.cost;
        if (!j.ok) throw new Error(`canon: card ${i + 1}'s thing "${t.name}" couldn't exist in this world (${j.why}): its story is to be written again`);
        t.kind = j.kind.id;
        console.log(`canon: "${t.name}" is ${j.fresh ? "a new item kind, " : "the item kind "}${j.kind.id}${j.cost ? `, $${j.cost.toFixed(4)} at API prices` : ""}`);
    }
    return spent;
};
// A town's stories, checked against its shape, its residents as built, and vox's creatures.
const errorsIn = data => { const e = Canon.validate(data); return e.length ? e : [...Canon.checkResidents(data, ids, sims), ...Canon.checkFoeKinds(data.quests.stories, natures, data.town, voxText.reads)]; };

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
    "", `Its quests, drawn first and cast onto its people (their minds lean to their parts). Write each card's story in quests.stories, in order, over the card as given: the people cast are its people, its subject and places are the world's; a new Area gets a name and a kind its largo lets onto, or a new kind in their spirit. The town's troubles and rumors touch these cards; its arc grows from the world arc card; its opening is one card's hook as it shows when the player arrives.`,
    cardsText,
    "", ...creatures,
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

// --kinds: the stories as written, each thing given its item kind where it has none.
if (KINDS) {
    (async () => {
        const data = JSON.parse(JSON.stringify(stored));
        const errors = errorsIn(data);
        if (errors.length) throw new Error("canon --kinds: the town has errors; node tools/canon.js --fill or anew first:\n  " + errors.join("\n  "));
        if (data.quests.stories.every(st => st.things.every(t => t.kind))) { console.log("canon --kinds: every thing has its kind"); return; }
        const spent = await kindsFor(data);
        const size = writeTown(data, `its writer, its things' item kinds judged by tools/things.js through node tools/canon.js --kinds on ${new Date().toISOString().slice(0, 10)}`);
        console.log(`canon --kinds: wrote canonData.js (${(size / 1024).toFixed(1)} KB); $${spent.toFixed(4)} at API prices`);
    })().catch(e => { console.error(e.message); process.exit(1); });
    return;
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
        "", ...creatures,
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
            errors = errorsIn(data);
            if (errors.length) continue;
            spent += await kindsFor(data);
            const size = writeTown(data, `its writer, its quests' ${lacking.join(" and ")} filled by ${MODEL} through node tools/canon.js --fill on ${new Date().toISOString().slice(0, 10)}`);
            spent += await factionsFor(data);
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
        errors = errorsIn(data);
        if (!errors.length) break;
    }
    if (errors.length) throw new Error("canon: the answer doesn't fit canon.js's shape or the town as built; nothing written:\n  " + errors.join("\n  "));
    spent += await kindsFor(data);
    const size = writeTown(data, `${MODEL}, through node tools/canon.js on ${new Date().toISOString().slice(0, 10)}${MORE ? ", with the brief: " + JSON.stringify(MORE) : ""}`);
    spent += await factionsFor(data);
    console.log(`canon: wrote ${path.relative(process.cwd(), OUT)} (${(size / 1024).toFixed(1)} KB); $${spent.toFixed(2)} at API prices`);
    console.log(`  ${data.settlement.name}, of ${culture.name}, with ${newcomers.name}; seed ${SEED}, ${people.length} people. node tools/canon.js --print shows it all.`);
})().catch(e => {
    console.error(e.message);
    process.exit(1);
});
