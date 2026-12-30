# wgl: a draft of the world language

DRAFT (Ken, 28 Dec 2026), to learn what the language and vox lack. [The language](../Wgl.md) · [What it found](../reports/2026-12-28-wgl.md) · [The calls, by contract](../Modules.md)

**Joined to nothing.** The language uses nothing outside this folder but `Module.add` (`../sim/utilModule.js`). vox isn't changed: its files are only read.

- `read.js`: a place's text to plain data: `Wgl.read(text)`
- `check.js`: `Wgl.check(place, words, cast)`: what's wrong with it, by line, against what the game has
- `door.js`: the question `place { area }`, answered in the envelope of `../game/simDoor.js`, so vox's own caller speaks to it. When joined for good, it becomes a verb of the sim's and this file goes
- `vox/`: vox's half, here only while it's a draft. `words.js`, what vox can build, read from its tables; `make.js`, `WglMake.make(place)`: built by vox's own `Compose`, and an account of each line, looked for in the finished place
- `places/`: eight places, from quests of ours. A `lacks: "..."` line is something wanted that the language has no word for

- `node wgl/tools/try.js [name ...] [--check] [--quiet] [--seeds N] [--from N]`: sent through the door, made, and what came of each line
- Its tests: `check:wgl` (community's README, Tests)
