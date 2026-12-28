# Plan: closing the quest language's gaps

[What QDL couldn't do](status.html?md=QDL%20Shortcomings.md) · [QDL](status.html?md=Qdl.md) · [Modules](status.html?md=Modules.md) · [The clean-up](status.html?md=plan-cleanup.md) · [Status](status.html)

Ken, 28 Dec 2026: "fix the clear gaps l2, l3"; "g1 all verbs should be available"; refusing "the inn" and "my boat" stays (b1); nothing now for what people know and hide (l4). **A plan only: nothing is built.** It's built after the clean-up is swapped in, on the clean-up's files.

**In short**
- **l2:** PLAYER can hand things over, and pay.
- **l3:** a reply can change the world for good: someone leaves, attacks, follows you, opens a door, dies.
- **g1:** a quest can notice everything the game can tell of, not only killing, making and destroying.
- **Coming with you (l6) is closed too,** since following is one of the verbs. So is most of "giving something to someone" (l13).
- **What it can't fix:** a place still can't change. The dug-up graves, the cut bridge, the wall under the water and the closed mine need WGL. And the archer still can't come home with two fingers fewer.
- **It leans on l1.** Who plays each part is still code, written by hand for each quest. So after this the language can say much more, and a new quest still can't be played in the town until someone writes that code (x3).
- About half an hour of my work, tests included. No paid AI calls.

## What it will look like

**Handing over and paying.** The one who speaks does the taking, as they already do the giving:

```
cook "Is that my {eel}?"
> "Here you go."  { take eel; pay 10; deal = paid }

keeper "Welcome in. A {room!} is 10 salt a night."
> "I'll take a room."  { charge 10; stay = following }
> "Not tonight."
```

- Without the eel, or the 10 salt, that reply is grey and says why (x1). Typing it doesn't get round that.

**Changing the world.** Someone in the cast, then what they do:

```
robber "No need for blood. Take the brass, and let me go."
> "Give it here."  { give brass; robber leaves; hunt = shown }

priest "Stop! This place kills people. Look!"
> "Get out."  { band attacks }
```

- **`gone` is a new value,** beside alive and dead: `world robber: alive -> dead | gone`. Someone gone says nothing and can't be pointed at, like the dead.
- **In a scene these are only acted out.** In a reply's { }, or an `on`, they're so from then on.

**Noticing.** The same `on` as now, with every word the game has:

```
on search shoal       { found = theLantern }
on give ring to mark  { deal = planted }
on arrive at grotto   { hunt = there }
```

- `to` is new, for giving. So is an act with nothing it's done to, like arriving.

## What a quest can use

**What it can notice:** all 26 words vox tells today.
- Fighting: strike, hurt, block, down, rise, subdue, kill. And `struckBy`, a strike seen from your side.
- Things: take, give, drop, throw, plug, make, destroy
- Deeds: mine, build, dismantle, light, open, read, refine, search, talk, eat, drink, arrive
- "Bury" is `on drop brass at shoal`. "Shoot at a mark" vox can't tell yet (o2).

**What it can do:** everything the town can already do that a quest has the words for.
- **Between you and them:** `give`, `take`, `pay`, `charge`, `teach archer` (a Legacy), and the gifts it has now
- **Where people are:** `leaves`, `attacks`, `follows`, `goes home`, `walks to`
- **Their lives:** `dies`, `rises`, `marries`, `divorces`, `moves in with`, `becomes farmer`, `takes up drink`, `gives up drink`
- **Things:** `opens`, `closes`, `picks up`, `puts down`, `destroy note`

**What it can't, and why**
- **Guilds and offices:** they're named after one town, and a quest is for any town. They wait for l1.
- **A person or thing that comes to be halfway through:** the quest would have to say what it is. That's l1 too.
- **Changing what someone thinks or knows:** that's l4.
- **Persuading:** it's a dice roll, and every reply works.
- **Buying, stealing, hiring, travelling:** those are yours to do. A quest can notice you have the thing, or have arrived.

## Faults mended with it

I ran the first three to be sure.
- **j1. A reply can be half done.** With `{ give bow; pay 10 }`, if the paying is refused, the bow is already yours and the quest hasn't moved. With more to do in each reply, it would happen more. After this, a reply does all of it or none.
- **j2. An act that changes its own fact isn't noticed.** `on open door`, inside a rule for a shut door, is missed: by the time the quest hears, the door is open and the rule no longer fits. Only killing is handled today, as a special case. That goes, and one way serves all.
- **j3. `facing` never says of whom, and stops the quest with an error** if you face any way but ahead or right.
  - It becomes `world facing guard: ahead <-> right <-> away`.
  - The game answers one of four: ahead, right, left or behind. `away` covers what the quest doesn't name.
  - The shield lesson gets a rule for it: "Look at me."
  - The checker now asks for a value for every answer the game can give, so no quest can stop this way.
- **j4. The same thing could be handed over twice** (b5). The checker says so.

## The parts, and what each owns

**The quest language** (`qdl/`), which still uses nothing outside itself:
- **`read.js`:** the new words. What people can do is one table, used by scenes and by replies: today's table of scene steps, grown.
- **`rules.js`:** what an act makes so (opening makes a door open), for the checker and the engine both
- **`check.js`:** the checks below
- **`engine.js`:** marks a reply that can't be given now, and why; hands the world all of a reply's acts as one list; turns a strike on you into `struckBy`

**The town's side:**
- **`game/questDoes.js`, new:** one table, from each thing a quest can do to the sim's verb that does it.
  - What's said of it ("you gave her the eel") comes from talk's own table (`talk/acts.js`), not a second set.
  - Each of the sim's verbs is either in the table or has its reason for not being. A new verb with neither stops the program as it starts. So "all verbs" stays true.
- **`game/questHost.js`:** passes things on, as now
- **The sim's verbs:** each says what doing it is told as, in the row it already has, as vox's do. So whatever you do is told to the quest from one place, whether by the menu, in talk, or in vox. The kill's own path to the quest goes.
- **Two new verbs, `leave` and `attack`,** since the sim has neither. Leaving uses what a visitor's going away already uses. Talk's own "attacks you" goes through `attack` too, and it is remembered.
- **`tools/vox.js`:** asks vox for its words. We keep no list of our own.

**The calls between them** (`Modules.md` changes first)
- `do(verb, args)` becomes `do([{ verb, args }])`: all or none. vox asked for this for its own side.
- `shows()` says of a reply why it can't be given, and lists what the quest is watching for.
- `words`, what a game has, says for each state which acts bring it about.

**Reused as they are:** paying, giving, following and opening; the snapshot `/undo` uses, for all or none (33 ms); the reports' shape; the pretend world.

## The talk page

- **A reply that can't be given** is grey, with the reason, as talk's own replies are.
- **A fight or a goodbye** that comes of a reply goes the way talk's own does: you pick how the fight ends, or they're gone from the list.
- **What an `on` says** ("Good.", or a note's words) is shown. Today such a quest is refused.
- **What you can't do on the page,** such as searching or building, is a button while a quest watches for it (x4).
- **Still refused:** scenes, hooks, and a breadcrumb that does something (g3). You said nothing of those. Five of the twelve old quests need one.

## What the checker will catch

- A reply that takes something you could never have
- A line where every reply costs salt, or needs something you may not have: someone without it could say nothing
- Something handed over while you have it, or by someone who gave it away
- Someone who leaves, with no rule for them gone
- Someone who attacks, with no rule for their death
- The dead or gone doing anything
- An act this game doesn't have, or one it can't do yet
- An answer the game can give that the quest has no value for

**What it can't:** whether the thing can really be found. If nobody in the quest gives it, it says so, as a reminder: that's l1.

## Where it leans on l1

- **Every quest played in the town needs its parts in code:** that the cook has salt, who has the eel, where the ring lies, that the robber is camped at the graves, how hard the goblins are.
- **The language, its checker and its engine don't.** They're proven in the pretend world and on [Try a quest](qdl/try.html), with no town.
- **So two quests get their parts by hand, to prove the rest in the town:** Smoked Eel for l2, and the mine for l3 and g1. Neither needs a scene.

## What vox would have to do

Nothing it has breaks before then. vox checks our records strictly, so o3 to o5 change on both sides the same day.
- **o1. Print its words:** what it can tell of, and the kinds of thing, creature and block it can name, made from its own tables. Small, and **we need it for t4.** Until then a quest that needs one of vox's words doesn't begin in the town, and says so.
- **o2. Give words to the deeds that have none:** closing, pressing a plate or a bell, climbing, putting on, readying, performing. And an arrow that hits a mark, not only the living.
- **o3. Someone who left:** `fate` answers `left`. They walk off, and aren't there next time.
- **o4. Someone who attacks:** `staged` and `residents` say `hostile`, and they fight from then on.
- **o5. Someone who died by a quest's word:** they lie dead, with no blow struck.
- **o6. `facing`,** asked with `who` and `other`, answers ahead, right, left or behind.
- **o7. Doors a person can open by name:** vox's have none. That comes with WGL. The town's doors do for now.
- **What stays:** we're still told only of kill, make and destroy. vox means to play quests with an engine of its own, which hears the rest at home.

## Steps, each with its test

- **t1. The language and its checker,** with the shield lesson mended
  - Test: `node qdl/tools/test.js language`, then `check`: each new thing broken on purpose, one by one
- **t2. The engine,** and the page to try a quest
  - Test: `node qdl/tools/test.js engine`: the reply grey, then not; an act refused halfway and nothing changed; a door opened and noticed
- **t3. The sim:** `leave`, `attack`, and what each verb is told as
  - Test: `node tools/verbs.js --test`: each verb told once, and not told when refused; one who left is nowhere, saved and loaded too
- **t4. The town's side and the page:** the table, the words from vox, the two quests' parts
  - Test: `node tools/questHost.js --test`: both quests played to each end; the eel eaten first; the goblins set on you; one saved and loaded halfway
- **t5. The twelve old quests rewritten with the new words.** What each still loses is marked again
  - Test: the checker on all twelve
- **t6. The documents:** QDL, Modules, the shortcomings, "vox needs.md" for vox's Claude, and a report
- **Once, at the end:** the door, the menu, `talkcheck` in Ocular with the stand-in AIs, `node tools/arch.js`, `jslint community`

## How it fails: loudly

- **An act the game can't do:** the quest doesn't begin, and names the line.
- **An act refused in play:** none of the reply is done, the page says why, and the quest stays where it was.
- **An answer the quest has no value for:** caught before it begins.
- **vox's words missing or a new shape:** named, with the tool to look at. No list of our own steps in.

## Left out, for Ken to ask for

- **Who plays each part (l1).** x3 asks about it.
- **A place that changes:** WGL.
- **What people say afterwards, groups, two facts about one person, one quest knowing of another, waiting** (l5, l7, l8, l9, l11)
- **Doing it unseen** (the rest of l13): vox doesn't say who saw.
- **Asking the hour, or who's with you** (g2). What you carry, and whether a door is open, come with this.
- **"Bring three gold ore."** `take` is one thing, the one in the cast.
- **People attacking each other,** and calling a fight off
- **What your follower does** counting as yours. The fact "the beast is dead" holds either way.

## What worries me

- **It's a lot of words at once.** Each is only a row, but a writer, you or an AI, has more to know. The checker lists them when one is wrong.
- **Leaving and dying are for good.** A quest can take a neighbor out of your town with one reply (x2).

## Questions for Ken

x3. What comes after this: letting a quest say for itself who plays each part?
   Recommend: Yes, that next
   Choices: Not yet
   Why: It's the first gap on the list, l1, and you didn't mention it. A quest says it needs "a cook" and "a seller", but not that the cook has salt to spend or the seller deals in food. That is written by hand, in code, for each quest. Only Bori's and the black well have it.
   - **What it means for you:** after this plan, a new quest can say much more, but nobody can play it in the town until I write its code. An AI can't write a quest that you then just play.
   - **In this plan** I write that code by hand for two old quests, Smoked Eel and the goblin mine, to prove the new words in the real town.
   - **Yes:** I plan l1 as its own job, right after. **Not yet:** quests go on being made playable one at a time.

~~x1. When you can't give a reply, because you don't have the eel or the salt, should it show in grey or not at all?~~ answered 28 Dec: grey, with the reason (community's Claude)

~~x2. May a quest make its people leave town, die or marry, for good, by what you say?~~ answered 28 Dec: yes, but only people in that quest (community's Claude; Ken: "all verbs should be available")

~~x4. On our talk page, shall a button appear for what a quest is waiting for you to do there?~~ answered 28 Dec: yes (community's Claude)

~~x5. The choices that only concern how the code is built: all as I'd have them?~~ answered 28 Dec: yes, all five (community's Claude)
