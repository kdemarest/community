# Fourth check: the third check's faults, mended (30 Dec 2026)

By lens-community-13, who built none of it, on `dev/community-gaps` as it stood at 04:57. Only g1, g2, g3, h1 and h2 of [the third check](status.html?md=reports/2026-12-30-gaps-third-check.md), and what was changed with them. Nothing in the copy was changed.

**All five are mended, and what was changed beside them holds. Nothing here stands in the way of going live.** Three tests that play these things in real games still haven't been run since: they wait for Ken's yes.

## Tests
1. check:qdl, 13 s. The quest language, its checker and engine on a pretend world. Could catch: g2 or h2 not mended.
2. check:questDoes, 16 s. A reply's acts on the town. Could catch: g1 or g3 not mended.
3. check:quests, 3 s. Every quest of ours played each way it could go. Could catch: a good quest refused by the new checks.
4. check:arch, 2 s. The architecture rules. Could catch: a file grown too long, dead code.

All four passed, 16.3 s by the clock.

## What holds, and how it was seen
- **g1.** The row for `fate` says `away`, and the printed contract no longer has "left". The program now stops as it starts if that row and the states name different answers.
- **g2.** With the town's words, 17 small quests of my own that need a thing after it is destroyed were all refused: given, taken, picked up, put down, gone to, or watched for, with a fact for it and without, `plot` or not. Three that do no such thing still pass; a fourth was refused rightly, for my own mistake in it.
- **g3.** Someone killed and raised at once is on no list of PLAYER's dead; killed again, they are, and the menu can raise them. A whole group the same. Someone robbed and sent away at once is written as robbed, by name.
- **Told only when it's written down** (`Reports.after`). An act that is refused leaves nothing to be told late. Read for each way in: the menu, talk, a command, Vox.
- **"Destroy" on the menu** really destroys, a `plot` thing in another's hands too; what it is done with stays whole.
- **h1.** `do` and `can` are told in "vox needs.md" and `Modules.md` as `qdl/engine.js` has them.
- **h2.** The states are written once, in `qdl/states.json`, and a game only names those it can answer. One that gives a state a field of its own is stopped. The language still loads with nothing outside its folder.
- **`qdl/try.html`,** in the hidden test browser: all ten quests open, and 177 presses of their buttons at random gave no error and no odd words. Smoked Eel with its eel gone reads rightly.

## Small, and none need hold it up
- **t1. Two of the new checks would pass without the mending,** by reading: "a thing destroyed, and then asked for", and "that would be PLAYER's again". Their ring is marked `plot`, and a `plot` thing left lying couldn't be had again before either. With a plain thing they would prove it. My own quests used one. The other new checks do need the mending.
- **t2. A trap for later.** If the menu's question "could this be done?" were ever asked in the middle of an act, a death only tried out would be told to the quest afterwards as real (`Reports.after` keeps it). Nothing asks it there today.
- **t3.** The checker lets a quest read a thing's words after it is destroyed.
- **Known, and still so:** "throw the cup" by its button tells the quest, and the cup stays in PLAYER's hands, though the checker counts it as gone from them.

## Not looked at
- `questEdges`, `questWatches` and `questPlays`: not run since the mending, by anyone.
- The talk page's own tests since the mending. They passed at 04:21 to 04:26, before it.
- A real AI, Vox's game, the look on Ken's phone. The style check: the builder's word.
- That each new check fails without its mending was judged by reading, not seen.

My probes are in `~/.cache/check13`: `lang.js`, `order.js`, `page.txt`.
