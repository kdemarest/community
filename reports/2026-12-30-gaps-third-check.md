# Third check: the quest language's gaps (30 Dec 2026)

By lens-community-13, who built none of it, on `dev/community-gaps` as it stood at 04:33. Nothing in the copy was changed. In the live folder, only this page and the job's steps in `progress.json`.

**The six faults of the second check are mended, and what was built holds. Three small faults are new to this check: mend g1 before Vox recopies our contract, g2 and g3 before the job is called done.** None is met by a quest we have.

## Tests
1. check:arch, 2 s. Reads the code against the architecture rules. Could catch: a file grown too long, a needless link, dead code.
2. check:qdl, 10 s. The quest language, its checker and engine on a pretend world. Could catch: a mistake in a quest let through.
3. check:quests, 3 s. Every quest of ours played each way it could go. Could catch: a quest that can't be ended.
4. check:verbs, 6 s. Every verb on one settlement. Could catch: the crypt failure still there; a verb wrong.
5. check:questDoes, 8 s. A reply's acts, all or none, on the town. Could catch: a reply half done.

All five passed, at 04:35. The command said 10 s; it took 28.7, since `verbs` took 25.8 and not 6.

## What doesn't hold
- **g1. The contract tells Vox the wrong word.** `fate` answers `away` (seen in a game). Its own row says `left`, in its summary and in what it returns (`sim/verbsAsk.js:177` and `:179`). `tools/contract.js` prints the summary, and Vox is asked to recopy it. "vox needs.md" says `away`, rightly. Two words to change.
- **g2. The checker passes a quest that can't be finished, once a thing is destroyed.** `{ destroy cup; step = two }`, then a line whose only useful reply is `{ give cup; step = three }`: no mistake. In the game that reply is grey for ever: "The cup is gone for good." The same for taking it, picking it up, going to it, or watching for it to be taken. Cause: `qdl/check.js:400` holds a thing destroyed as only lying somewhere. A quest with a fact for it (`world cup: whole -> gone`) should be caught already; I read that in the code and didn't try it.
- **g3. Killed, then raised by the quest at once: the record is out of order.** `on kill widow { widow rises }`: they live, but are written among those PLAYER killed after they were taken off, and their page says "rose from the dead" and then "PLAYER killed" them. `game/ends.js:53-54` tells the quest before it writes the death down.

## Told wrongly, or a rule not kept
- **h1. `do` is told wrongly in "vox needs.md" (line 320) and `Modules.md` (line 30):** `[{ act, args }]`. The engine hands over `{ quest, by, acts: [{ act, who, to, how }] }`, and also needs `can`, of which "vox needs.md" says nothing. Vox would build its side from that page.
- **h2. The states are written twice, and already differ.** The town's says `subdued`; the pretend world's (`qdl/pretend.json`) still says `crippled`, which the town never answers. The builder's k8 says there are two and that nothing checks them; it doesn't say they have parted. Rule 1.
- The builder's other admissions (its k1 to k8) are fair, as far as I read.

## What holds, and how it was seen
- **c1 to c6 of the second check.** By quests of my own: the long dead raised, housed and at work three days on; `lives with you` refused; `struckBy at lair` pressed and heard, with `drop at lair` beside it. In the code and the builder's tests: a thing gone, the reasons in a player's words, `before` never refused.
- **Two to four acts together,** which the builder hadn't tried but for a few: 114 replies of quests the checker passed, made at random: 87 done and 27 grey, each with a reason. None broke, and none was offered and then failed. After each done: the town's facts were what the checker foresaw, everyone in one home and one list, a day went by, it saved and loaded the same.
- **Four-step quests** with time passing, an act on arriving, and the game saved and taken up again between steps: 45 quests, 72 replies, 35 arrivals, 10 of them refused whole and said why. Nothing broke. The checker's own mistakes about the dead or away were let through for these, and a play stopped where one would have applied.
- **By hand:** a plot thing can be given to the one it is watched for, and to no one else; an attacker beaten, killed and raised attacks no more; a turn of talk undone keeps the quest's reply before it.
- **The ten test programs nobody else had read** are sound: I read them and what changed in the rest. No check of the live ones was loosened without a reason; one was dropped, for a save older than abilities. None would catch g1, g2 or g3.
- **The slow ones** (`questEdges`, `questWatches`, `questActs-1` and `-2`, `questPlays`, `questRoam`, `page-plays`) passed at 04:24 to 04:26 today, by the record of times. I didn't run them again.

## For the swap
- **s1. Keep live's `progress.html` too.** The copy's is older, without the button that goes to the next question. Job 1's brief doesn't name it.
- **s2. Nothing else of live's would be lost** but what the brief names (`.gitignore`, `progress.json`, `.claude/`, `plan-tests.md`, `reports/`). Every other line changed live since the last commit is in the copy, but one in `qdl/README.md` that is there in other words.
- **s3. No saved game is lost by it.** The three in the live folder are of version 2, and live's own code reads only version 4.

## Not looked at
- The talk page in a browser: its code was read, and nothing run by me.
- That each mending's test fails without it: still the builder's word.
- A real AI, Vox's game, the look on Ken's phone.
- The style check on the copy: `jslint` doesn't know the folder by that name, and gave five errors that come of that. Not run otherwise.
- Every line of the changed documents.

My probes are in `~/.cache/check13`: `combos.js`, `chain.js`, `edges.js`, `rise.js`.
