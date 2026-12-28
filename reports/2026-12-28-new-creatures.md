# Report: a new creature is a row vox can play (28 Dec 2026)

[Status](status.html) · [The plan](status.html?md=plan-new-creatures.md) · [How a quest writes one](status.html?md=Qdl.md) · [What vox should know](status.html?md=vox%20needs.md) · [The handoff with vox](status.html?md=HANDOFF-new-creatures.md)

## What was done

A story or a quest can now ask for a creature that doesn't exist, in a form vox will be able to play at once. There's nothing new to see until vox can read one.

- **It's said as "like one we have, but":** `creature beast like waterSnake { looks "a snake as thick as a mast"; hp 9; resists stab }`.
- **One way, for both:** a quest writes it beside its own things and gifts. A town's story writes it for whom you fight, where it used to write a sentence that nothing read.
- **Vox reads and checks it,** and a mistake is told in vox's words, before the quest begins or the story is kept.
- **Vox is told of it as it is of a quest's own thing,** by its name and whose it is, and asks for its text.
- **A list for vox:** every new creature we've written, so it can show which still need a body of their own.
- **New creatures stay rare.** The writer of the story judges how rare, as you said.

## What you'd notice

- Nothing yet. Every town and quest is as it was, Bori's beast too.
- When there is one, the talk page calls it by its plain name: "a salt crab".

## Tests

- The quest language, its checker and its engine: 131 of 131. Three new mistakes made on purpose, all caught.
- All 8 quests, checked with vox's real reader: no mistakes.
- The sim's verbs: 332 checks. The town's stories, with three new creatures made up for the test (one with a mind, one without, and a band): 95.
- Bori's quest with a beast of its own, played to the end, saved and taken up again: 78 checks, with the others there.
- The talk page, in a hidden browser, all four parts: pass.
- The door to vox, the menu, the save, visitors, tomes, the old quests, the world, the sim's own page: all pass.
- Copies of your three saved games open just as they did, go on, and are saved and opened again: the town's, Bori's and the black well's.
- The code the server was started with was also run on the new files, since a new game reads some of them: all pass.
- No real AI was called.

## Not working yet, or not known

- **Vox can't read a creature yet.** A quest with one doesn't begin, and says so. In the tests a stand-in reads it; each run asks vox first.
- **The writer of a town's stories is told there can be none** until vox can. After that it's shown how, with nothing to change here. How well a real AI writes one isn't known.
- **A snake's body doesn't grow yet in vox** when it's said to be bigger, only its head. Vox has noted it.
- **A peaceful creature like a hostile one** can't be said. Nothing needs it so far.

## Waiting on Ken

- Whether Bori's beast should be the first, once vox can read one.
- Not committed.
- The server on 8091 needs no restart for playing. It needs one before vox is told of a new creature.
