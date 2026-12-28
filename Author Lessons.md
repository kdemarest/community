# What the old author tests taught

[Virtues](status.html?md=Virtues.md) · [What QDL couldn't do](status.html?md=QDL%20Shortcomings.md) · [QDL](status.html?md=Qdl.md) · [WGL](status.html?md=Wgl.md)

Ken, 28 Dec 2026: "Regarding the older author tests and trials, they can go, but if they had important sections that will apply to using the qdl and wgl be sure to tell me." This says what's worth keeping before `tools/author.js`, `trial.js`, `seed.js`, `axis.js`, `tests/author` and `tests/trial` go. It also holds what `Quest Writing.md` settled that isn't in the [virtues](status.html?md=Virtues.md).

**In short**
- **Yes, some of it applies.** The most useful is how to ask an AI for a quest, and a set of four briefs to test one with.
- **An AI can write quests that work.** Making them good took the best model, and a town with real families in it.
- **Too much freedom went wrong.** One big trial gave a clever quest that Ken couldn't follow.

## What the tests were

- **The author tests (4 Dec):** three models were each given four short briefs and wrote each quest as program code. A machine checked it and played it through. Then Opus scored them.
  - In three full runs, 7, then 10, then 11 of 12 worked. Some of the early failures were faults in our game, mended between runs.
  - A quest took 16 to 82 seconds. Opus's cost 6 to 27 cents each, Haiku's about a cent or less.
  - Opus scored its own quests highest. That judge isn't neutral, though its reasons were good.
- **The trial (10 Dec):** Opus was given the whole town and a free hand with one quest, "Diana's visitor". It took 4 minutes and $1.09.
- **`seed.js` and `axis.js`:** they draw one person and one thing in the world to start a quest from. Only the two commands go. The drawing itself is `axes.js` and `questSeed.js`.

## Asking an AI for a quest

- **n1. Give it four things:** the language, one whole quest that works, the town, and exactly how its answer will be tested.
- **n2. Test the cheap things first:** can it be read, is it right, can it be finished. Only then is it worth a person's or an AI's opinion. QDL's checker now does all three at once, and better: it plays every way, where the old one stopped at the first that worked.
- **n3. Send back what was wrong, and ask again.** The old quest plans did this once, and gave up after that.
- **n4. Let it look things up.** The trial gave it one line for each person, and files to search for the rest. It made 16 searches and used real secrets and kin. That beats sending the whole town.
- **n5. Have it list what's missing.** The trial's most useful page was that list. It's now a rule: "Never pretend" (ru3).
- **n6. Use the best model for the story.** Haiku and Sonnet wrote quests that worked and hardly used the town. Opus built them on its families.
- **n7. Start from something true:** one person and one thing in the world, drawn by chance, so that quests don't all come out alike.

## What went wrong, again and again

Each of these is now in [Rules, Constraints and Virtues](status.html?md=Virtues.md), or something the checker catches.

- **n8.** A choice where both answers led to the same line. (ru8)
- **n9.** A refused try that could be repeated until it worked. (ru7)
- **n10.** Walking off in the middle of a talk, with no way back. (ru5; QDL's rules also make it hard to do)
- **n11.** Nothing telling the player where to go next. (ru4; the checker finds a blank Journal)
- **n12.** A line that no longer fits: "Take her my answer", after it was delivered. (QDL's rules make this rare)
- **n13.** A name written out that belonged to nobody. (the checker)
- **n14.** A quest that ignored the town. (vi8, Interweaving)
- **n15.** Time that didn't add up: a night's vigil five hours long, or a dawn you could miss and be stuck. QDL has no time yet, so this one will come back when it does.
- **n16.** About fifteen customs of the town in one quest. (co4: avoid culture-specific verbiage, unless the quest is about that facet)

## From the trial, for the language

- **n17. What each person knows, wants and hides.** The trial wrote a short brief for everyone in the quest, for the AI playing them. QDL has no place for it. That's l4 in the shortcomings.
- **n18. A nudge for a player who's stuck.** After two idle days, someone tells them a bit more. QDL has nothing like it, and none of the old quests needed it. Keep it in mind.
- **n19. Clues in a pattern.** The door stayed shut on the one night its keeper won't work. That was the best idea in the trial. It needs days and nights.
- **n20. What a quest wanted to ask the game.** The trial offered about 35 questions. These eight were used, so they're the ones to build first, after what the [shortcomings](status.html?md=QDL%20Shortcomings.md) list:
  - is it night
  - where does someone sleep tonight
  - have they left town
  - do they know a certain thing
  - are they asleep, drunk, bound or locked up
  - how is their health
  - who hurt them last
  - is a door barred, or a ward set
- **n21. What it wanted to do and couldn't:** bar a door, set a ward, tell someone a truth, wear someone down, keep a debt between two people, and use a room inside a house.

## For WGL

- **n22.** The old tests never made a place. What we have for places is the thirteen questions, and they're in the virtues.
- **n23.** Four of those answers go straight to vox: what it was for, who built it, what state it's in, and the light. vox's own recipe for an area already asks for them.
- **n24.** From the one full playtest: a place was real to the player because of what lay in it. The boss was planned and never put there, so the fight was skipped. WGL must make sure that everyone in the quest is somewhere.

## Four briefs, to test an AI with

They're short and plain, and each is hard in its own way. Use them for the first AI that writes QDL. Don't use them as examples in what it's told.

- **A brother's debt.** A man says his brother has owed him 40 salt for four years, and asks the player to get it back. The brother has only 10. Let the player settle it more than one way: talk the brother round, pay it themselves, or another way that fits the people. (Needs PLAYER to be able to pay.)
- **A lost toy.** A small child has lost a toy somewhere in town. The player finds where it lies, picks it up and brings it back. Choose the child, the toy and the place from the town. (Needs a thing with a place, and handing it over.)
- **A letter.** The captain of the guard wants a letter carried to her mother-in-law, and waits for an answer. The answer depends on what the player says about the captain. (Needs a choice that shows.)
- **A night's vigil.** The priest asks the player to keep watch at the temple, from dark until dawn. Leaving early fails it. (Needs the time of day, and where PLAYER is.)

## Testing a quest by playing it

From `Quest Writing.md`, and it still holds.

- **Use a new quest often.** Whoever tests one is soon spoiled by knowing it.
- **Play blind.** Go only by what people say and the Journal. Read the quest's text only after the end.
- **Play as a player would.** Take the bait, go where it points, and choose. Don't settle it all in talk.
- **Report** what was fun, what was confusing and what broke. Then compare it with what was written.
- **Keep examples apart from tests.** What an AI is told uses examples from Skyrim, never from a quest we're testing. Otherwise the test only shows it can repeat us.

## Where the rest of Quest Writing.md went

- **m1** (a plan first), **m3** (leads), **m4** (the choice), **m5** (the place), **m6** (what you find out), **m7** (things), **m8** (rewards), **m9** (add whoever it needs), **m10** (rewriting in play), **m12** (tight), **m13** (few customs), **m14** (be there) and **m15** (killing ends a fight): the virtues.
- **m2** (why care): the [catalog](status.html?md=Quest%20Catalog.md) has it as stories (M) and stakes (Q). The Skyrim examples are below.
- **m11** and "Testing a quest": just above.
- **From m8,** left out of the virtues: talking someone into giving up a reward is allowed rarely, and never as the plan.
- **Of m15:** it comes out when the game can report that someone was beaten and not killed.
- **o2** (no deadlines): the virtues. **o1** (written when the player first hears of it) belongs to `twist` and `revisit` now. **o3** and **o4** were about the old author and its plan. **o5** (test on something new): above.
- **"Built", and the logs in `plans/`:** how the old system ran. They go with it.

**Skyrim's own, for each thing at stake**
- a life: Missing in Action; Blood on the Ice
- a livelihood or a home: The Golden Claw
- family and love: a son brought home, a rival suitor
- honor and name: Amren's father's sword
- justice or revenge: Innocence Lost
- the town's safety: a giant at the gate
- the dead's rest: Laid to Rest
- a great object or power: Dawnbreaker; Wuuthrad; an amulet in pieces
- knowledge or a mystery: a forbidden book; lights at a cave no one believes in
- wealth or a deal: Promises to Keep, a horse and a fee
- belonging: a trial to join, a title, a house
- curiosity alone: the whispering door

## Where the rubric went

- **Its twelve aims** are now rules, constraints and virtues: variety, choice, consequence, people, stakes, fit, new, PLAYER's own, few customs, no chores, build on what you're given, invent freely.
- **One changed.** The rubric allowed one new custom in a quest, and `Quest Writing.md` later two. Ken dropped the number on 28 Dec: avoid culture-specific verbiage, unless the quest is about that facet (co4).
- **Its three gates** are the checker's work now: every act exists, the giver is alive, everyone and everything in it exists. The last needs WGL.
- **Its scores and weights** are gone.
