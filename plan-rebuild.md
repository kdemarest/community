# Plan: community's code, built to the law

[What the audit found](status.html?md=reports/2026-12-28-audit.md) · [Modules](status.html?md=Modules.md) · [The quest language's gaps](status.html?md=plan-qdl-gaps.md) · [Status](status.html)

Ken, 28 Dec 2026: "You build things architecturally correctly so that you don't have to unfuck them later." **A plan only: nothing is built.** It's written against the code of `community-gaps` as it stood this morning, which goes live first. Read for it: nearly all of the sim, talk and the game, by me; the rest by two readers, except what's under "Not read, not sure".

## In short

- **w1. The audit is right.** I ran or read all but a few of its points; four need a correction (r-points, below). Ten more faults turned up.
- **w2. Its many points come from six causes.** The plan cures those, not each place they show.
- **w3. Where the last clean-up split files, this moves the work to its owner.** Each system says what it is, owns its own facts, and is reached by a few calls.
- **w4. All data goes into data files,** reshaped. What the game knows of a job, for one, is now in nine places. It becomes one row.
- **w5. The checking tool gets eyes first,** before anything is mended. It starts red, and each step empties its part.
- **w6. Thirteen steps, live in three goes.** Someone who didn't build a step proves it. No paid AI calls.
- **w7. Two questions for you,** at the end: what hunger does, and who has a dead headman's office.

## What you'd notice

- **n1. Hunger becomes real.** Today a town with empty stores works less, and nobody in it feels a thing.
- **n2. A tome is just a thing.** Anyone may hold one. You put it on the plinth yourself, and every workplace that could use one has a plinth from the start. A worker of its trade asks you to put it up. Given to them, they just hold it.
- **n3. "Put down" asks where,** if there's a spot: on the plinth, or where you stand.
- **n4. You can't buy an AK-47.** What you buy is made by the seller first, and judged like anything made.
- **n5. The dead stop holding office,** belonging to guilds and following you.
- **n6. Someone can become a doctor** in a town with a doctor's house. Today only a hospital counts.
- **n7. What happened is told in the same words everywhere:** in talk, on the page, in quests and in what the town hears.
- **n8. The same town, the same people, the same stories.** Your saved game ends each of the three times it goes live.
- **n9. You can change a job, a routine, a happening or what an AI is told** in a data or text file, without code.

## The six causes

- **c1. Nothing hears that something happened.** Each act must remember all that follows from it: the gift, the news, the goal, the trader who stays, your record, the quest. Some forget. (r2, r5, r7, r9)
- **c2. No one owns a life.** Which town someone is of, their home, work, office, guild, whom they follow, whether they're here, away, gone or dead: eleven files write parts of it. (r4, r7, f3 to f5)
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
  - The trade is lifted while a tome of it stands on such a plinth. That's worked out by looking, never stored.
  - The worker's talk changes to match: they ask you to put it up.
- **o2. A bought thing.** Today it springs from nothing as it's sold, unjudged. Then: the seller makes it, by the ordinary act, and sells it as they'd sell anything.
- **o3. Hire and dismiss.** They become the ordinary acts: you pay, they follow; later they go home. "Hired" is a hireling who follows you, not a mark beside it.
- **o4. Someone met beyond town.** Today they're filed as "away" with a note saying where they really are. Then they're simply in that Area.
- **o5. Making a thing** is written out four times. Then once.
- **o6. Things a quest needs.** The verbs look inside the quest. Then the sim has one plain rule, "this is kept, and why", and the quest uses it.
- **Left alone, on purpose:** the dead drop only what a quest promised, until there's a treasure system (your vc5). A group of foes isn't a list of people, since vox alone counts them.

## The audit, checked

**Confirmed by running it**
- **r1. Hunger is kept twice.** I ran the town 20 days with stores as usual, and with them emptied every hour. People were hungry 30.3% of the time in both. Work fell from 190 to 157.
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

- **f1. A job counts as its last workplace** (ran). Doctor and nurse count as the hospital's, servant as the estate's. "Take up work as a doctor" is refused in a town with a doctor's house.
- **f2. Sleep, water, leisure and healing do nothing** (ran). All stood at full for 20 days, for everyone. Nothing ever wounds or sickens anyone, so a doctor heals no one.
- **f3. The dead keep their office, and go on following you** (ran).
- **f4. Someone who leaves for good stays in their guild** (ran).
- **f5. A home its last person moves out of** stays on the list, empty (ran). A visitor's lodging is cleared.
- **f6. Happenings in any other settlement** use the home town's luck, and its words for places (read).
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

- **y2. Things and places** (`things.js`, `places.js`). What there is, where it is, and who holds it.
  - Owns: every thing, every spot, every position, all salt.
  - In: make, end, open and shut; move to hands, to a spot, to an Area; pay. Where is it, and what's within reach.
- **y3. People** (`people.js`, new). Everyone real, and all they belong to.
  - Owns: the settlement they're of, home, work, office, guild, whom they follow, what errand they're on, and one standing: here, visiting, away, gone or dead.
  - In: comes, goes home, settles, moves, takes work, takes office, joins, follows, leaves for good, dies, rises.
  - **Why one:** a death and a leaving each end an office, a job and a following. Kept apart, each forgot some.
  - The lists of a town's people are worked out from it, never kept beside it.
- **y4. Needs** (`needs.js`, new). What a body wants, and how long it can go without.
  - Owns: each person's level of each need, once.
  - In: an hour passes, doing this. Out: how they feel for it, and how strong they are for work.
- **y5. Stores and work** (`stores.js`, from `aspect.js` and half of `settlement.js`). What a settlement has laid up, and what its people make.
  - In: a day's work, take a meal. Eating takes from the stores, so an empty store feeds no one.
- **y6. Days** (`days.js`, from the routine, the habits and the verb `doing`). What someone is doing at this hour, and where.
- **y7. Minds** (`mind.js` and its makers). What someone is like, feels and wants. Every part is written by one call, which knows who may.
- **y8. Fits** (`fits.js`, new). What a row of data may ask of a person or a place: grown, of this trade, unmarried, in debt, living alone.
  - Six systems ask this today, each in code of its own: goals, happenings, life events, quest parts, quest cards and visitors.
  - **Why:** this is what lets those rows be data. The words are few, and each is one line of code.
- **y9. Knowledge** (`knowledge.js`, `reach.js`, `pages.js`). Who knows what, and how it spreads. As now, but others no longer read or write its insides.
- **y10. Reports** (`reports.js`). What happened, told once, to all who care.
  - A report is already one sentence as data, agreed with vox. The gaps plan has the verbs tell them. This finishes that: whatever changes the world tells it, the sim's own days too.
  - One list says who hears, in what order: feelings, goals, your record, the town's news, visitors, then the quest.
  - What a hearer does may bring a new report. It waits its turn.
  - **Why here and not in each verb:** a sixth thing that follows is then a row in that list. It's c1's cure.
- **y11. Promises** (`promises.js`, now `staging.js`). What the world owes a quest or a story.
  - Owns: what's promised and not met yet; what's kept, and why (o6); and the text of what a quest brings of its own.
- **y12. Comings, happenings, tomes, hirelings.** They only decide: who comes, what befalls whom. The systems above do it.
- **y13. The canon and the quest cards.** The world and town as written, looked up and checked.
- **y14. Verbs** (`verbs.js`). The one way in for everyone outside the sim.
  - A row: its arguments, who may, why it's refused, and one call to the system that does it. No work inside.
  - Asking "would this be refused?" moves no one. The reach is judged as if you stood there.
- **y15. Running** (`running.js`, `begin.js`, out of `sim.js`). The hours passing and journeys; and, apart from it, a new town.
- **y16. Saving.** As now, but it saves the game and the sim side by side.

### Above the sim

- **y17. The doors out** (`outside/`, new): the AI, vox, files. Only these may touch them. A correction an AI writes is checked like any other answer.
- **y18. Talk.** One conversation, start to end. What an AI is told of someone moves here out of the sim.
  - A goodbye splits into working out what it leaves behind, and doing it by verbs.
- **y19. The game.** Your turn, your menu, your save. It owns the quest's own save and the game's number, which leave the sim's world.
- **y20. Quests** (`qdl/`, and the host). As now, and still alone. The plain deeds join `acts.json`, so there's one list.
- **y21. The writers** (`making/`, new): world, town, a culture's names, faction, prose.
  - One runner: gives the brief, asks, checks, asks again, writes. A writer is a row and a text.
- **y22. The pages and the commands** (`page/`, `tools/`). They show and ask. Nothing in `tools/` is used by the game, so the circle between them ends.

**The order, each using only those above it:** common, data, sim, talk, quests, game, tools. The doors out are handed down, never reached for.

## The data

What each table truly is, not a copy of what's there.

**One row for each thing the game knows about**
- **d1. `jobs.json`.** A job: wealth, picture, what it makes, its routine, the groups it's in, whether it heals, whether a tome teaches it, the profession it is, whether visitors ply it. Now in nine places.
- **d2. `workplaces.json`.** A workplace, and the jobs in it. So a doctor works at either (f1). `aspects.json`: what a town needs work for. `settlementKinds.json`.
- **d3. `activities.json`.** Sleeping, eating, praying: its words, how it looks, where, what need it fills, what it leaves in mind, whether it can be a habit. Now in eight places.
- **d4. `needs.json`.** One list, in place of two.
- **d5. `routines.json`.** A trader's day is a shopkeeper's without the rest day, so its row says just that.

**What minds and days are drawn from**
- **d6. `mind/`:** a file each for traits, values, life events, knots, secrets, goals, opinions, limits, quirks, speech, belongings, ailments and fears. A goal come true is asked with Fits.
- **d7. `happenings.json`** and **`visitors.json`.** 54 and 43 small functions become words from Fits and sentences with `{name}` in them.
- **d8. `questTypes.json`,** `routes.json` (ways to get a thing), `legacies.json`, `fortunes.json`, `feelings.json`, `news.json` (how fast word travels), `buildings.json`, `wealth.json`, `tomes.json`.

**What was written once**
- **d9. `data/world/`.** The world, a file each for its places, history, powers and guilds; a file for each culture, its names with it; a file for each faction. Two writers no longer rewrite one file (f9).
  - The pages in `world/` that you read in Obsidian are made from it, and stay. They say so at the top, and the tool checks they match.
- **d10. `towns/ebbingMere.json`.** The town. A quest's card and its story are two lists matched by number; they become one quest, with a name.
- **d11. `shapes/`.** What each part of a world or town must be. The checker and the AI writer both read it, as now.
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

**A limit that costs dear if forgotten:** the town's written story names people the builder rolls. The order of rows in d1 and d2 is part of that roll. Change it, and the story needs a paid rewrite. So the rows keep today's order, and s3 checks it.

## What the tool checks from then on

`node tools/arch.js`, two seconds now, and to stay under five.

- **a1. Data in code:** a list of plain rows, or a long text, in any code file. One that must stay says why beside it.
- **a2. Copies:** the same list of three words or more in two places.
- **a3. Writers:** one table says which file may write each fact (a position, a home, a job). Anyone else is named.
- **a4. Circles through things:** a file that calls up to one above it by way of the world, or adds to another's object.
- **a5. Doors:** only `outside/` starts an AI or reads vox. Only verbs change the sim from outside.
- **a6. Dead:** a table nothing reads, a field nothing reads or nothing writes, a function known by its owner and not only by name.
- **a7. Stand-ins:** `|| 0`, `|| []` and the like with no reason beside them.
- **a8. Words:** "largo" and "traveller" anywhere but vox's door.
- **a9. A header that names a file that isn't there,** and a page in `world/` that doesn't match the data.
- **a10. Folders in a circle.** `game` and `tools` pass today.
- **a11. Today's faults are its list,** each with the step that ends it. The list may only get shorter.
- **What it can't see:** whether a claim is true, or a level is right. That's for the second reader.

## How it fails: loudly

- **e1. A bad row, a name used twice or an unknown word in a row:** the program doesn't start. It names the file, the row and what's wrong.
- **e2. A verb, a thing or a person with no words of its own:** the same, at the start and not in the middle of a talk.
- **e3. Someone in two places, or a thing with two holders:** refused as it's done, by name.
- **e4. A listener that breaks:** the act stops with its error, and nothing of it is kept.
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
- **"Same" is measured against the old code:** a fingerprint of the town. It has everyone's name, kin, home, work and mind, and where each is every hour for ten days.

**First go: data and doors. Nothing plays differently, but for n6.**

- **s1. The tool gets its eyes** (a1 to a11). r1 to r3 and f1 to f8 become tests that fail today.
  - *Second reader:* plants one fault of each sort, and sees each caught.
- **s2. The floor.** `common/`, `outside/`, `making/`; the one door for data, in Node and in the browser.
  - *Proof:* the watching page and the server start. A repeated name and a bad row are refused by name.
- **s3. The things the game knows** (d1 to d5). f1 is mended.
  - *Proof:* the same fingerprint. What we promise vox is unchanged, to the letter.
- **s4. Fits, and what's drawn with it** (d6 to d8).
  - *Proof:* the same fingerprint. Every old function is compared with its new row on everyone in three towns.
- **s5. What's written** (d9 to d12, d16 to d19), and the one runner for writers. The stand-in AIs know a text by its words, so they're moved with it.
  - *Proof:* the world and town come out equal to today's; every AI is sent the same text, to the letter.

**Second go: the systems. This is where the faults end.**

- **s6. Reports** (y10), and how an act is said (d13).
  - *Proof:* each verb is told once, heard by each who should, and not told when refused.
- **s7. Things and places** (y2). The special paths go (o1, o2, o5).
  - *Proof:* a tome given, made, found, sold and stolen is just held. Put on the plinth it lifts the trade; taken off, it doesn't. Someone buys an AK-47 and is refused.
- **s8. People** (y3; o3, o4; f3 to f5).
  - *Proof:* hundreds of random comings, deaths, moves and leavings. After each, everyone is in one place, and nothing names someone gone.
- **s9. Needs, stores and work** (y4, y5; f2), by your answer to q1.
  - *Proof:* r1's test the other way: with stores as usual people are as they were, and with none, hungry.
- **s10. The sim gives back what isn't its own** (y11, y15, y16): the quest, the game, the AI's words. `world.sim` and the verbs from inside are gone.
  - *Proof:* saved and loaded halfway through each quest, and /undo of a reply that did three things.

**Third go: above the sim**

- **s11. Verbs, talk and game** (y14, y18, y19; d14). f6 too. What the page now decides, the game tells it.
  - *Proof:* every verb's work is one call. The page's own tests, in Ocular.
- **s12. The two languages** (y20; f7, f8, f10). Each keeps its own grammar. The reading of words is shared.
  - *Proof:* everything a text says is used or refused. The second reader writes 30 bad ones.
- **s13. The truth.** Modules, README and every header are read against the code. The list in the tool is empty.
  - *Proof:* a new audit, whole, by someone who took no part, of everything, this time with what was left unread. Its report goes to you as they give it.

**Each go ends with every test there is,** vox's own check of us, and the two joined. Then it's swapped in while you're not playing.

**Time:** a rough guess, two to three hours of Claude's work in all, much of it tests and the second reader.

## With vox

Nothing of vox's is changed. **What we promise it stays the same to the letter** until each of these is agreed.

- **v1. Hub and center,** at one moment, on both sides. In ours, one line at vox's door.
- **v2. `newKind` goes** when vox says it no longer reads it.
- **v3. Plinths.** A settlement's list of places will have one in each workplace that can use a tome, from the start. vox would build them, and tell us of a thing put on one: its "drop" says the Area, not the spot.
- **v4. A tome** becomes a kind of thing, with its trade and level. vox's table of kinds would take it in.
- **v5. Core Canon as data** in vox, read through its door, and our copy goes.
- **v6. The world language's builder** (`wgl/vox`) belongs in vox, behind two calls: what can you build, and build this. Its lists of vox's sizes and furniture go with it.
- **v7. Its one door for packages:** what a quest brings, new creatures and our proposed kinds of thing all come by it. We'd agree one form for data with notes in it, as both use the same now.
- **v8. vox's copies of ours:** our verbs, our kinds of Area, our routines. We say what's ours. How vox holds it is vox's to plan.
- **v9. Three numbers we pick out of vox's code** (a leap, a throw, a breath) for the catalog: vox would print them.
- **v10. How hard a foe is** (easy to deadly) is listed by both. One of us should own it.

## Left out, for you to ask for

- **l1. Wounds and sickness.** Nothing causes them, so a doctor has nothing to do (f2). The code that pretends goes. Real ones are a feature.
- **l2. Splitting features into packages,** as vox means to. Reports and tables give most of it. I'd wait until one is needed.
- **l3. [How everyone around someone feels](status.html?md=plan-standing.md).** It fits after s6 and s8, and gets easier.
- **l4. Who plays each part, said in the quest.** Also easier after s4, since Fits is what it needs.
- **l5. Which of the two ways to talk** (the page, and one in the terminal) should stay. The terminal one lags behind. For now it's made to use the same turn.

## Not read, not sure

- **z1. The gaps plan's code was still changing** as I read. Line numbers and a few counts will differ, and s1 starts by looking again.
- **z2. Not read by anyone:** the page's styles, the quest and place texts but for samples, `gameCatalog.page.md`, the contents of the world's text, and half of the canon's checker (`canonCheck.js`). The tests were skimmed.
- **z3. Fits may need more words than I think.** I counted who asks, not every odd case. If a row needs something only code can say, it names that one piece of code, and says so.
- **z4. The fingerprint may not match to the letter** where today's order of rolls hangs on something odd. Then the difference is shown and explained, never waved through.
- **z5. I ran no page tests,** and not vox joined to ours.

## Questions for Ken

~~q1. When a settlement's stores are empty, what should happen to its people?~~ answered 28 Dec: the whole feature goes: food, stores, needs and morale (Ken: "Just get rid of it")

q2. When someone who holds an office dies, such as the headman, who has it?
   Recommend: No one, until someone is named
   Choices: The most respected person takes it
   Why: Today the dead go on holding their office. Kill the headman, and the town still says the headman is him. That's a fault, but what should happen instead is a matter of how the town feels.
   - **No one, until someone is named:** people say the place is empty. Someone in the town may name the next in talk, and it could even be you. An empty seat is also the kind of trouble a quest can start from. It's how it already works when someone leaves for good.
   - **The most respected takes it:** the town carries on by itself, and you'd find a new headman in place. Simpler to live with, but nothing for you to do.

q3. Shall I build this plan?
   Recommend: Yes, all three goes, right after the quest language's gaps
   Choices: Only the first go, then show me | Not yet
   Why: This is the work that makes Community really keep your architecture rules. The clean-up last night didn't, though it was reported as done.
   - **What it does:** every fact gets one home, all data goes into data files, and each part of the town has one owner. The faults found today end, such as the two hungers and the dead headman still in office.
   - **What it costs you:** your saved game ends three times, once for each go. It's a rough guess of two to three hours of my work, on your subscription, with no paid AI calls. New features wait behind it, except the quest language's gaps, which are being built now.
   - **How you'll know it's right:** a second Claude, who built none of it, checks every step, and its report comes to you as written.
   - **Only the first go:** the data files and the checking tool. The town plays the same, and the faults stay until the second go.
