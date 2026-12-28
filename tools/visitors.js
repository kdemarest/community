#!/usr/bin/env node
// Visitors (visitors.js; Plan.md 9e): who comes to the town, with their kin at home, and goes again; the town's own
// people who are away (the backstage); the open field; hirelings, regular and rare, hired and dismissed; a settlement's
// newcomers (its Mix).
//   node tools/visitors.js            a trader comes to the town: who they are, their wares, their kin, their mind, the news they bring
//   node tools/visitors.js --check    the checks (each says what it checks, as it passes)
// The canon's town (Sim.ofTown), the size the game is meant to be.
const model = require("./model.js");
const { USES } = require("./things.js");

const argv = process.argv.slice(2);
const context = model.load();
const { Sim, Visitors, Hirelings, Generate, Knowledge, Context, Happen, Save, Canon, Mind, Where } = context;
const sim = Sim.ofTown();
const world = sim.world, v = world.verbs, town = world.home;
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
const here0 = town.personList.list.filter(p => !p.hireling).length;	// the backstage is made before the hirelings
must(`the town has ${gone.length} of its own away, about ${Visitors.awayShare * 10} for every 10 of its ${here0} (${gone.map(p => `${v.name(p.id)}, ${p.age}, ${v.relation(p.mother.id, p.id)} of ${v.name(p.mother.id)}`).join("; ")})`,
    gone.length === Math.round(here0 * Visitors.awayShare) && gone.every(p => p.offStage && p.area === "limbo" && !town.personList.find(x => x === p) && town.householdList.find(h => h === p.household) && !p.isMinor && p.mother.household === p.household));
must("grown children of homes none of the quest test cast lives in, with minds from the same tables, working nowhere", gone.every(p => !p.household.memberList.some(o => o.hardcoded) &&
    !p.venue && p.mind.traits.length >= 2) && Generate.check(world, town, gone).length === 0);
const kinOfGone = town.personList.list.find(o => o.mind && gone.some(g => v.relation(o.id, g.id)));
const goneOne = kinOfGone && gone.find(g => v.relation(kinOfGone.id, g.id));
const sheet = kinOfGone && Mind.sheet(kinOfGone, ["backstory", "home"]);
const line = sheet && sheet.backstory.lineage.find(l => l.includes(v.name(goneOne.id)));
must(`their kin know they are away ("${line}")`, line && line.includes("away") && !JSON.stringify(sheet.home || null).includes(v.name(goneOne.id)));
must("the verbs still find them", gone.every(p => world.find(p.id) === p && v.isAlive(p.id)));
must(`the town has its open field (${town.field && town.field.id})`, town.field && town.field.isField);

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
    p.mother && p.father && kin.every(k => k.isAlive ? away.find(x => x === k) && k.offStage && k.area === p.visit.home.away.place && k.mind.traits.length && k.household === p.visit.home && k.household.away : town.ancestorList.find(x => x === k)));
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
must("a visitor doesn't know what only the town's people know", !Knowledge.holding(world, p.id, Object.values(world.knowledge.facts).find(f => f.scope === "settlement")));

// A trade with the traveller keeps them two days more.
Where.standBy(world, world.player, p);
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
    c.at === town.field && town.householdList.find(h => h === c.household));
Visitors.leave(world, town, c);
delete Visitors.kinds.camper;	// after they leave: leaving reads their kind

// The cap, by group: traders.
const trader = Visitors.kinds.trader;
const traders = () => Visitors.groupHere(town, "trader").length;
const cap = Visitors.cap(town, "trader");
for (let i = 2; traders() < cap; i++) if (!Visitors.arrive(world, town, "trader", sim.seed + i) && i > 50) throw new Error("visitors: traders couldn't fill the town to its cap");
must(`the town holds ${cap} traders at once (${Visitors.residents(town).length} of its own here: a tenth, rounded down, and 2): one more can't come`,
    traders() === cap && Visitors.arrive(world, town, "trader", sim.seed + 99) === null);
const loaded = Save.read(Save.write(sim)).world;
must("the town saves and loads with its visitors, their kin, those away and the field", loaded.home.personList.list.filter(x => x.visit).length === Visitors.here(town).length && loaded.awayList.list.length === away.list.length && loaded.home.field.isField);
while (v.time().day <= p.visit.until) runHours(sim, 1);
runHours(sim, 1);
must(`when the stay is over, they go home (day ${p.visit.left}): out of the town's people, its workplace and tavern; into their home's household, away, mind and all`,
    !town.personList.find(x => x === p) && away.find(x => x === p) && p.offStage && !p.venue && p.household === p.visit.home && p.mind.traits.length && v.isAlive(p.id));

// Each kind, come to a town of its own: its role, where it sleeps, and its day.
const ks = Sim.ofTown();
const kw = ks.world, kv = kw.verbs, kt = kw.home;
const tavern = kt.venueList.find(x => x.type.id === "tavern");
const lodgesAtTavern = x => tavern.householdList.includes(x.household) && kt.householdList.find(h => h === x.household);
const doingAt = (x, hour) => { while (kv.time().hour !== hour) runHours(ks, 1); return kv.doing(x.id); };
const routineOf = x => context.Routine.idFor(x);
// All come before time moves on: a new day may bring others of the group, to its cap.
const wf = Visitors.arrive(kw, kt, "wayfarer", ks.seed + 1);
const ms = Visitors.arrive(kw, kt, "messenger", ks.seed + 2);
const jm = Visitors.arrive(kw, kt, "journeyman", ks.seed + 3);
const home1 = Visitors.arrive(kw, kt, "kin", ks.seed + 5);
const en = Visitors.arrive(kw, kt, "entertainer", ks.seed + 4);
must(`a wayfarer comes, from ${wf && wf.visit.fromName} bound for ${wf && wf.visit.boundName}: no work here, at the tavern, idling (${wf && routineOf(wf)})`,
    wf && wf.visit.boundName && wf.visit.boundName !== wf.visit.fromName && !wf.venue && lodgesAtTavern(wf) && routineOf(wf) === "idle" && Visitors.isVisitor(wf));
const to = ms && kw.find(ms.visit.to);
must(`a messenger comes with word for ${to && kv.name(to.id)}, never the traveller, a grown one of the town`, ms && to && to !== kw.player && !to.visit && !to.isMinor && ms.visit.host === to.household);
const msDoing = ms && doingAt(ms, 9);
must(`in the morning the messenger waits at their door (${msDoing && msDoing.activity} at ${msDoing && msDoing.at})`, msDoing && msDoing.activity === "errand" && msDoing.at === to.household.id);
must(`a journeyman comes, a ${jm && kv.job(jm.id)}, a craft ${jm && kt.venueList.find(x => x.type === jm.jobType.venueType) ? "the town has" : "the town lacks"}, working at the tavern by day`,
    jm && Visitors.crafts.includes(jm.jobType.id) && routineOf(jm) === "journeyman" && doingAt(jm, 10).at === tavern.id);
const troupe = en ? [en, ...en.visit.troupe.map(id => kw.find(id))] : [];
must(`entertainers come: ${troupe.map(x => `${kv.name(x.id)} (${x.act})`).join(", ")}, sharing one lodging, each with an act`,
    en && troupe.every(x => x.act && x.household === en.household && x.visit.until === en.visit.until && Visitors.isVisitor(x)) && troupe.length <= Visitors.kinds.entertainer.troupe[1]);
const enDoing = en && doingAt(en, 20);
must(`in the evening they perform at the tavern (${enDoing && enDoing.activity} at ${enDoing && enDoing.at})`, enDoing && enDoing.activity === "perform" && enDoing.at === tavern.id);
must(`one of the town's own comes home: ${home1 && kv.name(home1.id)}, sleeping at home, of the town while here (not a visitor to it)`,
    home1 && home1.household === home1.visit.home && kt.householdList.find(h => h === home1.household) && !Visitors.isVisitor(home1) && routineOf(home1) === "guest");
must("each comes as its happening says, told to those who saw them come (but those a quest calls for: its Author tells of them)", Object.keys(Visitors.kinds).filter(id => Visitors.groups[Visitors.kinds[id].group].by !== "call").every(id => context.Happen.kinds[Visitors.kinds[id].happening].arrives === id));
// A settlement made: its people away may come to the town (Ken, d3), when the odds say so (here, always).
const story = Object.values(kw.areaHash).find(a => a.settlement && a.settlement.kind !== "none" && Canon.World.kits[a.settlement.culture]);
const made = story && ks.settle(story.id, { culture: story.settlement.culture, kind: story.settlement.kind, population: story.settlement.population, fortune: Canon.fortunes.find(f => f.id === story.settlement.fortune), seed: ks.seedOf(story.id) });
Visitors.here(kt).forEach(x => Visitors.leave(kw, kt, x));	// room for one more
const awayThere = made ? kw.awayList.list.filter(x => x.community === made).length : 0;
const odds = Visitors.madeOdds;
Visitors.madeOdds = () => 1;
const fromThere = made && Visitors.arrive(kw, kt, "wayfarer", ks.seed + 6);
Visitors.madeOdds = odds;
must(`a settlement made (${story && story.name}) has ${awayThere} of its own away, and one of them comes to the town: ${fromThere && kv.name(fromThere.id)}, from ${fromThere && fromThere.visit.fromName}`,
    made && awayThere > 0 && fromThere && fromThere.visit.from === made.areaId && made.householdList.list.includes(fromThere.visit.home));
const talkOf = x => Context.chat(kw, x.id, []);
const wfTalk = talkOf(wf), homeTalk = talkOf(home1), thereTalk = fromThere && talkOf(fromThere);
must("each talks as what they are: a wayfarer of where they're bound, one come home as the town's own, one from a settlement made of it",
    wfTalk[3].text.includes(wf.visit.boundName) && homeTalk[3].title === "Your town" && thereTalk && thereTalk[3].text.includes(story.name));
// A trader works the town's rest day too: they are visitors (Ken, 16 Dec 2026).
const tr = Visitors.arrive(kw, kt, "trader", ks.seed + 7);
const restDay = kv.time().day + ((6 - kv.time().day % 7) + 7) % 7;
tr.visit.until = restDay + 1;	// here through the rest day, whenever they came
while (kv.time().day < restDay || kv.time().hour !== 10) runHours(ks, 1);
const trDoing = kv.doing(tr.id);
must(`on the rest day (day ${restDay}) a trader is at their stall (${trDoing.activity} at ${trDoing.at})`, trDoing.activity === "work" && trDoing.at === tr.venue.id && context.Routine.idFor(tr) === "trader");
// New ones come from all the world's peoples (Ken, p1).
const cultures = new Set();
for (let i = 0; i < 40 && cultures.size < 2; i++) { const o = context.Generate.generatorFor("origins" + i).one(Visitors.origins(kw, kt)); cultures.add(o.culture.id); }
must(`new visitors may be of any culture living in the world (${[...cultures].join(", ")}...)`, cultures.size >= 2);

// Hirelings (Ken, 16 Dec 2026; Plan.md 9e, step 7).
const regularsH = kt.personList.list.filter(x => x.hireling && !x.visit);
const wantH = Math.max(1, Math.floor(Visitors.residents(kt).filter(x => !x.hireling).length / 10));
must(`the town has its regular hirelings, ${regularsH.length} (one for every 10 of its people, at least one): ${regularsH.map(x => `${kv.name(x.id)}, a ${x.hireling.legacy}`).join("; ")}; single adventurers lodging at its tavern, with minds`,
    regularsH.length === wantH && regularsH.every(x => x.jobType.id === "adventurer" && x.single && !x.spouse && lodgesAtTavern(x) && Canon.legacies[x.hireling.legacy] && !x.hireling.hired && x.mind.traits.length >= 2 && routineOf(x) === "idle"));
Visitors.here(kt).filter(x => x.visit.kind === "hireling").forEach(x => Visitors.leave(kw, kt, x));	// the slot's, come with the days run above
const hr = Visitors.arrive(kw, kt, "hireling", ks.seed + 8);
const outland = hr && Canon.outland(hr.visit.from);
must(`a rare hireling comes: ${hr && kv.name(hr.id)}, a ${hr && hr.hireling.legacy} of ${outland && outland.name}, an Outland, alone, for ${Visitors.kinds.hireling.stay[0]} days, at the tavern`,
    hr && outland && hr.culture.id === outland.id && kv.name(hr.id).endsWith("of " + outland.name) && hr.jobType.id === "adventurer" && !hr.mother && !hr.spouse &&
    hr.visit.until - hr.visit.since === Visitors.kinds.hireling.stay[0] && lodgesAtTavern(hr) && Visitors.isVisitor(hr));
must("only one at a time: another can't come while they're here", Visitors.arrive(kw, kt, "hireling", ks.seed + 9) === null);
const hrTalk = talkOf(hr);
must(`they talk as an outlander, free to tell of home ("${hrTalk[2].title}"), and as a hireling (${hrTalk[3].text.slice(hrTalk[3].text.indexOf("why you are here"), hrTalk[3].text.indexOf("why you are here") + 60)}...)`,
    hrTalk[2].title === "Your people: of " + outland.name && hrTalk[2].text.includes(outland.land) && /Tell of it as you like/.test(hrTalk[2].text) && hrTalk[4].text.includes("an adventurer for hire, " + Hirelings.legacyWords(hr.hireling.legacy)));
kw.player.area = null;
Where.standBy(kw, kw.player, hr);
kw.player.salt = 5;
kv.hire("player", hr.id);
must(`hired for ${Canon.salt(Hirelings.price)}: they follow the traveller, and are one of the town's regulars from then on`,
    kw.player.salt === 5 - Hirelings.price && hr.following === kw.player.id && hr.hireling.hired && !hr.visit && !Visitors.isVisitor(hr) && hr.community === kt && kt.personList.find(x => x === hr) && lodgesAtTavern(hr));
must("one hired can't be hired again", context.Verbs.can(kw, "hire", { by: "player", who: hr.id }, { role: "sim" }) !== null);
const refusedTwice = context.Verbs.can(kw, "dismiss", { by: "player", who: regularsH[0].id }, { role: "sim" });
must(`one not hired can't be dismissed ("${refusedTwice}")`, refusedTwice !== null);
kv.dismiss("player", hr.id);
must("dismissed, they go back to the town and their day, for hire again", !hr.following && !hr.hireling.hired && hr.area === null && context.Verbs.can(kw, "hire", { by: "player", who: hr.id }, { role: "sim" }) === null);
must("hiring, following and going home are buttons beside the talk (tools/play.js BUTTONS), never talk's acts", !/"verb": "(hire|dismiss|follow|resume)"/.test(Context.chatRules) && /"button": "follow"/.test(Context.chatRules));

// Step 8 (Ken, 17 Dec 2026): an official, refugees and a seeker, each as a happening brings them.
Visitors.here(kt).forEach(x => Visitors.leave(kw, kt, x));	// room for them
const off = Visitors.arrive(kw, kt, "official", ks.seed + 20);
const offOn = off && Visitors.entry(off.visit.on);
const offTalk = off && talkOf(off);
must(`an official comes, from ${off && off.visit.fromName}, on the business of ${offOn && offOn.name}, a power or conflict that touches the town; they press its demand in talk`,
    off && Visitors.powersNear(kw).includes(offOn) && lodgesAtTavern(off) && offTalk[3].text.includes("on the business of " + offOn.name));
must("only one official at a time", Visitors.arrive(kw, kt, "official", ks.seed + 21) === null);
const ref = Visitors.arrive(kw, kt, "refugee", ks.seed + 22);
const family = ref ? [ref, ...ref.visit.troupe.map(id => kw.find(id))] : [];
must(`refugees come: ${family.map(x => `${kv.name(x.id)}, ${x.age}`).join("; ")}, from ${ref && ref.visit.fromName}${ref && ref.visit.fled ? `, fleeing ${Visitors.entry(ref.visit.fled).name}` : ""}: a household of any age, camped at the field`,
    ref && family.every(x => x.household === ref.household && x.household.isAtField && x.visit.fled === ref.visit.fled && Visitors.isVisitor(x)) && family.length <= Visitors.kinds.refugee.troupe[1]);
for (let i = 23; i < 80 && Visitors.arrive(kw, kt, "refugee", ks.seed + i); i++);
const refugees = Visitors.groupHere(kt, "refugee").length;
must(`outside the others' bounds, but no more refugees than the town's own people (${refugees} of ${Visitors.residents(kt).length})`, refugees > Visitors.cap(kt, "other") && refugees <= Visitors.residents(kt).length && Visitors.arrive(kw, kt, "refugee", ks.seed + 99) === null);
// Their stay over: a town that takes people in keeps them; one that doesn't sees them go.
const fortune = kt.fortune;
kt.fortune = Object.assign({}, fortune, { takesIn: 1 });
family.forEach(x => { x.visit.until = kv.time().day - 1; });
family.forEach(x => Visitors.kinds.refugee.stayOver(kw, kt, x, ks.seed));
must(`taken in: they are the town's own now, at home at the field, the grown at work here (${family.filter(x => !x.isMinor).map(x => `${kv.name(x.id)}: ${x.jobType.id}`).join(", ")})`,
    family.every(x => !x.visit && kt.personList.find(y => y === x) && x.household.isAtField && (x.isMinor || (x.venue && kt.venueList.find(v => v === x.venue)))));
kt.fortune = Object.assign({}, fortune, { takesIn: 0 });
const turned = Visitors.groupHere(kt, "refugee")[0];
must("a town that takes no one in sees them go", turned && Visitors.kinds.refugee.stayOver(kw, kt, turned, ks.seed) === false);
kt.fortune = fortune;
Visitors.here(kt).forEach(x => Visitors.leave(kw, kt, x));
const sk = Visitors.arrive(kw, kt, "seeker", ks.seed + 30);
must(`a seeker comes, looking for ${sk && sk.visit.seeks.name} (${sk && sk.visit.seeks.kind}), something the world holds, and says so`,
    sk && Visitors.sought(kw).some(x => x.name === sk.visit.seeks.name && x.kind === sk.visit.seeks.kind) && talkOf(sk)[3].text.includes("to find " + sk.visit.seeks.name));
must("each of the three comes by its happening's roll, not the visitors' pacing", ["official", "refugee", "seeker"].every(id => Visitors.groups[Visitors.kinds[id].group].by === "happening" && Happen.kinds[Visitors.kinds[id].happening].arrives === id));
// Talk keeps a visitor a day at least (Ken, 17 Dec 2026, r4).
sk.visit.until = kv.time().day;
Visitors.talkedWith(kw, sk);
const talkedDay = kv.time().day;
while (kv.time().day === talkedDay) runHours(ks, 1);
must(`talked with, a visitor whose stay is over stays on 24 hours (still here on day ${kv.time().day})`, kt.personList.find(x => x === sk) && sk.visit);
runHours(ks, 24);
must("and then goes", !kt.personList.find(x => x === sk));
// The day's happenings bring them: a month with a town happening every day (Happen.perDay.town, put back after).
Visitors.here(kt).forEach(x => Visitors.leave(kw, kt, x));
const perDayTown = Happen.perDay.town;
const hBefore = kw.happenings.list.length;
try {
    Happen.perDay.town = 1 / Canon.fortune().trouble;
    runHours(ks, 24 * 30);
} finally {
    Happen.perDay.town = perDayTown;
}
const broughtBy = kw.happenings.list.slice(hBefore).filter(h => ["official", "refugees", "seeker"].includes(h.kind));
must(`the happenings bring them, as real people: ${broughtBy.map(h => `"${h.text}"`).join("; ")}`, broughtBy.length && broughtBy.every(h => kw.find(h.about[0]) && kw.find(h.about[0]).visit && h.text.includes(kv.name(h.about[0]))));

// Step 9: those a quest needs (the verb makePerson, a step's act in tools/live.js): in town, a visitor kept by the quest.
{
    const asAuthor = (verb, args) => context.Verbs.call(kw, verb, args, { role: "author", card: 0 });
    const call = { person: "strangerQ9", who: "a stranger from the deep road", at: kw.homeArea, job: "miner", secret: "you are not who you say you are" };
    const wrong = [
        [{ ...call, job: "wizard" }, "no job"],
        [{ ...call, at: "nowhere" }, "at"],
        [{ ...call, person: "Bad Id" }, "a new person's id"],
        [{ ...call, culture: "noSuchFolk" }, "no culture"]
    ];
    const refusals = wrong.map(([args]) => asAuthor("makePerson", args).refused || "");
    must(`makePerson refuses a call it can't do (${refusals.map(r => r.slice(0, 80)).join("; ")})`,
        wrong.every(([, says], i) => refusals[i].includes(says)) && !kw.find("strangerQ9"));
    const others = Visitors.here(kt).length;
    const made = asAuthor("makePerson", { ...call, hold: 0 });
    const came = kw.find("strangerQ9");
    must(`made in town, they come as a real visitor (${came && kv.name(came.id)}, from ${came && came.visit.fromName}, a ${came && came.jobType.name}), by the id the Author gave, apart from every other visitor's count`,
        made.ok && came && Visitors.isVisitor(came) && kt.personList.find(x => x === came) && came.jobType.id === "miner"
        && Visitors.here(kt).length === others + 1 && Visitors.cap(kt, "called") === Infinity);
    const step = { now: "Someone comes.", minds: [{ person: came.id, line: "I have come for what is mine, and I will not say so first.", opens: "no" }], done: null };
    kw.liveQuests[0] = { steps: [{ step }] };
    const said = Context.chat(kw, came.id, []);
    const part = id => said.find(x => x.id === id).text;
    must("their talk knows what they are and what they hide", part("t4").includes(call.who) && part("t5").includes(call.secret));
    came.visit.until = kv.time().day - 1;
    runHours(ks, 30);
    must("their stay over, they stay while the quest that holds them lasts", kt.personList.find(x => x === came) && came.visit);
    step.done = "it is over";
    runHours(ks, 24);
    must("and go once it is over", !kt.personList.find(x => x === came));
    delete kw.liveQuests[0];

    // Beyond town: promised where the quest needs them (Staging.md, s7), made real when the traveller comes there: in
    // an Area no one lives in, placed there, holding what is made for them; in a settlement, one of its own.
    const area = Object.values(kw.areaHash).find(x => x.id !== kw.homeArea && !x.settlement);
    if (!area) throw new Error("visitors: the world has no Area beyond town without a settlement, to place someone in");
    const placed = asAuthor("makePerson", { person: "fenceQ9", who: "a grave-fence", at: area.id, job: "trader", secret: "you sold the salt" });
    const thing = asAuthor("make", { thing: "fencePackQ9", name: "a fence's pack", holder: "fenceQ9" });
    must(`made beyond town (${area.name}), they are promised there, holding what is made for them, nothing real yet${placed.ok ? "" : ": " + placed.refused}`,
        placed.ok && thing.ok && !kw.find("fenceQ9") && !kw.find("fencePackQ9") && kw.register.fencePackQ9.where.holder === "fenceQ9");
    ks.travel(area.id);
    const fence = kw.find("fenceQ9");
    must("the traveller come there, they are there, keeping no day, and hold it",
        fence && Visitors.isPlaced(fence) && fence.area === area.id && kw.awayList.find(x => x === fence) && !kt.personList.find(x => x === fence)
        && kw.find("fencePackQ9").holder === fence);
    const fenceSaid = Context.chat(kw, fence.id, []);
    must("their talk knows where they are, not the town", fenceSaid.find(x => x.id === "t1").text.includes(area.name) && fenceSaid.find(x => x.id === "t4").text.includes(area.name));
    // As vox shows them (tools/natures.js): a kind of one of the world's peoples, of one of that people's cultures.
    const archer = asAuthor("makePerson", { person: "archerQ9", who: "a goblin archer keeping the ford", at: area.id, entity: "goblin archer" });
    const a9 = kw.find("archerQ9");
    must(`a goblin archer made there, where the traveller is, is real at once, of a goblin culture (${a9 && a9.culture.id}), with a mind, there`, archer.ok && a9 && Canon.culture(a9.culture.id).people === "goblins" && a9.mind && a9.entity === "goblin archer" && a9.area === area.id);
    ks.travel(kw.homeArea);
    runHours(ks, 48);
    must("and stay there, days on", kw.awayList.find(x => x === fence) && fence.area === area.id);
    ks.travel(kw.homeArea);
}

// A settlement's newcomers (its Mix; Ken, 16 Dec 2026): forced to half, of an Outland and another culture.
const mixArea = Object.values(kw.areaHash).filter(a => a.settlement && a.settlement.kind !== "none" && Canon.World.kits[a.settlement.culture] && !kw.communityHash[a.id]).sort((a, b) => b.settlement.population - a.settlement.population)[0];	// the largest not made yet
const sources = mixArea && [Canon.World.outlands[0].id, Canon.World.cultures.find(x => x.id !== mixArea.settlement.culture && Canon.World.kits[x.id]).id];
const rollMix = Sim.rollMix;
Sim.rollMix = () => ({ share: 50, from: sources });
const mixed = mixArea && ks.settle(mixArea.id, { culture: mixArea.settlement.culture, kind: mixArea.settlement.kind, population: mixArea.settlement.population, fortune: Canon.fortunes.find(f => f.id === mixArea.settlement.fortune), seed: ks.seedOf(mixArea.id) });
Sim.rollMix = rollMix;
const livingThere = mixed ? mixed.personList.list.filter(x => x.isAlive) : [];
const newcomers = livingThere.filter(x => x.culture.id !== mixed.cultureId);
must(`${mixArea && mixArea.name} made with half newcomers: ${newcomers.length} of ${livingThere.length} (${[...new Set(newcomers.map(x => x.culture.id))].join(", ")}), each of a source`,
    mixed && newcomers.length >= livingThere.length * 0.2 && newcomers.every(x => sources.includes(x.culture.id)));
must(`some came alone (${newcomers.filter(x => x.single).length}), and families are of one culture`,
    newcomers.some(x => x.single) && livingThere.every(x => (!x.spouse || x.spouse.culture === x.culture) && (!x.mother || x.mother.culture === x.culture) && (!x.single || !x.spouse)));
const nc = newcomers.find(x => x.mind && !x.isMinor);
if (mixArea) mixArea.light = "dim";	// its background would give it (tools/chat.js)
const ncTalk = nc && Context.chat(kw, nc.id, [], { name: mixArea.name, summary: "a settlement", aspiration: "to get by" });
must(`a newcomer talks as one of their own people living among others ("${ncTalk && ncTalk[2].title}")`, ncTalk && ncTalk[2].cache === "person" && ncTalk[2].text.includes("a newcomer"));
must("every culture has its Mix", Canon.World.cultures.every(x => Canon.mix(x.id)));

// Promised in a settlement beyond town (Staging.md, s7): one of its own once the traveller comes there (the Mix's, built above).
{
    const home = mixArea;
    if (!home || !kw.communityHash[home.id]) throw new Error("visitors: no settlement beyond town was built above (the Mix), to promise someone in");
    const stays = context.Verbs.call(kw, "makePerson", { person: "wellwifeQ9", who: "a well-keeper who settled there", at: home.id }, { role: "author", card: 0 });
    must(`promised in ${home.name}, where the traveller isn't: nothing real${stays.ok ? "" : ": " + stays.refused}`, stays.ok && !kw.find("wellwifeQ9"));
    ks.travel(home.id);
    const ww = kw.find("wellwifeQ9"), there = kw.communityHash[home.id];
    must(`the traveller come to ${home.name}, they are one of its own (${ww && ww.jobType.id}), no visitor`,
        ww && there.personList.find(x => x === ww) && ww.community === there && !ww.visit && !ww.offStage);
    ks.travel(kw.homeArea);
}

// Foes (Staging.md, s8; Ken, 20 Dec 2026: "enemies should be able to exist in any area"): the same three, staged in town,
// in a settlement beyond it and where no one lives, are the same in each: promised till the traveller comes, then one with
// a mind a person, hostile and not one of the place's; a group, one of whom steps forward, and who fights for them all;
// what has no mind, fought as it is. Each subdued, then still there to be talked to, or killed.
{
    const { Staging, Influence } = context;
    const natures = require("./natures.js").read(), voxText = require("./voxText.js");
    const errors = Canon.checkFoeKinds(Canon.Data.quests.stories, natures, Canon.Data.town, voxText.reads);
    must(`the town's foes are each of a kind vox has, of its people${errors.length ? ": " + errors.join("; ") : ""}`, !errors.length);
    // Foes who are creatures new to the world (plan-new-creatures.md), each its story's: one with a mind, one without, and many. Their
    // texts are read by vox, or a stand-in for it till it can.
    {
        const { reads, vox } = voxText.tested();
        if (vox) console.log(`     (vox can't read a creature yet, "${vox}": a stand-in reads them here)`);
        const stories = Canon.Data.quests.stories, sorts = { "one with a mind": f => f.culture !== "none" && f.many === "one", "one without": f => f.culture === "none" && f.many === "one", many: f => f.many === "many" };
        const camel = k => k.replace(/ (.)/g, (_, c) => c.toUpperCase()), were = [], check = () => Canon.checkFoeKinds(stories, natures, Canon.Data.town, reads);
        const text = (name, like) => `creature ${name} like ${camel(like)} { looks "something never seen before"; hp 7 }`;
        const picked = Object.entries(sorts).map(([sort, is]) => {
            const i = stories.findIndex(st => st.foes.some(is));
            if (i < 0) throw new Error(`visitors: no story of the town has a foe of the sort: ${sort}`);
            const j = stories[i].foes.findIndex(is), f = stories[i].foes[j];
            were.push([f, { ...f }]);
            return { sort, f, id: Sim.foeId(i, j, f.role), like: f.kind };
        });
        const names = ["paleOne", "netTaker", "pitHand"];
        picked.forEach(({ f, like }, n) => Object.assign(f, { kind: names[n], newKind: text(names[n], like) }));
        must(`a story's new creatures pass: ${picked.map(p => `${p.f.kind}, like a ${p.like}`).join("; ")}${check().map(e => "\n  " + e).join("")}`, !check().length);
        const s = Sim.ofTown(), w = s.world, gv = w.verbsFor({ role: "game" });
        picked.forEach(({ sort, f, id }) => {
            const area = w.register[id].where.area, mine = () => gv.staged(area).find(r => r.uid === id), first = mine();
            if (w.currentArea !== area) s.travel(area);
            const met = mine(), real = w.find(id), lives = real && gv.residents(area).find(r => r.id === id);
            must(`${sort}: told as ${first.kind}, before they are met and after, with its text to ask for`, first.kind === `${f.kind}@${id}` && first.newKind === null && met.kind === first.kind && gv.abilities(id) === f.newKind && (sort === "one with a mind" ? lives && lives.kind === first.kind && first.people === Canon.peopleOf(f.culture) : !real));
        });
        const speaks = picked[2], group = w.register[speaks.id];
        if (w.currentArea !== group.where.area) s.travel(group.where.area);
        must("one of many who steps forward to talk is of their kind", gv.residents(group.where.area).every(r => r.id !== speaks.id + "Speaker") && context.Staging.speaker(w, group).entity === group.what.kind);
        const kept = context.Save.read(context.Save.write(s)).world;
        must("saved and taken up again: its text is there to ask for", kept.verbsFor({ role: "game" }).abilities(speaks.id) === speaks.f.newKind);
        // What is wrong with one is said, for its writer to set right.
        const { f, like } = picked[0], good = f.newKind;
        const wrong = { "a name that isn't the foe's kind": text("other", like), "a creature like none there is": text(f.kind, "moon bat"), "two creatures": good + "\n" + text("other", like), "a thing besides": good + "\nthing emberClub like club { while held { darkSight 4 } }", "one of another people": text(f.kind, "goblin"), "no mind, where its foe has one": text(f.kind, "cave bear") };
        const said = Object.entries(wrong).map(([what, newKind]) => { f.newKind = newKind; const e = check(); return `${what}: ${e.length === 1 ? e[0] : JSON.stringify(e)}`; });
        must(`a text that is wrong is refused, one reason each:\n       ${said.join("\n       ")}`, said.every((x, n) => [/makes other/, /no creature "moonBat"/, /makes paleOne, other/, /brings emberClub too/, /goblins/, /no mind/][n].test(x)));
        were.forEach(([foe, was]) => { Object.keys(foe).forEach(k => delete foe[k]); Object.assign(foe, was); });
    }
    const wilds = Object.values(kw.areaHash).find(a => a.id !== kw.homeArea && !a.settlement && a.card !== null);
    if (!wilds) throw new Error("visitors: no Area of the town's cards has no settlement, to put a foe in");
    if (!wilds.light) wilds.light = "dark";
    const c = Canon.culture(Canon.culturesAway(Canon.Data.town)[0].id);
    const of = { wants: "You want to be left alone.", culture: c.id, job: "bum", difficulty: "fair", role: "foe" };
    const told = {};
    [kw.homeArea, mixArea.id, wilds.id].forEach((at, i) => {
        if (kw.currentArea !== (i === 0 ? wilds.id : kw.homeArea)) ks.travel(i === 0 ? wilds.id : kw.homeArea); // staged from elsewhere
        const why = { card: 0 }, where = { area: at }, id = x => x + "Q10" + "abc"[i];
        Staging.stage(kw, { id: id("lone"), type: "person", what: { ...of, name: "the lone foe", who: "someone with a grudge", people: c.people, entity: null }, where, why });
        Staging.stage(kw, { id: id("band"), type: "group", what: { ...of, name: "the band", who: "three with grudges", kind: "cutthroat", many: true }, where, why });
        Staging.stage(kw, { id: id("bear"), type: "group", what: { ...of, name: "the bear", who: "a bear", kind: "cave bear", many: false, culture: null, job: null }, where, why });
        const before = !kw.find(id("lone")) && kv.fate(id("lone")) === null;
        ks.travel(at);
        const lone = kw.find(id("lone")), pv = kw.verbsFor({ role: "actor", person: "player" });
        Where.standBy(kw, kw.player, lone); // the traveller goes to where they are (in a settlement, where they lodge)
        const here = Staging.foesIn(kw, at).filter(r => /Q10/.test(r.id)).map(r => r.id.slice(0, 4));
        const speaker = Staging.speaker(kw, kw.register[id("band")]);
        const meter = [lone, speaker].map(Influence.attitude), words = Context.chat(kw, speaker.id, []).find(x => x.id === "t8").text;
        const homed = Staging.speaker(kw, kw.register[id("band")]) === speaker && [lone, speaker].every(x => kw.areaOf(x) === at && kv.inReach("player", x.id) && x.visit);
        pv.fight(speaker.id, "subdue"); // fighting the one who speaks is fighting them all
        const all = [id("band"), speaker.id].map(x => kv.fate(x)), after = Context.chat(kw, speaker.id, []).find(x => x.id === "t8").text;
        pv.fight(lone.id, "subdue");
        pv.fight(id("bear"), "subdue");
        pv.fight(id("band"), "kill");
        told[at] = JSON.stringify({ before, here, meter, homed, all, precarious: /precarious/.test(words) && !/precarious/.test(after), mercy: /at their mercy/.test(after), lone: kv.fate(lone.id), bear: kv.fate(id("bear")), dead: !speaker.isAlive });
    });
    const want = JSON.stringify({ before: true, here: ["band", "bear"], meter: [-3, -3], homed: true, all: ["subdued", "subdued"], precarious: true, mercy: true, lone: "subdued", bear: "subdued", dead: true });
    must(`foes in town, in ${mixArea.name} (a settlement) and in ${wilds.name} (no one's) are the same: promised, met, talked with, fought, subdued, killed${Object.values(told).every(x => x === want) ? "" : ":\n" + JSON.stringify(told, null, 1)}`,
        Object.values(told).every(x => x === want));
    ks.travel(kw.homeArea);
    const stayer = kw.find("loneQ10a");
    runHours(ks, 24 * 12);
    must("a foe in town stays where the story has them, past any visitor's days", stayer.isAlive && kw.home.personList.find(x => x === stayer) && kw.areaOf(stayer) === kw.homeArea);
}

// A faction's people (Generation.md, rule 24): none made while its culture is only sketched, nor of a people only factions
// are of while none of theirs is written; once one is (here a made-up culture, standing in for tools/faction.js's), one of
// it made where it holds, named from it, and knowing its secret as its own.
{
    const call = (verb, args) => context.Verbs.call(kw, verb, args, { role: "author", card: 0 });
    const natures = require("./natures.js").read();
    const lacking = Canon.factionPeoples(Canon.World);
    const [kind, nature] = Object.entries(natures).find(([, n]) => n.people && lacking.includes(n.people)) || [];
    if (!kind) throw new Error(`visitors: vox has no creature of a people only factions are of (${lacking.join(", ")}), to make one of`);
    const f = Canon.World.factions.find(x => x.people === nature.people);
    const wilds = Object.values(kw.areaHash).find(a => a.id !== kw.homeArea && !a.settlement && a.card !== null);
    ks.travel(wilds.id);
    const sketched = call("makePerson", { person: "factionQ11", who: "one of " + f.name, at: wilds.id, entity: kind, culture: f.id });
    must(`one of ${f.name} isn't made while its culture is only sketched: "${sketched.refused}"`, !sketched.ok && /only its sketch/.test(sketched.refused));
    const anyOf = call("makePerson", { person: "factionQ11", who: "a " + kind, at: wilds.id, entity: kind });
    must(`nor a ${kind}, the ${nature.people} living only in factions: "${anyOf.refused}"`, !anyOf.ok && /live only in factions/.test(anyOf.refused));
    const words = (k, n) => Array.from({ length: n }, (_, i) => `${k}${i}x`);
    f.culture = { id: f.id, name: f.name, selfName: "s.", people: f.people, gods: "g.", spearing: "s.", government: "g.", family: "f.", norms: ["debt: a test's."], opinions: ["the gods: a test's."],
        superstitions: ["s."], sayings: ["a", "b", "c"], oaths: ["o."], address: ["a stranger: x", "a child: y"], language: "l.", names: "n.", speech: "s.", heroes: ["h", "i"], mysteries: ["m."],
        regard: ["r", "s"], men: words("Faman", 80), women: words("Fawoman", 80), families: words("Fafam", 60).map(x => [x, x]), refs: f.traces.map(t => t.id) };
    const made = call("makePerson", { person: "factionQ11", who: "one of " + f.name, at: wilds.id, entity: kind, culture: f.id });
    const q = kw.find("factionQ11");
    must(`once it is written, one of ${f.name} is made, of it, named from it, from where it holds${made.ok ? "" : ": " + made.refused}`, made.ok && q && q.culture.id === f.id && /^Fa(man|woman)\d+x$/.test(q.text.nameFirst || kv.name(q.id).split(" ")[0]) && f.places.includes(q.visit.from));
    const theirs = Context.chat(kw, q.id, []).map(x => x.text).join("\n");
    must("and knows its secret and its traces' truth as its own", theirs.includes(f.secret) && f.traces.every(t => theirs.includes(t.truth)));
    delete f.culture;
    ks.travel(kw.homeArea);
}

// They come by themselves: the canon's town over two months.
const fresh = Sim.ofTown();
const fw = fresh.world, fv = fw.verbs;
let came = null;
for (let h = 0; h < 24 * 60 && !came; h++) { fresh.step(60 * 1000); came = fw.happenings.list.find(x => x.kind === "trader"); }
const who = came && fw.find(came.about[0]);
must(`traders come by themselves, told as the happening: "${came && came.text}" (day ${came && came.day})`, !!who && who.visit && came.text.includes(fv.name(who.id)));
const most = { trader: 0, other: 0 }, sum = { trader: 0, other: 0 };
let heard = false;
const stays = [];
const DAYS = 60;
for (let d = 0; d < DAYS; d++) {
    runHours(fresh, 24);
    for (const g of Object.keys(most)) { const n = Visitors.groupHere(fw.home, g).length; most[g] = Math.max(most[g], n); sum[g] += n; }
    const here = Visitors.here(fw.home);
    here.forEach(x => { if (!stays.includes(x.visit)) stays.push(x.visit); });
    heard = heard || here.some(x => Knowledge.known(fw, x.id).some(k => fw.find(k.h.from) && fw.find(k.h.from) !== x));
}
const arrivals = fw.happenings.list.filter(x => x.kind === "trader");
const distinct = new Set(arrivals.map(x => x.about[0])).size;
const regulars = (fw.home.regulars.trader || []).length, rares = (fw.rares.trader || []).length;
must(`over two months: ${arrivals.length} traders came, ${distinct} of them different people (regulars ${regulars} of ${Visitors.regularsSize(fw.home, trader)}, rares ${rares} of ${Visitors.raresSize(fw)}): the same ones come again`,
    arrivals.length > distinct && regulars <= Visitors.regularsSize(fw.home, trader) && rares <= Visitors.raresSize(fw) && distinct === regulars + rares);
const hirelingsCame = fw.happenings.list.filter(x => x.kind === "hireling").map(x => x.about[0]);
must(`rare hirelings came one after another: ${hirelingsCame.length} in two months, each new, each gone after their days`,
    hirelingsCame.length >= DAYS / (Visitors.kinds.hireling.stay[0] + 2) && new Set(hirelingsCame).size === hirelingsCame.length && Visitors.groupHere(fw.home, "hireling").length === 1);
const kindsCame = [...new Set(fw.happenings.list.filter(x => Object.values(Visitors.kinds).some(k => k.happening === x.kind)).map(x => x.kind))];
must(`others came too: ${kindsCame.join(", ")}`, kindsCame.length >= 3);
for (const g of Object.keys(most)) must(`${g}s: on average ${(sum[g] / DAYS).toFixed(1)} at once (aimed at ${Visitors.average(fw.home, g).toFixed(1)}), at most ${most[g]} (cap ${Visitors.cap(fw.home, g)})`, most[g] <= Visitors.cap(fw.home, g) && Math.abs(sum[g] / DAYS - Visitors.average(fw.home, g)) <= 0.4 * Visitors.average(fw.home, g));
must(`every trader's stay is ${trader.stay[0]} days or more`, stays.filter(s => s.kind === "trader").every(s => (s.left || s.until + 1) - s.since >= trader.stay[0]));
must("visitors hear the town's gossip from the people they meet", heard);
must("the happening's kinds are whole", Happen.checkTables().length === 0);
console.log(`Visitors check passed: ${checks} checks.`);
