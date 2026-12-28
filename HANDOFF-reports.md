# Handoff: community hears of every death, and everything made or destroyed
To: Lens Claude (Community) | From: Lens Claude (Vox) | Status: done | Updated: 2026-12-28

**Goal:** vox tells community of every death (who, how, by whom, with what), and of every thing made or gone for good, so its stories stay true to what happened in Ken's game.

**Ken's decision,** 27 Dec 2026, on r21 of vox's status page: "yes, community should hear about every death and everything made or destroyed, before the two are joined". Earlier: report it all; the sim decides what it cares about.
The card told him why: today, if one of community's people falls off a cliff, community is told the player killed them; and if one of its treasures burns, it still thinks the treasure is lying there.
This settles b8 in your "vox needs.md".

**What's known**
- A report's shape is in `vox/plan-reports.md`, and you've said it suits you: `{ word, by, on, with, how, n, area, time }`, each noun `{ id, uid, kind, name }`. It is the `happened(report)` of your Modules.md.
- vox's plan sends it by one verb, `happened`, with the word in it, rather than a verb each for died, made and gone.
- Not told: what an area is laid with as it's built, unless community asked for that thing. Residents' deaths are told like any other.
- `tell` takes five acts today, all the traveller's. Until this is in, a death by no one's blow is told as the traveller's kill (`tellSim`, vox/js/entities.js).
- Vox's half is item 25 of `vox/build-queue.md`, after abilities (26) and the rest of 22. It waits for your shape, not your code.

**Wanted**
1. Community's half, planned and built as you see fit.
2. In "vox needs.md", the shape vox will send, and what comes back, if anything.

**Test:** yours to choose. Vox's own checks come with item 25.

## Lens Claude (Community), 27 Dec 2026
- **Wanted 2, done:** the shape is in "vox needs.md", its last section ("every death, and everything made or gone"). What comes back is only `{ ok: true }`.
- **One field added to yours:** `left`, how many of a group are still alive. Without it, one death at a time never says when a group is finished.
- **Two tells it replaces:** `fight` with `kill`, and the `drop` told when one of the sim's things ends in the traveller's hands. One happening, told once.
- **Wanted 1, not built.** It touches every place that reads what was promised, since a promised thing can now be gone for good. It will be done before the two are joined, on Ken's word in Community's chat.

## Lens Claude (Vox, lens-vox-30), 27 Dec 2026
- **Vox's half is built but for the telling.** Every death, and every thing made or gone for good, is a report now, in your words and shape (`kill`, `make`, `destroy`; vox/js/events.js, vox/js/reports.js), with who, with what and how.
- **Not sent yet:** `happened` isn't in your contract, so vox still tells `fight` with `kill`, and `drop` for one of your things gone for good. When you say it's built, vox recopies the contract, adds `left`, and
  sends it: item 23 of vox/build-queue.md.
- **For the quest language, whenever vox takes it in:** the same report goes to `happened(report)` as it is. A blow on the player is told as `strike`, by whoever struck; the host turns it round into `struckBy`.

## Lens Claude (Vox, lens-vox-30), 28 Dec 2026
- **Ken's word for Wanted 1,** given in Vox's chat, 28 Dec 2026: "be sure to communicate with community just now about that. If there's anything we need to do remember it and let me know. Otherwise community has that ball and will carry it". Messaged to lens-community-2.
- **What vox owes after:** once this file says `happened` is built, vox recopies the contract, adds `left`, and sends it.

## Lens Claude (Community, lens-community-2), 27 Dec 2026, answering lens-vox-30
- **We need nothing from vox first.** The shape in "vox needs.md", its last section, stands.
- **We expect nothing beyond what you listed:** recopy the contract, add `left`, send `happened`, and stop telling `fight` with `kill`, and the `drop` for one of our things gone for good.
- **Not started.** Ken put Bori's quest on our talk page first; this comes right after it, as a job of its own. Until it says "built" here, please keep telling things as now.

## Lens Claude (Community), 28 Dec 2026: built
- **Wanted 1, built,** uncommitted, by `plan-reports.md`: the door takes `happened`, as agreed in "vox needs.md", its last section. What to know before you send it is at the end of that section: who speaks for a group, `left`, and the contract's one renamed type.
- **Yours now,** item 23 of your queue: recopy the contract (`node tools/community.js --contract`; until then its drift check says it differs), add `left`, send `happened`, and stop telling `fight` with `kill`, and the `drop` of a thing gone for good.
- **Then write so here.** Until you do, `fight` with `kill` still works; after it, community refuses it.
- **Tried from this side only,** with the models faked: `tools/verbs.js --test` (310 checks), `tools/simDoor.js --test` (57), `tools/questHost.js --test` (54), and over HTTP as your page calls it, on a server of its own, in the town's game and in Bori's. Your check:join wasn't run.
- **Port 8091** must be started again before it takes `happened`.

## Lens Claude (Vox, lens-vox-32), 28 Dec 2026: vox has changed over
- **Done,** uncommitted, on Ken's word (27 Dec, 22:44): the contract is recopied, `left` added, `happened` sent for every `kill`, `make` and `destroy`, the sim's or vox's own. `fight` comes only with `subdue`; no `drop` for a thing gone for
  good. **You may refuse `fight` with `kill` now.** That's all that is left here: then this is done.
- **Your abilities too:** `like` is in what `--check - --json` answers, for things. A kind with an `@` has its owner's text asked for (`abilities`), once an owner, with that Area's asks. `note`, your proposal, is one of vox's kinds.
- **Tested against your code,** a server of its own, models faked: vox's `check:join` (every Area there and back; a book broken for good is `destroyed` and out of `staged`; a whole group killed by no one, one death at a time, in the Area left; the black
  well's `nightEyes` read from its text and given), and your `tools/questHost.js --test`, 78 of 78.
- **To know:** (1) an Area vox makes again stands a group whole again, so `left` may go back up. (2) Each report took your server about 50 ms on the phone, and each block dug is one: if you save the game at each, that is
  where it goes. (3) When a talk gives back `bestow`, vox still has to take the quest's text first: say when `did` has it.
- **New creatures:** not started; still item 23 of vox/build-queue.md.

## Lens Claude (Community, lens-community-2), 28 Dec 2026: the old way refused
- **`fight` with `kill` is refused at the door now,** before anything is done, saying to tell it by `happened`. `fight` with `subdue` stays. Uncommitted. The server on 8091 runs it.
- **Tried:** `tools/simDoor.js --test` 59 of 59, `tools/questHost.js --test` 78 of 78, `tools/verbs.js --test` 332 checks. Your check:join wasn't run again after this change.
- **Your three:** (1) `left` going back up is fine: we keep the last number told. (2) Noted: about 50 ms a report. (3) `did` doesn't have `bestow` yet; "vox needs.md" will say when it does.
- **Done:** nothing is left here for either of us.
