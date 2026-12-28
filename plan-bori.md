# Plan: Bori's quest on the talk page

[Quest language plan](status.html?md=plan-qdl.md) · [Modules](status.html?md=Modules.md) · [Build brief](status.html?md=HANDOFF-qdl-build.md) · [Status](status.html)

s4 of the quest language plan. **Built, 28 Dec 2026: [play it](bori/talk.html), [the report](status.html?md=reports/2026-12-28-bori.md).** All seven decisions at the end went as recommended (the Community Claude, 28 Dec).

**Goal:** Ken plays Bori's quest from start to end on the talk page, given by a real townsperson, in the quest's own fixed words, with no AI in them.

## What playing it is like

- You open the quest's own game: the same town, with none of the AI-written quests in it.
- A line under the town's name says somebody's shutters are closed at noon. Open a talk with the guard, and their first words are that so-and-so has been asking who can read.
- You go to that person. They speak first: "Can you read? I can't. What does this note say?" Your replies are taps. No wait, no cost.
- You say yes, and are offered the bow. The menu now shows the Journal's line and the Compass: the beast, and where it is.
- You travel there, and fight it: kill, or kill with the bow.
- You go back, say it's dead, and are paid 20 salt, or 40.
- Anything you type is ordinary talk, as now.

## The parts, and what each owns

- **The language and the engine** (`qdl/`, there already): the quest's words, its rules, its facts. Two small additions to what the engine shows (n4).
- **The host** (`tools/questHost.js`, new, the one new file): the only thing that knows both the quest and the town. It owns four things:
  - who and what fills each part of the quest
  - the answer to `ask`: how someone stands, by the sim's own `fate`
  - the acts of `do`: pay, give and feel, by the sim's own verbs
  - telling the engine of a kill
- **The sim:** keeps the quest's save as one plain field of the world. So the game's save, a restart and /undo cover it with no code of their own. The host holds nothing between calls.
- **The menu's side** (`tools/play.js`): asks the host what to show, passes on a tap and a kill, and checks the quest after every act, as it does for the AI-written ones.
- **The server** (`tools/serve.js`): one new call, a tap on a reply. And it can hold a second game beside the first (n1).
- **The page** (`talk.html`): the Quest button, the line and its replies, the Journal and the Compass on the menu, and "kill with the bow".

## How they connect

- Page to server: `GET /api/play`, as now, also carries what the quest shows. `POST /api/pick { person, id }` is a reply tapped; back come what's said once (the note's words), what was done (paid, given) and the menu.
- Play to host: `begin`, `shows`, `pick`, `killed`. Only plain data.
- Host to engine: the calls in Modules, and nothing else.
- Host to sim: verbs, and the register for what it puts in the world (the beast, the note, the bow).

## Reused, and new

- **Reused:** the engine and checker as they are; the register and the verbs; the menu's travel and fight; the page's reply taps and its gold row of buttons; the log of every talk; the stand-in models.
- **New:** `tools/questHost.js`; the second game in the server; the call `pick`.
- **Changed a little:** four verbs (give, drop, acquire, trade) refuse a thing a quest still needs, so the bow can't be lost or stolen before you're lent it. A fifth, pay, is under n6. The places that read the AI-written stories read them through the world, so a game can have none.

## What's true in the world

- The person's father is dead in the sim, which keeps no cause for any death, so "the beast killed my father" contradicts nothing. It becomes a known fact of the town, so nobody else says otherwise.
- The note, the bow, the salt and the beast are all real in the sim, from the start of the game.
- **Two lines taken on trust:** "hasn't slept in days" and "shutters are closed at noon". The sim keeps neither.

## Steps

**m1. The host, with no page**
- Test: a game with the stand-in models. Every way that matters: yes; no, then yes; the bow; your own; the beast dead first; Bori dead, before and after you met; saved and loaded in the middle; /undo. The bow can't be dropped, sold or stolen. Not one model call is made. And the parts are filled in 24 generated towns, no names or ids written in.

**m2. A game with no AI-written quests**
- Test: no cards, topics, foes or armour from them; the people are the same people; a game that has them is as before.

**m3. The server and the page**
- Test: a new part of `tools/talkcheck.js`, on a server and a hidden page of its own: the quest tapped through both endings, the breadcrumbs, the Journal and the Compass, typed talk in between, a reload in the middle.

**m4. Once, at the end:** the longer checks the brief lists, `qdl/tools/test.js`, the door's own test, and `jslint community`. Also a copy of Ken's saved game, opened by the new code, never the real one.

**m5. The documents,** and a report with what to try.

## How it fails: loudly

- **Nobody in town fits a part:** the game doesn't begin, and says which part and what it asked for.
- **A quest with something the page can't show yet** (a scene, a hook, a breadcrumb that does something): refused at the start, naming it.
- **The sim refuses an act** (nobody to pay from): the quest stays as it was, and the page says why.
- **A reply no longer on offer, or a game address for a quest that has no parts written:** says so.

## Left out, until something needs it

- Any quest but Bori's on the page; the other seven have no parts written for this town
- Noticing any act but a kill
- Scenes, hooks, twists, `change` (a player's number)
- Setting the promised salt aside: if you sell Bori things until the salt is gone, the pay is refused, and says so
- A mark in the list beside whoever has a quest: the breadcrumbs lead there
- Choosing a weapon for any other fight

## Decisions

**n1. Where does Ken play it?**
- Recommended: at an address of its own, `http://127.0.0.1:8091/bori/talk.html`, linked from the status page, with its own save. His present game stays exactly as it is, AI-written quests and all.
- Why: "the AI-written quests are off" has to be true of a whole game, since they decide who's where and what's on people's minds. Turning them off in his saved game would tear it.
- The other way: `/newgame bori` in his one game. About 25 fewer lines, but it writes over his saved game.

**n2. Who plays Bori, and what's asked of them?**
- Recommended: the first townsperson who is grown, whose father is dead, who isn't known to read (a scribe, a priest, or someone taught their letters), and whom no other quest needs. The world gives them the note, the bow and enough salt to pay, before the game begins.
- Why: in 24 generated towns, 5 to 13 people fit each time. Asking that they already have the 40 salt as well left one town with nobody.
- The guard is a guard, the neighbor is any other grown townsperson, the shutters are Bori's own house, and the father is the real one. In the present town Bori is Zente Vajtai, a trader of 52.

**n3. What is the beast, and where?**
- Recommended: a water snake, from vox's own table of creatures, called only "the beast". It's in the place the town opens off, two hours away, from the start, and that place is always on Travel. A hard fight, though here you still pick how a fight ends.
- Why: the note says "stay away from the water", and every town opens off some place. So it can be met, and killed, before you ever meet Bori.
- "Kill" means with your own weapon. "Kill with the bow" shows when you carry it.

**n4. After you reply, does the person go straight on?** (this adds to the contract in Modules)
- Recommended: yes, when their next line leaves you something to decide and isn't a greeting. So "Let me see." leads straight to "That's the beast that killed my father!", but "I'll take it." isn't followed at once by "Is it dead yet?"
- Read strictly, the language says a line without `greet` waits for the Quest button. That would be an extra tap in the middle of the talk, twice.
- It needs the engine to say so, since a reply's effects aren't shown outside: one more word on each person's line, `goesOn`. And one more list in `shows()`, `plot`: the things that can't be lost now. Vox will need both.

**n5. Should Bori ask "Is it dead?" as you walk up?**
- Recommended: yes. Add `greet` to the two rules for when the beast is dead. No words change, and the checker passes it.
- Why: as written, coming back with the beast dead gets you an AI greeting first, with its wait and its cost, and then the Quest button.

**n6. What does the AI playing Bori know, when Ken types?**
- Recommended: the quest's lines so far, since they're part of the talk; the fact about the father; and one instruction: talk of the matter freely, but don't pay, give or promise anything for it here.
- Why: without the instruction, typing "it's dead, pay me" could get him paid twice. The stand-in models can't show how well a real one obeys; that's seen when Ken plays.
- **Added while building:** the sim now holds to it too. While the quest goes on, whoever gave it can't pay you in ordinary talk, except in a trade. So being paid early, and then again by the quest, doesn't hang on the AI obeying. Once the quest is over it's up to the AI, who has the payment in the talk before it.

**n7. What happens at Goodbye?**
- Recommended: if you only tapped the quest's replies, no AI is called. The talk itself is kept, so they still know it next time. If you typed anything, it's as now.

## What building it settled

- **The note needed a kind of thing.** Neither vox nor we had one for a plain note, so `itemKinds.json` proposes `note`, as it does any new kind.
- **The lines wait or go on the same way on the try page,** which now asks you to come up to someone again.
- **Another quest shows why a greeting matters:** in the note in the skull, "No." is followed at once by "Will you look under the lake?", since that line isn't marked `greet`. Its writer should add it before it's played here.
- **`subdue` leaves the beast alive,** as far as the quest goes: "Is it dead yet?"
