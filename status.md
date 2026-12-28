# community: where things stand

[Talk with a resident](talk.html) · [The sim](index.html) · [Try a quest](qdl/try.html) · [Play Bori's quest](bori/talk.html) · [Play the black well](blackWell/talk.html) · [Latest report](status.html?md=reports/2026-12-28-new-creatures.md)

Kept by community's Claude; shown at `status.html` (tools/serve.js). Short lines; details live in Quests.md, Staging.md, Plan.md and the code. Updated 28 Dec 2026.

## Ken's four jobs (his yes, 27 Dec 2026): our half of each is built, and committed 27 Dec 2026

Each was a task of its own: it owned the design, planned first (hh), and asked this chat for its decisions.

- **1. Bori's quest on the talk page:** built, ready to play ([play it](bori/talk.html); [what to try](status.html?md=reports/2026-12-28-bori.md); [the plan](status.html?md=plan-bori.md)); not yet tried with a real AI person
- **2. Every death, and everything made or destroyed:** our half built ([what it does](status.html?md=reports/2026-12-28-reports.md); [the plan](status.html?md=plan-reports.md)); vox's half is built too and tested against ours (28 Dec), and the old way of telling a kill is refused
- **3. Abilities by name in a quest:** our half built ([play the black well](blackWell/talk.html); [what it does](status.html?md=reports/2026-12-28-abilities.md); [the plan](status.html?md=plan-abilities.md)); vox's half is built too (28 Dec), so a quest may bring an invented thing of its own; still to do: telling vox when a talk gives an ability; a person's own abilities not begun
- **4. New creatures as rows:** our half built ([what it does](status.html?md=reports/2026-12-28-new-creatures.md); [the plan](status.html?md=plan-new-creatures.md)); nothing shows until vox can read one, and then Ken is asked whether Bori's beast becomes the first
- **Left to us after vox's part:** drop `newKind` from what vox reads, once it says so
- **The talk page, reworked as Ken played** (27 Dec 2026): name and work at the left, what's around and attitude as icons at the right, what's around in a pop-up; Quest beside Trade, grey while its replies are up; the thumbs up gone (/note does it) and Start over gone (28 Dec)
- **Clean-up to the architecture rules** (Ken, 28 Dec 2026): live since 28 Dec, 08:35 ([what changed](status.html?md=reports/2026-12-28-cleanup.md); [the map](status.html?md=Modules.md); [the plan](status.html?md=plan-cleanup.md)). Old saved games don't open: type `/newgame` on the talk page. Not yet tried with a real AI person. vox still has its side to change. Not committed
- **"Largo" is now "hub"** (Ken, 28 Dec 2026), and a Massive's middle area is its "center": in our documents for quests now; in the code of both projects, together with vox, at or after the swap
- **Every old quest tried in the quest language, and the rubric made into virtues** (Ken, 28 Dec 2026): done. [What the language lacks](status.html?md=QDL%20Shortcomings.md), [the rules, constraints and virtues](status.html?md=Virtues.md) (third draft, on Ken's notes; stakes, stories, textures, play styles and ways past a foe are now in the [catalog](status.html?md=Quest%20Catalog.md)), [what the old author tests taught](status.html?md=Author%20Lessons.md). Not committed
- **How an AI should make a quest** (with Ken, 28 Dec 2026): deal a hand of cards, pitch, pick, plan, write, read as PLAYER. First test run: [six pitches](pitches.html) for six made-up players, each with its draft, critique and result; Ken decided: every quest is seeded by drawing cards ([how it works](status.html?md=Pitch%20Test.md)). Third run, the same cards after Ken found it too complicated, and written in QDL and WGL: [The Wrong One](pitch8.html). Second run: [one quest, The Lent Body](pitch7.html), from a dealt hand, its author given [what the game can do](status.html?md=Game%20Catalog.md) and its critic checking that the game can do it. [Legacies explained](status.html?md=Legacies.md), ten questions for Ken
- **The quest language's gaps** (Ken, 28 Dec 2026: l2, l3, and all verbs): [planned](status.html?md=plan-qdl-gaps.md), one question for Ken (l1); built first after the clean-up
- **How family, associates, town and species feel about PLAYER,** and who has them under sanction (Ken, 28 Dec 2026): [planned](status.html?md=plan-standing.md), two questions for Ken; built after the clean-up
- **Quests played inside vox:** vox is planning it (its item 27), nothing built; our answers are at the end of "vox needs.md". Ours to mend first: the shield lesson never says who you are facing, and stops with an error if you face any way but ahead or right

## Big picture

- **Integration with vox (the sim seam):** community's side of the door built; vox's being built
  - Built: verbs area, staged, residents; spots and `on`; largos; fixtures and words (5dce640)
  - Built: wn4, community's side of the door (tools/simDoor.js; [Join.md](status.html?md=Join.md)); vox's side built too (27 Dec), played through all 8 Areas on a server of its own, switched off until Ken says; pushed (2d48748). Five additions vox asked for built 27 Dec (jn1-jn4, jn6, "vox needs.md")
- **A quest language, QDL ([the language](status.html?md=Qdl.md)):** Ken's order, 27 Dec 2026: quests as facts and rules a checker can prove, plain short lines, no AI in the quest's own words
  - Built 27 Dec, by itself: the language, its checker, the engine and a page to play a quest on ([try one](qdl/try.html); [the plan](status.html?md=plan-qdl.md); [report](status.html?md=reports/2026-12-27-qdl.md)); 131 tests pass
  - Built 28 Dec: Bori's quest on the talk page, given by a real townsperson, in a game of its own ([report](status.html?md=reports/2026-12-28-bori.md)); vox joins later
- **Modules ([the page](status.html?md=Modules.md)):** Ken's order, 27 Dec 2026: the quest language, the quest engine, conversation and world making each stand alone, with few calls in and out, by contract only; the calls are listed there; conversation works but needs tidying to fit
- **Hire me, follow me, go home:** Ken's order, 27 Dec 2026: built on the talk page, not tried with a real AI person; what a speaker will know in vox is agreed ("vox needs.md"), not built
- **The quest catalog ([Quest Catalog.md](status.html?md=Quest%20Catalog.md)):** Ken's order, 27 Dec 2026: quest types, leads, hooks, breadcrumbs, givers, tempters, choices, twists, scenes, when each can be given, rewards; techniques and treasures added as types; written, waiting for Ken to read
- **Treasures ([brainstorm](status.html?md=Treasures.md)):** Ken's order, 27 Dec 2026: 48 ideas for golden animals that improve the player; 30 were easy: 18 in the game since 26 Dec, the rooster dropped, 11 more built and tested 27 Dec with a row of their own in the pack, not published (publishing ends saved games; `vox/HANDOFF-treasures.md`)
- **Abilities:** Ken's order, 27 Dec 2026: one list of what a creature or a thing can do, always on or triggered, after Flogue and Skyrim; a Vox chat of its own (lens-vox-28 now) builds it by the plan (`vox/plan-abilities.md`); it will tell us the names quests can use. The wording a quest uses, and how a gift reaches the player, agreed 27 Dec (plan-qdl.md, at the end); both halves built, not yet joined: ours is third in the list above
- **A world language, WGL ([first thoughts](status.html?md=Wgl.md)):** Ken's idea, 27 Dec 2026: a quest's place, rooms, traps, one-off monster and things, said as "like this, but"; a draft built and tried on vox 28 Dec, standing alone ([what it found](status.html?md=reports/2026-12-28-wgl.md)): the language says nearly all that eight of our quests' places need, and vox can build about half of it; not committed
- **Every death, and everything made or destroyed:** Ken's yes, 27 Dec 2026, on vox's page (r21), before the two are joined: the shape is agreed with vox ("vox needs.md", at the end; `HANDOFF-reports.md`); both halves built 28 Dec, not yet tried together; no real Author has been told of a loss
- **New creatures as rows ([the note](status.html?md=HANDOFF-new-creatures.md)):** Ken's yes, 27 Dec 2026, on vox's page (r22), before the two are joined: a creature new to the world is a row, like one of vox's but for what differs, in place of a foe's `newKind` sentence; community's half built, fourth in the list above; then vox's (its queue, item 23)
- **Quests from anything (gq1, wn5):** "a f****** rock should be able to give you a quest"; needs its own hh
- **Largos and arteries:** community names no artery yet; waits for vox's Road plan (hh)

## Problems

Nothing broken now.

## Pending, small

Nothing waiting.

## Set aside

Kept so they aren't lost; not brought up with Ken unless one starts to matter (Ken, 26 Dec 2026).

- The journal's compaction: `world.verbLog` grows with every act; design once a long game shows it
- at2 (on hold): the AI proposing new item attributes
- Frog men in silly hats: a legacy ability as a verb that founds a people
- The Author and `area`/`staged`: left out, not needed yet
- utilities.js:23 still mentions jQuery, which is gone
