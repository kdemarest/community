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

- **1 and 2:** built, 27 Dec 2026, in a folder that uses nothing outside itself (`qdl/`, its README).
- **The host, on our talk page:** built, 28 Dec 2026, for Bori's quest (`tools/questHost.js`; [the plan](status.html?md=plan-bori.md)). It answers `ask` with the sim's `fate`, does pay, give, feel and bestow, has vox read what a quest brings of its own ([the plan](status.html?md=plan-abilities.md)), and passes on every report the sim gets: `kill`, `make` and `destroy`, whoever did it ([the plan](status.html?md=plan-reports.md)). It can't show scenes or hooks yet, nor words an `on` says, and refuses a quest that has them. vox will need a host of its own.
- **3:** works, and isn't clean. One turn of talk makes 15 different calls across two files (tools/serve.js to tools/chat.js and tools/play.js). Several serve only the AI-written quests, which go when the quest language comes. The rest needs its own tidying before vox joins.
- **4:** not written. vox's door for what community promises (js/sim.js) already works by contract, and `make` would be one more call through it.
