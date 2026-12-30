// What people know, and how it spreads (sim/knowledge.js): the healer's knowledge, secrets, spreading, recall and its gaps, a fact out of
// shape refused, a correction, an alarm's speed, a save's round trip.
//   check:know; its program takes [--seed N]
// It needs a town with a healer. Which seeds have one changes whenever the town's names change (a culture's kit), so without --seed it
// takes the first seed from 42 whose town has one, and says so.
const model = require("../../tools/model.js");
const { Sim, Knowledge, Save } = model.load();
const at = process.argv.indexOf("--seed"), given = at < 0 ? null : Number(process.argv[at + 1]);
const build = seed => new Sim({ population: 30, clockRate: 1.0, seed, story: false });
const hasHealer = s => s.world.home.personList.list.some(p => p.isAlive && Knowledge.healerJobs.includes(p.jobType.id));
let seed = given === null ? 42 : given, sim = build(seed);
if (given === null) {
    while (!hasHealer(sim) && seed < 42 + 50) sim = build(++seed);
    if (!hasHealer(sim)) throw new Error("know: no town of seeds 42 to 92 has a healer (Knowledge.healerJobs); the check needs one");
    console.log(`(seed ${seed}: the first from 42 whose town has a healer)`);
}
const world = sim.world, v = world.verbs;
const people = world.home.personList.list.filter(p => p.isAlive && p.mind && p !== world.player);
const runDays = n => { const end = v.time().day + n; while (v.time().day < end) sim.step(60 * 1000); }; // a step of 60000 is an hour of game time

let checks = 0;
const must = (what, ok) => { if (!ok) throw new Error("know: " + what); checks++; console.log("ok   " + what); };
const facts = () => Object.values(world.knowledge.facts);
const healer = people.find(p => Knowledge.healerJobs.includes(p.jobType.id));
must(`the town has a healer (${healer && healer.id})`, !!healer);
const illnesses = facts().filter(f => f.kind === "illness");
const seen = illnesses.filter(f => Knowledge.holding(world, healer.id, f));
const unseen = illnesses.filter(f => !Knowledge.holding(world, healer.id, f));
must(`the healer knows the ailments of those who'd see them (${seen.length} of ${illnesses.length})`, seen.length > 0);
const ailmentOf = f => f.text.slice(f.text.indexOf(": ") + 2);
must(`and not of those who wouldn't, each for a reason (${unseen.length})`, unseen.length > 0 && unseen.every(f => { const pt = world.find(f.about[0]); return typeof Knowledge.toldHealer(world, pt, healer, ailmentOf(f)) === "string"; }));
const secret = facts().find(f => f.kind === "secret");
const outsider = people.find(p => !Knowledge.holding(world, p.id, secret) && !secret.about.includes(p.id));
must(`a secret is held only by its holders at first ("${secret.text}")`, !!outsider && Object.keys(secret.holders).length <= 2);
must("everyone knows a town fact; the player doesn't", people.every(p => Knowledge.holding(world, p.id, facts().find(f => f.scope === "settlement"))) && !Knowledge.holding(world, "player", facts().find(f => f.scope === "settlement")));
const fire = Knowledge.add(world, { text: "the mill burned down", kind: "event", scope: "holders", juice: 0.9, urgency: "alarm", holders: { [people[3].id]: { from: "saw it", day: v.time().day, sure: 1 } }, by: "sim" });
for (let m = 0; m < 30; m += 5) sim.step(5 * 1000); // five game minutes a step
const alarmed = people.filter(p => Knowledge.holding(world, p.id, fire)).length;
must(`an alarm travels in minutes: ${alarmed} of ${people.length} knew the mill burned within half an hour`, alarmed > people.length / 2);
const before = world.knowledge.told;
const teller = people.find(p => p.mind.traits.includes("gossip")) || people[0];
const news = Knowledge.add(world, { text: "the Sunwarden dropped the chain's pin at the dawn hoisting", kind: "event", by: "sim", about: [], scope: "holders", juice: 0.9, holders: { [teller.id]: { from: "saw it", day: v.time().day, sure: 1 } } });
runDays(10);
const heard = people.filter(p => Knowledge.holding(world, p.id, news)).length;
must(`fresh news travels: ${heard} of ${people.length} heard it in ten days, from one who saw it`, heard > 3);
must(`in ten days, people told each other things (${world.knowledge.told - before} tellings)`, world.knowledge.told > before);
const told = facts().flatMap(f => Object.values(f.holders)).filter(h => world.find(h.from));
must("each telling says who told it and when", told.length > 0 && told.every(h => Number.isInteger(h.day)));
const nothing = Knowledge.recall(world, healer.id, "the price of moon-silver in Szalvar");
must("recalling what no one knows says so, and logs a gap for Ken", nothing.none && world.knowledge.gaps.includes("the price of moon-silver in Szalvar"));
let refused = null;
try { Knowledge.add(world, { text: "x", kind: "event", by: "sim", about: [], scope: "nowhere" }); } catch (e) { refused = e.message; }
must("a fact out of shape is refused", !!refused && /scope/.test(refused));
// A test town has no story (its rumors are the canon's town's), so the check whispers one of its own.
const rumor = Knowledge.add(world, { text: v.name(outsider.id) + " waters the salt", about: [outsider.id], kind: "rumor", scope: "holders", holders: { [people[2].id]: { from: "heard it", day: v.time().day, sure: 0.5 } }, juice: 0.6, sure: 0.5, by: "sim" });
const knower = Object.keys(rumor.holders)[0];
Knowledge.correct(world, rumor.id, "It was never true: " + rumor.text, { [knower]: { from: "saw for themself", day: v.time().day, sure: 1 } }, "author");
must("a correction replaces what its holder recalls", Knowledge.known(world, knower).some(x => x.f.supersedes === rumor.id) && !Knowledge.known(world, knower).some(x => x.f.id === rumor.id));
const loaded = Save.read(Save.write(sim));
must("a save keeps it all", JSON.stringify(loaded.world.knowledge) === JSON.stringify(world.knowledge));
console.log(`Knowledge check passed: ${checks} checks; ${facts().length} facts, ${world.knowledge.told} tellings in ten days.`);
