# Plan: a quest's own abilities, and a reply that gives one

[The wording agreed with vox](status.html?md=plan-qdl.md) (its last section) · [QDL](status.html?md=Qdl.md) · [Modules](status.html?md=Modules.md) · [Status](status.html)

Community's half. **Built, 28 Dec 2026** ([the report](status.html?md=reports/2026-12-28-abilities.md); [what vox should know](status.html?md=vox%20needs.md)). The seven decisions at the end went as recommended (the Community Claude, 28 Dec), and what building settled is after them. Vox's half of the text and its checker is built and committed (daae041).

**Goal:** a quest brings abilities, things and conditions of its own, written in its text in vox's form, and a reply gives one to the player by its name.

## What it looks like

The black well:

- `abilities { gives nightEyes { for good, picture goldenOwl { darkSight 4; hpMore - 1 } } }`
- `> "I'll drink." { give nightEyes; drink = drunk }`

On the talk page you tap "I'll drink.", and it says "gives you night eyes, for good". In vox, you then see in the dark. The talk page has no body for you, so there it's only the line.

## How it goes

- The quest's file is read. The `abilities` block is carried as it is, unread.
- Before the quest begins, vox's own checker reads that text and says what it brings: its things, its conditions, and what it can give, each with how long it lasts. A mistake in it stops the quest, with its line in the quest's file.
- The quest checker then plays the quest every way, as now, knowing those names.
- A reply that gives one has the engine ask the world to `bestow` it.
- Vox asks community for a quest's text, once, before it makes anything of that quest's.

## The parts, and what each owns

- **The language (`qdl/read.js`):** the `abilities` block, kept as text with blank lines in front, so vox's line is the file's line. `give` of someone's thing stays as it is; `give` of a name that isn't in the cast is a gift.
- **The checker (`qdl/check.js`):** what's said of a gift. It never reads vox's form: what the text brings is handed to it.
- **The engine (`qdl/engine.js`):** asks for `bestow { who, to, what, quest }`. `who` is the one who speaks, or null for a well.
- **The sim (`verbs.js`):**
  - `bestow`, refused as `give` is (someone dead, out of reach), and for a name that quest doesn't have
  - `abilities(owner)`, the question vox asks: the text whole, or null
- **The host (`tools/questHost.js`):** has vox read the text as the quest begins, keeps text and names in the game's save, does the gift, and makes a quest's own thing.

**Reused as they are:** vox's checker; the save, /undo, the door, the server and the page. `qdl/` still uses nothing outside itself. **New files:** none.

## What the quest checker will catch

- a gift by a name the text doesn't have
- a choice whose only lasting part is a gift that wears off
- one name for two things: in the cast, and as a gift
- a thing in the text whose namesake in the cast is a person or a place
- whatever vox finds wrong in the text, on its line
- as reminders: a gift nobody gives, and a thing of the quest's own that isn't in its cast

## Steps

**b1. The language, the checker and the engine,** with the black well rewritten and the try page
- Test: `qdl/tools/test.js`, with new quests broken on purpose; the pretend world stands in for vox. Then every quest of ours checked with vox's real reader: `qdl/tools/check.js` takes the command to ask.

**b2. The sim's two verbs**
- Test: `tools/verbs.js --test` and `--check`: each refusal, a gift by no one, the text of a quest with one, of a quest without, and of a person.

**b3. The host**
- Test: `tools/questHost.js --test`: the gift given by a real townsperson, once; saved, taken up again and undone; a text with a mistake never begins; Bori's bow made a thing of the quest's own; the parts filled in 24 other towns.

**b4. The page and the door**
- Test: on a server and a hidden page of my own: the well's quest tapped to its end, the try page, and `abilities` asked through the door.

**b5. Once, at the end:** the longer checks; `jslint community`; copies of Ken's saved games opened by the new code; and the old server code run with the new files, since the running server reads some of them at a new game.

**b6. The documents:** Qdl, Modules, both READMEs, "vox needs.md" for vox's Claude, and a report.

## How it fails: loudly

- **Vox isn't there, or can't read:** a quest with abilities doesn't begin, and says why. A quest with none never asks.
- **The text has a mistake:** the quest doesn't begin; vox's words, and the line.
- **What the text brings wasn't handed in:** the checker stops and says so.
- **The sim refuses a gift:** the quest stays as it was, and the page says why.
- **Something the page can't show,** a gift by an `on`: refused at the start, as a scene is.

## Left out, until something needs it

- Any judging of how strong a gift is
- Taking a gift back, or giving one to anyone but the player
- A quest noticing that you took a condition, or used an ability
- Pools and floors of a quest's own, and creatures: vox can't read them yet

## What I need of vox

- **One more field in what its checker answers:** what each new thing is like, by its item kind's id, as `like: { emberClub: "club" }` beside `things`. Community has to know that an ember club is a weapon. (g3)
- **Later, on its side:** ask `abilities` for the owner before making a thing of its kind or taking its gift.

## Decisions

**g1. Does `{ you darkSight + 4 }` go altogether?**
- Recommended: yes. The word, the list of the player's numbers, and the engine's `change` with it. The black well is the only quest that uses it, and is rewritten.
- Why: the agreed wording replaces it, and no game can do it. Kept, there'd be two ways to say one thing, one of them always refused.

**g2. How does a quest say that a thing in its cast is one of its own?**
- Recommended: by the same name in both: `emberClub: plot thing` in the cast, `thing emberClub like club { ... }` in the text. Then `give emberClub` hands it over, and `on kill beast with emberClub` works, with no new word.

**g3. How does vox know a thing is a quest's own?**
- Recommended: by its kind, in the record it reads already: `emberClub@BlackWell`, the name and whose it is. Vox sees the `@`, asks for that quest's text once, and has the thing. No new field in the record.
- It needs the small addition above from vox. Until vox has it, a quest with a thing of its own doesn't begin in the town, and says that's why. Gifts and conditions don't wait for it.
- The other way: leave a quest's own things out of the town until one is written. About 20 lines fewer, but vox would have nothing to build its half against.

**g4. Can a person have abilities of their own to give, apart from any quest?**
- Recommended: not now. `abilities` answers null for a person, and `bestow` with no quest is refused.
- Why: nobody writes a person's yet, and it's the AI in free talk who'd give them, which is the conversation module's to settle. Ken said "inside of the person or inside of the quest"; this is the quest half.
- What it means in play: a priest can bless you by a quest's reply, not yet because you talked them into it.

**g5. What does community remember of a gift?**
- Recommended: that it was given, in the game's log and the traveller's deeds, as when you're paid. Not whether it's still on you.
- Why: vox keeps what's on you, with its clock. A second copy here would drift from it.

**g6. Shall the black well be played on the talk page too?**
- Recommended: yes, at an address of its own beside Bori's: a grown townsperson who lives alone, if there is one, and a real well by their home.
- Why: it's the one way to see a gift come from a real townsperson through the server and the page, and vox's Claude can ask that game for its text. About 12 lines.
- The other way: only in the tests and on the try page. Then there's nothing new for Ken to play.

**g7. Three that only concern the code**
- What the text brings is handed in beside the quest, as one more argument: `check(quest, words, brings)` and `start(quest, cast, brings)`. No new call, but it changes Modules' contract.
- The game's save keeps the text as it was when the quest began, so vox never gets a second, different one for the same quest.
- `bestow` is the host's to call, and isn't listed for the AI that writes the old quests: it has no text to give from.
- Recommended: all three.

## What building it settled

- **Vox asks for the text by a call of its own,** not in the record of a thing (vox left it to us). The kind already names the owner, and a gift needs the text with no thing at all.
- **The text is kept in the game's save for good,** beside the quest and not in it: vox may have a thing of its kind long after the quest is over.
- **The black well got two breadcrumbs,** since nothing said whom to go to: someone who has seen its keeper walk about with no lamp, and black water by the door.
- **`bestow` is the sim's own caller's,** and the host now calls every act that way. The AI-written quests aren't offered it.
- **A gift by an `on`, or by a breadcrumb,** is in the language and the engine, and is refused on our page, which can't show it.
