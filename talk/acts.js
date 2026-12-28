// What talk may do in the world (Ken, 13 Dec 2026: "every verb that the talk enacts needs to in fact happen"): the one table of it. What
// the AI is told it may list (talk/instructions.js), what is checked of its answer (talk/reply.js) and what is then done (game/enact.js)
// are all made from it, each act a verb of the sim's (sim/verbs.js).
//
// ACTS: { you, PLAYER }, by who does it; in each, by verb:
//   form   what the AI writes beside "by" and "verb", as told to it
//   does   what it is, after the JSON, as told to it
//   needs  the fields it can't leave out
//   args   (a, x) => the verb's arguments. a: the act as written; x: who and what it is among (game/enact.js):
//          { player, other (whom it is done to), item(id), id(id) (a person as talk names them), place (where the speaker is), fresh(id) }
//   words  (a, x, args) => what happened, in words, to the player as "you"
// fight and craft have more to them than a verb, which game/enact.js does: a fight is only begun, its outcome the player's to pick;
// what is crafted is judged first.
const ACTS = {
    you: {
        craft: { form: '"thing": "<a short new id, one word>", "name": "<what it is>"', does: "makes a thing of your own work, at once, into your hands", needs: ["thing", "name"],
            args: (a, x) => ({ thing: x.fresh(a.thing), name: a.name, kind: x.kind }), words: (a, x, args) => `${x.name} made ${a.name} [${args.thing}]` },
        give: { form: '"thing": "<id>"', does: "hands PLAYER a thing you carry", needs: ["thing"],
            args: (a, x) => ({ to: x.player, thing: x.thing(a.thing) }), words: (a, x) => `${x.name} gave you ${x.item(a.thing)}` },
        pay: { form: '"amount": <salt>', does: "pays them", needs: ["amount"],
            args: (a, x) => ({ to: x.player, amount: a.amount }), words: (a, x) => `${x.name} paid you ${x.salt(a.amount)}` },
        fight: { form: "", does: "attacks them", needs: [] },
        feel: { form: '"about": "<a person\'s id, or PLAYER>", "change": <a whole number, -10 to 10>, "why": "<why>"', does: "changes how you feel about someone (forgiving, making peace, taking a side, falling out)", needs: ["about", "change", "why"],
            args: (a, x) => ({ about: x.id(a.about), by: a.change, why: a.why }), words: (a, x, args) => `${x.name} feels ${a.change > 0 ? "warmer" : "colder"} toward ${args.about === x.player ? "you" : x.named(args.about)}: ${a.why}` },
        changeMind: { form: '"part": "opinions" | "goals" | "limits" | "fear", "add": "<words; an opinion as topic: stance>", "remove": "<one of yours, as it stands>"', does: "changes your mind (overcoming your fear is removing it)", needs: ["part"],
            args: a => ({ part: a.part, add: a.add, remove: a.remove }), words: (a, x) => `${x.name} changes their mind${a.remove ? `, dropping "${a.remove}"` : ""}${a.add ? `, now: "${a.add}"` : ""}` },
        takeUpJob: { form: '"job": "<a job\'s id>"', does: "takes up other work", needs: ["job"],
            args: a => ({ job: a.job }), words: (a, x) => `${x.name} takes up work as a ${a.job}` },
        appoint: { form: '"who": "<a person\'s id, or PLAYER>", "office": "<one of the town\'s offices>"', does: "names someone to an office, if it is yours to give", needs: ["who", "office"],
            args: (a, x) => ({ who: x.id(a.who), office: a.office }), words: (a, x, args) => `${x.name} names ${args.who === x.player ? "you" : x.named(args.who)} ${a.office}` },
        marry: { form: '"to": "<a person\'s id>"', does: "marries them", needs: ["to"],
            args: a => ({ to: a.to }), words: (a, x) => `${x.name} marries ${x.named(a.to)}` },
        separate: { form: "", does: "ends your marriage", needs: [], args: () => ({}), words: (a, x) => `${x.name} ends their marriage` },
        moveIn: { form: '"home": "<a home\'s id>", "job": "<a job\'s id, when the home is in another settlement and your work isn\'t there>"', does: "moves you into another home", needs: ["home"],
            args: a => ({ home: a.home, job: a.job }), words: (a, x) => `${x.name} moves into ${a.home}${a.job ? `, to work as a ${a.job}` : ""}` },
        takeUpHabit: { form: '"habit": "drink" | "pray" | "visit" | "shop" | "play" | "beg"', does: "takes one up", needs: ["habit"],
            args: a => ({ habit: a.habit }), words: (a, x) => `${x.name} takes up the habit: ${a.habit}` },
        giveUpHabit: { form: '"habit": "<one of the same>"', does: "gives one up", needs: ["habit"],
            args: a => ({ habit: a.habit }), words: (a, x) => `${x.name} gives up the habit: ${a.habit}` },
        joinGuild: { form: '"guild": "<a guild\'s id>"', does: "joins a guild", needs: ["guild"],
            args: a => ({ guild: a.guild }), words: (a, x) => `${x.name} joins ${a.guild}` },
        leaveGuild: { form: '"guild": "<a guild\'s id>"', does: "leaves it", needs: ["guild"],
            args: a => ({ guild: a.guild }), words: (a, x) => `${x.name} leaves ${a.guild}` },
        makePerson: { form: '"person": "<a short new id, one word>", "who": "<what they are, as people would know them>", "job": "<a job\'s id, if it matters>"', does: "brings someone who isn't in the world yet, here and now (a cousin you send for, a friend who walks in); never for someone you only speak of", needs: ["person", "who"],
            args: (a, x) => ({ person: x.fresh(a.person), who: a.who, at: x.place, ...(a.job ? { job: a.job } : {}) }), words: (a, x, args) => `${x.name} sent for ${a.who}: ${x.named(args.person)} [${args.person}] is here` }
    },
    PLAYER: {
        pay: { form: '"amount": <salt>', does: "pays you", needs: ["amount"], args: (a, x) => ({ to: x.them, amount: a.amount }), words: (a, x) => `you paid ${x.name} ${x.salt(a.amount)}` },
        give: { form: '"thing": "<id>"', does: "hands you a thing they carry", needs: ["thing"], args: (a, x) => ({ to: x.them, thing: x.thing(a.thing) }), words: (a, x) => `you gave ${x.name} ${x.item(a.thing)}` },
        fight: { form: "", does: "attacks you", needs: [] }
    }
};
// One act as the AI writes it.
const formOf = (by, verb) => `{"by": "${by}", "verb": "${verb}"${ACTS[by][verb].form ? ", " + ACTS[by][verb].form : ""}}`;

// What is wrong with an act as written, in words, or null.
function actProblem(a) {
    const by = a && ACTS[a.by];
    if (!by || !by[a.verb]) return `an act is { by: you | PLAYER, verb, ... }: by you ${Object.keys(ACTS.you).join(", ")}; by PLAYER ${Object.keys(ACTS.PLAYER).join(", ")}; not ${JSON.stringify(a)}`;
    const missing = by[a.verb].needs.filter(k => a[k] === undefined || a[k] === null || a[k] === "");
    return missing.length ? `the act ${JSON.stringify(a)} lacks ${missing.join(", ")}` : null;
}

// What PLAYER may answer, offered as taps when their answer matters (Ken, 13 Dec 2026): { say, does }. does: null, or one of PLAYER's own
// acts in the sim, done as it is said: { verb, ...its arguments }; whom it is done to is the one spoken with, unless named.
const REPLY_ACTS = {
    give: { form: '"thing": "<the thing\'s id>"', does: "hands you a thing they carry" },
    pay: { form: '"amount": <salt>', does: "pays you" },
    take: { form: '"thing": "<id>"', does: "picks up a thing no one carries" },
    drop: { form: '"thing": "<id>"', does: "puts one down" }
};
function replyProblem(r) {
    if (!r || typeof r !== "object" || typeof r.say !== "string" || !r.say.trim()) return `a reply is { say, does }, not ${JSON.stringify(r)}`;
    if (r.does === null) return null;
    return r.does && REPLY_ACTS[r.does.verb] ? null : `a reply's does is null or { verb: ${Object.keys(REPLY_ACTS).join(" | ")}, ... }, not ${JSON.stringify(r.does)}`;
}

// The buttons someone turns on for PLAYER, or takes back (Ken, 27 Dec 2026: "it is turned on by the AI running the character"):
// game/buttons.js shows them and does what they do.
const TURNED_ON = ["follow", "home", "none"];

module.exports = { ACTS, formOf, actProblem, REPLY_ACTS, replyProblem, TURNED_ON };
