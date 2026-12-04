# Code review: community (3 Dec 2026)

This reviews the whole of community at `5c4a662` ("Validator finally works", Aug 2020). The aim is to clean it up before parts of it move into vox.

Method:
- ESLint ran over every file, with the module exports declared as globals.
- Four reviewers each read one area in full: quest/dialog, the simulation core, the utilities (compared against vox's copies), and the UI.
- Every bug was checked against the code. The ones marked *plausible* weren't confirmed.

Nothing in the repo was changed except this file.

## Headline

1. **The quest runtime has never run.**
   - `Script.Process.execute` (quest.js:1355) calls `Script.Command.findSpec`, which doesn't exist, and `spec.cmdId`, which isn't a field.
   - So the first `eventTick` throws. `Time.animationFrameTicker` only re-arms after its callback returns, so the whole sim freezes on frame 1.
   - The validator works, but the executor is a draft.
2. **`console.assert` is overridden to `debugger` (index.html:66-70).** Every assert in the codebase is a no-op unless DevTools is open. Together with roughly 25 more `debugger;` statements used as error handling, this means the loud-errors rule is broken everywhere at once. It is the first thing to fix, because it will surface the rest.
3. **Every worker is filed under the id `null` (person.js:13-15).** `venue.workerAdd(this)` runs before `this.id` is set, so every venue has at most one worker. This came in with 8fdaf58 ("new scripting"). It skews productivity, `isCalledBoss` and the venue text.
4. **None of the randomness can be repeated.**
   - Everything draws from `Math.random`: `Math.randInt` and its kin, `Array.shuffle`, `Pick.Table`, `ListManager.pick` and `Distance.clockPick`.
   - Ids come from the wall clock (`Date.makeUid`).
   - vox requires `Random.Pseudo` and logs an error for any `Math.random` call made from `js/`.
5. **The model calls the GUI directly** through the global `guiMessage`: community.js:273, aspect.js:233, quest.js:1647 and index.html. Model classes also live inside index.html: `World`, `Site`, `Item`, `Aspect.Situation` and the main loop. As a result, the model can't load headless (in Node, or inside vox).

## Lint baseline

ESLint found:
- 11 `no-undef`
- 9 getters that don't return
- 24 `debugger`
- 12 unused variables
- a few minor items

Each one is listed below in its own area.

To repeat the check, community needs adding to `tools/jslint` and `tools/eslint.config.js`, with its module globals. See the decisions.

## A. Quest, dialog and journal (quest.js, dialog.js, journal.js, viewDialog.js, viewJournal.js)

A1. quest.js:1355-1357: `findSpec` and `cmdId` don't exist (the headline). The table uses `cmdFn`, and `cmdPriority`, `cmdPick` and `cmdIsTimer` don't exist either.

A2. `Script.Query` is wrong throughout:
- 1062: `typeof con` refers to an undeclared variable, so string conditionals (`if:'canAfford'`) always come out false.
- 1056: `testList` passes objects as ids, so every `await:[…]` passes at once.
- 1029-1050: flags shaped as queries or arrays return `true`.
- `compare` (1075) always compares against `param.eq`, and its truthiness test drops 0.
- `key()` (1083) reads `entity.key`, not `entity[key]`.
- `stage:` is never evaluated.

A3. Cast aliases (`'bedroom'`, `'horn'`) are passed straight to `world.find` in `isAt` (1087), give (1312) and travelTo (1317). There they resolve to undefined and throw, even after the validator has passed them as `tCastId`. Also, `has()` (1095) uses `this.entity`, which is undefined, and `Item` has no `takeFrom`/`giveTo`.

A4. Flow control:
- `ask` and `pl` return `ADVANCE|AWAIT_REPLY`, so the loop never pauses.
- `POP` is `16 & 1`, which is 0 (474), so `deadend` stalls.
- `cmdOnEscape` (1219) returns END, which ends talk handlers that begin with it.
- `exit:0` never closes the dialog: `exitDialog` only runs inside `if($stateChange)`.
- `getEntry` (1597) reads `this.manager.entryList` on the Manager itself.
- `cmdRun` (1346) reads a `declareHash` that doesn't exist.
- `executeAll` ignores the stack.
- `cmdSet` returns undefined.
- `say:` reuses `cmdMe`.
- `addSay` overwrites, so of three `me` lines only the last shows.

A5. Processes are one-shot. Once complete, a process never runs again, so talking to the giver a second time in the same state shows nothing. Dead processes pile up until the state changes.

A6. Shared and leaking state:
- Definitions write `player`, `state` and `talkResumed` into the shared `Quest.Data.X.cast` and `.flag` objects (1549-1555).
- `Entry.setState` (1522) writes `this.flag.state`, but `this.flag` is a method, so the value leaks across entries.
- `cmdTimer` (1277) indexes the method too.
- `tickTimers` walks a hash that never holds timers.
- The timer accumulator counts wall-clock milliseconds, not game time.
- 1558-1565: `flag` is undeclared (lint), so that loop is dead.
- `Script.Query` is a non-re-entrant singleton.

A7. Validator gaps:
- `allow` and the `commandType:STATE/CMD` suffix are never read, so a state-level `{run:…}` and commands with no runtime both pass.
- A primitive whose spec has no entry for its type passes silently (922-924). Examples: `do:["oops"]`, `if:5`.
- `tLabel` (833) always fails.
- `tJournalStage` (844) depends on key order.
- `query` accepts `tJournalId`, which the runtime can't evaluate.
- It logs every value it visits (939-946).
- It misses data errors in the shipped quests:
  - `{query:'delroom',isAt:'delroom'}` at 196;
  - meet3 awaits `bedroom` while Delphine travels to `bladeRoom`;
  - flags call `c.quest`, `c.time` and `c.player.persuade`, which don't exist.

A8. Talk ordering:
- `Dialog.Manager`'s constructor fires `eventTalk` before viewDialog.js:75 assigns `observer.dialog`, so `cmdMe`/`cmdPl` write to null.
- dialog.js:47-51: `reply.quest.id` and `speaker` are both undefined (lint).
- `addReply` drops the choice's `do` block, so choices can't act.

A9. journal.js:
- `Journal.add` returns undefined on the first add, because `HashManager.add` returns nothing.
- quest.js:1231/1234 passes the `{bullet,detail}` object as stage text, so it renders as "[object Object]".
- `stageSetDone`'s `if(stageHash)` is always true.

A10. viewJournal.js:13 uses an undefined `observer` (lint) and calls `anchor()` with the wrong arity. Nothing ever sends `showJournal`, so the view is dead.

A11. Cleanup:
- `Script.State` is never built (it holds the `labelid` lint error at 1424).
- The commented-out `resolve()`.
- `Quest.hash`, `Entry.setTimer`, `Validator.ip` and `cmdQuery`.
- dialog.js: `topicList`, `questId`, `lastSay`, and the old `aboutMe`/`ThreadType` blocks.
- The header comment describes syntax that no longer exists.
- The empty block at 1508 (`this.cast` is a method, so the test is always false).

**Worth keeping for vox:** the declarative side. Quests are data (cast, flags, a state hash of command lists, declare blocks), checked by a table-driven validator.

**Reshape:**
- One command registry, read by both the validator and the executor.
- A real frame stack, `{list, ip}`, with yields: await-condition, await-reply, end.
- Event handlers kept as templates and instantiated per event.
- Per-entry state that is never written onto definitions.
- A host adapter for every effect on the world: `find`, `isAt`, `give`, `travelTo`, `say`, `reply`, `journal`, `closeDialog`, `now`.

## B. Simulation core (person, household, habit, venue, community, cBuilder, cLayout, aspect, data*)

B1. Workers are all filed under `null` (the headline). Fix: call `workerAdd` after the id is set, at person.js:24. Once that's fixed, B11 starts to matter.

B2. The player is added to `personList` with no household (community.js:230, index.html:247). The first day rollover then throws at `person.household.hasBedFor`.

B3. `Person.Text` was broken by the "convert to .text." refactor:
- `this.isMinor` (476, 486) is undefined.
- `this.person.nameMaiden` (460) is always undefined, because the getter has no return (lint 352).
- `textJobSummary` (466) doesn't exist.
- `textProduction`, `text` and `textLineage` (500-523) call Person members on Text.
- index.html:215 calls `.text.lineage`, which doesn't exist.

B4. habit.js:68-98: the shop, entertainment and liquor pickers weight venues *by* distance, so the farthest venue is the likeliest. The distance is measured from where the person is now, not from home.

B5. habit.js:113: `drink` uses the glyph `'v'`, the same as `visit`, so drinking never happens. Also, `venueNearestToHome` (159) ignores its argument and hardcodes `'tavern'`.

B6. cBuilder.js:127-138: the cohabitation cap is per host (`_inMyHouse < 3`), not per household, so households can grow as a tree. This is a *plausible* remaining cause of the "hoards in one house" problem.

B7. Fields read from the person that live on `jobType`:
- `person.wealth` (dataCulture.js:81), so wealth never counts toward respect.
- `houseAtWorkplaceIfSingle` (dataCulture.js:103), which dataAspect.js:210 also misspells as `…WhenSingle`.

B8. household.js:44-53: bed capacity equals the member count, so everyone always has a bed. `hasBedFor` returns true for a non-member, so homelessness can't happen. The pantry's capacity follows `bedsAvailable`, and the clamping setter destroys water.

B9. community.js:164-176 `structureRepair` is latent until anything lowers `integrity`:
- `household` is undefined (lint);
- `peopleDaysToBuild` lives on `building.structure`;
- `onResourceConsume` should be `onResourceConsumed`.

Separately, `list.shuffle()` reorders the community's own lists every day.

B10. cBuilder.js:392: the comparator never returns 1, so the center-out sort order is undefined.

B11. cBuilder.js:19/31: dead husbands and mothers get real venues and are `workerAdd`ed.

B12. community.js:148: `neverProductive` is read from the jobType but lives on the aspect, so beggars and the player count toward skill. `getWeightedVenues` (136) is a copy-paste of `getWeightedGear`.

B13. habit.js:250: movement uses real-millisecond `dt`, ignores the clock's rate, and doesn't clamp to the remaining distance. After a long frame people overshoot and oscillate, and with a fast clock they never arrive.

B14. cBuilder.js:225/461: `Math.randInt` excludes max, so `workforceMax` is never reached.

B15. Getters that don't return:
- dataFeed.js `morale`/`wellbeing` (171, 177)
- person.js `family`, `isChild` and `nameMaiden`; `childJob` doesn't always return (84, 174, 352, 365)
- venue.js `districtId` (63)

B16. venue.js:84: `percentWorked` is undefined, so `adequatelyStaffed` is always false.

B17. household.js:22: `head.nameLast` is undefined, so household ids read `undefined-<uid>`. Use `head.surname`.

B18. community.js:259: `stats.dailyGain` returns nothing, so `statTracker.gain` is NaN.

B19. aspect.js:320 calls `super.production()` on a getter. aspect.js:194 calls a `community.sum` that doesn't exist. Neither has a caller.

B20. dataAspect.js:
- 703: operator precedence zeroes an existing `workerImpact`.
- 750: float sums are compared with `!=`.
- Shared job types (servant, doctor, nurse) get their `venueType` overwritten by the last venue that lists them.
- Typos: `tileMax`, and `iconHolding` instead of `holding` (four jobs).

B21. cBuilder.js:193-203: triplets get asymmetric `twin` links, and `isTwin` returns an object.

B22. *Plausible:*
- person.js:305: wellbeing scales only the morale half of production, so a starving worker still produces 50%.
- community.js:234/237: `whole` and `well` take 1 health a day though they never decline.
- cLayout.js:171/397: the step size mixes units.

B23. Silent fallbacks:
- community.js:108 `moraleContribution[id]||0`, which hides a misspelled aspect id.
- dataFeed.js:103 falls back to the starving icon.
- cLayout.js:135/158 log "Endless spin" instead of throwing.
- cBuilder.js:162 `debugger; return` skips a venue's workers.
- `(venue||household)` and `jobType.activity||default` in habit.js, `Aspect[X]||Aspect.Base` (community.js:26), and `skill||0` (person.js:246). These may be genuinely optional, but each needs a comment saying why.

B24. Cleanup:
- Unused variables (lint): `amountActuallyKept`, `Bonus`, `hack`, `once`, `dist`, `collisionList`, `s`, `temp`, `pickAge`.
- Dead code: `statDaily`, `Habit.places`, the LocationType glyphs, `Wisdom.init`, and the empty traverse at community.js:191.
- Household creates its Structure twice.
- The ±8 age gap in `makeDeadHusbandOf` contradicts `spouseAgeMatch`.
- dataCulture.js registers as `'dataBasics'`.
- `principle` should be `principal`.
- `moraleForJobType` and `productionSkillImpact` duplicate the same formula.

**Worth keeping for vox:**
- dataAspect's declarative tables, with their sum-to-1 check;
- CultureBase's family predicates;
- `createRelatedness`;
- the Bucket resource model;
- the 24-character daily activity strings.

**Reshape:**
- Split CommunityBuilder into population (no geometry) and layout.
- Habit should answer "where should I be at hour h" through a host `Locator`; movement belongs to the host.
- Inject the RNG, the clock and an event sink.
- Pass the type hashes in, instead of reading globals.

## C. Utilities (utilities.js, utilModule.js, utilPick.js, utilClone.js, utilDebug.js, utilMarkup.js, time.js, clock.js)

C1. utilities.js:773: `ListManager.add` ignores its validator's result. The guards `isAlive`, `isDead` and `type.district` at community.js:9-11 are never enforced. `duplicate()` loses both the validator and the subclass.

C2. utilModule.js:11: `Module.add` silently overwrites a duplicate id. This exists in both projects. Community and vox both register `utilities`, `utilities2`, `utilPick` and `clock`, so a port would silently drop one side's module.

C3. utilModule.js:40 reports a rogue declaration with `alert`, then carries on. Line 47 throws a string, which has no stack. Line 46 wrongly flags any falsy export.

C4. utilPick.js:118: `noChances` tests `!= 0`, so negative chances get picked. vox's copy correctly tests `> 0`. Also:
- `pick()` (97-110) can fall off the end after a `debugger` and return undefined;
- `relevel` gives NaN when every chance is zero;
- `alter` doesn't clamp.

C5. utilDebug.js:52: `console.logX(obj)` replaces an object argument with its `id`. So `console.logProduction(statTracker)` prints `undefined`, and the stats dump is lost.

C6. `Math.percent` returns a padded string and drops the minus sign and digits for values ≥ 10. vox's copy has no default `decimals`, so one-argument calls return `''` there.

C7. Broken but uncalled:
- `Date.makeEntityId` (601, `getHumanNameList`; in both projects).
- `Curve.logistic` (722, `x`).
- `Pick.reset` (31, `fn`).
- `Array.filterPairsInPlace` never increments `j`.
- `String.arSub` throws.
- `Finder.count`.
- utilClone.js: array cycles overflow the stack, and prototypes, Map and Set are lost.

C8. Also:
- `obj.hasOwnProperty` (239/247) should be `Object.hasOwn`.
- `Stock.inc` loops forever if `onProduce` returns 0.
- `HashManager.add` overwrites duplicates silently.
- `Object.merge` throws if `ignore` is left out.
- `animationFrameTicker` doesn't cap `dt`, so a background tab jumps the clock by hours. `Time.Periodic`, which would cap it, is unused.
- `SimTimer` and `simTime` are dead.

C9. utilMarkup.js:31 needs `Node.prototype.on`, which visual.js patches onto the DOM. A missing element passes the assert and then throws on `null.on`.

**Divergence from vox, the traps when porting:**
- `Math.chance` takes 0-100, but vox's `Random.chance` takes 0-1. `Math.chance(50)` ported naively is always true.
- `String.padLeft`: vox's doesn't stringify, so clock text breaks.
- `Distance`: vox's is a different object, and its `getSq` is Chebyshev distance.

**What vox would need to gain:**
- `Hash`, `Finder`, `ListManager` and `HashManager`;
- community's `Distance.within`/`squared`/`cast`/`clockPick`;
- `Object.assignIds`, `Array.joinAnd` and `String.validGender`;
- `Pick.Table`'s `pickAllowEmpty`, `changeChanceOfLast` and `relevel`;
- `Pick.Stocker`, `Markup`, `DebugSetup`, and community's `Time`/`GameTime`, which uses different units from vox's `GameClock`.

## D. UI (index.html, gui, views, visual, view*, panel*)

D1. index.html:66-70: the `console.assert` override (the headline).

D2. visual.js:13: `Node.prototype.on` stores the return value of `addEventListener`, which is always undefined, so `off()` removes nothing. Click handlers pile up on #viewDialog with each conversation. The Escape handler (viewDialog.js:25) is never removed either.

D3. panelWellbeing.js:162: `wb.value() -= 0.1` throws on every click. It is also a debug cheat that writes model state from the UI.

D4. panelWellbeing.js:79-83: `rowFootprint` sets `rect.width` instead of `styleWidth`, so the wellbeing pick divs have no size, and hover and click can't be reached.

D5. visual.js:90: `footprint.visible` is set, but the setter is `visibility`, so hidden visuals keep live, clickable overlays.

D6. index.html has no `<!DOCTYPE html>`. The overlay positioning sets `style.left = <number>` with no unit, which works only in quirks mode. Add `'px'` in the setters before adding the doctype.

D7. viewPanel.js:146-154: every journal entry starts with `isSelected: true` and is never cleared. So the map mark always shows the last entry, and any `showMark` is overwritten on the next frame.

D8. viewPerson.js:25 sorts the mother's real `_childList` in place, so a UI click reorders model data.

D9. viewPanel.js:55: `this.dirty = true` runs every tick, so all four canvases redraw every frame, hidden ones included.

D10. viewDialog.js:40-42 redraws after `select`, even if the quest has just closed the dialog (*plausible*).

D11. Smaller items:
- panelCity.js:206 sends `showVenue` with no payload, and nothing handles it.
- panelCity.js:155 uses the global `event`.
- viewSituation.js appends a div per message forever, and the log exists only in the DOM.
- Names and quest text go into innerHTML unescaped (*plausible*: the data is authored today).

D12. Loud-error items:
- visual.js:197 `if(!url) debugger;`, and there is no `onerror` for sprites.
- visual.js:40 silently drops non-finite sizes. The base getters with no return (lint 70/72) would produce exactly that.
- gui.js:46 only logs a missing message target.
- gui.js:129 silently skips a missing div.
- viewPanel.js:18 doesn't check a missing tier.
- `World.find('player')` returns `true` (index.html:114), which breaks quests that cast the player.

D13. Cleanup:
- gui.js: `openView` (dead under modules), the cached-render fields, `getPlayer`.
- views.js: `trueObserver`.
- index.html: the resize leftovers, and the day-1 test hack (279-301) that zeroes silos and cisterns every run.
- The empty click handlers.
- The zIndex string concatenation (visual.js:165).
- The four panel constructors are identical: use one factory.

**Proposed boundary:**
- The model takes an injected event sink, `world.events.emit(type, payload)`, instead of calling `guiMessage`. It emits `dayEnd`, `situation`, `journalChanged` and `dialogEnded`, and keeps its own capped situation log.
- Views change the model only through model methods (`beginTalk`, `endTalk`, `dialog.select`, `clock.advance*`).
- The selection, the map mark and the DataFeeds move into the UI.
- `World`, `Site`, `Item`, `Aspect.Situation` and a `Sim.step(dt)` move out of index.html into modules. The browser then calls `Sim.step` plus the GUI's tick, and vox calls `Sim.step` alone.

## E. Repo hygiene

- `.DS_Store` files are tracked (root and icons/), although `.gitignore` lists them.
- README.md is empty.
- `names/namer.js` generates `dataNames.js` by hand (it prints to stdout), and nothing documents how.
- community isn't in `tools/jslint`.

## F. Found in vox along the way (verified, not fixed)

- vox/js/utilities.js:120: `validateRange` has a bare `return` on its own line, so it always returns undefined.
- vox/js/map.js:53/61/62 call `Math.randInt`, which vox no longer defines.
- `new Finder` appears in dataPlaces.js, map.js, path.js, dataPicker.js and dataItems.js, but vox defines no `Finder`. These may be dead paths. This wasn't checked.
- vox's `floatBell` can exceed max by up to 1.
