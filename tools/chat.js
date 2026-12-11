// A chat with one resident of the canon's town, for tools/talk.js (the terminal) and tools/serve.js (talk.html):
// the town run to an hour of its first day, and one turn of talk with the actor model, played from Context.chat.
// The conversation is the caller's to keep: a list of { who: "traveller" | "them", text }.
// The actor marks what the traveller might ask about next in {braces} (Context.chatRules); talk.html makes those
// tappable, and plain() takes them out for a terminal.
//
// What people say is kept (Ken, 11 Dec 2026: one truth; "d2 yes"): after each reply a keeper (Haiku) lists the
// new, specific facts in it, each on the page it is about: a world entry, a town place, a Way, a resident, or a
// new page for something nothing had named. Each is true from then on. Everyone whose reach holds its page gets it
// (Context.chatReach, Context.chat's t11), so the next person agrees; a fact about a page beyond the speaker's
// reach is checked against that page too, by a second call. A fact the world contradicts, past squaring, is kept
// as the speaker's mistake, with a cause a player could follow ("a salesman with a plague cure told him"): only the
// speaker believes it.
// The kept facts and new pages are this town's play state: .cache/said/<town seed>.json. Delete it to start over.
const fs = require("fs");
const path = require("path");
const model = require("./model.js");
const { ask } = require("./claude.js");
const { Actor } = require("./actor.js");

const MODEL = "sonnet"; // quick and good at voices; the context does the work
const KEEPER = "haiku"; // a small judgement, every turn: cheap

const KEEP = `You keep a fantasy world consistent. A resident of a town has just answered a traveller. What the resident was given (the world, their town, themselves, and what was said lately) follows the dashes below.

List each new, specific fact the reply states as true that is not already in what they were given: a name, a place, an event, a trade, who did what, how things stand. Keep only what someone else in the world could be asked about or could contradict. Leave out feelings, opinions, greetings, manners, what they are doing this moment, offers and questions, and anything already given. Leave out the speaker's own small habits and experience that no one would ask after (what they have or haven't seen or done, what they do or don't know). Leave out what didn't happen or isn't so (someone never did a thing, there is no such thing) unless it matters for something a traveller might pursue: someone missing, a thing never found, a debt never paid.

For each, check it against what they were given. If it fits, or a small reading makes it fit, it is now true. If it plainly contradicts what they were given and cannot be squared, it is the resident's mistake: say what is really so, and how they came to believe it, a believable cause in their past that a traveller could follow up (not who could set them right). For example: Fred says all the goblins died of a plague, but their village is fine; a salesman selling a plague cure told him so.

Each fact goes on the page it is most about: one of the pages listed below (by its id), or, for something no page names, "new:<its name, as said>".

Answer with JSON only, no other words: a list, [] if nothing new.
[{"about": "<a page id, or new:<name>>", "fact": "<one plain sentence, third person, naming names>", "mistaken": null}]
or, for a mistake: "mistaken": {"truth": "<what is really so>", "source": "<who or what misled them>"}

`;

const RECHECK = `You keep a fantasy world consistent. A resident has told a traveller these facts about things beyond their own town. Check each against what the world says of it, below. If it fits, or a small reading makes it fit, it stands. If it plainly contradicts it and cannot be squared, it is the resident's mistake: say what is really so, and how they came to believe it, a believable cause in their past that a traveller could follow up (not who could set them right). For example: Fred says all the goblins died of a plague, but their village is fine; a salesman selling a plague cure told him so.

Answer with JSON only, no other words: a list with one answer per fact, in order: null if it stands, or {"truth": "<what is really so>", "source": "<who or what misled them>"}.
`;

// JSON from a model, or a loud error naming who answered.
function json(who, text) {
    const body = text.trim().replace(/^```(json)?\s*|\s*```$/g, "");
    try { return JSON.parse(body); } catch (e) { throw new Error(`chat: ${who}'s answer isn't JSON (${e.message}): ${text.slice(0, 300)}`, { cause: e }); }
}
const isMistake = m => m === null || m && typeof m.truth === "string" && typeof m.source === "string";

// models: optional, for tests (tools/talkcheck.js, tools/fakeModels.js): { Actor, ask, said } standing in for the
// real ones, the same in shape, and a file of their own for what is kept; without it, the real claude.
function Chat(hour, models = { Actor, ask }) {
    const { Sim, Context, Canon } = model.load();
    const sim = Sim.ofTown();
    while (sim.world.verbs.time().hour < hour) sim.step(60 * 1000); // a step of 60000 is an hour of game time
    const world = sim.world, v = world.verbs;
    const people = world.community.personList.list.filter(p => p.isAlive && p.mind && p !== world.player && p.age >= 4); // a baby has nothing to say
    const find = who => {
        const p = people.find(x => x.id === who) || people.find(x => x.text.nameFirst.toLowerCase() === String(who).toLowerCase());
        if (!p) throw new Error(`chat: no one "${who}" in ${people.length} residents (ids or first names: ${people.map(x => x.text.nameFirst).join(", ")})`);
        return p;
    };
    const SAID = models.said || path.join(model.ROOT, ".cache", "said", Canon.Data.town.seed + ".json");
    const said = fs.existsSync(SAID) ? JSON.parse(fs.readFileSync(SAID, "utf8")) : { pages: [], facts: [] }; // none yet: a town no one has talked in
    if (!Array.isArray(said.pages) || !Array.isArray(said.facts)) throw new Error(`chat: ${SAID} is of an older shape; delete it to start the town's talk over`);

    // The pages facts go on: the canon's (but the Legacies and professions, which are kinds, not things), the
    // residents, and the pages talk has made. Each { id, name, kind, text }.
    const canon = Object.values(Canon.refIndex(Canon.World, Canon.Data)).filter(x => !["legacies", "professions"].includes(x.list))
        .map(x => ({ id: x.entry.id, name: x.entry.name, kind: x.list, text: x.entry.text || x.entry.seed || x.entry.summary || x.entry.what || "" }));
    const residents = people.map(p => ({ id: p.id, name: v.name(p.id), kind: "person", text: `${v.name(p.id)}, ${p.age}, ${v.job(p.id)}` }));
    // Homes, as the town says it (Ken, 11 Dec 2026: "everyone will call the Jones house the Jones house"): the
    // family's house; where two homes share a family, the eldest's. A home a town place already is, is that place.
    const placed = new Set(world.story ? Canon.Data.settlement.places.flatMap(p => p.is) : []);
    const lived = world.householdList.list.filter(h => !placed.has(h.id) && h.memberList.some(p => p.isAlive));
    const family = h => h.memberList.find(p => p.isAlive).text.nameLast;
    const homes = lived.map(h => {
        const eldest = h.memberList.filter(p => p.isAlive).sort((a, b) => b.age - a.age)[0];
        const shared = lived.filter(x => family(x) === family(h)).length > 1;
        return { id: h.id, name: shared ? `${v.name(eldest.id)}'s house` : `the ${family(h)} house`, kind: "home", text: "home of " + h.memberList.filter(p => p.isAlive).map(p => v.name(p.id)).join(", ") };
    });
    const pages = () => [...canon, ...residents, ...homes, ...said.pages];
    const page = id => pages().find(p => p.id === id);
    const reach = Context.chatReach(world);
    said.pages.forEach(p => reach.add(p.id)); // a page talk made here is this town's
    homes.forEach(h => reach.add(h.id));

    // What one person has: facts on pages in reach, what they said themselves, their own mistakes.
    const hasOf = person => said.facts.filter(f => f.mistaken ? f.by === person.id : reach.has(f.page) || f.by === person.id)
        .map(f => ({ page: page(f.page).name, fact: f.fact, by: f.by, mistaken: f.mistaken }));
    const system = id => Context.text(Context.chat(world, find(id).id, hasOf(find(id))));

    // A page for something talk named that no page had: an id of its own, from its name.
    function newPage(name, person) {
        const base = name.replace(/^(the|a|an) /i, "").normalize("NFD").replace(/[^\p{L}\p{N} ]/gu, "").replace(/\p{M}/gu, "")
            .split(/ +/).filter(Boolean).map((w, i) => i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()).join("");
        if (!/^[a-z][a-zA-Z0-9]*$/.test(base)) throw new Error(`chat: no id can be made from the new page's name "${name}"`);
        let id = base, n = 2;
        while (page(id)) id = base + n++;
        const p = { id, name, kind: "said", text: "", by: person.id };
        said.pages.push(p);
        reach.add(id);
        return p;
    }

    // The new facts in one reply, each on its page, kept; returns them, and the keepers' cost.
    async function keep(person, reply) {
        const list = "\n\nThe pages (id: name, kind):\n" + pages().map(p => `${p.id}: ${p.name} (${p.kind})`).join("\n") + "\n\n------\n";
        const a = await models.ask(KEEPER, KEEP + list + system(person.id), `${v.name(person.id)} said:\n${plain(reply)}`, { role: "tool", reason: "keep what was said", person: person.id });
        const facts = json("the keeper", a.text);
        if (!Array.isArray(facts) || !facts.every(f => typeof f.fact === "string" && typeof f.about === "string" && isMistake(f.mistaken)))
            throw new Error(`chat: the keeper's facts aren't [{ about, fact, mistaken: null | { truth, source } }]: ${a.text.slice(0, 300)}`);
        const kept = facts.map(f => {
            const named = f.about.startsWith("new:") ? f.about.slice(4).trim() : null;
            const p = named ? pages().find(x => x.name.toLowerCase() === named.toLowerCase()) || newPage(named, person) : page(f.about);
            if (!p) throw new Error(`chat: the keeper put a fact on "${f.about}", no page's id: ${f.fact}`);
            return { page: p.id, fact: f.fact, by: person.id, mistaken: f.mistaken };
        });
        // A fact about a page beyond the speaker's reach, which their context didn't hold: checked against it too.
        let cost = a.cost, seconds = a.seconds;
        const far = kept.filter(f => !f.mistaken && !reach.has(f.page) && page(f.page).text);
        if (far.length) {
            const claims = far.map((f, i) => `${i + 1}. ${f.fact}\n   What the world says of ${page(f.page).name}: ${page(f.page).text}`).join("\n");
            const b = await models.ask(KEEPER, RECHECK, claims, { role: "tool", reason: "check what was said beyond the town", person: person.id });
            const verdicts = json("the far check", b.text);
            if (!Array.isArray(verdicts) || verdicts.length !== far.length || !verdicts.every(isMistake))
                throw new Error(`chat: the far check didn't give one null or { truth, source } per fact (${far.length}): ${b.text.slice(0, 300)}`);
            far.forEach((f, i) => { f.mistaken = verdicts[i]; });
            cost += b.cost;
            seconds += b.seconds;
        }
        said.facts.push(...kept);
        fs.mkdirSync(path.dirname(SAID), { recursive: true });
        fs.writeFileSync(SAID, JSON.stringify(said, null, 1));
        return { kept: kept.map(f => ({ ...f, page: page(f.page).name, pageId: f.page })), cost, seconds };
    }

    let settled = Promise.resolve(null); // the last keeping, done or failed
    let lastSpeaker = null; // whose reply it was
    // The one running actor (tools/actor.js): the town's shared context as its system prompt; each person's own as
    // the first message of a conversation, cleared for the next. at: whom its conversation is with, and how many
    // lines of the talk it holds; a talk that doesn't match (another person, a page reloaded) starts it over.
    const shared = Context.text(Context.chat(world, people[0].id, []).filter(p => p.cache === "everyone"));
    let actor = null;
    let at = { person: null, lines: 0 };
    const theActor = () => actor || (actor = models.Actor(MODEL, shared, { role: "actor", reason: "talk" }));
    const own = person => Context.text(Context.chat(world, person.id, hasOf(person)).filter(p => p.cache !== "everyone"));
    const said_ = t => `${t.who === "traveller" ? "The traveller" : "You"}: ${t.text}`;
    // What to send: the new line alone, if the actor's conversation is this talk so far; else the talk anew.
    async function opening(person, talk, line) {
        if (at.person === person.id && at.lines === talk.length) return line;
        if (at.person) await theActor().clear();
        at = { person: person.id, lines: 0 };
        return [own(person), "", talk.length ? "The conversation so far:\n" + talk.map(said_).join("\n") : "The traveller has just walked up to you.", "", line].join("\n");
    }
    // The answers for taps, after the reply's --- (Context.chatRules): { name: answer }.
    function taps(text, names) {
        const body = text.trim().replace(/^```(json)?\s*|\s*```$/g, "");
        let t;
        try { t = JSON.parse(body); } catch (e) { throw new Error(`chat: the answers for taps aren't JSON (${e.message}): ${text.slice(0, 300)}`, { cause: e }); }
        if (!t || typeof t !== "object" || Array.isArray(t) || !Object.values(t).every(x => typeof x === "string")) throw new Error(`chat: the answers for taps aren't { name: answer }: ${body.slice(0, 300)}`);
        // Keyed by the braced names as written; the model may add or drop an article ("{Landing}" answered as "the Landing").
        const norm = n => n.toLowerCase().replace(/^(the|a|an) /, "").trim();
        const byNorm = Object.fromEntries(Object.entries(t).map(([k, x]) => [norm(k), x]));
        const missing = names.filter(n => !byNorm[norm(n)]);
        if (missing.length) throw new Error(`chat: no answer for ${missing.map(n => `"${n}"`).join(", ")} among the answers for taps (${Object.keys(t).join(", ")})`);
        return Object.fromEntries(names.map(n => [n, byNorm[norm(n)]]));
    }
    // A failed send leaves the actor's conversation unknown: the next starts it over.
    async function sent(message, onText, meta) {
        try { return await theActor().send(message, onText, meta); } catch (e) { at = { person: null, lines: 0 }; throw e; }
    }
    // The answers for a reply's names, asking again when they come back wrong (Ken, 11 Dec 2026: "detect that and
    // just send for a retry"), up to RETRIES times; returns them and how many retries it took. The server logs the
    // retries, and the ledger names them, to see whether they matter.
    const RETRIES = 2;
    async function answers(person, text, wanted, problem) {
        let cost = 0;
        for (let retry = 0; ; retry++) {
            if (!problem) {
                try { return { taps: taps(text, wanted), retries: retry, cost }; } catch (e) { problem = e.message; }
            }
            if (retry === RETRIES) throw new Error(`${problem} (after ${RETRIES} retries)`);
            const a = await sent(`Your answers for the names weren't right: ${problem}. Give only the JSON object, with an answer for each of these names, keyed exactly so: ${wanted.map(n => JSON.stringify(n)).join(", ")}.`, null, { person: person.id, reason: "talk: answers retry" });
            text = a.text;
            cost += a.cost;
            problem = null;
        }
    }
    const names = text => [...text.matchAll(/\{([^}]*)\}/g)].map(m => m[1]);
    function keepBehind(person, text) {
        lastSpeaker = person.id;
        const keeping = settled.then(() => keep(person, text));
        // Its failure is the caller's to show (talk.js, /api/kept); this turn's successor needn't fail for it.
        settled = keeping.then(() => null, e => e);
        return keeping;
    }
    function checkTalk(talk) {
        if (!Array.isArray(talk) || !talk.every(t => (t.who === "traveller" || t.who === "them") && typeof t.text === "string")) throw new Error("chat: talk is a list of { who: traveller | them, text }");
    }
    return {
        world,
        find,
        said,
        town: Canon.Data.settlement.name,
        people: () => people.map(p => ({ id: p.id, name: v.name(p.id), age: p.age, job: v.job(p.id) })),
        system,
        keep: (id, reply) => keep(find(id), reply), // for a test of the keeper alone
        close: () => { if (actor) actor.close(); },
        // One turn: what the traveller says, given the talk so far. The reply streams to onText as it is written;
        // returns it, the answers for its taps ({ name: answer }, written in the same call: Ken, 11 Dec 2026), the
        // cost and time, and keeping: a promise of what it said, kept behind it ({ kept, cost, seconds }). Talk with
        // someone else waits for the last keeping, so they have it; the same person needn't (Ken: what they said is
        // in the conversation already). Keepings run one after another, so each sees the last's.
        async turn(id, talk, say, onText) {
            const person = find(id);
            if (person.id !== lastSpeaker) await settled;
            if (typeof say !== "string" || !say.trim()) throw new Error("chat: the traveller says nothing");
            checkTalk(talk);
            const message = await opening(person, talk, `The traveller says: "${say.trim()}"`);
            let full = "", shown = 0;
            const a = await sent(message, delta => {
                full += delta;
                // Only the reply streams: up to the --- line, holding back what may yet become it.
                const cut = full.search(/\n-{3}/);
                const visible = cut >= 0 ? full.slice(0, cut) : full.replace(/\n-{0,2}$/, "");
                if (onText && visible.length > shown) onText(visible.slice(shown));
                shown = Math.max(shown, visible.length);
            }, { person: person.id });
            at.lines = talk.length + 2;
            // The reply, and after its --- line the answers; without the line, the reply is what came before any JSON.
            const parts = a.text.split(/\n-{3,}\s*\n/);
            const text = (parts.length === 2 ? parts[0] : a.text.split(/\n\s*(\{|```)/)[0]).trim();
            const got = await answers(person, parts.length === 2 ? parts[1] : "", names(text), parts.length === 2 ? null : "the reply had no --- line before them");
            return { text, taps: got.taps, retries: got.retries, cost: a.cost + got.cost, seconds: a.seconds, keeping: keepBehind(person, text) };
        },
        // A tap: the traveller said one of the names (Ken, 11 Dec 2026: "just saying the word seems like enough"), and
        // was answered with what was written for it. The
        // actor is told which was spoken (none of the others), and writes the answers for that answer's names.
        // talk: the conversation before the tap. Returns { taps, cost, seconds, keeping }.
        async chose(id, talk, name, answer) {
            const person = find(id);
            if (person.id !== lastSpeaker) await settled;
            checkTalk(talk);
            if (typeof name !== "string" || typeof answer !== "string" || !answer.trim()) throw new Error("chat: a tap needs the name and the answer shown for it");
            const message = await opening(person, talk, `The traveller says: "${name}" You answered with what you wrote for it: "${answer}" You said none of your other answers. Now give only the answers for the names in braces in it, as the JSON object.`);
            const a = await sent(message, null, { person: person.id, reason: "talk: answers for taps" });
            at.lines = talk.length + 2;
            const got = await answers(person, a.text, names(answer), null);
            return { taps: got.taps, retries: got.retries, cost: a.cost + got.cost, seconds: a.seconds, keeping: keepBehind(person, answer) };
        }
    };
}
const plain = text => text.replace(/\{([^}]*)\}/g, "$1");

module.exports = { Chat, plain };
