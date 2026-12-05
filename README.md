# community

A town simulation in the browser: families, households, jobs, venues, needs and morale, with quests and dialog being rebuilt. Its parts are moving into `../vox`. The design for its NPC minds is `NPC Minds.md`; the order of work is `Plan.md`; the 2026 code review is `REVIEW.md`. Things vox's Claudes find it needs from community are logged in `vox needs.md`.

Open `index.html` (served, e.g. `python3 -m http.server`). `?seed=N` rebuilds a town exactly; without it, each load is a new town, and its seed is printed to the console.

## Tools (Node; no browser)

* `node tools/sim.js [--days N] [--population N] [--seed N] [--quiet] [--check-save] [--follow <person>] [--check-routines]`: the model alone. It builds a town, runs it for some days and prints each day's figures. `--check-save` saves the sim, loads the save, runs both a day longer, and checks that they match byte for byte. `--follow` prints a person's day (an id or a first name): what they do, where, and which package of their routine says so. `--check-routines` runs a week and checks that everyone reaches every package's place in time.
* `node tools/page.js [--seed N] [--days N]`: the whole page, with linkedom's DOM. It runs `main()`, opens the person, household and journal views, runs the days through the page's own frame loop, and saves and loads the result. Any error or `console.error` fails it. It takes a few seconds. Use Ocular only for what needs real pixels.
* `node tools/verbs.js [--for author|actor] [--write] [--check] [--tools] [--help topic] [--test]`: the verbs (`verbs.js`), every way to read or change the world. With no option, it prints the typed file the models read (`verbs.d.ts`, the author's). `--write` writes it, and `--check` fails if it is stale. `--tools` prints the actor's verbs as tool definitions, and `--test` tries every verb and every refusal on seed 42's town.
* `node tools/quests.js [<quest>...] [--seed N] [--lines] [--budget N] [--load <file>]`: checks the quests' types against `verbs.d.ts` (TypeScript, strict), then plays every quest through, offline, as a player would, and fails any it can't finish. It prints the way it found, stage by stage (`--lines` adds every line said). `--load` adds a quest file. Quests run in parallel, one process each; all of them take about 7 s.
* `node tools/mind.js <person> [--seed N] [--hours N] [--json]`: one person's whole mind (`mind.js`, the m-list), each part labeled with who writes it, after the town has run some hours (default 30). `--roll N [--write]` shows N of the town's grown-ups as rolled (`generate.js`); `--write` has the author model write their prose and shows them again with it.
* `node tools/canon.js [--model opus] [--brief "..."]`: writes the canon (`canonData.js`: world, region, culture, settlement) with the author model; `--print` shows it. The answer must fit `canon.js`'s shape, or nothing is written.
* `node tools/prose.js [--seed N] [--model sonnet] [--only id,...]`: writes each person's prose (a backstory paragraph, three sample lines) once, into `.cache/prose/` (not tracked); `tools/mind.js` shows it. `tools/claude.js` is how every tool here calls a model: `claude -p` on the subscription.
* `node tools/author.js [--models haiku,sonnet,opus] [--briefs id,...] [--judge] [--town]`: the author tests (Plan.md, phase 2). Each brief in `tests/author/briefs.js` goes to each model, through `claude -p` on the subscription; each quest that comes back is checked by machine (loads, types, validates, plays through), and `--judge` has Opus score those that pass. Runs and `report.md` go to `tests/author/runs/` (not tracked). `--town` prints the town sheet the models get, with no call.
* TypeScript (for the type checks) is one of the workspace's tools: `setup.sh` installs it into `~/.local/share/devenv-tools`. It stays on version 6: 7 is a native build with no Android binary.
* `jslint community` (from `/sdcard/dev`): ESLint, with the workspace config.

The model's modules are listed in `tools/model.js` (`MODEL`), in `index.html`'s order; the Node tools load the model through it. `save.js` must be the last module loaded. After changing `verbs.js` or the quest shape in `quest.js`, run `node tools/verbs.js --write`.

## Minds

Every person has a mind of 25 parts (`mind.js`; NPC Minds.md is the design). When a town is built, `generate.js` rolls each living person's from the tables in `mindTables.js`: traits, values, body, life events and the relationships they make, opinions, secrets, goals, quirks, speech, perception, limits, belongings. Each person rolls from their own generator, so rolling minds leaves the town's days as they were. Everyone shares the canon (`canonData.js`): Kettlewater, its faith, money, sayings and customs. Prose is written once per person by a model (`tools/prose.js`) and kept outside the repo.

## Routines

Each person's day is a routine (`routine.js`): a list of Skyrim-style packages, `{ from: 6, to: 12, do: 'work', at: 'work' }`, by job (farmers rise early, the tavern works evenings, guards stand a day or a night watch, children go to school). For each hour the first package that covers it and whose condition holds (`if: 'restDay'`, `unless: 'nightWatch'`) wins, so exceptions go on top. A quest's or a mind's `goTo` overrides the routine until `resume()`. The verb `doing(who)` says what someone is doing, where, and until when.

## Quests

A quest is a JS object shaped like Skyrim's (`quest.js` runs them; the quests are in `questData.js`): aliases (its cast), numbered stages that stick (a running quest jumps to the highest stage whose `when` holds, and never goes back), objectives for the journal, and topics (what people say, gated by stage and condition). Its functions act only through the verbs. Giving, taking, opening and talking need the two within reach (`inReach`); a quest lists the things it makes (`makes`). The shape is typed at the end of `verbs.d.ts`, which is what the author model reads.
