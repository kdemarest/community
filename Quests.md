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
| **Hook** | The moment a lead reaches the player: the way it is introduced. Barks, accosts and talk are kinds of hook (below). |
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

Secrets and happenings are only two of many sources. Each source names what it reads and what lead it gives. Built today (`happenings.js`): happening, secret, conflict, goal, trouble, place, need.

1. **Happenings** to the town, a place or a person (built: 29 kinds).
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

Today, what exists falls out of weighted rolls. Each adult rolls several life events, so a kind's rate depends on every other weight in its table, plus the knots. An affair came out at about 37% of adults, and no one chose that.

Ken, 6 Dec 2026, weighing pre-rolled decks against a history: keep **a history of the last 100 leads**. Where those 100 fail to reflect the distribution we seek, the next choice is made from a table whose probabilities lean toward what is short. Perfect balance isn't required; it is strongly nudged.

**The nudge** (one mechanism, used everywhere a kind is chosen):
- Each kind has a **target share**, a stated number (affair: 5% of married adults; secret debt: 15% of adults; each lead source its share of leads).
- The **history** counts what was chosen recently: the last 100 leads hooked, the last weeks' happenings, the quest types drawn.
- A kind's chance this time is its target share times a **lean**. The lean grows with how far the kind is behind its target and shrinks with how far ahead it is (`lean = max(0.1, 1 + k * (target - seen) / target)`, `k` near 2). A kind far ahead is rarely picked, but never impossible; one far behind is picked often, but not certainly.
- The history is saved with the game, and the tools print each kind's target beside what was seen.

**The same nudge makes the town.** At generation there is no history yet within the town, but the people already rolled are one: rolling them one by one, an affair grows less likely once the town has its 5%, and likelier while it hasn't. So a town of 40 lands near its targets without a dealt deck.

**What a lead needs, and feasibility.** Most lead sources need a **structure**, not traits: a married pair, a workplace, a derelict building, a debt between two households, a child of the right age. Traits rarely decide whether a lead exists; they colour how the people in it act. So a kind of lead declares:
- **requires**: the structure it must have (checked; a kind whose structure the town lacks is not chosen, and the tools say so);
- **prefers**: traits that make it likelier for a person (weights, never requirements). A theft secret prefers the greedy, but may land on an honest man, and then the author writes why he stole once. That is often the better story.

Only a few kinds need traits as a requirement (a lost faith needs someone who had one). Those are listed as such, and few.

**Breadth lives in the tables.** To begin, **one kind of each lead source** (Ken, q5), so the whole chain can be built and seen working end to end. Then breadth: about 40 kinds of secret and 60 of happening, each filed by the activities it feeds, so every activity is served. Coverage is checked from the tables alone.

## Quest types: the distribution

A quest type is a premise with roles, not a path. Each type holds:
- **Roles**, and what each role needs to be cast: Diana (someone the vampire can reach), the vampire (a power or creature that preys at night), the one who asks (someone who cares about Diana).
- **Wants**, as numbers the quest holds (Ken, q1: in the quest, not the mind). For Diana's quest the big two are:
  - **`desireToVisitDiana`**: a judgement. The vampire's actor sets it in conversation, since it is already being called when the player persuades, cows, bribes or bluffs him (Influence.md). Other evaluators may also feed it: the sim's decay each night he is frustrated, the author on a callback.
  - **`abilityToVisitDiana`**: calculated strictly by the sim: he is alive and free, she is somewhere he can reach, nothing wards her.

  Every change is logged with who made it and why, so the player can find out what moves him. A callback fires when either reaches its threshold.
- **Twists**, drawn when the quest is cast. A twist is always **specified and required** unless it becomes moot (Ken, q4): if Diana is already a vampire, that is true in the sim from the start, not a suggestion the author may drop. One that events make moot (the vampire dies before anyone learns Diana wants the visits) is noted as moot. Twists such as:
  - Diana is already turned;
  - Diana wants the visits;
  - Diana is the lure;
  - the asker is the vampire's thrall.
- **Ends**: what counts as the matter being over, stated as watches. For example: the vampire's wish reaches 0, or he can no longer act (dead, imprisoned, cured, gone from the town), or Diana is safe beyond his reach, or Diana is dead.
- **Simple paths**, hard-coded only where cheap: kill the vampire; move Diana to another town. Everything else goes through watches and the author.
- **Activities** it tends to call for, for the rubric and the player's record.

**Distribution is nudged too**, by the history of types drawn, toward target shares, and weighted by the player's record (their class, what they haven't done, what they carry) and by which leads exist.

**A first list of types**, all broad:
1. a visitor in the night;
2. who did it;
3. the feud;
4. the lost one;
5. the stolen thing;
6. the bargain gone wrong;
7. the affliction or curse;
8. the impostor;
9. the debt called in;
10. forbidden love;
11. the thing in the dark nearby;
12. the expedition;
13. the rite or festival;
14. the inheritance;
15. the defector or runaway;
16. the rival for a post;
17. the witness who won't speak;
18. the thing that must be made or mended;
19. the teacher's price;
20. the escort;
21. the siege of one house;
22. the hidden room;
23. the false accusation (against the player, too);
24. the last of something (the last warden, the last seed).

## Quest dynamism: the author is called back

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
4. **The tables are checked:** every activity is served; every kind can be placed in a town of typical size; a run of 100 lands near the target shares.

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
5. q5: The first tables hold one kind of each lead source.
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
4. **One kind of each lead source,** declared with what it requires and prefers; then the quest-type table, with five types first, the vampire's among them.
5. **The author's offer and watches:** cast, twist, write, set watches; callbacks for forward motion and for course correction; outcomes through the verbs.
6. **Hooks:** the director's daily pick; leads in the context (a small fresh part); barks; accosts.
7. **The rubric halved,** to data only, as aims.
8. **Tests:** forced watches and scenarios.
9. **Then phase 10, live conversation,** using all of it.
