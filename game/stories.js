// The town's stories, put in the world as a game begins (data/canonData.js, quests: the cards, sim/cards.js, and their stories): each
// thing a card says there is, promised (sim/staging.js): real at once where the player begins, and the rest when the player comes
// where they are. Whom the cards fight, and their Areas, are the sim's own to add (sim/sim.js, addStoryAreas).
//   stageThings(world, M)      a new game: all of them staged
//   thingsOf(world, M)         them, as the cards say: [{ id, card, words }]
function thingsOf(world, M) {
    const { QuestTypes, Where } = M, cards = world.cards, stories = world.stories;
    return cards.flatMap((c, i) => c.things.map((t, j) => {
        const fail = why => { throw new Error(`stories: card ${i + 1} (${c.type}), "${t.is}": ${why}`); };
        const x = stories[i].things.find(y => y.is === t.is) || fail("its story doesn't name it");
        if (!world.itemKinds[x.kind]) fail(x.kind ? `its item kind "${x.kind}" is none that vox or data/itemKinds.json has` : "it has no item kind: node tools/canon.js --kinds gives it one");
        const inTown = role => c.roles[role] && c.roles[role].person;
        const fixture = Where.fixture(world, x.kind), holder = t.with ? inTown(t.with) : null, outside = !!t.with && !holder; // outside: who has it is played by no one in town
        if (fixture && t.with) fail(`a ${x.kind} is a fixture no one carries, yet the ${t.with} has it`);
        if (outside && !c.away.length) fail(`the ${t.with} has it, who is not in town, and the card goes nowhere`);
        // A fixture in town stands at its giver's workplace, or their home if they have no work (Ken, 21 Dec 2026, at3).
        const roles = QuestTypes.find(c.type).roles, giver = inTown(Object.keys(roles).find(r => roles[r].giver)), stander = giver && world.personAnywhere(giver, true);
        if (fixture && t.town && !stander) fail("a fixture in town, and no giver in town for it to stand with");
        return { id: `t${i + 1}${String.fromCharCode(97 + j)}`, card: i, name: x.name, kind: x.kind, words: /note/.test(t.is) ? stories[i].note : null,
            area: holder || t.town ? world.homeArea : outside ? c.away[0].area : t.at, at: fixture && t.town ? (stander.venue || stander.household).id : null,
            holder, outsider: outside ? { id: `c${i + 1}${t.with.replace(/[^A-Za-z0-9]/g, "")}`, who: `the ${t.with} of ${stories[i].title}` } : null };
    }));
}
function stageThings(world, M) {
    for (const t of thingsOf(world, M)) {
        const why = { card: t.card }, o = t.outsider;
        if (o && !world.register[o.id]) M.Staging.stage(world, { id: o.id, type: "person", what: { who: o.who, job: null, secret: null, culture: null, entity: null, people: null }, where: { area: t.area }, why });
        M.Staging.stage(world, { id: t.id, type: "thing", what: { name: t.name, kind: t.kind, ...(t.words ? { words: t.words } : {}) }, where: t.holder || o ? { holder: t.holder || o.id } : { area: t.area, ...(t.at ? { at: t.at } : {}) }, why });
    }
}

module.exports = { thingsOf, stageThings };
