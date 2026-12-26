// The sim's side of the door to the game (Ken, 26 Dec 2026, wn4: Join.md, jp1-jp3, jd1-jd3): what vox's seam
// (vox/js/sim.js) asks community's sim, and what it reports the traveller did. tools/serve.js hands POST /api/sim/ask
// and /api/sim/tell here and nothing else; this owns no game logic of its own.
//   const door = SimDoor(chat, play)     chat: tools/chat.js's Chat (the world, its save); play: tools/play.js's Play
//   door.ask({ game, asks })             asks: [{ verb, args }], each a query the game may call, run by Verbs.call as
//                                        caller game -> { answers: [value, ...] }, in order. A refusal throws.
//   await door.tell({ game, act, args, clock, pack })
//                                        one report, as the traveller: act one of travel, take, drop, fight, with the
//                                        verb's own args (who: the traveller). Done through play's acts, so deeds,
//                                        kills and the quests' checks happen as on the menu (jd3), by the game: a
//                                        fact, which reach and plot armour don't refuse. clock { day, hour }:
//                                        the game's, which is the clock: the sim waits up to it first (jd2), and a sim
//                                        ahead of it is refused. pack: the uids of the sim's things the game's pack holds
//                                        after the act; checked against what the traveller holds (jd1), never copied,
//                                        since every take and drop is told: a difference means a report was lost.
//                                        -> { ok: true }
//   door.game()                          the game's id (world.said.game, set when the game began; tools/chat.js)
//   door.now()                           { game, clock: { day, hour } }: the game being played, and the sim's clock, which
//                                        a game joining it starts its own from (its reports then carry the game's)
// Every call names its game; another game's is refused, naming both (a vox save of an older community game).
//   node tools/simDoor.js --test         its tests, on a game of its own with the models faked (nothing spent)

const TELLS = { travel: "to", take: "thing", drop: "thing", fight: "target" }; // each act the game reports, and its main argument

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
        const main = TELLS[act];
        if (!main) fail(`no act ${JSON.stringify(act)} the game reports (${Object.keys(TELLS).join(", ")})`);
        if (!args || typeof args !== "object") fail(`${act}'s args are the verb's, as an object, not ${JSON.stringify(args)}`);
        if (args.who !== world.player.id) fail(`${act}: the game reports what the traveller (${world.player.id}) did, not ${JSON.stringify(args.who)}`);
        if (!clock || !Number.isInteger(clock.day) || !Number.isInteger(clock.hour)) fail(`a report carries the game's clock { day, hour }, not ${JSON.stringify(clock)}`);
        if (!Array.isArray(pack) || !pack.every(x => typeof x === "string")) fail(`a report carries the pack, the uids of the sim's things it holds, not ${JSON.stringify(pack)}`);
        const now = world.verbs.time(), behind = (clock.day - now.day) * 24 + clock.hour - now.hour;
        if (behind < 0) fail(`the sim is at day ${now.day}, hour ${now.hour}, ahead of the game's day ${clock.day}, hour ${clock.hour}: something passed time in the sim the game didn't`);
        if (behind > 0) await play.act({ act: "wait", hours: behind });
        const rest = Object.keys(args).filter(k => k !== "who" && k !== main && !(act === "fight" && k === "outcome"));
        if (rest.length) fail(`${act}: args the game doesn't report: ${rest.join(", ")}`);
        await play.act(act === "travel" ? { act, to: args.to, game: true } : act === "fight" ? { act, target: args.target, outcome: args.outcome, game: true } : { act, thing: args.thing, game: true });
        const sim = held(), game = [...pack].sort();
        if (sim.join() !== game.join()) fail(`after ${act}, the game's pack holds [${game.join(", ")}] of the sim's things, but the traveller holds [${sim.join(", ")}]: a take or drop wasn't reported`);
        return { ok: true };
    }
    const now = () => ({ game: game(), clock: { day: world.verbs.time().day, hour: world.verbs.time().hour } });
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
    (async () => {
        const chat = Chat(11, fake, { newGame: true });
        const play = Play(chat, { planRoot: path.join(os.tmpdir(), "community-simdoor-plans") });
        const door = SimDoor(chat, play), g = door.game(), world = chat.world, me = world.player.id;
        const clock = () => door.now().clock;
        ok(door.now().game === g && clock().hour === 11, "now: the game and the sim's clock (the town run to 11)");
        // ask (jp1)
        const [home, staged] = door.ask({ game: g, asks: [{ verb: "area", args: { id: world.homeArea } }, { verb: "staged", args: { area: world.homeArea } }] }).answers;
        ok(home.id === world.homeArea && Array.isArray(staged), "ask answers a batch, in order");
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
        ok(world.currentArea === to, "travel told: the traveller is there");
        ok(clock().day === before.day && clock().hour === before.hour, "travel told: no journey hours pass in the sim (the game's clock)");
        const later = { day: before.day, hour: before.hour + 1 };
        await door.tell({ game: g, act: "take", args: { who: me, thing: lying.id }, clock: later, pack: [lying.id] });
        ok(world.find(lying.id).holder === world.player, "take told: the traveller holds it");
        ok(clock().hour === later.hour, "the sim waited up to the game's clock");
        ok(world.verbLog.some(e => e.verb === "take" && e.args.thing === lying.id), "take told: in the verb log");
        await refuses(() => door.tell({ game: g, act: "drop", args: { who: me, thing: lying.id }, clock: later, pack: [lying.id] }), /a take or drop wasn't reported/, "a pack that disagrees");
        await refuses(() => door.tell({ game: g, act: "take", args: { who: me, thing: lying.id }, clock: before, pack: [] }), /ahead of the game's/, "a clock behind the sim's");
        await refuses(() => door.tell({ game: g, act: "give", args: { who: me }, clock: later, pack: [] }), /no act "give"/, "an act the game doesn't report");
        await refuses(() => door.tell({ game: g, act: "drop", args: { who: "someone", thing: lying.id }, clock: later, pack: [] }), /not "someone"/, "a report for someone else");
        // a kill: a foe the cards put in an Area (Staging), fought there
        const foe = Object.values(world.register).find(r => (r.type === "group" || r.type === "person") && r.what.difficulty && !r.real && r.where.area && r.where.area !== world.homeArea);
        if (!foe) throw new Error("simDoor --test: no card has a foe in an Area beyond town (the town's cards changed?)");
        const pack = world.find(lying.id).holder === world.player ? [lying.id] : [];
        if (world.currentArea !== foe.where.area) await door.tell({ game: g, act: "travel", args: { who: me, to: foe.where.area }, clock: later, pack });
        await door.tell({ game: g, act: "fight", args: { who: me, target: foe.id, outcome: "kill" }, clock: later, pack });
        ok(world.verbs.fate(foe.id) === "killed", "a kill told: the foe's fate is killed");
        ok(world.playerRecord.deeds.some(d => /killed/.test(d.text)), "a kill told: a deed, as on the menu");
        // a report is a fact: a kill of one a quest needs (plot armour) isn't refused when the game reports it
        const plotted = [...world.plot().keys()].map(id => world.find(id)).find(p => p && p.isAlive && p.mind && world.areaOf(p) === world.homeArea);
        if (!plotted) throw new Error("simDoor --test: no one in town a quest needs (world.plot), to kill (the town's cards changed?)");
        await door.tell({ game: g, act: "travel", args: { who: me, to: world.homeArea }, clock: later, pack });
        await door.tell({ game: g, act: "fight", args: { who: me, target: plotted.id, outcome: "kill" }, clock: later, pack });
        ok(world.verbs.fate(plotted.id) === "killed", "a kill of one a quest needs, told: not refused by plot armour");
        fs.rmSync(fake.game, { force: true });
        console.log(`simDoor --test: ${n - bad}/${n} passed`);
        if (bad) process.exit(1);
    })().catch(e => { console.error(e); process.exit(1); });
}
