// Live quests, a step at a time (Ken, 12 Dec 2026; Quests.md, "Quest dynamism"). The Author (Opus) writes each
// quest's current step: what is happening now, what is on the minds of those in it (context.js t12 takes them
// over the story's), what the traveller may answer them, offered as taps (replies: "Here it is", handing a thing
// over, is one), and what would move it on, said in talk or a check on the sim. What moves it on calls the Author back for the next step, or the end:
//   - in talk: the actor playing someone in the quest is told what would move it on, and says in its turn whether
//     this turn did (Ken, 12 Dec 2026: "the Actor can subjectively decide a subjective criterium has been met");
//   - by the sim: the step's check, a condition over the verbs' queries, after each act (Ken: "a force to call
//     back based on the conditional like player acquired object X").
// Before the first step, the Author designs the quest: its plan (tools/questPlan.js; Quest Writing.md, m1), which the
// steps follow, and which a step may rewrite when the player has clearly gone another way (m10). Each step also writes
// the line the player's quest log shows (m3). The steps are logged beside the plan (steps-system.md, steps.md). With blind (Quest Writing.md, "Testing a quest"), the log prints only that.
// The first step is written when the traveller first hears of the quest. All of it is behind the talk: the
// Author's next step is in place for the next turn. The quests are the sim's (world.liveQuests), saved with it.
//   const live = Live({ world, model, ask, judge, cards, stories, things, onChange, turn, plans, blind, planRoot })   turn(): the talk's turn now (chat.turnNo);
//                                       judge: async words -> tools/things.js's judgement, the item kind of a thing a step makes;
//                                       plans: a Map, card -> { plan, dir }, of plans made already (tools/questPlan.js readPlan),
//                                       the rest made when first heard of, into planRoot (plans/ by default)
//   live.begin(card, why)               the first step, written behind
//   live.watching(person)               [{ card, said }]: what in talk with them would move a quest on (chat.turn)
//   live.moved(card, person, said, reply)  the actor says this turn did: the Author writes the next step
//   live.check()                        the steps' checks, after an act
//   live.lost(ids, words)               someone or something is dead or gone for good (ids), as words say: each quest begun that
//                                       has one of them goes on from there. Several lost at once (a fire, a whole group) come one
//                                       at a time, and cost one step: the Author is called once no more has come for QUIET
//   live.now(card)                      { step, writing, error, steps } or null, for the menu
//   live.log(card)                      the quest log's lines, one a step, for the player
//   await live.idle()                   the Author's steps in hand written (/undo then takes the quests back with the sim)
//   await live.settle()                 those, and those still to be begun for what was lost (a test's, and /api/idle)
//   await live.leave()                  this game is being left (/newgame): no more is begun for it, and what is in hand written
const fs = require("fs");
const path = require("path");
const AUTHOR = "opus"; // the best model writes the story (Ken, 12 Dec 2026)
const QUIET = 5000; // milliseconds with nothing more of a quest's lost before its Author is told of it all
const { replyProblem } = require("./chat.js"); // a reply's shape: the actor's and the Author's are one
const { makePlan, principles, checkPlan, planText } = require("./questPlan.js");

const SYSTEM = `You are the author of the quests in a game set in Delkus, a world of deep caverns, in the town below. You write a quest one step at a time, as the player plays it. A quest is a situation with people who want things; your plan foresees a path or two through it, and the player may still solve it in ways no one foresaw, which you judge fairly. Quests wait for the player; urgency is flavour, not a deadline. What the story says is true stays true.

Write the quest's next step (or its first, or its end) as one \`\`\`json block:
{
  "now": "<what is happening now, in two or three sentences: for the record, and for those in it>",
  "minds": [{ "person": "<a person's id>", "line": "<what is on their mind now, in their own voice>", "opens": "yes" | "no" }],
  "replies": [{ "person": "<a person's id>", "say": "<what the traveller may say to them>", "does": null | { "verb": "give" | "pay" | "take" | "drop", ... } }],
  "next": { "said": "<what, said in talk with someone in it, moves it on>" | null, "check": "<a condition over the sim>" | null, "means": "<what the check means, in words>" | null },
  "log": "<the player's quest log, now: what to do next>",
  "replan": null | { "why": "<one line>", "plan": { <the whole plan, rewritten, in its fields> } },
  "does": [{ "verb": "<one of your actions, listed below>", "<its argument>": <value>, ... }],
  "cast": { "<a role>": "<the id of who plays it now>" },
  "done": null | "<how it ended>"
}
- minds: everyone whose mind this step changes, and only them; the others keep what they had. opens "yes": they bring it up when the traveller comes to them; "no": they keep it to themselves unless asked straight.
- replies: when this step has someone put a question or a request to the traveller, the few natural answers, offered to the player as taps while talking with them; the player can always say anything else, so leave out refusals that need no button. Short, in the traveller's voice: "I'll find it.", "I'll keep it quiet.", "Who took it?". Every reply has does: null when saying it does nothing in the world. A reply that does something in the world as it is said names it in does, as the traveller: { "verb": "give", "thing": "<id>" } hands the person a thing (to is the person, unless named); { "verb": "pay", "amount": <salt> }; { "verb": "take", "thing": "<id>" } picks up a thing no one carries; { "verb": "drop", "thing": "<id>" }. The game greys it while it couldn't be done (the traveller doesn't carry the thing). When someone wants a thing from the traveller, they ask for it ("Do you have it for me?"), and the replies are "Here it is." (giving it) and "Not yet." Their line should say what they ask. [] when no one asks anything. These are standing replies, offered whenever the traveller talks with that person during this step; the person playing them offers their own in a turn too.
- next: at least one of said and check, unless done. said is judged in each turn of talk with someone in the quest, by the one playing them, so write it as what would be said ("the traveller tells Sambor who has the bit"). check is a JS expression over w, the world's queries, true when the step is past: w.has("sambor", "t1a"), with means saying it in words ("Sambor has his bit back"). The traveller's id is "player": w.isAt("player", "area8a").
- The traveller is the player's, never yours: now tells what others did and what came of what the traveller did, never a deed of the traveller's that isn't in what you are given (they hauled stone, they searched all night). A step that wants the traveller to do something is next: a check, when the world has a query for it (has, isAt, ...), or else said: the traveller offers it in talk ("the traveller offers Ilka a hand with the wall"), and the one playing that person judges it. Arriving somewhere is only arriving: what is to be done there is the step after.
- Now (at the end of what you are given) is what just happened. The next step follows from it: if it settles the quest, end it.
- does: what this step does in the world, in order: each one of your actions (listed at the end), its arguments by name as the action takes them. [] for nothing. The world checks each, and refuses with the reason: a step with an act refused is asked for again. What an act makes, the acts after it, minds, replies and cast may name. Bring in someone the quest needs that the world hasn't (makePerson: a fence at his camp, a pursuer where the traveller lodges); in the settlement the traveller set out from they lodge at the tavern or the field, and with hold set to this quest's card they stay while it lasts. Make a thing the quest needs (make: a contract, a letter, a key), into someone's hands, or lying in an Area, at a place there (at: a place's id), beside something there (by: a spot's or a thing's id, or words: "beside the smelter"), on something (on: floor, wallIndoors, wallOutdoors, ceiling, roof). A spot the quest needs that the world hasn't (a ledge over the ford, the plaza), makeSpot makes. Nothing done here happens offstage to the traveller's eyes (m14): those are the world's preparations.
- cast: who plays which part from now on: a role of the card, or one your plan names ("the fence"), for each person this step brings in or gives a new part; {} for no change. Those cast are in the quest: talk with them can move it on.
- Follow your plan (below the story): each step is the next of its path, fitted to what the player has done. Leads are obvious (m3): whoever moves the quest on tells the player, outright, who or where to go to next.
- log: the line the player's quest log shows from now on, short and plain, naming the person or the place by name, never an id: "Ask Ilka what she saw at the weir." When done, how it ended.
- replan: null, unless the player has clearly gone another way than your plan foresaw, after your reasonable efforts to steer them back through the world (the giver asks again, a new lead, things get worse). Then why, in one line, and the plan rewritten from here: consistent with all that has been said, seen, given or killed; still with a crux, and with stakes; what a point of no return settled stays settled. Time alone is never a reason: the quest waits for the player.
- done: the quest is over, however it went; then next is null, and minds says how those in it feel now (thanks, grudges).
- A reward, in the step that ends it, when it went well enough to be thanked for (Quest Writing.md: a reward comes from what the player did): whatever fits the giver and the story, done by your actions. Salt paid (pay, from the giver); a thing of the giver's, or one made into their hands to hand over (make, then give); a Legacy gained (gainLegacy); or a tome (makeTome): a book of one trade at a level, such as "Fisher II", which, given to a worker of its trade, stands on a glowing plinth where they work, and every worker of that trade in their settlement is that many skill steps better while it stands there. Level 1 for a small quest; 3 seldom. Only trades that make food, gear, buildings or potions have tomes (no ruler's, guard's, healer's, entertainer's, teacher's or seller's); one the giver could plausibly own. A reward may also lie where the quest went, found there. Whoever hands it over is in minds, and their line says so.
- An id in words people may say or see (now, a mind's line, a reply's say) is always in square brackets, [t1a], never bare: the game will hide such text. In does and check, ids are plain.
Keep each step to the next thing the player could do, not the whole road; and add no step the story doesn't need (m12): if what the player just did also settles the next thing, move past it. Say the culture's words plainly, unless your plan leans on them (m13); the log, always plain. Write nothing as done that the player should have seen (m14).`;

// The steps' system prompt: SYSTEM, then the principles the plan was made to, the aims, as they are now, and the Author's
// actions: every verb an author may call (verbs.js), so a new one is the Author's at once.
// A step's fields, all of them always (SYSTEM).
const FIELDS = ["now", "minds", "replies", "next", "log", "replan", "does", "cast", "done"];
const actionsText = model => Object.values(model.Verbs.hash).filter(x => x.kind === "action" && x.callers.includes("author")).map(x =>
    `  ${x.id}(${x.args.map(a => a.id + (a.optional ? "?" : "") + ": " + model.Verbs.typeHash[a.type].ts).join(", ")}): ${x.summary}`).join("\n");
const system = (model, world) => `${SYSTEM}\n\nThe principles your plan was designed to, which hold for every step:\n\n${principles()}\n\nAnd the aims:\n\n${model.Rubric.aimsText(world.playerRecord)}\n\nYour actions (does), as the world takes them:\n${actionsText(model)}`;

function Live({ world, model, ask, judge, cards, stories, things, deeds, onChange, turn, plans = new Map(), blind = false, planRoot }) {
    if (typeof judge !== "function") throw new Error("Live: judge, the item kinds' judge (tools/things.js), for the things a step makes");
    const { Verbs, VerbHandle, QuestTypes } = model;
    const v = world.verbs;
    const w = new VerbHandle(world, { role: "author" }, true); // a step's check may ask, not act
    const queries = Object.values(Verbs.hash).filter(x => x.kind === "query").map(x => `  w.${x.id}(${x.args.map(a => a.id + (a.optional ? "?" : "")).join(", ")}): ${x.summary}`).join("\n");
    // The quests begun, the sim's (world.liveQuests, world.js; saved with it, s3): card -> { steps: [{ step, why, cost,
    // turn }], cast, made, plan, planDir, error: string | null, errorTurn, turn, lost: [words] }. lost: what of the quest's own
    // is dead or gone, which its Author hasn't been told yet (none in a save from before 28 Dec 2026). turn: the talk's turn a step (or a
    // quest's start, or a failure) was begun in. context.js t12 reads the current step's minds over the story's.
    const quests = world.liveQuests;
    const live = {
        get: card => quests[card],
        has: card => card in quests,
        cards: () => Object.keys(quests).map(Number),
    };
    const writing = new Map(); // card -> the Author's step being written: a promise, this process's only
    let quiet = null, left = false; // quiet: the timer till the Author is told what was lost; left: this game is being left
    // A plan given (tools/play.js, --plan) for a quest a resumed game began already: its plan is the game's.
    plans.forEach((p, card) => { if (live.has(card) && live.get(card).plan) throw new Error(`live: card ${card} has its plan in the game already (${live.get(card).planDir}); a plan given (${p.dir}) is for a new game`); });

    // A failure's message, blind: without the step it quotes (checked's bad), which a tester mustn't read.
    const unseen = m => blind ? m.replace(/: \{[\s\S]*$/, " (the step is in the journal)") : m;
    const current = card => { const l = live.get(card); return l && l.steps.length ? l.steps[l.steps.length - 1].step : null; };
    const planOf = card => live.has(card) && live.get(card).plan ? { plan: live.get(card).plan, dir: live.get(card).planDir } : plans.get(card) || null;
    // Whom a card fights, as the world promised them (Sim.addStoryAreas).
    const foesOf = card => Object.values(world.register).filter(r => r.why.card === card && r.what.difficulty);
    // How a foe died, whoever did it: "killed by the traveller", "died (fall)"; null for a group killed before that was kept (28 Dec 2026).
    const howDied = r => (r.type === "group" ? r.death : r.real.death) || null;
    const foeLine = r => {
        const fate = v.fate(r.id), met = r.type === "group" ? r.speaker && `${v.name(r.speaker)} (${r.speaker}) speaks for them` : r.real && `met: ${v.name(r.id)}`;
        return `- ${r.id}: ${r.what.name} (the ${r.what.role}), ${r.type === "group" ? `${r.what.many ? "a group" : "one"}, ${r.what.culture ? "with minds" : "no mind"}` : "a person"}, how hard a fight: ${r.what.difficulty}; ${r.real ? `in ${world.areaOf(r.real)}` : `in ${r.where.area}`}. ${r.what.who} ${r.what.wants}${met ? ` ${met}.` : ""}${r.left ? ` ${r.left} of them are left alive.` : ""}${fate === "killed" ? ` Dead${howDied(r) ? `: ${howDied(r)}` : ""}.` : fate ? ` The traveller has ${fate} them.` : ""}`;
    };
    const castOf = card => {
        const ids = new Set(Object.values(cards[card].roles).map(x => x.person).filter(Boolean));
        stories[card].minds.forEach(m => ids.add(m.person));
        Object.values((live.get(card) || { cast: {} }).cast).forEach(id => ids.add(id));
        foesOf(card).forEach(r => ids.add(r.type === "group" ? r.speaker : r.id)); // whom it fights, once there is someone to talk with
        const s = current(card);
        if (s) s.minds.forEach(m => ids.add(m.person));
        return ids;
    };
    // Anyone with a mind, in any Area (a resident, a visitor, one a quest made beyond town), but the traveller.
    const person = id => { const p = typeof id === "string" && world.personAnywhere(id); return p && p !== world.player && p.mind ? p : null; };
    const where = t => t.gone ? `gone for good: ${t.gone.why}, day ${t.gone.day}` : t.holder ? (t.holder === world.player ? "carried by the traveller" : `carried by ${v.name(t.holder.id)} (${t.holder.id})`) : `lying in ${t.area}${t.at ? `, at ${t.at.id}` : ", in the open"}${t.by ? `, by ${t.by}` : ""}`;

    // A thing promised and not made real yet (the register, Staging.md): its name, and where it waits for the traveller.
    // Someone in it: by name and job once met; by what they are while only promised (Staging.md, s7), and where.
    const someone = id => {
        const r = world.register[id];
        if (r && r.type === "person" && !r.real) return `${r.what.who} (${id}), promised in ${world.area(r.where.area).name}, not met yet`;
        return `${v.name(id)} (${id}), ${v.job(id)}${dead(id)}`;
    };
    // ", dead" and how, for one dead: as the sim has it (one dead before the game began: how isn't kept).
    const dead = id => v.isAlive(id) ? "" : `, dead${world.personAnywhere(id, true).death ? ` (${world.personAnywhere(id, true).death})` : ""}`;
    const staged = id => {
        const r = model.Staging.record(world, id);
        if (r.real) throw new Error(`live: ${id} is real, yet no thing in the sim has its id`);
        const w = r.where;
        return { id, name: r.what.name, promised: `${w.holder ? `with ${someone(w.holder)}` : `in ${world.area(w.area).name} (${w.area})`}, made real when the traveller comes there` };
    };
    // The quest's things: its card's, and those its steps made. thing: the sim's of that id, there or gone for good.
    const thingsOf = card => things.filter(t => t.card === card).map(t => t.id).concat(live.has(card) ? live.get(card).made : []);
    const thing = id => world.itemList.find(x => x.id === id) || world.goneList.find(x => x.id === id);
    function brief(card, why) {
        const c = cards[card], st = stories[card], type = QuestTypes.find(c.type);
        const roles = Object.entries(c.roles).map(([r, x]) => `- ${r}${type.roles[r].giver ? " (the giver)" : ""}: ${x.person ? `${v.name(x.person)} (${x.person}), ${v.job(x.person)}${dead(x.person)}` : type.roles[r].foe ? "whom it fights (its foes, below)" : "someone from outside the town, not yet in the world (makePerson, then cast)"}`);
        const l = live.get(card) || { cast: {}, made: [] };
        Object.entries(l.cast).forEach(([r, id]) => roles.push(`- ${r}: ${someone(id)}, cast by a step`));
        const mine = thingsOf(card).map(id => thing(id) || staged(id)).map(t => `- ${t.id}: ${t.name || t.id}, ${t.promised || where(t)}`);
        const carried = world.itemList.list.filter(t => t.holder === world.player).map(t => `${t.name || t.id} [${t.id}]`);
        const done = (live.get(card) || { steps: [] }).steps.map((s, i) => `${i + 1}. ${s.step.now}\n   (moved on because: ${s.why})`);
        return [
            `# ${st.title} (${type.name}), card ${card}`,
            `What people see: ${st.surface}`, `The truth: ${st.truth}`, st.refusal ? `If refused: ${st.refusal}` : "", `The parts, as first written: ${st.parts}`,
            `Who is in it:\n${roles.join("\n")}`,
            planOf(card) ? `Your plan for it (the player never sees it):\n\n${planText(model, planOf(card).plan)}` : "",
            `Who had what on their mind at the start:\n${st.minds.map(m => `- ${m.person}: ${m.line} (opens: ${m.opens})`).join("\n")}`,
            mine.length ? `Its things:\n${mine.join("\n")}` : "",
            c.away.length ? `Its places beyond the home settlement:\n${c.away.map(a => `- ${a.area}: ${(st.areas.find(x => x.area === a.area) || { name: a.name || a.area }).name}`).join("\n")}` : "",
            c.away.length ? `Who lives there:\n${c.away.map(a => st.settlements.find(x => x.area === a.area)).filter(x => x && x.kind !== "none").map(x => `- ${x.area}: a ${x.kind} of ${x.population} ${x.culture}, ${x.fortune}`).join("\n") || "- no one"}` : "",
            c.foes.length ? `Its foes, in the world already (never made again; each "you" is them). One with a mind may be talked with, won round, or subdued and talked with after; w.fate(id) says how each stands:\n${foesOf(card).map(foeLine).join("\n")}` : "",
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
        const extra = Object.keys(s).filter(k => !FIELDS.includes(k));
        if (extra.length) bad(`has fields a step hasn't: ${extra.join(", ")} (a step is ${FIELDS.join(", ")})`);
        if (!Array.isArray(s.does) || !s.does.every(d => d && typeof d === "object" && typeof d.verb === "string")) bad("has does that isn't [{ verb, ...its arguments }] ([] for none)");
        const made = new Set(s.does.filter(d => d.verb === "makePerson").map(d => d.person));
        const someone = id => person(id) || made.has(id) || (world.register[id] && world.register[id].type === "person"); // promised, not met yet: what is on their mind when they are
        if (!Array.isArray(s.minds) || !s.minds.every(m => someone(m.person) && typeof m.line === "string" && ["yes", "no"].includes(m.opens))) bad("has minds that aren't [{ person: a person's id, line, opens: yes | no }]");
        if (!Array.isArray(s.replies)) bad("has no replies ([] for none)");
        s.replies.forEach(r => { const p = replyProblem(r); if (p || !someone(r.person)) bad(`has a reply that isn't { person: a person's id, say, does }: ${p || "no one is " + r.person}`); });
        if (!s.cast || typeof s.cast !== "object" || Array.isArray(s.cast) || !Object.values(s.cast).every(someone)) bad("has a cast that isn't { role: a person's id } ({} for none)");
        if (s.done !== null && typeof s.done !== "string") bad("has a done that is neither null nor how it ended");
        if (typeof s.log !== "string" || !s.log.trim()) bad("has no log (the player's quest log, now)");
        if (s.replan !== null && (!s.replan || typeof s.replan.why !== "string" || !s.replan.plan)) bad("has a replan that is neither null nor { why, plan }");
        if (s.replan) { const e = checkPlan(model, world, card, s.replan.plan); if (e.length) bad(`has a replan whose plan fails its check: ${e.join("; ")}`); }
        if (s.done) return s;
        if (!s.next || (!s.next.said && !s.next.check)) bad("says nothing would move it on (next.said or next.check)");
        if (s.next.check && !s.next.means) bad("has a check with no means (what it means, in words)");
        return s;
    }
    // Its check, tried once its acts are done (it may ask after what they made).
    function checkedNext(s, card) {
        const bad = m => { throw new Error(`live: the Author's step for "${stories[card].title}" ${m}: ${JSON.stringify(s).slice(0, 400)}`); };
        if (!s.done && s.next.check) {
            let r;
            try { r = new Function("w", `return (${s.next.check});`)(w); } catch (e) { bad(`has a check that fails (${e.message})`); }
            if (typeof r !== "boolean") bad(`has a check that gives ${JSON.stringify(r)}, not true or false`);
        }
        return s;
    }

    // A step's acts, done in the world in order, as the quest's Author (verbs.js): a refusal throws, naming what was
    // done before it (which stays done), so the step is asked for again knowing it. What make and makeTome made is the
    // quest's from then on (live.made, its things in the brief).
    // Then its check is tried (checkedNext); failing, it names the acts done too.
    // Each thing a step makes gets its item kind first, as the game builds it (Ken, 21 Dec 2026, vc6); one that couldn't
    // exist in the world refuses the step, which is asked for again knowing why.
    async function kinded(step) {
        for (const d of step.does.filter(x => x.verb === "make" && !x.kind)) {
            const j = await judge(d.name || d.thing);
            if (!j.ok) throw new Error(`live: the step makes "${d.name || d.thing}", which couldn't exist in this world: ${j.why}`);
            d.kind = j.kind.id;
        }
        return step;
    }
    function act(step, card) {
        const l = live.get(card), done = [];
        const staying = () => done.length ? ` Done already, and staying done (don't do them again): ${done.join("; ")}.` : "";
        step.does.forEach(({ verb, ...args }, i) => {
            const r = model.Verbs.call(world, verb, args, { role: "author", card });
            if (!r.ok) throw new Error(`live: the step's act ${i + 1}, ${verb}, was refused: ${r.refused}.${staying()}`);
            done.push(`${verb} ${JSON.stringify(args)}`);
            if (["make", "makeTome"].includes(verb)) l.made.push(args.thing);
        });
        try { return checkedNext(step, card); } catch (e) { throw new Error(e.message + staying(), { cause: e }); }
    }

    // A step's new plan: the quest's plan from now on, and kept beside the first in its folder (a log, as the first is).
    function replanned(card, step, n) {
        const p = live.get(card);
        p.plan = step.replan.plan;
        fs.writeFileSync(path.join(p.planDir, `replan-step${n}.md`), `# The plan for card ${card}, rewritten at step ${n}\n\nWhy: ${step.replan.why}\n\n${planText(model, p.plan)}\n\n## As JSON\n\n\`\`\`json\n${JSON.stringify(p.plan, null, 1)}\n\`\`\`\n`);
    }

    // The Author called for the next step, behind; one at a time for a quest.
    function write(card, why) {
        const started = turn();
        if (!live.has(card)) quests[card] = { steps: [], cast: {}, made: [], plan: null, planDir: null, error: null, errorTurn: null, turn: started, lost: [] };
        const l = live.get(card);
        if (writing.has(card) || (current(card) && current(card).done)) return writing.get(card);
        l.error = null;
        const meta = { role: "author", reason: l.steps.length ? "a quest's next step" : "a quest's first step", quest: stories[card].title };
        const { jsonBlock } = require("./claude.js");
        // A step that fails its check is asked for again once, with what was wrong (as a turn's broken answers are,
        // tools/chat.js); a second failure is shown on the menu.
        const attempt = async () => {
            // The plan first, when there is none yet (o1: when the player first hears of it).
            if (!l.plan) { const p = plans.get(card) || await makePlan(model, world, card, ask, { root: planRoot }); l.plan = p.plan; l.planDir = p.dir; }
            const SYSTEM = system(model, world), dir = l.planDir;
            if (!fs.existsSync(path.join(dir, "steps-system.md"))) fs.writeFileSync(path.join(dir, "steps-system.md"), `# The steps' system prompt, card ${card}\n\nExactly what the Author was sent as the system prompt for each step (steps.md has each step's message and answer).\n\n${SYSTEM}\n`);
            const a = await ask(AUTHOR, SYSTEM, brief(card, why), meta);
            fs.appendFileSync(path.join(dir, "steps.md"), `\n## Step ${l.steps.length + 1}, ${new Date().toISOString()}\n\n### What the Author was sent\n\n${brief(card, why)}\n\n### Its answer\n\n${a.text}\n`);
            try { const step = await kinded(checked(jsonBlock(a.text, "live: the Author's step"), card)); act(step, card); return { a, step }; } catch (e) {
                console.log(`${new Date().toISOString()} quest ${blind ? "card " + card : `"${stories[card].title}"`} step REFUSED, asked again: ${unseen(e.message).slice(0, 300)}`);
                const b = await ask(AUTHOR, SYSTEM, `${brief(card, why)}\n\nYour last answer for this step was refused: ${e.message}\nWrite the step again, whole, with that set right.`, { ...meta, reason: meta.reason + ", again" });
                fs.appendFileSync(path.join(dir, "steps.md"), `\n### Refused (${e.message.split(": {")[0]}), asked again; its answer\n\n${b.text}\n`);
                const step = await kinded(checked(jsonBlock(b.text, "live: the Author's step"), card));
                act(step, card);
                return { a: { ...b, cost: a.cost + b.cost, seconds: a.seconds + b.seconds }, step };
            }
        };
        writing.set(card, attempt().then(({ a, step }) => {
            Object.assign(l.cast, step.cast);
            l.steps.push({ step, why, cost: a.cost, turn: started });
            if (step.replan) replanned(card, step, l.steps.length);
            console.log(blind ? `${new Date().toISOString()} quest card ${card} step ${l.steps.length}, the log: ${step.log} (${a.seconds.toFixed(0)} s, $${a.cost.toFixed(3)})`
                : `${new Date().toISOString()} quest "${stories[card].title}" step ${l.steps.length}: ${step.done ? "DONE: " + step.done : step.now}${step.replan ? " (REPLANNED: " + step.replan.why + ")" : ""} (${a.seconds.toFixed(0)} s, $${a.cost.toFixed(3)})`);
            onChange(card, step);
        }).catch(e => { // the call's failure, or a step that fails its check: shown on the menu, never a crash
            l.error = e.message;
            l.errorTurn = started;
            console.log(`${new Date().toISOString()} quest ${blind ? "card " + card : `"${stories[card].title}"`} STEP FAILED: ${unseen(e.message)}`);
        }).finally(() => { writing.delete(card); if (lostOf(card).length) wait(); })); // lost as it was written: told next
        return writing.get(card);
    }

    // What of a quest's own is dead or gone, not told its Author yet.
    const lostOf = card => live.has(card) && live.get(card).lost || [];
    const isOver = card => !!current(card) && !!current(card).done;
    // The step's check, in a condition's words, holds now. One that can't be asked any more (of a thing gone for good) doesn't,
    // and why is what the Author is told.
    function holds(card) {
        const s = current(card);
        if (!s || s.done || !s.next.check) return { now: false, why: null };
        try { return { now: !!new Function("w", `return (${s.next.check});`)(w), why: null }; } catch (e) {
            if (!(e instanceof model.VerbRefused)) throw e;
            return { now: false, why: `What the step waits for (${s.next.check}) can't be asked any more: ${e.reason}` };
        }
    }
    const seen = card => `This has happened, as the sim shows: ${current(card).next.means} (${current(card).next.check} is true now).`;
    function wait() {
        if (left) return;
        clearTimeout(quiet);
        quiet = setTimeout(tell, QUIET);
        quiet.unref(); // a process that ends doesn't wait for it: what was lost is saved with the sim, and told when the game goes on
    }
    // The Author of each quest that lost something is told of it all, in one step; one still writing is told when it is done.
    function tell() {
        clearTimeout(quiet);
        live.cards().filter(card => lostOf(card).length && !writing.has(card)).forEach(card => {
            const l = live.get(card), { now, why } = holds(card), lost = l.lost.splice(0);
            if (!isOver(card)) write(card, `The world has changed, and what is lost stays lost: ${lost.join("; ")}.${now ? ` ${seen(card)}` : ""}${why ? ` ${why}.` : ""}`);
        });
    }
    if (live.cards().some(card => lostOf(card).length)) wait(); // a game taken up again, saved before its Author was told

    return {
        begin: (card, why) => { if (!live.has(card)) write(card, why); },
        // What in talk with this person would move a quest they are in on, for the actor to judge in its turn.
        watching: person => live.cards().filter(card => { const s = current(card); return s && !s.done && s.next.said && !writing.has(card) && castOf(card).has(person); })
            .map(card => ({ card, said: current(card).next.said })),
        // said: null when they spoke first, as the traveller came to them (chat.greet).
        moved: (card, person, said, reply) => write(card, `In talk with ${v.name(person)}, who judged that this did what the step said: ${said === null ? `the traveller came to them, and ${v.name(person)} said "${reply}"` : `the traveller said "${said}"; ${v.name(person)} answered "${reply}"`}`),
        // One that lost something is told with that (tell), so the two are one step.
        check() {
            live.cards().filter(card => !writing.has(card) && !lostOf(card).length).forEach(card => {
                const { now, why } = holds(card);
                if (now || why) write(card, now ? seen(card) : `${why}.`);
            });
        },
        lost(ids, words) {
            const its = live.cards().filter(card => !isOver(card) && ids.some(id => castOf(card).has(id) || thingsOf(card).includes(id) || foesOf(card).some(r => r.id === id)));
            its.forEach(card => { const l = live.get(card); (l.lost = l.lost || []).push(words); });
            if (its.length) wait();
        },
        now(card) {
            const l = live.get(card);
            return l ? { step: current(card), writing: writing.has(card) || lostOf(card).length > 0, error: l.error, steps: l.steps.length } : null;
        },
        current,
        log: card => (live.get(card) || { steps: [] }).steps.map(s => s.step.log),
        idle: () => Promise.all([...writing.values()]), // for /undo: the Author's steps written
        async settle() { while (writing.size || live.cards().some(card => lostOf(card).length)) { tell(); await Promise.all([...writing.values()]); } },
        leave() { left = true; clearTimeout(quiet); return Promise.all([...writing.values()]); },
        // /undo takes back the quests with the rest of the sim (tools/play.js: Save.snapshot), once the Author's steps in
        // hand are written: a step written since the mark goes, with what its acts did in the world, even one begun before.
    };
}

module.exports = { Live, FIELDS };
