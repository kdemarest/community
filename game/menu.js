// What the talk page's menu shows (talk.html): where the player is, who is there, what can be done. Read from the sim each time; it
// changes nothing.
//   const view = Menu({ world, M, about, player, buttons, people, quest })     people(): who can be talked with at home, [{ id, name, age,
//        job }]; quest(): the quest's host (game/questHost.js), or null
//   view()     { game, location, time, company, talk, approach, find, ways, talkWays, fight, outcomes, weapons, quest, dead, travel, carrying,
//              salt, legacies, allLegacies, deeds, topics }
// Find shows only what the player knows of (Ken, 13 Dec 2026, d1; game/learn.js). Places are those they have heard of or been to; those
// a story goes to are listed too, starred (story: true), for testing.
const legacyName = id => id.replace(/([A-Z])/g, " $1").toLowerCase(); // airMage: "air mage"

function Menu({ world, M, about, player, buttons, people, quest }) {
    const { Influence, Legacies, Staging } = M, { folk, holder, nameOf, foe, inFight } = about, rec = world.playerRecord, me = world.player.id;
    const { thingsOf } = require("./stories.js");
    const things = thingsOf(world, M), storyOf = id => { const t = things.find(x => x.id === id); return t ? world.stories[t.card].title : null; };
    const storyAreas = new Set(world.cards.flatMap(c => c.away.map(a => a.area)));
    const hub = world.hubOf(world.homeArea);
    const line = p => ({ id: p.id, name: p.text.called, age: p.age, job: p.text.job });
    const from = a => a.from ? world.area(a.from).name : null; // the Area it opens off; a hub opens off none

    return () => {
        const here = world.area(about.here()), home = here.id === world.homeArea, lying = t => !t.holder && t.area === here.id;
        const q = quest() && quest().shows();
        const known = a => (q && (a.id === q.near || q.compass.some(c => c.area === a.id))) || storyAreas.has(a.id) || rec.learned.includes(a.id) || rec.visited[a.id] !== undefined || a.id === world.homeArea || a.id === hub;
        const with_ = world.home.personList.list.filter(p => p.isAlive && p.following === me);
        const talkers = home ? people() : [...people().filter(p => with_.some(x => x.id === p.id)), ...folk(here.id).map(p => ({ ...line(p), away: true }))];
        return {
            game: world.game.id,
            location: { id: here.id, home, name: here.name, kind: here.kind || "an Area", from: from(here), shows: here.shows || null },
            time: about.clock(),
            company: with_.map(line),
            talk: talkers.map(p => { const n = Influence.attitude(world.find(p.id)); return { ...p, attitude: { n, word: Influence.attitudeWord(n) }, subdued: foe(p.id).subdued, buttons: buttons.of(p.id) }; }),
            // Groups here to come up to: those with minds, till one has stepped forward (then they are in talk), and any subdued.
            approach: Staging.foesIn(world, here.id).filter(g => g.what.culture ? !g.speaker : g.fate === "subdued").map(g => ({ id: g.id, name: g.what.name, subdued: g.fate === "subdued" })),
            find: world.itemList.list.filter(t => t.name && (rec.known.includes(t.id) || (!home && lying(t))) && (lying(t) || (holder(t) && world.areaOf(t.holder) === here.id)))
                .map(t => ({ id: t.id, is: t.name, story: storyOf(t.id), carriedBy: holder(t), fixture: player.fixture(t) })), // fixture: one no one carries, found where it stands
            ways: Object.entries(player.ways.done).map(([id, r]) => ({ id, is: r.is, needs: r.needs || null })),
            talkWays: player.ways.said,
            fight: [...Staging.foesIn(world, here.id).map(g => ({ id: g.id, name: g.what.name, job: g.what.many ? "a group" : `a ${Staging.kindWords(g.what.kind)}`, ...foe(g.id), plays: null })),
                ...(home ? people() : folk(here.id).map(line)).filter(p => inFight(p.id) === p.id).map(p => ({ id: p.id, name: p.name, job: p.job, ...foe(p.id) }))],
            outcomes: player.outcomes,
            weapons: q ? about.carried().filter(player.isWeapon).map(t => ({ id: t.id, name: nameOf(t) })) : [], // what a kill may be done with, which only a quest notices
            quest: q,
            dead: rec.killed.filter(d => d.at === here.id).map(d => ({ id: d.id, name: world.find(d.id).text.called })),
            travel: Object.values(world.areaHash).filter(a => a.id !== here.id && known(a))
                .map(a => ({ id: a.id, home: a.id === world.homeArea, name: a.name, kind: a.kind || "an Area", story: storyAreas.has(a.id), hours: world.journey(here.id, a.id), from: from(a) }))
                .sort((a, b) => (b.story - a.story) || a.name.localeCompare(b.name)),
            carrying: about.carried().map(t => ({ id: t.id, is: nameOf(t), words: world.register[t.id] ? world.register[t.id].what.words || null : null })), // words: what is written on it
            salt: world.player.salt,
            legacies: Object.entries(rec.legacies).map(([id, level]) => ({ id, level, name: legacyName(id), text: Legacies[id].text })),
            allLegacies: Object.entries(Legacies).map(([id, x]) => ({ id, name: legacyName(id), text: x.text })),
            deeds: rec.deeds.slice(-8),
            // The stories' topics the player has heard named, and whose mind each is on.
            topics: rec.topics.map(i => ({ card: i, topic: world.stories[i].topic, people: world.stories[i].minds.map(m => m.person) }))
        };
    };
}

module.exports = { Menu };
