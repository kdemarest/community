# Quests: leads, hooks, types and how a quest lives

*Ken, 6 Dec 2026: "we need to start a document to bring discipline to these interconnected systems. Hooks, Leads, Quest Type distribution (probably still a deck concept!), Quest Dynamism." Decks gave way to a nudge the same day (Balance, below). This file is their one home: the terms, how the systems connect, what is decided and what is open. Plan.md says when each part is built. NPC Minds.md holds the minds; Influence.md holds who moves whom; Generation.md holds the world and the town.*

## The aim

The game is meant to be a festival of side quests. A good quest is not "fetch 6 iron". It is more like "save Diana from the nightly visits of a vampire", where the player might:
- persuade, cow, bribe, bluff or kill the vampire;
- move Diana elsewhere;
- hire someone to stand in for her;
- find a twist: Diana is already a vampire, or wants the visits, or is luring the player to be his next victim.

So a quest is a situation with people who want things, not a path. The player's ingenuity is the content. Our job is to:
1. offer the right situations;
2. notice what the player did;
3. let the story answer.

## The terms

| Term | Meaning |
|---|---|
| **Lead** | Something in the world that could become a quest: a secret, a happening, a quarrel, a want, a need, a ruin, a thing the player carries. A lead is a fact about the world, true whether or not anyone ever offers it. |
| **Hook** | Something that happens to the player and brings them a lead: Bori holds out a note, a beast storms into town (Ken, 27 Dec 2026). Barks, accosts and pleas are kinds of hook. |
| **Giver** | Whoever or whatever puts something to do in the player's Journal: a person, a book, a body, a door. A quest may have more than one, rarely (Ken, 27 Dec 2026). |
| **Breadcrumb** | Something that waits until the player comes across it: closed shutters, a guard's remark, a body. It leads to a giver, or is one (Ken, 27 Dec 2026). The cards' pointers are the ones built so far. |
| **Tempter** | What makes a hook, a breadcrumb, a giver or the quest interesting: a mystery, a Legacy moving on, a better town, revenge, somewhere new. It is how they show themselves, not a thing of its own (Ken, 27 Dec 2026). |
| **Choice** | The player decides something that lasts: how people treat them, or a number of their own. Any type may have one (Ken, 27 Dec 2026; Quest Catalog.md, K). |
| **Twist** | It isn't what you thought, and it's about you: half fixed from the start, half left open until the critical moment (Ken, 27 Dec 2026; Quest Catalog.md, X). |
| **Scene** | People act something out around the player, a step at a time, and it waits for them: a hook, a lesson, a twist seen. The camera stays the player's (Ken, 27 Dec 2026; Quest Catalog.md, S). |
| **Plot thing** | A thing a quest needs, which can't be lost, given away or sold until the quest is over (Ken, 27 Dec 2026). |
| **Bark** | A line said in passing, unasked ("Talk to me if you get bored, stranger"). Ken's team coined the term on Ultima VII, where he was lead programmer. |
| **Accost** | A hook that forces a conversation ("Citizen, have you seen anyone enter this residence?"). It is rare. |
| **Quest type** | A broad shape of story ("a visitor in the night", "who did it", "the feud"), with roles, the wants of each role, twists, and what counts as an end. Types are chosen by the nudge. |
| **Quest** | A type made real: cast from this town's people, tied to a lead, written by the author, and live in the sim. |
| **Watch** | A condition over the sim's state that matters to a live quest (Diana dies; the vampire's wish to visit her reaches 0). When a watch fires, the author is called back. |
| **Outcome** | How a quest ended, as the author judged it: which end, and what it changed. |
| **Nudge** | How the game chooses a kind (of lead, secret, happening or quest type): from a table whose chances lean toward the kinds that a history of the last 100 shows are short of their target share. |
| **Author** | The model that writes quests (Opus-class). It casts and writes a quest when one is offered, and judges what happened when a watch fires. NPC Minds.md, "author". |
| **Actor** | The model that plays an NPC in the moment. It brings hooks into talk and proposes quests (`note()`). It never makes a quest real itself. |
| **Director** | The town's daily call (NPC Minds.md). It chooses which leads are worth hooking today, and where. |

## How the systems connect

```
 the world (minds, places, things, the sim's days)
     │  sources (below)
     ▼
   LEADS ──── chosen each day by the director: nudged toward target shares, ranked by the rubric
     │
     ▼
   HOOKS ──── spoken, staged, found, sent, missing, or triggered by the player
     │  the player bites
     ▼
 QUEST TYPE ── chosen by the nudge (fits the lead, the cast, the player)
     │  the author casts and writes it, and sets its watches
     ▼
 LIVE QUEST ── the player acts through verbs and talk; the sim runs
     │  a watch fires → the author is called back
     ▼
  OUTCOME ──── changes the world → new leads (follow-ups, grudges, debts, standing)
```

## Leads: where they come from

The plain list, kept current, is in `Quest Catalog.md` (Ken, 27 Dec 2026); here is how they work.

Secrets and happenings are only two of many sources. Each source names what it reads and what lead it gives. Built today (`happenings.js`): happening, secret, conflict, goal, trouble, place, need.

1. **Happenings** to the town, a place or a person (built: 29 happening kinds).
2. **Secrets** people keep (built, narrow: affairs dominate; to be widened, and set to target shares by the nudge).
3. **Conflicts** between people: feuds, debts, rivalries, knots (built).
4. **Goals** people hold, children's included (built).
5. **The canon's troubles and rumors** about the town (built).
6. **Places**: ruins, derelict buildings, the world's places beyond the town (built).
7. **Needs, the reverse driver**: the player needs lodging, salt, gear, healing, a teacher, a guide, passage or lore, so the quest is how they get it (built).
8. **What the player carries**: after 2,000 turns the player has the Axe of Felling, so tall monsters become interesting.
9. **The player's class and skills**: a tinker is the one person who can wake the old automaton.
10. **The player's standing and reputation**: they are known as a thief, so the thieves come to them; or they are a hero, so the desperate do.
11. **Companions' own wants**: a companion has a brother in the next town, or a debt, or a grudge.
12. **Earlier quests' outcomes**: the framed man wants revenge; the rescued child's mother owes the player a favour.
13. **The town's offices**: the ruler posts a bounty; the temple needs a pilgrim; the watch needs a witness.
14. **The market**: a shortage, a price that spiked, a caravan that didn't come.
15. **Routines broken**: someone didn't come home; the baker isn't at work; a light is out that is always lit.
16. **Life and death**: a birth, a deathbed, a funeral, an inheritance, a coming of age.
17. **The calendar**: a festival, a rite, the yearly rest-day quarrel, the Squall's season.
18. **The deep powers and creatures**: something is taking livestock; something nests in the old mine.
19. **The environment**: the sun dims, a passage floods, a wind changes.
20. **Visitors and letters**: from other towns and peoples, often bringing news no one here has.
21. **Things found**: a diary, a map, a key with no lock, a name scratched into a wall.
22. **What people know**: a rumor that reaches the player through the knowledge web.

A lead is broad on purpose ("someone is afraid at night"). It becomes specific when it is hooked and cast, so it can fit what the player is and carries at that moment.

## Balance: nudged by history, not dealt from decks

Today, what exists falls out of weighted rolls. Each adult rolls several life events, so a life event's rate depends on every other weight in its table, plus the knots. An affair came out at about 37% of adults, and no one chose that.

Ken, 6 Dec 2026, weighing pre-rolled decks against a history: keep **a history of the last 100 leads**. Where those 100 fail to reflect the distribution we seek, the next choice is made from a table whose probabilities lean toward what is short. Perfect balance isn't required; it is strongly nudged.

**The nudge** (one mechanism, used everywhere a row of a type table is chosen: a lead kind, secret kind, happening kind or quest type):
- Each kind has a **target share**, a stated number (affair: 5% of married adults; secret debt: 15% of adults; each lead source its share of leads).
- The **history** counts what was chosen recently: the last 100 leads hooked, the last weeks' happenings, the quest types drawn.
- A kind's chance this time is its target share times a **lean**. The lean grows with how far the kind is behind its target and shrinks with how far ahead it is (`lean = max(0.1, 1 + k * (target - seen) / target)`, `k` near 2). A kind far ahead is rarely picked, but never impossible; one far behind is picked often, but not certainly.
- The history is saved with the game, and the tools print each kind's target beside what was seen.

**The same nudge makes the town.** At generation there is no history yet within the town, but the people already rolled are one: rolling them one by one, an affair grows less likely once the town has its 5%, and likelier while it hasn't. So a town of 40 lands near its targets without a dealt deck.

**What a lead needs, and feasibility.** Most lead sources need a **structure**, not traits: a married pair, a workplace, a derelict building, a debt between two households, a child of the right age. Traits rarely decide whether a lead exists; they colour how the people in it act. So a lead kind declares:
- **requires**: the structure it must have (checked; a lead kind whose structure the town lacks is not chosen, and the tools say so);
- **prefers**: traits that make it likelier for a person (weights, never requirements). A theft secret prefers the greedy, but may land on an honest man, and then the author writes why he stole once. That is often the better story.

Only a few lead kinds need traits as a requirement (a lost faith needs someone who had one). Those are listed as such, and few.

**Breadth lives in the tables.** To begin, **one kind of each lead source** (Ken, q5), so the whole chain can be built and seen working end to end. Then breadth: about 40 secret kinds and 60 happening kinds, each filed by the activities it feeds, so every activity is served. Coverage is checked from the tables alone.

## Quest types: the distribution

A quest type is a premise with roles, not a path. Each type holds:
- **Roles**, and what each role needs to be cast: Diana (someone the vampire can reach), the vampire (a power or creature that preys at night), the one who asks (someone who cares about Diana).
- **Wants**, as numbers the quest holds (Ken, q1: in the quest, not the mind). For Diana's quest the big two are:
  - **`desireToVisitDiana`**: a judgement. The vampire's actor sets it in conversation, since it is already being called when the player persuades, cows, bribes or bluffs him (Influence.md). Other evaluators may also feed it: the sim's decay each night he is frustrated, the author on a callback.
  - **`abilityToVisitDiana`**: calculated strictly by the sim: he is alive and free, she is somewhere he can reach, nothing wards her.

  Every change is logged with who made it and why, so the player can find out what moves him. A callback fires when either reaches its threshold.
- **Twists**, drawn when the quest is cast. (Ken, 27 Dec 2026, changes this: part of a twist waits for the critical moment, to be about this player; Quest Catalog.md, X.) A twist is always **specified and required** unless it becomes moot (Ken, q4): if Diana is already a vampire, that is true in the sim from the start, not a suggestion the author may drop. One that events make moot (the vampire dies before anyone learns Diana wants the visits) is noted as moot. Twists such as:
  - Diana is already turned;
  - Diana wants the visits;
  - Diana is the lure;
  - the asker is the vampire's thrall.
- **Ends**: what counts as the matter being over, stated as watches. For example: the vampire's wish reaches 0, or he can no longer act (dead, imprisoned, cured, gone from the town), or Diana is safe beyond his reach, or Diana is dead.
- **Simple paths**, hard-coded only where cheap: kill the vampire; move Diana to another town. Everything else goes through watches and the author.
- **Activities** it tends to call for, for the rubric and the player's record.

**Distribution is nudged too**, by the history of types drawn, toward target shares, and weighted by the player's record (their class, what they haven't done, what they carry) and by which leads exist.

**The types** are data: `questTypes.js`, 28 of them, built up from a survey of Skyrim's quests (Ken, 12 Dec 2026, d1; `Skyrim Survey.md`). Each is the shape of a trouble with no subject: its roles (who gives it, who refuses, the two claimants the ending chooses between), what the player does, its ends, its twists, the hooks it usually comes by, the axes it fits, and what the sim must add before it plays (fighting, travel, a dungeon, gathering, making, curing). The impostor is kept though Skyrim never uses it. The first draft's escort, silent witness, teacher's price, rival for a post and last of something are **complications** a card may carry, since in Skyrim they were only ever a step inside a quest; its visitor in the night and inheritance were dropped, as Skyrim never uses them.

## Cards before people (Ken, 12 Dec 2026)

A town's quests are drawn **before its story is written**, and its people are cast to fit them, as a designer flips through the cards and the cast together ("people can be designed for the quests, instead of the other way around").

Built 12 Dec 2026, in this order (`tools/canon.js` draws; the sim does the rest, `Sim`'s `cards`):
1. **The draw** (`cards.js`, `Cards.draw`), before anyone exists: one **Town Concern** (a town-scale type whose subject is the town), one **world arc** (axis 1), and **six others**, each from an axis no other card used ("you can't roll Gods twice"), and no type twice.
3. **A card** holds its type, its subject (one axis entry), a twist (then true in the sim), perhaps a complication, and two or three hooks by different routes, at least one not by talk: a note, a thing found, or a place where the trouble shows (d2, d3). The story adds, per card, its surface and its truth, and why the one who refuses, refuses.
3a. **The skeleton**, by code: households, kin, ages and jobs, with a workplace for each card about a profession if the town would lack one (`Cards.venues`; the apothecary's alchemist and the enchantery's enchanter were added to the sim for it).
4. **The cast** (`Cards.cast`): each role onto a resident its needs fit (age, kin, household), one quest per giver, spread across people and households; a role that may be outside town is played by someone the story makes (Backstage). Everyone left, but the very young, points the way to one card, preferring a card where their family, household or work is cast.
   A giver who doesn't practise their card's profession takes it up, at that workplace (`Cards.apply`; Ken: "Kamilla's job is simply changed by the quest").
5. **The minds** are rolled leaning to the roles: each cast person's first trait is one of their roles' leans (`Cards.leans`, `Generate.town`).
6. **The story** is written over the skeleton and the cards (`tools/canon.js`, one Opus call, $1.40 for the Ebbing Mere on 12 Dec 2026): the town's own story, and per card a title, its surface and its truth, why the one who refuses refuses, each person's part, how each hook shows, a note's words, each thing's real name, and each new Area's name, area kind and what it shows on arrival (`Canon.questStoryShape`, checked against its card). Cards and stories are kept in `canonData.js`'s `quests`; the sim builds the same town from them each time.

**Places, things and foes.** A type names the places away from town it goes to, in words ("its lair"), what it puts in the world to find, and which roles are fought. A card sets each place in a place the world has where its subject names one ("once any goblin city exists, a quest that requires one should the vast majority of the time reuse it": `Cards.reuse`, 85%), else in a **new Area**, of any area kind. The words are vox's (vox `design.md`, "Words" and "Areas"): an **Area** is a whole place, a town or a dungeon or anything else, with its area kind (`areaKind`: crypt, mines, town...), style and condition. vox's areas are modular, so new and interesting area kinds are assumed buildable (Ken, 12 Dec 2026), and the story names them. A **hub** is an Area of kind `hub`: an Area with many attachment points, other Areas, towns among them, opening off it (Ken, 22 Dec 2026: "hub means an area with many attachment points. a Road may be simple - it travels from A to B - or a large - many road branches"): a valley, a broad plain, a road of many branches (Ken, 12 Dec 2026; called a region until 22 Dec 2026: Ken, "a valley is a hub. a broad plains is a hub"). A hub holds **arteries** (Ken, 22 Dec 2026: "Hub contain "arteries". and the artery connects two major areas together, and has offshoots leading to other areas"). An artery is a **road** or a **river**, and is defined by:

1. its width;
2. its shores: whether it has a shore on its left, on its right, how often and for how long;
3. each shore's altitude and width, and how much those vary;
4. its setting: plains, a valley, solid rock, a canyon, or a chasm.

Building one is vox's; so far community names no artery. A new Area opens off the hub its card's subject names, else the town's own. For now each of the world's places counts as a hub, though several of them (a buried city, a toll hall, a hive) are Areas in a hub. A card about a profession makes its giver practise it: their job is changed by the quest (Ken: "Kamilla's job is simply changed by the quest"), and a job the sim lacks (alchemist, enchanter) is added when the town is rebuilt.

**The talk simulator's menu** (`tools/play.js`, talk.html; Ken, 12 Dec 2026): Coming to someone, they always speak first (`chat.greet`; Ken, 13 Dec 2026: "player should never have to say hello"): to a stranger as one who walks up, to someone talked with knowing how long ago it was (game time, in memory) and picking up what is unfinished. fighting, travel and finding are state the quests read, not simulations. Where the traveller is and the hour; Talk to; Find (what quests put here, but only once the traveller knows where it is: someone said so, naming it and who has it, or they carried it, or they see it lying in the Area they are in beyond town; Ken, 13 Dec 2026, d1); Fight (anyone in town, or in the settlement here, those a card makes its foe marked so, or the foes quests put where no one lives; the player chooses the outcome, d1); Find also lists what someone carries, and the ways to get it (buy, persuade, steal, force; or ask, in talk); Travel (places with quest activity first, starred, then the others known, d2; a journey takes 2 hours within a hub, 8 to another, d3); Wait; Carrying; Legacies; and, for testing, every card. A killing is seen by the town: a fact on the dead one's page. **Death is a flag** (Ken, 12 Dec 2026: "we might raise them at any moment!"): `World.kill(id, why)` moves someone to the ancestors with their household, work, kin and mind kept, and `World.raise(id)` brings them back; Fight lists the dead with Raise. **Plot armour** (Ken, 12 Dec 2026): while a quest isn't done, its giver, everyone cast in the Town Concern or the world arc, and everyone a running quest of the sim's names can't be killed (they can still be beaten); the Quests list marks a card done, for testing.

**Every act is a verb** (Ken, 13 Dec 2026: "nothing on the menu seems like it is not a verb"). The menu's acts are verbs of `verbs.js`, done as the traveller: travel (followers come too; a settlement is built on first coming), wait, take, drop, acquire, trade, fight (plot armour is the sim's, `World.plot`), and gainLegacy (a Legacy starts at level 1; `world.playerRecord.legacies` maps each to its level). Raise is the sim's. A fifth caller, `test`, makes any verb happen unilaterally, its check skipped; setLegacyLevel (0 takes a Legacy away) and markQuestDone are a test's only. **Talk enacts the same verbs:** after its `---`, a turn lists `acts`, by the person (give, pay, craft, follow, resume, fight) or by the traveller as their words say (give, pay, fight), in order, at whatever price was agreed. The sim does them in order (`play.enact`); the first refused stops the rest, and the person says one line more to set it right (`chat.correct`). What was done shows under the talk. A fight started in talk offers its outcomes there, the player's to pick. Asked to come along, a person follows (`follow`), the player travels from the menu, and they come too, to talk with there; `resume` sends them home. craft is instant, a stand-in until making takes time (the Activities kit, with vox).

**Slash commands** (Ken, 13 Dec 2026): typed in the talk box or the menu's command box, `/verb args…` does any action the traveller may (`/craft a tin lantern`, `/give t1a`, `/wait 2`; a new thing's id is made from its name), and `/test verb args…` any action at all, unilaterally (`/test setLegacyLevel me airMage 3`). Typing `/` brings a hint list of the commands, each with its arguments and what it does; all of it is written from verbs.js's table (`play.commands`, `play.command`). In talk, the person sees it done, said as `[craft a tin lantern]`, and `to` is them.

**`/undo` and `/note`** (Plan.md 10.4, 10.5; built 14 Dec 2026): in talk, `/undo [why]` takes back their last answer and everything that turn did, and stops there (Ken, 14 Dec 2026): the talk and its replies are as they were before it, and what the traveller said is back in the box, to send again, change or drop. Whatever is said next tells them their answer was taken back as unacceptable, and why. Before each turn of talk the sim is kept in memory (`Save.snapshot`, about 40 ms) along with the traveller's state; undo puts the sim back in place, and drops the facts kept and the quest steps that turn began. Undo works only on the last turn, before anything else is done from the menu. `/note <text>`, in talk or from the menu, writes a line to the journal, `.cache/notes/notes.jsonl`: the text, the talk, the person's whole context, the menu, and the sim's save by its hash (`.cache/notes/saves/`). Each undo is a note too, with the answer taken back.

**Things made are judged** (`tools/things.js`; Ken, 14 Dec 2026): anything made or bought, by the traveller or a person in talk, goes first to one Sonnet call, about $0.01: could such a thing exist in Delkus? Not whether the maker has the skill or the materials. A cyclotron or an AK-47 is refused, with why. A thing that could exist is one of the item kinds already known, or a new placeholder item kind { id, name, brief, carried, use } proposed in `itemKinds.json` for vox, which holds the master tables, to take in. A thing named again by the same words costs nothing. How a kind looks is vox's to build, stubbed for now (look: null).

Within a town the cards are a deck; across towns, the nudge (above) leans the draw toward axes and types drawn less. `node tools/cards.js` prints a draw and its cast; `--check` checks 50.

**Hooks a card can use** (`QuestTypes.hooks`): the giver's first words; the giver coming up; a scene overheard; someone pointing the way; a rumor; only by asking; a note or thing found; arriving where the trouble shows; a courier's letter. In Skyrim, about 40% of quests begin without talk (Skyrim Survey.md).

**On their mind, and topics** (Ken, 12 Dec 2026). Each card's story also gives:
- **a topic**: the matter in two to four words a stranger would ask after ("Sambor's bit", "the bell under the water");
- **each cast person's mind**: what is on it, in their own voice, and whether they open with it.

Most people (givers, witnesses, worriers, those who point the way) **open with it** when the traveller walks up: Ken, "most should probably open with what is on their mind". If the traveller comes with a purpose of their own, the conversation goes their way, and the matter is let go.

One who hides it never brings it up: a thief, a culprit, one ashamed. If asked straight, they may let some slip.

How it reaches the player:
- Each person's talk context carries this as t12 "On your mind" (`context.js`).
- The topic is braced or marked wherever it is said, so the player can tap it.
- Every topic the player has heard collects in the talk view's **Topics** list, the topics on this person's mind first and starred. A tap asks after it (Ken: "a little topic drop down ... to make the player's life easier").
- `node tools/canon.js --fill` asks only for story fields a written town lacks: $0.29 on Opus for the topics and minds.

**Getting a thing, or a deed, from someone** (Ken, 12 Dec 2026, d1 and d2). The ways are data, `QuestTypes.routes`. Each says:
- whether it is said in talk, done, or both; or comes by time or by a Legacy;
- whether it gets a thing, a deed, or both;
- whether the town sees it;
- its price;
- what it needs.

The ways, by how they're done:
- **said:** ask, persuade, flatter, bargain, appeal, deceive, call in a debt, blackmail;
- **through someone else:** through someone they heed; hire a thief; the law, through the office-holder, with proof; report a theft;
- **said or done:** buy, bribe, intimidate;
- **done:** a service, a gift of something needed more, stealing, force;
- **by time:** wait till it changes hands;
- **by a Legacy:** charm, illusion, a thief's hands.

Many are really getting *someone else* to act. The talk simulator's Find offers the ones that are done as acts, and names the ones said in talk.

**Trade** (Ken, 12 Dec 2026: "everything costs 1 gold. goods are typed in by the player during the buy sell process. KISS"):
- The traveller starts with 40 salt, in the sim, and everything costs 1 salt.
- Nothing is listed beforehand: no goods, no prices, and no one's wares.
- In the talk view's Trade, the player types what to buy, or picks what to sell from what they carry. It is said in the conversation ("I'd like to buy a sword.").
- Only then is the person told the rules. They decide, as who they are, whether they have it or want it, and answer in the same turn.
- On yes, the sim does it with its own verbs (`pay`, `make`, `give`), so the sim and everyone see it. A trade is no gift, so it earns no liking.
- What they sold or bought before is told to them next time. What they refused isn't kept: a list of refusals could grow without end.

**Things are in the sim** (Ken, 12 Dec 2026: "things a quest put in the world need to have some existence in the SIM"):
- Every thing a card puts in the world is a sim item, with its name from the story.
- Some are carried by a resident; others lie in town where the giver stood, or lie in an Area beyond town.
- The sim has no map of those Areas yet, so such an item records its Area (`Item.area`). The traveller's Area is recorded the same way, and only someone in the same Area reaches it.
- Taking, getting from someone, dropping and trading are the sim's verbs. What the traveller carries is what they hold in the sim, so anything carried can be sold.
- The talk simulator keeps its state in memory only, and a restart starts the traveller over (Ken: persisting isn't important yet).

**Getting someone to do something** is a quest type of its own, `bringRound`, and a step in any other. The deeds are `QuestTypes.deeds`:
- take up or give up a trade or a habit;
- grant a status or office;
- tell someone something, true or a lie;
- forgive, make peace, or take a side;
- marry, break it off, or allow a match;
- leave town, stay, or come home;
- testify, or withdraw an accusation;
- hand something over to someone else;
- keep a secret, or reveal it;
- meet somewhere at a time.

Each names the actor's verb that does it (built 15 Dec 2026, Ken: "fix so those verbs are supported"): `takeUpJob` (a change of job, at its workplace; the routine follows), `appoint` (who holds a town office: `World.officeHash`, read as `officeHolder`), `feel` (a change in how one feels about someone, with why; read as `feeling`), `marry` (spouses, and a move into one home), `moveIn` (another home in one's settlement), `changeMind`, the one generic verb for what is only data in a mind: an opinion, a goal, a limit or one's fear added or dropped; and, built the same day, `takeUpHabit` and `giveUpHabit` (drink, pray, visit, shop, play, beg: over the routine, `Routine.habitual`), `joinGuild` and `leaveGuild` (read as `members`), `separate` (a marriage ended; fathers are now kept apart from the mother's spouse, so a widow may remarry too) and `moveIn` to a home in another settlement (with a job it has work for). Each may be done in talk, as an act by the person (Context.chatRules). `node tools/verbs.js --test` tries every verb, each effect and refusal, and fails if any verb goes untried.

**Settlements in every Area** (Ken, 13 Dec 2026: "in vox, areas tick - your current, and the last you were in"). The plan:
1. **The world holds Areas** (built). Each settlement is a Community of its own, keyed by its Area; the town is `town`.
   - `world.currentArea` and `world.lastArea`; `world.community` is the current Area's.
   - Only the current and the last Area tick.
   - People are found in every Area, and kill and raise work on each person's own community.
2. **Settlement kinds and `sim.makeSettlement`** (built): `SettlementKindHash` (dataAspect.js) gives each settlement kind its workplaces and the share each aspect takes; the town is one settlement kind, the camp another. The town is built through `makeSettlement`; `sim.settle(area, { culture, kind, population, fortune, seed })` builds any other settlement and rolls its minds.
3. **Kits on demand** (built): `needKit(Canon, culture)` (tools/kit.js) writes a culture's kit the first time a settlement of it is wanted, into canonWorld.js and the loaded world; callers wanting it meanwhile share the one writing, and once written it costs nothing. A kit is data (names; what each sim job and workplace is among them), checked against `Canon.kitShape`; the code builds everything else. The Dröfnung's kit is written (Opus, $0.43).
4. **Travel builds and enters settlements** (built 13 Dec 2026). Each story says who lives in each of its new Areas (`settlements`: culture, settlement kind, population, fortune; or no one), checked by `Canon.checkSettlement`; filled for the town by Sonnet (`node tools/canon.js --fill`, $0.34). Entering an Area whose settlement isn't built yet (tools/play.js):
   - write the kit if it's missing (`needKit`, into the sim's own Canon);
   - build the settlement in code (`sim.settle`, seeded from the town's seed and the Area's id, so it is the same each time);
   - every person in it exists at once, each at a job; the Area becomes `world.currentArea` and the one left `world.lastArea`, and both tick.

   Talk to lists its people, greyed until step 5; Fight lists them. Whom a card fights is there besides them, or where no one lives, as the story's `foes` say (Staging.md, s8). The town's own systems (quests, happenings, knowledge) work on `world.town` wherever the traveller is, and someone of another settlement is in reach of whoever is in its Area (verbs.js `areaOf`).
5. **Talking with someone from another settlement** (built 14 Dec 2026): their context comes from their own settlement and culture (`Context.homeOf`): the world near their hub and culture, their culture's ways, their trade and workplace in their culture's words (`Canon.trade`, `Canon.place` by culture), and their settlement in place of the town. Its background is written by Sonnet on first talk there (about $0.02) and kept as a page of the town's talk (kind `settlement`), so all its people share it: its name, its story in three to five sentences in the third person (who they are, why they are there and what it is for, how they live, what they want, what stirs among them; only what its people know, fitting the quest's truth without telling it), its one aspiration, what the settlement as a whole works toward now, given to all its people (Ken, 15 Dec 2026: "just one... if it ever gets accomplished we can always generate the next one"), and its light, bright, dim or dark, from its place and its culture's light (Ken, 14 Dec 2026: a settlement has people with intent and a purpose of its own, never framed by the town). It is written on first talk with anyone there, a follower of the traveller too. **Each Area has a light** until vox lights the world (Ken, 15 Dec 2026, `world.areaHash`, `light`): a settlement's from its background (`World.lightArea`), dark where no one lives, and the town's by the hour; whoever stands in an Area sees by its light (`Perception.lightAt`). The mind tables name a person's own settlement (`{home}`: "the town", "the camp"), never the town for everyone. What is said there reaches its own people, not the town (each settlement has its own reach). The actor starts over with a settlement's shared context when the talk moves between settlements.

**Live quests, a step at a time** (built 12 Dec 2026, `tools/live.js`; the design above, "Quest dynamism", made small):
- The Author (Opus) writes a quest's current step. Each step has:
  - what is happening now;
  - what is on the minds of those in it (it replaces their story's line);
  - replies: what the traveller may answer those in it, offered as taps;
  - what would move it on: said in talk, or a check on the sim with its meaning in words.
- The first step is written when the traveller first hears of the quest.
- **Moved on in talk:** the actor playing someone in the quest is told what would move it on, and judges in its own turn whether this turn did it (Ken: "the Actor can subjectively decide a subjective criterium has been met"). No extra call.
- **Moved on by the sim:** the step's check runs after each act, free.
- Either one calls the Author back for the next step, or the end. It runs behind the talk, and the new step is in place for the next turn.
- So does losing one of its own (28 Dec 2026): someone in it, a foe or a thing of its, dead or gone for good, whoever did it. Several lost at once are one step: the Author is told of them all once nothing more is lost for five seconds.
- **Replies** (built 13 Dec 2026; made general the same day, Ken: "that doesn't sound General to me"): what the traveller may answer, offered as taps; anything else can still be typed. `{ say, does }` (tools/chat.js, `REPLY_VERBS`):
  - **from the person, in a turn:** the actor adds `replies` to the JSON after its reply when it has just asked something whose answer matters (a yes or no to a request, a choice between people or ways), and leaves them out of small talk (Ken, d2: "only when they matter"). They show under that line and are gone with the next. No extra call.
  - **from the Author, in a step:** standing replies for someone in the quest, offered whenever the traveller talks with them during that step. Asked "Do you have that X for me?" (Ken), they are "Here it is." (giving it) and "Not yet."
  - **does:** null, or one of the traveller's own acts in the sim, done as it is said: give, pay, take, drop, with the one spoken to as `to` unless named. The sim checks it first (`Verbs.can`, as the traveller): one it would refuse now is grey, its refusal the button's title. Done, the person is told what happened, and it is a deed. More acts join as the sim gains verbs (follow, train). A thing's id is shown to the models in square brackets, "a brass bit [t1a]", and they keep the brackets wherever an id might be said or seen, so the game can hide such text later (Ken, 13 Dec 2026, p1).
- A turn's other answers (`deal`, `moved`) sit beside the answers for taps in one JSON object, and a broken object is asked for again whole (fixed 13 Dec 2026, p2: the list in `moved` was taken for a broken tap answer, and retried every time).
- The Bercsényes Cut was played end to end with the real models on 15 Dec 2026 (`serve.js --apart`, $1.22 with two restarts): hooked by Ilka, the camp visited (its background written, Shutwound, dim), the truth learned from the priest, Ilka told and choosing to let the cut go (her mind changed in talk, `changeMind`), the wall finished, the quest ended in six Author steps. It found: a step failing its check crashed the server (fixed: shown, and asked for again once); the Author naming the traveller "traveller" and checking an Area with `isAt` (fixed: `player`, and `isAt` takes an Area); a person of the camp at a workplace couldn't be talked with (fixed); a payment planned again after Goodbye (fixed: the visit's deeds go with it). And the Author narrated the traveller hauling stone all afternoon when they came back to the camp, with no act of theirs, since its check was only arriving; fixed in its prompt (Ken: "maybe a fix to a prompt?"): the traveller is the player's, `now` never tells a deed of theirs it wasn't given, a deed with no query is `said` (offered in talk and judged by that person), and arriving is only arriving. Not fixed: an actor once improvised a past that contradicted the story (Ilka a child at the cut).
- Sambor's bit was played end to end with the real models: two Opus steps at about $0.05 each. Again on 13 Dec 2026 with general replies: the actor offered replies only where its question mattered, and offered "Here, it's yours." with does give [t1a] itself; tapped, the sim gave it, the step's check held, and the Author ended the quest ($0.19 for the last run).

## Everyone is from somewhere (Ken, 12 Dec 2026)

Every sentient met away from town has a background, even if it's still to be decided: the dead who were people, and the living foes and strangers alike (d1, d2). Ken: "everyone is from somewhere, even if it is TBD".

**Who.**
- **The dead who were people**, in vox: skeletons, ghouls, ghosts, wraiths, the drowned.
- **The dead the canon implies:** the thawed, Morrella's Unfinished, the tithe-taken, the souls a wraith has bottled.
- **The living:** cultists, smugglers, cutthroats, wildcatters, miners, crews, captives, goblins, kobolds, drum-kin.
- Ghosts and the drowned have no nature in the canon yet: it belongs there, beside Morrella's raised dead (d1; Core Canon is vox's).

**Made when needed, never before** (Ken: "all games have WAY more dead than are living"). Most never get a background. A figure starts with its entity kind and where it stands, nothing more. Its background is made the moment the player talks with it, examines it or what it carries, or a quest needs it, and is kept from then on. A player who kills everything costs nothing. Don't fix more in advance than this scheme ("we do not benefit from pre-determining too much").

**The scheme, roughly: the same data as towns** ("this background and how we make towns are data in common"). It is Aripog's chain (NPC Minds.md, 10): world, region, people, culture, settlement. Here it is walked down to one person:
- **code draws**, from the canon:
  - the age: Moon, Sun, the Spearing, or the Going-Under;
  - a civilization living then;
  - its place;
  - a cause of death or of coming here, from the canon's events;
- **a model writes**, in a line or two:
  - who they were;
  - what they still carry, which may be a hook;
  - their kin now;
  - what they want, if they have a mind.

**Where the dead come from**, by the canon's ages:
- the Age of the Moon: Ilargians in the Deep Ways' vaults, and their dwarf diggers;
- the Age of the Sun:
  - the Ambershore dead frozen in Vennick;
  - Ohwan's gnomes, killed in a night;
  - Teodrin, taken whole;
  - the Carcite pits' slaves;
- the Spearing: those scalded in the Charlands;
- the Going-Under: refugees, thaw crews, flooded miners, the tithe-taken;
- **the town's own dead ancestors**, likely the first source for recent undead (d3, "probably"). A ghoul hunts its living kin, by the canon, so it ties itself to a family in town.

## Quest dynamism: the author is called back

What makes a quest worth playing (a plan first, why the player should care, obvious leads, a crux, a place to go, a twist, divergence and points of no return, and the rest) is [Virtues.md](status.html?md=Virtues.md); a quest is now written in [QDL](status.html?md=Qdl.md), as facts and rules.

A quest is cast and written when it is offered, not before. The actor proposes it during talk (`note()`). The author then:
1. draws the type;
2. casts the roles from the town;
3. draws a twist;
4. writes the lines each role needs;
5. **declares its watches**: checks in code over the sim's state.

**Examples of watches:**
- a role dies, or leaves the town;
- a want crosses a value (the vampire's wish ≤ 0);
- a role is imprisoned, cured or turned;
- a thing changes hands or place;
- a role is told something (knowledge);
- a role's standing toward the player crosses a value;
- a time passes with no change (for slow effects, never as a deadline).

**When a watch fires**, the sim calls the author back with the watch, what happened, and who did it (from the verbs' log). The author answers one of:
- **ended**, with an outcome;
- **changed**: a new stage, a twist revealed, a role's want moved;
- **no matter**: it is noted, and nothing changes.

**Two kinds of callback** (Ken, q6):
- **Forward motion**: the story moved toward an end. A want crossed a value; an end was reached; a twist was found out.
- **Needs course correction**: the quest's footing broke. Examples:
  - a role died or left for reasons outside the quest;
  - two quests that share a cast now contradict each other (q6: casts may be shared, so one person's secret can be another quest's motive);
  - the player is stuck: no forward motion for days of play while the quest is active;
  - a hook was offered by someone who no longer knows of it.

  The author then recasts, rewrites a stage, or ends the quest gracefully.

**Discretion beyond the listed ends.** A quest tries to foresee its ends, and will sometimes fail to. So the author keeps some pure discretion: a callback for "something happened that touches this quest, and no watch covers it", judged freely. Discretion can be granted by model: more to Opus than to Haiku. Actors may also be given judgement calls within their own role (the vampire decides how much a bluff moved him), but an actor never ends a quest.

**When it happens.** For now the author is called at once when the player bites (Ken, q3), and the talk waits, so we can see it happen.

The answer goes through the verbs and the quest runtime, like everything else. Watches are cheap code that run with the sim. The author, which costs money, is called only when one fires.

**Ken's questions, as this design answers them:**
1. *What if the vampire is imprisoned? Cured?* Each is an end the type lists (he can no longer act). Its watch fires, and the author judges how the quest ends and what follows. A cure may itself be a new lead.
2. *Can the player hire someone to impersonate Diana, or to kill the vampire?* Yes, if the sim can represent it: hiring is a verb (pay, then ask), and a stand-in is a person at Diana's bed. The quest doesn't need to foresee the plan. Its watches catch the result: the vampire visits the stand-in, the vampire dies, his wish falls.
3. *Kidnap and hide Diana for a week: is that long enough to discourage him?* A want decays when it is frustrated, at a rate the type sets: the vampire's wish falls each night he can't find her. A week moves it by a known amount, and the watch fires when it reaches 0. The player can find this out (Insight, asking around), so it is decipherable, not a hidden roll.

## Timing

Many Skyrim quests make it seem there is time pressure, but there almost never is, and that is good design: the game is meant to be a festival of side quests (Ken, 6 Dec 2026). So:
- **A quest waits for the player.** Urgency is flavour in what people say. A quest doesn't fail because the player went elsewhere.
- **The world still moves, slowly.** Wants decay or grow at the rates their types set, and a happening's effects play out over days. The author narrates the change when the player returns; it doesn't fail the quest for it.
- **Real time pressure is rare and chosen.** A type may declare a true clock (the Author tests' night vigil, where leaving fails it). The hook must make the clock plain before the player accepts.

## Hooks: how a lead reaches the player

The plain list, kept current, is in `Quest Catalog.md` (Ken, 27 Dec 2026); here is how they work. Since that day a hook is only what happens to the player, and what waits for them is a breadcrumb; this section, written earlier, calls both hooks.

Hooks come in six families. The director picks which leads to hook each day; the actor brings the spoken ones into talk; the sim stages the others.

**Spoken, by an NPC to the player**
1. **In talk:** the actor works a lead into conversation, when it fits.
2. **Answered:** the player asks about something, and the answer is a lead.
3. **Bark:** said in passing, unasked ("Talk to me if you get bored, stranger").
4. **Accost:** a forced conversation, rare. It is reserved for alarm-level urgency and for someone whose office fits, such as the watch asking "Citizen, have you seen anyone enter this residence?"
5. **Plea:** someone runs up, desperate.
6. **Aside:** a merchant while trading, a healer while healing, a teacher while teaching.
7. **Job offer:** at a workplace, from the master.
8. **Deathbed request.**
9. **Challenge:** a duel, a contest, a wager.
10. **Invitation:** a wedding, a funeral, a feast, a rite.
11. **Accusation:** the player is blamed, rightly or not.
12. **Mistaken identity:** someone takes the player for another.

**Staged, so the player witnesses it**
13. **Overheard:** two NPCs talking, or a quarrel through a wall.
14. **Witnessed:** the player sees the theft or the fight happen.
15. **A scene:** a crowd around a body; a house shuttered at noon.
16. **A sound:** a scream at night, digging under the floor.
17. **An ambush:** someone attacks the player, and why is the lead.

**Found, in a thing**
18. **A document:** a diary, a letter, a ledger, a map.
19. **A trail:** blood, footprints, a dropped glove.
20. **A thing out of place:** a key with no lock; a fresh grave.
21. **A body.**

**Sent to the player**
22. **A letter or message**, by a runner.
23. **A summons** from the ruler, the temple or the watch.
24. **A posted notice:** a bounty, a want, a warning.
25. **Someone comes looking for the player,** because of their reputation.

**Missing, noticed by its absence**
26. **Someone isn't where they always are:** the baker isn't at work.
27. **A shop is shut** because its keeper is missing, or an answer is refused ("we don't speak of that").
28. **A light out, a bell not rung:** a routine broken.

**Triggered by the player**
29. **A possession reacts:** the Axe hums near tall things; the lamp flickers near the Lampwardens.
30. **The class notices:** a tinker sees the broken automaton for what it is; a ninja notices the watcher on the roof.
31. **Gossip relayed:** knowledge reaches the player through someone they know.
32. **A companion speaks:** a remark, a worry, a request of their own.
33. **A follow-up:** someone from a finished quest returns.
34. **Entering a place:** a spectacular room, a ruin, a shrine. A companion's "Well, isn't that something!" (Plan.md, phase 10) is this family's cousin.

## The rubric's role now

The rubric's job is to rank which leads the director exposes, and which quest type is drawn for a lead. That is all: it doesn't pre-score written quests. With quests this dynamic it becomes more **"try for this"** (Ken, 6 Dec 2026): aims handed to the author and the director, rather than a score a finished quest must pass.
- It is to be **entirely data, and about half its present size** (Ken, 6 Dec 2026). The model judge goes.
- **Many criteria can't be scored for a broad lead** (Ken). For example, "variety" depends on the type drawn and the cast. So it scores twice:
  - leads, coarsely, on what is known (source, urgency, who is involved, the player's needs, what they carry);
  - the type for a chosen lead, fully.

**Proposed eight criteria:**
1. variety;
2. choice;
3. consequence;
4. people;
5. stakes (from urgency and scope);
6. class fit (strengths plus one stretch);
7. novelty (a new activity or place; unlike their recent quests);
8. relevance (a need, something they carry, someone they know).

**Decided (Ken, 11 Dec 2026):**
- d1. The criteria go to the author as aims (`Rubric.aims`, `Rubric.aimsText`), one per criterion with the same ids, so the director's score and the author's aims can't drift apart; with four more that data can't score: few asks, no chores, the card, invent freely (Backstage). The trial author gets them (`tools/trial.js`, "# Aims").
- d2. The rubric keeps its data scoring, for the director's choice of lead and type.
- d3. Fit covers all 30 Legacies (`Rubric.classes`, checked against `Canon.legacies`), scored against the player's own few (`playerRecord.legacies`) together.
- d4. A quest's editor's pass against the aims: later, once the prepared pack brings an offer's cost down.

## Testing

The automatic playthrough (`tools/quests.js`) can't explore every plan a player might make. So testing is in layers:
1. **Each type's simple paths** play through, as authored quests do now.
2. **Each watch is forced:** the test sets its condition directly (kill the vampire, imprison him, set his wish to 0, move Diana away). It then checks that the watch fires, that the author's answer is valid, and that the quest reaches an end or a valid new stage.
3. **Scenario tests for the edge cases Ken names:** imprison him; cure him; hide Diana for a week; hire a stand-in.
4. **The tables are checked:** every activity is served; every lead kind and happening kind can be placed in a town of typical size; a run of 100 lands near the target shares.

## Model calls: a ledger of tokens and cost

If all this calls the models too often, it must be simplified. So every model call is recorded (Ken, 6 Dec 2026). Every call already goes through one function, `ask()` in `tools/claude.js`, and the live game will go through one too. Each call appends a line to a ledger:
- when, in real time and game time;
- the role: author, actor, director or tool;
- the reason: an offer, a callback (which watch), a conversation turn, a bark;
- the quest and the person, if any;
- the model;
- tokens in, cached, written to cache, and out;
- the cost at API prices.

A tool reports it by role, by reason and by game hour and day, and gives the rate at which each would cost a player per hour of play. A budget per game hour is set, and going over it is a loud warning, never a quiet stop.

## Culture: asks (Ken, 10 Dec 2026)

The kinds of content a world is built from (civilizations, guilds, Legacies, gods, world arcs and the rest), and the lead deck drawn from them, are in vox's `guidance/Axes.md`.

The first trial offer, "The Borrowed Sunrise" (`tools/trial.js`), leaned on about fifteen of Lanternfall's culture concepts, and Ken couldn't follow it without reading the town's history. So the culture a quest may lean on is limited, counted in asks (a test from Eragon's director that good fantasy films keep): each thing the player must take in is one ask.

1. Only what the quest's stakes or solution depend on counts. Flavour is free if the line makes it plain.
2. A concept is learned only by doing a quest that involves it. Hearing people talk of it isn't enough, unless perhaps six times: players need constant repetition. The player's record will track concepts learned.
3. A culture variant makes one ask, never two: a new word for a familiar thing (coinage, kings, mayors; perhaps a short generated list of these), or a new way of being under a plain name. A hat everyone wears to keep away evil spirits is a Spirit Hat, not a Glogsmoder.
4. Global asks are allowed because they are everywhere: the towns are underground, the sun went out.
5. A quest introduces at most one new concept, and teaches it as it goes. The director picks it, by the nudge: concepts the player hasn't learned, and those that planned leads need first.
6. The author is given only the culture the player knows and the concepts it may introduce, not the whole culture.
7. People's records are written in plain terms, or filtered the same way.
8. To try, carefully: Haiku, given only what the player knows, retells the quest's premise; if it can't, the quest fails a gate.
9. Culture generation is constrained: each concept a culture generates is tagged a new word, a new way or global, with a plain name; a culture holds about four ways and a short list of words for familiar things (coin, priest, mayor). Native words may still appear, as flavour nothing depends on. vox's Core Canon holds the global asks. (Skyrim's Falkreath leans on about four local asks, each single.)
10. A town has exactly one theme (Falkreath: the graveyard town), and perhaps a seed arc of its own: under discussion.

Under discussion (Ken, 10 Dec 2026):
- Small ways are capped too: about two superstitions a culture.
- Some of Lanternfall's concepts belong to human culture as a whole. If humans have several factions (cultures), they share that base, and each faction adds only two or three things of its own.
- A town generates its first happening as it is made.
- Secrets: one per person at most, or defined as needed. Dark secrets earn their place because persuasion and intimidation lean on them. (Now, over four towns' 107 adults: 42 have none, 46 one, 19 two or more.)
- The director nudges leads, perhaps from a shuffled deck of leads built from the content axes (gods, peoples, guilds, factions, Legacies, monsters...).
- Organisational levels above the quest: world arcs, factions spanning towns, a town's theme and seed arc.
- No chores (Ken, 10 Dec 2026): only as much of one as it takes to learn a skill or a Way. A need's lead that is only an errand doesn't earn a place.
- A Way (Ken, 10 Dec 2026): local culture formalized, a town's or a people's, and the culture inside an organization too (a guild, a political faction). The unit the culture limits count, and the thing a quest teaches.

## Decided (Ken, 11 Dec 2026): revising generation

1. **Most of "under discussion" above is decided:** about two superstitions; a shared human base of Ways, each human culture adding two or three; a town's first happening (its `opening`); one theme and a seed arc per town; the deck from the axes; the levels above the quest (vox's `guidance/Axes.md`); no chores; Ways formalized (`Canon.wayShape`).
2. **Learning a Way is a kind of card** the deck can deal: a quest whose point is to learn a people's, a guild's or a town's Way. Learning it gives the player something (a Way's `gives`: a door, a person's trust, a skill, a price, a power).
3. **Invented things go Backstage** (Influence.md, "the world is larger than its data"; Ken's word from the Flogue GDD). A quest may invent whatever it needs that the world doesn't yet hold: a hill, a crypt, a sword, a far town. It is not an error. It goes Backstage, with filters (what kind of thing, which layer, near which place, of which people or civilization, which quest needs it), so that world building, when it next makes an area, can tell whether to bring it on stage there. The trial's invented hill was this.
4. **d1** The descriptive culture fields stay; whatever a stranger must learn is a Way. **d2** Code draws the three guilds' roots at random (`Canon.drawGuilds`); the model writes them. **d3** The world and Lanternfall are written anew under the new shapes. **d4** The author gets a prepared pack (the card, the lead, the cast's files, the allowed Ways, the creatures that fit, the verbs) by default; search stays for more. **d5** The shared human Ways are generated, for Ken to cut.
5. **Built:** the new shapes in `canon.js` (the Way, civilizations, guilds, arcs, conflicts, gifts, relics, human Ways; the culture cut to few asks; the town's theme, arc, opening, reach and Ways) and their checks; `--prompt` on both writers, to read what they are given without asking; Generation.md rules 16 to 20. The old world and town fail the new checks, so the sim doesn't load until they are written anew.

## Decided (Ken, 6 Dec 2026)

1. q1: Wants live in the quest.
2. q2: Actors may offer quests the director didn't pick. The risk is the quest maker's intelligence, so the author (the strongest model) makes every quest real.
3. q3: The author is called at once when the player bites, and the talk waits, for now, so we can see it happen.
4. q4: A twist is specified and required unless it becomes moot.
5. q5: The first tables hold one lead kind for each lead source.
6. q6: Casts may be shared. Callbacks cover course correction as well as forward motion.
7. Balance is nudged by a history of the last 100, not dealt from pre-rolled decks.
8. q7 (Ken left it to Claude): a trait is a requirement only when the lead is about the trait itself: a lost faith needs someone who had faith, hidden illiteracy someone who can't read, a hidden fear the fear. Every other trait is a preference.
9. q8: Full discretion for every model to begin with; narrowed only if it fails.
10. q9: Anyone may move a judged want. We'll see how it goes.
11. q10: $6 an hour of play, at API prices (`BUDGET_PER_HOUR`, `tools/claude.js`).

## Built (6 Dec 2026)

- **The ledger** (`tools/claude.js`, `node tools/ledger.js`): every model call appends its role, reason, quest, person, model, tokens (in, cached, written to cache, out), cost and seconds to `.cache/models.jsonl`. A call without a role is the running tool's own, named after its script. When the game's models (author, actor, director) pass $6 in the last hour, it warns loudly; the tools' own calls don't count toward play.
- **The nudge** (`nudge.js`): `Nudge.pick` (a kind from a table, leaning by a history of the last 100) and `Nudge.chance` (a yes or no toward a share of a population).
  - **Affairs** have `share: 0.05` (`mindTables.js`) and are set by the nudge, not the weighted picks. Ten towns of seed 42 and others: nine have exactly one affair (two grown-ups, about 8% of 25: half an affair can't exist), one has none. Before, they ran from 37% of grown-ups down.
  - **Happenings** are chosen by `Nudge.pick`, their history the town's list of happenings.
- **The rubric halved** (`rubric.js`): the eight criteria above, all from data, and three gates (playable, an honest giver, reachable). The model judge is gone.

## Build order (proposed)

1. **This document.** Agree the terms and the shape.
2. **The ledger of model calls**, in `ask()`, with its report. Cheap, and every later step is measured by it.
3. **The nudge:** one module that chooses a kind by target share and history; used for the town's secrets (affairs at 5%) and for happenings.
4. **One lead kind for each lead source,** declared with what it requires and prefers; then the quest-type table, with five types first, the vampire's among them.
5. **The author's offer and watches:** cast, twist, write, set watches; callbacks for forward motion and for course correction; outcomes through the verbs.
6. **Hooks:** the director's daily pick; leads in the context (a small fresh part); barks; accosts.
7. **The rubric halved,** to data only, as aims.
8. **Tests:** forced watches and scenarios.
9. **Then phase 10, live conversation,** using all of it.
