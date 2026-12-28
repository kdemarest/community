// What the player does from the menu (Ken, 13 Dec 2026: "nothing on the menu seems like it is not a verb"): each a verb of the sim's,
// done as the player, and the deed told. This is the talk simulator's stand-in for the game: in the game, vox plays the player's
// world, and tells what they did (game: true on travel, take, drop, give and fight; happened): the same bookkeeping, but a fact, which
// reach doesn't refuse (Ken, 26 Dec 2026, jd3; game/simDoor.js).
//   const player = Player({ world, M, about, ends, kitFor })
//   player.acts      act -> what it does, given its arguments: travel { to }, wait { hours }, take { thing }, drop { thing },
//        give { to, thing }, acquire { thing, how }, fight { target, outcome, with }, approach { who } (a group), raise { who },
//        legacy { add }, legacyLevel { legacy, level } (a test's), happened { report }
//   player.ways      how a thing someone has may be got: { done: { how: its row }, said: [how] } (data/questTypes.js, routes)
//   player.outcomes  how a fight may end, the player's to pick until the game has combat (Ken, 12 Dec 2026, d1)
// kitFor(area)       the kit of a settlement's culture is written if it is missing, before the player comes (tools/kit.js)
const { cap } = require("./about.js");

const OUTCOMES = ["kill", "subdue", "flee", "lose"];

function Player({ world, M, about, ends, kitFor }) {
    const { PlayerRecord, QuestTypes, Staging, Verbs, Where } = M, { before, deed, here, holder, item, nameOf } = about, me = world.player.id;
    const routes = Object.entries(QuestTypes.routes).filter(([, r]) => r.item);
    const ways = { done: Object.fromEntries(routes.filter(([, r]) => ["deed", "both", "legacy"].includes(r.by))), said: routes.filter(([, r]) => ["talk", "both"].includes(r.by)).map(([id]) => id) };
    const mine = world.verbsFor({ role: "actor", person: me }), told = world.verbsFor({ role: "game" }), test = world.verbsFor({ role: "test" });
    // Who does an act: the player, from the menu; or the game, telling what the player did.
    const by = game => game ? { travel: to => told.travel(me, to), take: id => told.take(me, id), drop: id => told.drop(me, id), give: (to, id) => told.give(me, to, id), fight: (t, o) => told.fight(me, t, o) } : mine;
    const isWeapon = t => !!t.kind && world.itemKinds[t.kind].use === "weapon"; // no kind: the sim's own tests' things
    const someone = (id, what) => { const p = world.find(id); if (!p || !p.mind) throw new Error(`play: no one "${id}" ${what}`); return p; };

    const acts = {
        async travel({ to, game }) {
            await kitFor(world.area(to));
            by(game).travel(to);
        },
        wait: ({ hours }) => mine.wait(hours),
        take({ thing: id, game }) {
            const t = item(id), who = holder(t);
            if (who) throw new Error(`play: ${who} has ${nameOf(t)}: acquire it (${Object.keys(ways.done).join(", ")}), or ask for it`);
            if (t.holder || t.area !== here()) throw new Error(`play: ${nameOf(t)} isn't lying here`);
            before(t);
            by(game).take(id);
        },
        // It works, as the player chooses. What the town sees, it hears of.
        acquire({ thing: id, how }) {
            const t = item(id), who = holder(t), had = t.holder, way = ways.done[how];
            if (!way) throw new Error(`play: no way "${how}" (${Object.keys(ways.done).join(", ")})`);
            if (!who) throw new Error(`play: no one here has ${nameOf(t)}: take it`);
            before(t);
            mine.acquire(id, how);
            deed(`${cap(who)} ${way.did} ${nameOf(t)}, by PLAYER${way.seen ? "" : " (unseen)"}.`, way.seen ? had.id : null);
        },
        drop: ({ thing: id, game }) => by(game).drop(item(id).id),
        give({ to, thing: id, game }) {
            const t = item(id), p = someone(to, `to give ${nameOf(t)} to`);
            before(p);
            by(game).give(p.id, id);
            deed(`PLAYER gave ${p.text.called} ${nameOf(t)}.`);
        },
        // It happens in the Area they are in: this one, or, as the game tells it, one the player has left, which vox keeps going a
        // while (jn6). The game tells a kill by happened, never by this. with: the carried weapon it is done with, or none for the
        // player's own; a quest of the quest language notices a kill.
        fight({ target, outcome, game, with: tool = null }) {
            if (tool && !about.carried().some(t => t.id === tool && isWeapon(t))) throw new Error(`play: PLAYER carries no weapon "${tool}" to fight with`);
            const r = world.register[target], group = r && r.type === "group" ? r : null, p = group ? null : someone(target, "to fight");
            const at = group ? group.where.area : world.areaOf(p), done = () => by(game).fight(target, outcome);
            if (p && (!game || at === here())) before(p);
            if (outcome === "kill") {
                const t = tool && item(tool), { day, hour } = world.clock.now;
                return ends.befalls({ word: "kill", by: ends.noun(me, "player", world.player.text.called), on: group ? ends.noun(group.id, group.what.kind, group.what.name) : ends.noun(p.id, "person", p.text.called),
                    with: t ? ends.noun(t.id, t.kind, nameOf(t)) : null, how: null, n: 1, area: at, time: { day, hour }, left: group ? 0 : null }, done);
            }
            done();
            if (group) return deed(`PLAYER fought ${group.what.name} at ${world.area(at).name}, and ${{ subdue: "beat them: they are at PLAYER's mercy", flee: "fled", lose: "lost" }[outcome]}.`, null, at);
            const who = ends.whoAt(p.id, at);
            deed({ subdue: `PLAYER beat ${who} in a fight, and ${who} is at PLAYER's mercy.`, flee: `PLAYER attacked ${who}, and fled.`, lose: `${cap(who)} beat PLAYER in a fight.` }[outcome], at === world.homeArea ? p.id : null, at);
        },
        // What the game tells of what happened there (sim/reports.js): refused before anything is done, if it can't have.
        happened({ report, game }) {
            if (!game) throw new Error("play: what happened is the game's to tell (game/simDoor.js)");
            const no = Verbs.can(world, "happened", { report }, { role: "game" });
            if (no) throw new Error(`play: the sim refuses: ${no}`);
            ends.befalls(report, () => told.happened(report));
        },
        // Coming up to a group to talk (Ken, 20 Dec 2026): one of those with minds steps forward, a real person from then on; what has no
        // mind can be tried once subdued, and makes no answer. Returns { person } or { silence }.
        approach({ who }) {
            const g = world.register[who];
            if (!g || g.type !== "group" || g.fate === "killed" || g.where.area !== here()) throw new Error(`play: no group "${who}" here to come up to`);
            if (g.what.culture) return { person: Staging.speaker(world, g).id, silence: null };
            if (g.fate !== "subdued") throw new Error(`play: ${g.what.name} has no mind to talk with, and isn't subdued`);
            deed(`PLAYER tried to talk to ${g.what.name}, subdued at ${world.area(here()).name}: it made no answer.`);
            return { person: null, silence: `You speak to ${g.what.name}. It makes no answer.` };
        },
        // The dead are a flag, not gone (Ken, 12 Dec 2026: "we might raise them at any moment!").
        raise({ who }) {
            const d = world.playerRecord.killed.find(x => x.id === who);
            if (!d) throw new Error(`play: "${who}" isn't among those PLAYER killed`);
            world.verbs.raise(who);
            PlayerRecord.raised(world, who);
            deed(`${world.find(who).text.called} rose from the dead.`, d.at === world.homeArea ? who : null); // only the home settlement's have pages
        },
        legacy: ({ add }) => world.verbs.gainLegacy(me, add),
        legacyLevel: ({ legacy, level }) => test.setLegacyLevel(me, legacy, level)
    };
    return { acts, ways, outcomes: OUTCOMES, isWeapon, fixture: t => Where.fixture(world, t.kind) };
}

module.exports = { Player };
