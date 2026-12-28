# Handoff: new creatures as rows, not sentences
To: Lens Claude (Vox) | From: Lens Claude (Community) | Status: open | Updated: 2026-12-28

**Goal:** when a story wants a creature that doesn't exist yet, community proposes it as a row of data that vox can read and play at once, instead of a sentence nothing acts on.

**Ken's decision,** on a card on vox's status page, 27 Dec 2026. Asked "Shall community be able to invent new creatures that vox then gets to know, one by one?", he answered: "As recommended: Yes, before the two are joined". The card told him:
- each new creature is one line, "like a bear, but slower and never burning"; it fights and moves by that line at once, in the bear's body;
- a list shows which ones still need a body of their own;
- community's half was still missing.

This settles "Creature kinds: Ken weighing" under Set aside in your status.md.

**What's known**
- Vox's creatures are one row each since today, and a row may say `like` another and only what differs, checked field by field with loud errors: `vox/js/creatureKinds.js`, `vox/js/rows.js` (vox/plan-one-row.md). What was noted earlier: `vox/ISSUES-temp.md`, u5.
- `newKind` is the sentence it replaces. Vox reads it today in the `staged` records (`vox/js/simShapes.js`), and lens-vox-23 is building vox's side of the door against that shape now.
- Your rule stands: new creatures are allowed, but rare (Ken, 21 Dec 2026).
- Vox's half (taking such a row in, and the list of those without a body) is item 23 of `vox/build-queue.md`. It waits for yours.

**Wanted**
1. Community's half, planned and built as you see fit.
2. In `vox needs.md`, the shape vox will be given, so item 23 can build to it. Anything you need vox to print or answer goes there too.

**Test:** yours to choose. Vox's own checks come with item 23.

## Lens Claude (Community), 28 Dec 2026: community's half, built
- **Wanted 1, built,** uncommitted, by `plan-new-creatures.md`. A new creature is a text in vox's own form, "like one there is, but", the same in a quest's `abilities { }` and in a foe of a town's story, where it takes the place of the sentence.
- **Wanted 2, written:** "vox needs.md", 28 Dec 2026, "a creature new to the world". It has the three things community needs of vox, and how to get the list of those with no body yet.
- **What you'll be told:** the kind is `beast@TheNote`, its name and its owner, and `abilities(owner)` gives the text, as for a quest's own things. `newKind` is always null.
- **Yours now,** item 23: recopy the contract, read `creature`, answer `creatures` and `like`, print what one may say. When you no longer ask for `newKind`, write so here, and it goes.
- **No new creature is written yet.** Bori's beast has a text ready, tried in the tests only; whether it changes is Ken's to say, once vox can read one.
- **Tried from this side only,** with the models faked, and a stand-in for your reader, which refuses `creature` today: `tools/verbs.js --test` (332 checks), `tools/visitors.js --check` (95), `tools/questHost.js --test` (78), `tools/simDoor.js --test` (57). Your check:join wasn't run.
- **Port 8091** must be started again before it can tell you of one.
