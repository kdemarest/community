# community

A town simulation: families, homes, jobs, needs, minds and what people know, and the talk, the quests and the game played on it. vox (`../vox`) plays its world through one door.

- **Play:** `node tools/serve.js start`, then `http://localhost:8091/talk.html`. Bori's quest is at `/bori/talk.html`, the black well at `/blackWell/talk.html`.
- **Watch the town:** `http://localhost:8091/`. It only watches; `?seed=N` shows another town.
- **What each part is, and what it may use:** `Modules.md`. Every file's own header says how it works and how it is called.
- **Being designed with Ken, in a chat of its own:** the ladder of permits, what a community lets PLAYER do. Start from `Permits.md`: his words, the Flogue original, what to talk through. Keep his decisions there.
- **The designs:** `Qdl.md` and `Wgl.md` (quests), `Virtues.md` (what makes one good), `NPC Minds.md`, `Generation.md`, `Staging.md`, `Join.md` (vox's door), `vox needs.md`. `Plan.md`, `Quests.md` and `REVIEW.md` tell how it came to be, and name files that have since moved.

## The folders

- `sim/`: the town and its rules. `sim/files.js` is the one list of its files, in order
- `data/`: tables: names, jobs, places, the canon, the world and the town as written
- `talk/`: one person talking with the player, played by an AI
- `game/`: a saved game: the menu, the player's acts, the quests, the journal, vox's door
- `qdl/`: the quest language and its engine, which stand alone (`qdl/README.md`)
- `wgl/`: a draft of the world language, joined to nothing (`wgl/README.md`)
- `page/`: the pages' scripts and styles, for `talk.html` and `index.html`
- `tools/`: what is run by hand, and what the rest shares (asking an AI, asking vox)
- `tests/`: the tests
- `names/`: the name lists `data/dataNames.js` was made from
- `world/`: the world as pages to read in Obsidian, written with it; edits to them are lost

## After a change

- `node tools/arch.js`: the architecture rules, in about two seconds
- `jslint community`, from `dev/`
- The tests of what you touched (below). `node tests/all.js` runs every one but the page's, a few at a time

## Tools

Each file's header has its options.

- `tools/serve.js start | stop | status | restart`: the server. `--fake`: with stand-in AIs, for tests
- `tools/sim.js`: runs a town for some days and prints them; `--follow <person>` prints one person's day
- `tools/mind.js <person>`: a whole mind
- `tools/know.js <person or job>`: what someone knows, and who told them
- `tools/happen.js`: a month of the town's happenings
- `tools/tomes.js`: the trades a tome would help here
- `tools/cards.js`: draws a town's quest cards and casts them
- `tools/talk.js <person> ["words"]`: talk from the terminal, in a game of its own (costs; `--fake` doesn't)
- `tools/talkPrompt.js`: writes `Talk Prompt.md`, every word the AI is sent
- `tools/gameCatalog.js [--check]`: writes `Game Catalog.md`, what the game can do, from vox's tables and ours, for whoever writes a quest
- `tools/contract.js [--json]`: what community promises vox
- `tools/newCreatures.js`: every creature new to the world written so far
- `tools/gameCatalog.js`: writes `Game Catalog.md`, what the game can do, for whoever writes a quest (its words: `gameCatalogWords.js`, `gameCatalog.page.md`)
- `tools/ledger.js`: what the AI calls have cost
- `tools/arch.js`: the architecture rules

**Writing the world** (each asks an AI, and costs; `--prompt` only prints what it would send):
- `tools/world.js`: the world, `data/canonWorld.js`
- `tools/kit.js <culture>`: a culture's names, and its words for jobs and places
- `tools/faction.js <faction>`: a faction's culture
- `tools/canon.js`: the town and its story, `data/canonData.js`
- `tools/prose.js`: each person's few lines of prose, kept in `.cache/`
- `tools/worldFile.js`: the world's pages, written again

**Shared by the rest:** `model.js` (loads the sim in Node), `asked.js` (ask, check, ask again), `claude.js` and `actor.js` (one call; one kept running), `writer.js` (what every writer is given), `vox.js` (all we ask of vox), `things.js` (whether a thing could exist here, and its kind), `fakeModels.js` (stand-in AIs), `questText.js`, `worldPages.js`.

## Tests

- **The sim:** `tests/verbs/run.js`, `know.js`, `happen.js`, `visitors.js`, `placed.js`, `tomes.js`, `cards.js`, `routines.js`, `save.js`, `world.js`
- **The game,** with stand-in AIs: `tests/game.js`, `buttons.js`, `questHost.js`, `simDoor.js`, `newCreatures.js`
- **The pages:** `tests/page/run.js` (the talk page, in Ocular, about two minutes), `tests/page/watch.js`
- **The world language's draft:** `wgl/tools/test.js`
- **The quest language:** `qdl/tools/test.js`, and `node qdl/tools/check.js --all --reads "node ../vox/tools/abilities.js --check - --json"`
