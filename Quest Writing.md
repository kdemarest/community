# Quest writing: what makes a quest worth playing

The principles the quest's Author (Opus, `tools/live.js`) works to, agreed with Ken on 17 and 18 December 2026 after a playtest whose quest was weak: it was settled in talk at one gate, its clues meant nothing to the player, no one went anywhere, and its moral core (one person coercing another "for their own good") was dissolved by a compromise instead of being put to the player as a choice.

This file is written to be given to the Author. Its examples come from Skyrim, never from a quest of ours under test (m11). How a live quest runs is in `Quests.md`, "Quest dynamism"; what it is scored on is `rubric.js` (its aims are part of this).

## m1. A plan comes first

Written once, when the player first hears of the quest (o1), and kept hidden from them. It holds:
- **why the player should care** (m2);
- **the happy path:** the one or two routes a player is most likely to take, step by step (an idea from Ultima: one expected way through, or at most two, parting at the crux);
- **the crux** and its endings (m4);
- **where the player goes**, and what the place is (m5);
- **the twist**, about half the time (m6);
- **the items that matter** (m7);
- **the delight:** what the player will remember and keep;
- **its points of no return** (m10).

Each step after follows the plan, adapting to what the player does.

## m2. Why the player should care

Not always a loss. The plan names what is at stake in the world, and what is in it for the player; either can carry a quest (a powerful sword is enough, for a player whose Legacy wants one). If the plan can't say in one line why this player would care, it isn't ready. What Skyrim puts at stake, as a menu, not a limit:
1. **A life:** someone missing, captive or hunted (Missing in Action; Blood on the Ice).
2. **A livelihood or a home:** a shop's prized piece stolen (The Golden Claw), a farm, a trade.
3. **Family and love:** a son brought home, a rival suitor, a marriage.
4. **Honour and name:** a father's sword recovered (Amren's), a disgrace undone.
5. **Justice or revenge:** a killer found; an abused child's wish (Innocence Lost).
6. **The community's safety:** a giant at the gate, a plague, raiders.
7. **The dead's rest:** a haunting laid, a tomb set right (Laid to Rest).
8. **A great object or power:** Dawnbreaker, Wuuthrad, an amulet in pieces.
9. **Knowledge or a mystery:** a forbidden book; lights at a cave no one believes in.
10. **Wealth or a deal:** a horse and a fee (Promises to Keep).
11. **Belonging and rank:** a trial to join, a title, a house.
12. **Curiosity alone:** a locked door, a voice behind it.

## m3. Leads a five-year-old couldn't miss

Every step leaves the player a lead they can follow: a person or a place, by name, said outright by whoever gives it. A clue says what it means, or someone at hand can ("a covered lantern" means nothing until someone says only the walk-guards carry them). Each step also writes one line for the player's quest log ("Ask the miller what she saw"). Obvious to begin with; it may be loosened later.

## m4. A crux whose ending lasts

One choice that matters, with two or three endings that feel like the player made them (Skyrim: the hunted woman or her pursuers; the old chief or the usurpers). The quest's central conflict is put to the player as that choice, never dissolved by a compromise that makes it go away. What the player chose stays true after: a betrayal is remembered by the betrayed, their kin and whoever they tell, and changes later quests and prices. Skyrim's optional betrayal in Promises to Keep has no consequence; ours does, because minds keep memories and feelings.

## m5. The player goes somewhere

Travel and exploration are part of the happy path. The Author says what the place is at a high level, choosing a place the world has or making a new one; vox builds it, and in the talk simulator a visit is narrated. The plan answers these, the first two always, the rest where they matter, so as not to narrow what can be built:
1. **Existing or new?** A place the world has, or a new one with its name.
2. **What was it for, and what is it now?** A crypt, a mine, a cistern, a temple; now a lair, a ruin.
3. **Who built it, and who is there now?**
4. **Its condition:** kept, ruined, flooded, burned, sealed.
5. **Light, air and sound:** what you see, hear and smell first.
6. **The mood,** in a few words: dread, grief, wonder, rot, holiness.
7. **Its creatures:** one set of enemies (vox's creatures, or people), and how they act: guard, hunt, hide, flee.
8. **The boss at the end:** who, why they are there, what they hold.
9. **What exploring reveals:** one to three discoveries and where (a corpse's journal, a mural, the twist's evidence; outside towns, the dead leave writing).
10. **What the player carries out:** the quest's item, and any reward lying there.
11. **Size:** small, medium or large.
12. **The way there:** who knows it, and how long it takes.
13. **Anything else** it should be.

Questions 2 to 4 and the light are vox's area recipe (area kind, builders' and dwellers' style, condition, setting), so the answers go across.

## m6. A twist, about half the time

What the player finds out that changes how they see the quest: a surface trouble hides a deeper one (a fire, then a vampire plot).

## m7. Items carry the story

An obligation, a debt, evidence, ownership: each is a thing the player can carry, show or destroy (Frost's lineage papers, in Promises to Keep). An item a quest turns on is probably special. (On trial: kept if it serves.)

## m8. Rewards are earned by the path

A reward comes from what the player did, and may lie where the quest goes as well as be handed over. A fudge (talking Louis into giving up the horse he paid for) is allowed rarely, never as the plan.

## m9. The card is a minimum

A quest's card lists the roles it needs; the Author may add people, things and places whenever the story needs them (someone from outside who comes to town, a contract, a new place).

## m10. Divergence, and points of no return

Each step the Author asks whether the player is still on a path the plan foresaw. First it makes reasonable efforts to steer them back through the world (the giver asks again, a new lead appears, things get worse). If the player has clearly chosen another way, it rewrites the rest of the plan to follow them, consistent with everything said, seen, given or killed so far, keeping a crux, and keeping the stakes or finding new ones; it says in one line why it replanned.

Time alone is never divergence: a player who carries the quest's item for a game year has not left the quest, which waits for them (o2: no deadlines). And some moments are points of no return, after which the quest never counts as diverged in what they settled: the quest's item obtained, the crux chosen, the boss dead. The plan names them; past one, only what is still open can be replanned.

## m11. General, and tested on new quests

These principles stay general: examples come from elsewhere (Skyrim here), never from a quest under test, or the test only shows the model can rephrase what it was told.

## m12. Tight: every step moves it on

A small quest is about six to eight steps, from first hearing to the end. Every step changes something: no event staged twice (one gathering, one ceremony, one dawn), no step that only sends the player to tell someone what they already know, and after the crux the end comes within a step or two. Several things handed over at once are one step, not one each. (Ken, 18 Dec 2026.)

## m13. Few new customs, said plainly

At most two of the culture's customs, words or beliefs that the player hasn't met may matter to a quest, and each is explained plainly the first time it matters, by someone who would. Everything else is said in plain words: "at dawn", not the culture's own name for that hour. The quest log is always plain. (Ken, 18 Dec 2026.)

## m14. The player is there for what matters

What the player should see (a confession, a shout, a fight) happens when they are there, never offstage between steps; and what a step says has happened, everyone in it knows. (Ken, 18 Dec 2026.)

## m15. For now, killing ends a fight

Every foe can be beaten by killing them: no quest's only way on is talking a foe down or subduing them, since the game can report only a kill yet. Talking and subduing may still be ways through beside it. A new creature, none of the game's, is allowed but rare. (Ken, 21 Dec 2026, vox's rule 3 and vc3; this comes out when the game reports subduing.)

## Testing a quest

- **A new card often.** A quest may be replayed a few times, but whoever tests it is soon poisoned by knowing it; a freshly drawn card tests the whole chain.
- **Blind.** The tester plays as a player: from what people say and the quest log only, never the Author's plan or steps. The talk simulator's test mode hides them from its menu and its log, and the tester doesn't read its journal until the run is done.
- **Play as a player would:** take the bait the quest offers, go where it points, choose at the crux; don't settle it in talk.
- **Report** what was fun, what was confusing and what broke, then the plan, read only after.

## Decided as defaults (Ken may change them)

- **o1.** The plan is written when the player first hears of the quest, so it can fit what they are and carry.
- **o2.** No deadlines for now: the stakes are real, but the quest waits (`rubric.js`: "Urgency is flavour, never a deadline").
- **o3.** The same Author judges divergence, as it reads the whole history.
- **o4.** A plan is checked by code for its parts (why care, a path, a crux with two or more endings, a place, leads), not scored.
- **o5.** Tests draw a fresh card.

## Built (18 December 2026), and what isn't yet

- **The plan:** `tools/questPlan.js` writes it to `Canon.questPlanShape` (canon.js), its parts checked by code (o4). Given this file's m1 to m14, the aims (`rubric.js`), the card and its story, the world's places, vox's creatures, the culture, the town and its people.
- **The log, in `plans/`** (tracked; Ken: "having a log of these things over time as we amend our rules and guidelines"): one folder a plan, `plans/<date>-card<N>-<type>/`, never written over. `prompt.md` is exactly what the Author was sent for the plan; `plan.md` and `plan.json` are what it made; `steps-system.md` and `steps.md` are each step's prompt and answer in play; `replan-step<N>.md` is a plan rewritten at a step.
- **The steps follow it** (`tools/live.js`): each step is given the plan, these principles and the aims; writes the quest log's line (`log`); acts in the world only through verbs, as any caller does (`does`: `make` a thing, `makePerson` someone from outside, in town or where the quest goes, `makeTome` a reward; z1, z2); says who plays which part (`cast`); and may rewrite the plan (`replan`, m10).
- **Blind testing:** `node tools/serve.js start --blind --plan plans/<folder>`. The menu shows only the quests begun and their log lines: no titles, roles, starred quest places or quest marks on things. The server's log prints each step's log line only.
- **Fresh cards:** for now a card of the town's eight that hasn't been played, chosen at random, unread by the tester. Drawing new cards on a built town is not built: today a town's cards are drawn and given their stories when the town is made (`tools/canon.js`).
- **Not built:** points of no return are kept only by the Author's judgement (nothing checks them); undoing a turn doesn't take back a replan.
