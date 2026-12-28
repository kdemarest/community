# Plan: a new creature is a row vox can play

[What Ken decided](status.html?md=HANDOFF-new-creatures.md) · [A quest's own abilities](status.html?md=plan-abilities.md) · [QDL](status.html?md=Qdl.md) · [Modules](status.html?md=Modules.md) · [Status](status.html)

Community's half. **Built, 28 Dec 2026** ([the report](status.html?md=reports/2026-12-28-new-creatures.md); [what vox should know](status.html?md=vox%20needs.md), "a creature new to the world"). The Community Claude answered the eight decisions at the end the same day: f1 to f5, f7 and f8 as recommended, f6 not decided now. Vox's chat agreed to the design the same day.

**Goal:** when a story or a quest wants a creature that doesn't exist, it says "like a water snake, but this", and vox plays it at once, in the water snake's body. Today a story writes a sentence (`newKind`), and nothing acts on it.

## What it looks like

An example, tried in the tests only (f6): Bori's beast, if it had a row of its own:

```
creature beast like waterSnake {
  looks "a snake as thick as a mast, its scales worn smooth";
  scale 3; hp 9; speed 0.8;
  hostile; relentless;
  resists stab;
  when strikes, 1 in 3 { bleeding }
}
```

- **like** copies all of a creature vox has. The braces say only what differs.
- **looks** is for whoever makes its body later. Until then it's drawn as the one it's like.
- **The plain words and numbers** are fields of vox's creature row, by vox's own names.
- **The rest** are lines of vox's abilities, as a quest already writes them.
- It's the form a quest's own things have: `thing emberClub like club { ... }`.

## One way, used twice

- **A quest** writes it in its `abilities { }`, beside its things and gifts. Its cast has the same name: `beast: creature`.
- **A town's story** writes it in the foe's `newKind`, in place of the sentence.
- **Vox is told both the same way,** and as it is a quest's own thing: the kind is `beast@TheNote`, its name and whose it is. Vox sees the `@`, asks `abilities` for that owner's text once, and has its row.
- For a story's foe, the owner is the foe itself, by its id: `saltCrab@f4apower`.

## What I found

- **Vox can nearly do it now.** I gave its own code the row above, all but `looks`: it made a whole, checked row, in the water snake's body. What's missing is its text reader knowing the word `creature`. Today it answers: "creature" begins nothing here.
- **No story of the present town has a new creature,** so nothing already written has to change.
- **The talk page shows a foe's kind on the menu** ("a cave lamprey"), so it must say "a salt crab", never `saltCrab@f4apower`.

## The parts, and what each owns

- **The quest checker (`qdl/check.js`):** a new creature's name against the cast. What the text brings is handed to it, as now, with one list more: `creatures`. The language and the engine don't change.
- **The stories (`canon.js`):** `newKind` is the creature's text, and `kind` is its name there. Checked with vox's reader: it brings that one creature, and its foe's culture is of the people of the one it's like.
- **The sim (`world.js`, `staging.js`, `verbs.js`):**
  - the foe's kind, with its owner
  - `abilities(owner)` answers for a foe with a text of its own; no new question
  - a kind in plain words, for the menu
- **The host (`tools/questHost.js`):** a quest's own creature, put in the world by its own kind.
- **`tools/voxText.js`, new:** asks vox to read a text, and what a text may say. The first half moves out of the host, since three tools need it.
- **`tools/newCreatures.js`, new (f7):** every text that brings a new creature, whose it is, and where it was written. Vox makes the list Ken was promised from it.
- **The writer of the town's stories (`tools/canon.js`):** given what a new creature may say, as vox prints it. Vox's words about a mistake go back to it, and it answers once more, as with any mistake now.

**Reused as they are:** vox's reader, the query, the record's fields, the register that keeps the text in the save, the door, the server and the page.

## Steps

**t1. The quest checker,** and the pretend world
- Test: `qdl/tools/test.js`, with new quests broken on purpose

**t2. The stories and the sim**
- Test: `tools/verbs.js --test` and `--check`, `tools/world.js --check`, `tools/visitors.js --check`: a foe of each sort (one with a mind, one without, many), told by its kind, its text asked for before it's met and after, and a bad text refused

**t3. The host**
- Test: `tools/questHost.js --test`: Bori's beast with a row of its own, played to the end, saved and taken up again; and a text vox can't read never begins

**t4. The writer, and the list**
- Test: the writer's prompt printed, asking nothing, both with vox able to read creatures and not; the list, of a quest and a story made up for it

**t5. Once, at the end:** the door, play, the save, the talk page's checks, `jslint community`, and copies of Ken's saved games opened by the new code

**t6. The documents:** Qdl, Modules, Staging, Generation's rule 25, Wgl, both READMEs, "vox needs.md" for vox's Claude, the handoff, and a report

**What the tests can't show:** vox can't read a creature yet, so its reader is stood in for. Each run also asks the real one, and says what it answered.

## How it fails: loudly

- **Vox can't read creatures yet:** a quest with one doesn't begin, and says so in vox's words. The writer of stories isn't offered one, and the tool prints that.
- **A mistake in the text:** the quest doesn't begin, or the story isn't kept; vox's words, and the line.
- **A story's `kind` and the name in its text differ,** or the text brings anything else to be used: refused, naming both.
- **An owner vox asks for that has no text:** refused or null, as now.

## Left out, until something needs it

- A peaceful creature like a hostile one: vox's form can add a yes, not take one back. Every foe of a story fights, so none needs it
- A body of its own, and new shapes: vox's, from `looks`
- A new creature like another new one
- One made in the middle of an AI-written quest: its Author still picks from vox's creatures
- One of the quest language's people as a new creature; a story's foe with a mind can be one
- Kinds that belong to the world and turn up in many stories. Each new one is its story's own
- Counting how many are "rare": Ken left that to the writer

## What I need of vox

For item 23 of its queue; as it now stands, it's in "vox needs.md", "a creature new to the world":

- **Read `creature <name> like <one of vox's> { }`** in a text, into a row of its own. A field said takes the place of that one's; ability lines are added to its.
- **Which fields may be said is vox's to choose.** `looks "..."` must be there.
- **`node tools/abilities.js --check --json`** answers `creatures: ["beast"]` beside `things`, and `like: { beast: "water snake" }`, in the same `like` we've asked for things.
- **`node tools/abilities.js`** prints what a creature may say, and `--json` has it under `creatures`. That is also how we know vox can read one.
- **Take a record whose kind has an `@`,** a person's or a group's, as for a thing.
- **Then say so,** and we drop the old field (f4).

## Decisions

**f1. What form is a new creature written in?**
- Recommended: vox's text form, above, for stories and quests alike.
- Why: a quest already brings things this way, and vox's reader and its abilities come with it. It becomes a row of vox's own table.
- The other way: a story gives the row as JSON in vox's record. Vox could take that a little sooner, but then there'd be two forms, two checks and two ways to say an ability.

**f2. Whose is a creature in one of the town's AI-written stories, which has no quest text?**
- Recommended: the foe's own. Its record keeps the text, as it keeps the sentence today, and its id is the owner.
- Why: nothing new in the save, no new question, and vox follows the one rule it has for things.
- The other way: a text for each card (`card4`). It needs a new place in the save, and gives nothing more.

**f3. What may a new creature change?**
- Recommended: whatever vox's reader lets it, and we keep no list here. The writer is shown vox's own.
- Why: vox holds the master table, and a copy here would go stale.

**f4. What becomes of `newKind` in what vox is told?**
- Recommended: always null from now on, and gone when vox says it has changed over, as we're doing with the old way of telling a kill.
- Why: vox refuses a record with a field missing, and its tests run against our files as they stand.

**f5. Until vox can read creatures, what does the writer of a town's stories do?**
- Recommended: it's told there can be none yet, and the tool prints that. As soon as vox prints the form, it's offered, with nothing to change here.
- The other way: refuse to write any town until then.

**f6. Shall Bori's beast be the first?**
- **Not decided.** It's Ken's quest, and Ken will be asked once vox can read a creature. Until then its beast is a plain water snake; the text above is only tried in the tests.

**f7. Shall we print the list of new creatures?**
- **Yes,** after vox's answer: a small command, each text that brings one with its owner, for vox and for Ken to read.
- Why: vox makes the list Ken was promised, of those without a body, but learns of a creature only when the player comes to it, and doesn't know which owners there are.

**f8. Two that only concern the code**
- `creatures` may be missing from vox's answer, meaning none. Vox's reader of today doesn't say it, and the black well must go on working.
- The part of the host that asks vox to read a text moves to a file of its own.
- Recommended: both.

## What building it settled

- **The part's name decides.** The host makes a quest's beast the quest's own if its text brings a `beast`, and else the plain water snake. So if Ken wants Bori's beast to change, its text is all that's added.
- **A foe who is a new creature must have an id with no dot,** or it isn't promised: vox's owners may have none. Every story's foe has such an id.
- **A story's text may bring conditions too,** if the creature's own lines name them. Anything else in it is refused.
- **Three tools' tests share one stand-in for vox's reader** (`tools/voxText.js`, `tested`). They ask vox first each time, and go over to it by themselves once it can read a creature.
- **Vox's answers to the design** (28 Dec, lens-vox-32): it suits. Its checker will hold a new creature to about ten more rules than the row I made by hand met, so the example's `scale 3` may be refused as it stands; and a snake's body doesn't grow with `scale` yet, only its head. A yes can't be taken back.
