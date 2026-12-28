// What a talk leaves behind in someone, when PLAYER says goodbye (Ken, 15 Dec 2026): one cheap call turns it into their memory of it,
// and any change it made in how they feel about PLAYER, in their mind (the verbs feel and changeMind) and in what they mean to do.
//   leave({ world, M, ask }, person, talk, done)   a promise of { memory, feeling, mind: [{ ...change, refused }], plans, cost, seconds }.
//                                                  talk: the whole conversation; done: what was done in the world during it, in words
const { asked, json } = require("../tools/asked.js");
const { LEAVE, LEAVE_MOST } = require("./instructions.js");
const { unmarked } = require("./marks.js");

async function leave({ world, M, ask }, person, talk, done) {
    const m = person.mind, name = person.text.called, me = world.player.id, r = m.relationships[me];
    const act = (verb, args) => M.Verbs.call(world, verb, args, { role: "actor", person: person.id });
    const brief = [
        `Them: ${name}, ${person.age}, ${person.text.job}. They are ${m.traits.map(M.MindTables.adjective).join(", ")}. Values: ${m.values.join(", ")}.`,
        `How they feel about PLAYER, from ${M.Mind.feelings.least} to ${M.Mind.feelings.most}: ${m.feeling(me)}${r && r.reasons.length ? ` (${r.reasons.join("; ")})` : ""}.`,
        `Their opinions: ${Object.entries(m.opinions).map(([t, s]) => `${t}: ${s}`).join("; ") || "none"}`,
        `Their goals: ${m.goals.join("; ") || "none"}`,
        `Their limits: ${m.limits.join("; ") || "none"}`,
        `Their plans: ${m.plans.join("; ") || "none"}`,
        `What they remember of earlier talks with PLAYER: ${m.memory.filter(x => x.with === me).map(x => x.text).join(" ") || "nothing"}`,
        `What was done in the world during the talk (done, and kept already: never a plan to do it again): ${done.join("; ") || "nothing"}`,
        `The talk:\n${talk.map(t => `${t.who === "player" ? "PLAYER" : name}: ${unmarked(t.text)}`).join("\n")}`
    ].join("\n\n");
    const { value: b, cost, seconds } = await asked({ what: "what a talk leaves behind", ask: () => ask("haiku", LEAVE, brief, { role: "actor", reason: "what a talk leaves behind", person: person.id }), read: text => {
        const x = json(text), f = x && x.feeling;
        if (!x || typeof x.memory !== "string" || !x.memory.trim() || !Array.isArray(x.mind) || !Array.isArray(x.plans) || (f !== null && !(typeof f === "object" && Number.isInteger(f.change) && Math.abs(f.change) <= LEAVE_MOST && typeof f.why === "string")))
            throw new Error(`it isn't { memory, feeling: { change (${-LEAVE_MOST} to ${LEAVE_MOST}), why } | null, mind: [], plans: [] }`);
        return x;
    } });
    m.write("memory", [...m.memory, { with: me, day: world.clock.day, text: b.memory.trim() }], "actor");
    const feeling = b.feeling && b.feeling.change ? b.feeling : null, felt = feeling && act("feel", { about: me, by: feeling.change, why: feeling.why });
    const mind = b.mind.map(c => ({ ...c, refused: act("changeMind", { part: c.part, add: c.add || undefined, remove: c.remove || undefined }).refused || null }));
    const plans = b.plans.filter(x => typeof x === "string" && x.trim());
    if (plans.length) m.write("plans", [...m.plans, ...plans], "actor");
    console.log(`${new Date().toISOString()} ${name} remembers: ${b.memory.trim()}${feeling ? ` Feeling ${feeling.change} (${feeling.why})${felt.ok ? "" : ` REFUSED: ${felt.refused}`}.` : ""}${mind.map(c => ` Mind: ${JSON.stringify(c)}.`).join("")}${plans.length ? ` Plans: ${plans.join("; ")}.` : ""} ($${cost.toFixed(4)} at API prices)`);
    return { memory: b.memory.trim(), feeling, mind, plans, cost, seconds };
}

module.exports = { leave };
