# qdl: the quest language and its engine

Quests as facts and rules, proven before they're played (Ken, 27 Dec 2026). [The language](../Qdl.md) · [What makes a quest good](../Virtues.md) · [The calls, by contract](../Modules.md) · [The plan](../plan-qdl.md)

**This folder uses nothing outside itself** but `Module.add` (`../sim/utilModule.js`, which vox has too). Any game can take it whole.

- `read.js`: Text to quest: `Qdl.read(text)`. The quest's shape is in its header
- `rules.js`: `Qdl.fits(quest, facts)`, `Qdl.after(quest, facts, doing)`: what the checker and the engine both play by
- `check.js`: `Qdl.check(quest, words, brings)`: every way it could go. The shapes of `words`, what a game has, and `brings`, what the game says a quest's own abilities bring (things, creatures, conditions, gifts), are in its header
- `engine.js`: `QuestEngine`: `start`, `shows`, `pick`, `happened`, `save`, `load`; out by `ask` and `do` only
- `quests/`: The quests, a text file each; `list.json` names them for the page
- `tryouts/`: twelve quests written to find what the language lacks ([what they found](../QDL%20Shortcomings.md)), and the words they need (`words.json`). No game or test picks them up
- `pretend.js`: A pretend world, for the tests and the page. No game loads it
- `try.html`: A quest tried by hand: `http://127.0.0.1:8091/qdl/try.html?quest=bori`

A game loads `read.js`, `rules.js`, `check.js`, `engine.js`, in that order.

- `node qdl/tools/check.js <file.quest, or a name> | --all [--words words.json] [--reads "<command>"]`: checks a quest; what's wrong, where, and how a player gets there. `--reads` has the game itself read a quest's abilities; without it only their names are known. From community's folder: `node qdl/tools/check.js --all --reads "node ../vox/tools/abilities.js --check - --json"`
- Its tests: `check:qdl` (community's README, Tests), in `../tests/checks/qdl.js`. `../tests/qdl/broken.js` holds the quests broken on purpose.
- A new quest: `quests/<name>.quest`, and its name in `quests/list.json` (the tests say if it's missing).
