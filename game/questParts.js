// Who and what plays each part of a quest written in the quest language (qdl/), in this town: picked from whoever lives here, or made.
//   PLAYABLE                              the quests with parts written for a town: { file's name: { people, world } }
//   Town(world, M, quest, own, creatures) the town, as a quest's parts are filled from it (game/questHost.js, begin)

// Who and what fills each quest's parts. people(town): each picked from whoever lives here (town.person), the hardest to
// find first; no one is named. world(town, people): the rest, found or made, { part: { id, name } }; what it says is so
// from then on is told to the town (town.known).
const PLAYABLE = {
    bori: {
        people(town) {
            const guard = town.person("guard", "a guard of the town", p => p.jobType.id === "guard");
            const bori = town.person("bori", "grown and of the town, their father dead, and not known to read", p => p.father && p.father.isDead && !town.reads(p));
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
            const hermit = town.person("hermit", "grown and of the town; one who lives alone, if anyone does", () => true, p => p.household.memberList.filter(x => x.isAlive).length === 1);
            return { hermit, neighbor: town.person("neighbor", "anyone else grown, of the town", () => true) };
        },
        world(town, { hermit }) {
            const well = town.spot("well", "an old well, its water black", hermit.household.id);
            town.known(hermit, `The old well by the home of ${town.name(hermit)} is the black well. Who drinks its black water sees in the dark ever after, and is the weaker for it, for good.`);
            return { well: { id: well, name: "the black well" } };
        }
    }
};

const inWords = name => name.replace(/[A-Z]/g, c => ` ${c.toLowerCase()}`); // emberClub: ember club

// The town, as a quest's parts are filled from it. quest: read (Qdl.read); own: its own things, name -> the item kind each is like;
// creatures: the names of its own creatures.
function Town(world, M, quest, own = {}, creatures = []) {
    const v = world.verbs, taken = new Set(), facts = [], jobs = M.MindTables.jobGroups;
    const taught = M.MindTables.events.find(e => e.id === "taught"); // who learned their letters, or taught someone theirs
    if (!taught || !taught.reason || !taught.otherReason) throw new Error('questParts: mindTables.js has no life event "taught", by which someone is known to read');
    const letters = taught.text.split(" {")[0];
    const grown = world.home.personList.list.filter(p => p.isAlive && p !== world.player && p.age >= 18 && !p.visit && !p.hireling && !p.offStage);
    const fail = why => { throw new Error(`questParts: the quest ${quest.name}: ${why}`); };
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
        name: p => v.name(p.id),
        near() { const from = world.area(world.homeArea).from; return from ? world.area(from) : fail("the town opens off no other Area, so there is nowhere for its beast"); },
        // The quest's own creature by the part's name, if its text brings one; else that kind of vox's.
        creature: (part, kind) => creatures.includes(part) ? `${part}@${quest.name}` : M.VoxNatures()[kind] ? kind : fail(`vox has no creature "${kind}" (vox/tools/natures.js)`),
        // One of the quest's own is an item kind of the sim's from here on, as the one it's like is but for its name.
        itemKind(kind) {
            if (!own[kind]) return world.itemKinds[kind] ? kind : fail(`neither vox nor data/itemKinds.json has an item kind "${kind}"`);
            const id = `${kind}@${quest.name}`, like = world.itemKinds[own[kind]];
            if (!like) fail(`its own ${kind} is like "${own[kind]}", and neither vox nor data/itemKinds.json has such an item kind`);
            world.itemKinds[id] = { ...like, id, name: inWords(kind) };
            return id;
        },
        // A spot in the open of the town, by a building of it. Returns its id.
        spot(part, words, by) { const id = `${quest.name}${part[0].toUpperCase()}${part.slice(1)}`; v.makeSpot(id, world.homeArea, words, undefined, by); return id; },
        // Promised to the world by the quest (staging.js), and real at once where the player is. Returns its id.
        make: (part, rec) => M.Staging.stage(world, { ...rec, id: `${quest.name}.${part}`, why: { by: `the quest ${quest.name}` } }).id,
        // Enough salt for the most that one reply pays.
        purse(p) { const most = Math.max(...quest.rules.flatMap(r => r.says).flatMap(s => s.replies).flatMap(r => r.does).map(d => d.pay || 0)); p.salt = Math.max(p.salt, most); }, // pay: most deeds pay nothing
        known: (p, fact) => { facts.push({ about: p.id, fact }); }, // told to the town once the quest has begun (begin)
        facts
    };
}

module.exports = { PLAYABLE, Town, inWords };
