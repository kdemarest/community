# Modules: what each part is, and the few calls between them

[Catalog](status.html?md=Quest%20Catalog.md) · [QDL, the quest](status.html?md=Qdl.md) · [WGL, its world](status.html?md=Wgl.md) · [Build brief](status.html?md=HANDOFF-qdl-build.md)

Ken, 27 Dec 2026: "This needs to be built in a modular clean way. The quest language is standalone in its own way. And the quest engine is also its own thing. Likewise when entities have conversation that is its own modular thing. The number of calls in and out for each of these conceptual modules are limited and lean."

And: "The interface to the world generation and the setting of data in vox is again modular and clean. It does not directly talk to any system except by contract and interface."

## The four modules

1. **Quest language:** turns a quest's text into data, and proves it. 4 calls in, none out.
2. **Quest engine:** plays the quests, holds their facts, says what to show. 6 calls in, 2 out.
3. **Conversation:** one person talking with the player. 4 calls in; 2 out, and the AI.
4. **World making:** turns a described place into a real one. 2 calls in here and 2 in vox, none out.

Something has to join them: our talk page now, vox's page later. It's called the **host** here, and it's the only thing that knows more than one module.

## The rules

1. **No module reaches into another,** or reads its data. Only the calls below.
2. **Only plain data crosses:** no functions, no live people or things. Each side checks what it's given, and stops loudly if it's wrong.
3. **Each one loads and is tested alone,** with a stand-in for the other side.
4. **A new call is a change to this page first,** with its reason. If a call can carry it already, there's no new one.

## The two doors to the world

Every module that needs the world uses the same two, handed to it by the host:

- **ask(question, args)** gives an answer. The questions are the queries in community's verb list. Nothing changes by asking.
- **do(verb, args)** does it, or says why not. The acts in the same list.

The world tells the host what happened, and the host passes it on. A report is one sentence as data: `{ word, by, on, with, how, n, area, time }` (vox's plan-reports.md). Told to community, it also says `left`: how many of a group still live, when one of it is killed ("vox needs.md").

So a module never knows if a person is in the room, far away or only in community's records. That's the host's business.

## 1. Quest language

- **read(text)** gives the quest as data, or says what's wrong and on which line.
- **check(quest, words, brings)** gives a list of mistakes. `words` is what the game has: its acts, its kinds of thing, and which question answers each world fact ("alive or dead" is `fate`). They're handed in, never looked up.
- **fits(quest, facts)** gives the rule that fits these facts, and what it shows.
- **after(quest, facts, doing)** gives the facts after a reply or an act, and what the world is asked to do.

It holds nothing between calls. The checker uses the last two to play a quest every possible way, and the engine uses them to play it once. So what's proven is what's played.

## 2. Quest engine

- **start(quest, cast, brings)** begins one. `cast` is who and what fills each part.
- **shows()** gives everything to show now: lines and replies by person, the Journal, the Compass, hooks, breadcrumbs, a scene's steps, and the things that can't be lost now.
- **pick(id)**: the player took up something shown. Everything `shows()` gives has an id, so one call does for a reply, a breadcrumb come across, and a hook or a scene that has played.
- **happened(report)**: gives back, as `pick` does, what to show once (a note's words, "Good.").
- **save()** and **load(saved)**
- Out: **ask** and **do**, nothing else.

**What a quest brings of its own** (`brings`, for `check` and `start`; added 28 Dec 2026, [the plan](status.html?md=plan-abilities.md)):
- **A quest may carry abilities, things, creatures and conditions,** as text in the game's own form. Neither module reads it: the host has the game read it, and hands in what it said.
- **What it is:** `{ things: [name], creatures: [name], conditions: [name], gives: [{ name, lasts }] }`, or `{ wrong, line }`; null for a quest with none. `creatures` is left out by a game that can't make one (vox, so far). `lasts` is `good`, seconds, or null for one over at once.
- **Why:** only the game knows its form, and only the checker knows which reply gives what. It's an argument, not a call, since nothing is asked twice.
- **Giving one** is `do("bestow", { who, to, what, quest })`: `who` is null when no one gives it, as at a well.

**When a person says their line** (two words on each line in `shows()`; `goesOn` added 28 Dec 2026):
- **`greet`:** they say it as the player comes up to them.
- **`goesOn`:** they say it at once, when the player's reply has just brought them to it. So the host shows it straight after `pick`, if it isn't the line just answered.
- **Neither:** it waits under its button (`button`: "Quest", unless the quest names its own).
- **Why:** only the engine can tell. A line goes on when it isn't a greeting and some reply to it does something. So "Let me see." leads straight to "That's the beast that killed my father!", and "I'll take it." isn't followed at once by "Is it dead yet?"

**What can't be lost** (`plot` in `shows()`: a list of `{ quest, id }`; added 28 Dec 2026):
- The things marked `plot` in the cast of each quest that isn't over.
- The host sees that none is dropped, sold, stolen or given away by anyone but the quest's own `do`. When the quest is over the thing is off the list, and is like any other.

It doesn't know there is a page, an AI, or a vox.

## 3. Conversation

- **greet(who, senses)**: they speak first.
- **say(who, text, senses)**
- **press(who, button)**: hire me, follow me, go home.
- **leave(who)**: Goodbye, and what they'll remember.
- The first three give back **{ words, buttons, did }**.
- Out: **ask**, **do**, and the AI.

`senses` is what the world knows of this moment and this person can't miss: now, lately, and what lasts ("vox needs.md", 27 Dec 2026). It doesn't know about quests. The Quest button is the engine's, and the host puts the two side by side.

## 4. World making

- **The language,** as a quest's: **read(text)** and **check(place, words)**.
- **vox's side of it:**
  - **words()** gives what it can build: kinds of place, room, trap, creature and thing.
  - **make(place)** builds it, and gives back where each named thing ended up, or what doesn't fit, line by line.
- **Nobody sets data in vox any other way.** Its tables, its room builders and its creature rows are its own. `make` is the only way in.
- In a joined game vox comes to community, never the other way. So it fetches the description, makes it, and tells back how it went. Same calls.

## Where the code stands

- **1 and 2:** built, in `qdl/`, which uses nothing outside itself.
- **3:** built, in `talk/` (`talk/conversation.js` says its calls).
  - `greet` and `say` are as above. `leave` is called `bye`. Two more serve our page: `tap`, a name tapped, and `correct`, when the world refused an act they had just said they did.
  - `press` is the game's (`game/buttons.js`): hiring someone is an act in the world, and they only speak of it.
  - What they do comes back with their words, as a list, and the game does it.
  - It is handed our sim itself, not only `ask` and `do`: what the AI is told of a person comes from all over it. So another game couldn't take this folder whole yet.
  - vox's route to it, with `senses`, isn't built.
- **The host:** `game/questHost.js`, for our talk page. It can't show scenes or hooks yet, nor words an `on` says, and refuses a quest that has them. vox will need a host of its own.
- **4:** a draft, 28 Dec 2026, joined to nothing (`wgl/`, its README; [what it found](status.html?md=reports/2026-12-28-wgl.md)). vox's door for what community promises already works by contract, and `make` would be one more call through it.

`node tools/arch.js` checks what a machine can of this page: who may use whom, no circles, one list of the sim's files, no file asked for that isn't there, no file too long, nothing dead.

## Who may use whom

- **`sim/` and `data/`** use nothing else. Nothing in them knows of a page, a file, an AI or a quest. Each file uses only those before it in `sim/files.js`.
- **`talk/`** uses the sim and the AIs it is handed.
- **`game/`** uses the sim, `talk/` and `qdl/`.
- **`tools/serve.js`** only answers addresses: it calls `game/game.js`.
- **The pages** ask the server, and know nothing else. (`index.html` runs a sim of its own, to watch.)
- **vox** reads `node tools/contract.js --json`, never our files, and plays through `POST /api/sim/ask` and `tell` (`Join.md`).

## The sim's systems

Each owns its own state. The others use its calls, never its insides. Each file's header has the calls.

- **Places and holdings** (`places.js`): where anyone or anything is, and who holds what. `Where` asks; `Move` is the only code that moves a thing, a person or salt.
- **The world** (`world.js`, `sim.js`): the settlements, Areas, things, offices, the dead and the gone; the clock, and running it. `World.kill` is the one way to die.
- **People and settlements** (`person.js`, `personText.js`, `household.js`, `venue.js`, `settlement.js`, `settlementBuilder.js`, `folk.js`): who lives where, their kin and their work.
- **Days** (`routine.js`, `habit.js`): where each person is, hour by hour, and why.
- **Stores and needs** (`aspect.js`, `stats.js`): food, water, and what each trade makes and each person uses.
- **Minds** (`mind.js`, `mindRead.js`): a mind's parts, and who may write each. Rolled by `generate.js`, `roll.js` and `life.js` from `data/mindTables.js`.
- **Feeling about the player** (`influence.js`), on the one scale for every feeling, -10 to 10.
- **Knowledge** (`knowledge.js`, `reach.js`, `pages.js`): every fact anyone holds, the town's and talk's alike, who has it, and how it spreads.
- **Promises** (`staging.js`): the register of what the world owes a quest or a story, and making it real when the player comes.
- **Reports** (`reports.js`): what the game says happened.
- **Comings and goings** (`visitors.js`, `visitorKinds.js`, `hirelings.js`, `happenings.js`, `tomes.js`).
- **The player's record** (`playerRecord.js`): what they've done, learned and killed, and how often they've talked with each person.
- **The canon** (`canon.js`, `canonCheck.js`, `data/canonShapes.js`): the world and the town as written, looked up and checked.
- **Quest cards** (`cards.js`, `axes.js`, `data/questTypes.js`): a town's troubles, drawn and cast.
- **Verbs** (`verbs.js` and the four files of rows): the one way in for everyone else, to ask and to do.
- **Saving** (`save.js`): the whole sim as text, and /undo's snapshot.

## Talk's parts

- `conversation.js`: a turn, start to end
- `instructions.js`: every word an AI is told to do
- `acts.js`: the one table of what talk may do. The AI's instructions, the check and the doing are all made from it
- `reply.js`: reads the AI's answer once, and checks it
- `context.js`, `around.js`: what the AI is told of the person and the moment
- `marks.js`: the names worth tapping
- `kept.js`, `leaving.js`: what is kept of what was said, and what a talk leaves behind

## The game's parts

- `game.js`: opens, saves and undoes; joins the rest. A server, a tool or a test calls only this
- `menu.js`, `player.js`, `commands.js`, `buttons.js`: what the player sees and may do
- `enact.js`: what talk's acts do. `learn.js`: what the player learns by being told. `ends.js`: a death, or a thing gone for good
- `questHost.js`, `questParts.js`: plays a quest of the quest language, and casts it
- `stories.js`: the town's own troubles, put in the world
- `journal.js`: Ken's notes and the log of talk
- `simDoor.js`: vox's door
