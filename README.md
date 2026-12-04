# community

A town simulation in the browser: families, households, jobs, venues, needs and morale, with quests and dialog being rebuilt. Its parts are moving into `../vox`. The design for its NPC minds is `NPC Minds.md`; the order of work is `Plan.md`; the 2026 code review is `REVIEW.md`. Things vox's Claudes find it needs from community are logged in `vox needs.md`.

Open `index.html` (served, e.g. `python3 -m http.server`). `?seed=N` rebuilds a town exactly; without it, each load is a new town, and its seed is printed to the console.

## Tools (Node; no browser)

* `node tools/sim.js [--days N] [--population N] [--seed N] [--quiet] [--check-save]`: the model alone. It builds a town, runs it for some days and prints each day's figures. `--check-save` saves the sim, loads the save, runs both a day longer, and checks that they match byte for byte.
* `node tools/page.js [--seed N] [--days N]`: the whole page, with linkedom's DOM. It runs `main()`, opens the person, household and journal views, runs the days through the page's own frame loop, and saves and loads the result. Any error or `console.error` fails it. It takes a few seconds. Use Ocular only for what needs real pixels.
* `node tools/verbs.js [--for author|actor] [--write] [--check] [--tools] [--help topic] [--test]`: the verbs (`verbs.js`), every way to read or change the world. With no option, it prints the typed file the models read (`verbs.d.ts`, the author's). `--write` writes it, and `--check` fails if it is stale. `--tools` prints the actor's verbs as tool definitions, and `--test` tries every verb and every refusal on seed 42's town.
* `jslint community` (from `/sdcard/dev`): ESLint, with the workspace config.

The model's modules are listed in `tools/model.js` (`MODEL`), in `index.html`'s order; `tools/sim.js` and `tools/verbs.js` load the model through it. `save.js` must be the last module loaded. After changing `verbs.js`, run `node tools/verbs.js --write`.
