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
const { Verbs } = context;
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
    const { Sim, VerbRefused, Quest } = context;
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

    // Test setup, not a verb: the player stands where someone is (the player otherwise walks, goTo).
    const standBy = id => {
        const c = world.find(id).circle;
        world.player.circle.x = c.x;
        world.player.circle.y = c.y;
    };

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
    refuses("has: an id no thing has and no quest makes", () => w.has("player", "excaliburr"), "no quest makes it");
    const questMake = new context.VerbHandle(world, { role: "author", quest: "theKeepersSecret" });
    refuses("a quest makes only what its makes lists", () => questMake.make("trinket", "jagna"), "add makes: ['trinket']");
    Quest.Data.theKeepersSecret.makes = ["trinket"]; // for these checks only: removed below
    check("has: a thing a quest makes, not made yet, is carried by no one", w.has("player", "trinket") === false);
    questMake.make("trinket", "jagna");
    check("make: listed in makes, the quest makes it", w.has("jagna", "trinket"));
    delete Quest.Data.theKeepersSecret.makes;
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
    check("the player starts with 50 salt", w.salt("player") === 50);
    w.pay("player", "jagna", 10);
    check("pay: 10 salt moves", w.salt("player") === 40 && w.salt("jagna") === jagnaSalt + 10);
    refuses("pay more than you have", () => w.pay("player", "jagna", 1000), "player carries 40 ");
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
    check("verbs.d.ts declares every verb", Object.keys(Verbs.hash).every(id => dts.includes(`    ${id}(`)));
    check("the actor's file leaves the actor out", Verbs.declarations("actor").includes("give(to: PersonId, thing: ThingId): void;"));
    const giveTool = Verbs.toolSchemas("actor").find(tool => tool.name === "give");
    check("the actor's give tool takes to and thing", JSON.stringify(giveTool.input_schema.required) === JSON.stringify(["to", "thing"]));

    // The record, and save and load
    const log = world.verbLog;
    check(`every action and refusal is recorded (${log.length} entries)`, log.some(e => e.verb === "give" && !e.refused) && log.some(e => e.by === "jagna" && e.refused === "you can only give as yourself"));
    const text = sim.save();
    const loaded = Sim.load(text);
    check("save and load keep who carries what, the salt and the record", loaded.world.verbs.has("jagna", "mug") && loaded.world.verbs.salt("player") === 40 && loaded.world.verbLog.length === log.length && loaded.save() === text);

    console.log(`Verb test passed: ${checks} checks on ${Object.keys(Verbs.hash).length} verbs.`);
}
