# Report: a quest's own abilities, and a gift by its name (28 Dec 2026)

[Status](status.html) · [The plan](status.html?md=plan-abilities.md) · [How a quest writes them](status.html?md=Qdl.md) · [What vox should know](status.html?md=vox%20needs.md) · [Try the black well](qdl/try.html?quest=blackWell)

## What was done

- **A quest can bring abilities, things and conditions of its own,** written in its text in vox's language. Vox's own checker reads them before the quest begins.
- **A reply gives one by its name:** `{ give nightEyes; drink = drunk }`.
- **The black well uses it:** drink, and you see in the dark for good, and are weaker for good.
- **The black well can be played on the talk page,** at `/blackWell/talk.html`, a game of its own beside Bori's. Someone in the town who lives alone keeps the well.
- **Vox has a question to ask for a quest's text,** and a way to know a thing that is a quest's own.
- **The old way is gone:** `{ you darkSight + 4 }`, which no game could do.

This is the quest's half of what Ken asked. A person having abilities of their own to give, apart from a quest, isn't built.

## Try it

- **Now:** [the black well on the try page](qdl/try.html?quest=blackWell). Tap "I'll drink."
- **On the talk page,** once the server is started again: `/blackWell/talk.html` on 8091. Under the town's name it says whose door the black water is by. In this town that's Szemő Vajtai, a hunter. Open a talk with Szemő, and tap.
- The talk page has no body for you, so all you see there is "gives you night eyes, for good".

## Tests

- The language, its checker and its engine: 126 of 126. Eleven new mistakes made on purpose, all caught.
- All 8 quests, checked with vox's real reader: no mistakes.
- The sim's verbs: 324 checks pass.
- The quests in the town: 73 of 73. The well's parts were also filled in 24 other towns.
- The talk page, in a hidden browser, all four parts: pass. The part with the quests has 33 checks.
- The door to vox, the menu's acts, the game's save, the visitors, the tomes, the old quests, the sim's own page: all pass.
- Copies of your two saved games open just as they did, and Bori's goes on from where it was.
- The code the server was started with was also run on the new files, since a new game reads some of them: Bori's quest and the door still pass.
- No real AI was called.

## Not working yet, or not known

- **A thing of a quest's own can't be in the town yet.** Vox's checker doesn't say what a new thing is like, so such a quest doesn't begin, and says that's why. Vox's chat has agreed to add it. Tried with a stand-in: Bori's bow, made like a club, works through to the end.
- **In vox itself, nothing happens yet.** Vox has still to ask for the text, and a gift has no way to reach it until talk is joined.
- **How strong a gift is** isn't judged by anything.

## Waiting on Ken

- The server on 8091 needs a restart, for the well's page and vox's question. Until then everything there works as before.
- Not committed.
