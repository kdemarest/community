# Report: hire me, follow me, go home (27 Dec 2026)

[Status](status.html) · [Modules](status.html?md=Modules.md)

## What was done

- **Hire me** shows beside the talk with anyone who is for hire, with the price. It's grey if you haven't the salt. Tap it: the salt is paid, and they follow you.
- **Follow me** shows only when the person has turned it on, in talk. They can take it back. Nothing happens until you tap.
- **Go home** works the same way. Tapped, they answer you first, and then they leave.
- **A bug this fixes:** nobody could ever be hired by talking. They could only follow you, for free.
- **What a person will know** when you talk with them in vox (what's around, the last ten minutes, what lasts): the shape is agreed in "vox needs.md". It isn't built.

## Try it (after the server is started again)

1. Open the talk page and pick someone for hire. "Hire me (1 salt)" is under Topics and Trade.
2. With someone else, ask them to come with you. If they're willing, "Follow me" appears.
3. Travel somewhere with them, and ask if they're needed at home.

## Tests

- The buttons' own test: 17 of 17. The talk page, tapped through in a hidden browser: 33 of 33. The other parts it touches: all pass.
- **Not tried with a real AI person.** Whether they turn a button on at a good moment is unknown until you talk with one.

## Found on the way

- The check that reads the old AI-written quests' code for mistakes has two faults of its own since 18 Dec: it doesn't know the word for a creature kind, and it trips on one name. It doesn't touch play, and those quests are going, so I left it.

## Waiting on Ken

- Not committed.
