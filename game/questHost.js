// The host of a quest written in the quest language (Modules.md; plan-bori.md; 28 Dec 2026): the one thing that knows both the
// quest and the town. The language and the engine are qdl's, by their calls alone; the town is the sim's, by its verbs and
// its register (sim/staging.js). It has the quest's parts filled from whoever lives here (game/questParts.js), answers the engine's ask,
// does its do, and tells it of what happens (a death, a thing made or gone for good). It holds nothing between calls: the engine's save
// is the sim's (world.qdl, sim/world.js), so the game's save, a restart and /undo cover the quest with it.
// What a quest brings of its own (its abilities; plan-abilities.md) is in vox's form, and vox's own checker reads it as the quest
// begins. The text and its names are kept from then on (world.qdl.texts): vox asks for the text by the verb abilities, and is told a
// thing or a creature of its own by its name and its quest for a kind, emberClub@BlackWell, beast@TheNote ("vox needs.md", 28 Dec 2026).
//   const host = QuestHost({ world, M, quest, seen, reads })     quest: its file's name in qdl/quests; seen(pageId, fact): a fact everyone
//        knows from now on (talk/kept.js); reads: what reads a quest's abilities: vox (tools/vox.js, abilities), or a test's stand-in for it
//   host.begin()                       a new game: its parts filled, its things put in the world, the quest begun
//   host.shows()                       what the menu and a talk show of it (game/menu.js):
//       journal  [{ line, over }]      over: null, done or fail
//       compass  [{ words, area }]     where to go, in words, and its Area's id (null for no marker)
//       people   [{ who, line, greet, goesOn, button, replies: [{ id, say }] }]   (qdl/engine.js, shows)
//       heard    [{ who, line }]       what someone will say of the one who has the quest, once, when the player comes to them
//       seen     [line]                what shows of it in the Area the player is in
//       near     an Area's id          the Area the settlement opens off, known from the start: its beast is there
//   host.pick(id)                      a reply given: { once: [{ who, say } | { read, name }], did: ["pays you 20 salt"] }
//   host.happened(report)              what happened, whoever did it, as the game tells it (sim/reports.js), passed on as it is
//   host.check()                       after anything else that may have changed the world: where the quest is now, kept
//   host.matter(person)                someone's quest for the player as it is now: { line, replies: [{ id, say }], journal: [line] }, or null
//                                      (talk/instructions.js)
const loader = require("../qdl/tools/load.js");
const vox = require("../tools/vox.js");
const { PLAYABLE, Town, inWords } = require("./questParts.js");

// What this game has for a quest to use (qdl/check.js, words). Its acts are what is reported here (Reports.words, sim/reports.js).
const WORDS = {
    things: [],
    states: [{ name: "life", of: ["person", "creature"], ask: "fate", means: { null: ["alive"], killed: ["dead"], subdued: ["other", "alive"] } }]
};

// What a quest's abilities bring, as reads (vox's own reader) says: { is, kept }, kept as the game keeps it: { text, things: name ->
// the item kind it is like, gives }; or null for a quest that brings nothing.
function broughtBy(quest, reads) {
    if (quest.abilities === null) return null;
    const is = reads(quest.abilities), fail = why => { throw new Error(`questHost: the quest ${quest.name}'s abilities: ${why}`); };
    if (is.wrong) fail(is.wrong);
    if (is.things.length && !is.like) fail(`${is.things.join(", ")}: vox's checker doesn't say yet what a new thing is like, so the town can't make one ("vox needs.md", 28 Dec 2026)`);
    const things = Object.fromEntries(is.things.map(name => [name, is.like[name] || fail(`vox's checker doesn't say what ${name} is like`)]));
    return { is, kept: { text: quest.abilities, things, gives: is.gives } };
}
const long = lasts => lasts === null ? "" : lasts === "good" ? ", for good" : lasts % 60 ? `, for ${lasts} seconds` : `, for ${lasts / 60} minute${lasts > 60 ? "s" : ""}`;

// What the page can't show yet, in a quest: loud when it begins, never left out of the play unsaid.
function unshown(quest) {
    for (const r of quest.rules) {
        const what = r.scene ? "a scene" : r.crumbs.some(c => c.kind === "hook") ? "a hook" : r.crumbs.some(c => c.does.length) ? "a breadcrumb that does something" : r.ons.some(o => o.does.some(d => d.read || d.say || d.bestow)) ? 'an "on" that shows words or gives a gift' : null;
        if (what) throw new Error(`questHost: the quest ${quest.name}, line ${r.line}: ${what}, which the talk page can't show yet`);
    }
}

function QuestHost({ world, M, quest: played, seen, reads = vox.abilities }) {
    const v = world.verbs, parts = PLAYABLE[played];
    if (!parts) throw new Error(`questHost: no parts are written for the quest "${played}" (${Object.keys(PLAYABLE).join(", ")})`);
    const { Qdl, QuestEngine } = loader.load();
    const me = world.player.id;
    const thing = id => { const t = world.itemList.find(x => x.id === id) || world.goneList.find(x => x.id === id); if (!t) throw new Error(`questHost: no thing "${id}" in the sim`); return t; }; // there, or gone for good
    const nameOf = id => thing(id).name;

    // The engine's two doors. did: what it has done since run began, in words, as the one who did it.
    let did = [];
    const act = (verb, args, words) => {
        const r = M.Verbs.call(world, verb, args, { role: "sim", quest: played });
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
            name: played, saved: e.save(), texts,
            things: Object.fromEntries(s.plot.map(t => [t.id, `${nameOf(t.id)} can't be lost, sold or given away while a quest needs it`])),
            payers: Object.fromEntries(s.people.map(p => [p.who, `what ${v.name(p.who)} owes PLAYER is paid when PLAYER answers their set words, and not in talk`]))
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
            const quest = Qdl.read(loader.quest(played));
            unshown(quest);
            const brought = broughtBy(quest, reads);
            const town = Town(world, M, quest, ...(brought ? [brought.kept.things, brought.is.creatures] : [])), people = parts.people(town), rest = parts.world(town, people);
            const cast = { ...Object.fromEntries(Object.entries(people).map(([part, p]) => [part, { id: p.id, name: v.name(p.id) }])), ...rest };
            const e = new QuestEngine(doors);
            e.start(quest, cast, brought && brought.is);
            keep(e, { [quest.name]: brought && brought.kept });
            town.facts.forEach(f => seen(f.about, f.fact)); // true for everyone from now on
        },
        shows() {
            const s = engine().shows(), isPerson = id => !!world.personAnywhere(id, true);
            const areaOf = id => { const spot = world.siteList.find(x => x.id === id), h = world.settlements.flatMap(c => c.householdList.list.map(h => ({ h, at: c.areaId }))).find(x => x.h.id === id); if (!spot && !h) throw new Error(`questHost: a breadcrumb at "${id}", which is neither someone, a home nor a spot`); return spot ? spot.area : h.at; };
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
            const s = engine().shows(), p = s.people.find(x => x.who === id);
            return p ? { line: p.line, replies: p.replies.map(({ id, say }) => ({ id, say })), journal: s.journal.filter(j => j.quest === p.quest).map(j => j.line) } : null; // null: most people have nothing to do with it
        }
    };
}

module.exports = { QuestHost, unshown };
