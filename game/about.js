// What the game's parts share: looking things up, saying them in words, and putting the player where they act.
//   const about = About({ world, M, kept })
//     item(id)             a thing in the world, by its id; loud for one gone or none
//     nameOf(thing)        what it is called
//     words(x)             an argument of a command or a reply, in words: a number, a thing, a person, something promised, or as it is
//     carried(), remember()     what the player carries; and what they have carried, they know of from then on
//     before(e)            the player stands before someone or something where they are, to talk, hand over or pick up
//     here(), clock()      the Area the player is in; the day and hour
//     folk(areaId)         who is there beyond town: its settlement's living people, and those a story set down there
//     holder(thing)        who has it, by name, if the player would get it from them: someone living, not the player; else null
//     foe(id)              { plays, difficulty, subdued }: who they are as a foe a story promised (null for no foe), and if they're beaten
//     inFight(id)          whom a fight with someone is with: the group they speak for, or themselves
//     deed(text, page, where, when)   what the player did, on their record; page: everyone hears of it there too, or left out
function About({ world, M, kept }) {
    const { PlayerRecord, Staging, Visitors, Where } = M;
    const here = () => world.currentArea, clock = () => { const { day, hour } = world.clock.now; return { day, hour }; };
    const item = id => {
        const t = world.itemList.find(x => x.id === id), gone = !t && world.goneList.find(x => x.id === id);
        if (!t) throw new Error(gone ? `play: ${Where.goneWords(gone)}` : `play: no thing "${id}" in the sim`);
        return t;
    };
    const nameOf = t => t.name || t.id; // the sim's own things have no name
    const carried = () => world.itemList.list.filter(t => t.holder === world.player);
    return {
        item, nameOf, carried, here, clock,
        words(x) {
            if (typeof x !== "string") return String(x);
            const t = world.itemList.find(y => y.id === x), p = world.personAnywhere(x, true), r = world.register[x];
            return t ? nameOf(t) : p ? p.text.called : r ? r.what.name || r.what.who || x : x;
        },
        remember: () => PlayerRecord.known(world, carried().map(t => t.id)),
        before: e => Where.standBy(world, world.player, e),
        folk: id => (world.settlementHash[id] ? world.settlementHash[id].personList.list.filter(p => p.isAlive && p !== world.player && p.age >= 4) : []) // a baby has nothing to say
            .concat(world.awayList.list.filter(p => Visitors.isPlaced(p) && p.isAlive && p.area === id)),
        holder: t => t.holder && t.holder !== world.player && t.holder.isAlive ? t.holder.text.called : null,
        foe(id) {
            const r = world.register[id], w = r && r.what.difficulty ? r.what : null;
            return { plays: w ? w.name : null, difficulty: w ? w.difficulty : null, subdued: Staging.fate(world, id) === "subdued" };
        },
        inFight: id => { const g = Staging.groupOf(world, world.find(id)); return g && g.fate !== "killed" ? g.id : id; },
        deed(text, page, where = here(), when = clock()) {
            PlayerRecord.deed(world, { text, where, ...when });
            if (page) kept.seen(page, text);
        }
    };
}
const cap = text => text[0].toUpperCase() + text.slice(1);

module.exports = { About, cap };
