// A game, whole (game/game.js), with stand-in AIs: what is where as it begins, a turn of talk and all it does, /undo, slash commands, the
// journal, and the save: closed and taken up again, all is as it was.
//   node tests/game.js
const fs = require("fs");
const path = require("path");
const { Bench } = require("./bench.js");

const bench = Bench("game"), { ok, refuses, files } = bench;
const lines = file => fs.readFileSync(path.join(files.notes, file), "utf8").trim().split("\n").map(x => JSON.parse(x));

bench.run(async () => {
    const g = bench.game({ newGame: true }), { world, M } = g, me = world.player, view = g.view();
    ok(!g.resumed && view.game && view.time.hour === 11 && view.location.home, "a new game: late in the first morning, at home");

    // Where each Area opens off (Area.from): every chain ends, at a hub or none, and the town opens off its place.
    const home = M.Canon.World.places.find(p => p.name === M.Canon.Data.town.place);
    ok(Object.keys(world.areaHash).every(id => world.hubOf(id) || world.area(id).from === null) && world.hubOf(world.homeArea) === M.Canon.hubOf(home).id && world.area(world.homeArea).from === home.id
        && Object.values(world.areaHash).every(a => a.kind !== "hub" || a.from === null), "every Area opens off another, up to a hub");
    const hub = world.verbsFor({ role: "test" }).area(world.hubOf(world.homeArea));
    let below = world.homeArea;
    while (world.area(below).from !== hub.id) below = world.area(below).from; // the Area the home's chain reaches the hub by
    ok(hub.largo && hub.largo.words && hub.largo.letsOnto.length && hub.off.includes(below), "the home's hub says its kind, and what opens off it");

    // The cards' things: real where the player is, promised elsewhere till they come. A fixture stands, and is never held.
    const things = Object.values(world.register).filter(r => r.type === "thing"), at = r => M.Staging.where(world, r.id);
    ok(things.length && things.every(r => r.real ? world.itemList.list.includes(r.real) : !world.find(r.id) && !M.Staging.near(world, r)), "the cards' things: real near the player, promised elsewhere");
    ok(things.filter(r => M.Where.fixture(world, r.what.kind)).every(r => !at(r).holder && (at(r).area !== world.homeArea || at(r).at)), "a fixture stands, and is never held");
    ok(things.some(r => r.what.words) && things.filter(r => r.what.words).every(r => typeof r.what.words === "string"), "a note carries its words");

    // A turn of talk: a thing made, paid for and handed over; then taken back.
    const [who, other] = view.talk.map(p => p.id), salt = me.salt;
    let r = await g.talk(who, [], { greet: true });
    await r.keeping;
    ok(r.text && r.picked === null && Object.keys(r.taps).length === 2 && g.view().topics.length === 1, "a greeting: names to tap, and the topic it names heard of");
    const facts = () => Object.values(world.knowledge.facts).filter(f => f.kind === "said").length, was = facts();
    ok(was === 1, "what was said is kept");
    const talk = [{ who: "them", text: r.text }];
    r = await g.talk(who, talk, { say: "Make me a lantern for 3, would you?" });
    ok(r.acts.length === 3 && !r.refused && me.salt === salt - 3 && g.view().carrying.some(t => /lantern/.test(t.is)), "a lantern made, paid for and handed over");
    const undo = await g.undo(who, { reason: "too dear" });
    ok(undo.facts === 1 && facts() === was && me.salt === salt && !g.view().carrying.length && undo.undone.reason === "too dear" && undo.undone.answer === r.text, "/undo: all of it taken back, and nothing before it");
    await refuses(() => g.undo(who), /only the last answer/, "/undo twice");
    const quick = await g.talk(who, talk, { say: "And you?" }); // the next begins before what this said is kept
    await g.talk(who, [...talk, { who: "player", text: "And you?" }, { who: "them", text: quick.text }], { say: "Hm." });
    await g.undo(who);
    ok(facts() === was + 1, "/undo of a turn begun while the last was still being kept: the last is kept");
    r = await g.talk(who, talk, { say: "I read you the page.", undone: undo.undone });
    await r.keeping;
    ok(world.find(who).mind.feeling(me.id) === 1 && /^\[thinks again\]/.test(r.text) && r.acts.some(x => /feels warmer/.test(x)), "told what was taken back; and an act changes how they feel, by one");
    r = await g.talk(who, talk, { say: "Give me the moon." });
    ok(/theMoon/.test(r.refused) && r.correction && !r.acts.length, "an act the world refuses: said, and set right in one more line");
    await r.keeping;
    r = await g.talk(who, talk, { say: "Ask me for salt." });
    ok(r.replies.length === 3 && !r.replies[0].refused && r.replies[1].refused && r.replies[2].does === null, "replies: one that can't be done now says why");
    await r.keeping;
    const pay = await g.talk(who, talk, { say: r.replies[0].say, does: r.replies[0].does });
    ok(me.salt === salt - 1, "a reply's act is done as it is said");
    await pay.keeping;
    const { first, third } = require("../tools/fakeModels.js").names, tapped = await g.tap(who, talk, first, `Yes. Ask about {${third}} next.`);
    ok(Object.keys(tapped.taps).join() === third, "a tap: the answers for what its answer names");
    await tapped.keeping;
    r = await g.talk(who, talk, { say: "This will break." });
    ok(r.retries === 1 && Object.keys(r.taps).length === 2, "a bad answer is asked for again, once, and only its answers");
    await r.keeping;
    await refuses(() => g.talk(who, talk, { say: "Now fail." }), /failing, as asked/, "an AI that dies");

    // How often they have spoken: by talks, with or without Goodbye.
    const spoken = id => g.prompt(id).parts.find(p => p.id === "player").text.match(/spoken with PLAYER (\d+) time/)[1];
    ok(spoken(who) === "0" && spoken(other) === "0", "in the first talk: none before it");
    const left = await g.bye(who, [...talk, { who: "player", text: "Goodbye." }]);
    ok(left.memory && world.find(who).mind.memory.length === 1 && spoken(who) === "1", "goodbye: a memory of it, and one talk had");
    await (await g.talk(other, [], { greet: true })).keeping;
    await (await g.talk(who, talk, { greet: true })).keeping;
    ok(spoken(other) === "1" && spoken(who) === "1", "another talked with between, and no goodbye: a talk all the same");
    const last = g.prompt(who).parts.at(-1).text;
    ok(/^Remember, you are [^,]+, [^,]+ and [^,]+\.$/.test(last) && g.prompt(who).parts.find(p => p.id === "self").text.includes(last.slice("Remember, you are ".length, -1)), `three traits, first and last: ${last}`);

    // Slash commands, from the table of verbs.
    ok(g.commands(null).some(c => c.command === "wait") && g.commands(who).find(c => c.command === "give").args.join() === "thing", "the commands: in talk, to whom needn't be said");
    const hour = world.clock.now.hour;
    await g.command("/wait 1");
    ok(world.clock.now.hour === hour + 1 && g.view().time.hour === hour + 1, "/wait 1");
    const crafted = await g.talk(who, talk, { say: "[craft a tin lamp]", command: "/craft a tin lamp" });
    await crafted.keeping;
    ok(g.view().carrying.some(t => t.is === "a tin lamp"), "/craft in talk");
    await refuses(() => g.command("/craft a cyclotron"), /couldn't exist/, "a thing that couldn't exist");
    await refuses(() => g.command("/raise someone"), /isn't PLAYER's to do/, "a verb that isn't the player's");
    await refuses(() => g.command("/fly north"), /no action "fly"/, "no such verb");
    await g.command(`/test setLegacyLevel me airMage 2`);
    ok(g.view().legacies.some(l => l.id === "airMage" && l.level === 2), "/test: anything, unilaterally");

    // Notes, and the log of every talk.
    const note = g.note("a test", who, talk);
    ok(fs.existsSync(note.save) && lines("notes.jsonl").at(-1).context.includes("Remember, you are") && lines("notes.jsonl").some(x => x.kind === "undo"), "/note: the talk, the whole prompt and the sim; an undo is one too");
    ok(["greeting", "say", "tap", "undo", "bye", "failed"].every(k => lines("talks.jsonl").some(x => x.kind === k)), "every kind of thing said is in the log");

    // Away, saved, and taken up again.
    const away = Object.values(world.areaHash).find(a => a.id !== world.homeArea && !a.settlement);
    await g.act({ act: "travel", to: away.id });
    ok(!Object.values(world.register).some(x => !x.real && x.type === "thing" && M.Staging.near(world, x)), `travelled to ${away.name}: everything promised there is real`);
    await g.idle();
    const state = x => JSON.stringify({ view: x.view(), prompt: x.prompt(who), record: x.world.playerRecord, things: x.world.itemList.length, facts: Object.keys(x.world.knowledge.facts), pages: x.world.knowledge.pages });
    const again = bench.game();
    ok(again.resumed && state(again) === state(g), "closed and taken up again: the menu, what they are told, the record, the things and what is known, all as they were");
    const fresh = bench.game({ newGame: true });
    ok(!fresh.resumed && fresh.view().game !== view.game && !fresh.world.playerRecord.deeds.length && fresh.view().location.home, "a new game starts over");
    fs.writeFileSync(path.join(files.saves, `${M.Canon.Data.town.seed}.json`), JSON.stringify({ format: "community-save", version: 1 }));
    await refuses(() => bench.game(), /new game/, "a save from other code");
});
