# Plan: community's minds, from here (3 Dec 2026)

This is the order of work, from community today to minds that move into vox. NPC Minds.md is the design and the decisions; this file is the order. Every phase ends in something Ken can see: a printout from a Node tool, a page, or a test report. We are deliberately overbuilding the detail (Ken: "we're going all dwarf fortress"); a checkpoint after phase 9 trims it, once real token counts and test scores show what matters.

**Standing constraints for every game** (Ken, 5 Dec 2026; now in vox's `Core Canon.md`, "Towns, and what peoples know", with their reasons; `Generation.md` rules 11 to 15 apply them, and "People, and what they cost"): a town has 1 to 99 residents, most about 20; humans knew nothing of the deep before the Spearing, save a rare few groups who live apart; peoples know little of each other, traders more; empty, burned and makeshift buildings are part of a town; towns range in fortune far more than Skyrim's. Minds are rolled free; a model writes about someone only when the game needs them, in batches. **Companions:** the player travels with at most three companions at once (Ken, 5 Dec 2026).

**Done so far:** the review (REVIEW.md); errors are loud (`console.assert` throws); the model is split from the page (`world.js`, `Sim`); `tools/sim.js` runs it in Node; the review's bug list is fixed; community is in `jslint`. Quests are validated but not run, until phase 3.

## 1. Foundations

Everything later needs these: tests that repeat, notes that can be replayed, and `/undo`.

1. **Seeded randomness.** *Done, 3 Dec 2026.* `Math.rng()` (sfc32, `Math.seedRandom(seed)` in `utilities.js`) replaces `Math.random` across the model, and ids are a count, not the time. `Sim` requires a seed. The page takes `?seed=N` and prints the seed of each new town; `tools/sim.js` takes `--seed N`. Two runs with seed 42 print the same 174 lines, word for word.
2. **Save and load.** *Done, 3 Dec 2026.* `sim.save()` and `Sim.load(text)` (`save.js`) write the whole object graph as JSON. Each object is written once, and references between them come back exactly. Static data (job types, quest data, name lists) is saved as its path. Stored closures were replaced with data, so a saved sim holds no functions, and one that did would fail loudly, naming where. `tools/sim.js --check-save` and `tools/page.js` prove it: a loaded save writes back the same text, and a day later the loaded sim and the original match byte for byte. 30 people take about 160 KB, saved in 50 ms and loaded in 90 ms.
3. **The verb registry.** *Done, 4 Dec 2026.* `verbs.js` holds one table of verbs. Each verb has its arguments and types, who may call it (sim, author, actor), its check and its effect.
   - **16 verbs at first (27 after phase 3), all things the sim can really do.** Queries: `has`, `gold`, `isAt`, `whereIs`, `isAlive`, `job`, `relation`, `time`, `help`. Actions: `give`, `pay`, `take`, `drop`, `goTo`, `resume`, `say`. People now carry gold, and things know who holds them.
   - **The verbs other phases need come with those phases,** so a verb never exists without its effect: `setStage` with the quest runtime (phase 3), routines with packages (phase 4), `remember` and `opinion` with the mind's data (phase 5), `knows` and `recall` with knowledge (phase 8).
   - **How each caller uses them.** Code calls `world.verbs.give('maren','player','foundersLamp')`, and a refusal throws `VerbRefused` with the reason. An actor makes tool calls, `Verbs.call(world,'give',{to,thing},{role:'actor',person})`, and only as its own person: it never names itself, and a refusal comes back as data, in the same turn.
   - **Everything is recorded.** Every action and every refusal goes into `world.verbLog`, which is saved with the sim.
   - **One table, several outputs.** `verbs.d.ts` (about 1,100 tokens, valid TypeScript), the actor's own typed file, the actor's tool definitions and `help(topic)` are all written from the table.
   - `node tools/verbs.js --test` makes 44 checks: every effect, every refusal, the actor's rules, the record, and save and load.

*Ken sees:* `node tools/sim.js --seed 42` printing the same town twice; `node tools/verbs.js` printing the typed file (`--for actor` for what an NPC's mind gets).

**Testing, as vox does** (Ken, 3 Dec 2026: vox's notes on running tests efficiently): the model in Node (`tools/sim.js`); the whole page in Node with linkedom (`tools/page.js`), in seconds; Ocular only for real pixels, in a hidden page of community's own (`OCULAR_PAGE=community`).

## 2. The model test suite (d3)

**Held until there is something to judge answers against** (Ken, 3 Dec 2026). The suite grows in two stages:
- **Author tests, after phase 3:** a quest a model writes can be checked by machine (it parses, it validates, the automatic playthrough finishes it). That needs the verbs and the quest runtime, nothing more.
- **Actor tests, after phase 9:** an NPC's answer can only be judged against a whole mind and context. Before then, the scores would measure our thin scaffolding, not the model.

From then on, each phase adds its own tests to the suite.

**The author tests: done, 4 Dec 2026** (`node tools/author.js [--models ...] [--briefs ...] [--judge]`).
- Four briefs (`tests/author/briefs.js`): a brother's debt with several ways to settle it, a lost toy, a letter whose answer depends on the player, a night vigil that fails if the player leaves.
- Each model gets `verbs.d.ts`, the cinnamon quest as the example, and the town at seed 42: every person with their family, every place and thing (`--town` prints it, about 12 KB).
- Each answer is checked by machine: one code block, it loads, its types hold (TypeScript, strict, `tools/typecheck.js`), it validates, and the automatic player finishes it. `--judge` has Opus score the ones that pass, side by side: fit, use of the town, writing, play.
- Through `claude -p` on Ken's subscription, with no tools and our own system prompt: 12 quests and the judge in about 4 minutes. At API prices that would be about $1.
- **First full run:** Sonnet and Opus 4 of 4, Haiku 3 of 4 (an alias id it made up). Opus scores 4 to 5 everywhere and uses the families best; Haiku and Sonnet write working quests that ignore the town. The runs, answers and report are in `tests/author/runs/` (not tracked).
- **What the first runs taught the game** (each was fixed, and each made the quests more honest):
  - Nothing needed nearness: the automatic player took a toy from across town. Now giving, paying, taking, opening, closing, persuading and talking need the two within reach (`inReach`: one place no bigger than a building, or a step apart). The page's dialog offers to walk over to someone out of earshot. The player and whoever they talk with stand still until the talk ends.
  - `goTo` takes a person or a thing as well as a place, and follows a person who walks.
  - Every model used `w.has` on a thing the quest would make later, which threw. A quest now lists what it makes (`makes`); `has` says no one carries such a thing until it is made, and `make` refuses anything unlisted.
  - The test cast's spots and things lay just outside their places (picked on the edge), so `whereIs` said "outdoors". The lamp now starts in Maren's hands, as the quest says.
  - The automatic player tries one action at a time, the quest's own people and things and its marker first, then waiting. All five quests play through in about 7 s (from 20 s).

1. **Scenes:** a fixed set of synthesized moments, written in the shape vox will send: an angry bear two meters from the player; the player naked; seven traps in three rooms and 40 blocks; a vast hall where undead can be heard groaning; plus town moments (a famine, a wedding, a stranger asking for the healer).
2. **Briefs:** "write a quest where...", "answer the player as this person", "plan your day".
3. **Runs:** each brief goes to Haiku, Sonnet and Opus, with the typed verbs and one example. We count the errors automatically (the validator), and Opus and Ken judge the quality.
4. **Cost:** run through the subscription bridge (phase 10's plumbing, built small here), so no API charges, but each run counts against Ken's usage limits. On the API instead, a full run costs a few dollars (US).

*Ken sees:* a report: each model's error rate and score, per brief, with the worst answers quoted.

## 3. The quest runtime (d1)

*Done, 4 Dec 2026.*
1. **Quests are JS objects shaped like Skyrim's** (`quest.js` runs them, `questData.js` holds them):
   - aliases, filled by a fixed id or by tests when the quest starts;
   - numbered stages that stick: each step, a running quest jumps to the highest stage whose `when` holds;
   - objectives and log lines for the journal, with a marker for the map;
   - topics (choices, greetings, goodbyes and replies), gated by stage and condition, with `next`, `then`, `once` and `end`.
   - Every effect goes through the verbs. A quest's functions act as `{ role: 'author', quest }`, so the record names the quest. Conditions get a handle that may only ask: an action there throws.
   - New verbs for it: `setStage` (an actor only for stages that list its alias in `setBy`), `quest`, `persuade` (a seeded roll, recorded), `open`, `close`, `isOpen`, `make`, `name`, `age`, `gender`, `skill`. 27 verbs now. The player may `goTo` themselves.
   - The shape is typed at the end of `verbs.d.ts` (about 12 KB in all). TypeScript's checker, in strict mode, accepts every quest in `questData.js` against it.
2. **The old quests are translated:** The Keeper's Secret, A Ring in the Wrong Pocket, the tavern room (repeatable), and the July 2020 cinnamon fetch. The old small talk is now an endless quest, `smallTalk` (earlier d2). The dialog view and the journal run on the new runtime. The old script engine is gone.
3. **The automatic playthrough:** `node tools/quests.js` plays each quest to completion through the player's own verbs and the page's talk. It searches best first, from saved copies of the sim, and fails any quest it can't finish. All five pass, in about 7 s (20 s at first). It checks the quests' types first. The validator (`Quest.validate`) names every error in a quest before it runs.
4. **Fixed on the way:**
   - A second town built in one process got other names than the first from the same seed: the name lists were shuffled in place.
   - The name lists were written into every save. Now they are saved by path, and saves are 30% smaller.
   - Loading is 3 times faster (no string built per field, and assignment where no setter needs `defineProperty`).

*Ken sees:* `node tools/quests.js` (add `--lines` for the talk), playing each quest through, stage by stage.

## 4. Stints (d2; called packages until 28 Dec 2026)

*Done, 4 Dec 2026.*
- `routine.js`: eleven routines (trade, early, evening, guard, temple, leisure, child, little, domestic, indigent, idle), each a list of stints `{ from, to, do, at, if, unless }`, chosen by job, and for children by age. Exceptions on top: every seventh day is a rest day for most; half of each barracks' guards keep the night watch. Places are place kinds (home, work, tavern, shop, kin, temple, school...), each picked once when a stint begins; visiting goes to a relative's home.
- The schedule strings, their glyphs and the location-type classes are gone from `habit.js`.
- Checked when the module loads: every routine covers every hour with an unconditional stint, and names only activities, places and conditions that exist. The shape is typed at the end of `verbs.d.ts`, so a model can write routines.
- New verb `doing(who)`: the activity, where, and until when (or an errand, sent by goTo). 29 verbs.
- `node tools/sim.js --check-routines`: a week in which everyone must reach every stint's place in time. Eight towns of 60 pass, with the rest day and the night watch.

Planned as:
1. Routines become blocks: `{ from, to, do, at, unless }`, one set per job, with exceptions (sick, festival, night watch).
2. The schedule strings and their glyph letters go.

*Ken sees:* `tools/sim.js --follow <person>` printing a day: where they went and why.

## 5. The mind's data (m1–m25)

*Done, 4 Dec 2026.*
- `mind.js`: every person has a mind (`person.mind`) of the 25 parts, each with its writers. Seven are read from the sim whenever asked, so they can't disagree with it: identity, role, mood, habits (the routine and `doing`), possessions, home, and the lineage in the backstory. The rest are stored and saved; most are empty until the phase that fills them (6, 7, 8, 10, 11, 12), and the mind says which.
- `write(part, value, role)` refuses a fact (a part read from the sim) and any part that isn't the writer's: the actor can never change a fact.
- Needs, thoughts and mood work now, as RimWorld's: food, rest and joy fall each hour, and the routine fills them where it happens (a meal, sleep, a drink, a visit); low needs bring thoughts (hungry, exhausted), and so do some hours (a drink after work, saw family); the mood is 50 plus the thoughts. New verb `mood(who)`; 30 verbs.
- Saves grow from 112 KB to 152 KB (the empty parts of 49 minds, ancestors included).
- **Needs come before errands** (Ken, 4 Dec 2026). A quest's `goTo` held Corwin at his stall until he starved (mood 18 by evening). Now someone on an errand breaks off when food or rest falls below 20, eats or sleeps (`doing` says so), and goes back at 80. `--follow corwin` shows it.

Planned as:
1. The mind's parts on Person, each tagged with who writes it: **sim** (facts), **vox** (the situation), **author** (canon and the starting mind), **actor** (subjective notes only: beliefs, thoughts, opinions, plans, memory). Facts belong to the sim; the actor can never change one.
2. Saved and loaded with the sim (phase 1).

*Ken sees:* `node tools/mind.js <person>`, which prints one whole mind, every part labeled with its writer.

## 6. Generation: roll, then write

*Done, 4 Dec 2026.*
- **The canon** (`canon.js`, its shape and checks; `canonData.js`, the canon itself): world, region, culture and settlement. Opus wrote it through `node tools/canon.js` (3 minutes, about $0.30 at API prices): the town is **Kettlewater**, on a lake called the Kettle, in the Brannock, a hill country of iron and sheep in the kingdom of Ostreval, in a world called the Brede. The faith is the Lantern Way (the Patient Lamp; priests are Tenders); the rest day is Lampday. Money is one coin, the **tallet** (Ken, 5 Dec 2026), and foreign coins are things. `node tools/canon.js --print` shows it all; edit it by hand or write it again with `--brief`.
- **The tables** (`mindTables.js`) and **the roll** (`generate.js`): every living person's traits (36, in excluding pairs), values (13), body, life events, relationships, opinions, secrets, goals, quirks, speech tics, perception, limits and belongings at home, weighted by job, traits and values. Each person rolls from a generator of their own (the town's seed and their id), so the town and its days are exactly what they were before minds were rolled: seed 42's two days print the same, word for word. About 0.2 s for 60 people.
- **The life** is the sim's facts (born to, lost a parent, married, children born, widowed), plus one rolled event for childhood, one for youth and about one a decade after. An event with someone in town makes the relationship on both sides, each in their own words ("bullied me as a child" / "we never got on, since we were children"), and a secret on both sides where it should (an affair). Events never pull against earlier ones between the same two: a bully is never also the oldest friend.
- **Opinions (m11) are seeded** from traits and values: two to four stances on topics in general words (the faith, the ruler, taxes, strangers, magic, the old ways...), which the actor will say in the canon's. The author may now write m11 as well as the actor.
- **Checks** when a town is built (loud): no excluding traits, events in age order and no older than the person, everyone an event, secret or relationship names exists (alive or among the ancestors), relationships within -100 to 100. The tables are checked when they load.
- **The prose** (`tools/prose.js`): Sonnet writes each person's backstory paragraph and three sample lines once, from the rolled mind and the canon, held to the facts. It is kept in `.cache/prose/` (not tracked), keyed by what it was written from, so a mind rolled differently is written again and the same one never. About $0.014 a person at API prices (on the subscription), 4 at a time. The page has no model to call, so its minds go without prose until the bridge (phase 10).
- **Saves grow** from 152 KB to about 230 KB.
- **Added 5 Dec 2026** (Ken's d1–d7):
  - **Knots** (`MindTables.knots`): a relationship whose events pull both ways, with the story that holds them together ("he bullied me as a boy, then pulled me out of the fire"). A contradiction is allowed only when a knot explains it; the check throws otherwise (d3). Some knots arise when a rolled event would contradict an earlier one; others are rolled on purpose. Seed 42 has three to eight per town.
  - **Tolerated exceptions** (`MindTables.exceptions`): a person whose limit their job asks them to break (a guard who keeps the rest day), held one of three ways: tolerated (a coworker covers, and both remember it), suffered (they work it and resent it, a thought each rest day), or hidden (a secret on both sides). The routine honors it (`restDayOff`, `routine.js`).
  - **Same-gender marriages** (d4). Money was one coin, the tallet, for a day; then salt, in the town's measure (below).
  - **Skyrim's names gone**: the test cast and quests were Kettlewater's for a day (Corwin, Maren, Osric, Dunstan, Aldous; the Drowned Bell), then Lanternfall's (below); the Founder's Lamp; *The Keeper's Secret*, *A Ring in the Wrong Pocket*).
  - **The world of the game** (`Generation.md`, `tools/world.js`, `canonWorld.js`): the line Ken drew on 5 Dec 2026 makes generating each game community's work, inside vox's `Core Canon.md` (the world is Delkus). Opus writes a sketch (history within the fixed ages, lost civilizations, deep powers, places, five to eight cultures), then each culture whole (faith, belief about the Spearing, government and how offices are won, tech, light, food, salt measure, norms on 15 dimensions, opinions on 12 topics, language and names, lexicon, mysteries, regard for the others). The town waits (Ken: "wait on the town itself"): `canonData.js` is still Kettlewater.
  - **The town: Lanternfall** (Ken, "d3 your call"; `tools/canon.js`, `canonData.js`, `Generation.md` layer 3): the Ostrel's town under the March's one magic sun, with Vesari newcomers. Salt is money (`person.salt`; the verbs `salt` and `measure`, "10 brzany"; `{salt:N}` in the tables). People are named by the culture (Polish-modelled; family names in a man's and a woman's form, `CultureBase.surnameFor`). No cowboy. The mind tables lost their surface words (rain, wolves, the lake, a horse). The test cast are Jarosz, Jagna, Dobromir, Sambor and Lutobor; the inn is the Pod Stropnikiem; Jarosz's con is water steeped under the Jaśnica; Lutobor hides by the Gorzka; the fetch is smoked eel (`fetchEel`). The prose writer knows the Spearing was 31 Darks ago, so anyone older was born under the sun.
  - **Insight and Influence** at the foot of every conversation (`insight.js`, `influence.js`, `Influence.md`): Insight asks the Author why the talk goes as it does, through the bridge `tools/serve.js`; Influence gives one new hint on moving someone the player is after, remembered so hints don't repeat. Standing toward the player now shifts `persuade`.

Planned as:

Most of a mind comes from tables, the way community already makes families and jobs. Tables give the structure: cheap, seeded, repeatable. Then the author model writes the prose once per person (the backstory paragraph, sample lines of speech), constrained to the rolled facts, and it is saved.

1. **Canon first (c3–c5):** world, region, culture and settlement, following Aripog's recipe chain (World → Region → Race → Culture → Customs → Settlement → Happening). The culture includes money words, units, oaths, taboos and forms of address.
2. **A table for each part of a mind:**
   - m2 body: build, marks, ailments, by age and job
   - m3 backstory: life events by decade, job and culture, like a lifepath
   - m5 traits: a RimWorld-style list with exclusions
   - m6 values: two or three picked from a list
   - m14 secrets, often about someone else
   - m15 goals, from values, traits and role
   - m19 quirks
   - m20 speech: region and culture profiles written once; individual tics from a table
   - m21 perception, from job and traits
   - m23 limits, from values
   - m24 possessions, from job and wealth
3. **Relationships come from events.** A backstory event that involves two people (worked the mine together, courted, cheated at dice) creates the relationship and its reason (m10), as Dwarf Fortress does. Opinions (m11) are seeded from traits, values and events.
4. **Checks:** every rolled mind passes loud checks (no traits that exclude each other, events in age order, every secret's subject alive or remembered as dead).

*Ken sees:* `tools/mind.js --roll 5`: five people, all parts filled, before and after the author writes their prose.

## 7. Perception and situation

*Done, 5 Dec 2026* (`perception.js`, `tests/perception/scenes.js`, `node tools/perceive.js`):
- **The percept**, in the shape vox will send: what (person, creature, thing, sound, smell, air, place), plain words and words for a poor glimpse, the sense, metres and direction, certainty, hidden or not, the cues on it (details only those who look for them see, each with a tag and a weight) and its gist (what it adds to a place's feel). A scene is percepts plus where and the light. Checked loudly.
- **Two layers.** The first is **Flogue's** (Ken asked that it follow Flogue's perception: `flogue/src/entity.js`, `canTargetEntity`; `dataMonsters.js`, SENSES): sight by distance and only where it is lit, except within dark vision (humans, Sun Children, have none; Earth Children do, Flogue's default and Core Canon's for dwarves); anything adjacent; what stinks is smelled; a thing's own light shows it from farther; sneaking shortens the watcher's sight; the invisible needs see-invisible. Flogue's sense names are kept (sight, darkVision, smell, xray, invisible, blind). In vox this layer is vox's, before it sends anything. The second is **attention**: the person's perception (m21, notices and misses) picks which cues they see; the cues they don't see only colour the feel ("something here is wrong: the skin prickles"). Three or more of a countable kind are counted ("seven traps"). Failing eyes halve sight; hard of hearing halves hearing.
- **Every notice and miss the tables roll has its tags** (`Perception.noticeTags`, `missTags`), checked when it loads.
- **Community's own scenes** (`Perception.sceneOf`): everyone and everything in sight in the same room, venue or home, or outdoors together, with how they look (age and sex, what they are doing, armed, a heavy purse, miserable, marks of their trade, scars, ailments), known people by name, and the Squall at night. Light by the hour; homes are lamplit.
- **The four test scenes** are Ken's d3 examples set in Delkus: a tusked cave beast two metres away, the player naked in the Targ, the old waystation's three rooms and seven traps, Bellhollow's black hall with the dead groaning below.
- `node tools/perceive.js [beast|naked|traps|undead|here:<person>] [--people a,b,c] [--hour H]` prints the raw percepts, then three people's views; `--check` (16 checks): a rogue counts all seven traps and no one else sees one, those who don't feel the place is wrong, a dwarf sees the fallen bell in the dark and a human doesn't, and more.
- **Added the same day** (Ken's d3): the sim builds the canon's town size (`Sim.populationFor`; a few more from filled-out families is fine), down to a town of one (`testCast: false`, `tools/sim.js --no-cast`); buildings have a state (kept, makeshift, empty, burned, ruined; `Derelict`), set by the town's fortune (`settlement.fortune`: Lanternfall is struggling, with three derelicts and two makeshift homes). Two bugs found on the way: a baby could lose a parent at age 1, and a lone child could be made with no grown-up in town.
- **Still to do:** things have only ids ("a dobromir ring"); the sim has no sneaking, light sources or smells of its own yet; what a view leaves behind (a memory, a thought) waits for knowledge (phase 8); the context builder (phase 9) carries the view. Seed 42's town has no one but a hunter or an adventurer who looks for traps, and has neither.

Planned as:

1. A percept format: what vox will send (a creature, an object, a sound, a smell; its distance, direction, sense and certainty). Community synthesizes these for its 2D town, and the test suite's scenes use the same format.
2. Each person's perception (m21) filters percepts and derives impressions (c15): the rogue notices the pattern of traps; the farmer only feels unsafe.

*Ken sees:* one scene printed as raw percepts, then as three different people perceive it.

## 8. Knowledge

*Done, 5 Dec 2026* (`knowledge.js`, `node tools/know.js`):
- **Facts with scopes:** world, town, circle (a household, kin, workmates or friends), holders, self. Each records who holds it beyond its scope, how (`from`: "was there", "treated them", "their own", or who told them, and on what day) and how sure. Plain data on `world.knowledge`, so saves keep it (seed 42's save grows from 281 to 440 KB).
- **What the built town knows** (`Knowledge.seed`): the canon's offices, landmarks and troubles (town); its rumors, heard by a third of the town, half sure; each person's births, marriages and deaths (town); their rolled life events (their household, and whoever was in it); their ailments (their household, and the healers they'd have gone to); their secrets (themself, and the other in it when that one was there, as in an affair); why each empty house stands empty (town).
- **The healer:** `Knowledge.toldHealer` says who would have come and why not: distrust, can't pay (a beggar, unless the healer is kind or generous), too proud, or an ailment few bother a healer with. Seed 42's medic, Sulisława, knows 34 of the town's 41 ailments; the other 7 are bad teeth, poor sleep and a bad knee no one brought her.
- **recall(person, about)** answers only from what they know (every resident knows every other's name, trade and home, in a town under 99), says plainly when they know nothing, and logs a topic the whole world knows nothing of as a gap for Ken. **establish** (author or actor; an actor's fact is held by the one it plays) and **correct** (a fact that supersedes another; recall shows the newest a person holds).
- **Gossip, once a game day:** a fact passes from its holders to those they share a circle with, by its juice, the teller's tongue (a gossip twice as readily, the discreet a third), how they feel about the listener, and how fresh it is to them (half as readily for each week since they heard it). Secrets go slowly, never from someone who keeps promises or is discreet. Told rumors fade and are forgotten. So what the town knew when built stays roughly put, and new news travels: a juicy happening seen by one gossip reached 24 of 36 in ten days. It rolls on a generator of its own, so the sim's days are unchanged.
- **Urgency** (Ken, 5 Dec 2026: "the mill burned down" is everywhere in minutes): each fact travels as `news` (a round a day; old news goes stale in a week), `stir` (a round an hour; seed 42: half the town in 6 hours, all of it in 18) or `alarm` (a round every 5 game minutes: half the town in 15 minutes, all of it in 30). A new fact kind, `event`, is for happenings.
- **Queries as a person** (`Knowledge.query`): a JS function of a read-only view (`k.me`, `k.people()`, `k.facts({kind, about})`, `k.recall(about)`); every answer is a copy, and a query past its time (200 ms by default) fails loudly.
- `node tools/know.js <person|job> [--about x] [--query '<js>'] [--days N]`; `--check` (15 checks).
- **Still to do:** a running town makes few new facts yet (quests, Insight and the actor will); the verbs an actor calls still see the whole world (`verbs.js`), until the context builder (phase 9) gives it recall instead; the player's knowledge of others; the Vesari and other cultures' beliefs about each other (Core Canon, "Towns", 2) aren't facts yet.

Planned as:

1. Scopes: world, town, circle, holders, self. Each fact records who holds it and where they got it.
2. `recall()` (answers only with what this person could know) and `establish()` (the author adds a fact).
3. Gossip spreads over time through families, households and workmates, and fades.
4. Queries in JS, run "as" a person: read-only, within that person's knowledge, time-limited.

*Ken sees:* "I am the healer, 25 years here: every illness of everyone who would have seen me," run as a query, with what she does and doesn't know.

## 9. The context builder

*Done, 5 Dec 2026* (`context.js`, `node tools/context.js <person> [--say ...] [--talk] [--sizes] [--count]`; `--check` builds all 36 people's):
- **The 22 parts, real,** from the sim, the canon, the mind, knowledge and perception, in the order they're sent: cached for everyone (c1 to c6, and c22), cached for the person (c7 to c11), fresh (c12 to c21). Nothing that names the person comes before their own parts, so c1 is written for anyone (the sample's "You are Jarosz" would have broken the town's cache). The check proves it for everyone.
- **c9 is phase 8's knowledge:** what they heard and from whom, their household's and trade's knowledge, secrets they're in on. **c3 holds only what their own people tell:** no other culture but how theirs regards it (Core Canon, "Towns", 2).
- **Counted, not guessed** (`--count`, Sonnet 5.5, seed 42, Jarosz at 11:00): **33,000 tokens**, of which 30,600 are the same for the whole town, 1,900 are Jarosz's and 600 are fresh. Polish names and the verbs' JSON make it 2.6 characters a token, not English's 4.
  - The biggest parts: c4 culture 11,600, c5 settlement 9,700, c2 verbs 4,500, c3 world 4,200. The person's own parts are small.
  - **Cost on Sonnet 5.5:** the town's first call $0.084 (writing the cache); a new person's first turn $0.011; each later turn $0.006; a 10-turn talk about $0.06. **On Haiku 5.5** about a tenth of that. Through Ken's subscription it is usage, not money.
- **Fixed along the way:** quest rooms (sites) have words now, not ids ("Jarosz's stall, in Dobromir's caravan"); a building seen from inside a venue threw (perception); an affair rolled as a life event leaked to the household though it was a secret; "(at 48)" on someone else's event read as the listener's age.
- **Not filled yet:** c10 and c11 are the actor's (phase 10); quests have no per-role "must get across" or "must not reveal" yet (only `summary`); the Vesari households aren't Vesari in the sim (everyone is Ostrel); things have only ids ("a dobromir ring").

Planned as:

1. c1–c22 for one person at one moment, ordered from stable to changing (so the early parts are cached), with token counts and an estimated cost in US dollars per call.
2. Printed in Node, so Ken reads exactly what the mind sees.

*Ken sees:* `node tools/context.js <person> [scene]`.

**Checkpoint: trim.** With real token counts and phase 2's scores, we decide what to cut from c and m. *Decided, 5 Dec 2026:* nothing yet (Ken: no trim seems worth it). The town's 30,600 shared tokens cost $0.077 to write into the cache and $0.003 to read back on Sonnet 5.5; revisit once phase 10 shows real answers.

## 9b. Happenings and leads (Ken, 5 Dec 2026)

What the player does that is fun drives what happens, and so what the player is asked to do. Quests are fed from many sources; happenings are one.

*Done, 5 Dec 2026* (`happenings.js`, `node tools/happen.js [--leads] [--need <need>] [--all-kinds] [--check]`):
- **Activities, the player's fun** (`Happen.activities`), each with the verbs that carry it out today: explore, find, fight, sneak, solve, persuade, trade, carry, protect, heal, make, gather, learn, standing (win favor, a place, an office) and choose (take a side, decide a fate). Nine have no verb yet in community; vox's game will add them.
- **Sources of quests** (`Happen.sources`), each giving **leads**: happenings; secrets; conflicts (quarrels, debts); people's goals; the canon's troubles and rumors; the world's places and lost peoples' ruins to explore; and **needs, the reverse driver**: the player needs lodging, salt, gear, healing, a teacher, a guide, passage or lore, and getting it is the quest (who in town can give it, what moves them, what they'd want in return).
- **A lead** says who would ask the player (only someone who knows of it), the activities it calls for, and **ways** it might be solved, the adventurous among them: a farmer's sprained knee is mended, or a working automaton is found in an old ruin to do his work.
- **Happenings** (`Happen.kinds`, 29): to a person (sprain, fever, missing, a debt called in, theft, a lost heirloom, a brawl, accused, courting, strange lights, wants a helper and would teach the trade, means to take the road), to a place (fire, collapse, vermin, an old passage broken into, haunted, squatters in an empty house, spoiled stores) and to the town (a trader, an official, refugees, a seeker, a feast day, a shortage, the supply train overdue, a beast at the gate, raiders, a sickness, the sun guttering, the council split). Each fits only where it can (a fire in a building, a collapse where they dig), at a rate the town's fortune scales (`trouble`: a struggling town has more hard ones, fewer good ones), and isn't rolled again while one of its happening kind is live.
- **Told, not broadcast:** a happening is an event fact (phase 8) held first by those who saw it, at its happening kind's urgency. Seed 42, 30 days: 37 happenings; alarms reach all 36 people by nightfall, news only 2 or 3. What everyone knows goes into c6 for everyone; the rest into each person's c9.
- **Still to do:** quest templates that turn a lead into a quest (aliases, stages, verbs; NPC Minds.md, 6); happenings that change the sim (a fire burns the house; phase 11's director); verbs for the nine activities without one.

## 9e. Visitors, and minds for anyone (Ken, 15 Dec 2026)

Ken: "we need to be able to generate minds all over the place, for everything from vampires to ogres to elves and dwarves, to traders that have no natural home. that is the real job." The proposal's six decisions were taken whole ("ok go").

*Done, 15 Dec 2026* (`visitors.js`, `node tools/visitors.js [--check]`):
- **One mind-maker for anyone** (d1): `Generate.people(world, community, people, pool, seed, leans, fortune)` rolls any people from the same tables; a settlement is the case where the people and the pool (those their lives' events may involve) are all its folk. A small pool (a visitor and their kin) draws an event with someone only when someone fits. Where a person lives comes from the person: a visitor's home, their kin's household there (`homeOf`).
- **Everyone has kin, a home and the rest** (d2): a visitor's parents, and a spouse and children for some, are real people with minds, living at home (then `community.abroadList`; since 16 Dec `world.awayList`, a household with `away`), the old among the parents dead. They don't tick, aren't told the town's gossip, and are never visited by a routine.
- **The trader** (d4, d6): from one of the world's places whose people (`who`) name a culture with a kit (today the Corrani of the Stair Camps), of that culture (`Sim.cultureBase`), working at the town's caravan and lodging within its tavern, with the news of home (its summary, people and dangers) to tell, firsthand. A visitor knows only what they're told, not what the town knows. In talk they speak as a visitor: their home, why they came, how long they stay, the town as visitors know it (`Context.chat`).
- **Coming and going** (d5): each day a trader comes to the town with a chance by its kind and fortune (`Visitors.perDay`), to at most `Visitors.ceiling` (town 3, camp 1), told as the trader happening by those at their workplace; their stay over (2 to 5 days), they go home, mind and all, so they can come again. Rolls are seeded, and the sim's own random numbers are put back. In the canon's town over a month: 15 traders, at most 3 at once.
- **Creatures** (d3): their nature (talks, eats, kin, ages, drive, people) as columns of vox's entity kinds table: `vox/HANDOFF-entity-natures.md`.
- **The plan agreed (Ken, 16 Dec 2026: "go ahead and outline the architecture and plan"; "yes. begin").** How many: traders average one for every 10 of a settlement's own people, at most a tenth, rounded down, plus 2; other visitors (not quest-only) average one for every 10, at most two. Lodging is the kind's ordered choice of tavern, field (every settlement has an open field: "no roof is really needed because we're in a cave") and host (a resident's house: kin visiting). The same people come again: each settlement's regulars of each role, as many as its cap, and the world's rares of each role, 5 and one more for each settlement of 10 or more made, rotating through every settlement; a new one is made only while a list is short. Each settlement made has 1.5 for every 10 of its people away, backstage, to be visitors elsewhere; a visitor from a place not made yet is filed under it, and joins it when it is made. Quest-only visitors (fugitive, bounty hunter, smuggler, creature in disguise) are counted apart, under no cap. Steps: (1) the world's list of those away, and the backstage; (2) lodging and the field; (3) traders as agreed, with wares; (4) people made only when first met; (5) a fresh set of visitors after more than a week away; (6) wayfarer, kin visiting, messenger, journeyman, entertainers (singers, minstrels, jugglers, acrobats, actors, puppeteers, storytellers, dancers, fire-eaters, animal trainers, fortune-tellers: a troupe made together, one household); (7) hirelings: regulars live in town, rares rotate and retire after about three visits unhired, their replacements of legacies the traveller hasn't met as hirelings; (8) official, refugees, seeker, as happenings; (9) the quests' own call for their visitors.
- *Steps 1 to 3 done, 16 Dec 2026* (`node tools/visitors.js --check`, 30 checks): everyone in no settlement is in `world.awayList`, with `away` set, ticking nowhere, and their kin speak of them as away ("at home in the Stair Camps", "away, travelling"). The backstage is made, not taken: the canon's story names everyone in the town, so a settlement's share away are grown sons and daughters of its homes, made with it (4 for the canon's 25), with minds, of their parents' trade. Every settlement has its open field at its edge (`Field`, household.js); a kind sleeps at the first of its lodge it finds (the field is outdoors, to perception and the verbs). Traders stay 5 to 7 days, and at least 2 more after a trade with the traveller (the verb trade); each carries 2 or 3 wares rolled from the item kinds' uses (tools/things.js), kept from visit to visit, in their news and their talk. Over two months in the canon's town: 24 came, 7 different people (4 regulars, 3 rares of 6), 2.6 at once on average (aimed at 2.5), at most 4. Visitors hear the town's gossip from those they meet.
- *Steps 4 and 5 need nothing yet:* a rare is made the first time one is needed, which is when they first come, so no one exists unmet; and the town ticks while the traveller is away, so its visitors come and go as if they were there. Both matter once visitors come to settlements that don't tick while the traveller is elsewhere.
- *Step 6 done, 16 Dec 2026* (`node tools/visitors.js --check`, 43 checks): wayfarers (idle, bound for another place), kin come home (sleeping at home, of the town while here, talking and knowing as its people do), messengers (with word for a grown resident, never the traveller, waiting at their door in the morning), journeymen (a craft the town lacks, worked from the tavern by day) and entertainers (a troupe of 1 to 3, one lodging, an act each, performing at the tavern from 19 to 3), each with its schedule (`Routine.idFor`) and its happening. A new visitor's role is set when they are first drawn, by their kind (Ken, d2); a settlement made sends one of its people away with one chance in ten, or one in the number of the world's places where people live (d3); new ones come from every culture living in the world, and a culture with no kit stops it loudly (p1). Arrivals are paced by the days each keeps people here (a troupe counts its people; they go the day after their stay ends): over two months in the canon's town, traders 2.6 at once and others 2.5 (both aimed at 2.5).
- **Food is plentiful** (Ken, 16 Dec 2026: "we don't have starving towns"; `Aspect.Food`): an ordinary day's food work feeds 1.5 times the town, never less whatever the mood, and up to half again more the hungrier the town is; each food place yields at most 1.25 times its ordinary day; the stores start full, grow with who is there (visitors too) and never shrink, and take what the gardens and grocers made and no one ate. What they can't hold is lost. The canon's town over 40 days: stores 330 to 460 of 476.
- *Step 7 done, 16 Dec 2026* (`node tools/visitors.js --check`, 58 checks), as Ken changed it: **hirelings**, adventurers for hire with one Legacy each (`person.hireling`). The town's regulars live in it, single, lodging at its tavern, one for every 10 of its people and at least one (2 in the canon's town). One rare comes at a time, for three days, and when they go the next comes (16 in two months): always an **outlander**, made new, never drawn again once gone, so they pile up nowhere a story could need them (Ken: "no persistence"). The verbs `hire` (1 salt, for as long as they're wanted: Ken, "until killed or dismissed") and `dismiss` (they go back to their settlement, for hire again), the traveller's talk acts too; a rare the traveller hires is one of the town's regulars from then on. Their Legacy is in their talk ("an earth mage"); fighting with it waits for the sim to fight. **Followers are never killed** (Ken, 16 Dec 2026): at no strength left they can't fight for 30 seconds, then mend at the ordinary rate; for when fighting is the sim's (vox has hit points; community has none yet).
- *Tidied, 16 Dec 2026* (Ken asked for the modularity review; behaviour unchanged: the same save, byte for byte, after ten days, and the same check output): making people outside the builder is `folk.js` (`Folk`: a private seed, one alone, a home away, sending away, lodging), shared by the backstage, visitors, outlanders and hirelings; the regular hirelings, hiring and the price are `hirelings.js` (`Hirelings`); each visitor kind's role is its own `role()` in `Visitors.kinds`, not a chain of tests in `come()`; `Canon.origin(id)` is the one place that tells a culture from an Outland. Still to do: tests that swap globals (`Sim.rollMix`, `Visitors.madeOdds`) to force a case.
- **The Outlands** (Ken, 16 Dec 2026: the closed world would only pile up people its settlements "own"): four far lands, each with its one people, cultures never visited and so kept apart from the world's cultures (Ken, d1), with none of what a culture carries: no traveller of this game reaches them; written by Opus as the world's last layer (`node tools/world.js --outlands`, $0.33): a sentence of the land, a sentence of its people, and their names; outlanders are known as "<name> of <land>", so a land's name has no "of" in it (Ken: "Eero of Kalvasti, or Eero of the Kalvasti Pipelands") and may tell anything of home that fits the two sentences, since no one can check (an exception to one truth, Ken's). This world's: the Cinder Isles (kobolds on lava islands), the Kalvasti Pipelands (humans in an iced topland city whose pipes still run warm), the Sifting Deep (trolls in dust), Rimewell (gnomes listening at a gate to the moon).
- **A settlement's Mix** (Ken, 16 Dec 2026: "is the settlement homogenous? ... a town can be as much as 50% other cultures, maybe all from one place, maybe from many"): each culture's Mix (canonWorld.js, mixes) says few (0 to 5 in a hundred), some (10 to 25) or many (25 to 50) newcomers live among them, and of which one to three cultures or Outlands. Each settlement made rolls its share within the band, all of one source half the time (`Sim.rollMix`); a newcomer comes with their family of their own culture, or alone, half of those of working age (Ken: "newcomers can arrive single, maybe depending on their profession": not by profession yet). A newcomer talks as one of their own people living among others. The canon's town keeps its people as built (`newcomerShare` 0 in canonData.js), since its story names them; a town written anew rolls its share, at least 10, of its named newcomers (tools/canon.js). The kits of the Stillwater Kin and the Amber Court were written for it ($0.68).
- **An idea, not built** (Ken, 16 Dec 2026): why people are where they are. A conflict-ridden land may see a settlement wiped out: make its people, kill half in a catastrophe (a monster, or one of the happenings), settle the rest into a settlement being made, keep the few left over backstage as its diaspora, and the settlement itself backstage as a ghost town.
- *Step 8 done, 17 Dec 2026* (`node tools/visitors.js --check`, 69 checks), as Ken changed it ("we don't really need to simulate things the player will never perceive"): an **official**, **refugees** and a **seeker** come when the day's happenings roll them (`Visitors.groups`, `by: 'happening'`), as real people made once, and the happening's news names them, with ways in for the player. The official comes on the business of a power or conflict that touches the town, with a demand that is theirs to press in talk, two or three days at the tavern; they replace "a visitor of rank", who came as words only, and call on no one. Refugees are a household of two to six, of any age, from a place, fleeing a conflict or power that names it (or hard times of their own), camped at the field seven to fourteen days; outside the other groups' bounds, but never more than the settlement's own people (Ken). When their stay is over the household is taken in for good by the chance its fortune gives (`takesIn`: a thriving town none, a dying one 0.9): residents then, at home at the field, the grown at their trade, or at a trade the town has. A seeker looks for something the world holds (a relic, a culture's mystery, a place; a tome, once there are tomes) and asks everyone. In a year of the canon's thriving town, before their weights were raised, only two seekers came; now about five seekers, two or three officials and two refugee households a year. **Talk keeps a visitor** (Ken, r4): one the traveller talks with doesn't go, their stay over, until 24 hours after (`Visitors.talkedWith`, from `tools/chat.js`); going with a purpose (following) isn't held.
- *Step 9 done, 17 Dec 2026* (`node tools/visitors.js --check`, 74 checks): **the quests' own visitors**. A live quest's Author may bring, in any step but its last (`arrives`, tools/live.js), someone from outside the town to play one of its roles that such a one plays and isn't a foe met where the quest goes: a pursuer, an accuser, a finder, a bounty hunter, a smuggler, a fugitive, a creature in disguise. Each comes as a real visitor (`Visitors.call`, the kind called), made new, with what they are, their trade and what they hide as the Author wrote them, the step's minds giving what is on their mind; the card's role is theirs from then on, so later steps name them. Counted apart from every other visitor, under no cap. They stay as long as the quest lasts (`Visitors.questHolds`), and go when its Author ends it. A creature in disguise is a person who hides what they are, until vox's creatures can be people (HANDOFF-entity-natures.md).
- **Still to come:** visitors only come to the town; a visitor filed under a place not made yet joining it when it is made.

## 9f. Tomes (Ken, 17 Dec 2026)

Books of one trade, leveled: "Fisher I", "Fisher II", "Fisher III" (`tomes.js`; `node tools/tomes.js --check`, 14 checks). Only the trades that make something have them (Ken, 17 Dec 2026: "restrict tomes to trades that directly produce something"): food, gear, building and potions (the alchemist, Ken), 29 trades, but not those who only sell (`Tomes.makes`, `Tomes.sellers`). Leadership, planning and the other services (a good politician "improves the welfare of their people") may have books of soft skills some day.
- **To change (Ken, 28 Dec 2026), in the rebuild; it isn't built yet:** "The Tome is just another object." Anyone may hold one and carry it about, a worker of its trade too, however they came by it. It does its work only while it stands on the plinth. PLAYER puts it there. A worker of the trade tells PLAYER so, if PLAYER wants it to improve their work. Handed to the worker, the worker simply holds on to it. This replaces the next line, where a gift leaps to the plinth.
- **Delivered to a worker of its trade** (the verb give): it goes on a plinth made where they work, a spot of the workplace that glows while a tome stands on it. A plinth left empty is used again. Given to anyone else (a child, a visiting journeyman), it is only carried. A worker of its trade who sees the traveller carrying one brings it up first (context.js); the gift is news, told on by those who saw it.
- **Skill goes up while it stands there, and down when it doesn't** (Ken: "skill just goes up when the book on plinth happens, and down if book on plinth stops for any reason"): every worker of the trade in that settlement is one step more skilled for each level (I one, III three), up to epic, and makes more for it (`person.skillAt`). Only the highest level on a plinth counts (Ken, q1). Taken off (the verbs take, acquire) or its workplace gone, it counts no longer. Nothing is learned or tracked; no reading (Ken dropped it, b6), no copies (t5).
- **Where they come from** (17 Dec 2026): **rare traders** (one of the world's rares, never a settlement's regular) who carry none bring one a third of the times they come (`Tomes.traderOdds`), of a trade the settlement they come to has workers in, I most often, III seldom (`Tomes.levelOdds`, 6:3:1); their talk knows it as the rarest thing they sell, dear, sold by giving it as the traveller pays. **Quests**: the Author may end a quest that went well with a reward (tools/live.js, `reward`), a tome made into the hands of one in its minds, who means to hand it over (the verb makeTome, the author's and the sim's).
- **Still to come:** in dungeons, wherever a gold statue might lie (vox's treasure, still to be sorted out; a handoff to vox when it is).

## 9c. The quest rubric (Ken, 5 Dec 2026; halved 6 Dec)

*Halved, 6 Dec 2026 (Ken: "can we halve the criteria, and make it entirely data?"):* eight criteria from data, three gates, no judge; it ranks leads and types as aims (`Quests.md`, "The rubric's role now"). What follows is the first form, kept as the record.

*Done, 5 Dec 2026* (`rubric.js`, `node tools/rubric.js [--class c] [--quests] [--leads] [--top N] [--judge] [--check]`):
- **Sixteen criteria, 0 to 3, weighted, out of 100.** The quest itself (r1 activity variety, r2 real choice, r3 consequence, r4 rooted in people; judged by a model: r5 discovery, r6 stakes, r7 pace, r8 flavor) and its fit to this player now (r9 plays to their class's strengths, r10 stretch, r11 key possessions, r12 a new mechanic, worth 3 to a newcomer and 1 later, r13 new ground, r14 meets a need, r15 freshness against their last quests, r16 a personal hook: a companion or someone they feel strongly about). **Gates:** g1 playable with today's verbs, g2 grounded in the canon (judged), g3 an honest giver, g4 everything in it exists. Every score comes with its reason.
- **The player's record** (`world.playerRecord`): their class, what they have done (counted from the verbs' log and the quests they finished), where they have been, their last quests and their companions (at most three).
- **Classes:** ten of Flogue's legacies (`dataLegacy.js`), the best defined there: archer, blaster, brawler, druid, illusionist, monk, ninja, soldier, tinker and air mage, each with what it is strong and weak at and its kit. Flogue sketches sixteen more (`Rubric.otherClasses`: assassin, alchemist, cleric, decimage, earth mage, enchanter, hoplite, neuromancer, planar mage, possessor, priest, ranger, tamer, temporalist, thermaturge, trapper).
- **Quests name their activities** (`activities`, in the quest's shape and checked).
- **Seed 42, for a ninja, judged by Sonnet ($0.09):** the Ring 65 (quest 69, fit 60), the Keeper's Secret 56 (it fails g1: solving and standing have no verbs yet), smoked eel 34, the room 24. The judge's reasons are worth reading: the Keeper's Secret repeats "Follow Jagna" and "Find Lutobor" (padding), and the Ring "could happen in any town".
- **Leads, unjudged:** secrets score highest (64 on average), then happenings (57), conflicts (53), the canon's troubles and rumors (43), places (42) and goals (42). The data half rewards a rich template, and every secret's is the same; the canon's troubles score low only because a rumor names no one and offers no ways yet. The judge (r5 to r8) is what tells one lead from another of its kind, at about $0.02 each.

## 9d. Quest generation (Ken, 6 Dec 2026)

Next, before live conversation. *Begun 6 Dec 2026:* the ledger of model calls ($6 an hour of play), the nudge (affairs and happenings), the rubric halved; see `Quests.md`, "Built". Its design, terms and open questions are in `Quests.md`: leads, hooks (barks, accosts and more), the nudge that decides what exists (a history of the last 100 leads leaning the next choice toward target shares), quest types, and live quests whose watches call the author back. The rubric (9c) is to be halved, to data only, and used to rank leads and types.

## 10. Live conversation

1. **The bridge:** a local server like `lens/bridge/server.js`, running `claude -p` with stream-json, on Ken's subscription.
2. **The dialog:** up to three suggested replies, a Change topic button and a typing box. The actor's verbs are its tools.
3. **What an answer does only counts once the player moves on.** The world changes the actor's verbs make (a gift, a flag, a promise) wait until the player answers or leaves, so `/undo` can drop them.
4. **`/note [text]`** (built 14 Dec 2026; Quests.md): saves a note, with the full context and a snapshot of the sim (by hash), in the local journal. The actor also leaves its own notes when the game can't do what it wanted.
5. **`/undo [reason]` (Ken, 3 Dec 2026; built 14 Dec 2026, the sim kept before each turn and put back in place, rather than effects held back):** removes the actor's last answer and its pending effects, then asks again. It tells the actor that the answer was unacceptable, and why if Ken gave a reason. Each undo is also saved as a note: a labeled bad answer, for the test suite and for comparing models.
6. **End of a conversation** (built 15 Dec 2026, `chat.leave`, POST /api/bye at Goodbye): one Haiku call (about $0.002) turns the visit's talk into memory (m22, shown in their context as what they remember of talks with the traveller), a change in how they feel about the traveller (the verb `feel`), changes of mind (`changeMind`) and plans (m16). Beliefs are the kept facts of what was said (Quests.md). The menu shows what they will remember.
7. **Companions (Ken, 5 Dec 2026):** up to three people may travel with the player. They speak now and then, unasked: on entering a spectacular place ("Well, isn't that something!", as Skyrim's companions do), on a happening they see, at danger, at a place tied to their past or their knowledge, or after a long silence. Each trigger is an event that may wake their mind for one line; lines written ahead (NPC Minds.md, 4) cover the common ones. Places need a spectacle rating for it (vox). A companion's talks are sparse, so their cache often expires: a 1-hour cache (written at twice the input price) may pay there.

*Ken sees:* a conversation in community's page, in Ocular for testing and then in his browser.

## 11. Minds over time

1. **Check-ins:** a person's plan sets events that wake their mind (a deadline, a meeting, bad news).
2. **The dawn director:** one call a day for the town: happenings, and who reacts to them.
3. **Comparing minds:** the same context sent to two or three models, with Opus and Ken judging (q5).

## 12. Author tools

1. New behaviors composed from verbs, and new verbs proposed by minds and reviewed by the author and Ken (later, live code).
2. Session zero: a page where the player and Claude work out the player's origin, which feeds back into world facts.

## 13. Into vox

Port the sim parts vox needs, the mind, the context builder and the bridge. Vox's own situation replaces the synthesized percepts. The test suite comes along and keeps running.
