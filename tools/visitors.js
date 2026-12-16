#!/usr/bin/env node
// Visitors (visitors.js; Plan.md 9e): who comes to the town, with their kin at home, and goes again; the town's own
// people who are away (the backstage); the open field.
//   node tools/visitors.js            a trader comes to the town: who they are, their wares, their kin, their mind, the news they bring
//   node tools/visitors.js --check    the checks (each says what it checks, as it passes)
// The canon's town (Sim.ofTown), the size the game is meant to be.
const model = require("./model.js");
const { USES } = require("./things.js");

const argv = process.argv.slice(2);
const context = model.load();
const { Sim, Visitors, Generate, Knowledge, Context, Happen, Save, Canon, Mind } = context;
const sim = Sim.ofTown();
const world = sim.world, v = world.verbs, town = world.town;
const runHours = (s, n) => { for (let i = 0; i < n; i++) s.step(60 * 1000); }; // a step of 60000 is an hour of game time
const away = world.awayList;

function describe(p) {
    const m = p.mind, kin = [p.mother, p.father, p.spouse, ...p.childList].filter(Boolean);
    console.log(`${v.name(p.id)} (${p.id}), ${p.age}, a ${v.job(p.id)} of ${Canon.culture(p.visit.cultureId).name}, from ${p.visit.fromName}, with ${p.wares.join(", ")}; here days ${p.visit.since} to ${p.visit.until}`);
    console.log(`  lodges at ${p.household.isAtField ? "the field" : town.venueList.find(x => x.householdList.includes(p.household)).text.name}; works at ${p.venue.text.name}`);
    console.log(`  kin: ${kin.map(k => `${v.relation(p.id, k.id)} ${v.name(k.id)}, ${k.age}${k.isAlive ? "" : " (dead)"}`).join("; ")}`);
    console.log(`  traits: ${m.traits.join(", ")}; values: ${m.values.join(", ")}; wants most: ${m.goals[0]}${m.fear ? `; fears ${m.fear}` : ""}`);
    console.log(`  life: ${m.backstory.events.map(e => `${e.age}: ${e.text}`).join("; ")}`);
    console.log(`  news: ${Knowledge.known(world, p.id).filter(x => x.h.from === "their own").map(x => x.f.text.slice(0, 120)).join(" | ")}`);
}

if (!argv.includes("--check")) {
    console.log(`${town.personList.list.length} people here; away (backstage): ${away.list.map(p => `${v.name(p.id)} (${v.job(p.id)})`).join(", ")}`);
    const p = Visitors.arrive(world, town, "trader", sim.seed);
    if (!p) throw new Error("visitors: no trader could come to the town (no caravan, nowhere to sleep, or at its cap)");
    describe(p);
    process.exit(0);
}

let checks = 0;
const must = (what, ok) => { if (!ok) throw new Error("visitors: " + what); checks++; console.log("ok   " + what); };

// The backstage: the town's own people who are away.
const gone = away.list.filter(p => p.community === town);
const here0 = town.personList.list.length;
must(`the town has ${gone.length} of its own away, about ${Visitors.awayShare * 10} for every 10 of its ${here0} (${gone.map(p => `${v.name(p.id)}, ${p.age}, ${v.relation(p.mother.id, p.id)} of ${v.name(p.mother.id)}`).join("; ")})`,
    gone.length === Math.round(here0 * Visitors.awayShare) && gone.every(p => p.away && !town.personList.find(x => x === p) && town.householdList.find(h => h === p.household) && !p.isMinor && p.mother.household === p.household));
must("grown children of homes none of the quest test cast lives in, with minds from the same tables, working nowhere", gone.every(p => !p.household.memberList.some(o => o.hardcoded) &&
    !p.venue && p.mind.traits.length >= 2) && Generate.check(world, town, gone).length === 0);
const kinOfGone = town.personList.list.find(o => o.mind && gone.some(g => v.relation(o.id, g.id)));
const goneOne = kinOfGone && gone.find(g => v.relation(kinOfGone.id, g.id));
const sheet = kinOfGone && Mind.sheet(kinOfGone, ["backstory", "home"]);
const line = sheet && sheet.backstory.lineage.find(l => l.includes(v.name(goneOne.id)));
must(`their kin know they are away ("${line}")`, line && line.includes("away") && !JSON.stringify(sheet.home || null).includes(v.name(goneOne.id)));
must("the verbs still find them", gone.every(p => world.find(p.id) === p && v.isAlive(p.id)));
must(`the town has its open field, laid out at its edge (${town.field && town.field.circle && town.field.circle.x.toFixed(2)}, ${town.field && town.field.circle && town.field.circle.y.toFixed(2)})`,
    town.field && town.field.circle && town.field.isField);

// A trader comes.
const rngBefore = JSON.stringify(Math.rngState());
const p = Visitors.arrive(world, town, "trader", sim.seed);
must("a trader comes, and the sim's random numbers are as they were", !!p && JSON.stringify(Math.rngState()) === rngBefore);
must(`a real person of the town while here: among its people, a trader at its ${p.venue.type.id}, lodging within its tavern`,
    town.personList.find(x => x === p) && p.venue.workerArray.includes(p) && town.venueList.find(x => x.type.id === "tavern").householdList.includes(p.household) && town.householdList.find(h => h === p.household));
must(`with wares of their own, ${p.wares.join(", ")}: ${Visitors.waresEach.join(" or ")}, of the item kinds' uses`,
    p.wares.length >= Visitors.waresEach[0] && p.wares.length <= Visitors.waresEach[1] && new Set(p.wares).size === p.wares.length && p.wares.every(w => Visitors.wares.includes(w)) && Visitors.wares.every(w => USES.includes(w)));
must(`of their own culture (${p.visit.cultureId}) and from one of the world's places (${p.visit.fromName}), not the town's own`,
    p.culture.id === p.visit.cultureId && Canon.World.places.some(x => x.id === p.visit.from) && p.visit.fromName !== Canon.Data.town.place);
must(`staying ${p.visit.until - p.visit.since} days, ${Visitors.kinds.trader.stay.join(" to ")}`, p.visit.until - p.visit.since >= 5 && p.visit.until - p.visit.since <= 7);
const kin = [p.mother, p.father, p.spouse, ...p.childList].filter(Boolean);
must(`kin at home (${kin.length}): real people, the living away, with minds, in their home's household; the dead among the ancestors`,
    p.mother && p.father && kin.every(k => k.isAlive ? away.find(x => x === k) && k.away && k.mind.traits.length && k.household === p.visit.home && k.household.away : town.ancestorList.find(x => x === k)));
must("their minds come from the same tables and pass the same checks", p.mind.traits.length >= 2 && p.mind.goals.length && Generate.check(world, town, [p, ...kin]).length === 0);
must(`their home in their words is where they come from ("${p.mind.goals.concat(p.mind.backstory.events.map(e => e.text)).find(t => t.includes(p.visit.fromName)) || "none names it"}"), never the town`,
    !p.mind.goals.some(t => / the town\b/.test(t)) && !p.mind.backstory.events.some(e => / the town\b/.test(e.text)));
const living = kin.find(k => k.isAlive);
const pLine = living && Mind.sheet(p, ["backstory"]).backstory.lineage.find(l => l.includes(v.name(living.id)));
must(`their family is theirs to speak of ("${living ? pLine : "all dead"}")`, !living || (pLine && pLine.includes("at home in " + p.visit.fromName)));
must("the verbs know them and their kin", v.relation(p.id, p.mother.id) === "mother" && v.isAlive(p.id) && v.name(p.id).length > 0);
must("they know the news of home, firsthand; the town doesn't yet", Knowledge.known(world, p.id).some(x => x.h.from === "their own" && x.f.about.includes(p.visit.from)) &&
    !town.personList.list.some(o => o !== p && o.mind && Knowledge.known(world, o.id).some(x => x.f.about.includes(p.visit.from) && x.h.from === "their own")));
const parts = Context.chat(world, p.id, []);
must("they talk as a visitor: their home, why they are here, what they trade in, their own people", /is visiting/.test(parts[0].text) && /why you are here/.test(parts[3].text) && parts[3].text.includes("what you trade in: " + p.wares.join(", ")) && parts[2].title.includes(Canon.culture(p.visit.cultureId).name));
must("a visitor doesn't know what only the town's people know", !Knowledge.holding(world, p.id, Object.values(world.knowledge.facts).find(f => f.scope === "town")));

// A trade with the traveller keeps them two days more.
world.player.circle.x = p.circle.x;
world.player.circle.y = p.circle.y;
p.visit.until = v.time().day;
world.player.salt = Math.max(world.player.salt, 5);
v.trade("player", p.id, 1, "a small thing");
must(`a trade with the traveller keeps them at least ${Visitors.kinds.trader.afterTrade} days more (now to day ${p.visit.until})`, p.visit.until === v.time().day + Visitors.kinds.trader.afterTrade);
runHours(sim, 24);
must(`a day on, they keep their day (now: ${v.doing(p.id).activity})`, v.doing(p.id).activity && town.personList.find(x => x === p));

// The field: a visitor with no tavern to sleep in sleeps there.
Visitors.kinds.camper = Object.assign({}, Visitors.kinds.trader, { lodge: ["field"] });
const c = Visitors.arrive(world, town, "camper", sim.seed + 1);
must("one who may sleep only in the open sleeps at the field, outdoors", c && c.household.isAtField && c.household.structure === town.field.structure &&
    Math.abs(c.circle.x - town.field.circle.x) < 1e-9 && town.householdList.find(h => h === c.household));
Visitors.leave(world, town, c);
delete Visitors.kinds.camper;	// after they leave: leaving reads their kind

// The cap.
const cap = Visitors.cap(town);
for (let i = 2; Visitors.here(town).length < cap; i++) if (!Visitors.arrive(world, town, "trader", sim.seed + i) && i > 50) throw new Error("visitors: traders couldn't fill the town to its cap");
must(`the town holds ${cap} traders at once (${Visitors.residents(town).length} of its own here: a tenth, rounded down, and ${Visitors.over}): one more can't come`,
    Visitors.here(town).length === cap && Visitors.arrive(world, town, "trader", sim.seed + 99) === null);
const loaded = Save.read(Save.write(sim)).world;
must("the town saves and loads with its visitors, their kin, those away and the field", loaded.town.personList.list.filter(x => x.visit).length === cap && loaded.awayList.list.length === away.list.length && loaded.town.field.circle);
while (v.time().day <= p.visit.until) runHours(sim, 1);
runHours(sim, 1);
must(`when the stay is over, they go home (day ${p.visit.left}): out of the town's people, its workplace and tavern; into their home's household, away, mind and all`,
    !town.personList.find(x => x === p) && away.find(x => x === p) && p.away && !p.venue && p.household === p.visit.home && p.mind.traits.length && v.isAlive(p.id));

// They come by themselves: the canon's town over two months.
const fresh = Sim.ofTown();
const fw = fresh.world, fv = fw.verbs;
let came = null;
for (let h = 0; h < 24 * 60 && !came; h++) { fresh.step(60 * 1000); came = fw.happenings.list.find(x => x.kind === "trader"); }
const who = came && fw.find(came.about[0]);
must(`traders come by themselves, told as the happening: "${came && came.text}" (day ${came && came.day})`, !!who && who.visit && came.text.includes(fv.name(who.id)));
let most = 0, sum = 0, heard = false;
const stays = [];
const DAYS = 60;
for (let d = 0; d < DAYS; d++) {
    runHours(fresh, 24);
    const here = Visitors.here(fw.town);
    most = Math.max(most, here.length);
    sum += here.length;
    here.forEach(x => { if (!stays.includes(x.visit)) stays.push(x.visit); });
    heard = heard || here.some(x => Knowledge.known(fw, x.id).some(k => fw.find(k.h.from) && fw.find(k.h.from) !== x));
}
const arrivals = fw.happenings.list.filter(x => x.kind === "trader");
const distinct = new Set(arrivals.map(x => x.about[0])).size;
const regulars = (fw.town.regulars.trader || []).length, rares = (fw.rares.trader || []).length;
must(`over two months: ${arrivals.length} came, ${distinct} of them different people (regulars ${regulars} of ${Visitors.regularsSize(fw.town)}, rares ${rares} of ${Visitors.raresSize(fw)}): the same ones come again`,
    arrivals.length > distinct && regulars <= Visitors.regularsSize(fw.town) && rares <= Visitors.raresSize(fw) && distinct === regulars + rares);
must(`on average ${(sum / DAYS).toFixed(1)} at once (aimed at ${Visitors.average(fw.town).toFixed(1)}), at most ${most} (cap ${Visitors.cap(fw.town)})`, most <= Visitors.cap(fw.town) && sum / DAYS > 0.5);
must(`every stay is ${Visitors.kinds.trader.stay[0]} days or more`, stays.every(s => (s.left || s.until + 1) - s.since >= Visitors.kinds.trader.stay[0]));
must("visitors hear the town's gossip from the people they meet", heard);
must("the happening's kinds are whole", Happen.checkTables().length === 0);
console.log(`Visitors check passed: ${checks} checks.`);
