// Talk with one person at a time, played by an AI: one running actor (tools/actor.js) holds what is the same for everyone of a settlement
// (the rules, talk/instructions.js, and the front of talk/context.js) as its system prompt, and each person's own as the first message
// of a conversation, cleared for the next person. What they say is kept behind it (talk/kept.js).
//   const talk = Conversation({ world, M, models, matterOf })
//     models      { Actor, ask }: the real ones (tools/actor.js, tools/claude.js), or stand-ins (tools/fakeModels.js)
//     matterOf    personId => { line, replies: [{ say }], journal: [line] } | null: their quest for PLAYER, as it is now (game/questHost.js)
//   talk: a conversation so far, the caller's to keep: [{ who: "player" | "them", text, quest }] (quest: true on a quest's set words)
//   talk.greet(id, talk, onText, { undone })          they speak first, when PLAYER comes to them
//   talk.say(id, talk, say, onText, { note, undone }) PLAYER says something. note: what PLAYER does as they say it, in words
//       both return a promise of a turn: { picked } when PLAYER's words meant a set reply of theirs, its number from 0, and nothing was
//       said; else { picked: null, text, taps, replies, acts, button, keeping } (talk/reply.js; the names in text marked: talk/marks.js);
//       and { retries, cost, seconds } either way. onText gets what they say as it is written. keeping: a promise of what was kept.
//       undone: { answer, reason }, their last answer, taken back by /undo, and why
//   talk.tap(id, talk, name, answer)                  PLAYER tapped a name, and was shown the answer written for it: a promise of its own
//                                                     taps, { taps, retries, cost, seconds, keeping }
//   talk.correct(id, talk, refused)                   the world refused an act of the turn just said: one line that sets it right
//   talk.bye(id, talk, done)                          PLAYER says goodbye: the talk is over, and leaves something behind in them
//                                                     (talk/leaving.js), unless PLAYER said nothing but a quest's set replies: then no AI is
//                                                     asked, and memory is null
//   talk.prompt(id)                                   all the AI playing them is sent: { person, parts: [{ id, title, cache, text }] }
//   talk.ready(id)                                    a promise: a turn with them may begin (what the last talk left behind is written, and
//                                                     what someone else just said is kept)
//   talk.settled()                                    a promise: what was said is kept, and what a talk left behind is written
//   talk.fresh(), talk.close()                        the next turn starts the conversation over; the running actor ends
const { asked } = require("../tools/asked.js");
const instructions = require("./instructions.js");
const reply = require("./reply.js");
const { Marks, plain, unmarked } = require("./marks.js");
const { Kept } = require("./kept.js");
const { leave } = require("./leaving.js");

const MODEL = "sonnet"; // quick and good at voices; the context does the work

function Conversation({ world, M, models, matterOf = () => null }) {
    const { Context, PlayerRecord } = M;
    const kept = Kept({ world, M, ask: models.ask }), mark = Marks(world, M);
    const find = id => {
        const p = world.personAnywhere(id, true);
        if (!p || !p.mind || p === world.player) throw new Error(`talk: no one "${id}" to talk with`);
        if (!p.isAlive) throw new Error(`talk: ${p.text.called} is dead`);
        return p;
    };
    const check = talk => { if (!Array.isArray(talk) || !talk.every(t => (t.who === "player" || t.who === "them") && typeof t.text === "string")) throw new Error("talk: a talk is a list of { who: player | them, text }"); };

    // ---- What they are sent -----------------------------------------------------------------------
    const rules = { id: "rules", title: "How to play", cache: "everyone", text: instructions.RULES };
    const partsOf = p => { const m = matterOf(p.id); return [rules, ...Context.of(world, p.id), ...(m ? [{ id: "matter", title: "Your quest for PLAYER", cache: "fresh", text: instructions.matter(m) }] : []), { id: "remember", title: "At the end, by what PLAYER says", cache: "fresh", text: Context.remember(p) }]; };
    const everyones = parts => Context.text(parts.filter(x => x.cache === "everyone")), theirs = parts => Context.text(parts.filter(x => x.cache !== "everyone" && x.id !== "remember"));

    let actor = null, shared = null; // the running actor, and what it was started with
    let at = { person: null, lines: 0, now: null }; // whom its conversation is with, how much of the talk it holds, and what they were told that may change under it
    const fresh = () => { at = { person: null, lines: 0, now: null }; };
    let keeping = Promise.resolve(null), leaving = Promise.resolve(null); // the last of each, done or failed: whose failure it was is told where it is shown
    let lastSpeaker = null;

    const ready = async id => { await leaving; if (id !== lastSpeaker) await keeping; }; // they themselves have what they just said in the conversation
    // The message for this turn: the new line alone, if the actor's conversation is this talk so far; else the talk anew.
    async function message(p, talk, told) {
        const line = `${told}\n\n${Context.remember(p)}`;
        await ready(p.id);
        await kept.background(p);
        const parts = partsOf(p), front = everyones(parts), now = parts.filter(x => x.id === "playerNow" || x.id === "matter").map(x => x.text).join("\n");
        if (front !== shared) { if (actor) actor.close(); actor = models.Actor(MODEL, front, { role: "actor", reason: "talk" }); shared = front; fresh(); }
        if (at.person === p.id && at.lines === talk.length && at.now === now) return line;
        if (at.person) await actor.clear();
        at = { person: p.id, lines: 0, now };
        const before = talk.map(t => `${t.who === "player" ? "PLAYER" : "You"}: ${unmarked(t.text)}`).join("\n");
        return `${theirs(parts)}\n\n${before ? `The conversation so far:\n${before}` : "PLAYER has just come up to you."}\n\n${line}`;
    }
    // A failed send leaves the actor's conversation unknown: the next starts it over.
    const send = async (text, onText, meta) => { try { return await actor.send(text, onText, meta); } catch (e) { fresh(); throw e; } };
    function keepBehind(p, text) {
        lastSpeaker = p.id;
        const job = keeping.then(() => kept.keep(p, text));
        keeping = job.catch(() => null); // its failure is the caller's to show; the next turn needn't fail for it
        return job;
    }
    const marked = (p, taps) => Object.fromEntries(Object.entries(taps).map(([name, text]) => [name, mark(text, p, name)]));
    const askAgain = (wrong, wanted) => `Your answer wasn't right: ${wrong}. Give only the JSON object, with "replies", "acts" and "button" as you meant them, if any${wanted.length ? `, and an answer for each of these names, keyed exactly so: ${wanted.map(n => JSON.stringify(n)).join(", ")}` : ""}.`;

    // One turn of theirs. line: what they are told now; more: how many lines it adds to the talk (PLAYER's and theirs, or theirs alone).
    async function speak(id, talk, line, more, onText) {
        check(talk);
        const p = find(id), set = matterOf(id), offered = set && more === 2 ? set.replies.length : 0; // a greeting answers nothing yet
        world.verbs.meet(id); // PLAYER is with them now, before their context is built
        M.Visitors.talkedWith(world, p); // a visitor talked with stays a day at least
        let full = "", shown = 0, said = null; // said: what they say, read once; asked again, only the JSON is wanted
        const show = more => {
            full += more;
            if (reply.maybePick(full)) return; // it may yet be only the number of a set reply
            const end = full.search(/\n-{3}/), seen = end >= 0 ? full.slice(0, end) : full.replace(/\n-{0,2}$/, ""); // only what they say, holding back what may become the --- line
            if (onText && seen.length > shown) onText(seen.slice(shown));
            shown = Math.max(shown, seen.length);
        };
        const first = await message(p, talk, line);
        const { value, cost, seconds, retries } = await asked({ what: `${p.text.called}'s answer`,
            ask: wrong => send(!wrong ? first : said === null ? `(${wrong.why}.)` : askAgain(wrong.why, reply.names(said)), wrong && said !== null ? null : show, { person: id, ...(wrong ? { reason: "talk: retry" } : {}) }),
            read: text => {
                if (said === null) {
                    full = "";
                    const picked = reply.pick(text, offered);
                    if (picked !== null) return { picked };
                    const parts = reply.split(text);
                    if (!parts.said) throw new Error("you said nothing");
                    said = parts.said;
                    return { picked: null, ...reply.answers(parts.rest, reply.names(said)) };
                }
                return { picked: null, ...reply.answers(text, reply.names(said)) };
            } });
        PlayerRecord.spoke(world, id);
        if (value.picked !== null) { fresh(); return { picked: value.picked, retries, cost, seconds }; } // what follows is the quest's own words, which the conversation is given next time
        at.lines = talk.length + more;
        return { ...value, text: mark(said, p), taps: marked(p, value.taps), retries, cost, seconds, keeping: keepBehind(p, said) };
    }
    // An answer taken back by /undo: they are told it was unacceptable, and why if the player said.
    function undoneText(u) {
        if (!u) return "";
        if (typeof u.answer !== "string" || !u.answer) throw new Error("talk: undone needs the answer taken back");
        return `(The game's maker took back your last answer, as unacceptable${u.reason ? `: ${u.reason}` : ", saying no more"}. It was: "${plain(u.answer)}". It never happened, nor anything done with it. Don't answer so again.)\n`;
    }
    const some = (n, unit) => `${n} ${unit}${n === 1 ? "" : "s"}`;

    return {
        greet(id, talk, onText, { undone } = {}) {
            const p = find(id), ago = PlayerRecord.minutesSince(world, id);
            const words = ago === null ? null : ago < 60 ? "only minutes" : ago < 24 * 60 ? `about ${some(Math.round(ago / 60), "hour")}` : some(Math.round(ago / 1440), "day");
            const line = !talk.length ? `Speak first: greet PLAYER as you would, knowing what you know of them${words ? ` (you last spoke ${words} ago)` : ""}, and open with ${matterOf(id) ? "your quest" : "what is on your mind if you would"}.`
                : `PLAYER comes back to you, ${words || "some while"} after you last spoke (the conversation above). Speak first, as you would to them now: greet them as the time apart calls for, and pick up ${matterOf(id) ? "your quest, and how it is going" : "whatever is unfinished between you, if anything is"}. Don't repeat what you already said.`;
            return speak(p.id, talk, undoneText(undone) + line, 1, onText);
        },
        async say(id, talk, say, onText, { note, undone } = {}) {
            if (typeof say !== "string" || !say.trim()) throw new Error("talk: PLAYER says nothing");
            return speak(id, talk, `${undoneText(undone)}${note ? `${note} ` : ""}PLAYER says: "${say.trim()}"`, 2, onText);
        },
        async tap(id, talk, name, answer) {
            check(talk);
            const p = find(id);
            if (typeof name !== "string" || typeof answer !== "string" || !answer.trim()) throw new Error("talk: a tap needs the name and the answer shown for it");
            const wanted = reply.names(answer);
            const first = await message(p, talk, `PLAYER says: "${name}" You answered with what you wrote for it: "${unmarked(answer)}" You said none of your other answers. Now give only the answers for the names in braces in it, as the JSON object.`);
            const { value, cost, seconds, retries } = await asked({ what: `${p.text.called}'s answers for taps`, ask: wrong => send(wrong ? askAgain(wrong.why, wanted) : first, null, { person: id, reason: "talk: answers for taps" }), read: text => reply.answers(text, wanted) });
            at.lines = talk.length + 2;
            PlayerRecord.spoke(world, id);
            return { taps: marked(p, value.taps), retries, cost, seconds, keeping: keepBehind(p, unmarked(answer)) };
        },
        async correct(id, talk, refused) {
            check(talk);
            if (typeof refused !== "string" || !refused) throw new Error("talk: correct needs what the world refused, and why");
            const p = find(id), line = `(The world refused it: ${refused}. That did not happen, nor anything you listed after it. Say one short line, as yourself, that sets your last words right. Only the line: no braces, no --- line, no JSON.)`;
            const a = await send(await message(p, talk, line), null, { person: id, reason: "talk: correction" });
            at.lines = talk.length + 1;
            return { text: plain(a.text.split(/\n-{3,}/)[0]).trim(), cost: a.cost, seconds: a.seconds };
        },
        bye(id, talk, done = []) {
            check(talk);
            const p = find(id);
            if (world.presence && world.presence.with === id) world.parted();
            if (!talk.some(t => t.who === "player" && !t.quest)) return Promise.resolve({ memory: null, feeling: null, mind: [], plans: [], cost: 0, seconds: 0 });
            const job = leave({ world, M, ask: models.ask }, p, talk, done);
            leaving = job.catch(() => null); // the next talk waits for it; its failure is the caller's to show
            return job;
        },
        prompt: id => ({ person: id, parts: partsOf(find(id)) }),
        kept, ready,
        settled: async () => { await leaving; await keeping; },
        fresh,
        close: () => { if (actor) actor.close(); actor = null; shared = null; fresh(); }
    };
}

module.exports = { Conversation };
