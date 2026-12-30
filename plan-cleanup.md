# Plan: community's code, brought up to the architecture rules

[Modules](status.html?md=Modules.md) · [Status](status.html)

Ken, 28 Dec 2026: "I am deeply committed to good architecture." The rules are in `dev/CLAUDE.md`, "Architecture". **Built 28 Dec 2026,** all ten steps ([the report](status.html?md=reports/2026-12-28-cleanup.md)). What the code is now is in [Modules](status.html?md=Modules.md). The decisions are at the end.

**In short**
- **Delete first.** Three quest systems become one, and what nothing uses goes: about 5,500 lines.
- **Then one place for each job** that is now done in several: moving things, asking an AI, keeping what people know.
- **Then the shape:** talk becomes the module `Modules.md` promised, the sim's files stop depending on each other in circles, and the 14 code files over 500 lines are split.
- **Same town, same people, same talk** at the end. What changes for Ken is in a1, a2 and a4.
- About an hour and a half of my work, a good part of it waiting for tests. No paid AI calls.

## What breaks the rules today

**Big systems built more than once** (rules 2 and 3)
- **f1. Three quest systems.**
  - The 2020 one (`quest.js`, `questData.js`), which has five sample quests.
  - The one where an AI writes each step as you play (`tools/live.js`, `tools/questPlan.js`).
  - The quest language (`qdl/`), the one we're keeping.
  - The first two reach into the verbs, the talk, the menu, the save and the sim's start. The 2020 one's own test no longer finishes: one of its five quests ran over a minute without an end.
- **f2. Moving a thing is written out by hand in 18 lines of 4 files** (`verbs.js`, `staging.js`, `tomes.js`, `world.js`). Each has to remember who holds it, where it lies, what it's on, and more. Paying salt is written 3 times.
  - **It has already gone wrong.** Give a blacksmith a blacksmith's book and it goes on the glowing plinth. Sell the same book to the same blacksmith, by the `trade` verb, and it doesn't. I ran both.
- **f3. "Ask the AI, check the answer, ask again with what was wrong" is written 9 times,** in 7 files. Four of them also keep each answer on disk in the same way.
- **f4. What people know is kept in two places.** `knowledge.js` has facts, who holds them and how they spread. `tools/chat.js` keeps a second list of its own: what was said in talk, deaths, deeds. So a book given to a smith is news of the first kind, and a killing in town is news of the second. The person's AI is sent both, under two headings.
- **f5. What an AI is told about the person it plays is built twice:** `Context.build`, which only tools use, and `Context.chat`, which the game uses. The second is itself in two near copies, one for a visitor and one for everyone else.
- **f6. Asking vox something is written 4 times** (`natures.js`, `environs.js`, `things.js`, `voxText.js`).

**One fact, two homes** (rules 1 and 9)
- **f7. Where the player is** is kept twice, in `world.currentArea` and `player.area`. The tests set both by hand.
- **f8. The list of the sim's files** is kept twice, in `tools/model.js` and `index.html`.
- **f9. What the player has done and learned** has no owner: `rubric.js`, `tools/play.js` and `tools/chat.js` each write parts of it.
- **f10. `canonCore.js`** is copied by hand from vox's Core Canon. It says so, but nothing notices when vox's changes.

**Circles** (rule 7)
- **f11. 27 of the sim's 51 files are one knot:** each needs the others, directly or not. Put in the best order I could find, 31 links still point the wrong way. Most come from a few things kept in the wrong file.

**Modules others reach into** (rule 4)
- **f12. Talk isn't a module yet,** as `Modules.md` says itself. One turn of talk is run by the web server's own code, with 15 different calls into two files.
- **f13. vox reads our insides.** `vox/tests/checks/community.js` opens `canon.js`, `cards.js`, `canonCore.js`, `canonWorld.js` and `tools/things.js`, and picks facts out of their text, mostly by pattern. Splitting one of those files breaks it. No contract mentions this.
- **f14. The sim's own systems are on no map.** `Modules.md` names four modules, and the sim is none of them.

**Deciding mixed with doing** (rules 8 and 10)
- **f15.** `tools/chat.js` holds the AI's instructions, the calls, the save file, the facts and the marking of names. `tools/play.js` holds the menu, the player's acts, slash commands and the journal's files.
- **f16.** One AI reply is read from its text 6 times over in `chat.js`, a piece each time.
- **f17.** What talk can do to the world is listed in 4 places: the words the AI is given, a table in `chat.js`, a list of arguments in `play.js`, and a list of phrases there. A new act means changing all four.

**Too long** (rule 5): 14 code files, by lines
- `verbs.js` 1844, `canon.js` 1113, `utilities.js` 927, `talk.html` 872, `tools/play.js` 845, `tools/verbs.js` 815, `world.js` 768, `quest.js` 698
- `tools/chat.js` 652, `context.js` 645, `visitors.js` 629, `tools/talkcheck.js` 589, `generate.js` 579, `person.js` 553
- `dataNames.js`, `canonWorld.js`, `canonData.js`, `dataAspect.js` and `questData.js` are over it too, and are data.
- **Tests sit inside the code they test:** over half of `tools/questHost.js`, and most of `tools/simDoor.js`.

**Dead, or kept for the past** (rule 12)
- **f18.** About 60 small functions that nothing calls, about 390 lines, most of them in `utilities.js`.
- **f19.** Code that repairs or explains games saved by older versions, in 8 files.
- **f20.** Parts built for later that no game uses (a3).

**Two words for one thing** (rule 11)
- **f21.** "Player" and "traveller" are the same person: 947 and 572 times. A settlement is called `community` in code and "settlement" everywhere else.

**What is good, and stays:** `qdl/` stands alone as promised; every death goes through one path in the sim (`World.kill`); `verbs.js` is one table that everything outside goes through; saving and /undo are one small file.

## What it will look like

**The sim** (`sim/`): the town and its rules. Nothing in it knows of a page, a file, an AI or a quest. Each file uses only those before it in one list, so there are no circles. Its systems, each owning its own state:
- **Places and holdings** (`places.js`, new): where anyone or anything is, and who holds what. The only code that moves a thing, a person or salt. The verbs, promises, books and deaths all call it.
- **World:** the settlements, the clock, the dead and the gone
- **People and settlements:** person, household, workplace, the builder
- **Minds:** the mind, the tables it's rolled from, how they feel about the player
- **Knowledge:** every fact anyone holds, talk's and the town's alike, and who has it
- **Promises** (`staging.js`): what the world owes a quest or a story
- **Comings and goings:** visitors, hirelings, happenings, books
- **The player's record** (new, out of `rubric.js`): what they've done, learned and killed
- **Verbs:** the one way in, for asking and for doing

**Its tables** (`data/`): names, jobs, places, the canon, the town's story. Data only.

**Talk** (`talk/`): module 3 of `Modules.md`. In: `greet`, `say`, `press`, `leave`. Out: `ask`, `do` and the AI. It's the shape vox has agreed ("vox needs.md", 27 Dec), so vox's own talk will need one route on the server and nothing more in here. Its parts:
- **conversation:** a turn, start to end
- **reply:** reads the AI's reply once, checks it, and hands on plain data
- **instructions:** the words each AI is given
- **acts:** one table of what talk may do. The AI's instructions, the check and the doing are all made from it.
- **names:** marks the names worth tapping

**The game** (`game/`): a saved game and its host. It opens, saves and undoes; holds the menu, the slash commands and the journal; plays the quests (`questHost.js`); and answers vox (`simDoor.js`).

**The server** (`tools/serve.js`): addresses, and nothing else. **The page:** `talk.html`, with its styles and script in files of their own.

**Shared by the tools:** one file that asks an AI until its answer passes, and one that asks vox.

**Reused as it is:** `qdl/`, the verbs and their checks, the save, the register of promises, the stand-in AIs, and nearly all the tests.

## The steps

Each ends with the sim working. Its quick checks cover only what it touched.

- **s1. The yardstick:** `node tools/arch.js`, about a second. It lists code files over 500 lines, links that point the wrong way, functions nothing calls, and a hand copy whose original has changed (f10). It starts red, and s9 ends with it green. After that it's run after an edit, as `jslint` is.
- **s2. Delete** (f1, f5, f18 to f20): what a1 to a3 say, and all repair of old saves. A save from other code is refused in one line that says to start a new game.
  - Checks: the verbs, the menu, the quest host, the page
- **s3. Our contract for vox** (f13): `node tools/contract.js --json` prints all that vox now picks out of our files. vox's Claude switches to it (a5).
  - Checks: it gives the same answers vox gets today
- **s4. One place for each job** (f2, f3, f6 to f9): `places.js`, the AI asker, the vox asker, the player's record, one list of files.
  - Checks: after every verb, each thing is in one place only, and with whoever says they hold it; a book sold to its smith goes on the plinth; the writers' tools run against stand-in answers, a wrong one first
- **s5. One home for what people know** (f4): talk's facts move into Knowledge.
  - Checks: what each person of the town is told, before and after, is the same but for the heading
- **s6. No circles** (f11): what sits in the wrong file moves; the rest is handed in by the caller.
  - Checks: the same seed makes the same town and the same ten days, to the byte
- **s7. Talk, the game, the server, the page** (f12, f15 to f17)
  - Checks: the menu, the quest host, vox's door, and `talkcheck` in Ocular with the stand-in AIs
- **s8. Split what's still over 500 lines,** and move the tests to `tests/`
  - `verbs.js`: the table's machinery, the questions, the acts on things, the acts on people
  - `canon.js`: the shapes, the checks, the reading of it
  - `world.js`: the world, the sim that runs it (places went in s4)
  - `context.js`, `visitors.js`, `generate.js`, `person.js`: one part out of each
- **s9. The words and the map** (f14, f21): the two renames (a6); the sim's systems in `Modules.md`, with what each owns and its few calls; the README cut to a line for each tool, since each file's own header has the rest. The lint settings in `dev/tools/eslint.config.js` follow the new folders.
- **s10. Once, at the end:** every check there is, `jslint community`, and vox's own check of our files (`community.js`), run and not changed. Then the swap (a4), vox's check of the two joined (`join.js`), and a report.

**Where it stands today, to compare with:** I ran 19 of the checks. 18 pass; the other is the 2020 quests' own (f1). `jslint` is clean. I didn't run `talkcheck`.

## How it fails: loudly

- **`places.js`** refuses to put a thing in two places or none, naming it.
- **The AI asker** stops after its tries, with the last answer and what was wrong.
- **The talk module** checks an AI's reply once, whole. A bad one is asked for again, then shown as an error, as now.
- **An act not in talk's table** stops the program as it starts, not in the middle of a talk.
- **An old save, or a file missing from the list,** is named, with what to do.

## Left out, for Ken to ask for

- **vox's talk route** and the senses it sends: agreed, not ordered yet.
- **The 2020 test cast.** Five people (Jagna, Jarosz and three more) are still put in the town by name, because its written story names them. They go when a town is next written, which costs a paid call.
- **`newKind`,** which vox still reads: it goes when vox says so.
- **Small look-alikes:** the tests' little helpers, the page's views. Not worth joining.
- **Finer checks** (copied code, line length). Many lines are very long: 1,319 are over 200 characters. That's worth a word with Ken some day, and isn't in the rules.

## Questions for Ken

~~a1. Which of the two older quest systems go?~~ answered 28 Dec: "Both go, but make a task that tries to use the new QDL to cover every existing subjective quest. Identify shortcomings."
   Recommend: Both go now
   Choices: Only the 2020 one | Keep both
   Alone: yes
   Why: There are three quest systems, and the new quest language is the one we're building on.
   - **The 2020 one** has five sample quests that only show on the old town page. About 2,100 lines with its tools. Nothing is lost on the talk page.
   - **The AI-written one** is what moves the eight quests on in the town's own game (`talk.html`): an AI writes each next step as you play. About 600 lines, and 1 MB of its logs in `plans/`.
   - **What you'd notice if it goes:** in the town's own game, people still have those troubles on their minds, and the places, enemies and things are all still there. But no quest moves on or pays out, there's no quest log, and nobody is unkillable because a quest needs them. The quests that can be finished are Bori's and the black well.
   - **Why now:** talk is being rebuilt, and this system runs all through it. Keeping it means building its half again, then throwing it away. Git keeps every line.

~~a3. Delete the code that was built ahead and no game uses?~~ answered 28 Dec: "The rubric should be converted to a set of 'virtues' stated in the preamble to any AI constructing a QDL quest, or WgL. I don't know enough about the first longer context to say whether [to] expunge it. If it was a version that contained too much information, then remove it. Regarding the older author tests and trials, they can go, but if they had important sections that will apply to using the qdl and wgl be sure to tell me."
   Recommend: Delete them
   Choices: Keep them
   Alone: yes
   Why: Three pieces of code have only their own test tools as users. Only code goes: the ideas behind them stay in the documents, and the name lists in `names/` stay (they're data). Git keeps the code too.
   - **The scoring of quests, and the list of things that could become quests** (in `rubric.js` and `happenings.js`), for a "director" that was never built. The town's daily happenings stay.
   - **The first, longer version of what an AI is told** (`Context.build`), and the simulated eyes and ears that feed only it. vox now does the seeing.
   - **The older author tests and trials** (`tools/author.js`, `trial.js`, `seed.js`, `axis.js`, and the typed file `verbs.d.ts` made for them).

~~a7. May the work that's here now be committed and pushed before the clean-up starts?~~ answered 28 Dec: As recommended: yes, commit and push it first
   Recommend: Yes, commit and push it first
   Choices: Start without
   Alone: yes
   Why: Tonight's changes to the talk page (the icons, the pop-up, the thumbs up and Start over gone), the status page and this plan aren't committed yet. The clean-up changes the same files heavily. The commit goes to community's public repo; there's nothing private in it.
   - A commit first gives one clean point to go back to, and lets the clean-up be read by itself.
   - I commit nothing without a yes. Without one I start from the files as they are, and keep a copy.

~~a2. What happens to the old town page (index.html)?~~ answered 28 Dec: keep it for watching only (community's Claude; it follows from a1: if Ken keeps the 2020 quests, its talk box stays too)

~~a4. How do we do this while Ken is playing?~~ answered 28 Dec: build in a copy, swap when he's done (community's Claude)

~~a5. Will vox's Claude read our contract instead of our files?~~ answered 28 Dec: yes; community's Claude asks vox's chat (community's Claude)

~~a6. The choices that only concern how the code is built: all as I'd have them?~~ answered 28 Dec: yes, all four (community's Claude), except the word for the player. Ken, 28 Dec: "traveller" everywhere is a mistake; what the AIs are told says PLAYER, never "the traveller" or "the player". One scale for every feeling, too, the player's and other people's alike
