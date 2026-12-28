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
// The game is one save (Ken, 18 Dec 2026, s1): the sim, with all talk made true (world.said), the live quests and
// the traveller's record in it, .cache/game/<town seed>.json (a test's or a playtest's own: models.game). It is
// resumed when the talk starts, and written after each change (chat.save); a new game (newGame) starts it over.
const fs = require("fs");
const path = require("path");
const model = require("./model.js");
const { ask } = require("./claude.js");
const { Actor } = require("./actor.js");

// Replies (Ken, 13 Dec 2026): what the traveller may answer, offered as taps: by the actor, in a turn where they
// asked something whose answer matters (Ken, d2: "only when they matter"), or by the Author, in a quest's step
// (tools/live.js). { say, does }: does is null, or one of the traveller's own acts in the sim, done as it is said:
// { verb, ...its arguments but the traveller }; to, where the verb has one, is the one spoken to unless named.
// The sim checks it (Verbs.can) before it is offered: one it would refuse now is shown grey (tools/play.js).
const REPLY_VERBS = ["give", "pay", "take", "drop"];
function replyProblem(r) {
    if (!r || typeof r !== "object" || typeof r.say !== "string" || !r.say.trim()) return `a reply is { say, does }, not ${JSON.stringify(r)}`;
    if (r.does === null) return null;
    if (!r.does || !REPLY_VERBS.includes(r.does.verb)) return `a reply's does is null or { verb: ${REPLY_VERBS.join(" | ")}, ... }, not ${JSON.stringify(r.does)}`;
    return null;
}

// What talk may enact (Context.chatRules "acts"; Ken, 13 Dec 2026: "every verb that the talk enacts needs to in fact
// happen"): by whom, each verb and the arguments it is given; tools/play.js enact fills in the rest and does them.
const TALK_ACTS = {
    you: { give: ["thing"], pay: ["amount"], craft: ["thing", "name"], fight: [],
        feel: ["about", "change", "why"], changeMind: ["part"], takeUpJob: ["job"], appoint: ["who", "office"], marry: ["to"], moveIn: ["home"],
        separate: [], takeUpHabit: ["habit"], giveUpHabit: ["habit"], joinGuild: ["guild"], leaveGuild: ["guild"], makePerson: ["person", "who"] },
    traveller: { give: ["thing"], pay: ["amount"], fight: [] }
};
function actProblem(a) {
    const by = a && TALK_ACTS[a.by];
    if (!by || !by[a.verb]) return `an act is { by: you | traveller, verb, ... }: by you ${Object.keys(TALK_ACTS.you).join(", ")}; by the traveller ${Object.keys(TALK_ACTS.traveller).join(", ")}; not ${JSON.stringify(a)}`;
    const missing = by[a.verb].filter(k => a[k] === undefined || a[k] === null || a[k] === "");
    return missing.length ? `the act ${JSON.stringify(a)} lacks ${missing.join(", ")}` : null;
}

// The buttons a person turns on for the traveller, or takes back (Context.chatRules "button"; Ken, 27 Dec 2026: the follow me
// button "is turned on by the AI running the character", and go home "when the time is right"): tools/play.js shows and does them.
const TURNED_ON = ["follow", "home", "none"];

const MODEL = "sonnet"; // quick and good at voices; the context does the work
const KEEPER = "haiku"; // a small judgement, every turn: cheap

const KEEP = `You keep a fantasy world consistent. You are not a resident, and you never speak as one. A resident of a town has just answered a traveller: their words come to you as JSON, {"speaker", "said"}, and you answer in JSON. What the resident was given (the world, their town, themselves, and what was said lately) follows the dashes below; it is written to them, as "you", but it is not about you.

List each new, specific fact the reply states as true that is not already in what they were given: a name, a place, an event, a trade, who did what, how things stand. Keep only what someone else in the world could be asked about or could contradict. Leave out feelings, opinions, greetings, manners, what they are doing this moment, offers and questions, and anything already given. Leave out the speaker's own small habits and experience that no one would ask after (what they have or haven't seen or done, what they do or don't know). Leave out what didn't happen or isn't so (someone never did a thing, there is no such thing) unless it matters for something a traveller might pursue: someone missing, a thing never found, a debt never paid.

For each, check it against what they were given. If it fits, or a small reading makes it fit, it is now true. If it plainly contradicts what they were given and cannot be squared, it is the resident's mistake: say what is really so, and how they came to believe it, a believable cause in their past that a traveller could follow up (not who could set them right). For example: Fred says all the goblins died of a plague, but their village is fine; a salesman selling a plague cure told him so.

Each fact goes on the page it is most about: one of the pages listed below (by its id), or, for something no page names, "new:<its name, as said>".

Answer with JSON only, no other words: a list, [] if nothing new.
[{"about": "<a page id, or new:<name>>", "fact": "<one plain sentence, third person, naming names>", "mistaken": null}]
or, for a mistake: "mistaken": {"truth": "<what is really so>", "source": "<who or what misled them>"}

`;

// Someone of a settlement beyond town is first talked with (Quests.md, the Areas plan, step 5; Ken, 14 Dec 2026): its
// background is written once, kept as its page (kind "settlement") with the town's talk, and given to all its people.
const BACKGROUND_MODEL = "sonnet";
const BACKGROUND = `You write for a fantasy game set in Delkus. A small settlement stands in a place with a story of its own, where a traveller may find adventure. Its people have intents of their own, and the settlement has its own purpose. Write its background, true from now on: its name, as its people call it, and its story in three to five plain sentences, told in the third person: who they are, why they are here and what the settlement is for, how they live, what they want now, and what stirs among them. Every one of its people is given it as what all of them know, so leave out whatever they don't know. It must fit everything given: the quest's story is true, and so is the settlement's part in it (the quest's foes there are named below: if they are its own people, it stands on the other side of the quest, with its own reasons; if not, its people know them as whoever lives beside them would). The quest's truth is given so that the background fits it, not to be told: tell only what its people know of it. Their culture is given: keep to it. Then say the one thing the settlement as a whole wants now, which its people work toward together, in a sentence: something a traveller could help with, or stand in the way of. Then say how lit the settlement is where its people live, from its place and their light: "bright", "dim" or "dark".

Answer with JSON only, no other words: {"name": "...", "summary": "...", "aspiration": "...", "light": "bright" | "dim" | "dark"}`;

// What a talk leaves behind (Plan.md 10.6; Ken, 15 Dec 2026): when the traveller says goodbye, one cheap call turns the
// talk into the person's memory of it, and any change it made in how they feel about the traveller, in their mind
// (the verbs feel and changeMind) and in what they mean to do (plans).
const LEAVE_MODEL = "haiku";
const LEAVE = `You keep the mind of a person in a fantasy game. They have just finished talking with a traveller. Write what the talk leaves behind in them, as they would carry it. Who they are, how they stand, and the talk follow. Call the traveller "the traveller" or "they": the talk doesn't say who they are.

Answer with JSON only, no other words:
{"memory": "<one to three plain sentences, to them as 'you': what they will remember of this talk: what was asked, told, agreed or promised, and how it went>",
 "feeling": {"change": <a whole number from -30 to 30, not 0>, "why": "<a few words>"} or null if the talk didn't change how they feel about the traveller,
 "mind": [{"part": "opinions" | "goals" | "limits", "add": "<words; an opinion as topic: stance>", "remove": "<one of theirs, exactly as it stands>"}], only where the talk truly changed their mind (most talks: []),
 "plans": ["<what they now mean to do because of it, with when, if it was said>"] (most talks: [])}`;

const RECHECK = `You keep a fantasy world consistent. A resident has told a traveller these facts about things beyond their own town. Check each against what the world says of it, below. If it fits, or a small reading makes it fit, it stands. If it plainly contradicts it and cannot be squared, it is the resident's mistake: say what is really so, and how they came to believe it, a believable cause in their past that a traveller could follow up (not who could set them right). For example: Fred says all the goblins died of a plague, but their village is fine; a salesman selling a plague cure told him so.

Answer with JSON only, no other words: a list with one answer per fact, in order: null if it stands, or {"truth": "<what is really so>", "source": "<who or what misled them>"}.
`;

// JSON from a model, or a loud error naming who answered.
function json(who, text) {
    const body = text.trim().replace(/^```(json)?\s*|\s*```$/g, "");
    try { return JSON.parse(body); } catch (e) { throw new Error(`chat: ${who}'s answer isn't JSON (${e.message}): ${text.slice(0, 300)}`, { cause: e }); }
}
const isMistake = m => m === null || m && typeof m.truth === "string" && typeof m.source === "string";

// models: optional, for tests (tools/talkcheck.js, tools/fakeModels.js): { Actor, ask, game } standing in for the
// real ones, the same in shape, and a game file of their own; without it, the real claude and the town's game.
// newGame: start the game over, whatever was saved (its first save writes over it).
// quest: a game played with a quest of the quest language (its file's name in qdl/quests; tools/questHost.js), and none of the
// AI-written ones: a game of its own, saved in a file of its own beside the town's.
function Chat(hour, models = { Actor, ask }, { newGame = false, quest = null } = {}) {
    const context = model.load(); // the one model the server runs: play.js and live.js use it too, never a copy of their own
    const { Sim, Context, Canon, Verbs, Save } = context;
    const GAME = (models.game || path.join(model.ROOT, ".cache", "game", Canon.Data.town.seed + ".json")).replace(/\.json$/, quest ? `-${quest}.json` : ".json");
    const resumed = !newGame && fs.existsSync(GAME);
    const sim = resumed ? Sim.load(fs.readFileSync(GAME, "utf8")) : Sim.ofTown({ aiQuests: !quest });
    if (!resumed) while (sim.world.verbs.time().hour < hour) sim.step(60 * 1000); // a step of 60000 is an hour of game time
    if (resumed) console.log(`${new Date().toISOString()} game resumed from ${GAME}: day ${sim.world.verbs.time().day}, hour ${sim.world.verbs.time().hour}`);
    const world = sim.world, v = world.verbs;
    // The game, saved whole (Save.write, about 50 ms): written beside, then moved over the last, so a crash mid-write
    // leaves the last save whole.
    function save() {
        fs.mkdirSync(path.dirname(GAME), { recursive: true });
        fs.writeFileSync(GAME + ".new", Save.write(sim));
        fs.renameSync(GAME + ".new", GAME);
    }
    const talkers = community => community.personList.list.filter(p => p.isAlive && p.mind && p !== world.player && p.age >= 4); // a baby has nothing to say
    const townsfolk = () => talkers(world.home); // asked each time: visitors, and those a quest brings, come while the game runs
    // Everyone to talk with: the town's, the people of the settlements beyond it built so far (Sim.settle, as the
    // traveller travels; the Areas plan, step 5), and those a quest made in an Area beyond town (Visitors.place).
    const placedFolk = () => world.awayList.list.filter(p => context.Visitors.isPlaced(p) && p.isAlive && p.mind);
    const everyone = () => [...townsfolk(), ...placedFolk(), ...Object.values(world.communityHash).filter(c => c !== world.home).flatMap(talkers)];
    const find = who => {
        const all = everyone(), people = townsfolk();
        const p = all.find(x => x.id === who) || people.find(x => x.text.nameFirst.toLowerCase() === String(who).toLowerCase());
        if (!p) throw new Error(`chat: no one "${who}" among ${all.length} people (ids, or the town's first names: ${people.map(x => x.text.nameFirst).join(", ")})`);
        return p;
    };
    const said = world.said; // what talk made true, the sim's (world.js)
    if (!resumed) said.game = new Date().toISOString(); // the game's id: talk.html keeps its talk by it
    if (!said || !Array.isArray(said.pages) || !Array.isArray(said.facts) || !Number.isInteger(said.turns)) throw new Error(`chat: the game's world.said isn't { pages, facts, turns } (${GAME} is of an older shape: start a new game)`);

    // The pages facts go on: the canon's (but the Legacies and professions, which are kinds, not things), the
    // residents, and the pages talk has made. Each { id, name, kind, text }.
    const canon = Object.values(Canon.refIndex(Canon.World, Canon.Data)).filter(x => !["legacies", "professions"].includes(x.list))
        .map(x => ({ id: x.entry.id, name: x.entry.name, kind: x.list, text: x.entry.text || x.entry.seed || x.entry.summary || x.entry.what || "" }));
    const died = () => world.communities.flatMap(c => c.ancestorList.list.filter(p => p.diedAt && p.mind)); // in play (World.kill): what is said of them stays on their page
    const residents = () => [...everyone(), ...died()].map(p => ({ id: p.id, name: v.name(p.id), kind: "person", text: `${v.name(p.id)}, ${p.age}, ${v.job(p.id)}` }));
    // Homes, as the town says it (Ken, 11 Dec 2026: "everyone will call the Jones house the Jones house"): the
    // family's house; where two homes share a family, the eldest's. A home a town place already is, is that place.
    const placed = new Set(world.story ? Canon.Data.settlement.places.flatMap(p => p.is) : []);
    const lived = world.home.householdList.list.filter(h => !placed.has(h.id) && h.memberList.some(p => p.isAlive)); // the town's homes, wherever the traveller is
    const family = h => h.memberList.find(p => p.isAlive).text.nameLast;
    const homes = lived.map(h => {
        const eldest = h.memberList.filter(p => p.isAlive).sort((a, b) => b.age - a.age)[0];
        const shared = lived.filter(x => family(x) === family(h)).length > 1;
        return { id: h.id, name: shared ? `${v.name(eldest.id)}'s house` : `the ${family(h)} house`, kind: "home", text: "home of " + h.memberList.filter(p => p.isAlive).map(p => v.name(p.id)).join(", ") };
    });
    const pages = () => [...canon, ...residents(), ...homes, ...said.pages];
    const page = id => pages().find(p => p.id === id);
    const reach = Context.chatReach(world);
    // A settlement beyond town has a reach of its own: its background's page, its culture and largo, its people, and
    // the pages talk there made (each page made there says its area).
    const reaches = {};
    const homeOf = person => Context.homeOf(world, person);
    const reachOf = person => {
        const home = homeOf(person);
        if (!home) return reach;
        const id = home.area.id;
        return reaches[id] || (reaches[id] = new Set([home.culture.id, home.largo, ...said.pages.filter(p => p.area === id).map(p => p.id)]));
    };
    // With its people's own pages: those who live in it beyond town, and those of the town killed since the game began, of whom
    // what befell them is known (tools/play.js, befalls), in a game taken up again too.
    const folkReach = person => { const r = reachOf(person); (homeOf(person) ? homeOf(person).community.personList.list : world.home.ancestorList.list.filter(p => p.diedAt)).forEach(p => r.add(p.id)); return r; };
    said.pages.filter(p => !p.area).forEach(p => reach.add(p.id)); // a page talk made in town is the town's
    said.pages.filter(p => p.kind === "settlement").forEach(p => world.lightArea(p.area, p.light)); // backgrounds written before light the Areas they hold
    homes.forEach(h => reach.add(h.id));
    // Its background ({ name, summary }), written on first talk there (BACKGROUND); its light goes to its Area; null for the town's own.
    const toldOf = person => {
        const home = homeOf(person);
        if (!home) return null;
        const p = said.pages.find(x => x.kind === "settlement" && x.area === home.area.id);
        if (!p) throw new Error(`chat: ${home.area.name}'s background isn't written yet (chat.background, before talk there)`);
        if (!p.aspiration) throw new Error(`chat: ${home.area.name}'s background was written before settlements had an aspiration: start a new game, and it is written again`);
        return { name: p.name, summary: p.text, aspiration: p.aspiration };
    };
    // Written for the settlement where the person talked with is: their own, or the one a follower of the traveller
    // stands in (whose light is theirs there too).
    async function background(person) {
        const at = person.area || person.community.areaId, place = world.area(at);
        if (!place.settlement || said.pages.some(x => x.kind === "settlement" && x.area === at)) return 0;
        const built = world.communityHash[at];
        if (!built) throw new Error(`chat: ${place.name}'s settlement isn't built yet (Sim.settle, on entering it)`);
        const home = { area: place, settlement: place.settlement, culture: Canon.culture(built.cultureId) };
        const id = home.area.id, s = home.settlement;
        const i = world.stories.findIndex(st => st.settlements.some(x => x.area === id));
        if (i < 0) throw new Error(`chat: no story says who lives in ${home.area.name} (${id})`);
        const st = world.stories[i], area = st.areas.find(a => a.area === id), c = home.culture;
        const brief = [
            `The quest: ${st.title}. What people see: ${st.surface} The truth: ${st.truth}`,
            `The place: ${area ? area.name : home.area.name}${area && area.shows ? `. What one finds there: ${area.shows}` : ""}`,
            `The settlement: a ${s.kind} of ${s.population} ${Context.bare(c.name)}, ${s.fortune}.`,
            ...(st.foes.length ? [`The quest's foes there: ${st.foes.map(f => `${f.name}: ${f.who}`).join(" ")}`] : []),
            `Their culture: ${c.name}, ${c.people}. Their home: ${c.home}\nTheir light: ${c.light}`,
            `The town nearby: ${Canon.Data.settlement.name}, of ${Canon.townCulture().name}.`
        ].join("\n\n");
        const a = await models.ask(BACKGROUND_MODEL, BACKGROUND, brief, { role: "author", reason: "a settlement's background", quest: st.title });
        const b = json("the background's writer", a.text);
        if (!b || typeof b.name !== "string" || !b.name.trim() || typeof b.summary !== "string" || !b.summary.trim() || typeof b.aspiration !== "string" || !b.aspiration.trim() || !["bright", "dim", "dark"].includes(b.light)) throw new Error(`chat: the background isn't { name, summary, aspiration, light: bright, dim or dark }: ${a.text.slice(0, 300)}`);
        let pid = id + "Settlement";
        while (page(pid)) pid += "x";
        const p = { id: pid, name: b.name.trim(), kind: "settlement", text: b.summary.trim(), aspiration: b.aspiration.trim(), light: b.light, by: "author", area: id };
        said.pages.push(p);
        world.lightArea(id, b.light);
        keptLog.push({ turn: said.turns, facts: [], pages: [p] }); // written in this turn: /undo takes it back with the world it lit
        if (reaches[id]) reaches[id].add(pid); // its people's reach; one made later takes it up from its area (reachOf)
        writeSaid();
        console.log(`${new Date().toISOString()} background of ${home.area.name}: ${b.name} (${b.light}): ${b.summary} It wants: ${b.aspiration} (${a.seconds.toFixed(0)} s, $${a.cost.toFixed(4)} at API prices)`);
        return a.cost;
    }

    // What one person has: facts on pages in reach, what they said themselves, their own mistakes.
    const hasOf = person => said.facts.filter(f => f.mistaken ? f.by === person.id : folkReach(person).has(f.page) || f.by === person.id)
        .map(f => ({ page: page(f.page).name, fact: f.fact, by: f.by, mistaken: f.mistaken }));
    const contextOf = person => Context.chat(world, person.id, hasOf(person), toldOf(person));
    const system = id => Context.text(contextOf(find(id)));

    // A page for something talk named that no page had: an id of its own, from its name.
    function newPage(name, person) {
        const base = name.replace(/^(the|a|an) /i, "").normalize("NFD").replace(/[^\p{L}\p{N} ]/gu, "").replace(/\p{M}/gu, "")
            .split(/ +/).filter(Boolean).map((w, i) => i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()).join("");
        if (!/^[a-z][a-zA-Z0-9]*$/.test(base)) throw new Error(`chat: no id can be made from the new page's name "${name}"`);
        let id = base, n = 2;
        while (page(id)) id = base + n++;
        const home = homeOf(person);
        const p = { id, name, kind: "said", text: "", by: person.id, ...(home ? { area: home.area.id } : {}) };
        said.pages.push(p);
        reachOf(person).add(id);
        return p;
    }

    // The new facts in one reply, each on its page, kept; returns them, and the keepers' cost.
    // What the keeper is sent: its system prompt and its message (for keep, and to show: node tools/talk.js --keeper).
    function keepPrompt(person, reply) {
        const list = "\n\nThe pages (id: name, page kind):\n" + pages().map(p => `${p.id}: ${p.name} (${p.kind})`).join("\n") + "\n\n------\n";
        // Their context without the actor's own rules (t1: "Speak as that person…"), which made the keeper answer as them.
        const given = Context.text(contextOf(person).filter(p => p.id !== "t1"));
        const said = { speaker: v.name(person.id), said: plain(reply), answer: "the JSON list of new facts, as your instructions say; [] if nothing new" };
        return { system: `${KEEP}${list}What ${v.name(person.id)} was given, written to them:\n\n${given}`, user: JSON.stringify(said), said };
    }
    // The keeper's facts, asked again when its answer isn't the JSON list (it has answered as the speaker, 13 Dec 2026),
    // up to RETRIES times; then loud.
    async function keepAsk(person, reply) {
        const sent = keepPrompt(person, reply);
        let cost = 0, seconds = 0, user = sent.user;
        for (let retry = 0; ; retry++) {
            const a = await models.ask(KEEPER, sent.system, user, { role: "tool", reason: retry ? "keep what was said: retry" : "keep what was said", person: person.id });
            cost += a.cost;
            seconds += a.seconds;
            let facts = null, problem = null;
            try { facts = json("the keeper", a.text); } catch (e) { problem = e.message; }
            if (!problem && !(Array.isArray(facts) && facts.every(f => f && typeof f.fact === "string" && typeof f.about === "string" && isMistake(f.mistaken))))
                problem = `chat: the keeper's facts aren't [{ about, fact, mistaken: null | { truth, source } }]: ${a.text.slice(0, 300)}`;
            if (!problem) return { facts, cost, seconds, retries: retry };
            if (retry === RETRIES) throw new Error(`${problem} (after ${RETRIES} retries)`);
            console.log(`${new Date().toISOString()} keeper RETRY for ${person.id}: ${problem.slice(0, 160)}`);
            user = JSON.stringify({ ...sent.said, yourLastAnswer: a.text.slice(0, 200), wrong: "it wasn't the JSON list: you are the keeper, not the speaker. Answer with the JSON list only, [] if nothing new" });
        }
    }
    // What each turn kept (its facts and the pages it made), for /undo: [{ turn, facts, pages }].
    const keptLog = [];
    async function keep(person, reply, turn = said.turns) {
        const a = await keepAsk(person, reply);
        const pagesBefore = said.pages.length;
        const facts = a.facts;
        const kept = facts.map(f => {
            const named = f.about.startsWith("new:") ? f.about.slice(4).trim() : null;
            const p = named ? pages().find(x => x.name.toLowerCase() === named.toLowerCase()) || newPage(named, person) : page(f.about);
            if (!p) throw new Error(`chat: the keeper put a fact on "${f.about}", no page's id: ${f.fact}`);
            return { page: p.id, fact: f.fact, by: person.id, mistaken: f.mistaken };
        });
        // A fact about a page beyond the speaker's reach, which their context didn't hold: checked against it too.
        let cost = a.cost, seconds = a.seconds;
        const far = kept.filter(f => !f.mistaken && !folkReach(person).has(f.page) && page(f.page).text);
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
        keptLog.push({ turn, facts: kept, pages: said.pages.slice(pagesBefore) });
        writeSaid();
        return { kept: kept.map(f => ({ ...f, page: page(f.page).name, pageId: f.page })), cost, seconds };
    }

    let settled = Promise.resolve(null); // the last keeping, done or failed
    let lastSpeaker = null; // whose reply it was
    // The one running actor (tools/actor.js): the town's shared context as its system prompt; each person's own as
    // the first message of a conversation, cleared for the next. at: whom its conversation is with, and how many
    // lines of the talk it holds; a talk that doesn't match (another person, a page reloaded) starts it over.
    // The shared context is a settlement's: the town's, or one beyond it (the Areas plan, step 5); talk with someone of
    // another starts the actor over with theirs.
    const sharedOf = person => Context.text(contextOf(person).filter(p => p.cache === "everyone"));
    let shared = sharedOf(townsfolk()[0]);
    let actor = null;
    let at = { person: null, lines: 0 };
    const theActor = () => actor || (actor = models.Actor(MODEL, shared, { role: "actor", reason: "talk" }));
    // The traveller as they stand now (tools/play.js: where they are, what they carry, their Legacies), given with
    // each person's own context; a conversation whose traveller has changed starts over, so the person sees it.
    let traveller = () => "";
    const own = person => [Context.text(contextOf(person).filter(p => p.cache !== "everyone")), traveller(person.id)].filter(Boolean).join("\n\n");
    const said_ = t => `${t.who === "traveller" ? "The traveller" : "You"}: ${unmarked(t.text)}`;
    // What to send: the new line alone, if the actor's conversation is this talk so far; else the talk anew.
    let leaving = null; // what the last talk is leaving behind (leave), awaited before the next
    async function opening(person, talk, line) {
        if (!person.isAlive) throw new Error(`chat: ${v.name(person.id)} is dead`);
        await leaving;
        await background(person); // a settlement beyond town: its background, written on first talk there
        const theirs = sharedOf(person);
        if (theirs !== shared) { if (actor) actor.close(); actor = null; shared = theirs; at = { person: null, lines: 0 }; }
        const now = traveller(person.id);
        if (at.person === person.id && at.lines === talk.length && at.traveller === now) return line;
        if (at.person) await theActor().clear();
        at = { person: person.id, lines: 0, traveller: now };
        return [own(person), "", talk.length ? "The conversation so far:\n" + talk.map(said_).join("\n") : "The traveller has just walked up to you.", "", line].join("\n");
    }
    // The answers for taps, after the reply's --- (Context.chatRules): { name: answer }.
    const OTHER_ANSWERS = ["moved", "replies", "acts", "dropped", "button"];
    function taps(text, names) {
        const body = text.trim().replace(/^```(json)?\s*|\s*```$/g, "");
        let t;
        try { t = JSON.parse(body); } catch (e) { throw new Error(`chat: the answers for taps aren't JSON (${e.message}): ${text.slice(0, 300)}`, { cause: e }); }
        if (!t || typeof t !== "object" || Array.isArray(t)) throw new Error(`chat: the answers for taps aren't { name: answer }: ${body.slice(0, 300)}`);
        // Beside the answers, the same object may carry a turn's other answers (movedOf, repliesOf, actsOf read them): set aside.
        t = Object.fromEntries(Object.entries(t).filter(([k]) => !OTHER_ANSWERS.includes(k)));
        if (!Object.values(t).every(x => typeof x === "string")) throw new Error(`chat: the answers for taps aren't { name: answer }: ${body.slice(0, 300)}`);
        // Keyed by the braced names as written; the model may add or drop an article ("{Landing}" answered as "the Landing").
        const norm = n => n.toLowerCase().replace(/^(the|a|an) /, "").trim();
        const byNorm = Object.fromEntries(Object.entries(t).map(([k, x]) => [norm(k), x]));
        const missing = names.filter(n => !byNorm[norm(n)]);
        if (missing.length) throw new Error(`chat: no answer for ${missing.map(n => `"${n}"`).join(", ")} among the answers for taps (${Object.keys(t).join(", ")})`);
        return Object.fromEntries(names.map(n => [n, byNorm[norm(n)]]));
    }
    // The replies the actor offers the traveller, "replies" in the JSON after the --- line: none when it gave none
    // (it offers them only when the answer matters).
    function repliesOf(text) {
        const t = JSON.parse(text.trim().replace(/^```(json)?\s*|\s*```$/g, "")); // taps() has read it already
        if (t.replies === undefined) return [];
        if (!Array.isArray(t.replies)) throw new Error(`chat: "replies" is a list of { say, does }, not ${JSON.stringify(t.replies)}`);
        const bad = t.replies.map(replyProblem).find(Boolean);
        if (bad) throw new Error(`chat: ${bad}`);
        return t.replies.map(r => ({ say: r.say.trim(), does: r.does }));
    }
    // What this turn did in the world, "acts" in the JSON after the --- line: none when it gave none (most turns do nothing).
    function actsOf(text) {
        const t = JSON.parse(text.trim().replace(/^```(json)?\s*|\s*```$/g, "")); // taps() has read it already
        if (t.acts === undefined) return [];
        if (!Array.isArray(t.acts)) throw new Error(`chat: "acts" is a list of { by, verb, ... }, not ${JSON.stringify(t.acts)}`);
        const bad = t.acts.map(actProblem).find(Boolean);
        if (bad) throw new Error(`chat: ${bad}`);
        return t.acts;
    }
    // The button this turn turned on or took back, "button" in the JSON after the --- line: null when it said nothing of one (most turns).
    function buttonOf(text) {
        const t = JSON.parse(text.trim().replace(/^```(json)?\s*|\s*```$/g, "")); // taps() has read it already
        if (t.button === undefined) return null;
        if (!TURNED_ON.includes(t.button)) throw new Error(`chat: "button" is one of ${TURNED_ON.join(", ")}, not ${JSON.stringify(t.button)}`);
        return t.button;
    }
    // The Author's standing replies the person set aside as not fitting what is so now, "dropped" in the JSON after the
    // --- line, for this line only (Ken, 13 Dec 2026: "things could change yet again"): each exactly one of them.
    function droppedOf(text, standing) {
        const t = JSON.parse(text.trim().replace(/^```(json)?\s*|\s*```$/g, "")); // taps() has read it already
        if (t.dropped === undefined) return [];
        if (!Array.isArray(t.dropped) || !t.dropped.every(x => standing.includes(x))) throw new Error(`chat: "dropped" is a list of the traveller's standing answers, exactly as given (${standing.map(x => JSON.stringify(x)).join(", ")}), not ${JSON.stringify(t.dropped)}`);
        return t.dropped;
    }
    // The live quests this turn moved on, "moved" in the JSON after the --- line: the numbers of those it was told of.
    function movedOf(text, quests) {
        let t;
        try { t = JSON.parse(text.trim().replace(/^```(json)?\s*|\s*```$/g, "")); } catch (e) { throw new Error(`chat: no "moved" for the quests: the JSON after the --- line isn't there (${e.message}): ${text.slice(0, 300)}`, { cause: e }); }
        if (!t || !Array.isArray(t.moved) || !t.moved.every(n => quests.some(q => q.card === Number(n)))) throw new Error(`chat: "moved" is a list of the quests' numbers (${quests.map(q => q.card).join(", ")}), not ${JSON.stringify(t && t.moved)}`);
        return t.moved.map(Number);
    }
    // A step changed what someone has on their mind (tools/live.js): the next turn starts the actor over, with it.
    function fresh() { at = { person: "(fresh)", lines: -1 }; }
    // A failed send leaves the actor's conversation unknown: the next starts it over.
    async function sent(message, onText, meta) {
        try { return await theActor().send(message, onText, meta); } catch (e) { at = { person: null, lines: 0 }; throw e; }
    }
    // The answers for a reply's names, asking again when they come back wrong (Ken, 11 Dec 2026: "detect that and
    // just send for a retry"), up to RETRIES times; returns them and how many retries it took. The server logs the
    // retries, and the ledger names them, to see whether they matter. also (a turn's, optional):
    // { quests } when a live quest was to be judged, { replies: true } in a turn: their answers are in the same object,
    // and asked again with it; returned as moved, replies, acts and button.
    const RETRIES = 2;
    async function answers(person, text, wanted, problem, also = {}) {
        let cost = 0;
        const more = [also.quests ? `"moved": [the numbers of those this turn moved on, of ${also.quests.map(q => q.card).join(", ")}], or []` : null, also.replies ? `"replies" as you meant them, if you offered any, "acts", if anything was done, and "button", if you turned one on` : null, also.standing ? `"dropped", if any of the traveller's standing answers no longer fit` : null].filter(Boolean);
        for (let retry = 0; ; retry++) {
            if (!problem) {
                try { return { taps: taps(text, wanted), moved: also.quests ? movedOf(text, also.quests) : [], replies: also.replies ? repliesOf(text) : [], acts: also.replies ? actsOf(text) : [], button: also.replies ? buttonOf(text) : null, dropped: also.standing ? droppedOf(text, also.standing) : [], retries: retry, cost }; } catch (e) { problem = e.message; }
            }
            if (retry === RETRIES) throw new Error(`${problem} (after ${RETRIES} retries)`);
            const a = await sent(`Your answers weren't right: ${problem}. Give only the JSON object${more.length ? `, with ${more.join(" and ")}, and` : ","} with an answer for each of these names, keyed exactly so: ${wanted.map(n => JSON.stringify(n)).join(", ")}.`, null, { person: person.id, reason: "talk: answers retry" });
            text = a.text;
            cost += a.cost;
            problem = null;
        }
    }
    const names = text => [...text.matchAll(/\{([^^}][^}]*)\}/g)].map(m => m[1]); // the actor's; not those marked below
    // Names with a page, marked tappable where the actor didn't (Ken, 12 Dec 2026: "Viviu should be tappable"), as
    // {^name}: its first time in a line, outside braces and [actions]. No answer is written for one; a tap on it is
    // said live. A proper name is matched as written; a Way ("the paying hand") in any case. Not the speaker's own,
    // nor, in an answer, what it answers.
    let markers = null, markersFor = 0;
    function mark(text, person, asked) {
        if (!markers || markersFor !== pages().length) {
            const firsts = residents().map(r => r.name.split(" ")[0]);
            const forms = pages().flatMap(p => {
                const all = [p.name, ...(p.kind === "person" && firsts.filter(f => f === p.name.split(" ")[0]).length === 1 ? [p.name.split(" ")[0]] : [])];
                return all.map(n => ({ id: p.id, n: n.replace(/^(the|a|an) /i, ""), way: p.kind === "ways" }));
            }).filter(f => f.n.length > 2 && (f.way || /^\p{Lu}/u.test(f.n)));
            // The quests' topics too, in any case, marked first so a name inside one ("Sambor's bit") stays in it
            // (canonData.js quests; Ken, 12 Dec 2026: "a short wording for the quest should appear as something the
            // player can tap"). Not pages: a tap on one is said live.
            const topics = world.stories.map((st, i) => ({ id: "topic:" + i, n: st.topic.replace(/^(the|a|an) /i, ""), way: true }));
            const re = (list, flags) => new RegExp(`(?<![\\p{L}\\p{N}])(${list.sort((a, b) => b.n.length - a.n.length).map(f => f.n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\p{N}])`, flags);
            const byForm = new Map(forms.concat(topics).map(f => [f.way ? f.n.toLowerCase() : f.n, f.id]));
            markers = { topics: topics.length ? re(topics, "giu") : null, names: re(forms.filter(f => !f.way), "gu"), ways: re(forms.filter(f => f.way), "giu"), id: n => byForm.get(n) || byForm.get(n.toLowerCase()) };
            markersFor = pages().length;
        }
        const done = new Set([...text.matchAll(/\{\^?([^}]*)\}/g)].map(m => markers.id(m[1].replace(/^(the|a|an) /i, ""))).filter(Boolean));
        done.add(person.id);
        if (asked) done.add(markers.id(asked.replace(/^(the|a|an) /i, ""))); // an answer needn't offer what it answers
        for (const re of [markers.topics, markers.names, markers.ways].filter(Boolean)) {
            // Only outside {...} and [...]: split on them, mark the rest.
            text = text.split(/(\{[^}]*\}|\[[^\]]*\])/).map(part => /^[{[]/.test(part) ? part : part.replace(re, n => {
                const id = markers.id(n);
                if (!id) throw new Error(`chat: marked "${n}", which names no page`);
                if (done.has(id)) return n;
                done.add(id);
                return `{^${n}}`;
            })).join("");
        }
        return text;
    }
    // An answer taken back by /undo: the person is told it was unacceptable, and why if Ken said (Plan.md 10.5).
    function undoneText(u) {
        if (!u) return "";
        if (typeof u.answer !== "string" || !u.answer) throw new Error("chat: undone needs the answer taken back");
        return `(The game's maker took back your last answer, as unacceptable${u.reason ? `: ${u.reason}` : ", saying no more"}. It was: "${plain(u.answer)}". It never happened, nor anything done with it. Don't answer so again.)\n`;
    }
    const marked = (got, person) => ({ ...got, taps: Object.fromEntries(Object.entries(got.taps).map(([k, x]) => [k, mark(x, person, k)])) });
    const unmarked = text => text.replace(/\{\^([^}]*)\}/g, "$1");
    const writeSaid = save; // what talk made true is the sim's: the game is saved with it
    function keepBehind(person, text) {
        lastSpeaker = person.id;
        const turn = said.turns;
        const keeping = settled.then(() => keep(person, text, turn));
        // Its failure is the caller's to show (talk.js, /api/kept); this turn's successor needn't fail for it.
        settled = keeping.then(() => null, e => e);
        return keeping;
    }
    // When the traveller last spoke with each person, in game minutes (greet: how long ago): their record's (rubric.js).
    const talked = world.playerRecord.talked;
    const minutes = () => { const t = v.time(); return t.day * 24 * 60 + t.hour * 60 + t.minute; };
    function checkTalk(talk) {
        if (!Array.isArray(talk) || !talk.every(t => (t.who === "traveller" || t.who === "them") && typeof t.text === "string")) throw new Error("chat: talk is a list of { who: traveller | them, text }");
    }
    return {
        world,
        sim,
        notesDir: models.notes || path.join(model.ROOT, ".cache", "notes"), // /note and /undo's journal (tools/play.js note): a test's own, or the real one
        kindsFile: models.kinds || require("./things.js").FILE, // item kinds (tools/things.js): a test's copy, or the real one
        model: context, // the sim's own (each model.load() is a context of its own: a kit written for the sim goes into it)
        find,
        said,
        fresh,
        ask: models.ask, // for tools/live.js's Author
        // What a person's actor is sent (talk.html's "What's around", and its "everything"): each part of their context
        // (context.js Context.chat: t9b is what is around them, vox's), and the traveller's lines given with it.
        contextFor(id) {
            const person = find(id);
            return { person: person.id, parts: contextOf(person).map(p => ({ id: p.id, title: p.title, cache: p.cache, text: p.text })), traveller: traveller(person.id) };
        },
        // The traveller's lines in each person's context (tools/play.js): f(person id).
        setTraveller: f => { traveller = f; },
        // What everyone in town saw the traveller do (a fight): a fact on its page, true for all whose reach holds it.
        deed: (pageId, fact) => {
            if (!page(pageId)) throw new Error(`chat: a deed on "${pageId}", no page's id`);
            const f = { page: pageId, fact, by: "seen", mistaken: null };
            said.facts.push(f);
            keptLog.push({ turn: said.turns, facts: [f], pages: [] });
            writeSaid();
        },
        // /undo (Plan.md 10.5): mark() before a turn of talk gives its number; undo(mark), once the keeping in hand is
        // done, takes back what turns from mark on kept, the facts and the pages they made.
        mark: () => ++said.turns,
        turnNo: () => said.turns,
        save, // the game, whole (tools/serve.js, after each change)
        idle: () => settled, // what was said, kept (and the game saved with it)
        quest, // the quest of the quest language this game is played with, or null (tools/questHost.js)
        resumed, // a game saved before, taken up again (tools/play.js makes the quests' things only in a new one)
        async undo(mark) {
            await settled;
            const gone = keptLog.filter(k => k.turn >= mark);
            const facts = new Set(gone.flatMap(k => k.facts)), made = new Set(gone.flatMap(k => k.pages));
            said.facts = said.facts.filter(f => !facts.has(f));
            said.pages = said.pages.filter(p => !made.has(p));
            made.forEach(p => { reach.delete(p.id); Object.values(reaches).forEach(r => r.delete(p.id)); });
            keptLog.splice(0, keptLog.length, ...keptLog.filter(k => k.turn < mark));
            if (gone.length) writeSaid();
            return facts.size;
        },
        town: Canon.Data.settlement.name,
        people: () => townsfolk().map(p => ({ id: p.id, name: v.name(p.id), age: p.age, job: v.job(p.id) })),
        system,
        keep: (id, reply) => keep(find(id), reply), // for a test of the keeper alone
        keepPrompt: (id, reply) => keepPrompt(find(id), reply), // what the keeper is sent, to read
        close: () => { if (actor) actor.close(); },
        // One turn: what the traveller says, given the talk so far. The reply streams to onText as it is written;
        // returns it, the answers for its taps ({ name: answer }, written in the same call: Ken, 11 Dec 2026), the
        // cost and time, and keeping: a promise of what it said, kept behind it ({ kept, cost, seconds }). Talk with
        // someone else waits for the last keeping, so they have it; the same person needn't (Ken: what they said is
        // in the conversation already). Keepings run one after another, so each sees the last's.
        // opts (optional; plain talk has none): told only with this turn, and answered in it:
        //   note: what the traveller does as they speak ("The traveller hands you the bit.");
        //   quests: [{ card, said }]: what in talk would move a live quest on (tools/live.js watching); the person
        //   judges whether this turn did, and the turn returns moved: the cards it moved.
        //   standing: the Author's replies to them, shown as taps already (tools/play.js standing): not offered again.
        // Every turn returns replies: those the person offers the traveller ([] most turns; REPLY_VERBS, above); and button:
        // one they turned on or took back (null most turns; TURNED_ON, above).
        //   undone: { answer, reason }: their last answer, taken back by /undo (Plan.md 10.5), and why.
        async turn(id, talk, say, onText, opts = {}) {
            if (typeof say !== "string" || !say.trim()) throw new Error("chat: the traveller says nothing");
            const { note } = opts;
            return speak(id, talk, undoneText(opts.undone) + (note ? note + " " : "") + `The traveller says: "${say.trim()}"`, 2, onText, opts);
        },
        // The person speaks first, when the traveller comes to them (Ken, 13 Dec 2026: "when I return to a person, they
        // need to greet me in the context of whatever time has passed, whether we have an ongoing interaction, and so
        // on. player should never have to say hello"): to a stranger, as one who walks up; to one they have talked
        // with (talk, the conversation so far), knowing how long ago that was. The same return as turn's; opts: quests.
        async greet(id, talk, onText, opts = {}) {
            if (opts.note) throw new Error("chat: a greeting comes before the traveller says or does anything: no note");
            const person = find(id), now = minutes();
            const last = talked[person.id];
            const ago = last === undefined ? null : now - last;
            const words = ago === null ? null : ago < 60 ? "only minutes" : ago < 24 * 60 ? `about ${Math.round(ago / 60)} hour${Math.round(ago / 60) === 1 ? "" : "s"}` : `${Math.round(ago / 1440)} day${Math.round(ago / 1440) === 1 ? "" : "s"}`;
            // A conversation kept with no time it was last spoken in (one from before talk times were kept): said so,
            // rather than a time made up.
            const line = !talk.length ? "Speak first, as you would to a stranger who walks up to you: greet them, and open with what is on your mind if you would."
                : `The traveller comes back to you, ${words === null ? "some while (how long, you can't say)" : words} after you last spoke (the conversation above). Speak first, as you would to them now: greet them as the time apart calls for, and pick up whatever is unfinished between you, if anything is. Don't repeat what you already said.`;
            return speak(id, talk, undoneText(opts.undone) + line, 1, onText, opts);
        },
        // The world refused an act of the turn just said (tools/play.js enact): the person is told, and says one line that
        // sets their words right. talk: the conversation, their last line in it. Returns { text, cost, seconds }.
        async correct(id, talk, refused) {
            const person = find(id);
            checkTalk(talk);
            if (typeof refused !== "string" || !refused) throw new Error("chat: correct needs what the world refused, and why");
            const message = await opening(person, talk, `(The world refused it: ${refused}. That did not happen, nor anything you listed after it. Say one short line, as yourself, that sets your last words right. Only the line: no braces, no --- line, no JSON.)`);
            const a = await sent(message, null, { person: person.id, reason: "talk: correction" });
            at.lines = talk.length + 1;
            return { text: plain(a.text.split(/\n-{3,}/)[0]).trim(), cost: a.cost, seconds: a.seconds };
        },
        // The traveller said goodbye (POST /api/bye): what the talk leaves behind in them (LEAVE), written to their mind:
        // memory (m22), their feeling about the traveller and their mind through the verbs, plans (m16). talk: the whole
        // conversation. Returns { memory, feeling, mind: [{ ...change, refused }], plans, cost, seconds }.
        leave(id, talk, done = []) { // done: what was done in the world during it (tools/play.js visited); none in a talk that did nothing
            const person = find(id);
            checkTalk(talk);
            if (!talk.length) throw new Error(`chat: leave needs the talk with ${v.name(id)}, not an empty one`);
            const m = person.mind, me = { role: "actor", person: person.id };
            const brief = [
                `Them: ${v.name(person.id)}, ${person.age}, ${v.job(person.id)}. Traits: ${m.traits.join(", ")}. Values: ${m.values.join(", ")}.`,
                `How they feel about the traveller: ${m.relationships.player ? `${m.relationships.player.value}, ${m.relationships.player.reasons.join("; ")}` : "no feeling yet"}.`,
                `Their opinions: ${Object.entries(m.opinions).map(([t, s]) => `${t}: ${s}`).join("; ") || "none"}`,
                `Their goals: ${m.goals.join("; ") || "none"}`,
                `Their limits: ${m.limits.join("; ") || "none"}`,
                `Their plans: ${m.plans.join("; ") || "none"}`,
                `What they remember of earlier talks with the traveller: ${m.memory.filter(x => x.with === "player").map(x => x.text).join(" ") || "nothing"}`,
                `What was done in the world during the talk (done, and kept already: never a plan to do it again): ${done.join("; ") || "nothing"}`,
                `The talk:\n${talk.map(t => `${t.who === "traveller" ? "The traveller" : v.name(person.id)}: ${unmarked(t.text)}`).join("\n")}`
            ].join("\n\n");
            const job = (async () => {
                const a = await models.ask(LEAVE_MODEL, LEAVE, brief, { role: "actor", reason: "what a talk leaves behind", person: person.id });
                const b = json("the keeper of what a talk leaves behind", a.text);
                if (!b || typeof b.memory !== "string" || !b.memory.trim() || !Array.isArray(b.mind) || !Array.isArray(b.plans) || (b.feeling !== null && (typeof b.feeling !== "object" || !Number.isInteger(b.feeling.change) || typeof b.feeling.why !== "string")))
                    throw new Error(`chat: what a talk leaves behind isn't { memory, feeling: { change, why } | null, mind: [], plans: [] }: ${a.text.slice(0, 300)}`);
                m.write("memory", [...m.memory, { with: "player", day: v.time().day, text: b.memory.trim() }], "actor");
                const feeling = b.feeling && b.feeling.change ? Verbs.call(world, "feel", { about: world.player.id, by: Math.max(-30, Math.min(30, b.feeling.change)), why: b.feeling.why }, me) : null;
                const mind = b.mind.map(c => ({ ...c, refused: Verbs.call(world, "changeMind", { part: c.part, add: c.add || undefined, remove: c.remove || undefined }, me).refused || null }));
                if (b.plans.length) m.write("plans", [...m.plans, ...b.plans.filter(x => typeof x === "string" && x.trim())], "actor");
                console.log(`${new Date().toISOString()} ${v.name(person.id)} remembers: ${b.memory.trim()}${b.feeling ? ` Feeling ${b.feeling.change > 0 ? "+" : ""}${b.feeling.change} (${b.feeling.why})${feeling && !feeling.ok ? ` REFUSED: ${feeling.refused}` : ""}.` : ""}${mind.map(c => ` Mind: ${JSON.stringify(c)}.`).join("")}${b.plans.length ? ` Plans: ${b.plans.join("; ")}.` : ""} ($${a.cost.toFixed(4)} at API prices)`);
                return { memory: b.memory.trim(), feeling: b.feeling, mind, plans: b.plans, cost: a.cost, seconds: a.seconds };
            })();
            leaving = job.catch(() => null); // the next talk waits for it (opening); its failure is the caller's to show
            return job;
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
            const message = await opening(person, talk, `The traveller says: "${name}" You answered with what you wrote for it: "${unmarked(answer)}" You said none of your other answers. Now give only the answers for the names in braces in it, as the JSON object.`);
            const a = await sent(message, null, { person: person.id, reason: "talk: answers for taps" });
            at.lines = talk.length + 2;
            talked[person.id] = minutes();
            const got = marked(await answers(person, a.text, names(answer), null), person);
            return { taps: got.taps, retries: got.retries, cost: a.cost + got.cost, seconds: a.seconds, keeping: keepBehind(person, unmarked(answer)) };
        }
    };
    // One turn of the person's (turn, greet): message, what they are told now; lines, how many lines it adds to the talk
    // (the traveller's and theirs, or theirs alone).
    async function speak(id, talk, message, lines, onText, { quests = [], standing = [] } = {}) {
        const person = find(id);
        v.meet(person.id); // the traveller is with them now (world.presence), before their context is built
        context.Visitors.talkedWith(world, person); // a visitor talked with stays a day at least (visitors.js)
        if (person.id !== lastSpeaker) await settled;
        checkTalk(talk);
        const watch = quests.length ? `\n\nWhat would move things on, in what you are part of:\n${quests.map(q => `${q.card}: ${q.said}`).join("\n")}\nJudge, as yourself, whether this turn does any of it. After the --- line, in the JSON object with your answers, add "moved": [the numbers of those it does], or [] if none.` : "";
        // The Author's standing replies (tools/play.js standing) are taps already: theirs are only what else fits.
        const taken = standing.length ? `\n\nThe traveller can already answer you with these, shown to them as taps: ${standing.map(x => JSON.stringify(x)).join(", ")}. If you add "replies", offer none of these or any that means the same; leave "replies" out if these cover it. They were written ahead, without this moment: any that no longer fits what is so now (out of date, or wrong about the world or about you), set aside by adding "dropped": [those, exactly as written] after the --- line; they are hidden with this line only, and offered again with your next, when things may have changed.` : "";
        message = await opening(person, talk, message + watch + taken);
        let full = "", shown = 0;
        const a = await sent(message, delta => {
            full += delta;
            // Only the reply streams: up to the --- line, holding back what may yet become it.
            const cut = full.search(/\n-{3}/);
            const visible = cut >= 0 ? full.slice(0, cut) : full.replace(/\n-{0,2}$/, "");
            if (onText && visible.length > shown) onText(visible.slice(shown));
            shown = Math.max(shown, visible.length);
        }, { person: person.id });
        at.lines = talk.length + lines;
        talked[person.id] = minutes();
        // The reply, and after its --- line the answers; without the line, the reply is what came before any JSON.
        const parts = a.text.split(/\n-{3,}\s*\n/);
        const text = (parts.length === 2 ? parts[0] : a.text.split(/\n\s*(\{|```)/)[0]).trim();
        const got = marked(await answers(person, parts.length === 2 ? parts[1] : "", names(text), parts.length === 2 ? null : "the reply had no --- line before them", { quests: quests.length ? quests : null, replies: true, standing: standing.length ? standing : null }), person);
        return { text: mark(text, person), moved: got.moved, replies: got.replies, acts: got.acts, button: got.button, dropped: got.dropped, taps: got.taps, retries: got.retries, cost: a.cost + got.cost, seconds: a.seconds, keeping: keepBehind(person, text) };
    }
}
const plain = text => text.replace(/\{\^?([^}]*)\}/g, "$1");

module.exports = { Chat, plain, REPLY_VERBS, replyProblem, TALK_ACTS };
