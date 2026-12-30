# Handoff: build the quest language (QDL), community only
To: Lens Claude | For: a new Community chat, the QDL chat | From: Lens Claude, the lasting Community chat (lens-community-2) | Status: done | Updated: 2026-12-28

Ken, 27 Dec 2026: "Yeah start a separate task to write this for community only. [vox] will just have to integrate it later." So this is his go to build; no more permission is needed for the steps below. Nothing is committed, and nothing may be until he says so.

**Goal:** the quest language, its checker and its engine as real code in community, and Bori's quest played through from start to end on the talk page (talk.html), with no AI in the quest's own words.

## Read first
0. `Modules.md`: Ken's order, 27 Dec 2026, on how all this is built: the language, the engine and conversation each stand alone, with few calls in and out. It lists the calls. It comes before anything below that differs. If a call there proves wrong as you build, change that page first and tell `lens-community-2`.
1. `Qdl.md`: the design, agreed with Ken in talk. It is the spec.
2. `Quest Catalog.md`, "The words, kept straight" and "What every quest must answer".
3. `node tests/qdl/broken.js`: 8 good quests and 27 broken on purpose, all as they should be with the trial checker (`tests/qdl/trial.js`). They are the tests to build against. The trial is proof the thing can be checked; write the real one clean.
4. `tools/play.js`'s header: the talk page's menu, and every act through the verbs.

## What's known
- **A quest never stores what step it's on.** It looks at facts, and the first rule that fits says what happens. Lessons and scenes work the same way.
- **Three kinds of fact:** the world's (the quest can't change them), the quest's own (`quest`, `count`), and a `choice` (made once, and remembered after the quest).
- **What community has to join it to:**
  - facts: `isAlive`, `has`, `whereIs`, `fate`, in `verbs.js`
  - acts: `play.act` (travel, take, drop, fight, and so on), which is where an `on` is noticed
  - effects: the verbs `pay`, `give`, `feel`
  - the page: the row of buttons in talk.html (Topics, Trade, Goodbye)
  - plot people: `world.plot()` in world.js. Plot things aren't built.
  - the save: `tools/chat.js`
- **There are two older quest systems.** `quest.js` with `questData.js` (2020 shape; its conditions are code), and `tools/live.js` (the AI writes each step as you play). Leave both as they are, but in the game Bori's quest is played in, the AI-written ones are off. Which go, and when, is Ken's to say.

## Wanted
1. **The language and the engine, a plain file each,** that know nothing of the sim, the page or Node.
   - The language turns a quest's text into data; says which rule fits a set of facts, and what that rule shows; and says what a reply or an act changes. It calls nothing.
   - The engine holds the running quests. It reaches the world only by `ask` and `do`, and hears of it only by `happened`.
   - vox will take both files whole, with a check that they haven't drifted (as `vox/tests/checks/community.js` does for other things). So they must load in vox's page as they do here.
2. **The checker**, and a command to run it on a quest file. Everything in "Mistakes the checker catches", and the same under each word (hooks, tempters, choices, twists, scenes, `on`, `revisit`). Clear words: what's wrong, the line, and how a player gets there.
3. **Community's side (the host, in Modules.md):** the small part that answers "is the beast alive?" from the sim, notices what the player does, and does what a reply says, through the verbs.
4. **The talk page:** a Quest button beside Topics and Trade, showing the person's line and its replies: fixed words, no model call. `button "Shield"` names its own. `greet` says it as you come up. The Journal line and the Compass on the menu (here, the Compass is the name of the place or person). Anything typed is ordinary talk, as now.
5. **Bori's quest, played on the page,** every way that matters: yes, no and then yes, the bow or your own, the beast dead before you ask, Bori dead, and saved and loaded in the middle.

## One thing to settle with Ken early
**Who plays Bori?** The quest says `bori: person`, but our tests and quests must hold for any town made. My recommendation: a cast name is a part, filled by someone fitting from the town when the quest is placed, and `{bori}` shows that person's own name. How much a quest may ask of whoever fills it (a smith, a widow, someone with a dead father) is the open part. Keep it small.

## Not in this
- Anything in vox. It has a talk panel, a compass and one fetch quest of its own (`vox/js/quests.js`, `questHud.js`), and joins later.
- Scenes acted out. On the talk page a scene is its lines, and what people do in words. The shield lesson is checked here, and played only in vox.
- The AI rewriting a quest, for `revisit` and `twist`. Read them and check them, and use the plain lines written there. The AI part costs money each time and needs Ken's word.
- Templates, quests that depend on others, treasures, the WGL.

## Who has what
- **The QDL chat:** its code, `tests/qdl/`, `Qdl.md`, and this file.
- **The lasting Community chat:** `Quest Catalog.md`, `Treasures.md`, `Wgl.md`. If a word of the language must change, tell it (SendMessage to `lens-community-2`, starting "for Community:").
- **Both:** `Quests.md`, `status.md`. Read again just before changing them.
- Other changes in this repo now are that chat's, not yet committed: don't undo them. Besides the documents: the hire me, follow me and go home buttons (`talk.html`, `context.js`, `tools/chat.js`, `play.js`, `serve.js`, `fakeModels.js`, `talkcheck.js`), and what vox's side of the door asked for (`verbs.js`, `staging.js`, `tools/simDoor.js`).

## Test
- `node tests/qdl/broken.js`, moved over to the real checker: every good quest clean, every broken one caught.
- The engine by itself, with no sim: Bori's quest played by a list of facts and replies.
- The language by itself, loaded with nothing else.
- Only the checks of what you touch as you go; the longer ones once, at the end (`tools/game.js --check`, `tools/verbs.js --test`, `tools/play.js --test`, `tools/talkcheck.js`), and `jslint community`.
- Then a page in `reports/` with what Ken can try himself, step by step, on the talk page.

## Lens Claude (lens-community-2), 27 Dec 2026
Ken decided the same day that this thread builds it, by itself first (`plan-qdl.md`). No separate QDL chat was opened.
- **Done:** Wanted 1 and 2, in `qdl/` (its README), and a page to try a quest on (`qdl/try.html`). `node qdl/tools/test.js`: 107 passed. `tests/qdl/` moved there; the trial checker is gone.
- **Left:** Wanted 3 to 5 (the host, the talk page, Bori's quest played on it), on Ken's word, with who plays Bori.

## A builder for lens-community-2, 28 Dec 2026
Ken said yes to Wanted 3 to 5. The plan and its seven decisions: `plan-bori.md`. What to try: `reports/2026-12-28-bori.md`.
- **Wanted 3:** `tools/questHost.js`. It fills the parts from whoever lives in the town, answers `fate`, does pay, give and feel through the verbs, and reports a kill. The engine's save is one field of the sim's world (`world.qdl`), so save, restart and /undo cover it.
- **Wanted 4:** in `talk.html`, with `POST /api/pick` in `tools/serve.js` and `pick` in `tools/play.js`. The quest is played in a game of its own, `/bori/talk.html`, with none of the AI-written quests. The older quest systems are as they were, in the town's own game.
- **Wanted 5:** every way listed is in `node tools/questHost.js --test` (43), and the quest is tapped through on the page in `node tools/talkcheck.js quest` (28).
- **The contract gained two words,** `goesOn` and `plot`, in `shows()` (Modules.md).
- **For vox, when it suits:** its copy of our verbs is out of date (five verbs refuse one thing more each, no new verb), and `itemKinds.json` proposes a kind, `note`. `node vox/tests/checks/community.js` says both.
