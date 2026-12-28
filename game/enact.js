// What talk does in the world: a turn's acts (talk/acts.js), and what a reply of the player's does, each a verb of the sim's.
//   const enact = Enact({ world, M, about, buttons, judged, did })     judged(words): could such a thing exist, and its item kind
//     acts(personId, acts, pressed)   what a turn of talk did, done in order, as the person or as the player standing before them; the
//          first the sim refuses stops the rest. A fight is only begun: its outcome is the player's to pick. A turn where salt or things
//          go both ways is a trade, no gift. pressed: the button the player pressed as they spoke, or null: "home" is done last, now they
//          have answered. A promise of { done: [what happened, in words], refused: "<the act>: <why>" | null, fight: an id | null (whom
//          with), gone: whether they are off home, out of the player's Area }
//     reply(personId, does)      a reply's act, or a button pressed ({ button }), done as the player says it, before the turn that says
//          it; returns its note for them (talk/conversation.js, say)
//     offered(personId, replies) replies, each with refused: what the sim would refuse it for now (shown grey), or null
const { ACTS } = require("../talk/acts.js");

function Enact({ world, M, about, buttons, judged, did }) {
    const { Canon, Influence, Verbs } = M, me = world.player.id, asPlayer = { role: "actor", person: me };
    const { before, item, nameOf, remember } = about;
    const refusal = why => { throw new Error(`play: the sim refuses: ${why}`); };
    const actOf = (person, { verb, ...args }) => ({ verb, args: Verbs.hash[verb].args.some(a => a.id === "to") && args.to === undefined ? { ...args, to: person } : args });

    async function acts(id, list, pressed = null) {
        const p = world.personAnywhere(id, true), name = p.text.called, out = { done: [], refused: null, fight: null, gone: false };
        const both = who => list.some(a => a.by === who && (a.verb === "give" || a.verb === "pay")), trade = both("you") && both("PLAYER");
        const renamed = {}; // a new thing or person under an id already taken: its id here
        const said = [];
        const x = {
            name, player: me, them: id, place: world.areaOf(p),
            id: who => who === "PLAYER" ? me : who, named: who => world.find(who).text.called, salt: n => Canon.salt(n),
            thing: t => renamed[t] || t, item: t => nameOf(item(renamed[t] || t)),
            fresh(word) { let n = 1, free = word; while (world.find(free) || world.register[free]) free = `${word}${++n}`; return renamed[word] = free; }
        };
        if (list.length) { before(p); remember(); }
        for (const a of list) {
            const mine = a.by === "you", row = ACTS[a.by][a.verb], who = mine ? name : "PLAYER";
            if (a.verb === "fight") {
                if (mine && p.subdued) { out.refused = `${name} fight: they are beaten, at PLAYER's mercy, and can't`; break; }
                out.fight = about.inFight(id);
                out.done.push(mine ? `${name} attacks you` : `you attack ${name}`);
                break;
            }
            if (a.verb === "craft") { // judged first: could it exist here, and its item kind
                const j = await judged(a.name);
                if (!j.ok) { out.refused = `${name} craft ${a.name}: such a thing couldn't exist in this world (${j.why})`; break; }
                x.kind = j.kind.id;
            }
            const args = row.args(a, x), r = Verbs.call(world, a.verb, args, { ...(mine ? { role: "actor", person: id } : asPlayer), trade });
            if (!r.ok) { out.refused = `${who} ${a.verb} (${JSON.stringify(args)}): ${r.refused}`; break; }
            const what = row.words(a, x, args);
            out.done.push(what);
            said.push(what.replace(/\byou\b/g, "PLAYER"));
        }
        said.forEach(what => { did(id, what); about.deed(`Talking with ${name}: ${what}.`); });
        // A foe who has come to feel this ill of the player starts the fight, whatever they chose (Ken, 20 Dec 2026).
        const foe = world.register[id] && world.register[id].what.wants;
        if (!out.fight && !p.subdued && foe && Influence.attitude(p) <= Influence.fightAt) { out.fight = about.inFight(id); out.done.push(`${name} has had enough, and attacks you`); }
        if (pressed === "home" && !out.fight) { buttons.press(id, "home"); out.done.push(`${name} goes home`); out.gone = world.areaOf(p) !== about.here(); }
        remember();
        return out;
    }
    return {
        acts,
        reply(id, does) {
            const p = world.personAnywhere(id, true);
            if (does.button) {
                before(p);
                buttons.check(id, does.button);
                if (does.button !== "home") buttons.press(id, does.button); // home: once they have answered (acts)
                return `(As they say it, ${buttons.told(does.button)}.)`;
            }
            const { verb, args } = actOf(id, does);
            before(p);
            remember();
            const r = Verbs.call(world, verb, args, asPlayer);
            if (!r.ok) refusal(r.refused);
            const what = `${verb} (${Object.entries(args).map(([k, v]) => `${k}: ${about.words(v)}`).join(", ")})`;
            about.deed(`PLAYER, talking with ${p.text.called}, did ${what}.`);
            did(id, `PLAYER did ${what}`);
            return `(As they say it, PLAYER does it in the world: ${what}. It is done.)`;
        },
        // Checked as the player standing before the person, as they will be when it is said.
        offered: (id, replies) => replies.map(r => {
            if (!r.does) return { say: r.say, does: r.does, refused: null };
            const { at, on } = world.player, a = actOf(id, r.does);
            before(world.personAnywhere(id, true));
            const refused = Verbs.can(world, a.verb, a.args, asPlayer);
            Object.assign(world.player, { at, on });
            return { say: r.say, does: r.does, refused };
        })
    };
}

module.exports = { Enact };
