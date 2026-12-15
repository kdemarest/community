# NPC Minds: talk, quests, and Claude as the mind

This is a design discussion with Ken, begun 3 December 2026. It covers people in vox's towns:
- the social simulation from community;
- talk and quests on Skyrim's model;
- Claude as the mind behind each person.

It lives in community for now, beside the code it builds on, and moves to vox with the port. Nothing here is built yet.

## Where this started

- The code review (`REVIEW.md`) found that community's quest runtime never ran. It froze on its first frame (`Script.Command.findSpec`). The July 2020 version (`5b2c088`) does run: I talked to a villager in Ocular and was offered the cinnamon fetch quest.
- **Decided (Ken, 3 Dec 2026):**
  - d1: keep HEAD, keep the quest data and the validator, and rewrite only the runtime, with the old version as the working reference.
  - d2: the old question-and-answer small talk becomes data the new runtime runs.
  - d3: vox's quests will be original, not Skyrim's ("we just aren't there yet").
- **How Skyrim does it, against what community has.**
  - Skyrim's quest is a container of separate records:
    - aliases: a cast, filled by conditions, leasing behavior onto whoever fills them;
    - sticky numbered stages;
    - objectives with map markers;
    - dialogue as a pool of condition-gated lines;
    - scenes and AI packages for anything that takes time.
  - Community writes quests as screenplays: one imperative script per event, with `ask` and `await` in the middle. That makes the runtime a coroutine engine, which is the part that was never finished and the hardest to save.
  - The July version was Skyrim-shaped:
    - `Q`/`A` = topic/info;
    - `Advance`/`Revert` = stage transitions;
    - `Mark`/`Journal` = objectives.
  - Proposed: keep the screenplay syntax where it reads well, and compile it into Skyrim's pieces.
- **Ken's observation, and why sticky stages matter:** "one can satisfy a quest condition right in the middle of what a casual observer might consider a pure sequence, so it could be quite important to jump ahead statelessly."
  - A stage is a fact about the world ("the player has the lamp"), not a position in a script. So anything can complete it at any time: the sim, the player, or a live conversation.
  - This matters even more once a person's talk is live (below), because a conversation can go anywhere.

## The idea (Ken, 3 Dec 2026)

> I'm considering using my Claude subscription, at an appropriate intelligence level, along with various context files. Human relationships, jobs, etc. would spring from the code we import from the Community project. We would tint it with a touch of RimWorld. Moment to moment the character(s) would ride on what the AI configured them to be and do, but in conversation the AI would be "live", and also at times the character was configured to "check in" with AI.

His big contexts, after Aripog's experiments:
- Who am I?
- Who is the player?
- What is my social context?
- Where are we now, and what is around us?
- What is the status of nearby creatures and objects?
- What quest are we on?

## 1. Three authorities

The design rests on saying who owns what. Each kind of truth has one owner, and nothing else may write it.

| Owner | Owns | Never does |
|---|---|---|
| **The sim** (community's code, in vox) | Bodies, places, the clock, needs, jobs, production, family trees, households, ownership, money, opinions and thoughts as numbers, quest stages, every roll of the dice (seeded) | Speak, interpret, or invent |
| **The mind** (Claude) | Voice; what a person makes of things; which allowed action they take; their plans for the day (as data); new memories and thoughts (within bounds); content made from templates | Change a fact directly. Every effect is a request the sim checks and carries out, or refuses loudly. |
| **The author** (Ken) | The world bible, the cultures, the list of verbs, authored quests and quest templates, the rules the mind must keep | — |

Why: if the mind could write facts, a player could talk a shopkeeper into anything, and two minds could disagree about who is married to whom.
- Every effect goes through the same verbs as authored quests, checked by the same validator (section 7). So the mind can play a person, but can't break the world.
- Persuasion and bargaining are rolls the mind *asks for* (`persuade`, `haggle`). The sim makes them, from skills and opinion, with the game's seeded dice.

## 2. A person: what the sim keeps

Community already has most of this. RimWorld supplies the tint: a person's mood is the sum of their thoughts, and their opinion of someone has reasons.

**From community:**
- name, entity kind (man, elf or dwarf), age, gender;
- job and skill;
- household and home;
- family: parents, spouse, children and twins, through `createRelatedness`;
- the daily activity string (24 characters, one per hour);
- needs, through the aspects (food, water, morale, wellbeing).

**From RimWorld:**
- **Thoughts:** small memories with a valence, a reason and a duration. "My brother died −20, 30 days". "Ate a fine meal +5, 1 day". "The stranger comforted me +8, 5 days". Mood is their sum, plus needs.
  - Thoughts are the bridge to the mind: compact, salient, with their reasons.
  - The mind reads them, and after a conversation it may add one, within bounds.
- **Opinions:** of each person known, −100 to 100, as a sum of social thoughts with reasons. "Stole from my stall −30". "Chatted pleasantly +3 ×4".
- **Traits** (greedy, kind, gossip, pious, coward…) and a backstory (a childhood and an adulthood). These shape the voice and the rolls.
- **Breaking points:** at very low mood a person does something (drinks, sulks, lashes out). The sim decides that it happens; the mind decides how it shows.

**Knowledge:** what this person knows, as opposed to what is true.
- Facts carry who knows them.
- The sim spreads them through social interactions: gossip, as Dwarf Fortress does with rumors.
- A person's context is built from their own knowledge only, so nobody is omniscient. The baker doesn't know the player robbed the tomb unless someone saw it or told her.
- Section 12 has the details: scopes, asking, and spreading.

## 3. The context: Ken's six questions as layers

Every call to the mind is built fresh from the sim, from that person's point of view, in layers. The layers run from most stable to most volatile, because prompt caching reuses the longest unchanged prefix: the stable layers are paid for once and then read cheaply.

| Layer | Answers | Changes | Rough size |
|---|---|---|---|
| L0 World | The setting, the tone, how people speak, the verbs and their rules | Rarely (the author) | 2–4k tokens |
| L1 Place | This town's culture, customs, history and recent happenings | Per town, per day | 1–2k |
| L2 Self | *Who am I?* Entity kind, age, job, traits, backstory, values, how I talk, a few sample lines in my voice | Rarely | 0.5–1k |
| L3 Social | *What is my social context?* Household, family, the people I know and my opinion of each (with reasons), my standing in town | Slowly | 0.5–1k |
| L4 Memory | Thoughts, recent events, past talks with the player, summarized | Per event | 0.5–1k |
| L5 Now | *Where are we, and what is around us?* The hour, the place, what I'm doing, my needs and mood. *Nearby creatures and objects* and their state. *Who is the player* (to me). *What quest are we on* (my part in it). | Every call | 0.5–1k |

That is 5–10k tokens a call, most of it cached.

**Who is the player?** The player is a person in the sim like any other. Community's player has no household today, which is review item B2. In each person's context the player is only what that person knows:
- "a stranger, an elf, armed, arrived yesterday";
- later, "the one who found Mona's cinnamon; I like them (+15)".

Reputation is opinions and gossip, not a global number.

**What quest are we on?** This is the person's part, in Skyrim's terms:
- the alias they fill ("you are the giver");
- the stages done;
- the beats they must get across ("the cinnamon is at Imogen's");
- what they may not do ("don't reveal the hideout before stage 30, or unless persuaded").

## 4. Riding and checking in

Most of a person's life runs without the mind. The mind writes a **plan**, and the sim plays it out cheaply and deterministically until something calls for the mind again.

**A plan** is data the sim can play:
- the day's activity string, as an override of the habit (a lease, as Skyrim's packages are);
- what they're after today (a goal or two, in the sim's terms: buy flour, visit sister, avoid the guard);
- lines written ahead: a greeting for the player by opinion band, idle remarks, a line about each current worry;
- what to raise if the player comes by;
- when to check in again.

**Check-ins come on events, not on a timer:**
- the plan has run out;
- something salient happened: a death, a theft, a quest stage, a breaking point;
- the player is approaching after a long absence, so the mind can warm up before the conversation;
- the town's dawn.

**The town's dawn call (the director).**
- Once a game day (48 real minutes), one call plans the whole town. It takes all 20 people's L2–L5 and the day's happenings, and returns 20 plans.
- It's like RimWorld's storyteller, and like the daily plan in Stanford's Generative Agents.
- It's cheaper than 20 calls, and it lets the town's plans fit together: two people agree to meet.

**Lines written ahead hide the wait.** When the player walks up, the person speaks a pre-written greeting at once, while the live mind starts the conversation.

## 5. Live conversation

In conversation the mind is live. Each turn it gets the layers plus the conversation so far, and returns:
- **what the person says;**
- **actions**, as verb calls the sim checks:
  - `give`, `take`, `offerTrade`;
  - `setStage` (only among stages this quest allows here, and only when their conditions hold);
  - `offerQuest` (from the templates allowed);
  - `persuade`/`haggle`, which ask for a roll;
  - `remember` (a thought, with bounds on its size);
  - `opinion` (a change, with a cap per conversation);
  - `follow`/`lead`, `endTalk`;
- **three suggested replies for the player,** as Skyrim's menu, because typing on a phone is slow. Free typing is always there too.

A refused action goes back to the mind, with the reason, in the same turn: "give: you don't have the lamp".

**After a conversation,** the mind writes one or two sentences of memory and any thoughts. Old memories are summarized now and then, as Generative Agents' "reflection" does. That keeps L4 small for good.

## 6. Quests in this world

- **Authored quests:** Ken's language, compiled to Skyrim's pieces, with sticky stages. A live conversation can complete a stage the moment its condition holds, which is Ken's "jump ahead statelessly".
- **Emergent quests** come from the sim's problems: a shortage, a feud, a sickness, a disappearance (RimWorld's incidents, Aripog's Happenings).
  - A template names the shape: the aliases, the stages and the verbs.
  - The mind fills it in: who, why, the lines.
  - **The validator checks what the mind made**, as it checks Ken's quests, and a refusal goes back to the mind with the error. This is the validator's best use.
- **Quest people in conversation:** the beats and constraints in L5 tell the mind what must be conveyed and what must stay hidden, while it speaks freely around them.

## 7. One registry of verbs

The quest runtime's verbs, the mind's tools and the sim's actions should be **one table**. It holds each verb's arguments, where it is allowed and its effect, and is read by:
- the quest validator;
- the quest runtime;
- the schema of the mind's tools;
- the sim, which carries the verbs out.

A verb then can't exist in one and not the others, which is exactly how the current quest.js broke. vox adds its own verbs (open a door, guard, flee) to the same table.

## 8. Plumbing: the subscription, models, and speed

**Through the subscription:**
- A small local bridge, like Lens's (`lens/bridge/server.js` runs `claude -p` with stream-json both ways), runs Claude Code under Ken's own login.
- vox's page asks it over localhost.
- Claude Code's own tools are turned off, and the game's prompt takes the place of its own (check the flags when building).
- Prefer a fresh call per turn, with the transcript owned and saved by the game, over long-lived sessions. It is sturdier, it survives a reload, and the cache keeps it cheap.

**Cautions about the subscription:**
1. **It is shared.** NPC talk spends the same usage limits as Ken's coding Claudes and Lens Claude, so a long evening of play could leave none for work.
2. **It is for Ken's own play.** It runs on his phone, under his login, through Claude Code. If anyone else ever plays, the game has to use an API key. Check Anthropic's current terms before relying on the subscription in a game.
3. **The phone's memory:** a bridge process costs memory, as Lens Claude's does, so it should sleep when idle, as Lens Claude does.

**Models by role** (the current ones, December 2026):
- **Haiku 5.5:** check-ins of routine, memory summaries, barks.
- **Sonnet 5.5, low effort:** live conversation.
- **Sonnet 5.5 or Opus 5.5:** the town's dawn call, and emergent quests.
- **Opus 5.5:** authoring help offline (cultures, templates).

**What it would cost through the API** (approximate, at the API's list prices; through the subscription it is usage, not money):
- A 10-turn conversation with an 8k-token context on Sonnet 5.5: about $0.04. On Haiku 5.5: well under $0.01.
- A town's dawn call on Sonnet 5.5: roughly $0.15. One game day is 48 minutes, so that's about $0.20 an hour of play.

**Loud, not silent.**
- When the bridge is down or a limit is hit, the person says so, as a visible notice naming the cause and what to run. They don't fall back silently to canned talk.
- Offline mode (Ken, q6) is deliberate and says it's on: every quest is complete without the mind (section 17).

## 9. Seeds, saves and tests

- The mind's answers can't be repeated, so **they are recorded**. Plans, thoughts, generated lines and quest instances become saved data, and loading a game never calls the mind again for what was already decided. The sim stays seeded and repeatable around them.
- **Test Boxes with a recorded mind:** a box can play a person from a fixture of recorded answers. Talk then runs in Node in a moment, like vox's other boxes, with no calls. A separate run with the live mind checks the prompts.

## 10. What Aripog gives

Aripog (May 2023, OpenAI GPT-3.5, about 4k tokens of context) was a chain of "recipes":
- World, then Region, Sentient race, Culture, Legends and Customs, then Settlement, Happening and AdventureScape.
- Each recipe fills a JSON template from the layers above it.

The pieces this design can use:
- **The chain itself** is how L0 and L1 get made: once per town, seeded by the town, saved as data, and reviewed by Ken.
- **Its world is vox's world.** The sun was lost, the surface froze, and people fled into caverns with cities and ecosystems. vox's towns in caverns with a magic sun fit it exactly.
- **Happenings** (raid, shortage, feud, festival, trial, disappearance…) are the seeds of emergent quests and the director's news.
- **Its Activity list** sits beside community's habit activities.
- **Its Extraction recipe:** prose first, then structured lists. Now: ask for structure directly, and validate it.
- **What has changed since:** 1M-token contexts and prompt caching make the layered context practical. Aripog's 4k budget made it impossible.

## 11. Ken's answers and feedback (3 Dec 2026, second round)

- **q1, the player's origin:** a conversation between the player and Claude, as in Ken's best TTRPG experiences, where real thought went into each character's origin and background. Those stories feed back into world facts. See Session zero, below.
- **q2:**
  - up to three suggested replies;
  - a **Change topic** button;
  - a box to type in.
- **q3:** "for now fewer limits, not more, and then we can respond to the chaos that ensues." So:
  - there are no caps on how far one conversation moves opinions, and the mind may start quests.
  - What stays is the sim's ownership of facts. It isn't a limit on what the mind may do, only on how it does it: through verbs, all recorded. That's what makes the chaos visible and fixable.
- **q4:**
  - People talk to each other, scripted from structured data.
  - Information spreads through social circles (families, workmates, friends) over time, and the sim keeps track of it. See Knowledge, below.
- **q5:**
  - Opus, probably, for key people.
  - Try **parallel minds:** the same context to two or three models or prompts, with Opus (and Ken) comparing the answers. See Comparing minds, below.
- **q6:** there is an offline mode. **Every quest given carries enough writing and enough state machine to reach completion without the mind.** So a quest the mind makes is complete data, playable offline, and the live mind is a voice on top of it, never a crutch. The validator checks this.
- **New: notes from the mind** to Ken and the building Claude, above all when it wanted to do something the game couldn't let it do. See Notes, below.
- **New: knowing when to ask.** The mind must know when it may ask for more information. It must be able to query many more facts, or be given a great deal up front, down to the culture's word for money and its units of measure. Who knows what must be decided: everyone knows about the miners trapped in the nearby mine, but who knows that the wizard in the tower is taking children, or that Martha has chronic digestive trouble?
- **New: the mind may create new functions,** within limits, "in this way organically improving the engine". See New behaviors, below.

## 12. Knowledge: who knows what, and asking

**Every fact has a scope** that says who knows it:

| Scope | Known by | Example |
|---|---|---|
| world | everyone in the world, as the lexicon | the word for money, the units, the calendar, oaths, the lost sun |
| town | everyone in town | the miners trapped in the mine nearby, tomorrow's festival |
| circle | a household, a workplace, friends, a faith | Martha's digestive trouble: her household, the healer, her close friends |
| holders | named people only | the wizard is taking children: the wizard, and the boy who escaped |
| self | one person | what Martha really thinks of her son-in-law |

**What goes up front, and what is asked for:**
- **Up front, every call:**
  - the world's lexicon and the town's widely known facts, in the cached layers (L0, L1);
  - this person's circles' facts, in L3 and L4;
  - what's around them, in L5.

  This is generous: a town's bible of tens of thousands of tokens is fine, once cached.
- **Asked for:** the mind gets a `recall(about)` tool, for a person, place, thing or topic. The sim answers with what *this person* knows of it, filtered by scope, and says plainly when they know nothing.
- **The rule the mind follows:** before stating a fact it wasn't given, it recalls. If the person doesn't know, they don't know. They may guess or pass on a rumor, said as a guess.
- **Inventing small facts.** Where the world has nothing (Martha's favorite food, the name of her first dog), the mind may invent, but only through `establish(fact, scope)`, which makes the fact canon from then on. So the world grows consistent rather than contradictory, the way TTRPG backstories feed back into the world.
- **Gaps get noted.** A recall the world can't answer at all ("what do people here call a mile?") is a gap in the world bible. It's logged as a note for Ken and the building Claude, not silently invented.

**Spreading (q4):**
- People talk to each other in scripted interactions: chitchat, gossip, deep talk, argument, comfort. RimWorld makes these from structured data.
- An interaction between people who share a circle may pass on a fact both could hold. How likely that is depends on how juicy the fact is, their opinion of each other, and traits (a gossip spreads more, the discreet less). A secret spreads slowly, and a holder may refuse to tell.
- The sim keeps track of who learned what, from whom, and when.
- A fact can also be corrected ("the miners got out") or fade, so a rumor can retract as well as spread.
- What people say aloud near the player is the same interaction, voiced from lines written ahead.

## 13. Notes from the mind

The mind has a tool that is never refused: `note(to, kind, text)`. It writes to a journal Ken and the building Claude read. The note kinds:
- **blocked:** it wanted an action no verb allows, or a verb refused something it thought reasonable ("I wanted to bar the door against the player; there's no verb to lock a door from inside").
- **gap:** the world couldn't answer something it needed.
- **idea:** something that would make this person or place better.
- **wish:** a new verb or behavior it would use.

Every refused verb is also logged automatically, with the request and the reason, so nothing the mind tried and failed goes unseen. Each note carries the game, the day and hour, the person, and a pointer to the recorded context that produced it, so whoever reads it can see exactly what the mind saw.

The building Claude reads the journal as a backlog, grouped by verb and by gap, and proposes the work to Ken.

## 14. New behaviors, within limits

There are three tiers, from safe and immediate to powerful and reviewed:
1. **Composed behaviors (live).** The mind may define a new named behavior as a sequence of existing verbs, in the quest language: "teach the player to fish", "close the shop for mourning". It is validated like any quest, recorded, used at once, and reusable by other minds. This is "creating new functions" within the verbs the engine has.
2. **New verbs (reviewed).** When composition isn't enough, the mind writes a wish note: the verb, its arguments, what it should do, and the case that needed it. The building Claude implements it properly in the registry, with tests, Ken agrees, and the next build has it. This is the organic improvement of the engine: the minds find what's missing, and the builders add it.
3. **Live code (later, maybe).** A mind writes a small function that runs sandboxed, with only the verbs and reads as its world, and is recorded so saves still replay. This is powerful, and the riskiest for determinism and debugging. It is best tried after tiers 1 and 2 show what is actually wanted.

Composed behaviors that get used a lot are candidates to become real verbs, so the engine grows where play pushes it.

## 15. Session zero: the player's origin

Before play, the player talks with Claude as a game master (a separate role from any person's mind), about who they are:
- where they come from and what they did;
- family, debts, enemies;
- what they want.

What comes out is checked and recorded as canon:
- facts with scopes ("my aunt Ilse keeps the inn in Fenwick": town scope there);
- people who now exist (Ilse, who knows and remembers the player);
- perhaps a quest seed (the debt).

So the player arrives already woven into the world. A town where they have kin treats them differently from one where they're a stranger.

## 16. Comparing minds (q5)

- Every live call is recorded: its context and its answer. That makes comparison natural. Replay the same recorded context to two or three models or prompts (Haiku, Sonnet and Opus; or two prompt versions), and have Opus judge them side by side against a short rubric: in character, consistent with the facts, interesting, right length.
- **Ken judges too.** A page shows the answers side by side for him to pick, and his picks become the test set the prompts are tuned against.
- **In play,** a dev mode could show two answers and let Ken choose which the person says. Through the subscription this doubles or triples usage, so it's best kept as a mode, not the default.

## 17. Offline completeness (q6)

- A quest the mind creates must be complete before it is given:
  - every stage;
  - the lines each alias needs at each stage;
  - fallback lines for topics a player might raise;
  - the state machine to reach every ending.
- The validator checks that the quest is completable offline: every stage reachable, every alias with lines wherever the player can meet it.
- Offline, people speak their written lines and chosen topics, and the game says plainly that the mind is offline. Online, the mind voices the same quest freely, and can still complete stages early (sticky stages), but the quest never depends on it.

## 18. Decided, third round (Ken, 3 Dec 2026)

- **q7:** the notes go in a local journal.
- **q8:** agreed. Put the whole town's facts up front, measure, and only then add more asking.
- **q9:** session zero is its own page, before play, for now.
- **The plan:**
  - Community gets refined to a certain level first, starting with basic debugging. Ken gave "plenty of latitude to create an AI-friendly quest system and activity system and habits and schedule system".
  - Then the real work moves into vox.

**Notes carry everything.**
- Every note bundles the whole context that was fed to that mind at that moment, plus snippets of the world around it. Notes get huge, but without that nothing can be evaluated.
- To keep them storable, the layers are kept once each by their hash, so a hundred notes from one town share one copy of its bible.
- **Ken's own `/note`:** typed in the conversation's box, it makes the same bundle, along with the answer he's noting. He uses it when a mind gives a disappointing answer. Those notes are the start of the test set in section 16.

**JavaScript is the query language** (Ken: "I'm pretty sure it isn't SQL"):
- The mind writes a small JavaScript function against a strong, documented API. It orders the sim to load and run it, through one standard entry point.
- Ken's example, "I am the healer and have lived here 25 years: give me all the medical issues of all the people who would have seen me", becomes a short function over people, visits and facts.
- **The function runs as the person.** The world it is handed shows only what that person knows (section 12's scopes). So a query can be as clever as it likes and still never leak what the healer couldn't know.
  - The building Claude, and Ken's debugging, get an all-knowing handle instead.
- **The same entry point carries actions.** A function may call verbs, which the sim checks as always. That is the live-code tier of New behaviors (section 14), arriving early through queries.
- It runs sandboxed (no DOM, no network, a time limit), and is recorded with what it returned, as every call is.

**Teach nothing the mind already knows** (Ken: Claude Code doesn't explain Linux to Claude in its prompt). Every verb and every system needs explaining to the mind, and that's a lot of tokens. So design each system on one the model already knows from its training, and use its names:
- **JavaScript** for queries and composed behaviors.
- **Skyrim's Creation Kit:**
  - for quests: Quest, Alias, Stage, Objective;
  - for dialogue: Topic, Info, Conditions such as `GetStage` and `GetIsID`;
  - for schedules: AI packages (Sandbox, Travel, Sleep, Eat, each with a time window), and Scenes.
- **RimWorld:** for needs, thoughts and mood, traits, backstories, social interactions and opinions.
- **TypeScript declarations** (a `.d.ts` file) to document the API. They're compact, exact, and read fluently by the model.
- **Help on demand.** Anything still not known goes in a manual the mind reads when it needs it, with a `help(topic)` tool, as Claude Code's skills do. It does not go in every prompt.

These are mechanisms and vocabulary only. vox's content stays its own (d3).

**What a mind is, formally.** Ken's list, against what community has:

| Part | What it is | In community today |
|---|---|---|
| Habits | the daily schedule: which activity, where, when | Skyrim-style packages with time windows, by job (`routine.js`, phase 4); goTo overrides them |
| Behaviors | named sequences of verbs (section 14) | quest commands, partly |
| Knowledge | facts with scopes (section 12) | none |
| Relationships | family, household, work, friends | family and household (`createRelatedness`, `household.js`); rolled life events with others make the rest, with reasons, on both sides (`generate.js`, phase 6) |
| Opinions | of each person known, with reasons | of people: the relationships (m10); of topics (the faith, taxes, strangers): stances seeded from traits and values (phase 6) |
| Quirks | traits that bend choices and rolls | traits (36) and quirks rolled from `mindTables.js` (phase 6); they don't bend rolls yet |
| Speech | how they talk, in three layers (below) | region and culture in the canon (`canonData.js`); individual tics rolled; three sample lines each, written once (`tools/prose.js`) |

**Speech has three layers:**
1. **Region:** an accent or drawl, such as a Southern drawl, written as spelling and rhythm.
2. **Culture:** idioms, oaths, forms of address, the word for money, the units of measure.
3. **The individual:** someone autistic who speaks overly formally, a stammer, a pet phrase, a verbal tic.

Each layer is a short profile with sample lines. The mind gets all three and blends them.

## 19. A first path (replaced by Plan.md, 3 Dec 2026)

1. Clean community, per the review: asserts that throw, seeded randomness, and the model separated from the page.
2. Build the verb registry. Rewrite the quest runtime on it, with sticky stages, scenes and leases (d1, d2).
3. Add thoughts, opinions, traits and knowledge to community's Person.
4. Write the context builder: L0–L5 from the sim, for one person, printed in Node so Ken can read exactly what the mind would see.
5. Build the bridge and one live conversation in community's page. Then the dawn call. Then recorded minds in tests.
6. Port to vox's town.

## 20. Decided, fourth round (Ken, 3 Dec 2026)

- **d1, quests in JavaScript, shaped like Skyrim's.** A quest is a JS object. Its stages carry conditions written as plain functions over the world (`when: w => w.has('player','ropeLadder')`), and stages stick. On any change, the quest jumps to the highest stage whose condition holds. Skyrim gives the ideas and the names (stages, objectives, aliases, packages), which every model already knows. JavaScript gives the syntax, which every model knows best. Only the verbs are new, in one typed file. The old quest data gets translated, and the validator grows into an automatic playthrough.
- **d2, packages instead of schedule strings.** `'......mEwwwwEswwwvEssrr.'` goes. Models count character positions badly and would put work at the wrong hour without noticing. Daily routines become Skyrim-style packages: `{ from: 6, to: 12, do: 'work', at: 'venue', unless: ... }`.
- **d3, a test suite that measures what models already know, before we build on it.** Fixed briefs and scenes go to each candidate model with the typed verb file and one example. We count the errors, and Opus and Ken judge the quality. The suite runs again whenever the verb file or the context format changes.
  - **It feeds minds the situations vox will give them, synthesized now.** Some examples: an angry bear two meters from the player; the player naked; a dungeon with seven traps in three rooms and 40 blocks; a vast hall where undead can be heard groaning.
  - **Raw facts pass through the person's perception.** A rogue notices the density of traps; a farmer only notices that it's dangerous. The context carries what this person noticed, not everything vox knows.
- **d4, two AI jobs.**
  - **The author** writes quests, minds and verbs offline, like Claude Code: Opus, a large context, the typed verbs, a few complete example quests, the validator's errors and the automatic playthrough.
  - **The actor** is an NPC in the moment: a faster model, its own context, about 15 verbs as tools. It never writes quests live. It proposes them with `note()`, and the author makes them real.

## 21. Decided, fifth round (Ken, 3 Dec 2026)

- **Every part of the context (c) and the mind (m) is tagged with who writes it:** the sim (facts), vox (the situation), the author (canon, the starting mind) or the actor (subjective notes: beliefs, thoughts, opinions, plans, memory). The actor never writes a fact. At the end of a conversation, one call compresses its notes.
- **Two more parts of a mind:** m24 Possessions (what they own and carry) and m25 Home (where they live and with whom).
- **m15 Goals, as aspirations** (Ken, 15 Dec 2026, p4): the first goal is what they want most, and the actor is told so ("most of all"). Some are the game's: join one of the world's guilds, give up drink (for one whose day has drinking), take up other work their settlement has, and, for one adult in eight, going adventuring with someone bold (`MindTables.followerGoals`), so the actor offers to come along. A goal the sim can tell has come true says so (`MindTables.goals`, `met`: married, holding an office, in the guild, drink given up, the new work taken up), checked after each act (`Verbs.call`): it is remembered ("What you wanted came true: to ..."), and another is drawn in its place, as they are now (`Generate.goalsMet`). Others are judged in talk, and changed there (`changeMind`).
- **m26 Fear** (Ken, 15 Dec 2026: "no point in having fears if the player never experiences" them; "maybe 1 in 6 has a fear"): one at most, held by about one in six, from a short list the world can see met (`MindTables.fears`: the dark, deep water, fire, heights, the dead, closed-in places). An event's fear (nearly drowned) counts among the six. The dark is met now: in the dark, one who fears it is too frightened to talk as they would (`Context.fearNow`, in where they are); nothing stops the player (Ken, 15 Dec 2026: "think of the inconvenience to the player... we don't want real inconvenience"). The others wait for the world to say where water, fire, heights and the dead are. A fear can be overcome, or come, in talk (`changeMind` with part `fear`).
- **`/undo [reason]`, the player's second command:** it removes the actor's last answer and asks again, telling the actor that the answer was unacceptable, and why if a reason was given. The world changes an answer makes stay pending until the player moves on, so an undo leaves nothing behind. Each undo is saved as a note.
- **Most of a mind is rolled from tables,** and then the author writes its prose once (Plan.md, phase 6). Detail is overbuilt on purpose, and trimmed at the checkpoint after the context builder.
- **The order of work is Plan.md.**
