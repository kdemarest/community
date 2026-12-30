// The verbs (sim/verbs.js), tried one after another on one town (tests/checks/verbs.js): things and salt: made, given, taken, paid, bought, taught; and an actor's rules.
module.exports = function ({ context, world, w, check, refuses, standBy, come, settlement, homeArea, pv, jv, test }) {
    const { Verbs } = context;
    // Reach: handing over, taking, opening and talking need it
    w.make("mug", "jagna");
    const farFrom = settlement.personList.list.find(o => o.isAlive && o !== world.player && !w.inReach("player", o.id) && !w.inReach("jagna", o.id));
    standBy(farFrom.id);
    check(`inReach: the player, beside ${farFrom.id}, can't reach Jagna`, w.inReach("player", farFrom.id) && !w.inReach("player", "jagna"));
    refuses("give out of reach", () => w.give("jagna", "player", "mug"), "is out of jagna's reach");
    standBy("jagna");
    check("beside Jagna, she is within reach", w.inReach("player", "jagna"));

    // Things: a mug made for the test
    check("make: Jagna carries the new mug", w.has("jagna", "mug"));
    refuses("make what exists", () => w.make("mug", "player"), "something already has the id \"mug\"");
    // What a quest brings of its own, and gives by words (plan-abilities.md): as game/questHost.js keeps it.
    {
        const asks = world.verbsFor({ role: "game" });
        refuses("abilities: of a quest, in a game with none", () => asks.abilities("BlackWell"), "none has begun");
        refuses("bestow: a quest's gift, in a game with none", () => w.bestow("jagna", "player", "nightEyes", "BlackWell"), "none has begun");
        const theirs = "\n\ngives nightEyes { for good }";
        world.qdl = { name: "test", saved: { quests: {} }, things: {}, payers: {}, texts: { BlackWell: { text: theirs, things: {}, gives: [{ name: "nightEyes", lasts: "good" }] }, TheNote: null } };
        check("abilities: a quest's text whole, null for one that brings none, and null for a person", asks.abilities("BlackWell") === theirs && asks.abilities("TheNote") === null && asks.abilities("jagna") === null);
        refuses("abilities: of no one", () => asks.abilities("nobodyQ"), "(BlackWell, TheNote), and no person, nor anyone promised");
        check("abilities and bestow: not an actor's to call", ["abilities", "bestow"].every(verb => !Verbs.call(world, verb, {}, { role: "actor", person: "jagna" }).ok));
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
    refuses("has: an id no thing has", () => w.has("player", "excaliburr"), "no thing has the id");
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
    check(`a verb that doesn't exist is refused: "${noVerb.refused}"`, !noVerb.ok && noVerb.refused === "there is no verb \"fly\"");
    check("Verbs.can says yes without doing it", Verbs.can(world, "give", { to: "player", thing: "mug" }, actor) === null && w.has("jagna", "mug"));
    check("as a tool call, a refusal is data, not a throw", Verbs.call(world, "pay", { to: "player", amount: 100000 }, actor).ok === false);

    // Doors
    check("a door starts open", w.isOpen("cellarDoor") === true);
    come(homeArea); // out in the open, where the door is
    w.close("player", "cellarDoor");
    check("close: now it is shut", w.isOpen("cellarDoor") === false);
    refuses("close what is shut", () => w.close("player", "cellarDoor"), "closed already");
    w.open("player", "cellarDoor");
    refuses("a mug doesn't open", () => w.open("player", "mug"), "doesn't open or close");

    // Things: craft, trade, acquire.
    standBy("jagna");
    jv.craft("crowbar", "an iron crowbar");
    check("craft: Jagna holds the crowbar she made", w.has("jagna", "crowbar") && world.find("crowbar").name === "an iron crowbar");
    refuses("sell what one doesn't carry", () => pv.trade("jagna", 4, undefined, "crowbar"), "doesn't carry crowbar");
    let salt = w.salt("player"), hers = w.salt("jagna");
    pv.acquire("crowbar", "buy");
    check("acquire: PLAYER gets the crowbar from Jagna (bought, as chosen)", w.has("player", "crowbar"));
    pv.trade("jagna", 4, undefined, "crowbar");
    check("trade: sold back to her for the 4 agreed", w.has("jagna", "crowbar") && w.salt("player") === salt + 4 && w.salt("jagna") === hers - 4);
    pv.trade("jagna", 2, "a wooden spoon");
    const spoon = world.itemList.list.find(t => t.name === "a wooden spoon");
    check("trade: bought what she makes, for 2: made, and carried", spoon && spoon.holder === world.player && w.salt("player") === salt + 2);
    refuses("buy for more than one has", () => pv.trade("jagna", 1000, "a house"), "carries");
    // Tomes (tomes.js): a quest's reward.
    w.makeTome("player", "netBook", "fisher", 2);
    check("makeTome: PLAYER holds Fisher II", w.has("player", "netBook") && world.find("netBook").name === "Fisher II" && world.find("netBook").tome.level === 2);
    refuses("a tome of a trade no tome teaches", () => w.makeTome("player", "bumBook", "bum", 1), "no tome teaches");
    refuses("a tome of level 4", () => w.makeTome("player", "bigBook", "fisher", 4), "1, 2 or 3");
    refuses("an actor makes no tome", () => pv.makeTome("player", "myBook", "fisher", 1), "not a verb for an actor");
    // A test's verb happens unilaterally: its check is skipped.
    test.give("jagna", "player", "crowbar");
    check("a test's give happens even out of reach and unasked", w.has("player", "crowbar"));
};
