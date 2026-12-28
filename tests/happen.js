// Happenings (sim/happenings.js, data/happeningKinds.js): every kind fits someone, a month brings some of each scope, they spread at their
// urgency, each settlement has its own, a save keeps them.
//   node tests/happen.js    (a month of a test town)
const { happenings } = require("../tools/happen.js");
const { Canon, HappeningKinds, Happen, Knowledge, Save, sim, people, knowers, run } = happenings(42);
const world = sim.world, DAYS = 30;
let checks = 0;
const must = (what, ok) => { if (!ok) throw new Error("happen: " + what); checks++; console.log("ok   " + what); };
const rendered = Object.keys(HappeningKinds).filter(id => {
    const k = HappeningKinds[id];
    const targets = k.scope === "person" ? people() : k.scope === "place" ? world.venueList.list.concat(world.home.derelictList.list) : [people().slice(0, 3)];
    return targets.some(t => Happen.render(world, id, t, world.home));
});
const unrendered = Object.keys(HappeningKinds).filter(id => !rendered.includes(id));
must(`every kind fits someone or somewhere in the town, but ${unrendered.join(", ") || "none"}`, unrendered.length <= 2);
const dayOne = [];
run(DAYS, h => dayOne.push({ h, n: knowers(h) }));
const scopes = new Set(world.happenings.list.map(h => h.scope));
must(`${DAYS} days bring ${world.happenings.list.length} happenings, of every scope`, scopes.size === 3);
const alarm = dayOne.filter(x => HappeningKinds[x.h.kind].urgency === "alarm");
const news = dayOne.filter(x => HappeningKinds[x.h.kind].urgency === "news");
const avg = l => l.reduce((s, x) => s + x.n, 0) / l.length;
must(`alarms are all over town by nightfall (${alarm.length ? avg(alarm).toFixed(1) : "none"} know), news isn't (${news.length ? avg(news).toFixed(1) : "none"})`, !alarm.length || !news.length || avg(alarm) > avg(news));
// tw4 (Ken, 22 Dec 2026): happenings and news run in every running settlement, each its own.
const camp = sim.settle("testCamp", { culture: "saltmeadow", kind: "camp", population: 12, fortune: Canon.fortunes[0], seed: 7 });
world.areaHash.testCamp = { id: "testCamp", name: "the test camp", kind: "camp", from: world.homeArea, light: null };
world.lastArea = world.homeArea; world.player.area = "testCamp"; // the camp ticks, the home settlement still too
const campBefore = world.happenings.list.length;
run(20);
const inCamp = world.happenings.list.slice(campBefore).filter(h => h.settlement === "testCamp");
const campFolk = new Set(camp.personList.list.map(p => p.id));
must(`a running settlement beyond home has happenings of its own (${inCamp.length} in 20 days in the camp), about its people and places`, inCamp.length
    && inCamp.every(h => h.about.every(id => campFolk.has(id) || camp.venueList.list.some(x => x.id === id) || camp.derelictList.list.some(x => x.id === id))));
must("every happening names its settlement", world.happenings.list.every(h => world.settlementHash[h.settlement]));
const life = Object.values(world.knowledge.facts).find(f => f.scope === "settlement" && f.settlement === world.homeArea);
must("what everyone in one settlement knows, the other's people don't", camp.personList.list.filter(p => p.mind).every(p => !Knowledge.holding(world, p.id, life)));
world.player.area = null; world.lastArea = null;
const loaded = Save.read(Save.write(sim));
must("a save keeps the happenings", JSON.stringify(loaded.world.happenings) === JSON.stringify(world.happenings));
console.log(`Happenings check passed: ${checks} checks; ${world.happenings.list.length} happenings in ${DAYS} days.`);
