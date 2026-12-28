// The host of a quest written in the quest language (Modules.md; plan-bori.md; 28 Dec 2026): the one thing that knows both the
// quest and the town. The language and the engine are qdl's, by their calls alone; the town is the sim's, by its verbs and
// its register (staging.js). It fills the quest's parts from whoever lives here, answers the engine's ask, does its do, and
// tells it of what happens (a death, a thing made or gone for good). It holds nothing between calls: the engine's save is the sim's (world.qdl, world.js), so the game's
// save, a restart and /undo cover the quest with it.
// What a quest brings of its own (its abilities; plan-abilities.md) is in vox's form, and vox's own checker reads it as the quest
// begins. The text and its names are kept from then on (world.qdl.texts): vox asks for the text by the verb abilities, and is told a
// thing or a creature of its own by its name and its quest for a kind, emberClub@BlackWell, beast@TheNote ("vox needs.md", 28 Dec 2026).
//   const host = QuestHost(chat)       chat: tools/chat.js's Chat; host is null in a game with no such quest (chat.quest)
//   host.begin()                       a new game: its parts filled, its things put in the world, the quest begun
//   host.shows()                       what tools/play.js puts on the menu and beside a talk:
//       journal  [{ line, over }]      over: null, done or fail
//       compass  [{ words, area }]     where to go, in words, and its Area's id (null for no marker)
//       people   [{ who, line, greet, goesOn, button, replies: [{ id, say }] }]   (qdl/engine.js, shows)
//       heard    [{ who, line }]       what someone will say of the one who has the quest, once, when the traveller comes to them
//       seen     [line]                what shows of it in the Area the traveller is in
//       near     an Area's id          the Area the settlement opens off, known from the start: its beast is there
//   host.pick(id)                      a reply given: { once: [{ who, say } | { read, name }], did: ["pays you 20 salt"] }
//   host.happened(report)              what happened, whoever did it, as the game tells it (reports.js), passed on as it is
//   host.check()                       after anything else that may have changed the world: where the quest is now, kept
//   host.matter(person)                what the AI playing someone is told while they have something to say of the quest; or ""
//   PLAYABLE                           the quests with parts written for this town: { file's name: { people, world } }
//   node tools/questHost.js --test     its tests, with the models stood in for (nothing spent)
const fs = require("fs");
const path = require("path");
const loader = require("../qdl/tools/load.js");
const voxText = require("./voxText.js");

// What this game has for a quest to use (qdl/check.js, words). Its acts are what is reported here (Reports.words, reports.js).
const WORDS = {
    things: [],
    states: [{ name: "life", of: ["person", "creature"], ask: "fate", means: { null: ["alive"], killed: ["dead"], subdued: ["other", "alive"] } }]
};

// Who and what fills each quest's parts. people(town): each picked from whoever lives here (town.person), the hardest to
// find first; no one is named. world(town, people): the rest, found or made, { part: { id, name } }; what it says is so
// from then on is told to the town (town.known).
const PLAYABLE = {
    bori: {
        people(town) {
            const guard = town.person("guard", "a guard of the town", p => p.jobType.id === "guard");
            const bori = town.person("bori", "grown and of the town, their father dead, not known to read, and needed by no other quest", p => p.father && p.father.isDead && !town.reads(p) && !town.needed(p));
            return { bori, guard, neighbor: town.person("neighbor", "anyone else grown, of the town", () => true), father: bori.father };
        },
        world(town, { bori, father }) {
            const name = town.name(bori), lair = town.near();
            const beast = town.make("beast", { type: "group", what: { name: "the beast", who: "a great snake of the water, old and thick as a mast, that comes ashore by night and that no arrow has stopped.", kind: town.creature("beast", "water snake"), difficulty: "hard", many: false, culture: null, wants: "To feed, and to be left alone." }, where: { area: lair.id } });
            const note = town.make("note", { type: "thing", what: { name: "a note", kind: town.itemKind("note"), words: town.quest.texts.note }, where: { holder: bori.id } });
            const bow = town.make("bow", { type: "thing", what: { name: `${name}'s bow`, kind: town.itemKind("bow") }, where: { holder: bori.id } });
            town.purse(bori); // the salt they offer is theirs
            town.known(bori, `${town.name(father)}, father of ${name}, was killed by the beast, a great snake that lives in the water of ${lair.name}.`);
            return { beast: { id: beast, name: "the beast" }, note: { id: note, name: "the note" }, bow: { id: bow, name: "the bow" }, shutters: { id: bori.household.id, name: `the home of ${name}` } };
        }
    },
    blackWell: {
        people(town) {
            const hermit = town.person("hermit", "grown and of the town, needed by no other quest; one who lives alone, if anyone does", p => !town.needed(p), p => p.household.memberList.filter(x => x.isAlive).length === 1);
            return { hermit, neighbor: town.person("neighbor", "anyone else grown, of the town", () => true) };
        },
        world(town, { hermit }) {
            const well = town.spot("well", "an old well, its water black", hermit.household.id);
            town.known(hermit, `The old well by the home of ${town.name(hermit)} is the black well. Who drinks its black water sees in the dark ever after, and is the weaker for it, for good.`);
            return { well: { id: well, name: "the black well" } };
        }
    }
};

// What a quest's abilities bring, as reads (vox's own reader, voxText.js) says: { is, kept }, kept as the game keeps it: { text, things: name ->
// the item kind it is like, gives }; or null for a quest that brings nothing.
function broughtBy(quest, reads) {
    if (quest.abilities === null) return null;
    const is = reads(quest.abilities), fail = why => { throw new Error(`questHost: the quest ${quest.name}'s abilities: ${why}`); };
    if (is.wrong) fail(is.wrong);
    if (is.things.length && !is.like) fail(`${is.things.join(", ")}: vox's checker doesn't say yet what a new thing is like, so the town can't make one ("vox needs.md", 28 Dec 2026)`);
    const things = Object.fromEntries(is.things.map(name => [name, is.like[name] || fail(`vox's checker doesn't say what ${name} is like`)]));
    return { is, kept: { text: quest.abilities, things, gives: is.gives } };
}
const inWords = name => name.replace(/[A-Z]/g, c => ` ${c.toLowerCase()}`); // emberClub: ember club
const long = lasts => lasts === null ? "" : lasts === "good" ? ", for good" : lasts % 60 ? `, for ${lasts} seconds` : `, for ${lasts / 60} minute${lasts > 60 ? "s" : ""}`;

// The town, as a quest's parts are filled from it. quest: read (Qdl.read); own: its own things, name -> the item kind each is like;
// creatures: the names of its own creatures.
function Town(world, M, quest, own = {}, creatures = []) {
    const v = world.verbs, taken = new Set(), facts = [], jobs = M.MindTables.jobGroups;
    const taught = M.MindTables.events.find(e => e.id === "taught"); // who learned their letters, or taught someone theirs
    if (!taught || !taught.reason || !taught.otherReason) throw new Error('questHost: mindTables.js has no life event "taught", by which someone is known to read');
    const letters = taught.text.split(" {")[0];
    const grown = world.home.personList.list.filter(p => p.isAlive && p !== world.player && p.age >= 18 && !p.visit && !p.hireling && !p.offStage);
    const fail = why => { throw new Error(`questHost: the quest ${quest.name}: ${why}`); };
    return {
        quest,
        // rather: whom to pick, of those who fit, when there is one (none: the first).
        person(part, asks, fits, rather = () => true) {
            const all = grown.filter(p => !taken.has(p) && fits(p)), p = all.find(rather) || all[0];
            if (!p) fail(`nobody in town can play ${part}: ${asks}`);
            taken.add(p);
            return p;
        },
        reads: p => jobs.learned.includes(p.jobType.id) || jobs.clergy.includes(p.jobType.id) || p.mind.backstory.events.some(e => e.text.startsWith(letters))
            || Object.values(p.mind.relationships).some(r => r.reasons.includes(taught.reason) || r.reasons.includes(taught.otherReason)),
        needed: p => world.plot().has(p.id),
        name: p => v.name(p.id),
        near() { const from = world.area(world.homeArea).from; return from ? world.area(from) : fail("the town opens off no other Area, so there is nowhere for its beast"); },
        // The quest's own creature by the part's name, if its text brings one; else that kind of vox's.
        creature: (part, kind) => creatures.includes(part) ? `${part}@${quest.name}` : M.VoxNatures()[kind] ? kind : fail(`vox has no creature "${kind}" (vox/tools/natures.js)`),
        // One of the quest's own is an item kind of the sim's from here on, as the one it's like is but for its name.
        itemKind(kind) {
            if (!own[kind]) return world.itemKinds[kind] ? kind : fail(`neither vox nor itemKinds.json has an item kind "${kind}"`);
            const id = `${kind}@${quest.name}`, like = world.itemKinds[own[kind]];
            if (!like) fail(`its own ${kind} is like "${own[kind]}", and neither vox nor itemKinds.json has such an item kind`);
            world.itemKinds[id] = { ...like, id, name: inWords(kind) };
            return id;
        },
        // A spot in the open of the town, by a building of it. Returns its id.
        spot(part, words, by) { const id = `${quest.name}${part[0].toUpperCase()}${part.slice(1)}`; v.makeSpot(id, world.homeArea, words, undefined, by); return id; },
        // Promised to the world by the quest (staging.js), and real at once where the traveller is. Returns its id.
        make: (part, rec) => M.Staging.stage(world, { ...rec, id: `${quest.name}.${part}`, why: { by: `the quest ${quest.name}` } }).id,
        // Enough salt for the most that one reply pays.
        purse(p) { const most = Math.max(...quest.rules.flatMap(r => r.says).flatMap(s => s.replies).flatMap(r => r.does).map(d => d.pay || 0)); p.salt = Math.max(p.salt, most); }, // pay: most deeds pay nothing
        known: (p, fact) => { facts.push({ about: p.id, fact }); }, // told to the town once the quest has begun (begin)
        facts
    };
}

// What the page can't show yet, in a quest: loud when it begins, never left out of the play unsaid.
function unshown(quest) {
    for (const r of quest.rules) {
        const what = r.scene ? "a scene" : r.crumbs.some(c => c.kind === "hook") ? "a hook" : r.crumbs.some(c => c.does.length) ? "a breadcrumb that does something" : r.ons.some(o => o.does.some(d => d.read || d.say || d.bestow)) ? 'an "on" that shows words or gives a gift' : null;
        if (what) throw new Error(`questHost: the quest ${quest.name}, line ${r.line}: ${what}, which the talk page can't show yet`);
    }
}

// reads: what reads a quest's abilities: vox (voxText.js), or a test's stand-in for it.
function QuestHost(chat, reads = voxText.reads) {
    if (!chat.quest) return null;
    const M = chat.model, world = chat.world, v = world.verbs, parts = PLAYABLE[chat.quest];
    if (!parts) throw new Error(`questHost: no parts are written for the quest "${chat.quest}" (${Object.keys(PLAYABLE).join(", ")})`);
    if (chat.resumed && !world.qdl) throw new Error(`questHost: the saved game has no quest ${chat.quest} in it: start a new game (/newgame)`);
    const { Qdl, QuestEngine } = loader.load();
    const me = world.player.id;
    const thing = id => { const t = world.itemList.find(x => x.id === id) || world.goneList.find(x => x.id === id); if (!t) throw new Error(`questHost: no thing "${id}" in the sim`); return t; }; // there, or gone for good
    const nameOf = id => thing(id).name;

    // The engine's two doors. did: what it has done since run began, in words, as the one who did it.
    let did = [];
    const act = (verb, args, words) => {
        const r = M.Verbs.call(world, verb, args, { role: "sim", quest: chat.quest });
        if (!r.ok) throw new Error(`play: the sim refuses: ${r.refused}`);
        did.push(words);
    };
    const DO = {
        pay: ({ from, to, amount }) => act("pay", { from, to, amount }, `pays you ${M.Canon.salt(amount)}`),
        give: ({ from, to, thing }) => act("give", { from, to, thing }, `gives you ${nameOf(thing)}`),
        feel: ({ who, about, by, why }) => act("feel", { who, about, by, why }, `${v.name(who)} feels ${by > 0 ? "warmer" : "colder"} toward you`),
        bestow: ({ who, to, what, quest }) => act("bestow", { who, to, what, quest }, `gives you ${inWords(what)}${long(world.qdl.texts[quest].gives.find(g => g.name === what).lasts)}`) // by whoever is spoken to: any other way is refused at the start (unshown)
    };
    const doors = {
        words: { acts: M.Reports.words, ...WORDS }, player: me,
        ask: (question, { who }) => v[question](who),
        do: (what, args) => { if (!DO[what]) throw new Error(`questHost: the sim has no way to ${what} for a quest yet`); DO[what](args); }
    };
    const engine = () => { if (!world.qdl) throw new Error("questHost: no quest has begun"); const e = new QuestEngine(doors); e.load(world.qdl.saved); return e; };
    // The quest as it is now, into the sim, with what the verbs hold to while it goes on (verbs.js: neededBy, and pay).
    // texts: what each quest brings of its own (broughtBy, kept), as it began.
    function keep(e, texts) {
        const s = e.shows();
        world.qdl = {
            name: chat.quest, saved: e.save(), texts,
            things: Object.fromEntries(s.plot.map(t => [t.id, `${nameOf(t.id)} can't be lost, sold or given away while a quest needs it`])),
            payers: Object.fromEntries(s.people.map(p => [p.who, `what ${v.name(p.who)} owes the traveller is paid when the traveller answers their set words, by the Quest button, and not in talk`]))
        };
    }
    function run(f) {
        did = [];
        const e = engine(), out = f(e);
        keep(e, world.qdl.texts);
        return out;
    }
    // Where someone or something is, for the Compass: its name, and its Area.
    function whereIs(id) {
        const p = world.personAnywhere(id, true), r = world.register[id];
        if (!p && !r) throw new Error(`questHost: the Compass points at "${id}", who is no one and nothing promised`);
        if (r && r.type === "thing" && r.real && thing(id).gone) return { words: `${r.what.name}, gone for good`, area: null };
        const at = p ? null : M.Staging.where(world, id);
        const a = world.area(p ? world.areaOf(p) : at.area || world.areaOf(world.find(at.holder)));
        return { words: `${p ? v.name(id) : r.what.name}, ${a.id === world.currentArea ? "here" : `in ${a.name} (${a.kind})`}`, area: a.id };
    }

    return {
        begin() {
            if (world.qdl) throw new Error(`questHost: the quest ${world.qdl.name} has begun already`);
            const quest = Qdl.read(loader.quest(chat.quest));
            unshown(quest);
            const brought = broughtBy(quest, reads);
            const town = Town(world, M, quest, ...(brought ? [brought.kept.things, brought.is.creatures] : [])), people = parts.people(town), rest = parts.world(town, people);
            const cast = { ...Object.fromEntries(Object.entries(people).map(([part, p]) => [part, { id: p.id, name: v.name(p.id) }])), ...rest };
            const e = new QuestEngine(doors);
            e.start(quest, cast, brought && brought.is);
            keep(e, { [quest.name]: brought && brought.kept });
            town.facts.forEach(f => chat.deed(f.about, f.fact)); // true for everyone from now on (tools/chat.js)
            chat.save(); // begun, whatever is asked of the page next
        },
        shows() {
            const s = engine().shows(), isPerson = id => !!world.personAnywhere(id, true);
            const areaOf = id => { const spot = world.siteList.find(x => x.id === id), h = world.communities.flatMap(c => c.householdList.list.map(h => ({ h, at: c.areaId }))).find(x => x.h.id === id); if (!spot && !h) throw new Error(`questHost: a breadcrumb at "${id}", which is neither someone, a home nor a spot`); return spot ? spot.area : h.at; };
            return {
                journal: s.journal.map(({ line, over }) => ({ line, over })),
                compass: s.compass.map(c => c.to === null ? { words: "no marker", area: null } : whereIs(c.to)),
                people: s.people.map(({ who, line, greet, goesOn, button, replies }) => ({ who, line, greet, goesOn, button, replies })),
                heard: s.crumbs.filter(c => isPerson(c.from)).map(c => ({ who: c.from, line: c.line })),
                seen: s.crumbs.filter(c => !isPerson(c.from) && areaOf(c.from) === world.currentArea).map(c => c.line),
                near: world.area(world.homeArea).from
            };
        },
        pick(id) {
            const once = run(e => e.pick(id));
            return { once: once.map(o => o.read ? { read: o.read, name: o.name } : { who: o.who, say: o.say }), did };
        },
        happened: report => { run(e => e.happened(report)); },
        check: () => run(() => null),
        matter(id) {
            const p = engine().shows().people.find(x => x.who === id);
            if (!p) return ""; // most people have nothing to do with it
            return `There is a matter between you and the traveller, told in set words: whatever was said of it is in the conversation. Where it stands, in your words: "${p.line}"\nThe traveller answers it with a button of their own, and anything owed, paid or handed over for it goes that way. Talk of it freely and truly, but here you pay, give, take and promise nothing for it: if they ask, say you'll settle it when they answer you.`;
        }
    };
}

module.exports = { QuestHost, PLAYABLE, Town };

if (require.main === module && process.argv.includes("--test")) {
    const os = require("os");
    const fake = require("./fakeModels.js");
    fake.pauses = false;
    const { Chat } = require("./chat.js");
    const { Play } = require("./play.js");
    const file = path.join(os.tmpdir(), `community-questhost-test-${process.pid}.json`), planRoot = path.join(os.tmpdir(), "community-questhost-test-plans");
    let n = 0, bad = 0, calls = 0;
    const ok = (cond, what) => { n++; if (!cond) { bad++; console.log(`FAIL ${what}`); } };
    const refuses = async (f, re, what) => { try { await f(); ok(false, `${what}: not refused`); } catch (e) { ok(re.test(e.message), `${what}: refused, but "${e.message}"`); } };
    // The stand-in models, each call counted: the quest's own words never make one.
    const models = { ...fake, game: file, ask: (...a) => { calls++; return fake.ask(...a); }, Actor: () => { const a = fake.Actor(); return { ...a, send: (...x) => { calls++; return a.send(...x); } }; } };
    // A game of Bori's quest, or another's, and what a player does in it.
    function game(opts = { newGame: true }, name = "bori") {
        const chat = Chat(11, models, { ...opts, quest: name }), play = Play(chat, { planRoot }), world = chat.world;
        const quest = () => play.view().quest, giver = quest().people.length ? quest().people[0].who : null, beast = "TheNote.beast", bow = "TheNote.bow";
        const lair = world.area(world.homeArea).from;
        const g = {
            chat, play, world, quest, giver, beast, bow, lair, line: () => (quest().people.find(p => p.who === giver) || { line: null }).line,
            say(reply) { const p = quest().people.find(x => x.who === giver), r = p && p.replies.find(x => x.say === reply); if (!r) throw new Error(`no reply "${reply}" to "${p && p.line}"`); return play.pick(giver, r.id); },
            hunt: async (tool = null) => { await play.act({ act: "travel", to: lair }); await play.act({ act: "fight", target: beast, outcome: "kill", with: tool }); await play.act({ act: "travel", to: world.homeArea }); },
            salt: () => world.player.salt, journal: () => quest().journal.map(j => `${j.over || "now"}: ${j.line}`).join("; ")
        };
        return g;
    }
    (async () => {
        // Yes, with the bow.
        let g = game();
        const name = g.play.view().talk.find(p => p.id === g.giver).name, view = g.play.view();
        ok(g.line() === "Can you read? I can't. What does this note say?" && g.quest().people[0].greet && g.journal() === "", "it begins: they speak first, and the Journal has nothing");
        ok(g.quest().heard.length === 2 && g.quest().heard.every(h => h.line.startsWith(name) && h.who !== g.giver) && g.quest().seen.join() === `${name}'s shutters are closed at noon.`, "two people and a house lead to them, by their own name");
        ok(view.travel.some(a => a.id === g.lair) && !view.quests.length && !view.topics.length, "the place the town opens off is known, and there are no AI-written quests");
        const again = game({});
        ok(again.chat.resumed && again.line() === g.line() && again.world.said.facts.length === g.world.said.facts.length, "closed before anything was said: it is there again");
        let r = g.say("Let me see.");
        ok(r.once.length === 1 && r.once[0].read === "It came again last night. No arrow stops it. Stay away from the water." && /killed my father/.test(g.line()) && r.view.quest.people[0].goesOn, "the note is read, and they go on");
        g.say("I'll kill it.");
        ok(g.journal() === "now: Kill the beast." && g.quest().compass.length === 1 && g.quest().compass[0].area === g.lair && g.quest().compass[0].words.startsWith("the beast, in "), "the Journal and the Compass");
        // The bow is theirs to lend, and nobody else's to take, till it is lent; then it can't be lost.
        await refuses(() => g.play.act({ act: "acquire", thing: g.bow, how: "steal" }), /can't be lost/, "the bow stolen before it is lent");
        ok(/can't be lost/.test((await g.play.enact(g.giver, [{ by: "you", verb: "give", thing: g.bow }])).refused || ""), "the bow handed over in talk");
        r = g.say("I'll take it.");
        ok(r.did.join() === `gives you ${name}'s bow` && g.world.find(g.bow).holder === g.world.player && g.line() === "Is it dead yet?" && !g.quest().people[0].goesOn, "the bow is given, and they don't ask at once if it's dead");
        await refuses(() => g.play.act({ act: "drop", thing: g.bow }), /can't be lost/, "the bow dropped");
        ok(g.play.offered(g.giver, [{ say: "Here.", does: { verb: "give", thing: g.bow } }])[0].refused, "the bow given away");
        // Typed talk in between is ordinary talk: told how things stand, and it settles nothing.
        const before = calls;
        ok(before === 0, `not one call to a model for the quest's own words (${before})`);
        const t = await g.chat.turn(g.giver, [], "It's dead. Pay me.", null, {});
        await t.keeping;
        ok(calls > before && /told in set words/.test(g.chat.contextFor(g.giver).traveller) && !/told in set words/.test(g.chat.contextFor(g.quest().heard.length ? g.quest().heard[0].who : g.chat.people().find(p => p.id !== g.giver).id).traveller), "typed talk goes to the model, and only the one with the quest is told of it");
        const salt = g.salt();
        ok(/paid when the traveller answers/.test((await g.play.enact(g.giver, [{ by: "you", verb: "pay", amount: 20 }])).refused || "") && g.salt() === salt, "talked into paying early: the sim refuses, or they'd pay twice");
        ok(!(await g.play.enact(g.giver, [{ by: "traveller", verb: "pay", amount: 1 }])).refused, "the traveller can still pay them");
        // Saved in the middle, and taken up again.
        g.chat.save();
        const was = JSON.stringify(g.quest());
        g = game({});
        ok(g.chat.resumed && JSON.stringify(g.quest()) === was && g.world.find(g.bow).holder === g.world.player, "saved and taken up again: all as it was");
        await refuses(() => g.play.act({ act: "fight", target: g.beast, outcome: "kill", with: "TheNote.note" }), /no weapon/, "a kill with what isn't a carried weapon");
        ok(g.play.view().weapons.map(w => w.id).join() === g.bow, "the bow is a weapon to kill with");
        await g.hunt(g.bow);
        ok(g.journal() === "now: Tell " + name + " the beast is dead." && g.quest().compass[0].words === `${name}, here` && g.quest().people[0].greet && g.line() === "Is it dead?", "the beast dead: go back, and they ask as you come up");
        const purse = g.salt();
        const mark = g.play.mark(), reply = g.quest().people[0].replies;
        ok(reply.length === 1 && reply[0].say === "Your bow killed it.", "killed with the bow: only that to say");
        r = g.say("Your bow killed it.");
        ok(r.did.join() === "pays you 40 salt" && g.salt() === purse + 40 && g.journal() === `done: ${name} paid you.` && !g.quest().people.length && !g.quest().compass.length, "paid double, and it's over");
        ok(!g.world.qdl.things[g.bow] && !g.chat.contextFor(g.giver).traveller.includes("set words"), "over: the bow is any bow, and they have nothing more to be told");
        // /undo puts it all back.
        await g.play.undo(mark);
        ok(g.salt() === purse && g.line() === "Is it dead?", "/undo: not paid, and asked again");
        g.say("Your bow killed it.");
        ok(g.salt() === purse + 40, "and paid again, once");
        await refuses(() => g.play.pick(g.giver, "TheNote/8/reply0.0"), /no such question/, "a reply given twice");

        // No, then yes, with your own.
        g = game();
        calls = 0;
        g.say("Not now."); g.say("Let me see."); g.say("No.");
        ok(g.line() === "The beast still lives. Will you kill it?" && g.quest().people[0].greet && g.journal() === "", "no: asked again next time, and nothing in the Journal");
        g.say("No."); g.say("I'll kill it."); g.say("I'll use my own.");
        ok(g.world.find(g.bow).holder.id === g.giver, "your own: the bow stays theirs");
        await g.hunt();
        const mine = g.salt();
        g.say("It's dead.");
        ok(g.salt() === mine + 20 && g.journal() === `done: ${name} paid you.`, "paid 20");

        // Lent the bow, and killed with your own.
        g = game();
        g.say("Let me see."); g.say("I'll kill it."); g.say("I'll take it.");
        await g.hunt();
        ok(g.quest().people[0].replies.map(x => x.say).join() === "It's dead.", "killed with your own, the bow in your pack: the plain pay");

        // The beast dead before you meet them; beaten only, it still lives.
        g = game();
        await g.play.act({ act: "travel", to: g.lair });
        await g.play.act({ act: "fight", target: g.beast, outcome: "subdue" });
        ok(g.line() === "Can you read? I can't. What does this note say?", "beaten, not dead: nothing changes");
        await g.play.act({ act: "fight", target: g.beast, outcome: "kill" });
        await g.play.act({ act: "travel", to: g.world.homeArea });
        ok(g.journal() === "", "dead before you meet them: nothing in the Journal");
        g.say("Let me see.");
        const first = g.salt();
        ok(g.line() === "That beast killed my father." && g.quest().people[0].goesOn, "the short talk");
        g.say("I killed it.");
        ok(g.salt() === first + 20 && g.journal() === `done: ${name} paid you.`, "and the pay");

        // The one who asks, dead: before you met, and after you said yes.
        g = game();
        await g.play.act({ act: "fight", target: g.giver, outcome: "kill" });
        ok(!g.quest().journal.length && !g.quest().people.length && !g.quest().heard.length && !g.quest().seen.length, "dead before you met: never mentioned");
        g = game();
        g.say("Let me see."); g.say("I'll kill it.");
        await g.play.act({ act: "fight", target: g.giver, outcome: "kill" });
        ok(g.journal() === `fail: ${name} is dead.` && !g.quest().compass.length, "dead after you said yes: failed, and the Journal says why");
        // What the game tells (happened; reports.js; plan-reports.md): the beast dead by anyone's hand or no one's, and its things gone.
        const told = (g, word, on, more = {}) => { const { day, hour } = g.world.verbs.time(); return g.play.act({ act: "happened", game: true, report: { word, by: null, on, with: null, how: null, n: 1, area: g.lair, time: { day, hour }, left: null, ...more } }); };
        const noun = (uid, kind, x = kind) => ({ id: 7, uid, kind, name: x }), you = g => noun(g.world.player.id, "human", "you");
        const killed = async (said, more, reply) => { // Bori said yes and lent the bow; then the beast dies so
            g = game();
            g.say("Let me see."); g.say("I'll kill it."); g.say("I'll take it.");
            await told(g, "kill", noun(g.beast, "water snake", "the beast"), { left: 0, ...more(g) });
            ok(g.quest().people[0].line === "Is it dead?" && g.quest().people[0].replies.map(x => x.say).join() === reply, `the beast told dead ${said}: "${reply}"`);
        };
        await killed("by the traveller, with the bow", g => ({ by: you(g), with: noun(g.bow, "bow") }), "Your bow killed it.");
        const pay = g.salt();
        g.say("Your bow killed it.");
        ok(g.salt() === pay + 40, "and paid double, as on the menu");
        await killed("by another, with a bow of theirs", g => ({ by: noun(g.quest().heard.length ? g.quest().heard[0].who : g.play.view().talk.find(p => p.id !== g.giver).id, "human"), with: noun(null, "bow") }), "It's dead.");
        await killed("by a fall", () => ({ how: "fall" }), "It's dead.");
        ok(!g.world.playerRecord.deeds.some(d => /fought|killed/.test(d.text)), "a fall is no deed of the traveller's");
        g = game();
        await told(g, "kill", noun(null, "giant rat"), { by: you(g) });
        await told(g, "make", noun(null, "gold ore"), { by: you(g), how: "dug", n: 2 });
        ok(g.line() === "Can you read? I can't. What does this note say?" && g.journal() === "", "what is no matter of the quest's is heard, and changes nothing");
        // The bow burned before it is lent: it can't be handed over, saying why, and the quest can still be done.
        g.say("Let me see."); g.say("I'll kill it.");
        await told(g, "destroy", noun(g.bow, "bow"), { how: "burned", area: g.world.homeArea });
        await refuses(() => g.say("I'll take it."), /gone for good: destroyed \(burned\)/, "the bow lent, burned");
        g.say("I'll use my own.");
        await g.hunt();
        g.say("It's dead.");
        ok(g.journal() === `done: ${name} paid you.`, "the bow burned before it is lent: done with your own");
        // Burned once lent.
        g = game();
        g.say("Let me see."); g.say("I'll kill it."); g.say("I'll take it.");
        await told(g, "destroy", noun(g.bow, "bow"), { how: "melted" });
        ok(!g.play.view().carrying.length && !g.play.view().weapons.length && g.journal() === "now: Kill the beast.", "the bow lent, and melted: no longer carried, and the quest goes on");
        const q = g.world.qdl.saved.quests.TheNote, rule = q.quest.rules[q.rule], led = rule.compass;
        rule.compass = "bow"; // as a quest that sends you to it would
        ok(g.quest().compass[0].words === `${name}'s bow, gone for good` && g.quest().compass[0].area === null, "the Compass, sent to it, says it is gone");
        rule.compass = led;
        g.chat.save();
        g = game({});
        await g.hunt();
        ok(g.quest().people[0].replies.map(x => x.say).join() === "It's dead.", "saved, taken up again, and killed with your own");
        // The black well: what a quest brings of its own, and a gift by its name (plan-abilities.md), vox's own checker reading it.
        const { SimDoor } = require("./simDoor.js"), asked = (g, verb, args) => { const d = SimDoor(g.chat, g.play); return d.ask({ game: d.game(), asks: [{ verb, args }] }).answers[0]; };
        const wellText = loader.quest("blackWell");
        g = game({ newGame: true }, "blackWell");
        const hermit = g.world.find(g.giver), its = g.play.view().talk.find(p => p.id === g.giver).name;
        ok(g.line() === "Drink from the well, and you'll see in the dark. You'll be weaker, for good." && g.quest().heard.length === 1 && g.quest().heard[0].line.startsWith(its) && g.quest().seen.join() === `Black water stands, still, by ${its}'s door.`, "the well's quest begins: someone and the well itself lead to whoever has it");
        const spot = asked(g, "places", { area: g.world.homeArea }).find(p => p.words === "an old well, its water black");
        ok(spot && spot.kind === "spot" && spot.by === hermit.household.id, "the well is a real spot, by their home");
        const text = asked(g, "abilities", { owner: "BlackWell" }), fileLines = wellText.split("\n");
        ok(text.split("\n").every((l, i) => !l.trim() || fileLines[i].includes(l.trim())) && text.includes("gives nightEyes"), "the game asks for its text through the door: whole, each line where it is in the file");
        ok(asked(g, "abilities", { owner: g.giver }) === null, "of a person: none");
        const untouched = g.play.mark();
        r = g.say("I'll drink.");
        const gift = g.world.verbLog.filter(e => e.verb === "bestow");
        ok(r.did.join() === "gives you night eyes, for good" && g.journal() === "done: You drank from the black well." && gift.length === 1 && !gift[0].refused && JSON.stringify(gift[0].args) === JSON.stringify({ who: g.giver, to: g.world.player.id, what: "nightEyes", quest: "BlackWell" }), "the gift is given by its name, once");
        ok(g.world.playerRecord.deeds.some(d => d.text.endsWith(`${its} gives the traveller night eyes, for good.`)), "and is told of as a payment is");
        await g.play.undo(untouched);
        ok(g.quest().people.length === 1 && !g.world.verbLog.some(e => e.verb === "bestow" && !e.refused), "/undo: not given, and asked again");
        g.say("I'll drink.");
        g.chat.save();
        g = game({}, "blackWell");
        ok(g.chat.resumed && g.journal() === "done: You drank from the black well." && asked(g, "abilities", { owner: "BlackWell" }) === text, "over, saved and taken up again: the text is still there to ask for");
        g = game({ newGame: true }, "blackWell");
        r = g.say("No.");
        ok(!r.did.length && g.journal() === "done: You left the black well alone.", "no: nothing given");
        // A text vox can't take never begins; nor does a quest that would give a gift where the page can't show it.
        const { quest: ours } = loader, altered = async (name, change, f) => { loader.quest = n => n === name ? change(ours(n)) : ours(n); try { return await f(); } finally { loader.quest = ours; } };
        const line = fileLines.findIndex(l => l.includes("gives nightEyes")) + 1;
        await altered("blackWell", src => src.replace("hpMore", "hpMoar"), () => refuses(() => game({ newGame: true }, "blackWell"), new RegExp(`BlackWell's abilities: line ${line}: no stat "hpMoar"`), "a mistake in its abilities, in vox's words, on its line"));
        await altered("blackWell", src => src.replace("give nightEyes", "give owlEyes"), () => refuses(() => game({ newGame: true }, "blackWell"), /the abilities give no "owlEyes"/, "a gift it doesn't have"));
        await altered("blackWell", src => src.replace("    greet\n", "    on kill neighbor { give nightEyes; drink = drunk }\n    greet\n"), () => refuses(() => game({ newGame: true }, "blackWell"), /shows words or gives a gift, which the talk page can't show/, "a gift by something done"));
        // A thing of the quest's own: Bori's bow, like a club. Vox's checker is stood in for, till it says what a new thing is like.
        const real = voxText.reads("thing emberClub like warHammer { while held { darkSight 4 } }");
        ok(real.things.join() === "emberClub" && (!real.like || real.like.emberClub === "war hammer"), `vox's own checker, of a thing: ${JSON.stringify(real)}`);
        if (!real.like) console.log("     (vox's checker doesn't say yet what a new thing is like: a quest with one is refused in the town)");
        const brings = like => () => ({ things: ["bow"], conditions: [], gives: [], ...(like ? { like: { bow: like } } : {}) }), kinds = g.world.itemKinds;
        await altered("bori", src => src.replace("  // what the world decides", "  abilities { thing bow like club { when strikes, 1 in 3 { burning for 4s } } }\n\n  // what the world decides"), async () => {
            const begun = reads => { const chat = Chat(11, models, { newGame: true, quest: "bori" }); Object.assign(chat.world.itemKinds, kinds); QuestHost(chat, reads).begin(); return chat; };
            await refuses(() => begun(brings(null)), /doesn't say yet what a new thing is like/, "a thing of its own, and vox not saying what it is like");
            await refuses(() => begun(brings("moon club")), /neither vox nor itemKinds.json has such an item kind/, "a thing like nothing there is");
            begun(brings("club"));
        });
        g = game({});
        g.say("Let me see."); g.say("I'll kill it."); g.say("I'll take it.");
        ok(g.play.view().weapons.map(w => w.id).join() === g.bow && g.world.itemKinds["bow@TheNote"].use === "weapon" && g.world.itemKinds["bow@TheNote"].name === "bow", "a thing of its own: a weapon, as what it is like is");
        await g.hunt(g.bow);
        g.say("Your bow killed it.");
        await g.play.act({ act: "drop", thing: g.bow });
        const dropped = asked(g, "staged", { area: g.world.homeArea }).find(x => x.uid === g.bow);
        ok(dropped && dropped.kind === "bow@TheNote" && asked(g, "abilities", { owner: dropped.kind.split("@")[1] }).includes("thing bow like club"), "and the game is told it by its name and its quest, and has its text, the quest over");
        // A creature of the quest's own: Bori's beast, like a water snake (plan-new-creatures.md). Vox reads its text, or a stand-in for it till it can.
        const { reads, vox } = voxText.tested(), row = '  abilities {\n    creature beast like waterSnake { looks "a snake as thick as a mast"; hp 9; relentless; resists stab }\n  }\n\n';
        if (vox) console.log(`     (vox can't read a creature yet, "${vox}": a stand-in reads it here)`);
        await altered("bori", src => src.replace("  // what the world decides", row + "  // what the world decides"), async () => {
            if (vox) await refuses(() => game(), /TheNote's abilities: line \d+: "creature" begins nothing here/, "a creature of its own, which vox can't read yet");
            const chat = Chat(11, models, { newGame: true, quest: "bori" });
            Object.assign(chat.world.itemKinds, kinds);
            QuestHost(chat, reads).begin();
        });
        g = game({});
        const beastNow = () => asked(g, "staged", { area: g.lair }).find(x => x.uid === g.beast);
        ok(beastNow().kind === "beast@TheNote" && beastNow().newKind === null && asked(g, "abilities", { owner: "TheNote" }).trim() === row.trim().slice("abilities {".length, -1).trim(), "a creature of its own: the game is told it by its name and its quest, and has its text");
        g.say("Let me see."); g.say("I'll kill it."); g.say("I'll take it.");
        await g.play.act({ act: "travel", to: g.lair });
        ok(g.play.view().fight.find(x => x.id === g.beast).job === "a beast", "the menu calls it a beast, never whose it is");
        await g.play.act({ act: "fight", target: g.beast, outcome: "kill", with: g.bow });
        await g.play.act({ act: "travel", to: g.world.homeArea });
        ok(!beastNow() && g.line() === "Is it dead?" && g.say("Your bow killed it.").did.join() === "pays you 40 salt", "killed with the bow, and paid double, as a plain water snake is");
        g.chat.save();
        g = game({});
        ok(g.journal().startsWith("done: ") && asked(g, "abilities", { owner: "TheNote" }).includes("creature beast like waterSnake"), "over, saved and taken up again: its text is still there to ask for");
        // A game saved before a quest could bring anything (28 Dec 2026).
        g = game();
        g.say("Let me see.");
        g.chat.save();
        const older = file.replace(/\.json$/, "-bori.json"), save = JSON.parse(fs.readFileSync(older, "utf8"));
        let cut = 0;
        const strip = x => { if (!x || typeof x !== "object") return; if (x.texts && x.payers) { delete x.texts; cut++; } if (x.rules && "abilities" in x) { delete x.abilities; cut++; } Object.values(x).forEach(strip); };
        strip(save);
        fs.writeFileSync(older, JSON.stringify(save));
        g = game({});
        ok(cut === 2 && asked(g, "abilities", { owner: "TheNote" }) === null && g.say("I'll kill it.").view && g.journal() === "now: Kill the beast.", `a game saved before it opens, and goes on (${cut} parts taken out)`);
        ok(calls === 0, `not one call to a model in all of these (${calls})`);

        // A game without the AI-written quests is the same town; one with them has them all.
        const plain = Play(Chat(11, models, { newGame: true }), { planRoot }), town = w => w.home.personList.list.filter(p => p !== w.player).map(p => `${p.id} ${p.jobType.id} ${p.age}`).join();
        const w1 = plain.view(), whole = Chat(11, models, { newGame: true }).world;
        ok(w1.quest === null && w1.quests.length > 0 && !w1.weapons.length && !w1.travel.some(a => a.id === g.lair) && whole.qdl === null, "a game with the AI-written quests: as before, and none of this");
        ok(town(whole) === town(game().world) && !Object.values(game().world.register).some(r => Number.isInteger(r.why.card)) && Object.keys(game().world.areaHash).length < Object.keys(whole.areaHash).length, "without them: the same people, and none of the cards' people, things or Areas");
        await refuses(() => plain.pick(g.giver, "TheNote/2/reply0.0"), /no quest of the quest language/, "a reply in a game with no such quest");
        await refuses(() => Chat(11, models, { newGame: true, quest: "nobody" }) && Play(Chat(11, models, { newGame: true, quest: "nobody" }), { planRoot }), /no parts are written/, "a quest with no parts written");

        // Who plays whom, in other towns: whoever they are, they fit.
        const { Qdl } = loader.load(), M = g.chat.model, quest = Qdl.read(loader.quest("bori")), TOWNS = 24;
        const cast = Array.from({ length: TOWNS }, (_, i) => {
            const { world } = new M.Sim({ population: 14, clockRate: 1, seed: i + 1, testCast: false, story: false });
            return { world, ...PLAYABLE.bori.people(Town(world, M, quest)) };
        });
        ok(cast.every(c => c.bori.father === c.father && c.father.isDead && c.bori.age >= 18 && c.bori.isAlive && new Set([c.bori, c.guard, c.neighbor]).size === 3 && c.guard.jobType.id === "guard" && !c.world.plot().has(c.bori.id)), `the parts filled in ${TOWNS} other towns, each by someone who fits`);
        const wellQuest = Qdl.read(ours("blackWell")), alone = p => p.household.memberList.filter(x => x.isAlive).length === 1;
        ok(cast.every(c => { const { hermit, neighbor } = PLAYABLE.blackWell.people(Town(c.world, M, wellQuest)); return hermit !== neighbor && [hermit, neighbor].every(p => p.isAlive && p.age >= 18) && !c.world.plot().has(hermit.id) && (alone(hermit) || !c.world.home.personList.list.some(p => p.isAlive && p !== c.world.player && p.age >= 18 && !p.visit && !p.hireling && !p.offStage && !c.world.plot().has(p.id) && alone(p))); }), "and the well's, by one who lives alone where anyone does");
        const nobody = Town(cast[0].world, M, quest);
        await refuses(() => nobody.person("bori", "a dragon", () => false), /nobody in town can play bori: a dragon/, "nobody who fits");
        await refuses(() => unshown(Qdl.read(loader.quest("shield"))), /a hook, which the talk page can't show|a scene, which the talk page can't show/, "a quest with a scene or a hook");
        fs.readdirSync(os.tmpdir()).filter(f => f.startsWith(path.basename(file, ".json"))).forEach(f => fs.rmSync(path.join(os.tmpdir(), f), { force: true }));
        console.log(`questHost --test: ${n - bad}/${n} passed`);
        if (bad) process.exit(1);
    })().catch(e => { console.error(e); process.exit(1); });
}
