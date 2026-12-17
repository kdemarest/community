// Live quests, a step at a time (Ken, 12 Dec 2026; Quests.md, "Quest dynamism"). The Author (Opus) writes each
// quest's current step: what is happening now, what is on the minds of those in it (context.js t12 takes them
// over the story's), what the traveller may answer them, offered as taps (replies: "Here it is", handing a thing
// over, is one), and what would move it on, said in talk or a check on the sim. What moves it on calls the Author back for the next step, or the end:
//   - in talk: the actor playing someone in the quest is told what would move it on, and says in its turn whether
//     this turn did (Ken, 12 Dec 2026: "the Actor can subjectively decide a subjective criterium has been met");
//   - by the sim: the step's check, a condition over the verbs' queries, after each act (Ken: "a force to call
//     back based on the conditional like player acquired object X").
// The first step is written when the traveller first hears of the quest. All of it is behind the talk: the
// Author's next step is in place for the next turn. Kept in memory, as the talk simulator's state is.
//   const live = Live({ world, model, ask, cards, stories, things, onChange, turn })   turn(): the talk's turn now (chat.turnNo)
//   live.begin(card, why)               the first step, written behind
//   live.watching(person)               [{ card, said }]: what in talk with them would move a quest on (chat.turn)
//   live.moved(card, person, said, reply)  the actor says this turn did: the Author writes the next step
//   live.check()                        the steps' checks, after an act
//   live.now(card)                      { step, writing, error, steps } or null, for the menu
//   await live.undo(mark)               what turns from mark on began, taken back once written (/undo: tools/play.js)
const AUTHOR = "opus"; // the best model writes the story (Ken, 12 Dec 2026)
const { replyProblem } = require("./chat.js"); // a reply's shape: the actor's and the Author's are one

const SYSTEM = `You are the author of the quests in a game set in Delkus, a world of deep caverns, in the town below. You write a quest one step at a time, as the player plays it. A quest is a situation with people who want things, not a path: the player may solve it in ways no one foresaw, and you judge those fairly. Quests wait for the player; urgency is flavour, not a deadline. What the story says is true stays true.

Write the quest's next step (or its first, or its end) as one \`\`\`json block:
{
  "now": "<what is happening now, in two or three sentences: for the record, and for those in it>",
  "minds": [{ "person": "<a resident's id>", "line": "<what is on their mind now, in their own voice>", "opens": "yes" | "no" }],
  "replies": [{ "person": "<a resident's id>", "say": "<what the traveller may say to them>", "does": null | { "verb": "give" | "pay" | "take" | "drop", ... } }],
  "next": { "said": "<what, said in talk with someone in it, moves it on>" | null, "check": "<a condition over the sim>" | null, "means": "<what the check means, in words>" | null },
  "arrives": [{ "role": "<a role of this quest, someone from outside the town who may come to it>", "who": "<what they are, in a few words>", "job": "<a job's id>" | null, "line": "<what is on their mind>", "opens": "yes" | "no", "secret": null | "<what they hide>" }],
  "done": null | "<how it ended>",
  "reward": null | { "person": "<a resident's id>", "tome": { "job": "<a job's id>", "level": 1 | 2 | 3 } }
}
- minds: everyone whose mind this step changes, and only them; the others keep what they had. opens "yes": they bring it up when the traveller comes to them; "no": they keep it to themselves unless asked straight.
- replies: when this step has someone put a question or a request to the traveller, the few natural answers, offered to the player as taps while talking with them; the player can always say anything else, so leave out refusals that need no button. Short, in the traveller's voice: "I'll find it.", "I'll keep it quiet.", "Who took it?". Every reply has does: null when saying it does nothing in the world. A reply that does something in the world as it is said names it in does, as the traveller: { "verb": "give", "thing": "<id>" } hands the person a thing (to is the person, unless named); { "verb": "pay", "amount": <salt> }; { "verb": "take", "thing": "<id>" } picks up a thing no one carries; { "verb": "drop", "thing": "<id>" }. The game greys it while it couldn't be done (the traveller doesn't carry the thing). When someone wants a thing from the traveller, they ask for it ("Do you have it for me?"), and the replies are "Here it is." (giving it) and "Not yet." Their line should say what they ask. [] when no one asks anything. These are standing replies, offered whenever the traveller talks with that person during this step; the person playing them offers their own in a turn too.
- next: at least one of said and check, unless done. said is judged in each turn of talk with someone in the quest, by the one playing them, so write it as what would be said ("the traveller tells Sambor who has the bit"). check is a JS expression over w, the world's queries, true when the step is past: w.has("sambor", "t1a"), with means saying it in words ("Sambor has his bit back"). The traveller's id is "player": w.isAt("player", "area8a").
- The traveller is the player's, never yours: now tells what others did and what came of what the traveller did, never a deed of the traveller's that isn't in what you are given (they hauled stone, they searched all night). A step that wants the traveller to do something is next: a check, when the world has a query for it (has, isAt, ...), or else said: the traveller offers it in talk ("the traveller offers Ilka a hand with the wall"), and the one playing that person judges it. Arriving somewhere is only arriving: what is to be done there is the step after.
- Now (at the end of what you are given) is what just happened. The next step follows from it: if it settles the quest, end it.
- arrives: when the story needs someone from outside the town to come to it now (a role listed as "someone from outside the town, who may come to it"): a pursuer, a bounty hunter, a smuggler, a fugitive, an accuser, the real one a pretender pretends to be, a creature in disguise. Each comes as a real person, lodging at the tavern or camped at the field, plays that role from then on, and stays as long as the quest lasts; the steps after name them by their id. who: what they are, as they would be known ("a bounty hunter from the Stair Camps"); job: their trade, if it matters, else null; line and opens: their mind, as in minds; secret: what they hide (a creature in disguise hides what it is), or null. [] when no one comes; never with done.
- done: the quest is over, however it went; then next is null, and minds says how those in it feel now (thanks, grudges).
- reward: only with done, and only when it went well enough to be thanked for; else null. A tome: a book of one trade at a level, such as "Fisher II", made into the hands of the person who would have one to give (they are in minds, and their line says they mean to hand it to the traveller). Given to a worker of its trade, it stands on a glowing plinth where they work, and every worker of that trade in their settlement is that many skill steps better while it stands there. Level 1 for a small quest; 3 seldom. Only trades that make food, gear, buildings or potions have tomes (no ruler's, guard's, healer's, entertainer's, teacher's or seller's). Choose a trade the giver could plausibly own a book of.
- An id in words people may say or see (now, a mind's line, a reply's say) is always in square brackets, [t1a], never bare: the game will hide such text. In does and check, ids are plain.
Keep each step small: the next thing the player could do, not the whole road.`;

function Live({ world, model, ask, cards, stories, things, deeds, onChange, turn }) {
    const { Verbs, VerbHandle, QuestTypes } = model;
    const v = world.verbs;
    const w = new VerbHandle(world, { role: "author" }, true); // a step's check may ask, not act
    const queries = Object.values(Verbs.hash).filter(x => x.kind === "query").map(x => `  w.${x.id}(${x.args.map(a => a.id + (a.optional ? "?" : "")).join(", ")}): ${x.summary}`).join("\n");
    const live = new Map(); // card -> { steps: [{ step, why, cost, turn }], writing: promise | null, error: string | null, errorTurn, turn }
    // turn: the talk's turn a step (or a quest's start, or a failure) was begun in, for /undo
    world.questSteps = live; // context.js t12: the current step's minds over the story's

    const current = card => { const l = live.get(card); return l && l.steps.length ? l.steps[l.steps.length - 1].step : null; };
    const castOf = card => {
        const ids = new Set(Object.values(cards[card].roles).map(x => x.person).filter(Boolean));
        stories[card].minds.forEach(m => ids.add(m.person));
        const s = current(card);
        if (s) s.minds.forEach(m => ids.add(m.person));
        return ids;
    };
    const resident = id => { const p = world.town.personList.find(x => x.id === id); return p && p !== world.player && p.mind ? p : null; };
    const where = t => t.holder ? (t.holder === world.player ? "carried by the traveller" : `carried by ${v.name(t.holder.id)} (${t.holder.id})`) : t.area ? `lying in ${t.area}` : `lying in town, at ${v.whereIs(t.id) || "the open ground"}`;

    function brief(card, why) {
        const c = cards[card], st = stories[card], type = QuestTypes.find(c.type);
        const roles = Object.entries(c.roles).map(([r, x]) => `- ${r}${type.roles[r].giver ? " (the giver)" : ""}: ${x.person ? `${v.name(x.person)} (${x.person}), ${v.job(x.person)}${v.isAlive(x.person) ? "" : ", dead"}` : type.roles[r].foe ? "someone from outside the town, met where the quest goes" : "someone from outside the town, who may come to it (arrives)"}`);
        const mine = things.filter(t => t.card === card).map(t => world.itemList.find(x => x.id === t.id)).map(t => `- ${t.id}: ${t.name}, ${where(t)}`);
        const carried = world.itemList.list.filter(t => t.holder === world.player).map(t => `${t.name || t.id} [${t.id}]`);
        const done = (live.get(card) || { steps: [] }).steps.map((s, i) => `${i + 1}. ${s.step.now}\n   (moved on because: ${s.why})`);
        return [
            `# ${st.title} (${type.name})`,
            `What people see: ${st.surface}`, `The truth: ${st.truth}`, st.refusal ? `If refused: ${st.refusal}` : "", `The parts, as first written: ${st.parts}`,
            `Who is in it:\n${roles.join("\n")}`,
            `Who had what on their mind at the start:\n${st.minds.map(m => `- ${m.person}: ${m.line} (opens: ${m.opens})`).join("\n")}`,
            mine.length ? `Its things:\n${mine.join("\n")}` : "",
            c.away.length ? `Its places beyond the town:\n${c.away.map(a => `- ${a.area}: ${(st.areas.find(x => x.area === a.area) || { name: a.name || a.area }).name}`).join("\n")}` : "",
            c.away.length ? `Who lives there:\n${c.away.map(a => st.settlements.find(x => x.area === a.area)).filter(x => x && x.kind !== "none").map(x => `- ${x.area}: a ${x.kind} of ${x.population} ${x.culture}, ${x.fortune}${x.foe !== "none" ? `; its ${x.foe}s are the card's foe there` : ""}`).join("\n") || "- no one"}` : "",
            c.foes.length ? `Its foes: ${c.foes.map(f => f.role + (f.at ? " at " + f.at : "")).join(", ")}` : "",
            `The traveller carries: ${carried.join(", ") || "nothing"}. Salt: ${v.salt("player")}.`,
            deeds().length ? `What the traveller has done lately:\n${deeds().map(d => "- " + d).join("\n")}` : "",
            done.length ? `The steps so far:\n${done.join("\n")}` : "No steps yet: this is its first.",
            `Now: ${why}`,
            `The world's queries, for a check:\n${queries}`
        ].filter(Boolean).join("\n\n");
    }

    // A step as the Author wrote it, checked: loud, with what was wrong.
    function checked(s, card) {
        const bad = m => { throw new Error(`live: the Author's step for "${stories[card].title}" ${m}: ${JSON.stringify(s).slice(0, 400)}`); };
        if (!s || typeof s.now !== "string" || !s.now) bad("has no now");
        if (!Array.isArray(s.minds) || !s.minds.every(m => resident(m.person) && typeof m.line === "string" && ["yes", "no"].includes(m.opens))) bad("has minds that aren't [{ person: a resident's id, line, opens: yes | no }]");
        if (!Array.isArray(s.replies)) bad("has no replies ([] for none)");
        s.replies.forEach(r => { const p = replyProblem(r); if (p || !resident(r.person)) bad(`has a reply that isn't { person: a resident's id, say, does }: ${p || "no resident " + r.person}`); });
        if (s.done !== null && typeof s.done !== "string") bad("has a done that is neither null nor how it ended");
        const r = rewardProblem(model, s, resident) || arrivesProblem(model, s, cards[card]);
        if (r) bad(r);
        if (s.done) return s;
        if (!s.next || (!s.next.said && !s.next.check)) bad("says nothing would move it on (next.said or next.check)");
        if (s.next.check && !s.next.means) bad("has a check with no means (what it means, in words)");
        if (s.next.check) {
            let r;
            try { r = new Function("w", `return (${s.next.check});`)(w); } catch (e) { bad(`has a check that fails (${e.message})`); }
            if (typeof r !== "boolean") bad(`has a check that gives ${JSON.stringify(r)}, not true or false`);
        }
        return s;
    }

    // The Author called for the next step, behind; one at a time for a quest.
    function write(card, why) {
        const started = turn();
        const l = live.get(card) || { steps: [], writing: null, error: null, errorTurn: null, turn: started };
        live.set(card, l);
        if (l.writing || (current(card) && current(card).done)) return l.writing;
        l.error = null;
        const meta = { role: "author", reason: l.steps.length ? "a quest's next step" : "a quest's first step", quest: stories[card].title };
        const { jsonBlock } = require("./claude.js");
        // A step that fails its check is asked for again once, with what was wrong (as a turn's broken answers are,
        // tools/chat.js); a second failure is shown on the menu.
        const attempt = async () => {
            const a = await ask(AUTHOR, SYSTEM, brief(card, why), meta);
            try { return { a, step: checked(jsonBlock(a.text, "live: the Author's step"), card) }; } catch (e) {
                console.log(`${new Date().toISOString()} quest "${stories[card].title}" step REFUSED, asked again: ${e.message.slice(0, 300)}`);
                const b = await ask(AUTHOR, SYSTEM, `${brief(card, why)}\n\nYour last answer for this step was refused: ${e.message}\nWrite the step again, whole, with that set right.`, { ...meta, reason: meta.reason + ", again" });
                return { a: { ...b, cost: a.cost + b.cost, seconds: a.seconds + b.seconds }, step: checked(jsonBlock(b.text, "live: the Author's step"), card) };
            }
        };
        l.writing = attempt().then(({ a, step }) => {
            bringArrivals(world, model, step, card, cards[card]);
            if (step.reward) step.rewardThing = giveReward(world, step, stories[card].title, card);
            l.steps.push({ step, why, cost: a.cost, turn: started });
            console.log(`${new Date().toISOString()} quest "${stories[card].title}" step ${l.steps.length}: ${step.done ? "DONE: " + step.done : step.now} (${a.seconds.toFixed(0)} s, $${a.cost.toFixed(3)})`);
            onChange(card, step);
        }).catch(e => { // the call's failure, or a step that fails its check: shown on the menu, never a crash
            l.error = e.message;
            l.errorTurn = started;
            console.log(`${new Date().toISOString()} quest "${stories[card].title}" STEP FAILED: ${e.message}`);
        }).finally(() => { l.writing = null; });
        return l.writing;
    }

    return {
        begin: (card, why) => { if (!live.has(card)) write(card, why); },
        // What in talk with this person would move a quest they are in on, for the actor to judge in its turn.
        watching: person => [...live.keys()].filter(card => { const s = current(card); return s && !s.done && s.next.said && !live.get(card).writing && castOf(card).has(person); })
            .map(card => ({ card, said: current(card).next.said })),
        // said: null when they spoke first, as the traveller came to them (chat.greet).
        moved: (card, person, said, reply) => write(card, `In talk with ${v.name(person)}, who judged that this did what the step said: ${said === null ? `the traveller came to them, and ${v.name(person)} said "${reply}"` : `the traveller said "${said}"; ${v.name(person)} answered "${reply}"`}`),
        check() {
            live.forEach((l, card) => {
                const s = current(card);
                if (!s || s.done || !s.next.check || l.writing) return;
                if (new Function("w", `return (${s.next.check});`)(w)) write(card, `This has happened, as the sim shows: ${s.next.means} (${s.next.check} is true now).`);
            });
        },
        now(card) {
            const l = live.get(card);
            return l ? { step: current(card), writing: !!l.writing, error: l.error, steps: l.steps.length } : null;
        },
        current,
        idle: () => Promise.all([...live.values()].map(l => l.writing).filter(Boolean)), // for a test: the Author's steps written
        // /undo: once the Author's steps in hand are written, what turns from mark on began is taken back (a step is
        // dropped even when written later, and a quest first heard of then is unheard of).
        async undo(mark) {
            await this.idle();
            live.forEach((l, card) => {
                if (l.turn >= mark) return live.delete(card);
                l.steps = l.steps.filter(x => x.turn < mark);
                if (l.errorTurn !== null && l.errorTurn >= mark) { l.error = null; l.errorTurn = null; }
            });
        }
    };
}

// What is wrong with a step's reward (SYSTEM, reward), or null: none, or a tome of a trade at a level, made into the hands
// of one of those in its minds, and only with done.
function rewardProblem(model, s, resident) {
    const r = s.reward === undefined ? null : s.reward; // an Author's step from before rewards has none
    if (r === null) return null;
    if (!s.done) return "has a reward, and isn't done (a reward comes only at the end)";
    if (typeof r !== "object" || !resident(r.person) || !r.tome || typeof r.tome !== "object") return "has a reward that isn't { person: a resident's id, tome: { job, level } }";
    if (!s.minds.some(m => m.person === r.person)) return `has a reward in ${r.person}'s hands, and no line in minds says they mean to hand it over`;
    const job = model.JobTypeHash[r.tome.job];
    if (!job || !model.Tomes.taught(job)) return `has a reward tome of "${r.tome.job}", which no tome teaches (a job's id, of a trade that makes food, gear, buildings or potions)`;
    if (![1, 2, 3].includes(r.tome.level)) return `has a reward tome of level ${JSON.stringify(r.tome.level)}, not 1, 2 or 3`;
    return null;
}
// The reward made, into the giver's hands (the verb makeTome, as the quest's author): its id.
function giveReward(world, step, quest, card) {
    let n = 1;
    while (world.find(`reward${card}x${n}`)) n++;
    const id = `reward${card}x${n}`;
    world.verbsFor({ role: "author", quest }).makeTome(step.reward.person, id, step.reward.tome.job, step.reward.tome.level);
    return id;
}

// What is wrong with a step's arrivals (SYSTEM, arrives), or null: each for a role of the card that someone from
// outside the town plays, not a foe met elsewhere, not come yet, and never with done.
function arrivesProblem(model, s, card) {
    const list = s.arrives === undefined || s.arrives === null ? [] : s.arrives; // an Author's step from before arrivals has none
    if (!Array.isArray(list)) return "has arrives that isn't a list ([] for none)";
    if (list.length && s.done) return "has someone arrive, and is done (no one comes when it is over)";
    const type = model.QuestTypes.find(card.type);
    for (const a of list) {
        const r = a && card.roles[a.role], t = a && type.roles[a.role];
        if (!r || !t) return `has someone arrive as "${a && a.role}", which isn't a role of this quest (its roles: ${Object.keys(card.roles).join(", ")})`;
        if (!r.outside || t.foe) return `has someone arrive as ${a.role}, which ${t.foe ? "is a foe, met where the quest goes" : "is played by someone in town"}`;
        if (r.person) return `has someone arrive as ${a.role}, who has come already (${r.person})`;
        if (typeof a.who !== "string" || !a.who || typeof a.line !== "string" || !a.line || !["yes", "no"].includes(a.opens)) return `has an arrival as ${a.role} without who, line and opens (yes or no)`;
        if (a.job !== null && a.job !== undefined && !(model.JobTypeHash[a.job] && !model.JobTypeHash[a.job].isChild)) return `has an arrival as ${a.role} with no job "${a.job}" (a job's id, or null)`;
        if (a.secret !== null && a.secret !== undefined && typeof a.secret !== "string") return `has an arrival as ${a.role} whose secret is neither words nor null`;
    }
    if (new Set(list.map(a => a.role)).size < list.length) return "has two arrive as one role";
    return null;
}
// Those a step brings come now (Visitors.call): each a real visitor in the role, on the step's minds.
function bringArrivals(world, model, step, card, c) {
    const type = model.QuestTypes.find(c.type);
    (step.arrives || []).forEach(a => {
        const p = model.Visitors.call(world, world.town, { card, role: a.role, is: type.roles[a.role].is, who: a.who, job: a.job || null, secret: a.secret || null }, "live");
        if (!p) throw new Error(`live: ${a.who}, the ${a.role}, couldn't come to the town (nowhere to sleep)`);
        c.roles[a.role] = { person: p.id, outside: true, came: true };
        step.minds.push({ person: p.id, line: a.line, opens: a.opens });
    });
}

module.exports = { Live, rewardProblem, giveReward, arrivesProblem, bringArrivals };
