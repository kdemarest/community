// The verbs (sim/verbs.js), tried one after another on one town (tests/checks/verbs.js): places and promises: what is staged, spots, on and by, the register, and where everyone is.
module.exports = function ({ context, sim, world, w, gv, check, refuses, come, homeArea }) {
    const { Canon, Verbs, Where } = context;
    // A thing in an Area beyond town (game/player.js): only someone in that Area reaches it; dropped there, it stays.
    // This test's world is made without the story's Areas (Sim.addStoryAreas): one beyond the home settlement is made for it.
    world.areaHash.drownedChapel = { id: "drownedChapel", name: "the drowned chapel", kind: "crypt", from: null, shows: null, card: null, settlement: null, light: null };
    refuses("make: a thing lies only in an Area there is", () => w.make("lostBell", undefined, "a bell", "noSuchArea"), "no Area has the id");
    const { Staging } = context;
    // Made where the player isn't, a thing or a person is promised (Staging.md, s7), and made real when they come.
    w.make("oldBell", undefined, "the old bell", "drownedChapel");
    check("make: a thing made where PLAYER isn't is promised there, nothing real yet", !world.find("oldBell") && Staging.where(world, "oldBell").area === "drownedChapel");
    refuses("make: neither holder nor area", () => w.make("nowhere"), "one of them");
    w.makePerson("hermitQ", "a hermit of the drowned chapel", "drownedChapel", "fisher", undefined, undefined, "you rang the bell");
    w.make("hermitsNet", "hermitQ");
    check("makePerson: made where PLAYER isn't, promised there, holding what is made for them", !world.find("hermitQ") && Staging.where(world, "hermitQ").area === "drownedChapel" && Staging.where(world, "hermitsNet").holder === "hermitQ" && !world.find("hermitsNet"));
    refuses("a person promised, not met yet, is reached by no verb but make and move (u4)", () => w.isAlive("hermitQ"), "isn't met yet");
    refuses("makePerson: an id someone promised has", () => w.makePerson("hermitQ", "a second hermit", "drownedChapel"), "already has the id");
    refuses("makePerson: no such Area", () => w.makePerson("hermitR", "a hermit", "noSuchArea"), "no Area has the id");
    // What the game (vox) reads to build an Area (Staging.md, s11): only it and tests; what one hides is never in it.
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
    check("area: no hub for an Area that isn't one", gv.area("drownedChapel").hub === null);
    check("staged: refused to an actor, for it tells what the player hasn't met", !Verbs.call(world, "staged", { area: "drownedChapel" }, { role: "actor", person: "jagna" }).ok);
    come("drownedChapel");
    const hermitMade = world.find("hermitQ");
    check("enter: no one lives there, so the one promised is placed there, the secret they were made with in their mind, holding what was made for them", hermitMade && w.whereIs("hermitQ") === "drownedChapel" && hermitMade.mind.secrets.some(x => x.text === "you rang the bell") && w.has("hermitQ", "hermitsNet") && Staging.record(world, "hermitQ").real === hermitMade);
    check("enter: a thing promised lying there is made real there", world.find("oldBell").area === "drownedChapel" && world.find("oldBell").name === "the old bell");
    w.take("player", "oldBell");
    w.drop("player", "oldBell");
    check("taken and dropped in that Area, it lies there", w.whereIs("oldBell") === "drownedChapel" && !world.find("oldBell").holder);
    // As vox shows them (tools/vox.js, vox's Natures): a kind of a people is one of that people's cultures; a kind
    // with no mind yet is refused. Made where the player is, real at once.
    w.makePerson("archerQ", "a goblin archer at the ford", "drownedChapel", undefined, "goblin archer");
    const archer = world.find("archerQ");
    check(`makePerson: where PLAYER is, real at once; a goblin archer is of a goblin culture (${archer && archer.culture.id}), shown by vox as its kind`, archer && Canon.culture(archer.culture.id).people === "goblins" && archer.entity === "goblin archer");
    const here = gv.residents("drownedChapel");
    check(`residents: the real people there now, as the game builds them (${here.map(r => r.id).join(", ")})`, here.some(r => r.id === "hermitQ" && r.job === "fisher") && here.some(r => r.id === "archerQ" && r.kind === "goblin archer" && r.people === "goblins") && !here.some(r => r.id === world.player.id));
    // What was promised and is real now is still told (vox's jn2): met, by name, where they stand; a thing till someone has it.
    const now = gv.staged("drownedChapel"), nowIs = id => now.find(r => r.uid === id);
    check("staged: one met is told still, by name, and what they hold and what lies there with them", nowIs("hermitQ") && nowIs("hermitQ").name === here.find(r => r.id === "hermitQ").name && nowIs("hermitQ").people === here.find(r => r.id === "hermitQ").people && nowIs("hermitsNet").parent === "hermitQ" && nowIs("oldBell").parent === "drownedChapel" && !JSON.stringify(now).includes("rang the bell"));
    check("staged: one met has the fields of one promised", Object.keys(nowIs("hermitQ")).join() === Object.keys(byUid("hermitQ")).join() && Object.keys(nowIs("oldBell")).join() === Object.keys(byUid("oldBell")).join());
    // What the game reports, by the verbs that do it: a kill vox saw is a fact, wherever the sim has them stand.
    w.makePerson("smugglerQ", "a smuggler in the chapel", "drownedChapel");
    w.make("smugglersKey", "smugglerQ", "the smuggler's key", undefined, "lamp");
    world.find("smugglerQ").at = world.siteList[0]; // out of the player's reach, as the sim has it (set apart by hand): vox judged reach in its world
    gv.fight("player", "smugglerQ", "kill");
    check("game: a kill reported is done, out of the sim's reach; what was promised they carried lies where they fell", gv.fate("smugglerQ") === "killed" && !world.find("smugglersKey").holder && world.find("smugglersKey").area === "drownedChapel");
    gv.take("player", "smugglersKey");
    check("game: PLAYER took it up", w.has("player", "smugglersKey"));
    check("staged: neither the killed nor what someone took up is told", !gv.staged("drownedChapel").some(r => r.uid === "smugglerQ" || r.uid === "smugglersKey"));
    gv.drop("player", "smugglersKey");
    check("game: and put it down, where they stand", !w.has("player", "smugglersKey") && world.find("smugglersKey").area === "drownedChapel");
    come(homeArea);
    refuses("take what lies in an Area the player isn't in", () => w.take("player", "oldBell"), "go to them first");
    refuses("makePerson: a kind with no mind yet", () => w.makePerson("ghoulQ", "a ghoul", "drownedChapel", undefined, "ghoul"), "has no mind yet");
    refuses("makePerson: a kind vox hasn't", () => w.makePerson("wyrmQ", "a glass wyrm", "drownedChapel", undefined, "glass wyrm"), "vox has no entity kind");	// a made-up kind: vox has gained ogres (20 Dec 2026)
    refuses("makePerson: a culture not of the kind's people", () => w.makePerson("archerR", "a goblin", "drownedChapel", undefined, "goblin", "saltmeadow"), "are humans");
    const asActor = Verbs.call(world, "makePerson", { person: "cousinQ", who: "Jagna's cousin, come to help", at: homeArea }, { role: "actor", person: "jagna" });
    check(`makePerson: an actor may send for someone, who comes to town${asActor.ok ? "" : ": " + asActor.refused}`, asActor.ok && world.find("cousinQ") && world.home.personList.find(x => x.id === "cousinQ"));
    // The register (staging.js, Staging.md): what was promised, staged or real; a move is a change of parent.
    Staging.stage(world, { id: "pBell", type: "thing", what: { name: "the sunk bell" }, where: { area: "drownedChapel" }, why: { by: "a test" } });
    check("stage: a thing promised beyond PLAYER's Area lies where it was staged, and is nothing real", Staging.where(world, "pBell").area === "drownedChapel" && !world.find("pBell"));
    Staging.stage(world, { id: "pCup", type: "thing", what: { name: "a pewter cup" }, where: { holder: "hermitQ" }, why: { by: "a test" } });
    check("stage: with someone off stage beyond town, staged", Staging.where(world, "pCup").holder === "hermitQ" && !world.find("pCup"));
        Staging.stage(world, { id: "pPot", type: "thing", what: { name: "a cracked pot" }, where: { area: homeArea }, why: { by: "a test" } });
    check("stage: a thing may lie in any Area, a settlement's too: where PLAYER is, real at once, in the open of it", w.whereIs("pPot") === homeArea && !world.find("pPot").holder && world.find("pPot").at === null);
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
    w.makeSpot("chapelLedge", "drownedChapel", "a ledge high on the chapel's drowned wall");
    const ledge = world.find("chapelLedge");
    check("makeSpot: a spot in the open of an Area with no settlement, one of its places, in no building", ledge && ledge.area === "drownedChapel" && Where.placesOf(world, "drownedChapel").includes(ledge) && Where.building(ledge) === null);
    w.makeSpot("ledgeNiche", "drownedChapel", "a niche cut in the ledge's back wall", "chapelLedge");
    check("makeSpot: a spot in a spot, its Area the open spot's", Where.placeIn(world, "drownedChapel", "ledgeNiche").in === ledge);
    // The places of an Area, as the game reads them (vox's jn4): what at, by and household name.
    const chapelPlaces = gv.places("drownedChapel"), townPlaces = gv.places(homeArea);
    check("places: where no one lives, its spots, with what each is in, and in words", chapelPlaces.map(p => p.id).join() === "chapelLedge,ledgeNiche" && chapelPlaces.every(p => p.kind === "spot" && p.household === null) && chapelPlaces[1].in === "chapelLedge" && chapelPlaces[1].words === "a niche cut in the ledge's back wall");
    check("places: a town's workplaces by their kind, its homes, field and spots", townPlaces.find(p => p.id === smithy.id).kind === smithy.type.id && gv.residents(homeArea).every(r => (r.household === null || townPlaces.some(p => p.kind === "home" && p.household === r.household)) && (r.at === null || townPlaces.some(p => p.id === r.at))) && townPlaces.some(p => p.kind === "spot" && p.in));
    check("places: refused to an actor", !Verbs.call(world, "places", { area: homeArea }, { role: "actor", person: "jagna" }).ok);
    refuses("makeSpot: an id something has", () => w.makeSpot("chapelLedge", "drownedChapel", "another ledge"), "already has the id");
    refuses("makeSpot: in a place of another Area", () => w.makeSpot("forgeShelf", "drownedChapel", "a shelf", smithy.id), "is no place of");
    refuses("makeSpot: in Limbo, which no one reaches", () => w.makeSpot("limboShelf", "limbo", "a shelf"), "no Area has the id");
    w.make("pSkull", undefined, "a gilded skull", "drownedChapel", undefined, "chapelLedge", undefined, "floor");
    w.make("pCandle", undefined, "a black candle", "drownedChapel", undefined, undefined, "pSkull");
    check("make: at a spot, on its floor; and beside a promised thing, by its id", Staging.where(world, "pSkull").at === "chapelLedge" && Staging.where(world, "pSkull").on === "floor" && gv.staged("drownedChapel").some(r => r.uid === "pCandle" && r.by === "pSkull" && r.on === null));
    refuses("make: on something not on the list", () => w.make("pNail", undefined, "a nail", "drownedChapel", undefined, undefined, undefined, "niche"), "on: one of");
    refuses("make: by one word that is no spot or thing there", () => w.make("pNail", undefined, "a nail", "drownedChapel", undefined, undefined, "rafters"), "need more than one word");
    refuses("make: by a thing lying elsewhere", () => w.make("pNail", undefined, "a nail", homeArea, undefined, undefined, "pSkull"), "promised elsewhere");
    w.makePerson("lurkerQ", "a cave-lurker clinging high in the chapel", "drownedChapel", undefined, undefined, undefined, undefined, "ledgeNiche", "ceiling");
    check("makePerson: where no one lives, at a spot, on its ceiling; staged so", Staging.where(world, "lurkerQ").at === "ledgeNiche" && gv.staged("drownedChapel").some(r => r.uid === "lurkerQ" && r.at === "ledgeNiche" && r.on === "ceiling"));
    come("drownedChapel"); // again
    const lurker = world.find("lurkerQ"), skull = world.find("pSkull");
    check("enter: the one promised at a spot is set down there, on its ceiling; the thing at the spot on its floor, the candle beside it", lurker && lurker.at === world.find("ledgeNiche") && lurker.on === "ceiling" && skull.at === ledge && skull.on === "floor" && world.find("pCandle").by === "pSkull"
        && gv.residents("drownedChapel").some(r => r.id === "lurkerQ" && r.at === "ledgeNiche" && r.on === "ceiling"));
    check("staged: real now, each where it is, the candle beside the skull", gv.staged("drownedChapel").some(r => r.uid === "lurkerQ" && r.at === "ledgeNiche" && r.on === "ceiling") && gv.staged("drownedChapel").some(r => r.uid === "pSkull" && r.at === "chapelLedge" && r.on === "floor") && gv.staged("drownedChapel").find(r => r.uid === "pCandle").by === "pSkull");
    check("reach: a spot in the open is in no building, so within reach of PLAYER in the open (sp1, sp4)", w.inReach("player", "lurkerQ") && w.inReach("player", "pSkull"));
    w.take("player", "pSkull");
    check("staged: beside a thing since taken, it lies beside nothing", gv.staged("drownedChapel").find(r => r.uid === "pCandle").by === null);
    w.drop("player", "pSkull");
    check("taken and dropped, it is where PLAYER stands, on nothing said", skull.at === null && skull.on === null && skull.area === "drownedChapel");
    come(homeArea);
    refuses("makePerson: a place in a settlement (where they are comes from their day)", () => w.makePerson("lurkerR", "a lurker", homeArea, undefined, undefined, undefined, undefined, smithy.id), "where someone is comes from their day");
    refuses("move: both a holder and an Area", () => w.move("pBell", "jagna", "drownedChapel"), "one of them");
    let threw = null;
    try { Staging.stage(world, { id: "pBell", type: "thing", what: { name: "a second bell" }, where: { area: "drownedChapel" }, why: { by: "a test" } }); } catch (e) { threw = e.message; }
    check("stage: an id promised already is refused", /promised by that id already/.test(threw || ""));
    Staging.stage(world, { id: "pLamp", type: "thing", what: { name: "a lamp" }, where: { holder: "jagna" }, why: { by: "a test" } });
    check("stage: with someone where PLAYER is, real at once", w.has("jagna", "pLamp") && Staging.record(world, "pLamp").real === world.find("pLamp") && Staging.where(world, "pLamp").holder === "jagna");
    Staging.stage(world, { id: "pSpoon", type: "thing", what: { name: "a spoon", dropped: true }, where: { holder: "jagna" }, why: { by: "a test" } });
    Staging.stage(world, { id: "pNote", type: "thing", what: { name: "a note", words: "Meet me at the ford." }, where: { area: "drownedChapel" }, why: { by: "a test" } });
    check("staged: a thing's words, what is written on it", gv.staged("drownedChapel").find(x => x.uid === "pNote").words === "Meet me at the ford." && byUid("hermitsLamp").words === null);
    check("stage: dropped, set down by its holder where they stand", !world.find("pSpoon").holder && w.whereIs("pSpoon") === w.whereIs("jagna") && world.find("pSpoon").area === world.areaOf(world.find("jagna")));
    Staging.stage(world, { id: "pRing", type: "thing", what: { name: "a ring" }, where: { area: "drownedChapel" }, why: { by: "a test" } });
    w.move("pRing", "jagna");
    check("move: a staged thing moved to someone where PLAYER is, made real in their hands", w.has("jagna", "pRing") && Staging.record(world, "pRing").real);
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
    w.move("pLamp", undefined, "drownedChapel"); // out of the player's hands again, for the checks below
    come("drownedChapel");
    check("enter: what was staged there, lying or with one there, is made real", !world.find("pBell").holder && world.find("pBell").area === "drownedChapel" && w.has("hermitQ", "pCup") && Staging.record(world, "pBell").real && Staging.record(world, "pCup").real);
    come(homeArea);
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
    check(`areaOf: kin off stage at home are in their home's place (${homeAway && world.areaOf(homeAway)})`, homeAway && world.areaOf(homeAway) === homeAway.household.away.place && /^at home in /.test(homeAway.text.whereAway));
    check(`areaOf: one of the town's away is in Limbo, travelling (${travelling && world.areaOf(travelling)})`, travelling && world.areaOf(travelling) === "limbo" && travelling.text.whereAway === "away, travelling" && world.area("limbo").name === "Limbo");
    // What is around one (talk/around.js, vox's purposes): in a crypt, its rooms, creatures and master, and who is promised there.
    Staging.stage(world, { id: "pBand", type: "group", what: { name: "the skeletons", who: "skeletons, risen", kind: "skeleton", difficulty: "hard" }, where: { area: "drownedChapel" }, why: { by: "a test" } });
    const around = context.Around.of(world, world.find("hermitQ")).text;
    check("around: in a crypt, vox's rooms, creatures and master, and the group promised there", /is the crypt/.test(around) && /tomb/.test(around) && /barrow lord/.test(around) && /the skeletons: skeletons, risen/.test(around));
    world.kill("cousinQ", "a test");
    check("areaOf: the dead are in Hades, the Area they died in kept (diedAt)", world.areaOf(world.find("cousinQ")) === "hades" && world.find("cousinQ").diedAt === homeArea);
    world.raise("cousinQ");
    check("areaOf: raised, back in town", world.areaOf(world.find("cousinQ")) === homeArea && !world.find("cousinQ").offStage);
};
