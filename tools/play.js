// The traveller's state in the talk simulator (talk.html's menu; Ken, 12 Dec 2026: fights, travel and finding
// are "state vars in our talk simulator"): where they are, the time, what they carry, their Legacies, what
// they have done. The town's quest cards and their stories (canonData.js quests, the sim's world.cards) say what
// is where: the Areas quests go to, what lies there to find, who carries what, and whom to fight. Kept in memory
// only: a restart starts the traveller over (Ken, 12 Dec 2026: persisting isn't important yet).
// Every thing is a sim item (Ken, 12 Dec 2026: "things a quest put in the world need to have some existence in
// the SIM"): carried by someone, lying in town, or lying in an Area beyond town (Item.area, until vox's Areas are
// in the sim). Every act is a verb of the sim's (verbs.js); what the traveller carries is theirs. This is the talk
// simulator's stand-in for the game: in the game, vox plays the traveller's world, and the sim (world.js, verbs.js)
// is what both read and change.
//   const play = Play(chat, { blind, plans, planRoot })   chat: tools/chat.js's Chat. blind (Quest Writing.md, "Testing a quest"):
//                                              the menu and the log show only what a player would see (the quest log, never
//                                              the Author's plan, steps or the quests' roles); plans: folders of plans made
//                                              already (tools/questPlan.js), each its card's plan; planRoot: where plans
//                                              made in play go (plans/ by default)
//   play.view()                                what the menu shows
//   play.act({ act, ... })                     travel { to }, wait { hours }, take { thing }, drop { thing },
//                                              acquire { thing, how }, fight { target, outcome }, approach { who } (a group), raise { who },
//                                              legacy { add }, legacyLevel { legacy, level } (a test's), done { card }
//                                              (a test's); returns a promise of view() (travel may build a settlement first).
//                                              game: true on travel, take, drop and fight: the game (vox) reports it (tools/simDoor.js)
//   play.enact(person, acts)                   what a turn of talk did (tools/chat.js "acts"), done by the sim in order
//   play.commands(person), play.command(line, person)  slash commands: the hint list, and one done (in talk with person)
//   play.mark(), await play.undo(mark)         /undo: everything as it was before a turn of talk
//   play.note({ kind, text, person, talk, ... })  the journal of /note, /undo and the thumbs up: notes.jsonl, and the sim's save beside it
//   play.logTalk(person, kind, entry)          the log of every talk: talks.jsonl, beside the journal
// Trade (Ken, 12 Dec 2026: "goods are typed in by the player during the buy sell process. KISS"; 13 Dec: the price is
// whatever is agreed in talk): the player types what to buy, or picks what to sell from what they carry, and says
// it; the person decides as who they are, names a price, and what is agreed is the turn's acts (pay, craft, give).
// Nothing is listed beforehand.
//   play.offered(person, replies)              replies (tools/chat.js REPLY_VERBS), each with refused: what the sim would
//                                              refuse it for now (shown grey), or null
//   play.does(person, does)                    a reply's act, done in the sim as the traveller, before the turn that
//                                              says it; returns its note for the person (chat.turn)
//   play.watching(person), play.moved(...)     live quests (tools/live.js): what in talk with them moves one on
//   play.standing(person)                      the Author's standing replies to them, which the person mustn't offer again
//   play.learn(text, speaker)                  the places of the world, the quests' topics, and where things are, that
//                                              a reply the traveller saw names, learned (the topics: talk.html's Topics)
// Find shows only what the traveller knows of (Ken, 13 Dec 2026, d1): a thing, with who carries it, once someone has
// told them where it is (it is named, and so is who has it, or the speaker has it, or it lies loose), once they
// have carried it, or while they see it lying in the Area they are in beyond town.
// Places the traveller knows are learned (Ken, 12 Dec 2026, d2: "learned"): from what people say, or by going
// there. The places quests go are listed too, starred, for testing, until quests point the way themselves.
// Words as vox has them (vox design.md, "Words", "Areas"): an Area is a whole place, a town or a dungeon or any
// other, with its kind (areaKind), style and condition. A largo is an Area of kind 'largo': one with many
// attachment points, many Areas opening off it (Ken, 22 Dec 2026). Each place of the world says which it is, and the
// largo it opens off (canonWorld.js; Canon.largoOf). The town opens off its place.
// Settlements in Areas (Quests.md, the Areas plan, step 4; Ken, 13 Dec 2026: the entities "actually exist so that when
// the player walks into an area they can see the entities walking around"): a new Area its story says people hold
// (canonData.js, stories' settlements) is built when the traveller first goes there: its culture's kit written if
// missing (tools/kit.js needKit), then the settlement built by the sim (Sim.settle), every person in it at once,
// each at their work. The Area the traveller is in is the world's current Area, and the one they left the last: both
// tick. Its people are listed to talk to (talking with them is step 5) and to fight.
// Whom the cards fight (Staging.md, s8; Ken, 20 Dec 2026) are in any Area, whoever else is there: a person, met as
// anyone is, or a group (world.register), with how hard a fight it is. One with a mind may be talked with before a fight
// (the group's by one who steps forward: approach), and their attitude at -5 starts one; anyone subdued may be tried.
const { Live } = require("./live.js");
const { readPlan } = require("./questPlan.js");
const { needKit } = require("./kit.js");
const { Things } = require("./things.js");
const claude = require("./claude.js");

// Every act here is a verb of the sim's (verbs.js; Ken, 13 Dec 2026: "nothing on the menu seems like it is not a
// verb"), done as the traveller (an actor); what only a test may do (setting a Legacy's level, marking a quest done)
// by the test caller, and raising the dead by the sim. This file keeps only what the menu shows, and the deeds told.
const legacyName = id => id.replace(/([A-Z])/g, " $1").toLowerCase(); // the canon names a Legacy by its id: airMage, "air mage"
const OUTCOMES = ["kill", "subdue", "flee", "lose"]; // a fight's outcome is the player's to choose, for now (Ken, d1)

function Play(chat, { blind = false, plans = [], planRoot } = {}) {
    const M = chat.model; // the sim's own model, never a copy (Canon's kits, the verbs' checks)
    const { Canon, QuestTypes } = M;
    // Ways to get a thing someone carries (QuestTypes.routes; Ken, 12 Dec 2026: "item carried by x. how to
    // acquire?"): those done, as acts here; those said, in talk.
    const ACQUIRE = Object.fromEntries(Object.entries(QuestTypes.routes).filter(([, r]) => r.item && ["deed", "both", "legacy"].includes(r.by)));
    const TALKED = Object.entries(QuestTypes.routes).filter(([, r]) => r.item && ["talk", "both"].includes(r.by)).map(([id]) => id);
    const world = chat.world, v = world.verbs;
    const pv = world.verbsFor({ role: "actor", person: world.player.id }); // the traveller's acts
    const test = world.verbsFor({ role: "test" }); // what only a test may do
    const gv = world.verbsFor({ role: "game" }); // what the game (vox) reports it did (tools/simDoor.js)
    // Who does an act: the traveller, from the menu; or the game, reporting what the traveller did (game: true; Ken, 26 Dec
    // 2026, jd3): the same bookkeeping, but a fact, which reach and plot armour don't refuse ("vox needs.md", the contract).
    const by = game => game ? { travel: to => gv.travel(world.player.id, to), take: id => gv.take(world.player.id, id), drop: id => gv.drop(world.player.id, id), fight: (t, o) => gv.fight(world.player.id, t, o) } : pv;
    const index = Canon.refIndex(Canon.World);
    // Things made or bought, judged first: could it exist in Delkus, and which item kind is it (tools/things.js; Ken,
    // 14 Dec 2026: every new thing, the traveller's or a person's). The sim knows the kinds judged (world.itemKinds).
    const judge = Things({ ask: chat.ask, world: M.Context.chatWorldText(), file: chat.kindsFile });
    Object.assign(world.itemKinds, judge.kinds());
    // An argument a command fills itself: a new thing's id when the verb names it, and its item kind (judged).
    const made = (x, a) => (a.type === "newThing" && x.args.some(b => b.id === "name")) || a.type === "itemKind";
    async function judged(words) {
        const j = await judge.judge(words);
        if (j.cost) console.log(`${new Date().toISOString()} judged "${words}": ${j.ok ? (j.fresh ? "a new item kind, " : "the item kind ") + j.kind.id : "couldn't exist: " + j.why}; $${j.cost.toFixed(4)} at API prices`);
        if (j.ok) world.itemKinds[j.kind.id] = j.kind;
        return j;
    }
    // A new thing's id, from its name: its last word, and a number when that is taken (lantern, lantern2…).
    const idFor = name => { const stem = (name.toLowerCase().match(/[a-z]+/g) || ["thing"]).pop(); let id = stem, n = 1; while (world.find(id)) id = `${stem}${++n}`; return id; };
    const fake = chat.ask !== claude.ask; // the test's stand-in models (tools/fakeModels.js): no kit is written for real
    // What the traveller knows and did, on their record in the sim (rubric.js, Rubric.freshRecord; Ken, 18 Dec 2026, s4):
    // learned (Areas heard of), known (things told of or carried), topics (quests heard of), deeds, killed ({ id, at })
    // and visited (rubric's: place or Area id -> the first day there).
    const rec = world.playerRecord;
    const here = () => world.currentArea;
    const item = id => { const t = world.itemList.find(x => x.id === id); if (!t) throw new Error(`play: no thing "${id}" in the sim`); return t; };
    const nameOf = t => t.name || t.id;
    // The traveller stands before someone or something in town, to hand over or pick up (as in talk).
    const before = e => M.Where.standBy(world, world.player, e);

    const cards = world.cards, stories = Canon.Data.quests.stories;
    if (!cards) throw new Error("play: the town has no quest cards (canonData.js quests): node tools/canon.js writes them");
    const typeOf = c => QuestTypes.find(c.type);
    const personIn = (c, role) => c.roles[role] && c.roles[role].person;

    // Every Area (world.areaHash, Sim.addStoryAreas): the town, the largos (the world's places), and the cards' new Areas.
    const home = world.largoOf(world.homeArea);
    // A quest's topic as people say it, in any case and with or without its article.
    const topicSayings = stories.map((st, i) => ({ card: i, re: new RegExp("\\b" + st.topic.replace(/^(the|a|an) /i, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i") }));
    // A place's name as people say it: "the Ebbing Mere" is said "Ebbing Mere" too.
    // Every Area but the town: the world's places, and the cards' new Areas (a blind playtest reaches a quest's Areas only
    // by hearing them named: the 18 Dec 2026 playtest was told of the Burying Shoal and could not go).
    const sayings = Object.values(world.areaHash).filter(a => a.id !== world.homeArea).map(p => ({ id: p.id, re: new RegExp("\\b" + p.name.replace(/^the /i, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b") }));
    const areaOf = id => world.area(id);
    // A thing a card puts in the world: { id, is, at (an Area id), holder (a resident's id), holderRole (a role no
    // one in town plays: someone promised at the card's first Area, holding it: Staging.md, s7), card }. Each is staged
    // below, and is wherever the sim has it from then on.
    // A fixture (an item kind no one carries: Where.fixture) is never held; one in town stands at its giver's workplace,
    // or their home if they have no work (Ken, 21 Dec 2026, at3).
    const standsAt = (c, i) => {
        const role = Object.keys(typeOf(c).roles).find(r => typeOf(c).roles[r].giver);
        const giver = role && personIn(c, role) ? world.personAnywhere(personIn(c, role)) : null;
        if (!giver) throw new Error(`play: card ${i + 1} (${c.type}) has a fixture in town and no giver in town for it to stand with`);
        return (giver.venue || giver.household).id;
    };
    const things = cards.flatMap((c, i) => c.things.map((t, j) => {
        const fixture = M.Where.fixture(world, kindOf(i, t.is));
        if (fixture && t.with) throw new Error(`play: card ${i + 1}'s "${t.is}" is a ${kindOf(i, t.is)}, a fixture no one carries, yet the card has the ${t.with} carry it`);
        const holder = t.with ? personIn(c, t.with) : null;
        const outside = t.with && !holder;
        if (outside && !c.away.length) throw new Error(`play: ${t.name} is carried by the ${t.with}, who is not in town, and the card ${c.type} goes nowhere`);
        return { id: `t${i + 1}${String.fromCharCode(97 + j)}`, is: t.is, at: holder ? world.homeArea : outside ? c.away[0].area : t.town ? world.homeArea : t.at,
            place: fixture && t.town ? standsAt(c, i) : null,
            holder, holderRole: outside ? t.with : null, card: i,
            name: storyThing(i, t.is).name, kind: kindOf(i, t.is), words: /note/.test(t.is) ? stories[i].note : null };
    }));
    function storyThing(i, is) {
        const x = stories[i].things.find(t => t.is === is);
        if (!x) throw new Error(`play: the story of card ${i + 1} (${cards[i].type}) doesn't name "${is}"`);
        return x;
    }
    // Its item kind, as the game builds it (Ken, 21 Dec 2026, vc6): given when the story was written.
    function kindOf(i, is) {
        const x = storyThing(i, is);
        if (!x.kind) throw new Error(`play: card ${i + 1}'s thing "${x.name}" has no item kind: node tools/canon.js --kinds gives it one`);
        if (!world.itemKinds[x.kind]) throw new Error(`play: card ${i + 1}'s thing "${x.name}" is of the item kind "${x.kind}", which neither vox nor itemKinds.json has`);
        return x.kind;
    }
    if (chat.resumed) stories.forEach((st, i) => { if (st.foes.length && !Object.values(world.register).some(r => r.why.card === i && r.what.wants)) throw new Error(`play: whom card ${i + 1} fights isn't in the register: a game saved before s8 (20 Dec 2026); start a new game (/newgame)`); });
    // The settlement in an Area, once built; null in the wilds, and where the traveller hasn't been yet.
    const settlementAt = id => world.communityHash[id] || null;
    // What Fight shows of someone beside their name: what people call them and how hard a fight it is, if the world
    // promised them as a foe (their record's difficulty), and whether they are subdued (then only killing them is left).
    const foeOf = id => { const r = world.register[id], w = r && r.what.difficulty ? r.what : null; return { plays: w ? w.name : null, difficulty: w ? w.difficulty : null, subdued: v.fate(id) === "subdued" }; };
    // Whom a fight with someone is with: the group they step forward for, or themselves.
    const inFight = id => { const g = M.Staging.groupOf(world, world.find(id)); return g && g.fate !== "killed" ? g.id : id; };
    const attitudeOf = p => { const n = M.Influence.attitude(p); return { n, word: M.Influence.attitudeWord(n) }; };
    // Who is in the Area the traveller is in, beyond town: its settlement's living people (a baby has nothing to say),
    // and those a quest made there (Visitors.place), settlement or none.
    const folk = id => (settlementAt(id) ? settlementAt(id).personList.list.filter(p => p.isAlive && p !== world.player && p.age >= 4) : [])
        .concat(world.awayList.list.filter(p => M.Visitors.isPlaced(p) && p.isAlive && p.area === id));
    // Before the traveller first comes to a settlement whose culture has no kit, its kit is written (the verb travel
    // builds the settlement from it, and refuses without it).
    async function kitFor(a) {
        const s = a.settlement;
        if (!s || settlementAt(a.id) || Canon.World.kits[s.culture]) return;
        if (fake) throw new Error(`play: ${a.name} is held by ${s.culture}, who have no kit yet, and the test's stand-in models write none: node tools/kit.js ${s.culture}`);
        const spent = await needKit(Canon, s.culture);
        console.log(`${new Date().toISOString()} kit for ${s.culture} written: $${spent.toFixed(2)} at API prices`);
    }
    const questAreas = new Set(cards.flatMap(c => c.away.map(a => a.area)));
    // Each a promise of its card's (the register, Staging.md), staged in a new game: real at once where the traveller
    // begins (with someone there, or lying in the open of the Area until its story says the place and what it lies by:
    // Staging's at and by), and the rest when the traveller comes where they are (Staging.enter); a resumed game has them
    // wherever they went (chat.resumed).
    if (chat.resumed) things.forEach(t => { if (!world.register[t.id]) throw new Error(`play: ${t.id} (${t.name}) isn't in the register: a game saved before it (18 Dec 2026); start a new game (/newgame)`); });
    else things.forEach(t => {
        // One no one in town plays, who has it (u3): promised there, by their role, and holding it.
        const outsider = t.holderRole ? `c${t.card + 1}${t.holderRole.replace(/[^A-Za-z0-9]/g, "")}` : null;
        if (outsider && !world.register[outsider]) M.Staging.stage(world, { id: outsider, type: "person", what: { who: `the ${t.holderRole} of ${stories[t.card].title}`, job: null, secret: null, culture: null, entity: null, people: null, hold: null }, where: { area: t.at }, why: { card: t.card } });
        M.Staging.stage(world, { id: t.id, type: "thing", what: Object.assign({ name: t.name, kind: t.kind }, t.words ? { words: t.words } : {}),
            where: t.holder || outsider ? { holder: t.holder || outsider } : Object.assign({ area: t.at }, t.place ? { at: t.place } : {}), why: { card: t.card } });
    });
    const questThing = id => things.find(x => x.id === id) || null;
    // Live quests (tools/live.js): the Author's steps. A new step changes minds: the actor starts over with them.
    const planned = new Map(plans.map(dir => { const r = readPlan(M, world, dir); return [r.card, { plan: r.plan, dir }]; }));
    const live = Live({ world, model: M, ask: chat.ask, judge: judged, cards, stories, things, turn: chat.turnNo, plans: planned, blind, planRoot, deeds: () => rec.deeds.slice(-6).map(d => d.text), onChange: (card, step) => {
        chat.fresh();
        if (step.done && !world.questsDone.includes(card)) world.questsDone.push(card);
        // The quest log names where to go: the traveller has read it, so the Areas it names are known.
        rec.learned.push(...sayings.filter(x => x.re.test(step.log) && !rec.learned.includes(x.id)).map(x => x.id));
        chat.save(); // a step is written behind: the game is saved with it
    } });
    const carried = () => world.itemList.list.filter(t => t.holder === world.player);
    // A reply's act (tools/chat.js REPLY_VERBS), as the traveller: its verb and arguments, to the one spoken to unless named.
    const asTraveller = { role: "actor", person: world.player.id };
    const actOf = (person, { verb, ...args }) => ({ verb, args: M.Verbs.hash[verb].args.some(a => a.id === "to") && args.to === undefined ? { ...args, to: person } : args });
    // Checked as the traveller standing before the person, as they will be when it is said (does, below): where the
    // traveller last stood (by someone else, or a thing they took) is no reason to grey it (the real-model test,
    // 13 Dec 2026: "sambor is out of player's reach").
    const offer = (person, r) => {
        if (!r.does) return { say: r.say, does: r.does, refused: null };
        const was = world.player.at;
        before(chat.find(person));
        const refused = M.Verbs.can(world, actOf(person, r.does).verb, actOf(person, r.does).args, asTraveller);
        world.player.at = was;
        return { say: r.say, does: r.does, refused };
    };
    const told = x => typeof x === "number" ? String(x) : world.itemList.find(t => t.id === x) ? nameOf(item(x)) : world.personAnywhere(x, true) ? v.name(x) : world.register[x] ? world.register[x].what.name || world.register[x].what.who || x : x; // a promise not made real yet: its record's name
    const remember = () => carried().forEach(t => { if (!rec.known.includes(t.id)) rec.known.push(t.id); }); // what they have carried, they know of
    // A thing as people say it: its whole name, or its last two words once owners and where it lies are dropped
    // ("Sambor's mare's brass bit": "brass bit"; "the Ostravi slate in the throne-gallery": "Ostravi slate"); and with an
    // owner, the owner's and its last word ("Sambor's bit", as Jagna said it in the real-model test, 13 Dec 2026).
    const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const word = x => new RegExp("(?<![\\p{L}\\p{N}])" + esc(x) + "(?![\\p{L}\\p{N}])", "iu");
    const sayingsOf = name => {
        const core = name.replace(/^(the|a|an) /i, "").replace(/^.*'s /, "").replace(/ (in|at|of|from|on|under) .*$/, "");
        const owner = name.match(/^(\S+'s) /);
        return [name.replace(/^(the|a|an) /i, ""), core.split(" ").slice(-2).join(" "), ...(owner ? [owner[1] + " " + core.split(" ").pop()] : [])].map(word);
    };
    const lyingHere = t => !t.holder && t.area === here();
    // Who has it, if anyone the traveller would get it from: someone living (of the town, or met beyond it).
    const holderOf = t => t.holder && t.holder !== world.player && t.holder.isAlive ? v.name(t.holder.id) : null;

    const clock = () => { const t = v.time(); return { day: t.day, hour: t.hour }; };
    const hereNow = () => areaOf(here());
    const fromName = a => a.from ? areaOf(a.from).name : null; // the Area it opens off (Area.from); a largo opens off none
    // What was done in the world in this visit's talk with each person (enact, does), told to what the talk leaves
    // behind at Goodbye (visited), so they don't mean to do again what is done.
    const visit = {};
    const deed = (text, page) => { rec.deeds.push({ text, where: here(), ...clock() }); if (page) chat.deed(page, text); };
    const legacies = () => Object.entries(world.playerRecord.legacies).map(([id, level]) => ({ id, level })); // rubric.js

    // The traveller's lines in each person's context (tools/chat.js).
    chat.setTraveller(() => {
        const lines = [];
        if (carried().length) lines.push("carries: " + carried().map(t => `${nameOf(t)} [${t.id}]`).join("; ")); // ids, for a reply's does, in brackets (context.js chatRules)
        if (legacies().length) lines.push("Legacies (what they are, to those who can tell): " + legacies().map(l => `${legacyName(l.id)}, level ${l.level} (${index[l.id].entry.text})`).join(", "));
        return lines.length ? "The traveller, as you see them now:\n" + lines.map(l => "- " + l).join("\n") : "";
    });

    function view() {
        const here = hereNow();
        const atHome = here.id === world.homeArea; // the home settlement, whose people have pages (tools/chat.js)
        const armour = world.plot();
        const known = a => (!blind && questAreas.has(a.id)) || rec.learned.includes(a.id) || rec.visited[a.id] !== undefined || a.id === world.homeArea || a.id === home;
        const travel = Object.values(world.areaHash).filter(a => a.id !== here.id && known(a))
            .map(a => ({ id: a.id, home: a.id === world.homeArea, name: a.name, kind: a.kind || "an Area", quest: !blind && questAreas.has(a.id), hours: world.journey(here.id, a.id), from: fromName(a) }))
            .sort((a, b) => (b.quest - a.quest) || a.name.localeCompare(b.name)); // with quest activity first (Ken: "at the top with an asterisk")
        // Named things here: lying, or carried by someone here (the sim's own test things have no names).
        const knows = t => rec.known.includes(t.id) || (!atHome && lyingHere(t)); // told, carried, or seen lying here
        const findable = world.itemList.list.filter(t => t.name && knows(t) && (lyingHere(t) || (holderOf(t) && world.areaOf(t.holder) === here.id)));
        return {
            game: world.said.game, // the game's id (tools/chat.js): talk.html keeps each conversation by it
            location: { id: here.id, home: atHome, name: here.name, kind: here.kind || "an Area", from: fromName(here), shows: here.shows || null },
            time: clock(),
            company: world.home.personList.list.filter(p => p.isAlive && p.following === world.player.id).map(p => ({ id: p.id, name: v.name(p.id), job: v.job(p.id) })), // following the traveller (the verb follow)
            // Beyond town, a settlement's people are listed (away: of that settlement, talking from its context: the Areas plan, step 5).
            // and those of the town following the traveller, to talk with anywhere.
            // attitude: how they stand toward the traveller (influence.js; Ken, 20 Dec 2026).
            talk: (atHome ? chat.people() : chat.people().filter(p => world.find(p.id).following === world.player.id).concat(folk(here.id).map(p => ({ id: p.id, name: v.name(p.id), age: p.age, job: v.job(p.id), away: true }))))
                .map(p => ({ ...p, attitude: attitudeOf(world.find(p.id)), subdued: v.fate(p.id) === "subdued" })),
            // Groups here to come up to (the act approach): those with minds, till one has stepped forward (then they are in talk), and any subdued.
            approach: M.Staging.foesIn(world, here.id).filter(g => g.what.culture ? !g.speaker : g.fate === "subdued").map(g => ({ id: g.id, name: g.what.name, subdued: g.fate === "subdued" })),
            // fixture: one no one carries (at3), found where it stands, never taken.
            find: findable.map(t => ({ id: t.id, is: t.name, quest: !blind && questThing(t.id) ? typeOf(cards[questThing(t.id).card]).name : null, carriedBy: holderOf(t), fixture: M.Where.fixture(world, t.kind) })),
            ways: Object.entries(ACQUIRE).map(([id, r]) => ({ id, is: r.is, needs: r.needs || null })),
            talkWays: TALKED,
            fight: M.Staging.foesIn(world, here.id).map(g => ({ id: g.id, name: g.what.name, job: g.what.many ? "a group" : `a ${g.what.kind}`, plot: null, ...foeOf(g.id), plays: null }))
                .concat((atHome ? chat.people() : folk(here.id).map(p => ({ id: p.id, name: v.name(p.id), job: v.job(p.id) }))).filter(p => inFight(p.id) === p.id)
                    .map(p => ({ id: p.id, name: p.name, job: p.job, plot: armour.get(p.id) || null, ...foeOf(p.id) }))),
            outcomes: OUTCOMES,
            // What the traveller may answer someone now, offered as taps (a live step's replies, the Author's): a reply
            // that hands a thing over can be tapped only while the traveller carries it.
            replies: cards.map((c, i) => live.current(i)).filter(s => s && !s.done).flatMap(s => s.replies).map(r => ({ person: r.person, ...offer(r.person, r) })),
            dead: rec.killed.filter(d => d.at === here.id).map(d => ({ id: d.id, name: v.name(d.id) })),
            travel,
            carrying: carried().map(t => ({ id: t.id, is: nameOf(t), words: questThing(t.id) ? questThing(t.id).words : null })),
            salt: v.salt("player"),
            legacies: legacies().map(l => ({ id: l.id, level: l.level, name: legacyName(l.id), text: index[l.id].entry.text })),
            allLegacies: Object.values(index).filter(x => x.list === "legacies").map(x => ({ id: x.entry.id, name: legacyName(x.entry.id), text: x.entry.text })),
            deeds: rec.deeds.slice(-8),
            // The quests' topics the traveller has heard named, and whose mind each is on (talk.html's Topics).
            topics: rec.topics.map(i => ({ card: i, topic: stories[i].topic, people: stories[i].minds.map(m => m.person) })),
            // Blind, only the quests begun, and of each only its log (Quest Writing.md, "Testing a quest").
            quests: blind ? cards.map((c, i) => ({ card: i, type: "a quest", slot: null, about: null, done: world.questsDone.includes(i), live: null, giver: null, log: live.log(i) })).filter(q => live.now(q.card))
                : cards.map((c, i) => ({ card: i, log: live.log(i), type: `${stories[i].title} (${typeOf(c).name})`, slot: c.slot, about: c.subject.name, done: world.questsDone.includes(i), live: live.now(i),
                giver: Object.entries(c.roles).filter(([r]) => typeOf(c).roles[r].giver).map(([, x]) => v.name(x.person))[0] })),
        };
    }

    const acts = {
        // game, here and in take, drop and fight: the game (vox) reports it (by, above); travelling, it walked it, and its
        // clock says the hours (Ken, 26 Dec 2026, jd2).
        async travel({ to, game }) {
            await kitFor(areaOf(to)); // its people are there before the traveller comes
            by(game).travel(to);
            if (rec.visited[to] === undefined) rec.visited[to] = v.time().day;
        },
        wait({ hours }) {
            pv.wait(hours);
        },
        take({ thing: id, game }) {
            const t = item(id), who = holderOf(t);
            if (who) throw new Error(`play: ${who} has ${nameOf(t)}: acquire it (${Object.keys(ACQUIRE).join(", ")}), or ask for it`);
            if (!lyingHere(t)) throw new Error(`play: ${nameOf(t)} isn't lying here`);
            before(t); // the traveller steps to where it lies
            by(game).take(id);
        },
        // A thing someone has, got by buying, persuading, stealing or force; the player chooses that it works, as
        // with a fight's outcome (Ken, d1). What the town sees, it hears of: a fact on the holder's page.
        acquire({ thing: id, how }) {
            const t = item(id), who = holderOf(t), resident = t.holder;
            if (!ACQUIRE[how]) throw new Error(`play: no way "${how}" (${Object.keys(ACQUIRE).join(", ")})`);
            if (!who) throw new Error(`play: no one here has ${nameOf(t)}: take it`);
            if (resident) before(t);
            pv.acquire(id, how);
            const way = ACQUIRE[how];
            deed(`${who[0].toUpperCase() + who.slice(1)} ${way.did} ${nameOf(t)}, by the traveller${way.seen ? "" : " (unseen)"}.`, way.seen && resident ? resident.id : null);
        },
        drop({ thing: id, game }) {
            by(game).drop(item(id).id); // where the traveller stands, or in the Area they are in
        },
        fight({ target, outcome, game }) {
            const group = world.register[target] && world.register[target].type === "group" ? world.register[target] : null;
            if (group) {
                by(game).fight(target, outcome);
                if (outcome === "kill" && group.speaker) rec.killed.push({ id: group.speaker, at: here() }); // the one who stepped forward fell with them
                return deed(`The traveller fought ${group.what.name} at ${hereNow().name}, and ${{ kill: "killed them", subdue: "beat them: they are at the traveller's mercy", flee: "fled", lose: "lost" }[outcome]}.`);
            }
            const p = world.find(target);
            if (!p || !p.mind) throw new Error(`play: no one "${target}" to fight`);
            const atHome = here() === world.homeArea;
            before(p); // the traveller goes to them
            by(game).fight(target, outcome);
            if (outcome === "kill") rec.killed.push({ id: p.id, at: here() });
            let who = v.name(p.id);
            if (!atHome) {
                const s = hereNow().settlement, foe = foeOf(p.id).plays;
                who = `${who}${foe ? ` (${foe})` : ""}, ${v.job(p.id)}${s ? ` of ${Canon.culture(s.culture).name} ${s.kind}` : ""} at ${hereNow().name}`;
            }
            deed({ kill: `The traveller killed ${who}.`, subdue: `The traveller beat ${who} in a fight, and has them at their mercy.`, flee: `The traveller attacked ${who}, and fled.`, lose: `${who[0].toUpperCase() + who.slice(1)} beat the traveller in a fight.` }[outcome], atHome ? p.id : null);
        },
        // Coming up to a group to talk (Ken, 20 Dec 2026): one of those with minds steps forward, a real person from then on,
        // and is talked with; what has no mind can be tried once subdued, and makes no answer. Returns { person } or { silence }.
        approach({ who }) {
            const g = world.register[who];
            if (!g || g.type !== "group" || g.fate === "killed" || g.where.area !== here()) throw new Error(`play: no group "${who}" here to come up to`);
            if (g.what.culture) return { person: M.Staging.speaker(world, g).id, silence: null };
            if (g.fate !== "subdued") throw new Error(`play: ${g.what.name} has no mind to talk with, and isn't subdued`);
            deed(`The traveller tried to talk to ${g.what.name}, subdued at ${hereNow().name}: it made no answer.`);
            return { person: null, silence: `You speak to ${g.what.name}. It makes no answer.` };
        },
        // The dead are a flag, not gone (Ken, 12 Dec 2026: "we might raise them at any moment!"); a verb of the sim's.
        raise({ who }) {
            const d = rec.killed.find(x => x.id === who);
            if (!d) throw new Error(`play: "${who}" isn't among those the traveller killed`);
            v.raise(who);
            rec.killed = rec.killed.filter(x => x.id !== who);
            deed(`${v.name(who)} rose from the dead.`, d.at === world.homeArea ? who : null); // only the home settlement's have pages
        },
        // A Legacy taken up, at its first level (Ken, 13 Dec 2026); its level, or taking it away (0), only a test's.
        legacy({ add }) {
            v.gainLegacy("player", add);
        },
        legacyLevel({ legacy, level }) {
            test.setLegacyLevel("player", legacy, level);
        },
        // For testing, until quests are played through: a card marked done (or not), which lifts its plot armour.
        done({ card }) {
            test.markQuestDone(card);
        }
    };

    return {
        view,
        // What the traveller saw said names: each Area in it (a place of the world, or a card's), learned. Returns the newly learned.
        learn(text, speaker) {
            if (typeof text !== "string") throw new Error("play.learn: the text the traveller saw");
            const by = chat.find(speaker); // loud for no one
            text = text.replace(/[{}^]/g, ""); // as shown: tappable names are plain words on the screen
            const now = sayings.filter(x => x.re.test(text) && !rec.learned.includes(x.id)).map(x => x.id);
            // Where things are: a thing named, and who has it (by first name or whole), or the speaker has it, or it lies loose.
            const told = world.itemList.list.filter(t => t.name && !rec.known.includes(t.id) && t.holder !== world.player && sayingsOf(t.name).some(re => re.test(text))
                && (!t.holder || t.holder === by || [t.holder.nameFirst, v.name(t.holder.id)].some(n => word(n).test(text))));
            rec.known.push(...told.map(t => t.id));
            const heard = topicSayings.filter(x => x.re.test(text) && !rec.topics.includes(x.card)).map(x => x.card);
            heard.forEach(card => live.begin(card, `The traveller has just heard of it, in what they were told: "${text}"`)); // they bite
            rec.learned.push(...now);
            rec.topics.push(...heard);
            return now.map(id => areaOf(id).name).concat(heard.map(i => stories[i].topic), told.map(nameOf));
        },
        offered: (id, replies) => replies.map(r => offer(id, r)),
        does(id, does) {
            const p = chat.find(id);
            if (!p.isAlive) throw new Error(`play: ${v.name(id)} is dead`);
            const { verb, args } = actOf(id, does);
            before(p);
            remember();
            const r = M.Verbs.call(world, verb, args, asTraveller);
            if (!r.ok) throw new Error(`play: the sim refuses: ${r.refused}`);
            const what = `${verb} (${Object.entries(args).map(([k, x]) => `${k}: ${told(x)}`).join(", ")})`;
            deed(`The traveller, talking with ${v.name(id)}, did ${what}.`);
            (visit[id] = visit[id] || []).push(`the traveller did ${what}`);
            live.check();
            return `(As they say it, the traveller does it in the world: ${what}. It is done.)`;
        },
        // What a turn of talk did in the world (tools/chat.js "acts"), done in order by the sim as verbs, as the person or
        // as the traveller standing before them; the first the sim refuses stops the rest. A fight isn't done here: its
        // outcome is the player's to pick (fight: whom with). A turn where salt or things go both ways is a trade, no gift.
        // Returns { done: [what happened, in words], refused: "<the act>: <why>" | null, fight: an id | null }.
        async enact(id, acts) {
            const p = chat.find(id), name = v.name(id);
            const out = { done: [], refused: null, fight: null };
            // A foe's attitude at -5 or worse starts the fight, whatever they chose (Ken, 20 Dec 2026: "-5 or worse prompts fighting").
            const boils = () => { if (!out.fight && !p.subdued && world.register[id] && world.register[id].what.wants && M.Influence.attitude(p) <= M.Influence.fightAt) { out.fight = inFight(id); out.done.push(`${name} has had enough, and attacks you`); } };
            if (!acts.length) { boils(); return out; }
            const gives = by => acts.some(a => a.by === by && (a.verb === "give" || a.verb === "pay"));
            const trade = gives("you") && gives("traveller");
            const renamed = {}; // a thing crafted under an id already taken: its id here
            before(p);
            remember();
            for (const a of acts) {
                const mine = a.by === "you", other = mine ? world.player.id : id;
                if (a.verb === "fight" && mine && p.subdued) { out.refused = `${name} fight: they are beaten, at the traveller's mercy, and can't`; break; }
                if (a.verb === "fight") { out.fight = inFight(id); out.done.push(mine ? `${name} attacks you` : `you attack ${name}`); break; }
                const thing = a.thing === undefined ? undefined : renamed[a.thing] || a.thing;
                let args;
                if (a.verb === "give") args = { to: other, thing };
                else if (a.verb === "pay") args = { to: other, amount: a.amount };
                else if (a.verb === "craft") {
                    const j = await judged(a.name);
                    if (!j.ok) { out.refused = `${name} craft ${a.name}: such a thing couldn't exist in this world (${j.why})`; break; }
                    let n = 1, fresh = thing;
                    while (world.find(fresh)) fresh = `${thing}${++n}`;
                    renamed[a.thing] = fresh;
                    args = { thing: fresh, name: a.name, kind: j.kind.id };
                }
                else if (a.verb === "makePerson") { // someone they send for, here now, where the speaker is (Ken, 18 Dec 2026, a3a)
                    let n = 1, fresh = a.person;
                    while (world.find(fresh)) fresh = `${a.person}${++n}`;
                    args = { person: fresh, who: a.who, at: p.area || p.community.areaId, ...(a.job ? { job: a.job } : {}), ...(a.secret ? { secret: a.secret } : {}) };
                }
                else if (a.verb === "follow") args = { leader: world.player.id };
                else if (a.verb === "feel") args = { about: a.about === "traveller" ? world.player.id : a.about, by: a.change, why: a.why }; // the traveller, as talk names them (as appoint does)
                else if (a.verb === "changeMind") args = { part: a.part, add: a.add, remove: a.remove };
                else if (a.verb === "takeUpJob") args = { job: a.job };
                else if (a.verb === "appoint") args = { who: a.who === "traveller" ? world.player.id : a.who, office: a.office };
                else if (a.verb === "marry") args = { to: a.to };
                else if (a.verb === "moveIn") args = { home: a.home, job: a.job };
                else if (a.verb === "takeUpHabit" || a.verb === "giveUpHabit") args = { habit: a.habit };
                else if (a.verb === "joinGuild" || a.verb === "leaveGuild") args = { guild: a.guild };
                else if (a.verb === "hire" || a.verb === "dismiss") args = { who: id };	// by the traveller, of the one they talk with
                else args = {};
                const r = M.Verbs.call(world, a.verb, args, { ...(mine ? { role: "actor", person: id } : asTraveller), trade });
                const what = { give: () => mine ? `${name} gave you ${nameOf(item(thing))}` : `you gave ${name} ${nameOf(item(thing))}`,
                    pay: () => mine ? `${name} paid you ${Canon.salt(a.amount)}` : `you paid ${name} ${Canon.salt(a.amount)}`,
                    craft: () => `${name} made ${a.name} [${args.thing}]`, follow: () => `${name} will follow you`, resume: () => `${name} goes back to their day`,
                    feel: () => `${name} feels ${a.change > 0 ? "warmer" : "colder"} toward ${args.about === world.player.id ? "you" : v.name(args.about)}: ${a.why}`,
                    changeMind: () => `${name} changes their mind${a.remove ? `, dropping "${a.remove}"` : ""}${a.add ? `, now: "${a.add}"` : ""}`,
                    takeUpJob: () => `${name} takes up work as a ${a.job}`, appoint: () => `${name} names ${v.name(args.who)} ${a.office}`,
                    marry: () => `${name} marries ${v.name(a.to)}`, moveIn: () => `${name} moves into ${a.home}${a.job ? `, to work as a ${a.job}` : ""}`,
                    separate: () => `${name} ends their marriage`, takeUpHabit: () => `${name} takes up the habit: ${a.habit}`, giveUpHabit: () => `${name} gives up the habit: ${a.habit}`,
                    joinGuild: () => `${name} joins ${a.guild}`, leaveGuild: () => `${name} leaves ${a.guild}`,
                    hire: () => `you hire ${name} for ${Canon.salt(M.Hirelings.price)}`, dismiss: () => `you dismiss ${name}`,
                    makePerson: () => `${name} sent for ${a.who}: ${v.name(args.person)} [${args.person}] is here` }[a.verb];
                if (!r.ok) { out.refused = `${a.by === "you" ? name : "the traveller"} ${a.verb} (${JSON.stringify(args)}): ${r.refused}`; break; }
                out.done.push(what());
                (visit[id] = visit[id] || []).push(what().replace(/\byou\b/g, "the traveller"));
                deed(`Talking with ${name}: ${what().replace(/\byou\b/g, "the traveller")}.`);
            }
            boils();
            remember();
            live.check();
            return out;
        },
        // Goodbye: what was done in the world in this visit's talk with them, and a new visit begins.
        visited(id) { const done = visit[id] || []; delete visit[id]; return done; },
        watching: id => live.watching(id),
        // The Author's standing replies to someone (tools/live.js, a step's replies): shown as taps beside theirs, so the
        // person is told them, and offers none the same (Ken, 13 Dec 2026: "doubled up statements").
        standing: id => cards.map((c, i) => live.current(i)).filter(s => s && !s.done).flatMap(s => s.replies).filter(r => r.person === id).map(r => r.say),
        moved: (card, id, said, reply) => live.moved(card, id, said, reply),
        idle: () => live.idle(),
        // /undo (Plan.md 10.5; Ken, 14 Dec 2026): mark() before each turn of talk keeps the sim and the traveller as
        // they are (40 ms); undo(mark), once what that turn set going is done (what is kept of what was said, the
        // Author's steps), puts it all back: the sim in place (Save.snapshot), the traveller's state, what was kept, and
        // the live quests. Returns how many facts kept were taken back.
        // The journal (Plan.md 10.4, /note; Ken, 14 Dec 2026): a line of notes.jsonl in chat.notesDir (.cache/notes) for
        // each note: when, the game time, what Ken said, whom he was talking with, the talk, their whole context as the
        // actor had it, the menu, and the sim's save by its hash (saves/<hash>.json, written once). An undo is a note
        // too, with the answer taken back. Returns where it went.
        note(entry) {
            const fs = require("fs"), path = require("path"), crypto = require("crypto");
            const dir = chat.notesDir, saves = path.join(dir, "saves");
            fs.mkdirSync(saves, { recursive: true });
            const text = M.Save.write(world.sim), hash = crypto.createHash("sha1").update(text).digest("hex").slice(0, 12);
            const file = path.join(saves, hash + ".json");
            if (!fs.existsSync(file)) fs.writeFileSync(file, text);
            const p = entry.person || null;
            const line = { at: new Date().toISOString(), game: v.time(), ...entry, person: p, name: p && v.name(p), context: p && chat.system(p), menu: view(), save: hash };
            fs.appendFileSync(path.join(dir, "notes.jsonl"), JSON.stringify(line) + "\n");
            return { notes: path.join(dir, "notes.jsonl"), save: file };
        },
        // The log of every talk (Ken, 26 Dec 2026: "I don't know if you keep logs of my interactions, but you should"): a
        // line of talks.jsonl, beside the journal, for each thing said, as it is done: when, which game and its time, with
        // whom, and what (kind: greeting, say, tap, undo, up, bye, or failed, with the error). Kept when the page forgets the talk (Start over, a new game).
        logTalk(person, kind, entry) {
            const fs = require("fs"), path = require("path");
            fs.mkdirSync(chat.notesDir, { recursive: true });
            fs.appendFileSync(path.join(chat.notesDir, "talks.jsonl"), JSON.stringify({ at: new Date().toISOString(), play: world.said.game, game: v.time(), person, name: v.name(person), kind, ...entry }) + "\n");
        },
        mark() { return { turn: chat.mark(), world: M.Save.snapshot(world.sim) }; },
        async undo(mark) {
            const facts = await chat.undo(mark.turn);
            await live.idle(); // the Author's steps in hand written, then taken back with the rest (tools/live.js)
            mark.world.restore(); // the sim, with what talk made true, the live quests and the traveller's record in it
            chat.fresh();
            return facts;
        },
        // Slash commands (Ken, 13 Dec 2026: "slash commands. when I type slash, a hint list comes up"): every action
        // the traveller may do, as `/verb arg arg…`, and with `/test verb arg…` any action at all, done unilaterally
        // (the test caller). Written from verbs.js's table, so a new verb is a command at once.
        // commands(person): what the hint list shows; in talk with someone (person), a `to` that is a person is them, and left out.
        commands(person) {
            const shown = (x, test) => x.args.filter(a => test || (a.id !== x.actorAs && !(person && a.id === "to" && a.type === "person") && !made(x, a)));
            const actions = Object.entries(M.Verbs.hash).filter(([, x]) => x.kind === "action");
            const mine = actions.filter(([, x]) => x.callers.includes("actor") && (x.actorAs || x.actorAs === false));
            return mine.map(([id, x]) => ({ command: id, args: shown(x, false).map(a => a.optional ? `[${a.id}]` : a.id), summary: x.summary }))
                .concat(actions.map(([id, x]) => ({ command: `test ${id}`, args: shown(x, true).map(a => a.optional ? `[${a.id}]` : a.id), summary: `${x.summary} (a test's: done unilaterally)` })));
        },
        // A new thing's id and its item kind aren't typed when it has a name (/craft a lantern): made from the name, and judged.
        // A command line, read: { verb, args, test }. Arguments in order; the last that is text takes the rest of the
        // line; "me" is the traveller. Loud for anything it can't read.
        parse(line, person) {
            const m = /^\/(test\s+)?(\S+)\s*(.*)$/.exec(line.trim());
            if (!m) throw new Error(`play: a command is /verb and its arguments (or /test verb …), not "${line}"`);
            const test = !!m[1], verb = m[2], x = M.Verbs.hash[verb];
            if (!x || x.kind !== "action") throw new Error(`play: no action "${verb}" (type / for the list)`);
            if (!test && !x.callers.includes("actor")) throw new Error(`play: ${verb} isn't the traveller's to do; /test ${verb} does it unilaterally`);
            const toThem = a => person && a.id === "to" && a.type === "person"; // handed to the one spoken with
            const wanted = x.args.filter(a => test || (a.id !== x.actorAs && !toThem(a) && !made(x, a)));
            const words = m[3] ? m[3].split(/\s+/) : [];
            const args = {};
            const NUMBERS = ["amount", "hours", "level", "price", "card"];
            wanted.forEach((a, i) => {
                if (!words.length) { if (!a.optional) throw new Error(`play: /${test ? "test " : ""}${verb} needs ${wanted.slice(i).filter(b => !b.optional).map(b => b.id).join(", ")}`); return; }
                const last = i === wanted.length - 1 || a.type === "text" && wanted.slice(i + 1).every(b => b.optional);
                const word = a.type === "text" && last ? words.splice(0).join(" ") : words.shift();
                args[a.id] = NUMBERS.includes(a.type) ? Number(word) : word === "me" ? world.player.id : word;
                if (NUMBERS.includes(a.type) && !Number.isInteger(args[a.id])) throw new Error(`play: ${a.id} is a whole number, not "${word}"`);
            });
            if (words.length) throw new Error(`play: /${verb} takes ${wanted.map(a => a.id).join(", ")}; "${words.join(" ")}" is left over`);
            if (x.args.some(toThem) && !test) args.to = person;
            if (x.actorAs && !test) args[x.actorAs] = world.player.id;
            if (!test && x.args.some(a => a.type === "newThing") && args.name) args[x.args.find(a => a.type === "newThing").id] = idFor(args.name);
            return { verb, args, test };
        },
        // A command done: by the menu's own act where there is one (travel, wait, take, drop, acquire, fight, raise: its
        // bookkeeping and deed), else the verb itself, as the traveller or, with /test, the test caller. In talk with
        // someone (person), the traveller stands before them, and it returns what they are told, as a reply's act.
        async command(line, person) {
            const { verb, args, test } = this.parse(line, person);
            const own = M.Verbs.hash[verb].actorAs;
            if (verb === "craft" && !test) { // judged first: could it exist here, and its item kind
                const j = await judged(args.name);
                if (!j.ok) throw new Error(`play: ${args.name} couldn't exist in this world: ${j.why}`);
                args.kind = j.kind.id;
            }
            const plain = Object.fromEntries(Object.entries(args).filter(([k]) => test || k !== own));
            if (person) before(chat.find(person));
            remember();
            if (acts[verb] && !test && verb !== "legacy" && verb !== "done") await acts[verb](plain);
            else {
                const r = M.Verbs.call(world, verb, args, test ? { role: "test" } : asTraveller);
                if (!r.ok) throw new Error(`play: the sim refuses: ${r.refused}`);
            }
            const what = `${verb} (${Object.entries(plain).map(([k, x]) => `${k}: ${told(x)}`).join(", ")})`;
            if (!acts[verb] || test) deed(`The traveller did ${what}${test ? ", by a test" : ""}.`);
            remember();
            live.check();
            return `(The traveller does it in the world: ${what}. It is done.)`;
        },
        async act(q) { // travel may build a settlement, and write its culture's kit first
            const f = acts[q.act];
            if (!f) throw new Error(`play: no act "${q.act}" (the acts: ${Object.keys(acts).join(", ")})`);
            remember(); // what they carry before the act (sold, dropped), they know where it went
            const came = await f(q);
            remember();
            live.check(); // a step's check may hold now: the Author is called back
            return q.act === "approach" ? { ...view(), came } : view(); // came: who steps forward, or the silence
        }
    };
}

module.exports = { Play };
