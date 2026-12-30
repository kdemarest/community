# Check of job 28: testing the way Vox does it

By lens-community-12, 30 Dec 2026, who built none of it.

## Tests
1. check:arch, 2 s. Reads the code against the architecture rules. Could catch: a file asked for that isn't there after the move.
2. check:ledger, 3 s. Adds up made-up AI calls. Could catch: its row, never run yet, naming it wrongly.
3. check:catalog, 3 s. Compares Game Catalog.md with the tables. Could catch: its row, never run yet, naming it wrongly.
4. check:qdl, 6 s. The quest language; for job 1's copy, where its second file moved and hasn't run since. Could catch: that file lost in the move.
5. check:verbs-was, 6 s. In a throwaway copy: git's last version of the verbs' test, its failures only noted.
6. check:verbs-now, 6 s. The moved one, the same way. Could catch, with 5: a check lost in the move, which its early stop hides.
7. check:wgl-was, 1 s. In that copy: git's last version of the world language's test.
8. check:wgl, 1 s. The moved one. Could catch, with 7: the move, and not Vox, having broken it.

## Verdict
**It holds: nothing was lost or loosened in the move of the live tests.** One wrong line in a note to mend (f1); the rest are weaknesses, most of them in the shared command, which is Vox's. This check changed nothing but this file.

## What holds, and how it was seen
- **h1. Each live program compared with git's last version.** Only their paths and comments differ, except `page`, which lost only the half that ran all its parts at once, as planned. Every test that `tests/all.js` and the page's `run.js` ran has a row.
- **h2. The two that stop early hide nothing.** In a throwaway copy, git's version and the moved one were run side by side. `verbs`, its failures only noted: 306 checks and the one same failure ("in a crypt"), both times. `wgl`: the same error on the same line, both times (Vox's loader refuses our two files). So neither failure is the move's.
- **h3. Only declared tests, and over 20 seconds only with words.** Refused: no plan, a test with no plan, a plan with no `## Tests`, a test with no time, one not declared, one that doesn't exist, `--yes` with no words, 90 s by the plan's own time, and 111 s by the clock where the plan said 5.
- **h4. The hook stops a real chat.** It refused this one: a test by itself (of a name that doesn't exist, so nothing could run), then a long command with a test inside it.
- **h5. A failure is told.** On a made-up project, a test that fails and one that is killed are both reported, and the command exits 1. Two runs at once: the second waited. Each test starts in the folder tested.
- **h6. `arch.js` names a file taken away.** A program with no row, a row with no program and a misspelt field each stop the list with an error; I saw it stop but cut off its message, so its wording is from the code only.
- **h7. Run by the shared command:** `arch` and `ledger` pass live. `arch` and `qdl` pass in job 1's copy, so `testDeeds.js` was not lost there.

## What doesn't, or is weak
- **f1. HANDOFF-reports.md:46, live and copy, gives a dead command:** Vox's `community.js --contract`. That check has no such option now, and copies nothing. It is `node tools/verbContract.js`, in vox, as Staging.md and "vox needs.md" were rightly changed to say.
- **f2. `check:catalog` fails live,** on creatures Vox renamed (goblin archer, kobold miner and others): known since 28 Dec, not the move's. "As built" says only that it wasn't run. So three live tests fail today, not two.
- **f3. The hook misses some plain spellings,** given to it as text: the path in quotes, an option between `node` and the path, `cd tests` first, and a loop with the name in a variable. And it refuses what runs nothing: a search for that text, and the writing of this report. It covers only chats that start in `community/`, and only the Bash tool. Shared, so Vox's.
- **f4. A test line written wrongly in a plan is skipped without a word:** one that begins `- ` or `1) `, when another line is right. dev's rule against silent skips forbids that. Shared, so Vox's.
- **f5. `--yes` takes the next word whatever it is:** `--yes check:good` ran the whole plan, with "check:good" as Ken's words. Small. Shared, so Vox's.
- **f6. The swap of job 1 must keep `.claude/`,** or the hook is lost. "As built" says so; job 1's brief in progress.json doesn't, and whoever does the swap reads that.
- **f7. For the commit:** `.claude/settings.json` belongs in it; `.claude/scheduled_tasks.lock` doesn't, and nothing ignores it.

## Not looked at
- Job 1's copy has no older version to compare with. 15 of its 25 programs are the same as live's, so h1 covers them. The rest carry job 1's own changes, and I can't tell those from the move's; its third check has to read them.
- The long tests weren't run again. That they passed at 04:19 to 04:26, all but `verbs` and `wgl`, is taken from the record of times.
- Vox's half: its rows, its boxes, and running them together.
- Whether any test is worth keeping.
