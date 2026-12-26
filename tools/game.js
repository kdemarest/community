#!/usr/bin/env node
// The game's save (tools/chat.js; Ken, 18 Dec 2026, s1-s4): a game played a little with the stand-in models (a quest
// heard of and its first step written, a fact kept, a journey), saved, and taken up again by a new Chat and Play:
// what was said, the live quest and its plan, the traveller's record, where and when they are, and the things, all as
// saved; and a new game starts over. Nothing spent; its files in the system's temp folder.
//   node tools/game.js --check
const path = require("path"), fs = require("fs"), os = require("os");
const { Chat } = require("./chat.js");
const { Play } = require("./play.js");
const fake = require("./fakeModels.js");
if (!process.argv.includes("--check")) throw new Error("game: node tools/game.js --check");
const game = path.join(os.tmpdir(), `community-game-check-${process.pid}.json`);
const planRoot = fs.mkdtempSync(path.join(os.tmpdir(), "community-game-check-plans-"));
const models = { ...fake, game };
let checks = 0;
const must = (what, ok) => { if (!ok) throw new Error("game: " + what); console.log("ok   " + what); checks++; };
(async () => {
  const c1 = Chat(11, models);
  must("a new game when none is saved", !c1.resumed && c1.world.said.game);
  const p1 = Play(c1, { planRoot });
  const w1 = c1.world;
  // Where each Area opens off (Area.from; Staging.md, s6): every chain ends, at a largo or none, and the town opens off its place.
  const M = c1.model, homePlace = M.Canon.World.places.find(p => p.name === M.Canon.Data.town.place);
  Object.keys(w1.areaHash).forEach(id => w1.largoOf(id)); // throws for a from that is no Area, or a loop
  must(`every Area opens off another, up to a largo; the home settlement in ${w1.area(w1.largoOf(w1.homeArea)).name}`, w1.largoOf(w1.homeArea) === M.Canon.largoOf(homePlace).id
    && w1.area(w1.homeArea).from === homePlace.id && Object.values(w1.areaHash).every(a => a.kind !== "largo" || a.from === null));
  // What the game reads of a largo (the verb area, s11): its kind of largo, what it is, and what opens off it.
  const home = w1.verbsFor({ role: "test" }).area(w1.largoOf(w1.homeArea));
  let below = w1.homeArea; while (w1.area(below).from !== home.id) below = w1.area(below).from; // the Area the home's chain reaches the largo by
  must(`area: the home settlement's largo, ${home.name}, says its kind of largo (${home.largo && home.largo.kind}) and what opens off it, ${w1.area(below).name} among its doors`, home.largo && home.largo.words && home.largo.letsOnto.length && home.off.includes(below));
  // The cards' things (the register): real where the traveller is, staged elsewhere till they come.
  const recs = Object.values(w1.register).filter(r => r.type === "thing");
  must(`the cards' things promised: ${recs.filter(r => r.real).length} real where the traveller is, ${recs.filter(r => !r.real).length} staged`, recs.length
    && recs.every(r => r.real ? w1.itemList.list.includes(r.real) : !w1.find(r.id) && !M.Staging.near(w1, r)));
  // A fixture is never held; one in the home settlement stands at a place there, its giver's (at3).
  const fixtures = recs.filter(r => M.Where.fixture(w1, r.what.kind));
  const notes = recs.filter(r => r.what.words);
  must(`the cards' notes carry their words, for the game to show: ${notes.map(r => r.what.name).join("; ")}`, notes.length && notes.every(r => typeof r.what.words === "string"));
  const whereOf = r => M.Staging.where(w1, r.id);
  must(`the cards' fixtures stand, never held: ${fixtures.map(r => `${r.what.name} at ${whereOf(r).at || "the open of " + whereOf(r).area}`).join("; ") || "none"}`,
    fixtures.every(r => !whereOf(r).holder && (whereOf(r).area !== w1.homeArea || whereOf(r).at)));
  const st = c1.model.Canon.Data.quests.stories[0];
  const speaker = c1.people()[0].id;
  p1.learn(`Have you heard of ${st.topic}?`, speaker); // a quest heard of: its first step written behind
  await p1.idle();
  c1.deed(speaker, "The traveller juggled three eggs in the square.");
  const away = Object.values(w1.areaHash).find(a => a.id !== w1.homeArea && !a.settlement);
  await p1.act({ act: "travel", to: away.id });
  must(`travelled to ${away.name}: nothing staged there is left unmade`, !Object.values(w1.register).some(r => !r.real && r.type === "thing" && M.Staging.near(w1, r)));
  c1.world.playerRecord.talked[speaker] = 123;
  const before = { facts: w1.said.facts.length, turns: w1.said.turns, game: w1.said.game, quests: Object.keys(w1.liveQuests), steps: w1.liveQuests[0] && w1.liveQuests[0].steps.length,
    plan: w1.liveQuests[0] && w1.liveQuests[0].planDir, topics: [...w1.playerRecord.topics], visited: Object.keys(w1.playerRecord.visited), area: w1.currentArea, day: w1.verbs.time(), deeds: w1.playerRecord.deeds.length, things: w1.itemList.list.length };
  c1.save();
  const c2 = Chat(11, models);
  const w2 = c2.world;
  const p2 = Play(c2, { planRoot });
  const after = { facts: w2.said.facts.length, turns: w2.said.turns, game: w2.said.game, quests: Object.keys(w2.liveQuests), steps: w2.liveQuests[0] && w2.liveQuests[0].steps.length,
    plan: w2.liveQuests[0] && w2.liveQuests[0].planDir, topics: [...w2.playerRecord.topics], visited: Object.keys(w2.playerRecord.visited), area: w2.currentArea, day: w2.verbs.time(), deeds: w2.playerRecord.deeds.length, things: w2.itemList.list.length };
  must("resumed: what was said, the live quest and its plan, the record, where and when the traveller is, and the things, all as saved", c2.resumed && JSON.stringify(before) === JSON.stringify(after));
  must("the menu shows the quest's log and the place visited", p2.view().quests.find(q => q.card === 0).log.length === before.steps && p2.view().location.id === away.id);
  must("the person's talk time kept", w2.playerRecord.talked[speaker] === 123);
  const c3 = Chat(11, models, { newGame: true });
  must("a new game starts over: nothing said, no quests, a new id", !c3.resumed && c3.world.said.facts.length === 0 && !Object.keys(c3.world.liveQuests).length && c3.world.said.game !== before.game);
  fs.unlinkSync(game);
  console.log(`Game check passed: ${checks} checks.`);
})().catch(e => { console.error(e); process.exit(1); });
