# Plan: community's code, built to the law

[What the audit found](status.html?md=reports/2026-12-28-audit.md) · [Modules](status.html?md=Modules.md) · [The quest language's gaps](status.html?md=plan-qdl-gaps.md) · [Status](status.html)

Ken, 28 Dec 2026: "The town is just a settlement inside an area, one of many. There's no 'main town'. There just happens to coincidentally be a town you start in." And: "You build things architecturally correctly so that you don't have to unfuck them later."

**Nothing is built yet.** It's written against the code of `community-gaps` as it stood this morning, which goes live first.

## In short

- **w1. Every settlement is equal.** What one has today, all have, by the same code. What makes one differ from another is data. Everything else here stands on that.
- **w2. Food, stores, needs and morale are gone.** Not mended: taken out.
- **w3. Both are your orders, and are done first** (s1 to s4). Neither waits for a question.
- **w4. The first plan was wrong at its root.** It moved the code about, and kept "home" and "the town" underneath. It even gave the town a data file of its own kind.
- **w5. After that, the rest of the audit,** at its causes: each system owns its facts, all data goes into data files, and the checking tool sees what it was blind to.
- **w6. Sixteen steps, live in four goes.** Someone who didn't build a step proves it. No paid AI calls.
- **w7. Three questions for you,** at the end. None holds up the first go.

## What you'd notice

**After the first go**
- **n1. Any settlement is alive.** Visitors come, hirelings wait at its tavern, news spreads, things befall it, someone holds office, and its people will follow you.
- **n2. You can begin anywhere,** by one line in a data file. You can leave the first settlement for good, and it can be ruined, and nothing breaks.
- **n3. Nobody is hungry, tired or bored,** and no store runs low. People still eat and sleep, as things they do.
- **n4. The Ebbing Mere has the same people, homes, work and stories.** I ran it with the stores and morale taken out: all 27 had the same names, homes, work and minds. Only your own rolled age differed.

**Later**
- **n5. A tome is just a thing.** Anyone may hold one. You put it on the plinth yourself, and every workplace that could use one has a plinth from the start. A worker of its trade asks you to put it up. Given to them, they just hold it.
- **n6. "Put down" asks where,** if there's a spot: on the plinth, or where you stand.
- **n7. You can't buy an AK-47.** What you buy is made by the seller first, and judged like anything made.
- **n8. The dead stop holding office,** belonging to guilds and following you.
- **n9. Someone can become a doctor** in a settlement with a doctor's house. Today only a hospital counts.
- **n10. What happened is told in the same words everywhere.**
- **n11. You can change a job, a routine, a happening, a settlement or what an AI is told** in a data or text file, without code.
- **n12. Your saved game ends** each of the four times it goes live.

## Every settlement is equal

**Ordered by Ken, 28 Dec 2026.** "Expunge all of those specials Town centric things."

### What it means

- **g1. A settlement is one kind of thing, in an Area.** One piece of code makes it, runs it and answers for it. No code asks which one it is.
- **g2. Each has all of this:**
  - its people, homes, workplaces and empty houses; its own who are away;
  - hirelings, visitors, and regulars who come back;
  - offices, and who holds them;
  - happenings, by its own fortune; news, secrets and rumours that spread;
  - people who'll follow you, and go home to it;
  - quests, and Areas that open off it, such as a sewer;
  - its culture's own words for trades and places.
- **g3. What differs is its row:** Area, name, culture, newcomers, kind, size, fortune, dice, and what's written of it, if anything is.
- **g4. A written story is more data in that row,** never another path. One with none has the same things, made by code. Its head holds its office, its troubles come of its fortune and what befalls it, and its rumours of its people's secrets.
- **g5. Where you begin is one line:** an Area, and what's in your purse. It's read when a new game starts, and by nothing after.
- **g6. You belong to no settlement.** Today you're built as one of the first one's people.
- **g7. What runs hour by hour goes by you:** where you are, where you just left, and where something is under way (a quest, someone sent there).
- **g8. Anywhere else is caught up when you arrive:** the days you missed, up to a month, one by one, by the code that runs any day. Nowhere runs just for being first.
- **g9. A quest, card or story names its settlement and Areas.** Any settlement can have them. A quest you're dealt takes its people from the settlement you're in.
- **g10. The word is "settlement".** "Town" stays only as a kind of settlement, beside "camp", and in a name.

### Everywhere it's centred on one today

In the sim, talk and game, 28 files read "home" or the one written town, on 107 lines. Tools and tests do on 170 more.

I went to one of the other settlements and stayed 20 days. **24 visitors came to the Ebbing Mere, and 1 to where I was.** It had no hirelings. None of its people's lives was news to anyone there, nor any of their six secrets.

**What the world keeps**
- **t1. One written town.** `Canon.Data` is it, and 15 files read it as if it were the world.
- **t2. A home.** `world.homeArea` and `world.home`. With no player, "where are we" answers home.
- **t3. One set of offices, one of quest cards, one of stories,** and one flag for whether "the" story is on (`world.js`).

**Making one**
- **t4. Two ways to build.** The first gets a story, cards, offices, named places, hirelings and known facts (`sim.js`, its constructor). Any other gets only people and minds (`settle`).
- **t5. Five named people** are placed in the first by code.
- **t6. Others' dice come from the town's.** The saved game's file is named by them too.
- **t7. The Areas hang off the town.** A sewer or cistern opens off it, whoever's quest it is. A foe with no place named is put there (`addStoryAreas`).
- **t8. "Its words for a trade or a place" means the town's culture,** unless told otherwise (`canon.js`).

**Who comes and goes**
- **t9. Visitors** are rolled for home alone, and so is the rare hireling (`visitors.js`).
- **t10. Where they come from, and on whose business,** is worked out from the town's place and cultures (`visitorKinds.js`).
- **t11. Someone a quest needs elsewhere** is made as home's person first, then moved. At home, they come another way (`Visitors.place`, `staging.js`).
- **t12. Hirelings** live only at home. Hiring one who visits elsewhere stops with an error (`hirelings.js`).
- **t13. Only home's people follow you** (`follow`).

**What befalls, and who hears**
- **t14. Happenings** always run at home. Everywhere uses the town's fortune, and its words for places (`happenings.js`).
- **t15. News** always runs at home. Lives, illnesses, secrets and empty houses are made known only there, once, at the start (`knowledge.js`).
- **t16. What people know of the world** has one way for the town and another for all others (`reach.js`, `pages.js`).
- **t17. Wanting to leave:** the goal has the town's name for home, and another's by another path (`generate.js`).

**Quests**
- **t18. Cards** are cast on the town's people, about its concerns, at its place (`cards.js`).
- **t19. A quest's parts** are taken from home's people, its beast from beside home, its spots from home (`questParts.js`, `questHost.js`). A deed is "known" if done at home (`questDoes.js`).

**Talk**
- **t20. Others are told "the town nearby" and "the town you are visiting",** always the same one. The news you both know is home's (`context.js`, `kept.js`).
- **t21. A background** is written only for settlements "beyond the town".

**The game**
- **t22. Deeds** are heard of only if done at home, and only home's people have pages (`ends.js`, `player.js`).
- **t23. The menu, the people you can name, and your company** are home's (`menu.js`, `game.js`). Every Area but home is a place you can learn of (`learn.js`). Your record begins with home as visited.

**Beyond the game**
- **t24. What we tell vox:** where home is; and that the town's settlement is "none", since it's the one vox builds its own way (v11 to v13).
- **t25. Tests and tools** build "the town", and look for its people by name. 21 test files lean on home.
- **t26. The words.** Some 370 lines of code say "town". So do Modules and the README.

## Food, stores, needs and morale go

**Ordered by Ken, 28 Dec 2026.** "Get rid of those features."

### Out

- **b1. Stores,** and what fills and empties them: food, water, gear, building. The day's work that feeds them, and repairs.
- **b2. Morale,** the stand-ins named only so it could be counted, and the bonus from wisdom.
- **b3. The seven body levels:** food, water, sleep, leisure, whole, well, gear.
- **b4. The three needs in a mind:** food, rest, joy. The thoughts they bring (hungry, tired, bored), and those of pastimes (a drink, seeing family, prayer), which only fed joy.
- **b5. The mood score and its word.** With needs gone almost nothing moves it, so nearly everyone would be "content" for ever.
- **b6. All that shows or tells them:** the verb `mood`, a person's page, the talk's brief, the watching page, the saved game, their tests.

### Stays, and why

- **b7. Jobs, workplaces, and how many work at each.** That's who lives there, not what they make. So a settlement has farmers and a well, and nothing is counted.
- **b8. Eating and sleeping,** as hours of a day. Someone on an errand used to stop when hungry. Now they stop at mealtimes and at night.
- **b9. What people feel** about each other and you, with their reasons.
- **b10. What's on someone's mind for a while,** in words, with no score. One who must work on a holy day still minds it.
- **b11. A settlement's fortune.** It never read the stores. It says how many beggars, children and empty houses there are, how much goes wrong, and whether refugees are let in.
- **b12. Skill,** as how good someone is at their trade: unskilled to epic. It's part of who they are, and people speak of it.
- **b13. The tome still lifts it,** as you said on 17 Dec. But nothing is made any more, so it shows only in what people are and say (l6).
- **b14. Happenings that speak of want:** lamp-oil running short, a late supply train, vermin, spoiled goods. They're news in words, and never touched a store. Quests may start from them.
- **b15. Visitors.** None leaned on the stores. A food trader sells things.
- **b16. Quest cards.** I found none that names a shortage, nor any written story that does.
- **b17. Salt and wealth.** Salt is a thing people carry. Wealth sets a purse, a house and respect.
- **b18. Illnesses and scars,** as facts about a person that a healer may know. Nothing ever healed them.

## The other six causes

Under "every settlement is equal", these make the rest of what the audit found.

- **c1. Nothing hears that something happened.** Each act must remember all that follows from it: the gift, the news, the goal, the trader who stays, your record, the quest. Some forget. (r2, r5, r7, r9)
- **c2. No one owns a life.** Which settlement someone is of, their home, work, office, guild, whom they follow, whether they're here, away, gone or dead: eleven files write parts of it. (r4, r7, f3 to f5)
- **c3. The sim's work is done inside its verbs.** Asking what someone is doing, or rolling to persuade, is code in the list of verbs. So the sim itself has to call its own front door, and goes in circles. (r5, r8)
- **c4. Facts are filed by who uses them, not by what they're about.** So a job's facts, an activity's or an act's are scattered, and copied. (r6, r9)
- **c5. The sim holds what isn't its own:** the quest's save, the game's number, what the AI is told. (r8)
- **c6. Special paths for plain things.** A tome, a bought thing, a hireling and a person met in the wild each have their own way, beside the ordinary one. (r2, r3)

## Special paths that go

You, 28 Dec 2026: "The Tome is just another object." I looked for others like it.

- **o1. The tome.** Gone: the leap to the plinth, the verb `makeTome`, and four of the five places that remember which plinth it's on.
  - It's a thing of the kind "tome", which says the trade it teaches and its level. It's made like any thing.
  - A plinth is a spot in the workplace of any trade a tome can teach, there from the start.
  - You put it there with the ordinary act: put a thing down, at a spot.
  - The trade's skill is lifted while a tome of it stands on such a plinth. That's worked out by looking, never stored.
  - The worker's talk changes to match: they ask you to put it up.
- **o2. A bought thing.** Today it springs from nothing as it's sold, unjudged. Then: the seller makes it, by the ordinary act, and sells it as they'd sell anything.
- **o3. Hire and dismiss.** They become the ordinary acts: you pay, they follow; later they go home. "Hired" is a hireling who follows you, not a mark beside it.
- **o4. Someone met out in an Area.** Today they're filed as "away" with a note saying where they really are. Then they're simply in that Area.
- **o5. Making a thing** is written out four times. Then once.
- **o6. Things a quest needs.** The verbs look inside the quest. Then the sim has one plain rule, "this is kept, and why", and the quest uses it.
- **Left alone, on purpose:** the dead drop only what a quest promised, until there's a treasure system (your vc5). A group of foes isn't a list of people, since vox alone counts them.

## The audit, checked

**Confirmed by running it**
- **r1. Hunger is kept twice.** I ran the Ebbing Mere 20 days with stores as usual, and with them emptied every hour. People were hungry 30.3% of the time in both. **Cured by taking both out.**
- **r2. The tome** went on a plinth only when given. Your answer since then changes the cure (o1).
- **r3. Trade skips the judge.** An AK-47 was sold, with no kind.

**Confirmed in the code:** r4 to r13, r15 (the claims I looked up) and r16, but for these:
- **r4, partly.** One of its places (`standBy`) is inside the owner's own file. It still goes round the one mover.
- **r11, one point is out of date.** The old-save repair in the quest engine isn't in the new code.
- **r13, one is no fault.** `|| 999` means "no limit", which is allowed. It only lacks its reason.

**r17 says feelings have one path. Not quite:** a "knot" between two people writes a feeling's record itself (`life.js`, `tie`).

**Not checked again:** r14's percentages, r18's test run, and r19.

## Faults the audit didn't have

Marked **ran** or **read**.

- **f1. A job counts as its last workplace** (ran). Doctor and nurse count as the hospital's, servant as the estate's. "Take up work as a doctor" is refused in a settlement with a doctor's house.
- **f2. Sleep, water, leisure and healing do nothing** (ran). All stood at full for 20 days, for everyone. **Cured by taking them out.**
- **f3. The dead keep their office, and go on following you** (ran).
- **f4. Someone who leaves for good stays in their guild** (ran).
- **f5. A home its last person moves out of** stays on the list, empty (ran). A visitor's lodging is cleared.
- **f6. Happenings elsewhere use the first settlement's fortune** (read). I had this as a small fault. It was the sign of the big one (t1 to t26).
- **f7. The world language drops what it can't read, and says nothing is wrong** (ran by a reader): `water: dry, knee deep`, `called: old bow`, a quote never closed. Braces inside a quote break it.
- **f8. The quest checker says "no mistakes"** even when it had only the pretend world to check against (read by a reader).
- **f9. A culture's names and a faction written at the same moment** could lose one of them. Each rewrites the whole world file (read by a reader).
- **f10. The quest language's eight plain deeds** (give, take, pay...) are listed by hand in seven places (read by a reader).

## The systems

For each: what it truly is, what it owns, and the calls. Names in brackets are the code's. The level I chose, where it was a choice, is under **Why**.

### Below everything

- **y1. Tables** (`common/`, `data/`). The one door any data comes in by.
  - Owns: reading a file with notes in it, refusing a name used twice, checking each row once, filling it out, then locking it.
  - In: `Tables.take(name, text)`. Out: the table, by name.
  - The system that uses a table gives its check. Node and the browser only bring the text.
  - Here too: filling in `{name}` in a sentence, and cutting a language into words. Both are written several times now.

### The sim

- **y23. Settlements** (`settlements.js`, from `settlement.js`, its builder and half of `sim.js`). **The one all the rest leans on.** A place where people live, in an Area.
  - Owns: its row, its homes and workplaces, which offices it has, who comes to it regularly, its place in time (the last day it lived).
  - In: make it, an hour passes, catch up to today.
  - Out: its people, its offices, its words for things, its fortune, the settlements near it.
  - Every other system is handed a settlement. None can ask for "the" one.
- **y2. Things and places** (`things.js`, `places.js`). What there is, where it is, and who holds it.
  - Owns: every thing, every spot, every position, all salt.
  - In: make, end, open and shut; move to hands, to a spot, to an Area; pay. Where is it, and what's within reach.
- **y3. People** (`people.js`, new). Everyone real, and all they belong to.
  - Owns: the settlement they're of, home, work, the office they hold, guild, whom they follow, what errand they're on, and one standing: here, visiting, away, gone or dead.
  - In: comes, goes home, settles, moves, takes work, takes office, joins, follows, leaves for good, dies, rises.
  - **Why one:** a death and a leaving each end an office, a job and a following. Kept apart, each forgot some. Offices are given and ended here; the settlement says which there are.
  - Who is in a settlement, or an office, is worked out from it, never kept beside it.
  - You are one of them, of no settlement.
- **y4 and y5** (needs, stores) are gone.
- **y6. Days** (`days.js`, from the routine, the habits and the verb `doing`). What someone is doing at this hour, and where.
- **y7. Minds** (`mind.js` and its makers). What someone is like, feels and wants. Every part is written by one call, which knows who may.
- **y8. Fits** (`fits.js`, new). What a row of data may ask of a person or a place: grown, of this trade, unmarried, in debt, living alone.
  - Six systems ask this today, each in code of its own: goals, happenings, life events, quest parts, quest cards and visitors.
  - **Why:** this is what lets those rows be data. The words are few, and each is one line of code.
- **y9. Knowledge** (`knowledge.js`, `reach.js`, `pages.js`). Who knows what, and how it spreads. As now, but others no longer read or write its insides.
- **y10. Reports** (`reports.js`). What happened, told once, to all who care.
  - A report is already one sentence as data, agreed with vox. The gaps plan has the verbs tell them. This finishes that: whatever changes the world tells it, the sim's own days too.
  - One list says who hears, in what order: feelings, goals, your record, the news where it happened, visitors, then the quest.
  - What a hearer does may bring a new report. It waits its turn.
  - **Why here and not in each verb:** a sixth thing that follows is then a row in that list. It's c1's cure.
- **y11. Promises** (`promises.js`, now `staging.js`). What the world owes a quest or a story.
  - Owns: what's promised and not met yet; what's kept, and why (o6); and the text of what a quest brings of its own.
- **y12. Comings, happenings, tomes, hirelings.** They only decide, for the settlement they're given: who comes, what befalls whom. The systems above do it.
- **y13. The canon and the quest cards.** The world, its settlements and their quests as written, looked up and checked.
- **y14. Verbs** (`verbs.js`). The one way in for everyone outside the sim.
  - A row: its arguments, who may, why it's refused, and one call to the system that does it. No work inside.
  - Asking "would this be refused?" moves no one. The reach is judged as if you stood there.
- **y15. Running** (`running.js`, `begin.js`, out of `sim.js`). The hours passing, journeys, and which settlements run (g7, g8). Apart from it, a new game: the only reader of where you begin.
- **y16. Saving.** As now, but it saves the game and the sim side by side.

### Above the sim

- **y17. The doors out** (`outside/`, new): the AI, vox, files. Only these may touch them. A correction an AI writes is checked like any other answer.
- **y18. Talk.** One conversation, start to end. What an AI is told of someone moves here out of the sim.
  - A goodbye splits into working out what it leaves behind, and doing it by verbs.
- **y19. The game.** Your turn, your menu, your save. It owns the quest's own save and the game's number, which leave the sim's world.
- **y20. Quests** (`qdl/`, and the host). As now, and still alone. The plain deeds join `acts.json`, so there's one list.
- **y21. The writers** (`making/`, new): world, any settlement, a culture's names, faction, prose.
  - One runner: gives the brief, asks, checks, asks again, writes. A writer is a row and a text.
- **y22. The pages and the commands** (`page/`, `tools/`). They show and ask. Nothing in `tools/` is used by the game, so the circle between them ends.

**The order, each using only those above it:** common, data, sim, talk, quests, game, tools. The doors out are handed down, never reached for.

## The data

What each table truly is, not a copy of what's there.

**One row for each thing the game knows about**
- **d1. `jobs.json`.** A job: wealth, picture, what it makes, its routine, the groups it's in, whether it heals, whether a tome teaches it, the profession it is, whether visitors ply it. Now in nine places.
- **d2. `workplaces.json`.** A workplace, and the jobs in it. So a doctor works at either (f1). `settlementKinds.json`: town and camp, and what share of its people does each line of work.
- **d3. `activities.json`.** Sleeping, eating, praying: its words, how it looks, where, whether it can be a habit. Now in eight places.
- **d4** (needs) is gone.
- **d5. `routines.json`.** A trader's day is a shopkeeper's without the rest day, so its row says just that.

**What minds and days are drawn from**
- **d6. `mind/`:** a file each for traits, values, life events, knots, secrets, goals, opinions, limits, quirks, speech, belongings, ailments and fears. A goal come true is asked with Fits.
- **d7. `happenings.json`** and **`visitors.json`.** 54 and 43 small functions become words from Fits and sentences with `{name}` in them.
- **d8. `questTypes.json`,** `routes.json` (ways to get a thing), `legacies.json`, `fortunes.json`, `feelings.json`, `news.json` (how fast word travels), `buildings.json`, `wealth.json`, `tomes.json`.

**What was written once**
- **d9. `data/world/`.** The world, a file each for its places, history, powers and guilds; a file for each culture, its names with it; a file for each faction. Two writers no longer rewrite one file (f9).
  - The pages in `world/` that you read in Obsidian are made from it, and stay. They say so at the top, and the tool checks they match.
- **d10. `data/settlements/`,** a file each, one shape for all (g3). The Ebbing Mere's is one. The two camps its quests name get theirs.
  - What's written of one is in its file: offices, places, troubles, rumours, its named people. They're in the data, not placed by code (t5).
  - **Its quests** too. A quest's card and its story are two lists matched by number; they become one quest, with a name.
- **d20. `data/start.json`.** One line: where you begin, and your purse (g5).
- **d11. `shapes/`.** What each part of a world or settlement must be. The checker and the AI writer both read it, as now.
- **d12. `core.json`.** Our copy of vox's Core Canon, until vox has it as data (v5).

**How an act is said and used**
- **d13. `verbs.json`.** For each verb: how it's said ("{by} gave {to} {thing}"), and who hears. Five sets of such words become one.
- **d14. `talkActs.json`.** What talk's AI may do. `questWords.json` keeps what a quest may. Both name the verb, and neither says its words again.
- **Why not one table for all three:** a quest's words and an AI's instructions change for different reasons.
- **d15. `itemUses.json`,** with which of them a trader sells. `itemKinds.json` stays, and is read in one place.

**Words an AI is given**
- **d16. `prompts/`.** Every long text as a text file, with slots. About 20, now inside seven files. The words stay as they are, and a test compares old and new to the letter.

**Data nothing reads: kept, and labelled**
- **d17. The big name lists** (78 KB, loaded by every page): to `names/made/`, loaded by nothing. They came from the lists in `names/`, which stay too. The gnome name parts are saved from the code. The code that made them goes; git keeps it.
- **d18. What a happening asks of a player, and what each Legacy is good and bad at:** stay in their rows, marked as read by nothing yet. They're for whoever writes quests.
- **d19. The game catalog's words,** and the languages' small word lists: a data file each.

**Stays in code:** numbers inside one sum, the verbs' checks, and lists where a new row needs new code (what a roof is).

**A limit that costs dear if forgotten:** a settlement's written story names people the builder rolls. The order of rows in d1 and d2 is part of that roll, and so is each settlement's own number for its dice. Change either, and the story needs a paid rewrite. So both are kept, and s1 to s4 and s7 check it.

## What the tool checks from then on

`node tools/arch.js`, two seconds now, and to stay under five.

- **a1. Data in code:** a list of plain rows, or a long text, in any code file. One that must stay says why beside it.
- **a2. Copies:** the same list of three words or more in two places.
- **a3. Writers:** one table says which file may write each fact (a position, a home, a job). Anyone else is named.
- **a4. Circles through things:** a file that calls up to one above it by way of the world, or adds to another's object.
- **a5. Doors:** only `outside/` starts an AI or reads vox. Only verbs change the sim from outside.
- **a6. Dead:** a table nothing reads, a field nothing reads or nothing writes, a function known by its owner and not only by name.
- **a7. Stand-ins:** `|| 0`, `|| []` and the like with no reason beside them.
- **a8. Words.** "home settlement", "main town", "the town", `homeArea`, `world.home`, `townCulture`, `ofTown` and the like, in code and papers: refused, from s4 on. So are "largo" and "traveller". Only vox's door is let off, until v11 to v13.
- **a12. One settlement by name.** Code that names a settlement, its people or its Area. Only data and tests may, and tests by asking for one that fits.
- **a9. A header that names a file that isn't there,** and a page in `world/` that doesn't match the data.
- **a10. Folders in a circle.** `game` and `tools` pass today.
- **a11. Today's faults are its list,** each with the step that ends it. The list may only get shorter.
- **What it can't see:** whether a claim is true, or a level is right. That's for the second reader.

## How it fails: loudly

- **e1. A bad row, a name used twice or an unknown word in a row:** the program doesn't start. It names the file, the row and what's wrong.
- **e2. A verb, a thing or a person with no words of its own:** the same, at the start and not in the middle of a talk.
- **e3. Someone in two places, or a thing with two holders:** refused as it's done, by name.
- **e4. A listener that breaks:** the act stops with its error, and nothing of it is kept.
- **e6. Asking for "the" settlement where there is none,** out in a cave: an error that says who asked. Never a quiet turn to the first one.
- **e5. An old save:** one line that says to start a new game.

## What stays as it is

- **k1. Good already, and used as they are:** the engine and checker of quests, the register of promises, how knowledge spreads, asking an AI until it's right, what we promise vox, the ledger of AI costs, saving, the seeded dice, and the stand-in AIs.
- **k2. The gaps plan's tables** (`questWords.json`, `questParts.json`, `acts.json`) are the pattern for the rest.

## The steps

Each leaves the game working. Built in a copy, on the gaps plan's code. A call between modules changes in [Modules](status.html?md=Modules.md) first.

**Who proves it, every time**
- **The builder** runs the quick checks of what they touched.
- **A second Claude, who built none of it,** is given the rules, this plan and the code, not the builder's report. They read each file changed, and write probes of their own.
- **The builder may not say "done".** The second one says what holds, what doesn't, and what they didn't look at. That goes in the report as they wrote it.
- **"Same" is measured against the old code,** by a fingerprint: everyone's name, kin, home, work and mind, and where each is every hour for ten days. It's taken of **three settlements**: the Ebbing Mere, a camp, and a full one of another culture.

**First go: your two orders. It has your yes.**

- **s1. Food, stores, needs and morale out** (b1 to b18). First, so nothing is reshaped that is going.
  - One line in Plan.md's history names the ideas: stores that fill and empty, seven body levels, three needs, thoughts from needs and pastimes, morale from four kinds of work, and harder work in hungry times.
  - *Proof:* people, homes, work and minds are the same, but for what was taken out. Hours may differ: about one in twelve did in my trial, since the dice fall otherwise. The fingerprint is taken again from here.
- **s2. A settlement is a row** (g3 to g6; d10, d20). The one door for data (y1) is made here, as its first use. `Canon.Data` is gone.
  - *Proof:* the same fingerprint for the Ebbing Mere, built from its row by the code that builds any.
- **s3. What one has, all have** (g2, g7, g8; y23; t4 to t17).
  - *Proof:* 60 days in each of the three. Each has visitors, hirelings, news and happenings at its own size and fortune. After a month away, one is as if it had run.
- **s4. You, the quests, the talk and the words** (g9, g10; t18 to t26; a8, a12).
  - *Proof, the one that matters:*
    - **The same world begun in two different settlements.** One list of everything you can do is run in both, on the talk page. What works in one works in the other, every quest included.
    - **Begun, left on day one, and never seen again.** Then the same with everyone in it dead. 60 days, and quests, news, visitors and followers all go on elsewhere.
    - **The start line changed after the game begins.** Nothing changes.
  - vox still gets what it reads today, worked out in its door and nowhere else.

**Why these come before the tool and the data:** all that follows would otherwise be built on "home", and moved a second time. s3 changes who the old code works for. The systems it touches get their own shape in the third go.

**Second go: data and doors. Nothing plays differently, but for n9.**

- **s5. The tool gets its eyes** (a1 to a11). r2, r3, f1, f3 to f5, f7 and f8 become tests that fail today.
  - *Second reader:* plants one fault of each sort, and sees each caught.
- **s6. The floor.** `common/`, `outside/`, `making/`; the door for data in the browser too.
  - *Proof:* the watching page and the server start. A repeated name and a bad row are refused by name.
- **s7. The things the game knows** (d1 to d5). f1 is mended.
  - *Proof:* the same fingerprints. What we promise vox is unchanged, to the letter.
- **s8. Fits, and what's drawn with it** (d6 to d8).
  - *Proof:* the same fingerprints. Every old function is compared with its new row on everyone in all three.
- **s9. The rest of what's written** (d9, d11, d12, d16 to d19), and the one runner for writers. The stand-in AIs know a text by its words, so they're moved with it.
  - *Proof:* the world comes out equal to today's; every AI is sent the same text, to the letter.

**Third go: the systems. This is where the audit's faults end.**

- **s10. Reports** (y10), and how an act is said (d13).
  - *Proof:* each verb is told once, heard by each who should, and not told when refused.
- **s11. Things and places** (y2). The special paths go (o1, o2, o5).
  - *Proof:* a tome given, made, found, sold and stolen is just held. Put on the plinth it lifts the skill; taken off, it doesn't. In any settlement. Someone buys an AK-47 and is refused.
- **s12. People** (y3; o3, o4; f3 to f5), by your answer to q2.
  - *Proof:* hundreds of random comings, deaths, moves and leavings, between settlements too. After each, everyone is in one place, and nothing names someone gone.
- **s13. The sim gives back what isn't its own** (y11, y15, y16): the quest, the game, the AI's words. `world.sim` and the verbs from inside are gone.
  - *Proof:* saved and loaded halfway through each quest, and /undo of a reply that did three things.

**Fourth go: above the sim**

- **s14. Verbs, talk and game** (y14, y18, y19; d14). What the page now decides, the game tells it.
  - *Proof:* every verb's work is one call. The page's own tests, in Ocular.
- **s15. The two languages** (y20; f7, f8, f10). Each keeps its own grammar. The reading of words is shared.
  - *Proof:* everything a text says is used or refused. The second reader writes 30 bad ones.
- **s16. The truth.** Modules, README and every header are read against the code. The list in the tool is empty.
  - *Proof:* a new audit, whole, by someone who took no part, this time with what was left unread. It runs s4's proof again. Its report goes to you as they give it.

**Each go names its own tests in its plan, like any job** (Ken's one rule, 30 Dec 2026; `plan-tests.md`), vox's own check of us and the two joined among them when it changes what vox asks. Then it's swapped in while you're not playing.

**Time:** a rough guess, two to three hours of Claude's work in all, under one of it for the first go. Much of it is tests and the second reader.

## With vox

Nothing of vox's is changed. **What we promise it stays the same to the letter** until each of these is agreed.

- **v1. Hub and center,** at one moment, on both sides. In ours, one line at vox's door.
- **v2. `newKind` goes** when vox says it no longer reads it.
- **v3. Plinths.** Every settlement's list of places will have one in each workplace that can use a tome, from the start. vox would build them, and tell us of a thing put on one: its "drop" says the Area, not the spot.
- **v4. A tome** becomes a kind of thing, with its trade and level. vox's table of kinds would take it in.
- **v5. Core Canon as data** in vox, read through its door, and our copy goes.
- **v6. The world language's builder** (`wgl/vox`) belongs in vox, behind two calls: what can you build, and build this. Its lists of vox's sizes and furniture go with it.
- **v7. Its one door for packages:** what a quest brings, new creatures and our proposed kinds of thing all come by it. We'd agree one form for data with notes in it, as both use the same now.
- **v8. vox's copies of ours:** our verbs, our kinds of Area, our routines. We say what's ours. How vox holds it is vox's to plan.
- **v9. Three numbers we pick out of vox's code** (a leap, a throw, a breath) for the catalog: vox would print them.
- **v10. How hard a foe is** (easy to deadly) is listed by both. One of us should own it.

**vox has the same fault, and reads ours** (read in its code; the first three matter most)
- **v11. "Home".** As it joins, we tell vox which Area is home. It takes that one's shape from its own drawing of a town, and a new game or a dungeon with no way back leads there (`js/sim.js`: `home`, `homeSpec`). We'd stop sending it. vox needs only where you are.
- **v12. vox builds no other town.** Any other of the kind "town" stops it with an error: "vox makes no town but its home town yet". So in vox itself you can't begin elsewhere until it builds any settlement from what we tell it. **On our side all is ready without that.**
- **v13. An Area's `settlement` is empty for "the town".** Then it would say culture, kind, size and fortune for every one, and be empty only where no one lives.
- **v14. Words in our verbs** that vox copies: "the home settlement", "an office of the town". The offices would be asked for by settlement.
- **v15. The verb `mood` goes.** vox has it in its copy of our verbs, and never asks it.
- **v16. vox's list of workplaces** follows our old "aspects": food, water, and the shares of each. The shares stay ours, under another name. What of it vox still needs is its to say.
- **v17. The joined test** walks out from home and back. It would start from wherever you are.

## Left out, for you to ask for

- **l1. Wounds and sickness.** Nothing causes them, so a doctor has nothing to do. Real ones are a feature.
- **l2. Splitting features into packages,** as vox means to. Reports and tables give most of it. I'd wait until one is needed.
- **l3. [How everyone around someone feels](status.html?md=plan-standing.md).** It fits after s10 and s12, and gets easier.
- **l4. Who plays each part, said in the quest.** Also easier after s8, since Fits is what it needs.
- **l5. Which of the two ways to talk** (the page, and one in the terminal) should stay. The terminal one lags behind. For now it's made to use the same turn.
- **l6. Skill that shows in what someone makes:** a finer knife from a finer smith. It would give a tome something to do again (b13).
- **l7. More kinds of settlement** than town and camp. A village or a hold is then a row of data.

## Not read, not sure

- **z1. The gaps plan's code was still changing** as I read. Line numbers and a few counts will differ, and the first step starts by looking again.
- **z2. Not read by anyone:** the page's styles, the quest and place texts but for samples, `gameCatalog.page.md`, the contents of the world's text, and half of the canon's checker (`canonCheck.js`). The tests were skimmed.
- **z3. Fits may need more words than I think.** I counted who asks, not every odd case. If a row needs something only code can say, it names that one piece of code, and says so.
- **z4. The fingerprint may not match to the letter** where today's order of rolls hangs on something odd. Then the difference is shown and explained, never waved through.
- **z5. I ran no page tests,** and not vox joined to ours. Of vox I read what it asks of us, not how it builds a town.
- **z6. The list t1 to t26** comes from searches for the names and words, and from reading those places. Something centred on one settlement without saying so could be missing. s4's proof is there to find it.
- **z7. A small camp may be thin.** One with no tavern has fewer who can stay, and one of four people has few to cast a quest from. The code is the same; a quest that can't be cast there says which part has no one.
- **z8. I ran two settlements at once, never more.** Several with something under way would slow an hour's passing. s3 measures it.

## Questions for Ken

~~q1. When a settlement's stores are empty, what should happen to its people?~~ answered 28 Dec: the whole feature goes: food, stores, needs and morale (Ken: "Just get rid of it")

q2. When someone who holds an office dies, such as a headman, who has it?
   Recommend: No one, until someone is named
   Choices: The most respected person takes it
   Why: Today the dead go on holding their office. Kill the headman, and people still say the headman is him. That's a fault, but what should happen instead is a matter of how a settlement feels. It would be the same in every one.
   - **No one, until someone is named:** people say the place is empty. Someone there may name the next in talk, and it could even be you. An empty seat is also the kind of trouble a quest can start from. It's how it already works when someone leaves for good.
   - **The most respected takes it:** the settlement carries on by itself, and you'd find a new headman in place. Simpler to live with, but nothing for you to do.

q3. Your two orders go first. Shall I then build the rest of this plan?
   Recommend: Yes, all three goes, right after the first
   Choices: Only the next go, then show me | Not yet
   Why: The first go makes every settlement equal, and takes out food, stores, needs and morale. You've ordered that, so it isn't asked here. This is about the three goes after it, which mend the rest of what the audit found.
   - **What they do:** every fact gets one home, all data goes into data files, and each system owns its own work. The remaining faults end, such as the dead headman still in office and the AK-47 you could buy.
   - **What it costs you:** your saved game ends three more times. The whole plan is a rough guess of two to three hours of my work, under one of it for your two orders, on your subscription, with no paid AI calls. New features wait behind it.
   - **How you'll know it's right:** a second Claude, who built none of it, checks every step, and its report comes to you as written.
   - **Only the next go:** the data files and the checking tool. The game plays the same, and the faults stay until the one after.

q4. Which settlements should an AI write a story for?
   Recommend: Only the ones I name; code does the rest
   Choices: Each one, the first time I go there
   Why: Every settlement will have the same things: people with minds and secrets, someone in office, hirelings, visitors, news, happenings, quests. Code makes all that at once, for nothing. The Ebbing Mere also has something written by an AI: named landmarks, troubles, rumours, and stories for its quest cards. Any settlement can have that too, and it plays by the same code.
   - **The cost:** writing the Ebbing Mere's came to about $1 at API prices, and five minutes. It goes on your subscription.
   - **Only the ones you name:** you, or I with your yes, have one written before you go there. The rest are alive, but plainer in what they say of themselves. On 11 Dec you said ordinary towns get no such writing, and the one you start in does. This drops the last part: starting there earns it nothing.
   - **Each one, as you arrive:** all are as rich as the Ebbing Mere, but the first visit waits about five minutes, and each costs about that much.
   Alone: yes
