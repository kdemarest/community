// The verbs (sim/verbs.js), tried one after another on one town (tests/checks/verbs.js): people: walking, moods, kin, talking round, another settlement, and the player's own acts (waiting, travelling, fighting, hiring).
module.exports = function ({ context, sim, world, w, check, refuses, standBy, come, settlement, homeArea, pv, jv, test }) {
    const { Canon, Hirelings, JobTypeHash, Save, Staging } = context;
    // Moving
    refuses("the player can't be sent", () => w.goTo("player", "upperRoom"), "the player moves themselves");
    pv.goTo("upperRoom");
    let walked = 0;
    while (!w.isAt("player", "upperRoom") && walked < 6 * 60) { sim.step(1000); walked++; }
    check(`the player sends themselves: walked to the room upstairs in ${walked} game minutes`, w.isAt("player", "upperRoom"));
    pv.resume();
    refuses("resume with no goTo", () => w.resume("jagna"), "already following their routine");
    w.goTo("jagna", "upperRoom");
    let minutes = 0;
    while (!w.isAt("jagna", "upperRoom") && minutes < 6 * 60) { sim.step(1000); minutes++; }
    check(`goTo: Jagna walked to the room upstairs in ${minutes} game minutes, and stays`, w.isAt("jagna", "upperRoom"));
    for (let i = 0; i < 60; i++) sim.step(1000);
    check("an hour later she is still there", w.isAt("jagna", "upperRoom"));
    check(`doing: sent by goTo, she is on an errand: ${JSON.stringify(w.doing("jagna"))}`, w.doing("jagna").activity === "errand" && w.doing("jagna").at === "upperRoom");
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

    // People
    const parent = settlement.personList.list.find(p => p.isAlive && p.childList.length && p.childList.some(c => c.isAlive));
    const child = parent.childList.find(c => c.isAlive);
    check(`relation: ${parent.id} is ${child.id}'s ${parent.isMale ? "father" : "mother"}`, w.relation(child.id, parent.id) === (parent.isMale ? "father" : "mother"));
    check("relation: and the child is their child", w.relation(parent.id, child.id) === "child");
    check("relation: oneself", w.relation("player", "player") === "self");
    const dead = settlement.ancestorList.list[0];
    check(`the dead keep their ids: ${dead.id} is not alive`, w.isAlive(dead.id) === false);
    refuses("the dead can't act", () => w.drop(dead.id, "mug"), "is dead");
    check(`job: Jagna is a ${w.job("jagna")}`, typeof w.job("jagna") === "string");
    const t = w.time();
    check(`time: day ${t.day}, ${t.hour}:${String(t.minute).padStart(2, "0")}`, t.day === sim.clock.day && t.hour === sim.clock.hour);
    check(`name, age, gender: ${w.name("jagna")}, ${w.age("jagna")}, ${w.gender("jagna")}`, w.name("jagna").startsWith("Jagna") && w.age("jagna") >= 18 && w.gender("jagna") === "female");
    check(`skill: Dobromir is ${w.skill("dobromir")}`, ["unskilled", "skilled", "excellent", "epic"].includes(w.skill("dobromir")));
    refuses("a child has no skill to ask about", () => w.skill(child.isMinor ? child.id : settlement.personList.list.find(x => x.isMinor && x.isAlive).id), "has no trade");

    // Rolls
    standBy("jarosz");
    const rolled = w.persuade("player", "jarosz", 50);
    const rollEntry = world.verbLog[world.verbLog.length - 1];
    check(`persuade: rolled ${rolled}, and the roll is recorded`, typeof rolled === "boolean" && rollEntry.verb === "persuade" && rollEntry.result === rolled);
    check("difficulty 0 always works, 100 never", w.persuade("player", "jarosz", 0) === true && w.persuade("player", "jarosz", 100) === false);

    // A second settlement, in an Area of its own (World, Sim.settle): a camp of a culture with a kit. Its people are
    // found from the town, are out of the town's reach, die and rise in their own settlement; it ticks only when it
    // is the current Area or the last.
    const { SettlementKindHash } = context;
    const camp = sim.settle("testCamp", { culture: "saltmeadow", kind: "camp", population: 12, fortune: Canon.fortunes[0], seed: 7 });
    const campers = camp.personList.list;
    check(`a camp built in its own Area (${campers.length} people, minds rolled), the town still current`, campers.length >= 8 && campers.every(p => p.mind && p.mind.traits.length) && world.settlement !== camp && world.ticking.length === 1);
    check("the camp has only a camp's workplaces", camp.venueList.list.every(x => SettlementKindHash.camp.venues.includes(x.type.id)));
    const camper = campers.find(p => !p.isMinor);
    check("someone in the camp is found from anywhere, and is out of the town's reach", world.find(camper.id) === camper && !w.inReach("jagna", camper.id));
    world.kill(camper.id, "a test");
    check("killed in the camp: among the camp's dead", camp.ancestorList.find(p => p === camper) && !w.isAlive(camper.id));
    world.raise(camper.id);
    come("testCamp");
    check("raised; with the camp current and the town last, both tick", w.isAlive(camper.id) && world.settlement === camp && world.ticking.length === 2);
    // Moving between settlements (moveIn to a home in another): a townsman goes to live in the camp, at a job it has.
    const mover = settlement.personList.list.find(o => o.isAlive && o !== world.player && !o.isMinor && !o.spouse && o.id !== "jagna");
    const campHome = camp.householdList.list[0], campJob = Object.keys(camp.venueList.list.find(x => x.type.jobTypeHash).type.jobTypeHash).find(j => !JobTypeHash[j].isChild);
    refuses("a job the camp has no work for", () => w.moveIn(mover.id, campHome.id, Object.keys(JobTypeHash).find(j => JobTypeHash[j].isJobType && !JobTypeHash[j].isChild && !camp.venueList.find(x => x.type === JobTypeHash[j].venueType))), "has no");
    w.moveIn(mover.id, campHome.id, campJob);
    check(`moveIn to another settlement: ${mover.id} lives in the camp, a ${campJob} at its ${mover.venue.type.id}, one of its people and none of the town's`, mover.settlement === camp && camp.personList.find(o => o === mover) && !settlement.personList.find(o => o === mover) && mover.household === campHome && mover.venue && camp.venueList.find(x => x === mover.venue));
    for (let i = 0; i < 6; i++) sim.step(60 * 1000);
    come(homeArea);
    world.lastArea = null;

    // The record, and save and load
    const log = world.verbLog;
    check(`every action and refusal is recorded (${log.length} entries)`, log.some(e => e.verb === "give" && !e.refused) && log.some(e => e.by === "jagna" && e.refused === "you can only give as yourself"));
    const text = Save.write(sim);
    const loaded = Save.read(text);
    check("save and load keep who carries what, the salt and the record", loaded.world.verbs.has("jagna", "mug") === w.has("jagna", "mug") && loaded.world.verbs.salt("player") === w.salt("player") && loaded.world.verbLog.length === log.length && Save.write(loaded) === text);

    // The menu's acts as verbs (Ken, 13 Dec 2026: "nothing on the menu seems like it is not a verb"), and a test's
    // verbs, which happen unilaterally. Areas for travel: the town and a test wilds, with a beast promised there.
    world.areaHash.testWilds = { id: "testWilds", name: "the test wilds", kind: "cave", from: null, shows: null, card: null, settlement: null, light: "dark" };
    Staging.stage(world, { id: "fBeast", type: "group", what: { name: "the Beast", who: "a beast of the wilds", kind: "cave bear", many: false, culture: null, difficulty: "hard" }, where: { area: "testWilds" }, why: { by: "a test" } });
    const hour = () => { const t = w.time(); return t.day * 24 + t.hour; };
    let h = hour();
    pv.wait(2);
    check("wait: two hours pass", hour() === h + 2);
    refuses("someone else can't make time pass", () => jv.wait(1), "only PLAYER makes time pass");
    standBy("jagna");
    jv.follow("player");
    check("follow: Jagna goes along with PLAYER", world.find("jagna").following === "player");
    refuses("follow twice", () => w.follow("jagna", "player"), "already follows");
    refuses("fight a group from another Area", () => pv.fight("fBeast", "kill"), "not here");
    check("fate: one promised and not fought stands as it was", w.fate("fBeast") === null && w.fate("jagna") === null);
    refuses("the fate of no one", () => w.fate("nobodyQ"), "no person, group or thing");
    // Presence (world.presence; the verb meet): whom the player is with, the last they talked with, till a journey.
    w.meet("jagna");
    const met = world.presence;
    check("meet: PLAYER is with Jagna, since now", met.with === "jagna" && met.since.hour === hour() % 24);
    w.meet("jagna");
    check("meet: again, since when they first met", world.presence === met);
    refuses("meet: PLAYER themselves", () => w.meet("player"), "always with themselves");
    refuses("meet: one in another Area", () => w.meet("hermitQ"), "not where PLAYER is");
    h = hour();
    pv.travel("testWilds");
    check("travel: with no one after a journey", world.presence === null);
    check("travel: PLAYER and Jagna are in the wilds, its 8 hours passed, the wilds current and the town last", world.currentArea === "testWilds" && world.lastArea === homeArea && world.player.area === "testWilds" && world.find("jagna").area === "testWilds" && hour() === h + 8);
    refuses("travel where one is", () => pv.travel("testWilds"), "already at the test wilds");
    refuses("only PLAYER travels", () => jv.travel(homeArea), "only PLAYER travels");
    check("in the wilds, Jagna is still in PLAYER's reach", w.inReach("player", "jagna"));
    pv.fight("fBeast", "flee");
    check("fight: fled from, the beast there stands as it was", w.fate("fBeast") === null);
    pv.fight("fBeast", "subdue");
    check("fight: subdued, it is at PLAYER's mercy", w.fate("fBeast") === "subdued");
    check("isAt an Area: PLAYER is in it, and in no place of the town", w.isAt("player", world.currentArea) && !w.isAt("player", homeArea) && !w.isAt("player", settlement.venueList.list[0].id));
    refuses("subdue one subdued", () => pv.fight("fBeast", "subdue"), "subdued already");
    pv.fight("fBeast", "kill");
    check("fight: one subdued may still be killed", w.fate("fBeast") === "killed");
    refuses("fight the dead beast", () => pv.fight("fBeast", "kill"), "is dead");
    pv.fight("jagna", "subdue");
    check("fight: a person subdued lives, and is at PLAYER's mercy", w.fate("jagna") === "subdued" && w.isAlive("jagna"));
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
    const hl = settlement.personList.list.find(x => x.hireling && !x.visit);
    standBy(hl.id);
    world.player.salt = Math.max(world.player.salt, 3);
    refuses("dismiss one not hired", () => pv.dismiss(hl.id), "isn't a hireling PLAYER hired");
    refuses("hire one who is no hireling", () => pv.hire("jagna"), "is no hireling");
    const salt0 = world.player.salt;
    pv.hire(hl.id);
    check(`hire: ${w.name(hl.id)}, ${Hirelings.legacyWords(hl.hireling.legacy)}, follows PLAYER for ${Canon.salt(Hirelings.price)}`, hl.following === "player" && hl.hireling.hired && world.player.salt === salt0 - Hirelings.price);
    refuses("hire twice", () => pv.hire(hl.id), "hired already");
    refuses("only PLAYER hires", () => jv.hire(hl.id), "only PLAYER hires");
    pv.dismiss(hl.id);
    check("dismiss: they follow no one, at home in the town, for hire again", !hl.following && !hl.hireling.hired && !hl.area);
    // Fights with people: the dead rise.
    const foe = settlement.personList.list.find(o => o.isAlive && o !== world.player && !o.isMinor && o.id !== "jagna");
    standBy(foe.id);
    pv.fight(foe.id, "kill");
    check(`fight: ${foe.id} killed by PLAYER`, !w.isAlive(foe.id) && world.find(foe.id).death === "killed by PLAYER");
    refuses("fight the dead", () => pv.fight(foe.id, "subdue"), "is dead");
    refuses("PLAYER can't raise the dead, without a test", () => pv.raise(foe.id), "not a verb for an actor");
    test.raise(foe.id);
    check("a test raises them", w.isAlive(foe.id));
    // Legacies: taken up at level 1; a test sets the level, 0 taking it away.
    w.gainLegacy("player", "airMage");
    check("gainLegacy: PLAYER is an air mage, at level 1", w.legacyLevel("player", "airMage") === 1);
    refuses("gainLegacy twice", () => w.gainLegacy("player", "airMage"), "already airMage");
    refuses("setLegacyLevel is a test's only", () => w.setLegacyLevel("player", "airMage", 3), "not a verb for the sim");
    test.setLegacyLevel("player", "airMage", 3);
    check("a test sets the level to 3", w.legacyLevel("player", "airMage") === 3);
    test.setLegacyLevel("player", "airMage", 0);
    check("and 0 takes it away", w.legacyLevel("player", "airMage") === 0 && !world.playerRecord.legacies.airMage);
};
