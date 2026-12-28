// The sim's side of the door to the game (Ken, 26 Dec 2026, wn4: Join.md, jp1-jp3, jd1-jd3): what vox's seam
// (vox/js/sim.js) asks community's sim, and what it reports the player did. tools/serve.js hands POST /api/sim/ask
// and /api/sim/tell here and nothing else; this owns no game logic of its own.
//   const door = SimDoor(game)          game: the game being played (game/game.js): its world, its model M, and act
//   door.ask({ game, asks })             asks: [{ verb, args }], each a query the game may call, run by Verbs.call as
//                                        caller game -> { answers: [value, ...] }, in order. A refusal throws.
//   await door.tell({ game, act, args, clock, pack })
//                                        one report: act one of travel, take, drop, give, fight, as the player, with the
//                                        verb's own args (who, give's from: the player); or happened, { report }: a death,
//                                        or a thing made or gone for good, whoever did it (sim/reports.js; plan-reports.md). Done
//                                        through the menu's acts (game/player.js), so deeds, kills and the quest's check happen as
//                                        there (jd3), by the game: a fact, which reach doesn't refuse. clock { day, hour }:
//                                        the game's, which is the clock: the sim waits up to it first (jd2), and a sim
//                                        ahead of it is refused. pack: the uids of the sim's things the game's pack holds
//                                        after the act; checked against what the player holds (jd1), never copied,
//                                        since every take, drop and give is told: a difference means a report was lost.
//                                        -> { ok: true }
//   door.game()                          the game's id (world.game.id, set when the game began)
//   door.now()                           { game, clock: { day, hour }, player, home, here }: the game being played; the sim's
//                                        clock, which a game joining it starts its own from (its reports then carry the
//                                        game's); the player's person id, the home settlement's Area, and the Area the
//                                        player is in (vox's jn1, 27 Dec 2026)
// Every call names its game; another game's is refused, naming both (a vox save of an older community game).

// Each act the game reports: whose it is (the argument that names the player; null: anyone's, or no one's), and the rest
// of its arguments. A kill comes by happened, never by fight (HANDOFF-reports.md, e5).
const TELLS = { happened: [null, "report"], travel: ["who", "to"], take: ["who", "thing"], drop: ["who", "thing"], give: ["from", "to", "thing"], fight: ["who", "target", "outcome"] };

function SimDoor({ world, M, act: does }) {
    const game = () => world.game.id;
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
        if (doer && args[doer] !== world.player.id) fail(`${act}: the game reports what the player (${world.player.id}) did, not ${JSON.stringify(args[doer])}`);
        if (!clock || !Number.isInteger(clock.day) || !Number.isInteger(clock.hour)) fail(`a report carries the game's clock { day, hour }, not ${JSON.stringify(clock)}`);
        if (!Array.isArray(pack) || !pack.every(x => typeof x === "string")) fail(`a report carries the pack, the uids of the sim's things it holds, not ${JSON.stringify(pack)}`);
        const now = world.verbs.time(), behind = (clock.day - now.day) * 24 + clock.hour - now.hour;
        if (behind < 0) fail(`the sim is at day ${now.day}, hour ${now.hour}, ahead of the game's day ${clock.day}, hour ${clock.hour}: something passed time in the sim the game didn't`);
        if (behind > 0) await does({ act: "wait", hours: behind });
        const rest = Object.keys(args).filter(k => !TELLS[act].includes(k));
        if (rest.length) fail(`${act}: args the game doesn't report: ${rest.join(", ")}`);
        await does({ act, ...Object.fromEntries(own.map(k => [k, args[k]])), game: true });
        const sim = held(), game = [...pack].sort();
        if (sim.join() !== game.join()) fail(`after ${act}, the game's pack holds [${game.join(", ")}] of the sim's things, but the player holds [${sim.join(", ")}]: a take, drop or give wasn't reported`);
        return { ok: true };
    }
    const now = () => ({ game: game(), clock: { day: world.verbs.time().day, hour: world.verbs.time().hour }, player: world.player.id, home: world.homeArea, here: world.currentArea });
    return { ask, tell, game, now };
}

module.exports = { SimDoor };
