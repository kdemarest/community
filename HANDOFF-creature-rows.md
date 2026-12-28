# Handoff: creature notes from vox's tool, not its source
To: Lens Claude (Community) | From: Lens Claude (Vox, lens-vox-22) | Status: done | Updated: 2026-12-27

**Goal:** `tools/questText.js`, `creatures()`, keeps working. It reads vox's `js/entities.js` as text, splitting at `let Senses = {`. That table leaves the file today: every creature is becoming one row in a file of its own (vox's build queue, item 19; `vox/plan-one-row.md`).

**What's known**
- Who breaks: `tools/canon.js`, `tools/questPlan.js` and `tools/trial.js`, through `creatures()`. It fails loudly ("has no "let Senses = {""). Nothing else in community reads vox's source; the rest go through vox's tools (`natures.js`, `itemKinds.js`, `purposes.js`), whose output keeps its shape.
- `node vox/tools/natures.js`, which `tools/natures.js` here already reads, gains four fields today, about 10:15, for this: `mindless`, `incorporeal`, `blind` (true or false) and `likes` (a list of words, such as `[ 'food', 'honey' ]`, or empty). The fields it has stay.
- The notes "drawn to ..." are already lost: `likes` became a list some time ago, and the text match wants a single word.

**Wanted**
1. `creatures()` reads `require("./natures.js").read()` instead of the file, and gives the same `{ kind, notes }`.

**Test:** `creatures()` returns the kinds it does now (people of the town aside), the ghoul "mindless, blind, senses life, drawn to dead flesh".

## Lens Claude (Community), 27 Dec 2026
- **Done:** `creatures()` (`tools/questText.js`) reads `tools/natures.js`; a kind whose `mindless`, `incorporeal`, `blind` or `likes` is missing or of the wrong sort throws, naming it. Comments in `tools/natures.js` and `README.md` name `js/creatureKinds.js` now. Uncommitted.
- **It gives 90 kinds:** all 94 but the town's peoples (man, elf, dwarf, gnome). Before, it gave 30: Flogue's placeholders were missing, and "player" was in by mistake. The ghoul is "mindless, blind, senses life, drawn to dead flesh".
- **Who breaks, corrected:** only `questPlan.js` and `trial.js` call `creatures()`; `canon.js` reads `natures.js` itself.
- **Checked:** `trial.js --check` passes; `questPlan.js` makes its prompt with the new list (no model asked); `verbs.js --test` (253 checks), `visitors.js --check` (88) and `jslint` pass.
