// The quest's host (game/questHost.js, questParts.js), played as the page plays it, with stand-in AIs: Bori's quest and the black well.
//   check:questHost
const loader = require("../../qdl/tools/load.js");
const vox = require("../../tools/vox.js");
const { unshown } = require("../../game/questHost.js");
const { PLAYABLE, Town } = require("../../game/questParts.js");
const { SimDoor } = require("../../game/simDoor.js");
const { Bench } = require("../bench.js");
const { tested } = require("../voxText.js");

const bench = Bench("questHost"), { ok, refuses } = bench;
// A game of Bori's quest, or another's, and what a player does in it.
function game(opts = { newGame: true }, quest = "bori") {
    const play = bench.game({ ...opts, quest }), world = play.world, shown = () => play.view().quest;
    const giver = shown().people.length ? shown().people[0].who : null, beast = "TheNote.beast", bow = "TheNote.bow", lair = world.area(world.homeArea).from;
    return {
        play, world, quest: shown, giver, beast, bow, lair, line: () => (shown().people.find(p => p.who === giver) || { line: null }).line,
        say(reply) { const p = shown().people.find(x => x.who === giver), r = p && p.replies.find(x => x.say === reply); if (!r) throw new Error(`no reply "${reply}" to "${p && p.line}"`); return play.pick(giver, r.id, 0); },
        hunt: async (tool = null) => { await play.act({ act: "travel", to: lair }); await play.act({ act: "fight", target: beast, outcome: "kill", with: tool }); await play.act({ act: "travel", to: world.homeArea }); },
        salt: () => world.player.salt, journal: () => shown().journal.map(j => `${j.over || "now"}: ${j.line}`).join("; ")
    };
}
bench.run(async () => {
    // Yes, with the bow.
    let g = game();
    const name = g.play.view().talk.find(p => p.id === g.giver).name, view = g.play.view();
    ok(g.line() === "Can you read? I can't. What does this note say?" && g.quest().people[0].greet && g.journal() === "", "it begins: they speak first, and the Journal has nothing");
    ok(g.quest().heard.length === 2 && g.quest().heard.every(h => h.line.startsWith(name) && h.who !== g.giver) && g.quest().seen.join() === `${name}'s shutters are closed at noon.`, "two people and a house lead to them, by their own name");
    ok(view.travel.some(a => a.id === g.lair) && !view.topics.length && !g.world.stories.length, "the place the town opens off is known, and there are none of the cards' stories");
    const again = game({});
    ok(again.play.resumed && again.line() === g.line() && Object.keys(again.world.knowledge.facts).length === Object.keys(g.world.knowledge.facts).length, "closed before anything was said: it is there again");
    let r = g.say("Let me see.");
    ok(r.once.length === 1 && r.once[0].read === "It came again last night. No arrow stops it. Stay away from the water." && /killed my father/.test(g.line()) && r.view.quest.people[0].goesOn, "the note is read, and they go on");
    g.say("I'll kill it.");
    ok(g.journal() === "now: Kill the beast." && g.quest().compass.length === 1 && g.quest().compass[0].area === g.lair && g.quest().compass[0].words.startsWith("the beast, in "), "the Journal and the Compass");
    // The bow is theirs to lend, and nobody else's to take, till it is lent; then it can't be lost.
    await refuses(() => g.play.act({ act: "acquire", thing: g.bow, how: "steal" }), /can't be lost/, "the bow stolen before it is lent");
    ok(/can't be lost/.test((await bench.does(g.play, g.giver, { acts: [{ by: "you", verb: "give", thing: g.bow }] })).refused || ""), "the bow handed over in talk");
    r = g.say("I'll take it.");
    ok(r.did.join() === `gives you ${name}'s bow` && g.world.find(g.bow).holder === g.world.player && g.line() === "Is it dead yet?" && !g.quest().people[0].goesOn, "the bow is given, and they don't ask at once if it's dead");
    await refuses(() => g.play.act({ act: "drop", thing: g.bow }), /can't be lost/, "the bow dropped");
    ok((await bench.does(g.play, g.giver, { replies: [{ say: "Here.", does: { verb: "give", thing: g.bow } }] })).replies[0].refused, "the bow given away");
    // Typed talk in between is ordinary talk: told how things stand, and it settles nothing.
    const hers = id => g.play.prompt(id).parts.find(p => p.id === "matter");
    bench.calls();
    const t = await g.play.talk(g.giver, [], { say: "It's dead. Pay me." });
    await t.keeping;
    ok(bench.calls() > 0 && t.picked === null && g.line() === "Is it dead yet?", "typed talk that doesn't clearly mean a reply goes to the AI, and settles nothing");
    ok(/giving PLAYER an RPG quest/.test(hers(g.giver).text) && hers(g.giver).text.includes('journal: "Kill the beast."') && !hers(g.quest().heard.length ? g.quest().heard[0].who : g.play.people().find(p => p.id !== g.giver).id), "only the one with the quest is told of it, and how far it has got");
    const salt = g.salt(), pay_ = by => bench.does(g.play, g.giver, { acts: [{ by, verb: "pay", amount: 1 }] });
    ok(/paid when PLAYER answers/.test((await pay_("you")).refused || "") && g.salt() === salt, "talked into paying early: the sim refuses, or they'd pay twice");
    ok(!(await pay_("PLAYER")).refused, "the player can still pay them");
    // Saved in the middle, and taken up again.
    g.play.save();
    const was = JSON.stringify(g.quest());
    g = game({});
    ok(g.play.resumed && JSON.stringify(g.quest()) === was && g.world.find(g.bow).holder === g.world.player, "saved and taken up again: all as it was");
    await refuses(() => g.play.act({ act: "fight", target: g.beast, outcome: "kill", with: "TheNote.note" }), /no weapon/, "a kill with what isn't a carried weapon");
    ok(g.play.view().weapons.map(w => w.id).join() === g.bow, "the bow is a weapon to kill with");
    await g.hunt(g.bow);
    ok(g.journal() === "now: Tell " + name + " the beast is dead." && g.quest().compass[0].words === `${name}, here` && g.quest().people[0].greet && g.line() === "Is it dead?", "the beast dead: go back, and they ask as you come up");
    const purse = g.salt(), reply = g.quest().people[0].replies;
    ok(reply.length === 1 && reply[0].say === "Your bow killed it.", "killed with the bow: only that to say");
    r = (await g.play.talk(g.giver, [], { say: "That bow of yours did for it (meaning 1)" })).picked;
    ok(r.said === "Your bow killed it." && r.did.join() === "pays you 40 salt" && g.salt() === purse + 40 && g.journal() === `done: ${name} paid you.` && !g.quest().people.length && !g.quest().compass.length, "typed, and meant: picked as a tap would, paid double, and it's over");
    ok(!g.world.qdl.things[g.bow] && !hers(g.giver), "over: the bow is any bow, and they have nothing more to be told");
    // /undo puts it all back.
    const undo = await g.play.undo(g.giver, { reason: "I meant something else" });
    ok(g.salt() === purse && g.line() === "Is it dead?" && undo.undone.answer.includes("Your bow killed it."), "/undo: not paid, asked again, and what they took it for is there to tell them");
    g.say("Your bow killed it.");
    ok(g.salt() === purse + 40, "and paid again, once");
    await refuses(() => g.play.pick(g.giver, "TheNote/8/reply0.0"), /no such reply/, "a reply given twice");
    // Typed words that name a reply that isn't on offer: asked again, and answered as themselves.
    g = game();
    const wrong = await g.play.talk(g.giver, [], { say: "Your bow killed it (meaning 7)" });
    ok(wrong.picked === null && wrong.retries === 1 && wrong.text && g.line() === "Can you read? I can't. What does this note say?", "a reply not on offer now, meant: nothing picked");
    await wrong.keeping;
    const none = await g.play.talk(g.play.people().find(p => p.id !== g.giver).id, [], { say: "Let me see (meaning 1)" });
    ok(none.picked === null && none.retries === 1, "and to someone with no quest: nothing to pick");
    await none.keeping;

    // No, then yes, with your own.
    g = game();
    bench.calls();
    g.say("Not now."); g.say("Let me see."); g.say("No.");
    ok(g.line() === "The beast still lives. Will you kill it?" && g.quest().people[0].greet && g.journal() === "", "no: asked again next time, and nothing in the Journal");
    g.say("No."); g.say("I'll kill it."); g.say("I'll use my own.");
    ok(g.world.find(g.bow).holder.id === g.giver, "your own: the bow stays theirs");
    await g.hunt();
    const mine = g.salt();
    g.say("It's dead.");
    ok(g.salt() === mine + 20 && g.journal() === `done: ${name} paid you.`, "paid 20");

    // Lent the bow, and killed with your own.
    g = game();
    g.say("Let me see."); g.say("I'll kill it."); g.say("I'll take it.");
    await g.hunt();
    ok(g.quest().people[0].replies.map(x => x.say).join() === "It's dead.", "killed with your own, the bow in your pack: the plain pay");

    // The beast dead before you meet them; beaten only, it still lives.
    g = game();
    await g.play.act({ act: "travel", to: g.lair });
    await g.play.act({ act: "fight", target: g.beast, outcome: "subdue" });
    ok(g.line() === "Can you read? I can't. What does this note say?", "beaten, not dead: nothing changes");
    await g.play.act({ act: "fight", target: g.beast, outcome: "kill" });
    await g.play.act({ act: "travel", to: g.world.homeArea });
    ok(g.journal() === "", "dead before you meet them: nothing in the Journal");
    g.say("Let me see.");
    const first = g.salt();
    ok(g.line() === "That beast killed my father." && g.quest().people[0].goesOn, "the short talk");
    g.say("I killed it.");
    ok(g.salt() === first + 20 && g.journal() === `done: ${name} paid you.`, "and the pay");

    // The one who asks, dead: before you met, and after you said yes.
    g = game();
    await g.play.act({ act: "fight", target: g.giver, outcome: "kill" });
    ok(!g.quest().journal.length && !g.quest().people.length && !g.quest().heard.length && !g.quest().seen.length, "dead before you met: never mentioned");
    g = game();
    g.say("Let me see."); g.say("I'll kill it.");
    await g.play.act({ act: "fight", target: g.giver, outcome: "kill" });
    ok(g.journal() === `fail: ${name} is dead.` && !g.quest().compass.length, "dead after you said yes: failed, and the Journal says why");
    // What the game tells (happened; reports.js; plan-reports.md): the beast dead by anyone's hand or no one's, and its things gone.
    const told = (g, word, on, more = {}) => { const { day, hour } = g.world.verbs.time(); return g.play.act({ act: "happened", game: true, report: { word, by: null, on, with: null, how: null, n: 1, area: g.lair, time: { day, hour }, left: null, ...more } }); };
    const noun = (uid, kind, x = kind) => ({ id: 7, uid, kind, name: x }), you = g => noun(g.world.player.id, "human", "you");
    const killed = async (said, more, reply) => { // Bori said yes and lent the bow; then the beast dies so
        g = game();
        g.say("Let me see."); g.say("I'll kill it."); g.say("I'll take it.");
        await told(g, "kill", noun(g.beast, "water snake", "the beast"), { left: 0, ...more(g) });
        ok(g.quest().people[0].line === "Is it dead?" && g.quest().people[0].replies.map(x => x.say).join() === reply, `the beast told dead ${said}: "${reply}"`);
    };
    await killed("by the player, with the bow", g => ({ by: you(g), with: noun(g.bow, "bow") }), "Your bow killed it.");
    const pay = g.salt();
    g.say("Your bow killed it.");
    ok(g.salt() === pay + 40, "and paid double, as on the menu");
    await killed("by another, with a bow of theirs", g => ({ by: noun(g.quest().heard.length ? g.quest().heard[0].who : g.play.view().talk.find(p => p.id !== g.giver).id, "human"), with: noun(null, "bow") }), "It's dead.");
    await killed("by a fall", () => ({ how: "fall" }), "It's dead.");
    ok(!g.world.playerRecord.deeds.some(d => /fought|killed/.test(d.text)), "a fall is no deed of the player's");
    g = game();
    await told(g, "kill", noun(null, "giant rat"), { by: you(g) });
    await told(g, "make", noun(null, "gold ore"), { by: you(g), how: "dug", n: 2 });
    ok(g.line() === "Can you read? I can't. What does this note say?" && g.journal() === "", "what is no matter of the quest's is heard, and changes nothing");
    // The bow burned before it is lent: it can't be handed over, saying why, and the quest can still be done.
    g.say("Let me see."); g.say("I'll kill it.");
    await told(g, "destroy", noun(g.bow, "bow"), { how: "burned", area: g.world.homeArea });
    await refuses(() => g.say("I'll take it."), /gone for good: destroyed \(burned\)/, "the bow lent, burned");
    g.say("I'll use my own.");
    await g.hunt();
    g.say("It's dead.");
    ok(g.journal() === `done: ${name} paid you.`, "the bow burned before it is lent: done with your own");
    // Burned once lent.
    g = game();
    g.say("Let me see."); g.say("I'll kill it."); g.say("I'll take it.");
    await told(g, "destroy", noun(g.bow, "bow"), { how: "melted" });
    ok(!g.play.view().carrying.length && !g.play.view().weapons.length && g.journal() === "now: Kill the beast.", "the bow lent, and melted: no longer carried, and the quest goes on");
    const q = g.world.qdl.saved.quests.TheNote, rule = q.quest.rules[q.rule], led = rule.compass;
    rule.compass = "bow"; // as a quest that sends you to it would
    ok(g.quest().compass[0].words === `${name}'s bow, gone for good` && g.quest().compass[0].area === null, "the Compass, sent to it, says it is gone");
    rule.compass = led;
    g.play.save();
    g = game({});
    await g.hunt();
    ok(g.quest().people[0].replies.map(x => x.say).join() === "It's dead.", "saved, taken up again, and killed with your own");
    ok(bench.calls() === 0, "not one call to an AI for the quest's own words");
    // The black well: what a quest brings of its own, and a gift by its name (plan-abilities.md), vox's own checker reading it.
    const asked = (g, verb, args) => { const d = SimDoor(g.play); return d.ask({ game: d.game(), asks: [{ verb, args }] }).answers[0]; };
    const wellText = loader.quest("blackWell");
    g = game({ newGame: true }, "blackWell");
    const hermit = g.world.find(g.giver), its = g.play.view().talk.find(p => p.id === g.giver).name;
    ok(g.line() === "Drink from the well, and you'll see in the dark. You'll be weaker, for good." && g.quest().heard.length === 1 && g.quest().heard[0].line.startsWith(its) && g.quest().seen.join() === `Black water stands, still, by ${its}'s door.`, "the well's quest begins: someone and the well itself lead to whoever has it");
    const spot = asked(g, "places", { area: g.world.homeArea }).find(p => p.words === "an old well, its water black");
    ok(spot && spot.kind === "spot" && spot.by === hermit.household.id, "the well is a real spot, by their home");
    const text = asked(g, "abilities", { owner: "BlackWell" }), fileLines = wellText.split("\n");
    ok(text.split("\n").every((l, i) => !l.trim() || fileLines[i].includes(l.trim())) && text.includes("gives nightEyes"), "the game asks for its text through the door: whole, each line where it is in the file");
    ok(asked(g, "abilities", { owner: g.giver }) === null, "of a person: none");
    r = (await g.play.talk(g.giver, [], { say: "I'll have a sip (meaning 1)" })).picked;
    const gift = g.world.verbLog.filter(e => e.verb === "bestow");
    ok(r.did.join() === "gives you night eyes, for good" && g.journal() === "done: You drank from the black well." && gift.length === 1 && !gift[0].refused && JSON.stringify(gift[0].args) === JSON.stringify({ who: g.giver, to: g.world.player.id, what: "nightEyes", quest: "BlackWell" }), "the gift is given by its name, once");
    ok(g.world.playerRecord.deeds.some(d => d.text.endsWith(`${its} gives PLAYER night eyes, for good.`)), "and is told of as a payment is");
    await g.play.undo(g.giver);
    ok(g.quest().people.length === 1 && !g.world.verbLog.some(e => e.verb === "bestow" && !e.refused), "/undo: not given, and asked again");
    g.say("I'll drink.");
    g.play.save();
    g = game({}, "blackWell");
    ok(g.play.resumed && g.journal() === "done: You drank from the black well." && asked(g, "abilities", { owner: "BlackWell" }) === text, "over, saved and taken up again: the text is still there to ask for");
    g = game({ newGame: true }, "blackWell");
    r = g.say("No.");
    ok(!r.did.length && g.journal() === "done: You left the black well alone.", "no: nothing given");
    // A text vox can't take never begins; nor does a quest that would give a gift where the page can't show it.
    const { quest: ours } = loader, altered = async (name, change, f) => { loader.quest = n => n === name ? change(ours(n)) : ours(n); try { return await f(); } finally { loader.quest = ours; } };
    const line = fileLines.findIndex(l => l.includes("gives nightEyes")) + 1;
    await altered("blackWell", src => src.replace("hpMore", "hpMoar"), () => refuses(() => game({ newGame: true }, "blackWell"), new RegExp(`BlackWell's abilities: line ${line}: no stat "hpMoar"`), "a mistake in its abilities, in vox's words, on its line"));
    await altered("blackWell", src => src.replace("give nightEyes", "give owlEyes"), () => refuses(() => game({ newGame: true }, "blackWell"), /the abilities give no "owlEyes"/, "a gift it doesn't have"));
    await altered("blackWell", src => src.replace("    greet\n", "    on kill neighbor { give nightEyes; drink = drunk }\n    greet\n"), () => refuses(() => game({ newGame: true }, "blackWell"), /shows words or gives a gift, which the talk page can't show/, "a gift by something done"));
    // A thing of the quest's own: Bori's bow, like a club. Vox's checker is stood in for, till it says what a new thing is like.
    const real = vox.abilities("thing emberClub like warHammer { while held { darkSight 4 } }");
    ok(real.things.join() === "emberClub" && (!real.like || real.like.emberClub === "war hammer"), `vox's own checker, of a thing: ${JSON.stringify(real)}`);
    if (!real.like) console.log("     (vox's checker doesn't say yet what a new thing is like: a quest with one is refused in the town)");
    const brings = like => () => ({ things: ["bow"], conditions: [], gives: [], ...(like ? { like: { bow: like } } : {}) });
    await altered("bori", src => src.replace("  // what the world decides", "  abilities { thing bow like club { when strikes, 1 in 3 { burning for 4s } } }\n\n  // what the world decides"), async () => {
        const begun = reads => bench.game({ newGame: true, quest: "bori", reads });
        await refuses(() => begun(brings(null)), /doesn't say yet what a new thing is like/, "a thing of its own, and vox not saying what it is like");
        await refuses(() => begun(brings("moon club")), /neither vox nor data\/itemKinds.json has such an item kind/, "a thing like nothing there is");
        begun(brings("club"));
    });
    g = game({});
    g.say("Let me see."); g.say("I'll kill it."); g.say("I'll take it.");
    ok(g.play.view().weapons.map(w => w.id).join() === g.bow && g.world.itemKinds["bow@TheNote"].use === "weapon" && g.world.itemKinds["bow@TheNote"].name === "bow", "a thing of its own: a weapon, as what it is like is");
    await g.hunt(g.bow);
    g.say("Your bow killed it.");
    await g.play.act({ act: "drop", thing: g.bow });
    const dropped = asked(g, "staged", { area: g.world.homeArea }).find(x => x.uid === g.bow);
    ok(dropped && dropped.kind === "bow@TheNote" && asked(g, "abilities", { owner: dropped.kind.split("@")[1] }).includes("thing bow like club"), "and the game is told it by its name and its quest, and has its text, the quest over");
    // A creature of the quest's own: Bori's beast, like a water snake (plan-new-creatures.md). Vox reads its text, or a stand-in for it till it can.
    const { reads, vox: said } = tested(), row = '  abilities {\n    creature beast like waterSnake { looks "a snake as thick as a mast"; hp 9; relentless; resists stab }\n  }\n\n';
    if (said) console.log(`     (vox can't read a creature yet, "${said}": a stand-in reads it here)`);
    await altered("bori", src => src.replace("  // what the world decides", row + "  // what the world decides"), async () => {
        if (said) await refuses(() => game(), /TheNote's abilities: line \d+: "creature" begins nothing here/, "a creature of its own, which vox can't read yet");
        bench.game({ newGame: true, quest: "bori", reads });
    });
    g = game({});
    const beastNow = () => asked(g, "staged", { area: g.lair }).find(x => x.uid === g.beast);
    ok(beastNow().kind === "beast@TheNote" && beastNow().newKind === null && asked(g, "abilities", { owner: "TheNote" }).trim() === row.trim().slice("abilities {".length, -1).trim(), "a creature of its own: the game is told it by its name and its quest, and has its text");
    g.say("Let me see."); g.say("I'll kill it."); g.say("I'll take it.");
    await g.play.act({ act: "travel", to: g.lair });
    ok(g.play.view().fight.find(x => x.id === g.beast).job === "a beast", "the menu calls it a beast, never whose it is");
    await g.play.act({ act: "fight", target: g.beast, outcome: "kill", with: g.bow });
    await g.play.act({ act: "travel", to: g.world.homeArea });
    ok(!beastNow() && g.line() === "Is it dead?" && g.say("Your bow killed it.").did.join() === "pays you 40 salt", "killed with the bow, and paid double, as a plain water snake is");
    g.play.save();
    g = game({});
    ok(g.journal().startsWith("done: ") && asked(g, "abilities", { owner: "TheNote" }).includes("creature beast like waterSnake"), "over, saved and taken up again: its text is still there to ask for");

    // A game without the town's quest cards is the same town.
    const plain = bench.game({ newGame: true }), town = w => w.home.personList.list.filter(p => p !== w.player).map(p => `${p.id} ${p.jobType.id} ${p.age}`).join(), bare = game().world;
    ok(plain.view().quest === null && plain.world.stories.length > 0 && !plain.view().weapons.length && !plain.view().travel.some(a => a.id === g.lair) && plain.world.qdl === null, "the town's own game: its stories, and no quest");
    ok(town(plain.world) === town(bare) && !Object.values(bare.register).some(r => Number.isInteger(r.why.card)) && Object.keys(bare.areaHash).length < Object.keys(plain.world.areaHash).length, "without the cards: the same people, and none of the cards' people, things or Areas");
    await refuses(() => plain.pick(g.giver, "TheNote/2/reply0.0"), /no quest to answer/, "a reply in a game with no quest");
    await refuses(() => bench.game({ newGame: true, quest: "nobody" }), /no parts are written/, "a quest with no parts written");

    // Who plays whom, in other towns: whoever they are, they fit.
    const { Qdl } = loader.load(), M = g.play.M, quest = Qdl.read(loader.quest("bori")), TOWNS = 24;
    const cast = Array.from({ length: TOWNS }, (_, i) => {
        const { world } = new M.Sim({ population: 14, clockRate: 1, seed: i + 1, namedCast: false, story: false });
        return { world, ...PLAYABLE.bori.people(Town(world, M, quest)) };
    });
    ok(cast.every(c => c.bori.father === c.father && c.father.isDead && c.bori.age >= 18 && c.bori.isAlive && new Set([c.bori, c.guard, c.neighbor]).size === 3 && c.guard.jobType.id === "guard"), `the parts filled in ${TOWNS} other towns, each by someone who fits`);
    const wellQuest = Qdl.read(ours("blackWell")), alone = p => p.household.memberList.filter(x => x.isAlive).length === 1;
    ok(cast.every(c => { const { hermit, neighbor } = PLAYABLE.blackWell.people(Town(c.world, M, wellQuest)); return hermit !== neighbor && [hermit, neighbor].every(p => p.isAlive && p.age >= 18) && (alone(hermit) || !c.world.home.personList.list.some(p => p.isAlive && p !== c.world.player && p.age >= 18 && !p.visit && !p.hireling && !p.offStage && alone(p))); }), "and the well's, by one who lives alone where anyone does");
    const nobody = Town(cast[0].world, M, quest);
    await refuses(() => nobody.person("bori", "a dragon", () => false), /nobody in town can play bori: a dragon/, "nobody who fits");
    await refuses(() => bench.game({ newGame: true, quest: "shield" }), /no parts are written/, "a quest of ours nobody has written parts for");
    await refuses(() => unshown(Qdl.read(loader.quest("shield"))), /a hook, which the talk page can't show|a scene, which the talk page can't show/, "a quest with a scene or a hook");
});
