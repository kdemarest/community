// The buttons beside a talk (Ken, 27 Dec 2026: "NPCs who are clearly hireable get a hire me button. Otherwise in conversation one can
// spontaneously obtain a follow me button, but it is turned on by the AI running the character", and go home "when the time is right").
//   const buttons = Buttons({ world, M, about, did })     did(personId, words): what was done in this talk with them, on record
//     of(personId)               [{ id, label, say, refused }]: what fits them now; refused: what the sim would refuse it for, or null
//     press(personId, id)        the player presses one: done in the sim; loud when it isn't there, or refused
//     told(id)                   what the person is told as it is pressed, in words
//     turnOn(personId, id)       they turn one on, or take it back ("none"); returns why it doesn't fit, or null
//     forget(personId)           the talk is over: none is on
//     on                         person id -> the one they turned on, in this talk (the game's /undo puts it back)
function Buttons({ world, M, about, did }) {
    const { Canon, Hirelings, Verbs } = M, me = world.player.id, price = Canon.salt(Hirelings.price);
    const follows = p => p.following === me, forHire = p => !!p.hireling && !p.hireling.hired;
    // shows: whether it fits them now; asked: only once they have turned it on; act: the verb it does, as them (byThem) or as the player.
    const ROWS = {
        hire: { label: `Hire me (${price})`, say: "I'll hire you.", asked: false, shows: forHire, act: p => ({ verb: "hire", args: { by: me, who: p.id } }),
            done: n => `PLAYER hired ${n} for ${price}.`, told: `they hire you: your ${price} is paid, and you go with them from now on, until they let you go` },
        follow: { label: "Follow me", say: "Follow me.", asked: true, shows: p => !follows(p) && !forHire(p), act: p => ({ verb: "follow", args: { who: p.id, leader: me }, byThem: true }),
            done: n => `${n} goes with PLAYER, who asked them to.`, told: "you go with them from now on" },
        // Done once they have answered (game/enact.js): one sent home from another Area is there at once, and no more to be talked with.
        home: { label: "Go home", say: "You can go home now.", asked: true, shows: follows, act: p => p.hireling && p.hireling.hired ? { verb: "dismiss", args: { by: me, who: p.id } } : { verb: "resume", args: { who: p.id }, byThem: true },
            done: n => `PLAYER sent ${n} home.`, told: "they send you home: say goodbye, for you set off when you have answered" }
    };
    const on = {};
    const find = id => world.personAnywhere(id, true), callerOf = (p, a) => ({ role: "actor", person: a.byThem ? p.id : me });
    const of = id => {
        const p = find(id);
        return Object.entries(ROWS).filter(([b, x]) => p.isAlive && x.shows(p) && (!x.asked || on[id] === b))
            .map(([b, x]) => { const a = x.act(p); return { id: b, label: x.label, say: x.say, refused: Verbs.can(world, a.verb, a.args, callerOf(p, a)) }; });
    };
    return {
        on, of,
        told: id => ROWS[id].told,
        check(personId, id) {
            const b = of(personId).find(x => x.id === id);
            if (!b) throw new Error(`play: no button "${id}" beside the talk with ${find(personId).text.called} (${of(personId).map(x => x.id).join(", ") || "none"})`);
            if (b.refused) throw new Error(`play: the sim refuses: ${b.refused}`);
        },
        press(personId, id) {
            const p = find(personId), x = ROWS[id], a = x.act(p), r = Verbs.call(world, a.verb, a.args, callerOf(p, a));
            if (!r.ok) throw new Error(`play: the sim refuses: ${r.refused}`);
            delete on[personId];
            about.deed(x.done(p.text.called));
            did(personId, x.done(p.text.called));
        },
        turnOn(personId, id) {
            if (id === null) return null;
            if (id === "none") { delete on[personId]; return null; }
            if (!ROWS[id].shows(find(personId))) return `${find(personId).text.called} turned on "${ROWS[id].label}", which doesn't fit them now`;
            on[personId] = id;
            return null;
        },
        forget: personId => { delete on[personId]; }
    };
}

module.exports = { Buttons };
