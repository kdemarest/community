#!/usr/bin/env node
// Tomes (tomes.js; Ken, 17 Dec 2026): books of one trade, leveled I to III. Given to a worker of its trade, a tome goes
// on a glowing plinth where they work, and every worker of that trade in the settlement is that many steps more skilled
// while it stands there; taken off, their skill falls back.
//   node tools/tomes.js            the tomes a town could use: its trades, their workers and their skill
//   node tools/tomes.js --check    the checks (each says what it checks, as it passes)
// The canon's town (Sim.ofTown), with whatever trades it has: no person, trade or seed is named.
const model = require("./model.js");

const argv = process.argv.slice(2);
const context = model.load();
const { Sim, Tomes, JobTypeHash, Context, Knowledge, Visitors } = context;
const sim = Sim.ofTown();
const world = sim.world, v = world.verbs, town = world.town;
const skillNames = ["unskilled", "skilled", "excellent", "epic"];
const workersOf = (c, jobId) => c.personList.list.filter(p => p.isAlive && !p.isMinor && !p.visit && p.venue && p.jobType.id === jobId);
// The trades the town has workers in, that tomes teach, the most worked first.
const trades = [...new Set(town.personList.list.filter(p => !p.isMinor && !p.visit && p.venue).map(p => p.jobType.id))]
    .filter(id => Tomes.taught(JobTypeHash[id])).sort((a, b) => workersOf(town, b).length - workersOf(town, a).length);

if (!argv.includes("--check")) {
    trades.forEach(id => console.log(`${Tomes.title(id, 1).replace(/ I$/, "").padEnd(18)} ${workersOf(town, id).map(p => `${v.name(p.id)} (${skillNames[p.skillAt(id)]})`).join(", ")}`));
    process.exit(0);
}

let checks = 0;
const must = (what, ok) => { if (!ok) throw new Error("tomes: " + what); checks++; console.log("ok   " + what); };
const stand = p => { world.player.circle.x = p.circle.x; world.player.circle.y = p.circle.y; }; // the traveller before them (tools/play.js before)
const talk = p => Context.chat(world, p.id, []).find(x => x.id === "t10").text;

const makers = Object.values(JobTypeHash).filter(Tomes.taught);
must(`every trade that makes something has three tomes, "I" to "III" (${makers.length}: ${makers.map(j => j.id).join(", ")}); no service or seller has any`,
    makers.every(j => Tomes.title(j.id, 3).endsWith(" III")) && Object.values(JobTypeHash).filter(j => (!Tomes.makes.includes(j.produces.id) && !Tomes.alsoMakers.includes(j.id)) || Tomes.sellers.includes(j.id)).every(j => !Tomes.taught(j)) && Tomes.taught(JobTypeHash.alchemist));

const job = trades[0], workers = workersOf(town, job), worker = workers[0];
const born = new Map(town.personList.list.map(p => [p.id, p.skillAt(p.jobType.id)]));
const output = () => workers.reduce((s, p) => s + p.productionForAspect(p.jobType.produces.id), 0);
const before = output();
const t1 = Tomes.make(world, job, 1, world.player);
const other = town.personList.list.find(p => !p.isMinor && !p.visit && p.venue && Tomes.taught(p.jobType) && p.jobType.id !== job);
must(`a worker of its trade sees the traveller carries ${t1.name}, and brings it up first; a worker of another trade doesn't`,
    talk(worker).includes("Bring it up first") && talk(worker).includes(t1.id) && !talk(other).includes(t1.id));

stand(worker);
v.give("player", worker.id, t1.id);
const plinth = world.siteList.find(s => s.id === t1.plinth);
must(`given to ${v.name(worker.id)}, a ${JobTypeHash[job].name}, it stands on a plinth made where they work (${worker.venue.text.name}), and the plinth glows`,
    plinth && plinth.plinth.venue === worker.venue.id && !t1.holder && !worker.inventory.list.includes(t1) && Tomes.glows(world, plinth));
must(`every ${JobTypeHash[job].name} of the town is a step more skilled (${workers.map(p => `${v.name(p.id)}: ${skillNames[born.get(p.id)]} to ${skillNames[p.skillAt(job)]}`).join(", ")}), up to epic; no one else is`,
    workers.every(p => p.skillAt(job) === Math.min(3, born.get(p.id) + 1)) && town.personList.list.filter(p => p.jobType.id !== job).every(p => p.skillAt(p.jobType.id) === born.get(p.id)));
must(`and they make more (${before.toFixed(2)} to ${output().toFixed(2)} a day, as the sim counts it)`, workers.some(p => born.get(p.id) < 3) ? output() > before : output() === before);
const news = Object.values(world.knowledge.facts).find(f => f.text.includes(t1.name));
must(`it is news, told by those who saw it: "${news && news.text}"`, news && workers.filter(p => p !== worker && p.venue === worker.venue).every(p => Knowledge.holding(world, p.id, news)));
must("a worker of the trade speaks of the tome where they work", talk(worker).includes("stands on a glowing plinth where you work"));

const t3 = Tomes.make(world, job, 3, world.player);
v.give("player", worker.id, t3.id);
const t2 = Tomes.make(world, job, 2, world.player);
v.give("player", worker.id, t2.id);
must("only the highest level on a plinth counts: with I, III and II given, III's three steps, up to epic", workers.every(p => p.skillAt(job) === Math.min(3, born.get(p.id) + 3)));

const taker = other;
stand(taker);
taker.circle.x = t3.circle.x; taker.circle.y = t3.circle.y;
v.take(taker.id, t3.id);
const plinth3 = world.siteList.find(s => s.plinth && s.plinth.venue === worker.venue.id && !Tomes.glows(world, s));
must(`taken off its plinth (by ${v.name(taker.id)}), III counts no longer: II's two steps now, and its plinth is dark`, workers.every(p => p.skillAt(job) === Math.min(3, born.get(p.id) + 2)) && plinth3);
[t1, t2].forEach(t => { t.circle.x = taker.circle.x; t.circle.y = taker.circle.y; v.take(taker.id, t.id); });
must("with none on a plinth, everyone is as skilled as they were born", town.personList.list.every(p => p.skillAt(p.jobType.id) === born.get(p.id)));
const dark = world.siteList.filter(s => s.plinth && s.plinth.venue === worker.venue.id);
worker.circle.x = taker.circle.x; worker.circle.y = taker.circle.y;
v.give(taker.id, worker.id, t3.id);
const back = world.siteList.find(s => s.id === t3.plinth);
must(`given back, it goes on a dark plinth there again (${dark.length} of them), not a new one, and lifts them three steps again`,
    dark.includes(back) && world.siteList.filter(s => s.plinth && s.plinth.venue === worker.venue.id).length === dark.length && Tomes.glows(world, back) && workers.every(p => p.skillAt(job) === Math.min(3, born.get(p.id) + 3)));

const visitor = Visitors.arrive(world, town, "journeyman", sim.seed + 1);
if (!visitor) throw new Error("tomes: no journeyman could come to the town, to be given a tome");
const child = town.personList.list.find(p => p.isMinor);
const t1b = Tomes.make(world, job, 1, world.player);
stand(child);
v.give("player", child.id, t1b.id);
must("a tome given to a child is only carried", t1b.holder === child && !t1b.plinth);
const tv = Tomes.make(world, visitor.jobType.id, 1, world.player);
stand(visitor);
v.give("player", visitor.id, tv.id);
must(`a tome given to a visitor of its trade (${v.name(visitor.id)}, a journeyman ${visitor.jobType.name}) is only carried: they work here, but it isn't their workplace`, tv.holder === visitor && !tv.plinth);

// Where they come from: a rare trader may bring one (forced here: a rare, and the odds 1; put back after).
const share = Visitors.regularShare, odds = Tomes.traderOdds;
let trader;
try {
    Visitors.regularShare = 0;
    Tomes.traderOdds = 1;
    Visitors.here(town).filter(p => p.visit.kind === "trader").forEach(p => Visitors.leave(world, town, p));
    trader = Visitors.arrive(world, town, "trader", sim.seed + 2);
} finally {
    Visitors.regularShare = share;
    Tomes.traderOdds = odds;
}
if (!trader) throw new Error("tomes: no rare trader could come to the town");
const ware = trader.inventory.list.find(t => t.tome);
const wareTalk = Context.chat(world, trader.id, []).find(x => x.id === "t10").text;
must(`a rare trader (${v.name(trader.id)}) brings ${ware && ware.name}, of a trade the town has workers in, and knows it for the rarest thing they sell`,
    ware && workersOf(town, ware.tome.job).length && wareTalk.includes("the rarest thing you carry") && wareTalk.includes(ware.id));
stand(trader);
v.pay("player", trader.id, 1);
v.give(trader.id, "player", ware.id);
const buyer = workersOf(town, ware.tome.job)[0];
must(`bought, it is the traveller's, and ${v.name(buyer.id)}, a ${JobTypeHash[ware.tome.job].name}, asks after it first`, ware.holder === world.player && !ware.plinth && talk(buyer).includes("Bring it up first"));

// A quest's reward (tools/live.js): the Author ends a quest with a tome, made into the hands of one in its minds.
const { rewardProblem, giveReward } = require("./live.js");
const resident = id => town.personList.find(x => x.id === id && x !== world.player && x.mind);
const giver = workersOf(town, job)[0];
const ending = { now: "It is over.", minds: [{ person: giver.id, line: "I mean to hand the traveller my old book.", opens: "yes" }], replies: [], next: null, done: "it went well",
    reward: { person: giver.id, tome: { job, level: 2 } } };
const wrong = [
    [{ ...ending, done: null }, "isn't done"],
    [{ ...ending, minds: [] }, "no line in minds"],
    [{ ...ending, reward: { person: giver.id, tome: { job: "bum", level: 1 } } }, "no tome teaches"],
    [{ ...ending, reward: { person: giver.id, tome: { job, level: 4 } } }, "not 1, 2 or 3"],
    [{ ...ending, reward: { person: "nobody", tome: { job, level: 1 } } }, "isn't { person"]
];
must("a quest's reward is checked: only at its end, in the hands of one in its minds, a tome of a trade, I to III; a step with none is fine",
    rewardProblem(context, ending, resident) === null && rewardProblem(context, { ...ending, reward: null }, resident) === null && rewardProblem(context, { ...ending, done: null, reward: undefined }, resident) === null
    && wrong.every(([st, says]) => (rewardProblem(context, st, resident) || "").includes(says)));
const rewardId = giveReward(world, ending, "a test quest", 0);
const reward = world.find(rewardId);
must(`ended with it, the tome (${reward && reward.name}) is made into ${v.name(giver.id)}'s hands, to hand over`, reward && reward.holder === giver && reward.tome.level === 2 && reward.tome.job === job && !reward.plinth);

const loaded = Sim.load(sim.save());
const lw = loaded.world, lt = lw.town;
must("a save keeps the tome on its plinth, and the skill it lifts", lw.itemList.find(t => t.id === t3.id).plinth === back.id
    && workersOf(lt, job).every(p => p.skillAt(job) === Math.min(3, born.get(p.id) + 3)));
console.log(`Tomes check passed: ${checks} checks.`);
