#!/usr/bin/env node
// community's verbs (verbs.js) as the models and Ken see them.
//   node tools/verbs.js [--for author|actor|sim]   print the typed file (verbs.d.ts) for that caller (default author)
//   node tools/verbs.js --write                    write verbs.d.ts (the author's) into the repo
//   node tools/verbs.js --check                    fail if verbs.d.ts is stale (verbs.js changed since --write)
//   node tools/verbs.js --tools [actor]            the actor's verbs as tool definitions (JSON), for the model's API
//   node tools/verbs.js --help [topic] [--for ...] the manual, as help(topic) answers it
//   node tools/verbs.js --test                     try every verb on seed 42's town: each effect, each refusal,
//                                                  an actor's rules, the log, and save and load
// Any failure stops it with exit 1.
const fs = require("fs");
const path = require("path");
const model = require("./model.js");

const argv = process.argv.slice(2);
const option = name => {
    const i = argv.indexOf(name);
    return i < 0 ? undefined : argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : true;
};
const ROLE = option("--for") === undefined ? "author" : option("--for");
const DTS = path.join(model.ROOT, "verbs.d.ts");

const context = model.load();
const { Verbs, Where } = context;
if (!Verbs.callerRoleList.includes(ROLE)) throw new Error(`verbs: --for takes ${Verbs.callerRoleList.join(", ")}, not ${ROLE}`);

if (argv.includes("--write")) {
    fs.writeFileSync(DTS, Verbs.declarations("author"));
    console.log(`verbs: wrote ${DTS} (${Object.keys(Verbs.hash).length} verbs)`);
} else if (argv.includes("--check")) {
    const now = Verbs.declarations("author");
    if (!fs.existsSync(DTS) || fs.readFileSync(DTS, "utf8") !== now) {
        console.error("verbs: verbs.d.ts is stale (verbs.js changed): run node tools/verbs.js --write");
        process.exit(1);
    }
    console.log("verbs: verbs.d.ts is current");
} else if (argv.includes("--tools")) {
    const role = option("--tools") === true ? "actor" : option("--tools");
    console.log(JSON.stringify(Verbs.toolSchemas(role), null, 2));
} else if (argv.includes("--help")) {
    const topic = option("--help") === true ? "topics" : option("--help");
    const text = Verbs.helpText(topic, ROLE);
    if (text === null) throw new Error(`verbs: no help topic "${topic}" for the ${ROLE}`);
    console.log(text);
} else if (argv.includes("--test")) {
    test();
} else {
    process.stdout.write(Verbs.declarations(ROLE));
}

function test() {
    const { Sim, VerbRefused, Quest, JobTypeHash, Canon } = context;
    const Routine_ = context.Routine, Canon_ = context.Canon;
    const sim = new Sim({ population: 30, clockRate: 1.0, seed: 42, story: false });
    const world = sim.world;
    sim.step(1000); // the first minute: before it, everyone stands at the middle of town
    const w = world.verbs;
    const community = world.community;
    let checks = 0;
    const check = (what, ok) => {
        if (!ok) throw new Error(`verbs test: ${what}`);
        checks++;
        console.log(`ok   ${what}`);
    };
    // A refusal from JS: it throws VerbRefused, whose reason must say this.
    const refuses = (what, fn, says) => {
        let err = null;
        try { fn(); } catch (e) { err = e; }
        if (!(err instanceof VerbRefused)) throw new Error(`verbs test: ${what}: expected a refusal, got ${err ? err.stack : "none"}`);
        if (!err.reason.includes(says)) throw new Error(`verbs test: ${what}: the refusal "${err.reason}" doesn't say "${says}"`);
        checks++;
        console.log(`ok   ${what}: "${err.reason}"`);
    };
    const said = [];
    sim.events.listen((type, payload) => { if (type === "said") said.push(payload); });

    const homeArea = world.homeArea; // the home settlement's Area, an id from its name (Sim.homeAreaId)
    check(`the home settlement's Area has an id from its name, not "town" (${homeArea})`, homeArea !== "town" && !world.areaHash.town && world.area(homeArea).name === "an unnamed settlement");
    // Test setup, not a verb: the player stands where someone is (the player otherwise walks, goTo).
    const standBy = id => Where.standBy(world, world.player, world.find(id));

    // Reach: handing over, taking, opening and talking need it
    w.make("mug", "jagna");
    const farFrom = community.personList.list.find(o => o.isAlive && o !== world.player && !w.inReach("player", o.id) && !w.inReach("jagna", o.id));
    standBy(farFrom.id);
    check(`inReach: the player, beside ${farFrom.id}, can't reach Jagna`, w.inReach("player", farFrom.id) && !w.inReach("player", "jagna"));
    refuses("give out of reach", () => w.give("jagna", "player", "mug"), "is out of jagna's reach");
    check(`talking needs reach too: "${Quest.canTalk(world, "jagna")}"`, /out of earshot/.test(Quest.canTalk(world, "jagna")));
    standBy("jagna");
    check("beside Jagna, she is within reach, and can be talked with", w.inReach("player", "jagna") && Quest.canTalk(world, "jagna") === null);

    // Things: a mug made for the test, since the quests run and the lamp is theirs (questData.js)
    check("make: Jagna carries the new mug", w.has("jagna", "mug"));
    refuses("make what exists", () => w.make("mug", "player"), "something already has the id \"mug\"");
    // What a quest brings of its own, and gives by words (plan-abilities.md): as tools/questHost.js keeps it.
    {
        const asks = world.verbsFor({ role: "game" });
        refuses("abilities: of a quest, in a game with none", () => asks.abilities("BlackWell"), "none has begun");
        refuses("bestow: a quest's gift, in a game with none", () => w.bestow("jagna", "player", "nightEyes", "BlackWell"), "none has begun");
        const theirs = "\n\ngives nightEyes { for good }";
        world.qdl = { name: "test", saved: { quests: {} }, things: {}, payers: {}, texts: { BlackWell: { text: theirs, things: {}, gives: [{ name: "nightEyes", lasts: "good" }] }, TheNote: null } };
        check("abilities: a quest's text whole, null for one that brings none, and null for a person", asks.abilities("BlackWell") === theirs && asks.abilities("TheNote") === null && asks.abilities("jagna") === null);
        refuses("abilities: of no one", () => asks.abilities("nobodyQ"), "(BlackWell, TheNote), and no person, nor anyone promised");
        for (const role of ["actor", "author"]) check(`abilities and bestow: not the ${role}'s to call`, ["abilities", "bestow"].every(verb => !context.Verbs.call(world, verb, {}, role === "actor" ? { role, person: "jagna" } : { role }).ok) && !context.Verbs.declarations(role).includes("bestow("));
        standBy("jagna");
        const before = JSON.stringify([world.find("jagna").mind.relationships, world.player.inventory.list.length]), logged = world.verbLog.length;
        w.bestow("jagna", "player", "nightEyes", "BlackWell");
        w.bestow(null, "player", "nightEyes", "BlackWell");
        check("bestow: by someone, and by no one: recorded, and nothing else changed", world.verbLog.length === logged + 2 && world.verbLog.slice(-2).every(e => e.verb === "bestow" && !e.refused && e.args.what === "nightEyes") && JSON.stringify([world.find("jagna").mind.relationships, world.player.inventory.list.length]) === before);
        refuses("bestow: a name the quest hasn't", () => w.bestow("jagna", "player", "owlEyes", "BlackWell"), "BlackWell has no \"owlEyes\" to give by words (it gives nightEyes)");
        refuses("bestow: from a quest that brings none", () => w.bestow("jagna", "player", "nightEyes", "TheNote"), "it has nothing");
        refuses("bestow: someone's own, which no one has yet", () => w.bestow("jagna", "player", "nightEyes"), "jagna has no \"nightEyes\"");
        refuses("bestow: by no one, its quest not said", () => w.bestow(null, "player", "nightEyes"), "its quest must be said");
        refuses("bestow: to oneself", () => w.bestow("jagna", "jagna", "nightEyes", "BlackWell"), "to themselves");
        refuses("bestow: out of reach", () => w.bestow(farFrom.id, "player", "nightEyes", "BlackWell"), "reach");
        const lately = world.home.ancestorList.list.find(p => !p.isAlive);
        refuses("bestow: by the dead", () => w.bestow(lately.id, "player", "nightEyes", "BlackWell"), "is dead");
        world.qdl = null;
    }
    // A thing in an Area beyond town (tools/play.js): only someone in that Area reaches it; dropped there, it stays.
    // This test's world is made without the story's Areas (Sim.addStoryAreas): one beyond the home settlement is made for it.
    world.areaHash.drownedChapel = { id: "drownedChapel", name: "the drowned chapel", kind: "crypt", from: null, shows: null, card: null, settlement: null, light: null };
    refuses("make: a thing lies only in an Area there is", () => w.make("lostBell", undefined, "a bell", "noSuchArea"), "no Area has the id");
    const { Staging } = context;
    // Made where the traveller isn't, a thing or a person is promised (Staging.md, s7), and made real when they come.
    w.make("oldBell", undefined, "the old bell", "drownedChapel");
    check("make: a thing made where the traveller isn't is promised there, nothing real yet", !world.find("oldBell") && Staging.where(world, "oldBell").area === "drownedChapel");
    refuses("make: neither holder nor area", () => w.make("nowhere"), "one of them");
    w.makePerson("hermitQ", "a hermit of the drowned chapel", "drownedChapel", "fisher", undefined, undefined, "you rang the bell");
    w.make("hermitsNet", "hermitQ");
    check("makePerson: made where the traveller isn't, promised there, holding what is made for them", !world.find("hermitQ") && Staging.where(world, "hermitQ").area === "drownedChapel" && Staging.where(world, "hermitsNet").holder === "hermitQ" && !world.find("hermitsNet"));
    refuses("a person promised, not met yet, is reached by no verb but make and move (u4)", () => w.isAlive("hermitQ"), "isn't met yet");
    refuses("makePerson: an id someone promised has", () => w.makePerson("hermitQ", "a second hermit", "drownedChapel"), "already has the id");
    refuses("makePerson: no such Area", () => w.makePerson("hermitR", "a hermit", "noSuchArea"), "no Area has the id");
    // What the game (vox) reads to build an Area (Staging.md, s11): only it and tests; what one hides is never in it.
    const game = { role: "game" }, gv = world.verbsFor(game);
    world.itemKinds.lamp = { id: "lamp", name: "lamp", brief: "a test's lamp", carried: true, use: "light" }; // this sim judges no kinds (world.itemKinds)
    w.make("hermitsLamp", "hermitQ", "the hermit's lamp", undefined, "lamp");
    const staged = gv.staged("drownedChapel"), byUid = id => staged.find(r => r.uid === id);
    check("staged: the person promised there, by who they are, with no name yet and no secret told", byUid("hermitQ") && byUid("hermitQ").type === "person" && byUid("hermitQ").name === null && byUid("hermitQ").who === "a hermit of the drowned chapel" && !JSON.stringify(staged).includes("rang the bell"));
    check("staged: the things lying there, and those held by one promised there, each with its parent and item kind", byUid("oldBell").parent === "drownedChapel" && byUid("hermitsNet").parent === "hermitQ" && byUid("hermitsLamp").kind === "lamp" && byUid("hermitsNet").kind === null);
    check("staged: each record's own fields and no others", Object.keys(byUid("hermitsLamp")).join() === "uid,type,parent,at,by,on,name,kind,words" && Object.keys(byUid("hermitQ")).join() === "uid,type,parent,at,on,name,who,kind,newKind,people,difficulty");
    // One who is a creature new to the world (plan-new-creatures.md): its kind says whose it is, and its owner's text says what it is.
    {
        const crab = 'creature saltCrab like caveSpider { looks "a crab with a shell of glass"; hp 6 }', where = { area: "drownedChapel" }, why = { by: "a test" };
        const what = { name: "the crab in the font", who: "a crab as wide as a cart", kind: "saltCrab@crabQ", newKind: crab, difficulty: "hard" };
        Staging.stage(world, { id: "crabQ", type: "group", what, where, why });
        const told = gv.staged("drownedChapel").find(r => r.uid === "crabQ");
        check("staged: a creature new to the world, its kind its name and whose it is, with no field more and newKind null", told.kind === "saltCrab@crabQ" && told.newKind === null && Object.keys(told).join() === "uid,type,parent,name,who,kind,newKind,people,difficulty,many");
        check("abilities: its owner's text, whole; null for one promised who is like any other", gv.abilities(told.kind.split("@")[1]) === crab && gv.abilities("hermitQ") === null);
        refuses("bestow: from one who is a creature new to the world, which gives nothing", () => w.bestow(null, "player", "nightEyes", "crabQ"), "it has nothing");
        refuses("a group like any other owns no text", () => { Staging.stage(world, { id: "ratsQ", type: "group", what: { ...what, kind: "giant rat", newKind: null }, where, why }); gv.abilities("ratsQ"); }, "nor anyone promised");
        for (const [id, kind, is] of [["crabR", "saltCrab", "no owner"], ["crabR", "saltCrab@crabQ", "another's"], ["crab.R", "saltCrab@crab.R", "an owner with a dot"]]) {
            let said = null;
            try { Staging.stage(world, { id, type: "group", what: { ...what, kind }, where, why }); } catch (e) { said = e.message; }
            check(`a creature new to the world isn't promised, its kind with ${is}: ${said}`, said && said.includes("is its own: its kind is the name its text gives it") && !world.register[id]);
        }
        check("a creature's kind in plain words, new to the world or not", Staging.kindWords("saltCrab@crabQ") === "salt crab" && Staging.kindWords("avatar of Balgur") === "avatar of Balgur");
        delete world.register.crabQ;
        delete world.register.ratsQ;
    }
    const chapel = gv.area("drownedChapel");
    check(`area: an Area as the game builds it (${chapel.kind}, off ${chapel.from}, layer ${chapel.layer})`, chapel.id === "drownedChapel" && chapel.kind === "crypt" && chapel.settlement === null && Array.isArray(chapel.off));
    world.areaHash.chapelCrypt = { id: "chapelCrypt", name: "the crypt under the chapel", kind: "a bone well", from: "drownedChapel", shows: null, card: null, settlement: null, light: "dark" };
    check("area: the Areas that open off it, of any kind (a bone well)", gv.area("drownedChapel").off.includes("chapelCrypt") && gv.area("chapelCrypt").kind === "a bone well");
    delete world.areaHash.chapelCrypt;
    check("area: no largo for an Area that isn't one", gv.area("drownedChapel").largo === null);
    for (const role of ["actor", "author"]) {
        const r = context.Verbs.call(world, "staged", { area: "drownedChapel" }, role === "actor" ? { role, person: "jagna" } : { role });
        check(`staged: refused to the ${role}, for it tells what the traveller hasn't met`, !r.ok);
    }
    world.currentArea = "drownedChapel"; // the traveller comes there (Sim.travel calls Staging.enter)
    world.player.area = "drownedChapel";
    world.player.at = null; // in the open of it, as Sim.travel puts them
    Staging.enter(world, "drownedChapel");
    const hermitMade = world.find("hermitQ");
    check("enter: no one lives there, so the one promised is placed there, the secret they were made with in their mind, holding what was made for them", hermitMade && w.whereIs("hermitQ") === "drownedChapel" && hermitMade.mind.secrets.some(x => x.text === "you rang the bell") && w.has("hermitQ", "hermitsNet") && Staging.record(world, "hermitQ").real === hermitMade);
    check("enter: a thing promised lying there is made real there", world.find("oldBell").area === "drownedChapel" && world.find("oldBell").name === "the old bell");
    w.take("player", "oldBell");
    w.drop("player", "oldBell");
    check("taken and dropped in that Area, it lies there", w.whereIs("oldBell") === "drownedChapel" && !world.find("oldBell").holder);
    // As vox shows them (tools/natures.js, vox's Natures): a kind of a people is one of that people's cultures; a kind
    // with no mind yet is refused. Made where the traveller is, real at once.
    w.makePerson("archerQ", "a goblin archer at the ford", "drownedChapel", undefined, "goblin archer");
    const archer = world.find("archerQ");
    check(`makePerson: where the traveller is, real at once; a goblin archer is of a goblin culture (${archer && archer.culture.id}), shown by vox as its kind`, archer && Canon.culture(archer.culture.id).people === "goblins" && archer.entity === "goblin archer");
    const here = gv.residents("drownedChapel");
    check(`residents: the real people there now, as the game builds them (${here.map(r => r.id).join(", ")})`, here.some(r => r.id === "hermitQ" && r.job === "fisher") && here.some(r => r.id === "archerQ" && r.kind === "goblin archer" && r.people === "goblins") && !here.some(r => r.id === world.player.id));
    // What was promised and is real now is still told (vox's jn2): met, by name, where they stand; a thing till someone has it.
    const now = gv.staged("drownedChapel"), nowIs = id => now.find(r => r.uid === id);
    check("staged: one met is told still, by name, and what they hold and what lies there with them", nowIs("hermitQ") && nowIs("hermitQ").name === here.find(r => r.id === "hermitQ").name && nowIs("hermitQ").people === here.find(r => r.id === "hermitQ").people && nowIs("hermitsNet").parent === "hermitQ" && nowIs("oldBell").parent === "drownedChapel" && !JSON.stringify(now).includes("rang the bell"));
    check("staged: one met has the fields of one promised", Object.keys(nowIs("hermitQ")).join() === Object.keys(byUid("hermitQ")).join() && Object.keys(nowIs("oldBell")).join() === Object.keys(byUid("oldBell")).join());
    // What the game reports, by the verbs that do it: a kill vox saw is a fact, wherever the sim has them stand.
    w.makePerson("smugglerQ", "a smuggler in the chapel", "drownedChapel");
    w.make("smugglersKey", "smugglerQ", "the smuggler's key", undefined, "lamp");
    world.find("smugglerQ").at = world.siteList[0]; // out of the traveller's reach, as the sim has it (set apart by hand): vox judged reach in its world
    gv.fight("player", "smugglerQ", "kill");
    check("game: a kill reported is done, out of the sim's reach; what was promised they carried lies where they fell", gv.fate("smugglerQ") === "killed" && !world.find("smugglersKey").holder && world.find("smugglersKey").area === "drownedChapel");
    gv.take("player", "smugglersKey");
    check("game: the traveller took it up", w.has("player", "smugglersKey"));
    check("staged: neither the killed nor what someone took up is told", !gv.staged("drownedChapel").some(r => r.uid === "smugglerQ" || r.uid === "smugglersKey"));
    gv.drop("player", "smugglersKey");
    check("game: and put it down, where they stand", !w.has("player", "smugglersKey") && world.find("smugglersKey").area === "drownedChapel");
    world.player.area = null;
    world.currentArea = homeArea;
    refuses("take what lies in an Area the player isn't in", () => w.take("player", "oldBell"), "go to them first");
    refuses("makePerson: a kind with no mind yet", () => w.makePerson("ghoulQ", "a ghoul", "drownedChapel", undefined, "ghoul"), "has no mind yet");
    refuses("makePerson: a kind vox hasn't", () => w.makePerson("wyrmQ", "a glass wyrm", "drownedChapel", undefined, "glass wyrm"), "vox has no entity kind");	// a made-up kind: vox has gained ogres (20 Dec 2026)
    refuses("makePerson: a culture not of the kind's people", () => w.makePerson("archerR", "a goblin", "drownedChapel", undefined, "goblin", "saltmeadow"), "are humans");
    const asActor = context.Verbs.call(world, "makePerson", { person: "cousinQ", who: "Jagna's cousin, come to help", at: homeArea }, { role: "actor", person: "jagna" });
    check(`makePerson: an actor may send for someone, who comes to town${asActor.ok ? "" : ": " + asActor.refused}`, asActor.ok && world.find("cousinQ") && world.home.personList.find(x => x.id === "cousinQ"));
    // The register (staging.js, Staging.md): what was promised, staged or real; a move is a change of parent.
    Staging.stage(world, { id: "pBell", type: "thing", what: { name: "the sunk bell" }, where: { area: "drownedChapel" }, why: { by: "a test" } });
    check("stage: a thing promised beyond the traveller's Area lies where it was staged, and is nothing real", Staging.where(world, "pBell").area === "drownedChapel" && !world.find("pBell"));
    Staging.stage(world, { id: "pCup", type: "thing", what: { name: "a pewter cup" }, where: { holder: "hermitQ" }, why: { by: "a test" } });
    check("stage: with someone off stage beyond town, staged", Staging.where(world, "pCup").holder === "hermitQ" && !world.find("pCup"));
        Staging.stage(world, { id: "pPot", type: "thing", what: { name: "a cracked pot" }, where: { area: homeArea }, why: { by: "a test" } });
    check("stage: a thing may lie in any Area, a settlement's too: where the traveller is, real at once, in the open of it", w.whereIs("pPot") === homeArea && !world.find("pPot").holder && world.find("pPot").at === null);
    // Where a thing lies, said as Area, place and object (Ken, 22 Dec 2026: "at the work place of Bob, beside his smelter").
    const smithy = world.find("jagna").venue;
    w.make("pTongs", undefined, "a pair of tongs", homeArea, undefined, smithy.id, "the forge's quench tub");
    check("make: at a place of the Area, by an object in words: there, and its where says so", w.whereIs("pTongs") === smithy.id && Staging.where(world, "pTongs").by === "the forge's quench tub" && Staging.where(world, "pTongs").at === smithy.id);
    w.make("pChain", undefined, "a rusted chain", "drownedChapel", undefined, undefined, "the font");
    check("make: by an object in an Area with no settlement, staged with it", Staging.where(world, "pChain").by === "the font" && gv.staged("drownedChapel").some(r => r.uid === "pChain" && r.by === "the font" && r.at === null));
    refuses("make: at a place of another Area", () => w.make("pNail", undefined, "a nail", "drownedChapel", undefined, smithy.id), "is no place of");
    refuses("make: at without an area", () => w.make("pNail", "jagna", "a nail", undefined, undefined, smithy.id), "give the area too");
    // Spots, on and by an id (Ken, 22 Dec 2026, sp1-sp5): a spot made in the open of an Area where no one lives, things
    // and someone set down at it, on something; what lies beside a spot or a thing, by its id.
    check("surface: the verbs' list is Where.surfaces'", JSON.stringify(context.Verbs.typeHash.surface.schema.enum) === JSON.stringify(Object.keys(Where.surfaces)));
    w.makeSpot("chapelLedge", "drownedChapel", "a ledge high on the chapel's drowned wall");
    const ledge = world.find("chapelLedge");
    check("makeSpot: a spot in the open of an Area with no settlement, one of its places, in no building", ledge && ledge.area === "drownedChapel" && Where.placesOf(world, "drownedChapel").includes(ledge) && Where.building(ledge) === null);
    w.makeSpot("ledgeNiche", "drownedChapel", "a niche cut in the ledge's back wall", "chapelLedge");
    check("makeSpot: a spot in a spot, its Area the open spot's", Where.placeIn(world, "drownedChapel", "ledgeNiche").in === ledge);
    // The places of an Area, as the game reads them (vox's jn4): what at, by and household name.
    const chapelPlaces = gv.places("drownedChapel"), townPlaces = gv.places(homeArea);
    check("places: where no one lives, its spots, with what each is in, and in words", chapelPlaces.map(p => p.id).join() === "chapelLedge,ledgeNiche" && chapelPlaces.every(p => p.kind === "spot" && p.household === null) && chapelPlaces[1].in === "chapelLedge" && chapelPlaces[1].words === "a niche cut in the ledge's back wall");
    check("places: a town's workplaces by their kind, its homes, field and spots", townPlaces.find(p => p.id === smithy.id).kind === smithy.type.id && gv.residents(homeArea).every(r => (r.household === null || townPlaces.some(p => p.kind === "home" && p.household === r.household)) && (r.at === null || townPlaces.some(p => p.id === r.at))) && townPlaces.some(p => p.kind === "spot" && p.in));
    check("places: refused to an actor", !context.Verbs.call(world, "places", { area: homeArea }, { role: "actor", person: "jagna" }).ok);
    refuses("makeSpot: an id something has", () => w.makeSpot("chapelLedge", "drownedChapel", "another ledge"), "already has the id");
    refuses("makeSpot: in a place of another Area", () => w.makeSpot("forgeShelf", "drownedChapel", "a shelf", smithy.id), "is no place of");
    refuses("makeSpot: in Limbo, which no one reaches", () => w.makeSpot("limboShelf", "limbo", "a shelf"), "no Area has the id");
    w.make("pSkull", undefined, "a gilded skull", "drownedChapel", undefined, "chapelLedge", undefined, "floor");
    w.make("pCandle", undefined, "a black candle", "drownedChapel", undefined, undefined, "pSkull");
    check("make: at a spot, on its floor; and beside a promised thing, by its id", Staging.where(world, "pSkull").at === "chapelLedge" && Staging.where(world, "pSkull").on === "floor" && gv.staged("drownedChapel").some(r => r.uid === "pCandle" && r.by === "pSkull" && r.on === null));
    refuses("make: on something not on the list", () => w.make("pNail", undefined, "a nail", "drownedChapel", undefined, undefined, undefined, "niche"), "on: one of");
    refuses("make: by one word that is no spot or thing there", () => w.make("pNail", undefined, "a nail", "drownedChapel", undefined, undefined, "rafters"), "need more than one word");
    refuses("make: by a thing lying elsewhere", () => w.make("pNail", undefined, "a nail", homeArea, undefined, undefined, "pSkull"), "promised elsewhere");
    w.makePerson("lurkerQ", "a cave-lurker clinging high in the chapel", "drownedChapel", undefined, undefined, undefined, undefined, undefined, "ledgeNiche", "ceiling");
    check("makePerson: where no one lives, at a spot, on its ceiling; staged so", Staging.where(world, "lurkerQ").at === "ledgeNiche" && gv.staged("drownedChapel").some(r => r.uid === "lurkerQ" && r.at === "ledgeNiche" && r.on === "ceiling"));
    world.currentArea = "drownedChapel"; world.player.area = "drownedChapel"; world.player.at = null; // the traveller comes again
    Staging.enter(world, "drownedChapel");
    const lurker = world.find("lurkerQ"), skull = world.find("pSkull");
    check("enter: the one promised at a spot is set down there, on its ceiling; the thing at the spot on its floor, the candle beside it", lurker && lurker.at === world.find("ledgeNiche") && lurker.on === "ceiling" && skull.at === ledge && skull.on === "floor" && world.find("pCandle").by === "pSkull"
        && gv.residents("drownedChapel").some(r => r.id === "lurkerQ" && r.at === "ledgeNiche" && r.on === "ceiling"));
    check("staged: real now, each where it is, the candle beside the skull", gv.staged("drownedChapel").some(r => r.uid === "lurkerQ" && r.at === "ledgeNiche" && r.on === "ceiling") && gv.staged("drownedChapel").some(r => r.uid === "pSkull" && r.at === "chapelLedge" && r.on === "floor") && gv.staged("drownedChapel").find(r => r.uid === "pCandle").by === "pSkull");
    check("reach: a spot in the open is in no building, so within reach of the traveller in the open (sp1, sp4)", w.inReach("player", "lurkerQ") && w.inReach("player", "pSkull"));
    w.take("player", "pSkull");
    check("staged: beside a thing since taken, it lies beside nothing", gv.staged("drownedChapel").find(r => r.uid === "pCandle").by === null);
    w.drop("player", "pSkull");
    check("taken and dropped, it is where the traveller stands, on nothing said", skull.at === null && skull.on === null && skull.area === "drownedChapel");
    world.player.area = null; world.currentArea = homeArea;
    refuses("makePerson: a place in a settlement (where they are comes from their day)", () => w.makePerson("lurkerR", "a lurker", homeArea, undefined, undefined, undefined, undefined, undefined, smithy.id), "where someone is comes from their day");
    refuses("move: both a holder and an Area", () => w.move("pBell", "jagna", "drownedChapel"), "one of them");
    let threw = null;
    try { Staging.stage(world, { id: "pBell", type: "thing", what: { name: "a second bell" }, where: { area: "drownedChapel" }, why: { by: "a test" } }); } catch (e) { threw = e.message; }
    check("stage: an id promised already is refused", /promised by that id already/.test(threw || ""));
    Staging.stage(world, { id: "pLamp", type: "thing", what: { name: "a lamp" }, where: { holder: "jagna" }, why: { by: "a test" } });
    check("stage: with someone where the traveller is, real at once", w.has("jagna", "pLamp") && Staging.record(world, "pLamp").real === world.find("pLamp") && Staging.where(world, "pLamp").holder === "jagna");
    Staging.stage(world, { id: "pSpoon", type: "thing", what: { name: "a spoon", dropped: true }, where: { holder: "jagna" }, why: { by: "a test" } });
    Staging.stage(world, { id: "pNote", type: "thing", what: { name: "a note", words: "Meet me at the ford." }, where: { area: "drownedChapel" }, why: { by: "a test" } });
    check("staged: a thing's words, what is written on it", gv.staged("drownedChapel").find(x => x.uid === "pNote").words === "Meet me at the ford." && byUid("hermitsLamp").words === null);
    check("stage: dropped, set down by its holder where they stand", !world.find("pSpoon").holder && w.whereIs("pSpoon") === w.whereIs("jagna") && world.find("pSpoon").area === world.areaOf(world.find("jagna")));
    Staging.stage(world, { id: "pRing", type: "thing", what: { name: "a ring" }, where: { area: "drownedChapel" }, why: { by: "a test" } });
    w.move("pRing", "jagna");
    check("move: a staged thing moved to someone where the traveller is, made real in their hands", w.has("jagna", "pRing") && Staging.record(world, "pRing").real);
    w.move("pLamp", undefined, "drownedChapel");
    check("move: a real thing lies in the Area it moved to, its where read from it", w.whereIs("pLamp") === "drownedChapel" && !w.has("jagna", "pLamp") && Staging.where(world, "pLamp").area === "drownedChapel");
    w.move("pLamp", "player");
    check("move: and to a holder", w.has("player", "pLamp") && Staging.where(world, "pLamp").holder === "player");
    // A fixture (an item kind no one carries) is never held (at3).
    world.itemKinds["warning board"] = { id: "warning board", name: "warning board", brief: "a test's board", carried: false, use: "fixture" };
    threw = null;
    try { Staging.stage(world, { id: "pBoard", type: "thing", what: { name: "a board", kind: "warning board" }, where: { holder: "jagna" }, why: { by: "a test" } }); } catch (e) { threw = e.message; }
    check("stage: a fixture with someone is refused", /fixture/.test(threw || "") && !world.register.pBoard);
    Staging.stage(world, { id: "pBoard", type: "thing", what: { name: "a board", kind: "warning board" }, where: { area: world.areaOf(world.player) }, why: { by: "a test" } });
    refuses("take: a fixture", () => w.take("player", "pBoard"), "a fixture");
    refuses("move: a fixture to a holder", () => w.move("pBoard", "player"), "a fixture");
    w.move("pLamp", undefined, "drownedChapel"); // out of the traveller's hands again, for the checks below
    world.currentArea = "drownedChapel"; // the traveller comes there (Sim.travel calls Staging.enter)
    Staging.enter(world, "drownedChapel");
    check("enter: what was staged there, lying or with one there, is made real", !world.find("pBell").holder && world.find("pBell").area === "drownedChapel" && w.has("hermitQ", "pCup") && Staging.record(world, "pBell").real && Staging.record(world, "pCup").real);
    world.currentArea = homeArea;
    Staging.stage(world, { id: "pMob", type: "group", what: { name: "the skeletons", who: "skeletons, risen", kind: "skeleton", difficulty: "fair" }, where: { area: "drownedChapel" }, why: { by: "a test" } });
    refuses("move: a group to a holder", () => w.move("pMob", "jagna"), "only a thing is with someone");
    Staging.madeReal(world, "pMob", true);
    threw = null;
    try { Staging.where(world, "pMob"); } catch (e) { threw = e.message; }
    check("where: a group made real is vox's, and asking where it is is a loud error", /vox's/.test(threw || ""));
    refuses("move: a real group", () => w.move("pMob", undefined, homeArea), "vox's");
    // Everyone real is in an Area (World.areaOf): the placed where they were placed, those off stage in Limbo or their
    // home's place, the dead in Hades.
    const hermit = world.find("hermitQ");
    check("areaOf: one placed beyond town is in that Area, off stage", world.areaOf(hermit) === "drownedChapel" && hermit.offStage);
    const homeAway = world.awayList.list.find(p => p.household.away && !p.visit);
    const travelling = world.awayList.list.find(p => !p.household.away);
    check(`areaOf: kin off stage at home are in their home's place (${homeAway && world.areaOf(homeAway)})`, homeAway && world.areaOf(homeAway) === homeAway.household.away.place && /^at home in /.test(context.Visitors.whereAway(homeAway)));
    check(`areaOf: one of the town's away is in Limbo, travelling (${travelling && world.areaOf(travelling)})`, travelling && world.areaOf(travelling) === "limbo" && context.Visitors.whereAway(travelling) === "away, travelling" && world.area("limbo").name === "Limbo");
    // What is around one (Context.around, vox's purposes): in a crypt, its rooms, creatures and master, and who is promised there.
    Staging.stage(world, { id: "pBand", type: "group", what: { name: "the skeletons", who: "skeletons, risen", kind: "skeleton", difficulty: "hard" }, where: { area: "drownedChapel" }, why: { by: "a test" } });
    const around = context.Context.around(world, world.find("hermitQ")).text;
    check("around: in a crypt, vox's rooms, creatures and master, and the group promised there", /is the crypt/.test(around) && /tomb/.test(around) && /barrow lord/.test(around) && /the skeletons: skeletons, risen/.test(around));
    world.kill("cousinQ", "a test");
    check("areaOf: the dead are in Hades, the Area they died in kept (diedAt)", world.areaOf(world.find("cousinQ")) === "hades" && world.find("cousinQ").diedAt === homeArea);
    world.raise("cousinQ");
    check("areaOf: raised, back in town", world.areaOf(world.find("cousinQ")) === homeArea && !world.find("cousinQ").offStage);
    refuses("has: an id no thing has and no quest makes", () => w.has("player", "excaliburr"), "no quest makes it");
    const questMake = new context.VerbHandle(world, { role: "author", quest: "theKeepersSecret" });
    refuses("a quest makes only what its makes lists", () => questMake.make("trinket", "jagna"), "add makes: ['trinket']");
    Quest.Data.theKeepersSecret.makes = ["trinket"]; // for these checks only: removed below
    check("has: a thing a quest makes, not made yet, is carried by no one", w.has("player", "trinket") === false);
    questMake.make("trinket", "jagna");
    check("make: listed in makes, the quest makes it", w.has("jagna", "trinket"));
    delete Quest.Data.theKeepersSecret.makes;
    standBy("jagna"); // back where Jagna is, after the chapel
    w.drop("jagna", "mug");
    check("the player starts without the mug", w.has("player", "mug") === false);
    w.take("player", "mug");
    check("take: the player carries the mug", w.has("player", "mug") && world.player.inventory.length === 1);
    check("a carried thing is where its holder is", w.whereIs("mug") === w.whereIs("player"));
    w.give("player", "jagna", "mug");
    check("give: Jagna has it, the player doesn't", w.has("jagna", "mug") && !w.has("player", "mug") && world.player.inventory.length === 0);
    refuses("give what you don't carry", () => w.give("player", "jagna", "mug"), "player doesn't carry mug (jagna does)");
    refuses("take what someone carries", () => w.take("player", "mug"), "jagna carries mug");
    refuses("give to yourself", () => w.give("jagna", "jagna", "mug"), "already has it");
    refuses("a thing that doesn't exist", () => w.has("player", "excalibur"), "no thing has the id \"excalibur\"");
    w.drop("jagna", "mug");
    check("drop: no one carries it, and it lies where Jagna stands", !w.has("jagna", "mug") && w.whereIs("mug") === w.whereIs("jagna"));

    // Gold
    const jagnaSalt = w.salt("jagna");
    check("the player starts with 40 salt", w.salt("player") === 40);
    w.pay("player", "jagna", 10);
    check("pay: 10 salt moves", w.salt("player") === 30 && w.salt("jagna") === jagnaSalt + 10);
    refuses("pay more than you have", () => w.pay("player", "jagna", 1000), "player carries 30 salt, ");
    refuses("pay nothing", () => w.pay("player", "jagna", 0), "an amount is a whole number of measures of salt");
    refuses("pay part of a measure", () => w.pay("player", "jagna", 2.5), "an amount is a whole number of measures of salt");

    // An actor: Jagna's mind
    const actor = { role: "actor", person: "jagna" };
    const d = world.verbsFor(actor);
    d.take("mug");
    check("an actor acts as itself, without naming itself: take(thing)", w.has("jagna", "mug"));
    const asOther = Verbs.call(world, "give", { from: "player", to: "jagna", thing: "mug" }, actor);
    check(`an actor can't act as someone else: "${asOther.refused}"`, !asOther.ok && asOther.refused === "you can only give as yourself");
    const tooMany = Verbs.call(world, "pay", { to: "player", amount: 5, tip: 1 }, actor);
    check(`an argument the verb doesn't take is refused: "${tooMany.refused}"`, !tooMany.ok && tooMany.refused.includes("pay takes to, amount; not \"tip\""));
    const missing = Verbs.call(world, "pay", { to: "player" }, actor);
    check(`a missing argument is refused: "${missing.refused}"`, !missing.ok && missing.refused === "pay needs amount (number)");
    const noVerb = Verbs.call(world, "fly", {}, actor);
    check(`a verb that doesn't exist is refused: "${noVerb.refused}"`, !noVerb.ok && noVerb.refused.includes("help('verbs')"));
    check("Verbs.can says yes without doing it", Verbs.can(world, "give", { to: "player", thing: "mug" }, actor) === null && w.has("jagna", "mug"));
    check("as a tool call, a refusal is data, not a throw", Verbs.call(world, "pay", { to: "player", amount: 100000 }, actor).ok === false);

    // Moving
    refuses("the player can't be sent", () => w.goTo("player", "innBedroom"), "the player moves themselves");
    const p = world.verbsFor({ role: "actor", person: "player" });
    p.goTo("innBedroom");
    let walked = 0;
    while (!w.isAt("player", "innBedroom") && walked < 6 * 60) { sim.step(1000); walked++; }
    check(`the player sends themselves: walked to the bedroom in ${walked} game minutes`, w.isAt("player", "innBedroom"));
    p.resume();
    refuses("resume with no goTo", () => w.resume("jagna"), "already following their routine");
    w.goTo("jagna", "innBedroom");
    let minutes = 0;
    while (!w.isAt("jagna", "innBedroom") && minutes < 6 * 60) { sim.step(1000); minutes++; }
    check(`goTo: Jagna walked to the bedroom in ${minutes} game minutes, and stays`, w.isAt("jagna", "innBedroom"));
    for (let i = 0; i < 60; i++) sim.step(1000);
    check("an hour later she is still there", w.isAt("jagna", "innBedroom"));
    check(`doing: sent by goTo, she is on an errand: ${JSON.stringify(w.doing("jagna"))}`, w.doing("jagna").activity === "errand" && w.doing("jagna").at === "innBedroom");
    w.resume("jagna");
    check("resume: back to her routine", world.find("jagna").destination === null);
    sim.step(1000);
    const routineDoing = w.doing("jagna");
    check(`doing: by her routine, ${JSON.stringify(routineDoing)}`, routineDoing.activity !== "errand" && typeof routineDoing.until === "number" && typeof routineDoing.at === "string");
    check(`doing: the player, standing, is idle: ${JSON.stringify(w.doing("player"))}`, w.doing("player").activity === "idle");
    const mood = w.mood("jagna");
    check(`mood: ${JSON.stringify(mood)}`, mood.mood >= 0 && mood.mood <= 100 && typeof mood.word === "string" && mood.needs.food >= 0);
    const mind = world.find("jagna").mind;
    let factErr = null;
    try { mind.write("role", {}, "actor"); } catch (e) { factErr = e; }
    check("the mind: a fact (her role) can't be written there", factErr && /read from the sim/.test(factErr.message));
    let actorErr = null;
    try { mind.write("traits", ["brave"], "actor"); } catch (e) { actorErr = e; }
    check("the mind: an actor can't write the author's parts (traits)", actorErr && /can't write Traits/.test(actorErr.message));
    mind.think("test", "a test thought", 10, 1, "actor");
    check("the mind: an actor's thought moves the mood", w.mood("jagna").mood === Math.min(100, mood.mood + 10));

    // Speech
    w.say("jagna", "Welcome to the Pod Stropnikiem.", "player");
    check("say: the sim tells whoever listens", said.length === 1 && said[0].who === "jagna" && said[0].to === "player");
    refuses("say to yourself", () => w.say("jagna", "Hm.", "jagna"), "talking to oneself");
    refuses("say nothing", () => w.say("jagna", "  "), "text is a string of 1 to 1000 characters");

    // People
    const parent = community.personList.list.find(p => p.isAlive && p.childList.length && p.childList.some(c => c.isAlive));
    const child = parent.childList.find(c => c.isAlive);
    check(`relation: ${parent.id} is ${child.id}'s ${parent.isMale ? "father" : "mother"}`, w.relation(child.id, parent.id) === (parent.isMale ? "father" : "mother"));
    check("relation: and the child is their child", w.relation(parent.id, child.id) === "child");
    check("relation: oneself", w.relation("player", "player") === "self");
    const dead = community.ancestorList.list[0];
    check(`the dead keep their ids: ${dead.id} is not alive`, w.isAlive(dead.id) === false);
    refuses("the dead can't act", () => w.say(dead.id, "Boo."), "is dead");
    check(`job: Jagna is a ${w.job("jagna")}`, typeof w.job("jagna") === "string");
    const t = w.time();
    check(`time: day ${t.day}, ${t.hour}:${String(t.minute).padStart(2, "0")}`, t.day === sim.clock.day && t.hour === sim.clock.hour);
    check(`name, age, gender: ${w.name("jagna")}, ${w.age("jagna")}, ${w.gender("jagna")}`, w.name("jagna").startsWith("Jagna") && w.age("jagna") >= 18 && w.gender("jagna") === "female");
    check(`skill: Dobromir is ${w.skill("dobromir")}`, ["unskilled", "skilled", "excellent", "epic"].includes(w.skill("dobromir")));
    refuses("a child has no skill to ask about", () => w.skill(child.isMinor ? child.id : community.personList.list.find(x => x.isMinor && x.isAlive).id), "has no trade");

    // Doors
    check("the door to Jagna's room starts open", w.isOpen("jagnasRoomDoor") === true);
    w.close("player", "jagnasRoomDoor");
    check("close: now it is shut", w.isOpen("jagnasRoomDoor") === false);
    refuses("close what is shut", () => w.close("player", "jagnasRoomDoor"), "closed already");
    w.open("player", "jagnasRoomDoor");
    refuses("a mug doesn't open", () => w.open("player", "mug"), "doesn't open or close");

    // Rolls
    standBy("jarosz");
    const rolled = w.persuade("player", "jarosz", 50);
    const rollEntry = world.verbLog[world.verbLog.length - 1];
    check(`persuade: rolled ${rolled}, and the roll is recorded`, typeof rolled === "boolean" && rollEntry.verb === "persuade" && rollEntry.result === rolled);
    check("difficulty 0 always works, 100 never", w.persuade("player", "jarosz", 0) === true && w.persuade("player", "jarosz", 100) === false);

    // Quests: where they stand, and setStage's rules
    check("quest: the Keeper's quest is running at stage 0", JSON.stringify(w.quest("theKeepersSecret")) === JSON.stringify({ stage: 0, status: "running" }));
    refuses("a stage the quest doesn't have", () => w.setStage("theKeepersSecret", 15), "has no stage 15");
    refuses("a stage whose when doesn't hold", () => w.setStage("theKeepersSecret", 20), "when doesn't hold");
    const asJagna = Verbs.call(world, "setStage", { quest: "theKeepersSecret", stage: 10 }, actor);
    check(`an actor sets only the stages that name it in setBy: "${asJagna.refused}"`, !asJagna.ok && asJagna.refused.includes("may set"));
    w.setStage("theKeepersSecret", 10);
    // The player and Jagna may both be in the bedroom from the walks above: then stage 20 holds at once.
    check(`setStage: the Keeper's quest moved on to ${w.quest("theKeepersSecret").stage}`, w.quest("theKeepersSecret").stage >= 10);
    refuses("stages stick", () => w.setStage("theKeepersSecret", 10), "stages stick");
    const ask = new context.VerbHandle(world, { role: "author", quest: "theKeepersSecret" }, true);
    let askErr = null;
    try { ask.pay("player", "jagna", 1); } catch (e) { askErr = e; }
    check("a condition's handle may only ask: an action there throws", askErr && /only asks/.test(askErr.message));

    // The manual and the typed files
    check("help() lists the topics", w.help().startsWith("Help topics:"));
    check("help('give') for an actor leaves the actor out", d.help("give").startsWith("give(to: PersonId, thing: ThingId): void") && d.help("give").includes("You are from."));
    refuses("help on nothing", () => w.help("flying"), "no help topic \"flying\"");
    const dts = Verbs.declarations("author");
    check("verbs.d.ts declares every verb of the author's", Object.values(Verbs.hash).filter(x => x.callers.includes("author")).every(x => dts.includes(`    ${x.id}(`)));
    check("the actor's file leaves the actor out", Verbs.declarations("actor").includes("give(to: PersonId, thing: ThingId): void;"));
    const giveTool = Verbs.toolSchemas("actor").find(tool => tool.name === "give");
    check("the actor's give tool takes to and thing", JSON.stringify(giveTool.input_schema.required) === JSON.stringify(["to", "thing"]));

    // A second settlement, in an Area of its own (World, Sim.settle): a camp of a culture with a kit. Its people are
    // found from the town, are out of the town's reach, die and rise in their own settlement; it ticks only when it
    // is the current Area or the last.
    const { SettlementKindHash } = context;
    const camp = sim.settle("testCamp", { culture: "saltmeadow", kind: "camp", population: 12, fortune: Canon.fortunes[0], seed: 7 });
    const campers = camp.personList.list;
    check(`a camp built in its own Area (${campers.length} people, minds rolled), the town still current`, campers.length >= 8 && campers.every(p => p.mind && p.mind.traits.length) && world.community !== camp && world.ticking.length === 1);
    check("the camp has only a camp's workplaces", camp.venueList.list.every(x => SettlementKindHash.camp.venues.includes(x.type.id)));
    const camper = campers.find(p => !p.isMinor);
    check("someone in the camp is found from anywhere, and is out of the town's reach", world.find(camper.id) === camper && !w.inReach("jagna", camper.id));
    world.kill(camper.id, "a test");
    check("killed in the camp: among the camp's dead", camp.ancestorList.find(p => p === camper) && !w.isAlive(camper.id));
    world.raise(camper.id);
    world.currentArea = "testCamp";
    world.lastArea = homeArea;
    check("raised; with the camp current and the town last, both tick", w.isAlive(camper.id) && world.community === camp && world.ticking.length === 2);
    // Moving between settlements (moveIn to a home in another): a townsman goes to live in the camp, at a job it has.
    const mover = community.personList.list.find(o => o.isAlive && o !== world.player && !o.isMinor && !o.spouse && o.id !== "jagna" && !world.plot().get(o.id));
    const campHome = camp.householdList.list[0], campJob = Object.keys(camp.venueList.list.find(x => x.type.jobTypeHash).type.jobTypeHash).find(j => !JobTypeHash[j].isChild);
    refuses("a job the camp has no work for", () => w.moveIn(mover.id, campHome.id, Object.keys(JobTypeHash).find(j => JobTypeHash[j].isJobType && !JobTypeHash[j].isChild && !camp.venueList.find(x => x.type === JobTypeHash[j].venueType))), "has no");
    w.moveIn(mover.id, campHome.id, campJob);
    check(`moveIn to another settlement: ${mover.id} lives in the camp, a ${campJob} at its ${mover.venue.type.id}, one of its people and none of the town's`, mover.community === camp && camp.personList.find(o => o === mover) && !community.personList.find(o => o === mover) && mover.household === campHome && mover.venue && camp.venueList.find(x => x === mover.venue));
    for (let i = 0; i < 6; i++) sim.step(60 * 1000);
    world.currentArea = homeArea;
    world.lastArea = null;

    // The record, and save and load
    const log = world.verbLog;
    check(`every action and refusal is recorded (${log.length} entries)`, log.some(e => e.verb === "give" && !e.refused) && log.some(e => e.by === "jagna" && e.refused === "you can only give as yourself"));
    const text = sim.save();
    const loaded = Sim.load(text);
    check("save and load keep who carries what, the salt and the record", loaded.world.verbs.has("jagna", "mug") && loaded.world.verbs.salt("player") === 30 && loaded.world.verbLog.length === log.length && loaded.save() === text);

    // The menu's acts as verbs (Ken, 13 Dec 2026: "nothing on the menu seems like it is not a verb"), and a test's
    // verbs, which happen unilaterally. Areas for travel: the town and a test wilds, with a beast promised there.
    const pv = world.verbsFor({ role: "actor", person: "player" }), test = world.verbsFor({ role: "test" });
    const jv = world.verbsFor({ role: "actor", person: "jagna" });
    world.areaHash.testWilds = { id: "testWilds", name: "the test wilds", kind: "cave", from: null, shows: null, card: null, settlement: null, light: "dark" };
    Staging.stage(world, { id: "fBeast", type: "group", what: { name: "the Beast", who: "a beast of the wilds", kind: "cave bear", many: false, culture: null, difficulty: "hard" }, where: { area: "testWilds" }, why: { by: "a test" } });
    const hour = () => { const t = w.time(); return t.day * 24 + t.hour; };
    let h = hour();
    pv.wait(2);
    check("wait: two hours pass", hour() === h + 2);
    refuses("someone else can't make time pass", () => jv.wait(1), "only the traveller makes time pass");
    standBy("jagna");
    jv.follow("player");
    check("follow: Jagna goes along with the traveller", world.find("jagna").following === "player");
    refuses("follow twice", () => w.follow("jagna", "player"), "already follows");
    refuses("fight a group from another Area", () => pv.fight("fBeast", "kill"), "not here");
    check("fate: one promised and not fought stands as it was", w.fate("fBeast") === null && w.fate("jagna") === null);
    refuses("the fate of no one", () => w.fate("nobodyQ"), "no person, group or thing");
    // Presence (world.presence; the verb meet): whom the traveller is with, the last they talked with, till a journey.
    w.meet("jagna");
    const met = world.presence;
    check("meet: the traveller is with Jagna, since now", met.with === "jagna" && met.since.hour === hour() % 24);
    w.meet("jagna");
    check("meet: again, since when they first met", world.presence === met);
    refuses("meet: the traveller themselves", () => w.meet("player"), "always with themselves");
    refuses("meet: one in another Area", () => w.meet("hermitQ"), "not where the traveller is");
    h = hour();
    pv.travel("testWilds");
    check("travel: with no one after a journey", world.presence === null);
    check("travel: the traveller and Jagna are in the wilds, its 8 hours passed, the wilds current and the town last", world.currentArea === "testWilds" && world.lastArea === homeArea && world.player.area === "testWilds" && world.find("jagna").area === "testWilds" && hour() === h + 8);
    refuses("travel where one is", () => pv.travel("testWilds"), "already at the test wilds");
    refuses("only the traveller travels", () => jv.travel(homeArea), "only the traveller travels");
    check("in the wilds, Jagna is still in the traveller's reach", w.inReach("player", "jagna"));
    pv.fight("fBeast", "flee");
    check("fight: fled from, the beast there stands as it was", w.fate("fBeast") === null);
    pv.fight("fBeast", "subdue");
    check("fight: subdued, it is at the traveller's mercy", w.fate("fBeast") === "subdued");
    check("isAt an Area: the traveller is in it, and in no place of the town", w.isAt("player", world.currentArea) && !w.isAt("player", homeArea) && !w.isAt("player", community.venueList.list[0].id));
    refuses("subdue one subdued", () => pv.fight("fBeast", "subdue"), "subdued already");
    pv.fight("fBeast", "kill");
    check("fight: one subdued may still be killed", w.fate("fBeast") === "killed");
    refuses("fight the dead beast", () => pv.fight("fBeast", "kill"), "is dead");
    pv.fight("jagna", "subdue");
    check("fight: a person subdued lives, and is at the traveller's mercy", w.fate("jagna") === "subdued" && w.isAlive("jagna"));
    refuses("one subdued can't fight", () => jv.fight("player", "kill"), "can't fight");
    world.find("jagna").subdued = false; // well again, for the tests after
    pv.travel(homeArea);
    w.resume("jagna");
    check("travelled back, and resume: Jagna homeArea, following no one", world.currentArea === homeArea && !world.player.area && !world.find("jagna").area && !world.find("jagna").following);
    // A fear the world can see met: in the dark, one who fears it is too frightened to talk as they would (MindTables.fears).
    const hadFear = world.find("jagna").mind.fear;
    if (hadFear) w.changeMind("jagna", "fear", undefined, hadFear);
    w.changeMind("jagna", "fear", "the dark");
    refuses("one fear at most", () => w.changeMind("jagna", "fear", "fire"), "one fear at most");
    refuses("a fear the world doesn't know", () => w.changeMind("jagna", "fear", "spiders", "the dark"), "the world knows");
    jv.follow("player");
    pv.travel("testWilds");
    check("travel: Jagna, who fears the dark, follows into the dark wilds, and there is too frightened to talk as she would", world.find("jagna").area === "testWilds" && /too frightened/.test(context.Context.fearNow(world, world.find("jagna"))));
    pv.travel(homeArea);
    w.resume("jagna");
    w.changeMind("jagna", "fear", undefined, "the dark");
    check("changeMind: Jagna overcomes her fear", world.find("jagna").mind.fear === null);
    // Hirelings (hirelings.js): one of the town's regulars, hired for its price, following, dismissed.
    const hl = community.personList.list.find(x => x.hireling && !x.visit);
    standBy(hl.id);
    world.player.salt = Math.max(world.player.salt, 3);
    refuses("dismiss one not hired", () => pv.dismiss(hl.id), "isn't a hireling the traveller hired");
    refuses("hire one who is no hireling", () => pv.hire("jagna"), "is no hireling");
    const salt0 = world.player.salt;
    pv.hire(hl.id);
    check(`hire: ${w.name(hl.id)}, ${context.Hirelings.legacyWords(hl.hireling.legacy)}, follows the traveller for ${Canon_.salt(context.Hirelings.price)}`, hl.following === "player" && hl.hireling.hired && world.player.salt === salt0 - context.Hirelings.price);
    refuses("hire twice", () => pv.hire(hl.id), "hired already");
    refuses("only the traveller hires", () => jv.hire(hl.id), "only the traveller hires");
    pv.dismiss(hl.id);
    check("dismiss: they follow no one, at home in the town, for hire again", !hl.following && !hl.hireling.hired && !hl.area);
    // Things: craft, trade, acquire.
    standBy("jagna");
    jv.craft("crowbar", "an iron crowbar");
    check("craft: Jagna holds the crowbar she made", w.has("jagna", "crowbar") && world.find("crowbar").name === "an iron crowbar");
    refuses("sell what one doesn't carry", () => pv.trade("jagna", 4, undefined, "crowbar"), "doesn't carry crowbar");
    let salt = w.salt("player"), hers = w.salt("jagna");
    pv.acquire("crowbar", "buy");
    check("acquire: the traveller gets the crowbar from Jagna (bought, as chosen)", w.has("player", "crowbar"));
    pv.trade("jagna", 4, undefined, "crowbar");
    check("trade: sold back to her for the 4 agreed", w.has("jagna", "crowbar") && w.salt("player") === salt + 4 && w.salt("jagna") === hers - 4);
    pv.trade("jagna", 2, "a wooden spoon");
    const spoon = world.itemList.list.find(t => t.name === "a wooden spoon");
    check("trade: bought what she makes, for 2: made, and carried", spoon && spoon.holder === world.player && w.salt("player") === salt + 2);
    refuses("buy for more than one has", () => pv.trade("jagna", 1000, "a house"), "carries");
    // Tomes (tomes.js): a quest's reward.
    w.makeTome("player", "netBook", "fisher", 2);
    check("makeTome: the traveller holds Fisher II", w.has("player", "netBook") && world.find("netBook").name === "Fisher II" && world.find("netBook").tome.level === 2);
    refuses("a tome of a trade no tome teaches", () => w.makeTome("player", "bumBook", "bum", 1), "no tome teaches");
    refuses("a tome of level 4", () => w.makeTome("player", "bigBook", "fisher", 4), "1, 2 or 3");
    refuses("an actor makes no tome", () => pv.makeTome("player", "myBook", "fisher", 1), "not a verb for an actor");
    // Fights with people: plot armour is the sim's (World.plot); the dead rise.
    const foe = community.personList.list.find(o => o.isAlive && o !== world.player && !o.isMinor && !world.plot().get(o.id) && o.id !== "jagna");
    standBy(foe.id);
    pv.fight(foe.id, "kill");
    check(`fight: ${foe.id} killed by the traveller`, !w.isAlive(foe.id) && world.find(foe.id).death === "killed by the traveller");
    refuses("fight the dead", () => pv.fight(foe.id, "subdue"), "is dead");
    refuses("the traveller can't raise the dead, without a test", () => pv.raise(foe.id), "not a verb for an actor");
    test.raise(foe.id);
    check("a test raises them", w.isAlive(foe.id));
    // Legacies: taken up at level 1; a test sets the level, 0 taking it away.
    w.gainLegacy("player", "airMage");
    check("gainLegacy: the traveller is an air mage, at level 1", w.legacyLevel("player", "airMage") === 1);
    refuses("gainLegacy twice", () => w.gainLegacy("player", "airMage"), "already airMage");
    refuses("setLegacyLevel is a test's only", () => w.setLegacyLevel("player", "airMage", 3), "not a verb for the sim");
    test.setLegacyLevel("player", "airMage", 3);
    check("a test sets the level to 3", w.legacyLevel("player", "airMage") === 3);
    test.setLegacyLevel("player", "airMage", 0);
    check("and 0 takes it away", w.legacyLevel("player", "airMage") === 0 && !world.playerRecord.legacies.airMage);
    // The deeds a quest may need (QuestTypes.deeds): a feeling, a mind, a job, an office, a marriage, a home.
    const grown = community.personList.list.filter(o => o.isAlive && o !== world.player && !o.isMinor);
    const [fa, fb] = grown.filter(o => o.id !== "jagna");
    const before = w.feeling(fa.id, fb.id);
    w.feel(fa.id, fb.id, -40, "took my side of the field");
    check(`feel: ${fa.id} feels 40 colder about ${fb.id}, with why`, w.feeling(fa.id, fb.id) === Math.max(-100, before - 40) && fa.mind.relationships[fb.id].reasons.includes("took my side of the field"));
    refuses("feel about oneself", () => w.feel(fa.id, fa.id, 10, "pride"), "about oneself");
    refuses("feel by nothing", () => w.feel(fa.id, fb.id, 0, "nothing"), "not 0");
    refuses("the traveller's feelings are the player's", () => w.feel("player", fa.id, 10, "fond"), "player's own");
    w.changeMind(fa.id, "opinions", "the sea: a road, not a wall");
    check("changeMind: an opinion added", fa.mind.opinions["the sea"] === "a road, not a wall");
    w.changeMind(fa.id, "opinions", undefined, "the sea");
    check("changeMind: and dropped", !("the sea" in fa.mind.opinions));
    w.changeMind(fa.id, "opinions", "the sea: a wall");
    w.changeMind(fa.id, "opinions", undefined, "the sea: a wall");
    check("changeMind: an opinion dropped as it is shown, topic: stance", !("the sea" in fa.mind.opinions));
    w.changeMind(fa.id, "goals", "see the Underlake");
    check("changeMind: a goal added", fa.mind.goals.includes("see the Underlake"));
    w.changeMind(fa.id, "limits", "won't fish on a feast day", undefined);
    check("changeMind: a limit added", fa.mind.limits.includes("won't fish on a feast day"));
    refuses("changeMind with nothing", () => w.changeMind(fa.id, "goals"), "add, what to remove");
    refuses("changeMind dropping what isn't there", () => w.changeMind(fa.id, "goals", undefined, "fly"), "has no goal \"fly\"");
    refuses("an opinion without its topic", () => w.changeMind(fa.id, "opinions", "it's fine"), "topic: stance");
    refuses("a mind's facts aren't changeMind's", () => w.changeMind(fa.id, "traits", "brave"), "opinions, goals, limits or fear");
    const jobs = [...new Set(community.venueList.list.flatMap(ven => Object.keys(ven.type.jobTypeHash || {})))].filter(j => !JobTypeHash[j].isChild && j !== fa.jobType.id);
    const was = fa.venue;
    w.takeUpJob(fa.id, jobs[0]);
    check(`takeUpJob: ${fa.id} is now a ${jobs[0]}, at a ${fa.venue.type.id}, and works at the old place no more`, w.job(fa.id).length && fa.jobType.id === jobs[0] && fa.venue.workerHash.hash[fa.id] && (!was || was === fa.venue || !was.workerHash.hash[fa.id]));
    refuses("takeUpJob twice", () => w.takeUpJob(fa.id, jobs[0]), "already");
    refuses("a job no settlement here has a place for", () => w.takeUpJob(fa.id, Object.keys(JobTypeHash).find(j => JobTypeHash[j].isJobType && !JobTypeHash[j].isChild && !community.venueList.find(ven => ven.type === JobTypeHash[j].venueType))), "has no");
    refuses("no such job", () => w.takeUpJob(fa.id, "astronaut"), "no job");
    world.officeHash.headman = null; // a town without its story has no offices: a test gives it one
    w.appoint(fb.id, fa.id, "headman");
    check(`appoint: ${fa.id} is headman, and the town's words say so`, w.officeHolder("headman") === fa.id);
    refuses("appoint twice", () => w.appoint(fb.id, fa.id, "headman"), "already");
    refuses("no such office", () => w.appoint(fb.id, fa.id, "pope"), "no office");
    const single = grown.filter(o => !o.spouse && o.age >= o.culture.marryingAge);
    const pair = single.flatMap(x => single.filter(y => y !== x && x.mother !== y && y.mother !== x && !x.isSiblingOf(y)).map(y => [x, y]))[0];
    if (!pair) throw new Error("verbs test: seed 42's town has no two unmarried grown-ups who aren't kin, to marry");
    const [m1, m2] = pair, home = m1.household, theirs = m2.household, ids = [home.id, theirs.id];
    w.marry(m1.id, m2.id);
    check(`marry: ${m1.id} and ${m2.id} are married, and ${m2.id} lives in ${home.id}; both homes keep their ids`, w.relation(m1.id, m2.id) === "spouse" && m2.household === home && home.id === ids[0] && theirs.id === ids[1]);
    refuses("marry the married", () => w.marry(m2.id, fa.id === m1.id ? fb.id : fa.id), "is married");
    refuses("the traveller can't marry, yet", () => w.marry("player", m1.id), "traveller");
    w.moveIn(m2.id, theirs.id);
    check(`moveIn: ${m2.id} goes back to ${theirs.id}`, m2.household === theirs && !home.memberList.includes(m2));
    refuses("moveIn where one lives", () => w.moveIn(m2.id, theirs.id), "already");
    const kids = community.personList.list.filter(o => o.isAlive && o.father && o.father.spouse === o.mother);
    refuses("marry while married", () => w.marry(m1.id, fa.id === m1.id ? fb.id : fa.id), "is married");
    w.separate(m1.id);
    check(`separate: ${m1.id} and ${m2.id} are married no more; children keep their fathers`, !m1.spouse && !m2.spouse && kids.every(k => k.father));
    refuses("separate the unmarried", () => w.separate(m1.id), "isn't married");
    w.marry(m1.id, m2.id);
    check("marry again, after parting", w.relation(m1.id, m2.id) === "spouse");
    w.giveUpHabit(fa.id, "drink");
    const drinks = () => [...Array(24).keys()].some(hh => Routine_.at(fa, w.time().day, hh).pkg.do === "drink");
    check(`giveUpHabit: ${fa.id} never drinks now, in any hour of the day`, !drinks());
    refuses("give up a habit twice", () => w.giveUpHabit(fa.id, "drink"), "already");
    w.takeUpHabit(fa.id, "pray");
    check(`takeUpHabit: ${fa.id} prays when they took their ease`, [...Array(24).keys()].some(hh => Routine_.at(fa, w.time().day, hh).pkg.do === "pray"));
    refuses("no such habit", () => w.takeUpHabit(fa.id, "juggle"), "a habit is one of");
    const guild = Canon_.World.guilds[0].id;
    w.joinGuild("player", guild);
    check(`joinGuild: the traveller belongs to ${guild}`, w.members(guild).includes("player"));
    refuses("join twice", () => w.joinGuild("player", guild), "already");
    w.leaveGuild("player", guild);
    check("leaveGuild: and leaves it", !w.members(guild).includes("player"));
    refuses("leave what one isn't in", () => w.leaveGuild("player", guild), "doesn't belong");
    // A goal the sim can tell has come true (MindTables.goals, met): remembered, and another drawn in its place.
    const gname = Canon_.World.guilds[0].name, jm = world.find("jagna").mind, had = jm.goals.length;
    w.changeMind("jagna", "goals", `join ${gname}`);
    w.joinGuild("jagna", guild);
    check(`a goal come true: Jagna, who wanted to join ${gname}, remembers it, and wants something else now`, !jm.goals.includes(`join ${gname}`) && jm.goals.length >= had && jm.memory.some(x => x.text.includes(`to join ${gname}`)));

    check(`measure: 10 salt is said "${w.measure(10)}"`, /10/.test(w.measure(10)));
    refuses("markQuestDone on a town without cards", () => test.markQuestDone(0), "no quest card 0");

    // A test's verb happens unilaterally: its check is skipped.
    test.give("jagna", "player", "crowbar");
    check("a test's give happens even out of reach and unasked", w.has("player", "crowbar"));

    testReports({ sim, world, check, refuses });

    // Every verb is tried here (Ken, 15 Dec 2026: "do we have a micro test for each verb?"): each is called in this file.
    const me = fs.readFileSync(__filename, "utf8");
    const untried = Object.keys(Verbs.hash).filter(id => !new RegExp(`\\.${id}\\(`).test(me));
    check(`every verb is tried in this test${untried.length ? `; not: ${untried.join(", ")}` : ""}`, !untried.length);
    console.log(`Verb test passed: ${checks} checks on ${Object.keys(Verbs.hash).length} verbs.`);
}

// What the game says happened (the verb happened; reports.js; plan-reports.md), on the same town: deaths by anyone or no one,
// a group killed down to none, things gone for good, and each refusal, after which the world is just as it was.
function testReports({ sim, world, check, refuses }) {
    const { Sim, Staging, Reports, Canon, Tomes, Where, JobTypeHash } = context;
    const w = world.verbs, gv = world.verbsFor({ role: "game" }), me = world.player, home = world.homeArea, wilds = "drownedChapel";
    const now = () => { const t = w.time(); return { day: t.day, hour: t.hour }; };
    const noun = (uid, kind, name = kind) => ({ id: 7, uid, kind, name });
    const report = (word, on, more = {}) => ({ word, by: null, on: typeof on === "string" ? noun(on, "human") : on, with: null, how: null, n: 1, area: null, time: now(), left: null, ...more });
    const mine = noun(me.id, "human", "you"), rat = noun(null, "giant rat");
    const goTo = id => { world.lastArea = world.currentArea; world.currentArea = id; me.area = id === home ? null : id; me.at = null; Staging.enter(world, id); };
    const folk = () => world.home.personList.list.filter(p => p.isAlive && p !== me && !p.isMinor && !p.visit && !p.hireling && !world.plot().get(p.id) && !Object.values(world.questList).some(r => r.alias && Object.values(r.alias).includes(p.id)));

    // Deaths of one: by no one, by one of the town, by a beast, by the traveller.
    const [one, two, three, four, holder] = folk();
    const letter = Staging.stage(world, { id: "rLetter", type: "thing", what: { name: "a sealed letter" }, where: { holder: one.id }, why: { by: "a test" } });
    const at = one.at;
    gv.happened(report("kill", one.id, { how: "fall", area: home }));
    check("happened: one who fell is dead, by no one", gv.fate(one.id) === "killed" && world.find(one.id).death === "died (fall)" && one.diedAt === home);
    check("happened: what they carried of the sim's lies where they fell", !letter.real.holder && letter.real.area === home && letter.real.at === at);
    gv.happened(report("kill", two.id, { by: noun(three.id, "human"), with: noun(null, "axe"), how: "slash", area: home }));
    check("happened: one killed by another of the town", two.death === `killed by ${w.name(three.id)} with an axe (slash)`);
    Staging.stage(world, { id: "rRing", type: "thing", what: { name: "a ring" }, where: { holder: three.id }, why: { by: "a test" } });
    gv.happened(report("kill", three.id, { by: noun(null, "cave bear"), area: wilds }));
    check("happened: killed in an Area the traveller isn't in, and the sim didn't have them in: there, and what they carried with them, at no place of it", three.death === "killed by a cave bear" && three.diedAt === wilds && gv.whereIs("rRing") === wilds && world.find("rRing").at === null);
    gv.happened(report("kill", four.id, { by: mine, with: noun("rLetter", "letter", "it"), area: home }));
    check("happened: killed by the traveller", four.death === "killed by the traveller with it");
    world.raise(four.id);
    check("raised, one lives again", gv.fate(four.id) === null);
    const before = sim.save().length;
    gv.happened(report("kill", rat, { by: mine }));
    check("happened: a creature of the game's own: nothing of the sim's changes but its log", sim.save().length > before && world.verbLog.pop().verb === "happened" && sim.save().length === before);

    // A group with minds, one of whom has stepped forward: killed one at a time, and the last with whoever is left.
    goTo(wilds);
    const c = Canon.culture(Canon.culturesAway(Canon.Data.town)[0].id);
    const group = id => Staging.stage(world, { id, type: "group", what: { name: "the band", who: "five with grudges", kind: "cutthroat", many: true, wants: "You want to be left alone.", culture: c.id, job: "bum", difficulty: "fair", role: "foe" }, where: { area: wilds }, why: { by: "a test" } });
    const band = group("rBand"), speaker = Staging.speaker(world, band);
    gv.happened(report("kill", "rBand", { by: mine, left: 3 }));
    check("happened: one of a group dead: the group stands, and how many are left is kept", gv.fate("rBand") === null && band.left === 3 && speaker.isAlive && gv.staged(wilds).some(r => r.uid === "rBand"));
    check("around: people there know how many are left", /the band[^.]*\(3 of them left alive\)/.test(context.Context.around(world, world.find("hermitQ")).text));
    gv.happened(report("kill", "rBand", { how: "fire", left: 0 }));
    check("happened: the last of it dead: the group is killed, whoever spoke for it with it, and it is no longer there", gv.fate("rBand") === "killed" && band.death === "died (fire)" && band.felled && gv.fate(speaker.id) === "killed" && !gv.staged(wilds).some(r => r.uid === "rBand"));
    const second = group("rBand2"), spokesman = Staging.speaker(world, second);
    gv.happened(report("kill", spokesman.id, { by: noun(null, "giant rat"), left: 2 }));
    check("happened: the one who spoke for a group dead, the others not", gv.fate(spokesman.id) === "killed" && gv.fate("rBand2") === null && second.left === 2 && !second.felled);

    // Things gone for good: lying, held by the traveller, by someone else, and on a plinth.
    const thing = (id, where) => Staging.stage(world, { id, type: "thing", what: { name: `the ${id}` }, where, why: { by: "a test" } });
    thing("rCup", { area: wilds });
    thing("rNet", { area: wilds });
    thing("rCoin", { holder: me.id });
    goTo(home);
    thing("rKey", { holder: holder.id });
    w.goTo(four.id, "rKey");
    const gone = id => !world.itemList.find(t => t.id === id) && ![me, holder].some(p => p.inventory.find(t => t.id === id));
    gv.happened(report("destroy", noun("rCup", "cup"), { by: mine, how: "smashed", area: wilds }));
    gv.happened(report("destroy", noun("rCoin", "coin"), { how: "melted", area: home }));
    gv.happened(report("destroy", noun("rKey", "key"), { by: rat, how: "eaten", area: home }));
    check("happened: a thing gone for good, lying, carried by the traveller or by someone: out of the world, and its fate says so", ["rCup", "rCoin", "rKey"].every(id => gone(id) && gv.fate(id) === "destroyed") && gv.fate("rNet") === null);
    check("destroyed: told as one of its Area's no longer", !gv.staged(wilds).some(r => r.uid === "rCup") && gv.staged(wilds).some(r => r.uid === "rNet"));
    check("destroyed: no one has it, and it is nowhere", !w.has(me.id, "rCoin") && !w.has(holder.id, "rKey") && !w.isAt("rCup", wilds));
    check("destroyed: who was on their way to it goes back to their day", four.destination === null);
    refuses("where a destroyed thing is", () => gv.whereIs("rCup"), "the rCup (rCup) is gone for good: destroyed by the traveller (smashed), day ");
    refuses("to take it", () => gv.take(me.id, "rCup"), "gone for good");
    refuses("to give it", () => gv.give(me.id, holder.id, "rCoin"), "gone for good");
    refuses("to go to it", () => w.goTo(holder.id, "rKey"), "gone for good");
    refuses("to reach it", () => w.inReach(me.id, "rCup"), "gone for good");
    refuses("to move it", () => w.move("rCup", me.id), "gone for good");
    refuses("its id for another", () => w.make("rCup", me.id), "already has the id");
    const smith = world.home.personList.list.find(p => p.isAlive && !p.isMinor && !p.visit && p.venue && Tomes.taught(p.jobType));
    w.makeTome(me.id, "rTome", smith.jobType.id, 2);
    Where.standBy(world, me, smith);
    w.give(me.id, smith.id, "rTome");
    const lifted = Tomes.levelAt(world.home, smith.jobType.id);
    gv.happened(report("destroy", noun("rTome", "book"), { how: "burned", area: home }));
    check(`destroyed: a tome burned on its plinth teaches the ${JobTypeHash[smith.jobType.id].id}s no more`, lifted === 2 && Tomes.levelAt(world.home, smith.jobType.id) === 0);
    gv.happened(report("make", noun(null, "rock salt"), { by: mine, how: "dug", n: 4, area: wilds }));
    check("happened: a thing made is the game's own: the sim gets no thing by it", !world.itemList.find(t => t.name === "rock salt"));

    // Saved and loaded, all of it; and a save from before there was a list of what is gone.
    const text = sim.save(), back = Sim.load(text), bv = back.world.verbsFor({ role: "game" });
    check("save and load keep the dead, how many are left, and what is gone", back.save() === text && bv.fate("rCup") === "destroyed" && bv.fate(one.id) === "killed" && back.world.register.rBand2.left === 2 && back.world.goneList.find(t => t.id === "rKey").gone.why === "destroyed by a giant rat (eaten)");
    const old = JSON.parse(text);
    old.objects.filter(o => o.c === "World").forEach(o => { delete o.f.goneList; });
    check("a save from before it has nothing gone", Sim.load(JSON.stringify(old)).world.goneList.length === 0);

    // Refused, and nothing changed by it.
    thing("rFar", { area: "testWilds" });
    const no = (what, r, says) => {
        const was = sim.save();
        refuses(`happened: ${what}`, () => gv.happened(r), says);
        world.verbLog.pop(); // the refusal itself, recorded
        if (sim.save() !== was) throw new Error(`verbs test: refused (${what}), and yet the world changed`);
    };
    const dead = report("kill", holder.id), { left, ...short } = dead;
    no(`a field missing (left ${left})`, short, "has no left");
    no("one too many", { ...dead, blood: 3 }, "has blood, which it hasn't");
    no("a noun without its kind", { ...dead, by: { id: 1, uid: null, name: "x" } }, "by has no kind");
    no("a word it hasn't", { ...dead, word: "mine" }, "no word \"mine\"");
    no("on no one", { ...dead, on: null }, "never null");
    no("a uid the sim doesn't know", report("kill", "nobodyQ"), "on: the sim has no one and nothing by the uid \"nobodyQ\"");
    no("done by a uid the sim doesn't know", { ...dead, by: noun("nobodyQ", "human") }, "by: the sim has no one");
    no("one only promised yet", report("destroy", "rFar"), "only promised yet");
    no("the dead again", report("kill", one.id), "is dead already: died (fall)");
    no("a group dead again", report("kill", "rBand", { left: 0 }), "is dead already");
    no("a thing gone already", report("destroy", "rCup"), "gone for good");
    no("left, on one of no group", { ...dead, left: 2 }, "of no group");
    no("left, on a creature of the game's own", report("kill", rat, { left: 2 }), "of no group");
    no("no left, on one of a group", report("kill", "rBand2"), "say how many of it are left");
    no("a thing killed", report("kill", "rNet"), "only the living are killed");
    no("a person destroyed", report("destroy", holder.id), "only a thing is destroyed");
    no("a thing made that is the sim's", report("make", "rNet"), "its uid null");
    no("the traveller's own death", report("kill", me.id), "isn't told");
    no("a time after the clock", { ...dead, time: { day: now().day + 1, hour: 0 } }, "is after the clock's");
    no("an Area there isn't", { ...dead, area: "noSuchArea" }, "one of the sim's Areas");
    no("two deaths in one", { ...dead, n: 2 }, "told by itself");
    refuses("happened: not an author's to say", () => world.verbsFor({ role: "author" }).happened(dead), "not a verb for the author");
    check("the report's words are the three agreed with vox", Reports.words.join() === "kill,make,destroy");
}
