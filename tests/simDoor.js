// vox's door to the game (game/simDoor.js; Join.md), with stand-in AIs: what it asks, and what it tells the player did or what happened.
//   node tests/simDoor.js
const { SimDoor } = require("../game/simDoor.js");
const { Bench } = require("./bench.js");

const bench = Bench("simDoor"), { ok, refuses } = bench;
// Deaths and ends told by happened: what the town and the player's record make of each.
async function reported() {
    const game = bench.game({ newGame: true }), door = SimDoor(game), { world, M } = game, me = world.player.id, rec = world.playerRecord, v = world.verbs;
    const noun = (uid, kind, name = kind) => ({ id: 7, uid, kind, name }), mine = noun(me, "human", "you"), rat = noun(null, "giant rat");
    const told = (word, on, more = {}) => door.tell({ game: door.game(), act: "happened", clock: door.now().clock, pack: more.pack || [], args: { report: { word, by: null, on: typeof on === "string" ? noun(on, "human") : on, with: null, how: null, n: 1, area: world.homeArea, time: door.now().clock, left: null, ...more.report } } });
    const knows = text => { return M.Context.text(game.prompt(game.people()[0].id).parts).includes(text); };
    const deeds = () => rec.deeds.length, lastDeed = () => rec.deeds[rec.deeds.length - 1], roles = new Set(world.cards.flatMap(c => Object.values(c.roles).map(r => r.person)));
    const plain = () => world.home.personList.list.filter(p => p.isAlive && p !== world.player && p.id !== game.people()[0].id && !roles.has(p.id) && !world.stories.some(st => st.minds.some(m => m.person === p.id)));
    const [faller, slain, mauled, bystander] = plain();
    // By no one, by one of the town, by a beast, by the player.
    let n0 = deeds();
    await told("kill", faller.id, { report: { how: "fall" } });
    ok(v.fate(faller.id) === "killed" && knows(`${v.name(faller.id)} died (fall).`) && deeds() === n0 && !rec.killed.length, "a fall told: dead, the town knows how, and it is no deed of the player's");
    await told("kill", mauled.id, { report: { by: noun(bystander.id, "human"), with: noun(null, "axe") } });
    ok(knows(`${v.name(mauled.id)} was killed by ${v.name(bystander.id)} with an axe.`) && deeds() === n0, "killed by one of the town: theirs, not the player's");
    await told("kill", slain.id, { report: { by: mine } });
    ok(deeds() === n0 + 1 && lastDeed().text === `PLAYER killed ${v.name(slain.id)}.` && knows(lastDeed().text) && rec.killed.map(k => k.id).join() === slain.id, "killed by the player: a deed, and only that one theirs");
    const log = world.verbLog.length, saved = M.Save.write(world.sim);
    await told("kill", rat, { report: { by: mine, with: noun(null, "axe") } });
    await told("make", noun(null, "rock salt"), { report: { by: mine, how: "dug", n: 3 } });
    ok(world.verbLog.length === log && M.Save.write(world.sim) === saved, "a rat killed and salt dug: nothing of it kept");
    // A foe in an Area beyond town: a group killed there, the last of it by a beast, once the player has killed some; one of theirs or none.
    const groups = Object.values(world.register).filter(r => r.type === "group" && r.where.area !== world.homeArea);
    if (groups.length < 2) throw new Error("simDoor: the cards have fewer than two groups beyond town (the town's cards changed?)");
    const [g1, g2] = groups, there = g => ({ area: g.where.area });
    n0 = deeds();
    await told("kill", g1.id, { report: { ...there(g1), by: mine, left: 1 } });
    ok(v.fate(g1.id) === null && g1.left === 1 && deeds() === n0, "one of a group killed: the group stands, and it is no deed yet");
    await told("kill", g1.id, { report: { ...there(g1), by: rat, left: 0 } });
    ok(v.fate(g1.id) === "killed" && deeds() === n0 + 1 && /^PLAYER fought .*, and they are all dead\.$/.test(lastDeed().text) && lastDeed().where === g1.where.area, "the last of it killed by another: the player's deed, who killed some");
    await told("kill", g2.id, { report: { ...there(g2), how: "fire", left: 0 } });
    ok(v.fate(g2.id) === "killed" && deeds() === n0 + 1, "a group the player killed none of: no deed");
    // A thing: burned in the player's hands, the pack as it stands after it.
    const loose = Object.values(world.register).filter(r => r.type === "thing" && r.real && !M.Where.fixture(world, r.what.kind) && r.real.holder !== world.player);
    const [first, second] = loose;
    if (!second) throw new Error("simDoor: the cards put fewer than two things in town to be carried (the town's cards changed?)");
    for (const t of [first, second]) world.verbs.move(t.id, me);
    await refuses(() => told("destroy", first.id, { report: { how: "burned" }, pack: [first.id, second.id] }), /wasn't reported/, "a pack that still holds what burned");
    ok(v.fate(first.id) === "destroyed", "a report is a fact, whatever the pack says");
    await told("destroy", second.id, { report: { how: "burned", by: mine }, pack: [] });
    ok(lastDeed().text === `PLAYER destroyed ${second.what.name} (burned).` && knows(`was destroyed by PLAYER (burned).`) && game.view().carrying.length === 0, "a thing destroyed: out of the pack, a deed, and known in town");
    await refuses(() => told("destroy", second.id), /gone for good/, "the same again");
    await refuses(() => told("kill", faller.id), /dead already/, "a death told twice");
    await refuses(() => told("mine", rat), /no word "mine"/, "a word it hasn't");
    await refuses(() => game.act({ act: "happened", report: {} }), /the game's to tell/, "the page telling what happened");
    const hour = door.now().clock;
    await refuses(() => told("kill", rat, { report: { time: { day: hour.day + 1, hour: 0 } } }), /after the clock/, "a time after the clock");

    // Everyone at home can die of anything, and the town's page of them is there to say so (talk/kept.js, seen).
    const all = world.home.personList.list.concat(world.awayList.list.filter(p => world.areaOf(p) === world.homeArea)).filter(p => p !== world.player && p.isAlive && p.id !== game.people()[0].id);
    for (const p of all) await told("kill", p.id, { report: { how: "plague" } });
    ok(all.length > 5 && all.every(p => v.fate(p.id) === "killed"), `every other one of the ${all.length} at home, dead of a plague`);
    game.save();
    const later = bench.game();
    ok(later.resumed && M.Context.text(later.prompt(later.people()[0].id).parts).includes(`${v.name(faller.id)} died (fall).`) && later.world.verbs.fate(second.id) === "destroyed", "the game taken up again: the last of them still knows how the first died, and what is gone is gone");
}
bench.run(async () => {
    const play = bench.game({ newGame: true }), door = SimDoor(play), g = door.game(), world = play.world, M = play.M, me = world.player.id;
    const clock = () => door.now().clock;
    ok(door.now().game === g && clock().hour === 11, "now: the game and the sim's clock (the town run to 11)");
    ok(door.now().player === me && door.now().home === world.homeArea && door.now().here === world.homeArea, "now: the player, the home Area, and where they are (jn1)");
    // ask (jp1)
    const [home, staged] = door.ask({ game: g, asks: [{ verb: "area", args: { id: world.homeArea } }, { verb: "staged", args: { area: world.homeArea } }] }).answers;
    ok(home.id === world.homeArea && Array.isArray(staged), "ask answers a batch, in order");
    // What was promised in town is real from the start, and told (jn2); every place anything there is at, or lives in, is named (jn4).
    const [places, folk] = door.ask({ game: g, asks: [{ verb: "places", args: { area: world.homeArea } }, { verb: "residents", args: { area: world.homeArea } }] }).answers;
    const inTown = Object.values(world.register).filter(r => r.type === "thing" && r.real && !r.real.holder && world.verbs.whereIs(r.id) && M.Where.areaOf(world, r.real) === world.homeArea);
    if (!inTown.length) throw new Error("simDoor: no card puts a thing lying in town (the town's cards changed?)");
    ok(inTown.every(r => staged.some(x => x.uid === r.id && x.kind === r.what.kind && x.parent === world.homeArea)), "staged: the things lying in town from the start");
    const known = new Set(places.map(p => p.id));
    ok([...staged, ...folk].every(x => !x.at || known.has(x.at)) && folk.every(x => !x.household || places.some(p => p.kind === "home" && p.household === x.household)), "places: everything's at, and everyone's home, is one of them");
    await refuses(() => door.ask({ game: g, asks: [{ verb: "take", args: {} }] }), /is an action/, "ask of an action");
    await refuses(() => door.ask({ game: g, asks: [{ verb: "time", args: {} }] }), /isn't the game's to ask/, "ask of a verb not the game's");
    await refuses(() => door.ask({ game: g, asks: [{ verb: "area", args: { id: "nowhere" } }] }), /refused: .*no Area/, "ask refused by the verb");
    await refuses(() => door.ask({ game: "another", asks: [{ verb: "area", args: { id: world.homeArea } }] }), /another community game/, "ask of another game");
    // tell (jp2, jp3): to a card's Area with a thing promised lying in it (not met yet: its where is the promise's),
    // walked, then take it
    const lying = Object.values(world.register).find(r => r.type === "thing" && !r.real && r.where.area && r.where.area !== world.homeArea && !r.where.holder && !M.Where.fixture(world, r.what.kind)); // a fixture is never taken
    if (!lying) throw new Error("simDoor: no card puts a thing lying in an Area beyond town, to take, not a fixture (the town's cards changed?)");
    const to = lying.where.area, before = clock();
    await door.tell({ game: g, act: "travel", args: { who: me, to }, clock: before, pack: [] });
    ok(world.currentArea === to && door.now().here === to && door.now().home === world.homeArea, "travel told: the player is there");
    const promised = id => door.ask({ game: g, asks: [{ verb: "staged", args: { area: world.currentArea } }] }).answers[0].find(x => x.uid === id);
    ok(promised(lying.id) && promised(lying.id).kind === lying.what.kind, "staged: a thing lying there, real now, is still told");
    ok(clock().day === before.day && clock().hour === before.hour, "travel told: no journey hours pass in the sim (the game's clock)");
    const later = { day: before.day, hour: before.hour + 1 };
    await door.tell({ game: g, act: "take", args: { who: me, thing: lying.id }, clock: later, pack: [lying.id] });
    ok(world.find(lying.id).holder === world.player, "take told: the player holds it");
    ok(clock().hour === later.hour, "the sim waited up to the game's clock");
    ok(!promised(lying.id), "staged: a thing taken is no longer told");
    ok(world.verbLog.some(e => e.verb === "take" && e.args.thing === lying.id), "take told: in the verb log");
    await refuses(() => door.tell({ game: g, act: "drop", args: { who: me, thing: lying.id }, clock: later, pack: [lying.id] }), /a take, drop or give wasn't reported/, "a pack that disagrees");
    await refuses(() => door.tell({ game: g, act: "take", args: { who: me, thing: lying.id }, clock: before, pack: [] }), /ahead of the game's/, "a clock behind the sim's");
    await refuses(() => door.tell({ game: g, act: "pay", args: { who: me }, clock: later, pack: [] }), /no act "pay"/, "an act the game doesn't report");
    await refuses(() => door.tell({ game: g, act: "drop", args: { who: "someone", thing: lying.id }, clock: later, pack: [] }), /not "someone"/, "a report for someone else");
    // a kill of the player's (happened), of a foe the cards put in an Area (Staging); told as a fight's outcome it is refused, and nothing is done
    const slew = (id, area, clock, pack) => { const r = world.register[id], name = r && r.type === "group" ? r.what.name : world.verbs.name(id); return door.tell({ game: g, act: "happened", clock, pack, args: { report: { word: "kill", by: { id: 1, uid: me, kind: "human", name: "you" }, on: { id: 7, uid: id, kind: "human", name }, with: null, how: null, n: 1, area, time: clock, left: r && r.type === "group" ? 0 : null } } }); };
    const foe = Object.values(world.register).find(r => (r.type === "group" || r.type === "person") && r.what.difficulty && !r.real && r.where.area && r.where.area !== world.homeArea);
    if (!foe) throw new Error("simDoor: no card has a foe in an Area beyond town (the town's cards changed?)");
    const pack = world.find(lying.id).holder === world.player ? [lying.id] : [], lair = foe.where.area; // its where goes once it is real
    if (world.currentArea !== foe.where.area) await door.tell({ game: g, act: "travel", args: { who: me, to: foe.where.area }, clock: later, pack });
    await refuses(() => door.tell({ game: g, act: "fight", args: { who: me, target: foe.id, outcome: "kill" }, clock: later, pack }), /a kill is told by happened/, "a kill told as a fight's outcome");
    ok(world.verbs.fate(foe.id) === null, "a kill told as a fight's outcome: nothing done");
    await slew(foe.id, lair, later, pack);
    ok(world.verbs.fate(foe.id) === "killed", "a kill told: the foe's fate is killed");
    ok(world.playerRecord.deeds.some(d => /killed/.test(d.text)), "a kill told: a deed, as on the menu");
    await door.tell({ game: g, act: "travel", args: { who: me, to: world.homeArea }, clock: later, pack });
    // give (jn3): the thing handed to someone in town, theirs from then on, a deed and a gift
    const friend = world.home.personList.list.find(p => p.isAlive && p !== world.player && p.age >= 18 && !world.register[p.id]);
    await door.tell({ game: g, act: "travel", args: { who: me, to }, clock: later, pack }); // back for the thing: it lies where it was dropped, above
    ok(promised(lying.id), "staged: a thing dropped there is told again");
    await door.tell({ game: g, act: "take", args: { who: me, thing: lying.id }, clock: later, pack: [lying.id] });
    await door.tell({ game: g, act: "travel", args: { who: me, to: world.homeArea }, clock: later, pack: [lying.id] });
    await refuses(() => door.tell({ game: g, act: "give", args: { from: friend.id, to: me, thing: lying.id }, clock: later, pack: [lying.id] }), /what the player/, "a give by someone else");
    const liked = M.Influence.attitude(friend);
    await door.tell({ game: g, act: "give", args: { from: me, to: friend.id, thing: lying.id }, clock: later, pack: [] });
    ok(world.find(lying.id).holder === friend, "give told: they hold it");
    ok(world.playerRecord.deeds.some(d => /^PLAYER gave /.test(d.text)) && M.Influence.attitude(friend) >= liked, "give told: a deed, and no worse liked for it");
    // A report of a death in an Area the player has left (vox keeps it going a while: jn6): a group's and a person's are
    // facts too, told of where they fell, and the player stays where they are.
    const behind = Object.values(world.register).find(r => r.type === "group" && r.fate !== "killed" && !r.speaker && r.where.area && r.where.area !== world.homeArea);
    if (!behind) throw new Error("simDoor: no card has a second foe, a group in an Area beyond town (the town's cards changed?)");
    const lastDeed = () => world.playerRecord.deeds[world.playerRecord.deeds.length - 1];
    await slew(behind.id, behind.where.area, later, []);
    ok(world.verbs.fate(behind.id) === "killed" && world.currentArea === world.homeArea, "a group's end told from another Area: killed, the player still home");
    ok(lastDeed().where === behind.where.area && lastDeed().text.includes(world.area(behind.where.area).name), "a group's end told from another Area: the deed says where they fell");
    const left = world.home.personList.list.find(p => p.isAlive && p !== world.player && p !== friend && !world.register[p.id]);
    await door.tell({ game: g, act: "travel", args: { who: me, to }, clock: later, pack: [] });
    const stood = world.player.at;
    await slew(left.id, world.homeArea, later, []);
    ok(world.verbs.fate(left.id) === "killed" && world.currentArea === to && world.player.at === stood, "a person's end told from another Area: killed, the player where they were");
    ok(lastDeed().where === world.homeArea && world.playerRecord.killed.some(d => d.id === left.id && d.at === world.homeArea), "a person's end told from another Area: where they fell");
    await refuses(() => play.act({ act: "fight", target: friend.id, outcome: "kill" }), /only travel goes between Areas/, "the menu's fight with someone in another Area");
    // What happened, whoever did it (happened; reports.js; plan-reports.md): in a game of its own, on whoever and whatever it has.
    await reported();
});
