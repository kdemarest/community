# hh plan: testing the way Vox does it

By lens-community-10, 30 Dec 2026, job 28. Counts below are of job 1's copy, `dev/community-gaps`.

**Ken's go, 30 Dec 2026, 04:11: "Do it now. Make testing correct".** He was asked: "Should job 28 be built as planned, with the block in Community's settings, the change to the shared rules, and one run of every moved test?" So it no longer waits for job 1. What that changes (lens-community-2):
- It is built in the live files, and the same moves are made in job 1's copy, so that neither is left with the old way.
- Each test is still run once: live, every test live has; in the copy, only those live lacks (`questActs`, `questDoes`, `questEdges`, `questPlays`, `questRoam`, `questWatches`, `page-plays`).
- Live fails two already, not by this job: `verbs` ("in a crypt") and `wgl` (Vox renamed creatures). They are reported as failing, never left out or loosened.
- Vox's job 46 was read by its checker, who found two faults: an untimed test counts as nothing (mended here, "The parts"), and the hook refuses the one program that refreshes Vox's copy of our list of verbs, which isn't a test run. s1 mends both.

**Ken's words** (30 Dec 2026): Vox "now runs all tests through one fn call. It requires an HH plan before coding. Etc. I just want to know the community will also be abiding by these strictures"; "Yes, make Community's move to Vox's way of testing a job of its own, ahead of the rebuild".

**Built 30 Dec 2026, not yet checked by another chat:** "As built", at the end.

## The level
- **What this is truly one of:** running a project's tests. Nothing in it is about a game: a plan names its tests, one command runs those, and over 20 seconds waits for Ken's yes.
- **Who else does it:** Vox: `vox/tests/run.js`, `times.js`, `wakeLock.js`, `hook.js`, and the half of `list.js` that reads `checks.json`. In Community, `tests/all.js` runs everything, with its list inside its code.
- **So:** one shared runner in the workspace, which both projects call. What makes a project differ is its list, which is data.
- **Special case:** Vox's Test Boxes run many in one program, so that the game loads once. That can't be data, since it reads what that program prints. It stays in Vox's own list, behind one call (`together`, below), and the shared code never says "box".

## The rule, for Community as for Vox
Before writing code, a chat's hh gives the architecture and declares the tests it will run, each with its time. One found to be needed later goes into the plan, and Ken is told which and why.

**What will hold Community's chats to it:** a hook in Community's own settings, as in Vox's. It refuses a test started by itself, and points to the command. It does nothing else.

## The parts

**Shared: `dev/tools/tests/`** (Vox's code, moved, not copied; the workspace's lint already covers that folder)

| File | Owns |
|---|---|
| `run.js` | the command: reads the plan's `## Tests`, prints the list and times, waits for Ken's yes over 20 s, runs, reports. `run({ root, name, list })`: the folder to test, the project's name for its times, its list |
| `checks.js` | reads and checks a project's `tests/checks.json`: `checks(root, read)` gives `{ all, get }` |
| `times.js` | how long each test last took, for each project; Vox's stay where they are |
| `hook.js` | refuses a check started by itself |

And `dev/tools/wakeLock.js`, the phone kept awake: it isn't about tests.

- It is handed the folder to test and never works it out, so a copy (`community-gaps`, a published Vox) tests itself and not the live files.
- Each test starts in the folder being tested, its path resolved first, since the phone spells it two ways. Vox starts them in `/` today; its keeper read its checks and found none that relies on that (30 Dec, by reading, not a run).
- One run at a time on the phone, not one for each project: its 3 at once was measured for the phone's cores.
- No test's own program uses anything from the shared folder, so a published copy of Vox can still run its tests.
- **A small change for both projects:** a test never timed counts today as no time at all, so a long one can slip under the 20 seconds. It will count as the time its plan gives, which the rule asks for already. With no time there, the plan is refused.

**Each project's own**
- `tests/run.js`: a few lines that call the shared one, so the command stays `node tests/run.js <plan>.md`.
- `tests/list.js`: `{ all, get }`, and, where some run in one program, `together(names)`: the program to run, and how to read what it said of each. It hands over the project's own reader of JSON with comments, so no third one is written.
- `tests/checks.json`: a row for each test: `run`, `does`, `catches`, and `cores` if it uses them all.
- `.claude/settings.json`: the hook.

## What moves in Community
- **`tests/checks/` holds only programs, each with its row:** the 20 now in `tests/`, `verbs`, `watch`, `qdl` and `wgl` (from `qdl/tools/test.js`, `wgl/tools/test.js`), and `page`, a row for each of its five parts, so a plan names only the part it touched.
- **What those programs share stays beside, in `tests/`:** `bench.js`, `voxText.js`, and folders for the parts of `verbs`, `page` and `qdl` (its `broken.js` and `testDeeds.js`).
- `questActs`, which runs in two halves, has two rows, each saying it is half and naming the other.
- **Tools that check by an option stay where they are and get a row:** `arch`, `ledger`, `catalog`, `quests` (the checker over all our quests). The world language's `try.js` is a tool run by hand, not a test: no row.
- `tools/arch.js` still runs by hand after an edit, as `jslint` does. Its table of who may use whom gains the shared runner and `wgl` for tests. **It gains one check:** a file that asks for another that isn't there. It is blind to that today.

## Deleted
- `tests/all.js`. There is no command for "every test" any more.
- The half of the page's `run.js` that ran all its parts at once.
- README's list of tests, a second copy.
- In Vox: the files that moved.

## Put right in words
- `plan-rebuild.md`, "Each go ends with every test there is": each go declares its own tests in its plan, like any job.
- README, "After a change" and "Tests"; `qdl/README.md` (its tests are no longer in its folder), `wgl/README.md`, `Modules.md`; the first lines of each moved test.
- `dev/CLAUDE.md`, "Tests": the shared runner is the way, and what a project adds to join.
- Vox's `plan-parallel.md` (its job 47), which names files that move.

## Steps
1. **s1. The shared runner.** By a Vox chat, in Vox's files, now, before its job 47 is built. Vox's keeper agreed to the sharing, 30 Dec. `layout.js` there stops taking the wake lock itself, since the runner holds it.
2. **s2. Community joins:** the list, the rows, the moves, the hook, the deletions.
3. **s3. The words** above.

## How it fails loudly
- A name that is no test; a plan with no `## Tests`, or a test in it with no time; a program in `tests/checks/` with no row; a row whose program isn't there.
- A test that ends without saying whether it passed.

## Tests
Every program that moves is run once (p1): each one's paths change, and until each has run here there is no time for the 20-second rule to go by. **About 4 minutes in all: a guess,** from 95 s for the 22 of 28 Dec, about 2 minutes for the page, and what job 1 added. Each one's own time isn't known; the figures are guesses. For all but the first and the last two groups, what it could catch here is the same: that test broken by its move.

1. `check:arch`, 2 s. Reads the code against the architecture rules. Could catch: a file asked for that isn't there, code left unused.
2. `check:cards`, 10 s. Draws and casts 50 quest cards.
3. `check:game`, 15 s. A whole game: talk, undo, journal, save.
4. `check:buttons`, 10 s. Hire me, follow me, go home.
5. `check:questHost`, 15 s. Bori's quest and the black well, played.
6. `check:simDoor`, 15 s. Vox's door to the game: what it asks and tells.
7. `check:newCreatures`, 5 s. The list of creatures new to the world.
8. `check:happen`, 15 s. A month of happenings.
9. `check:know`, 15 s. What people know, and how it spreads.
10. `check:visitors`, 15 s. Who comes to a settlement, and goes.
11. `check:placed`, 15 s. Those a quest puts somewhere.
12. `check:tomes`, 15 s. Tomes given, placed and carried.
13. `check:routines`, 15 s. A week of everyone's days.
14. `check:save`, 15 s. A sim saved, loaded, and run on.
15. `check:world`, 5 s. The written world against its own checks.
16. `check:verbs`, 10 s. Every verb tried on one settlement.
17. `check:questActs-1`, 15 s. Every act a quest can have done, first half.
18. `check:questActs-2`, 15 s. The second half.
19. `check:questDoes`, 15 s. A reply's acts, all done or none.
20. `check:questEdges`, 15 s. Small quests, each with one odd thing in it.
21. `check:questPlays`, 15 s. Two quests played to each end.
22. `check:questRoam`, 15 s. Every quest played at random.
23. `check:questWatches`, 15 s. What the checker passes can be done in a game.
24. `check:qdl`, 10 s. The quest language, its checker and engine.
25. `check:wgl`, 5 s. The world language's draft.
26. `check:quests`, 15 s. The checker over all our quests. Could catch: it no longer finding Vox's reader, since it asks by a path.
27. `check:watch`, 10 s. The page that watches the settlement, made whole without a browser.
28. `check:page-talk`, 60 s. The talk page in a real browser: talk itself.
29. `check:page-menu`, 60 s. The same: the player's menu.
30. `check:page-acts`, 60 s. The same: trade, undo, notes.
31. `check:page-quest`, 60 s. The same: a quest, start to end.
32. `check:page-plays`, 60 s. The same: job 1's two quests.

`ledger` and `catalog` don't move and aren't run. s1's own tests are for the Vox chat to declare: a check, some boxes, and `layout`, whose line changes.

No test is written for the test tools. By hand: an undeclared test, a plan with none, and a check started by itself are each refused.

## Weaknesses
- Which tests a change can break is the chat's own judgement. Nothing runs everything now and then, so a fault outside what was declared waits until a plan names its test, or Ken meets it.
- A long Vox run holds up a short Community one.
- The hook reads a command's text: a test hidden inside a script would get past it.
- Vox and Community can't be tested without `dev/` around them. Both already need `lens/` and each other.
- Vox's tests of our door (`check:join`, `check:community`) are declared in a plan of their own, and run with Vox's command.

## What a fresh Claude found, and what was done
Asked what is built twice and what could be left out. Twelve findings; the plan above is after them.
- **Taken:** `check:arch` was blind to missing files; its table would have refused the move; the shared runner must be handed a folder, or a copy tests the live files; Vox's published copies would have broken; `quests` would have lost its path; what isn't a program can't be in `tests/checks/`; the halved test; the hole for untimed tests; what `together` is; the wake lock's home; linting.
- **Stays twice, said here:** two readers of JSON with comments, Vox's and the quest language's. Job 7, "One door for all data", is where Community's becomes one. Lens and Helthi also take the phone's wake lock by their own hand, and one letting go drops the others': not mended here.
- **Not taken:** leaving the quest language's tests in its own folder. Ken's rule is that all that tests is in `tests/`.

## Left out
- Tests run behind, while Ken plays: Vox's job 47. Built in the shared runner, Community gets it.
- One plan naming two projects' tests: Vox's keeper asked to wait until a plan needs it.
- Moving Lens's, Helthi's and the others' tests: each when its tests are next worked on.
- Judging which of Community's tests are worth keeping: none is dropped here.

## Questions for Ken

~~p1. Shall I build this, and run every moved test once, about 4 minutes?~~ answered 30 Dec 2026, 04:11: "Do it now. Make testing correct"
   Recommend: Yes, and run each moved test once
   Choices: Yes, but only the short tests | Change something first
   Why: Community's tests would be run by the same one command as Vox's. A plan names its tests, only those are run, and anything over 20 seconds waits for your yes.
     - The move itself touches every test's file. Running each once shows that none was broken by the move, and gives each a real time. The 20-second rule needs those times.
     - It is about 4 minutes, once. That's a guess. It costs no AI calls.
     - With only the short tests, a broken one shows itself the next time some job needs it, and that job stops to mend it.
     - It also ends "run every test" in the rebuild's plan: each go of the rebuild names its own tests, so a fault outside them could go unseen longer.
     - It would be built after job 1 is live and Vox's own testing job is checked.

## As built (lens-community-11, 30 Dec 2026)
In the live files and in job 1's copy, `dev/community-gaps`. The shared command is lens-vox-51's (Vox's job 48).

**What differs from the plan**
- **The reader of the rows is Vox's own,** asked for through `tools/vox.js`. The plan said the project's; live has none until job 1 is swapped in.
- **The hook is live only.** `community-gaps` has none, since no chat starts there. The swap must keep `.claude/`.
- **`names/namer.js` names three files whole now,** `.js` and all. The new check in `arch.js` asks that of every file.
- **`arch.js` sees only a file named whole.** The parts of `verbs` and `page` are asked for by a name put together as they run, so those it can't see. The runs below showed them.
- The old programs' own options (`know --seed`, one part of `qdl`) are still there; a test's row gives it none, so only a person at a terminal can use them.

**What was run,** each once, by the shared command
- Live, 24 tests: 22 passed, 255 s. The copy, its own 8: all passed, 180 s. So 7 minutes, not the 4 guessed.
- **`check:verbs` fails live,** on "in a crypt", as before the move. That stops it early, so I ran it once more by hand with a failure only noted: every other check holds (306). In the copy, run the same way, all 368 hold, that one too.
- **`check:wgl` fails, and not for the reason on record.** Vox now loads only the files its own page lists, and `wgl/tools/load.js` hands it two of ours. So the test stops there and its rest wasn't reached, in either folder. Not mended: it's the draft's, not the move's.
- By hand, each refused: a test the plan doesn't name, a plan with no tests, a test with no time, over 20 seconds with no yes, a program with no row. The hook, given commands as text, refuses a test started by itself and lets the rest through.

**Not looked at**
- The 24 tests in the copy (bar `verbs`) weren't run there after the move: the plan runs each once. The architecture check and the list read them there, and find every file.
- The hook wasn't seen to stop a real chat, only the program it calls.
- `ledger` and `catalog` have rows and weren't run. Nothing in them moved.
- Whether each test is worth keeping.

**After the check** (30 Dec 2026, 09:50; Ken: "just say "new" beside it"): `--list` with a plan shows a test that isn't written yet as "new", with the plan's words. Running it is still refused. In the shared `run.js`, so for Vox too. Tried by hand in both; not checked by another chat.
