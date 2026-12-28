// The sim's side of the door to the game (Ken, 26 Dec 2026, wn4: Join.md, jp1-jp3, jd1-jd3): what vox's seam
// (vox/js/sim.js) asks community's sim, and what it reports the traveller did. tools/serve.js hands POST /api/sim/ask
// and /api/sim/tell here and nothing else; this owns no game logic of its own.
//   const door = SimDoor(chat, play)     chat: tools/chat.js's Chat (the world, its save); play: tools/play.js's Play
//   door.ask({ game, asks })             asks: [{ verb, args }], each a query the game may call, run by Verbs.call as
//                                        caller game -> { answers: [value, ...] }, in order. A refusal throws.
//   await door.tell({ game, act, args, clock, pack })
//                                        one report: act one of travel, take, drop, give, fight, as the traveller, with the
//                                        verb's own args (who, give's from: the traveller); or happened, { report }: a death,
//                                        or a thing made or gone for good, whoever did it (reports.js; plan-reports.md). Done
//                                        through play's acts, so deeds, kills and the quests' checks happen as on the menu
//                                        (jd3), by the game: a fact, which reach and plot armour don't refuse. clock { day, hour }:
//                                        the game's, which is the clock: the sim waits up to it first (jd2), and a sim
//                                        ahead of it is refused. pack: the uids of the sim's things the game's pack holds
//                                        after the act; checked against what the traveller holds (jd1), never copied,
//                                        since every take, drop and give is told: a difference means a report was lost.
//                                        -> { ok: true }
//   door.game()                          the game's id (world.said.game, set when the game began; tools/chat.js)
//   door.now()                           { game, clock: { day, hour }, player, home, here }: the game being played; the sim's
//                                        clock, which a game joining it starts its own from (its reports then carry the
//                                        game's); the traveller's person id, the home settlement's Area, and the Area the
//                                        traveller is in (vox's jn1, 27 Dec 2026)
// Every call names its game; another game's is refused, naming both (a vox save of an older community game).
//   node tools/simDoor.js --test         its tests, on a game of its own with the models faked (nothing spent)

// Each act the game reports: whose it is (the argument that names the traveller; null: anyone's, or no one's), and the rest
// of its arguments. A kill comes by happened, never by fight (HANDOFF-reports.md, e5).
const TELLS = { happened: [null, "report"], travel: ["who", "to"], take: ["who", "thing"], drop: ["who", "thing"], give: ["from", "to", "thing"], fight: ["who", "target", "outcome"] };

function SimDoor(chat, play) {
    const M = chat.model, world = chat.world;
    const game = () => world.said.game;
    const fail = why => { throw new Error(`simDoor: ${why}`); };
    function checkGame(g) {
        if (typeof g !== "string") fail(`a call names its game (the id POST /api/newgame or this game gave), not ${JSON.stringify(g)}`);
        if (g !== game()) fail(`the call is for game ${g}, but community's sim is playing game ${game()}: the game's save is of another community game (start a new one in both)`);
    }
    function ask({ game: g, asks }) {
        checkGame(g);
        if (!Array.isArray(asks) || !asks.length) fail(`asks is a list of { verb, args }, not ${JSON.stringify(asks)}`);
        return { answers: asks.map(q => {
            const x = q && M.Verbs.hash[q.verb];
            if (!x) fail(`no verb ${JSON.stringify(q && q.verb)} to ask`);
            if (x.kind !== "query") fail(`${q.verb} is an action: the game reports what it did with tell, never ask`);
            if (!x.callers.includes("game")) fail(`${q.verb} isn't the game's to ask (its callers: ${x.callers.join(", ")})`);
            const r = M.Verbs.call(world, q.verb, q.args || {}, { role: "game" });
            if (!r.ok) fail(`ask ${q.verb} ${JSON.stringify(q.args)}: refused: ${r.refused}`);
            return r.value;
        }) };
    }
    const held = () => world.itemList.list.filter(t => t.holder === world.player && world.register[t.id]).map(t => t.id).sort();
    async function tell({ game: g, act, args, clock, pack }) {
        checkGame(g);
        if (!TELLS[act]) fail(`no act ${JSON.stringify(act)} the game reports (${Object.keys(TELLS).join(", ")})`);
        if (!args || typeof args !== "object") fail(`${act}'s args are the verb's, as an object, not ${JSON.stringify(args)}`);
        if (act === "fight" && args.outcome === "kill") fail("fight: a kill is told by happened, with the word kill, not as a fight's outcome");
        const [doer, ...own] = TELLS[act];
        if (doer && args[doer] !== world.player.id) fail(`${act}: the game reports what the traveller (${world.player.id}) did, not ${JSON.stringify(args[doer])}`);
        if (!clock || !Number.isInteger(clock.day) || !Number.isInteger(clock.hour)) fail(`a report carries the game's clock { day, hour }, not ${JSON.stringify(clock)}`);
        if (!Array.isArray(pack) || !pack.every(x => typeof x === "string")) fail(`a report carries the pack, the uids of the sim's things it holds, not ${JSON.stringify(pack)}`);
        const now = world.verbs.time(), behind = (clock.day - now.day) * 24 + clock.hour - now.hour;
        if (behind < 0) fail(`the sim is at day ${now.day}, hour ${now.hour}, ahead of the game's day ${clock.day}, hour ${clock.hour}: something passed time in the sim the game didn't`);
        if (behind > 0) await play.act({ act: "wait", hours: behind });
        const rest = Object.keys(args).filter(k => !TELLS[act].includes(k));
        if (rest.length) fail(`${act}: args the game doesn't report: ${rest.join(", ")}`);
        await play.act({ act, ...Object.fromEntries(own.map(k => [k, args[k]])), game: true });
        const sim = held(), game = [...pack].sort();
        if (sim.join() !== game.join()) fail(`after ${act}, the game's pack holds [${game.join(", ")}] of the sim's things, but the traveller holds [${sim.join(", ")}]: a take, drop or give wasn't reported`);
        return { ok: true };
    }
    const now = () => ({ game: game(), clock: { day: world.verbs.time().day, hour: world.verbs.time().hour }, player: world.player.id, home: world.homeArea, here: world.currentArea });
    return { ask, tell, game, now };
}

module.exports = { SimDoor };

if (require.main === module && process.argv.includes("--test")) {
    const fs = require("fs");
    const os = require("os");
    const path = require("path");
    const fake = require("./fakeModels.js");
    const { Chat } = require("./chat.js");
    const { Play } = require("./play.js");
    let n = 0, bad = 0;
    const ok = (cond, what) => { n++; if (!cond) { bad++; console.log(`FAIL ${what}`); } };
    const refuses = async (f, re, what) => { try { await f(); ok(false, `${what}: not refused`); } catch (e) { ok(re.test(e.message), `${what}: refused, but "${e.message}"`); } };
    // Deaths and ends told by happened: what the town, the traveller's record and the Author of an AI-written quest make of each.
    async function reported() {
        const file = path.join(os.tmpdir(), `community-simdoor-reports-${process.pid}.json`);
        let steps = []; // what the stand-in for the Author was sent, a step each
        const models = { ...fake, game: file, ask: (model, system, user, meta) => { if (meta && /step/.test(meta.reason)) steps.push(user); return fake.ask(model, system, user, meta); } };
        const chat = Chat(11, models, { newGame: true }), play = Play(chat, { planRoot: path.join(os.tmpdir(), "community-simdoor-plans") });
        const door = SimDoor(chat, play), { world, model: M } = chat, me = world.player.id, rec = world.playerRecord, v = world.verbs;
        const noun = (uid, kind, name = kind) => ({ id: 7, uid, kind, name }), mine = noun(me, "human", "you"), rat = noun(null, "giant rat");
        const told = (word, on, more = {}) => door.tell({ game: door.game(), act: "happened", clock: door.now().clock, pack: more.pack || [], args: { report: { word, by: null, on: typeof on === "string" ? noun(on, "human") : on, with: null, how: null, n: 1, area: world.homeArea, time: door.now().clock, left: null, ...more.report } } });
        const knows = text => { const other = chat.people()[0]; return chat.system(other.id).includes(text); };
        const deeds = () => rec.deeds.length, lastDeed = () => rec.deeds[rec.deeds.length - 1], roles = new Set(world.cards.flatMap(c => Object.values(c.roles).map(r => r.person)));
        const plain = () => world.home.personList.list.filter(p => p.isAlive && p !== world.player && p.id !== chat.people()[0].id && !roles.has(p.id) && !world.stories.some(st => st.minds.some(m => m.person === p.id)));
        const [faller, slain, mauled, bystander] = plain();
        // By no one, by one of the town, by a beast, by the traveller.
        let n0 = deeds();
        await told("kill", faller.id, { report: { how: "fall" } });
        ok(v.fate(faller.id) === "killed" && knows(`${v.name(faller.id)} died (fall).`) && deeds() === n0 && !rec.killed.length, "a fall told: dead, the town knows how, and it is no deed of the traveller's");
        await told("kill", mauled.id, { report: { by: noun(bystander.id, "human"), with: noun(null, "axe") } });
        ok(knows(`${v.name(mauled.id)} was killed by ${v.name(bystander.id)} with an axe.`) && deeds() === n0, "killed by one of the town: theirs, not the traveller's");
        await told("kill", slain.id, { report: { by: mine } });
        ok(deeds() === n0 + 1 && lastDeed().text === `The traveller killed ${v.name(slain.id)}.` && knows(lastDeed().text) && rec.killed.map(k => k.id).join() === slain.id, "killed by the traveller: a deed, and only that one theirs");
        const log = world.verbLog.length, saved = M.Save.write(world.sim);
        await told("kill", rat, { report: { by: mine, with: noun(null, "axe") } });
        await told("make", noun(null, "rock salt"), { report: { by: mine, how: "dug", n: 3 } });
        ok(world.verbLog.length === log && M.Save.write(world.sim) === saved, "a rat killed and salt dug: nothing of it kept");
        // A foe in an Area beyond town: a group killed there, the last of it by a beast, once the traveller has killed some; one of theirs or none.
        const groups = Object.values(world.register).filter(r => r.type === "group" && r.where.area !== world.homeArea);
        if (groups.length < 2) throw new Error("simDoor --test: the cards have fewer than two groups beyond town (the town's cards changed?)");
        const [g1, g2] = groups, there = g => ({ area: g.where.area });
        n0 = deeds();
        await told("kill", g1.id, { report: { ...there(g1), by: mine, left: 1 } });
        ok(v.fate(g1.id) === null && g1.left === 1 && deeds() === n0, "one of a group killed: the group stands, and it is no deed yet");
        await told("kill", g1.id, { report: { ...there(g1), by: rat, left: 0 } });
        ok(v.fate(g1.id) === "killed" && deeds() === n0 + 1 && /^The traveller fought .*, and they are all dead\.$/.test(lastDeed().text) && lastDeed().where === g1.where.area, "the last of it killed by another: the traveller's deed, who killed some");
        await told("kill", g2.id, { report: { ...there(g2), how: "fire", left: 0 } });
        ok(v.fate(g2.id) === "killed" && deeds() === n0 + 1, "a group the traveller killed none of: no deed");
        // A thing: burned in the traveller's hands, the pack as it stands after it.
        const loose = Object.values(world.register).filter(r => r.type === "thing" && r.real && !M.Where.fixture(world, r.what.kind) && r.real.holder !== world.player);
        const [first, second] = loose;
        if (!second) throw new Error("simDoor --test: the cards put fewer than two things in town to be carried (the town's cards changed?)");
        for (const t of [first, second]) world.verbs.move(t.id, me);
        await refuses(() => told("destroy", first.id, { report: { how: "burned" }, pack: [first.id, second.id] }), /wasn't reported/, "a pack that still holds what burned");
        ok(v.fate(first.id) === "destroyed", "a report is a fact, whatever the pack says");
        await told("destroy", second.id, { report: { how: "burned", by: mine }, pack: [] });
        ok(lastDeed().text === `The traveller destroyed ${second.what.name} (burned).` && knows(`was destroyed by the traveller (burned).`) && play.view().carrying.length === 0, "a thing destroyed: out of the pack, a deed, and known in town");
        await refuses(() => told("destroy", second.id), /gone for good/, "the same again");
        await refuses(() => told("kill", faller.id), /dead already/, "a death told twice");
        await refuses(() => told("mine", rat), /no word "mine"/, "a word it hasn't");
        await refuses(() => play.act({ act: "happened", report: {} }), /the game's to tell/, "the page telling what happened");
        const hour = door.now().clock;
        await refuses(() => told("kill", rat, { report: { time: { day: hour.day + 1, hour: 0 } } }), /after the clock/, "a time after the clock");

        // An AI-written quest under way that loses its own: a thing, a foe and someone in it at once are one step for its Author.
        const card = world.cards.findIndex((c, i) => Object.values(world.register).some(r => r.why.card === i && r.type === "thing" && !(r.real && r.real.gone)) && Object.values(c.roles).some(r => r.person && v.isAlive(r.person)));
        if (card < 0) throw new Error("simDoor --test: no card has a thing of its own and someone of the town in it (the town's cards changed?)");
        play.learn(`Have you heard of ${world.stories[card].topic}?`, chat.people()[0].id);
        await play.idle();
        ok(steps.length === 1 && world.liveQuests[card].steps.length === 1, "a quest heard of: its first step");
        const its = Object.values(world.register).find(r => r.why.card === card && r.type === "thing" && !(r.real && r.real.gone));
        if (!its.real) await play.act({ act: "travel", to: its.where.area || world.register[its.where.holder].where.area });
        const person = Object.values(world.cards[card].roles).map(r => r.person).find(id => id && v.isAlive(id));
        steps = [];
        const burned = its.real.holder === world.player ? [] : undefined;
        await told("destroy", its.id, { report: { how: "burned", area: world.currentArea }, pack: burned });
        await told("kill", person, { report: { how: "smoke" } });
        ok(!steps.length && play.view().quests[card].live.writing, "lost one after the other: the Author isn't called for each, and the menu says a step is coming");
        const both = () => steps.length === 1 && steps[0].includes(`${its.what.name} [${its.id}] is gone for good: destroyed (burned); ${v.name(person)} (${person}) is dead: died (smoke).`);
        chat.save();
        await Play(Chat(11, models), { planRoot: path.join(os.tmpdir(), "community-simdoor-plans") }).idle();
        ok(both(), "saved then, and taken up again: its Author is told of both, in one step");
        steps = [];
        chat.save(); // the game this test goes on with, over the one taken up again
        for (const until = Date.now() + 9000; !steps.length && Date.now() < until;) await new Promise(r => setTimeout(r, 100));
        ok(both(), "and so it is in the game played on, by itself, once nothing more is lost for some seconds");
        await play.idle();
        ok(steps[0].includes(`${its.id}: ${its.what.name}, gone for good: destroyed (burned)`) && steps[0].includes("dead (died (smoke))"), "and its brief says what is gone, and how they died");
        await play.idle();
        ok(steps.length === 1, "and not told again");
        // One whose step waits on something that can't be asked any more, or on what has just happened: one step too.
        const live = world.liveQuests[card], now = live.steps[live.steps.length - 1].step, other = Object.values(world.register).find(r => r.type === "thing" && r.real && !r.real.gone);
        steps = [];
        now.next = { said: null, check: `w.whereIs("${other.id}") === "nowhere"`, means: "it is nowhere" };
        await told("destroy", other.id, { report: { how: "burned" } });
        await play.idle();
        ok(steps.length === 1 && /can't be asked any more: .*gone for good/.test(steps[0]), "a step waiting to ask after what is gone: its Author is told");
        const last = plain().find(p => p !== bystander), step = live.steps[live.steps.length - 1].step;
        steps = [];
        step.next = { said: null, check: `!w.isAlive("${last.id}")`, means: "they are dead" };
        step.minds = [{ person: last.id, line: "a test", opens: "no" }];
        await told("kill", last.id, { report: { how: "fall" } });
        await play.idle();
        ok(steps.length === 1 && /is dead: died \(fall\)\. This has happened, as the sim shows: they are dead/.test(steps[0]), "a step waiting for the very death: one step, told of both");
        // Everyone at home can die of anything, and the town's page of them is there to say so (chat.deed).
        const all = world.home.personList.list.concat(world.awayList.list.filter(p => world.areaOf(p) === world.homeArea)).filter(p => p !== world.player && p.isAlive && p !== chat.people()[0] && p.id !== chat.people()[0].id);
        for (const p of all) await told("kill", p.id, { report: { how: "plague" } });
        ok(all.length > 5 && all.every(p => v.fate(p.id) === "killed"), `every other one of the ${all.length} at home, dead of a plague`);
        await play.leave();
        chat.save();
        const later = Chat(11, models), teller = later.people()[0];
        ok(later.resumed && later.system(teller.id).includes(`${v.name(faller.id)} died (fall).`) && later.world.verbs.fate(its.id) === "destroyed", "the game taken up again: the last of them still knows how the first died, and what is gone is gone");
        fs.rmSync(file, { force: true });
    }
    (async () => {
        const chat = Chat(11, fake, { newGame: true });
        const play = Play(chat, { planRoot: path.join(os.tmpdir(), "community-simdoor-plans") });
        const door = SimDoor(chat, play), g = door.game(), world = chat.world, me = world.player.id;
        const clock = () => door.now().clock;
        ok(door.now().game === g && clock().hour === 11, "now: the game and the sim's clock (the town run to 11)");
        ok(door.now().player === me && door.now().home === world.homeArea && door.now().here === world.homeArea, "now: the traveller, the home Area, and where they are (jn1)");
        // ask (jp1)
        const [home, staged] = door.ask({ game: g, asks: [{ verb: "area", args: { id: world.homeArea } }, { verb: "staged", args: { area: world.homeArea } }] }).answers;
        ok(home.id === world.homeArea && Array.isArray(staged), "ask answers a batch, in order");
        // What was promised in town is real from the start, and told (jn2); every place anything there is at, or lives in, is named (jn4).
        const [places, folk] = door.ask({ game: g, asks: [{ verb: "places", args: { area: world.homeArea } }, { verb: "residents", args: { area: world.homeArea } }] }).answers;
        const inTown = Object.values(world.register).filter(r => r.type === "thing" && r.real && !r.real.holder && world.verbs.whereIs(r.id) && chat.model.Where.areaOf(world, r.real) === world.homeArea);
        if (!inTown.length) throw new Error("simDoor --test: no card puts a thing lying in town (the town's cards changed?)");
        ok(inTown.every(r => staged.some(x => x.uid === r.id && x.kind === r.what.kind && x.parent === world.homeArea)), "staged: the things lying in town from the start");
        const known = new Set(places.map(p => p.id));
        ok([...staged, ...folk].every(x => !x.at || known.has(x.at)) && folk.every(x => !x.household || places.some(p => p.kind === "home" && p.household === x.household)), "places: everything's at, and everyone's home, is one of them");
        await refuses(() => door.ask({ game: g, asks: [{ verb: "take", args: {} }] }), /is an action/, "ask of an action");
        await refuses(() => door.ask({ game: g, asks: [{ verb: "time", args: {} }] }), /isn't the game's to ask/, "ask of a verb not the game's");
        await refuses(() => door.ask({ game: g, asks: [{ verb: "area", args: { id: "nowhere" } }] }), /refused: .*no Area/, "ask refused by the verb");
        await refuses(() => door.ask({ game: "another", asks: [{ verb: "area", args: { id: world.homeArea } }] }), /another community game/, "ask of another game");
        // tell (jp2, jp3): to a card's Area with a thing promised lying in it (not met yet: its where is the promise's),
        // walked, then take it
        const lying = Object.values(world.register).find(r => r.type === "thing" && !r.real && r.where.area && r.where.area !== world.homeArea && !r.where.holder && !chat.model.Where.fixture(world, r.what.kind)); // a fixture is never taken
        if (!lying) throw new Error("simDoor --test: no card puts a thing lying in an Area beyond town, to take, not a fixture (the town's cards changed?)");
        const to = lying.where.area, before = clock();
        await door.tell({ game: g, act: "travel", args: { who: me, to }, clock: before, pack: [] });
        ok(world.currentArea === to && door.now().here === to && door.now().home === world.homeArea, "travel told: the traveller is there");
        const promised = id => door.ask({ game: g, asks: [{ verb: "staged", args: { area: world.currentArea } }] }).answers[0].find(x => x.uid === id);
        ok(promised(lying.id) && promised(lying.id).kind === lying.what.kind, "staged: a thing lying there, real now, is still told");
        ok(clock().day === before.day && clock().hour === before.hour, "travel told: no journey hours pass in the sim (the game's clock)");
        const later = { day: before.day, hour: before.hour + 1 };
        await door.tell({ game: g, act: "take", args: { who: me, thing: lying.id }, clock: later, pack: [lying.id] });
        ok(world.find(lying.id).holder === world.player, "take told: the traveller holds it");
        ok(clock().hour === later.hour, "the sim waited up to the game's clock");
        ok(!promised(lying.id), "staged: a thing taken is no longer told");
        ok(world.verbLog.some(e => e.verb === "take" && e.args.thing === lying.id), "take told: in the verb log");
        await refuses(() => door.tell({ game: g, act: "drop", args: { who: me, thing: lying.id }, clock: later, pack: [lying.id] }), /a take, drop or give wasn't reported/, "a pack that disagrees");
        await refuses(() => door.tell({ game: g, act: "take", args: { who: me, thing: lying.id }, clock: before, pack: [] }), /ahead of the game's/, "a clock behind the sim's");
        await refuses(() => door.tell({ game: g, act: "pay", args: { who: me }, clock: later, pack: [] }), /no act "pay"/, "an act the game doesn't report");
        await refuses(() => door.tell({ game: g, act: "drop", args: { who: "someone", thing: lying.id }, clock: later, pack: [] }), /not "someone"/, "a report for someone else");
        // a kill of the traveller's (happened), of a foe the cards put in an Area (Staging); told as a fight's outcome it is refused, and nothing is done
        const slew = (id, area, clock, pack) => { const r = world.register[id], name = r && r.type === "group" ? r.what.name : world.verbs.name(id); return door.tell({ game: g, act: "happened", clock, pack, args: { report: { word: "kill", by: { id: 1, uid: me, kind: "human", name: "you" }, on: { id: 7, uid: id, kind: "human", name }, with: null, how: null, n: 1, area, time: clock, left: r && r.type === "group" ? 0 : null } } }); };
        const foe = Object.values(world.register).find(r => (r.type === "group" || r.type === "person") && r.what.difficulty && !r.real && r.where.area && r.where.area !== world.homeArea);
        if (!foe) throw new Error("simDoor --test: no card has a foe in an Area beyond town (the town's cards changed?)");
        const pack = world.find(lying.id).holder === world.player ? [lying.id] : [], lair = foe.where.area; // its where goes once it is real
        if (world.currentArea !== foe.where.area) await door.tell({ game: g, act: "travel", args: { who: me, to: foe.where.area }, clock: later, pack });
        await refuses(() => door.tell({ game: g, act: "fight", args: { who: me, target: foe.id, outcome: "kill" }, clock: later, pack }), /a kill is told by happened/, "a kill told as a fight's outcome");
        ok(world.verbs.fate(foe.id) === null, "a kill told as a fight's outcome: nothing done");
        await slew(foe.id, lair, later, pack);
        ok(world.verbs.fate(foe.id) === "killed", "a kill told: the foe's fate is killed");
        ok(world.playerRecord.deeds.some(d => /killed/.test(d.text)), "a kill told: a deed, as on the menu");
        // a report is a fact: a kill of one a quest needs (plot armour) isn't refused when the game reports it
        const plotted = [...world.plot().keys()].map(id => world.find(id)).find(p => p && p.isAlive && p.mind && world.areaOf(p) === world.homeArea);
        if (!plotted) throw new Error("simDoor --test: no one in town a quest needs (world.plot), to kill (the town's cards changed?)");
        await door.tell({ game: g, act: "travel", args: { who: me, to: world.homeArea }, clock: later, pack });
        await slew(plotted.id, world.homeArea, later, pack);
        ok(world.verbs.fate(plotted.id) === "killed", "a kill of one a quest needs, told: not refused by plot armour");
        // give (jn3): the thing handed to someone in town, theirs from then on, a deed and a gift
        const friend = world.home.personList.list.find(p => p.isAlive && p !== world.player && p.age >= 18 && !world.register[p.id]);
        await door.tell({ game: g, act: "travel", args: { who: me, to }, clock: later, pack }); // back for the thing: it lies where it was dropped, above
        ok(promised(lying.id), "staged: a thing dropped there is told again");
        await door.tell({ game: g, act: "take", args: { who: me, thing: lying.id }, clock: later, pack: [lying.id] });
        await door.tell({ game: g, act: "travel", args: { who: me, to: world.homeArea }, clock: later, pack: [lying.id] });
        await refuses(() => door.tell({ game: g, act: "give", args: { from: friend.id, to: me, thing: lying.id }, clock: later, pack: [lying.id] }), /what the traveller/, "a give by someone else");
        const liked = chat.model.Influence.attitude(friend);
        await door.tell({ game: g, act: "give", args: { from: me, to: friend.id, thing: lying.id }, clock: later, pack: [] });
        ok(world.find(lying.id).holder === friend, "give told: they hold it");
        ok(world.playerRecord.deeds.some(d => /^The traveller gave /.test(d.text)) && chat.model.Influence.attitude(friend) >= liked, "give told: a deed, and no worse liked for it");
        // A report of a death in an Area the traveller has left (vox keeps it going a while: jn6): a group's and a person's are
        // facts too, told of where they fell, and the traveller stays where they are.
        const behind = Object.values(world.register).find(r => r.type === "group" && r.fate !== "killed" && !r.speaker && r.where.area && r.where.area !== world.homeArea);
        if (!behind) throw new Error("simDoor --test: no card has a second foe, a group in an Area beyond town (the town's cards changed?)");
        const lastDeed = () => world.playerRecord.deeds[world.playerRecord.deeds.length - 1];
        await slew(behind.id, behind.where.area, later, []);
        ok(world.verbs.fate(behind.id) === "killed" && world.currentArea === world.homeArea, "a group's end told from another Area: killed, the traveller still home");
        ok(lastDeed().where === behind.where.area && lastDeed().text.includes(world.area(behind.where.area).name), "a group's end told from another Area: the deed says where they fell");
        const left = world.home.personList.list.find(p => p.isAlive && p !== world.player && p !== friend && !world.register[p.id]);
        await door.tell({ game: g, act: "travel", args: { who: me, to }, clock: later, pack: [] });
        const stood = world.player.at;
        await slew(left.id, world.homeArea, later, []);
        ok(world.verbs.fate(left.id) === "killed" && world.currentArea === to && world.player.at === stood, "a person's end told from another Area: killed, the traveller where they were");
        ok(lastDeed().where === world.homeArea && world.playerRecord.killed.some(d => d.id === left.id && d.at === world.homeArea), "a person's end told from another Area: where they fell");
        await refuses(() => play.act({ act: "fight", target: friend.id, outcome: "kill" }), /only travel goes between Areas/, "the menu's fight with someone in another Area");
        // What happened, whoever did it (happened; reports.js; plan-reports.md): in a game of its own, on whoever and whatever it has.
        await reported();
        fs.rmSync(fake.game, { force: true });
        console.log(`simDoor --test: ${n - bad}/${n} passed`);
        if (bad) process.exit(1);
    })().catch(e => { console.error(e); process.exit(1); });
}
