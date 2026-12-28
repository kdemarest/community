# Plan: the quest language, built by itself

[Modules](status.html?md=Modules.md) · [QDL, the quest](status.html?md=Qdl.md) · [Catalog](status.html?md=Quest%20Catalog.md) · [Build brief](status.html?md=HANDOFF-qdl-build.md)

Ken's hh, 27 Dec 2026: "I suspect you can build it utterly isolated from the rest of the code with a nice API contract between you and other code." His go for s1 to s3 the same day. **Those are built and tested: [try a quest](qdl/try.html).** s4 is built too, 28 Dec 2026, by [its own plan](status.html?md=plan-bori.md): [play Bori's quest](bori/talk.html).

## Can it stand alone? Yes

- A quest is text. What the world says about it is a few plain facts. Neither needs a town, a page, an AI or vox.
- The trial checker worked this way: 8 good quests and 27 broken ones, all judged rightly, with no game loaded.

## What this thread makes

Abilities and the reports of what happened are being done in vox's chats. Ours are:

1. **The quest language and its checker** (this plan)
2. **The quest engine,** which plays them (this plan)
3. **The join to our talk page,** so townspeople give the quests (after this plan)
4. **Conversation,** tidied into a module of its own
5. **Our side of world making:** the language for places, creatures new to the world, and noting what died, was made or was destroyed
6. **The quests themselves,** from the catalog

## The parts

One new folder, `community/qdl/`. It uses nothing outside itself, and vox can take it whole.

- **read:** text in, quest out as plain data; or what's wrong, and the line
- **rules:** which rule fits these facts; what the facts are after a reply or an act
- **check:** plays a quest every possible way, using **rules**, and lists the mistakes
- **engine:** plays it once, using **rules**; holds the quests under way, and their facts
- **quests:** Bori's and the other seven, one text file each

**The point of it:** the checker and the engine use the same rules. So what was proven is what you play.

## The contract

As in [Modules](status.html?md=Modules.md). Only plain data crosses, both ways.

**The language**
- `read(text)` gives the quest, or the mistake and its line
- `check(quest, words)` gives the list of mistakes
- `fits(quest, facts)` gives the rule, and what it shows
- `after(quest, facts, doing)` gives the new facts, and what the world is asked to do

**The engine**
- `start(quest, cast)` begins one; the cast says who and what fills each part
- `shows()` gives all there is to show now
- `pick(id)` the player took up something shown
- `happened(report)` something happened in the world
- `save()` and `load(saved)`
- Out: `ask` and `do`

**Two things this settles in Modules**
- **`pick(id)` replaces `reply(who, which)`.** Whatever `shows()` gives carries an id. So one call does for a reply, a breadcrumb come across and a hook that has played, and two quests with the same person can't be mixed up.
- **`words` also says which question answers each world fact** ("alive or dead" is `isAlive`). So the folder keeps no list of the game's own.

**What the engine keeps:** each quest's cast, its own facts, its counts and its choices. Never a world fact. It asks for those afresh each time, so it can't fall behind.

## Reused, and new

- **Reused:** the design (Qdl.md), the 8 quests and 27 broken ones, the report's shape agreed with vox, and the way both games load a file.
- **New:** the four parts, a command to check a quest file, and a small page to try one on.
- **Goes:** the trial checker, once the real one catches all it did.

## Steps

**s1. Built. The language:** read, rules, check, and the command
- Test: all 8 good quests clean and all 27 broken ones caught. Each mistake names its line and how a player gets there. It loads with nothing else present.

**s2. Built. The engine**
- Test: with a pretend world, no town. Bori's quest every way: yes; no, then yes; his bow or your own; the beast dead first; Bori dead. Then the other seven. Each saved and loaded halfway through.

**s3. Built. A page to try a quest on**
- You tap the replies, and there's a button for each thing the world might do ("the beast dies"). It shows the Journal and the Compass as you go.
- Test: opened and played through in a test browser. Then you play.

**Up to here, nothing we or vox already have is changed.**

**s4. Built, 28 Dec 2026. The talk page:** a real townsperson gives Bori's quest ([its plan](status.html?md=plan-bori.md), [the report](status.html?md=reports/2026-12-28-bori.md))
- Test: its own checks, then our longer ones, once, at the end.

**s5. vox takes the folder:** its chats' work, after Reports

**Who in the town plays Bori,** the one thing to decide before s4, is settled in its plan (n2): the first townsperson who is grown, whose father is dead, who isn't known to read, and whom no other quest needs.

## How it fails: loudly

- **A quest that can't be read, or has a mistake,** says which line and why, and never starts.
- **No rule fits:** stops, naming the quest and its facts.
- **The world refuses** (nobody to pay from): the quest's facts stay as they were, and it says so.
- **A reply no longer on offer,** a report missing a part, a cast with someone missing, a save that doesn't match its quest: each stops and names what's wrong.

## Left out, until something needs it

- The AI rewriting a quest (`revisit` and `twist` are read and checked; their plain lines are played)
- Scenes acted out: the page shows the lines, and says what people do
- What your follower does: an `on` is what the player does
- Templates, quests that depend on others, timers
- An editor for quests

## What building it settled (27 Dec 2026)

- **Names.** `{bori}` is whoever plays Bori, by their own name; after "the" or "my" it's the part ("my father"). So quests work whoever is chosen. A name written out is now a mistake.
- **The save holds each quest whole,** so a game goes on with the quest it began, even if the file changes later.
- **The engine won't start a quest with a mistake.** It checks it first.
- **An end is for good.** Paid, and then Bori dies: the quest stays done.
- **A quest that fails before you've met it is never mentioned.**
- **It listens only for what the player does.** The beast killed by a guard with your bow isn't your kill, but the beast is dead, so you're paid.
- **Three of the eight quests had real mistakes** the trial had missed, now mended: a Journal that went blank, and two lines about things not yet heard of.

**For s4:** `{ you darkSight + 4 }` asked the game to change one of the player's numbers, which no game could. It's gone since 28 Dec 2026: a quest gives by name what its abilities say (below).

## Abilities in a quest's text: the wording agreed with vox (27 Dec 2026)

**Built here, 28 Dec 2026, by [its own plan](status.html?md=plan-abilities.md);** what vox should know is in [vox needs](status.html?md=vox%20needs.md).


Asked by vox's abilities chat (lens-vox-28), after Ken's "Yes I think those abilities need to be predefined inside of the person or inside of the quest."
- **A quest has one block, `abilities { ... }`,** in vox's own form ("Effects Design.md", In text), which vox reads and checks. The quest language carries it unread: braces balanced, quotes on one line, `//` comments only. Blank lines go in front of it, so vox's "line 12" is the quest file's.
- **A reply gives by name:** `{ give nightEyes; drink = drunk }`, the word it has for things. This replaces `{ you darkSight + 4 }`, once built.
- **vox's check gives back the names,** each gift with how long it lasts: a choice needs one that's for good.
- **The verb `bestow { who, to, what, quest }`:** `who` null when no one speaks (a well), and then `quest` must be there. Refused as `give` is, and for a name not on the owner's list. vox gets it as a record in what a talk or a reply gave back.
- **The text goes over whole, with its owner's id,** when vox asks for it: one new query, text or null. vox keeps it while anything of it is in the game.
- A name is its owner's own: two quests may each have an `emberClub`.
- **Built on vox's side the same day** (lens-vox-28; not committed or published). `node ../vox/tools/abilities.js --check <file or -> --json` gives `{ is: { things, conditions, gives: [ { name, lasts } ] } }`, or `{ wrong, line }`; without `--check`, it prints everything a text may name. No creatures, pools or floors of a quest's own yet.
- **Ours, done 28 Dec 2026:** the `abilities` block and `give` by name in `qdl/`; the query for an owner's text, `abilities`; `bestow` in the verbs.
