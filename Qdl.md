# QDL: a quest language

[Catalog](status.html?md=Quest%20Catalog.md) · [QDL, the quest](status.html?md=Qdl.md) · [WGL, its world](status.html?md=Wgl.md) · [Treasures](status.html?md=Treasures.md)

Designed with Ken, 27 Dec 2026. The language, its checker and its engine were built the same day, by themselves, in `qdl/` ([the plan](status.html?md=plan-qdl.md)). **[Try a quest](qdl/try.html).** Bori's is played on our talk page since 28 Dec ([play it](bori/talk.html); [the plan](status.html?md=plan-bori.md)). vox is next.

**Writing one:** aim for the virtues in [Virtues.md](status.html?md=Virtues.md).

## The one idea

- **A quest never stores what step it's on.** It looks at a few facts, and the first rule that fits says what happens now.
- So "the beast is already dead" is no special case. It's one more value of a fact, and some rule must cover it.
- The Journal, the Compass and the talk are all worked out from the same facts, so they can't disagree.

## What it resembles

- **Rust's `match`**, for the rules: every fact has a fixed list of values, and leaving a case out is an error.
- **Ink**, the game-dialogue language, for the talk: a line, then the player's replies.

## Bori's quest, whole

```
quest TheNote {

  tempter mystery "What does the note say?"
  tempter revenge "The beast killed Bori's father."

  cast {
    bori:   person
    father: person
    beast:  creature
    note:   thing
    bow:    plot thing

    // what leads the player to Bori
    guard:    person
    neighbor: person
    shutters: thing
  }

  // what the world decides, at any moment
  world bori:  alive -> dead
  world beast: alive -> dead

  // what only a reply decides
  quest deal: unread | offered | declined | hired | paid
  quest bow:  unoffered | lent | refused
  quest kill: plain | byBow

  twist when deal hired, beast dead {
    true "The beast wears a collar. Someone keeps it."
    open "Who, and why that matters to this player."
  }

  text note "It came again last night. No arrow stops it. Stay away from the water."

  when bori dead { fail "{bori} is dead." }
  when deal paid { done "{bori} paid you." }

  when deal unread {
    breadcrumb guard "{bori!} has been asking who can read."
    breadcrumb neighbor "{bori!} hasn't slept in days."
    breadcrumb shutters "{bori!}'s shutters are closed at noon."
    greet
    bori "Can you read? I can't. What does this {note!} say?"
    > "Let me see."  { read note; deal = offered }
    > "Not now."
  }

  when deal offered, beast alive {
    bori "That's the {beast!} that killed my {father!}! I want it dead. I'll pay 20 salt."
    > "I'll kill it."  { deal = hired }
    > "No."            { deal = declined }
  }

  when deal declined, beast alive {
    greet
    bori "The {beast} still lives. Will you kill it?"
    > "I'll kill it."  { deal = hired }
    > "No."
  }

  when deal offered | declined, beast dead {
    bori "That {beast!} killed my {father!}."
    > "I killed it."   { pay 20; deal = paid }
  }

  when deal hired, beast alive, bow unoffered {
    journal "Kill the beast."
    compass beast
    bori "Use my {bow!}, and I'll double your pay."
    > "I'll take it."     { give bow; bow = lent }
    > "I'll use my own."  { bow = refused }
  }

  when deal hired, beast alive {
    on kill beast with bow { kill = byBow }
    journal "Kill the beast."
    compass beast
    bori "Is it dead yet?"
    > "Not yet."
  }

  when deal hired, beast dead, kill byBow {
    journal "Tell {bori} the beast is dead."
    compass bori
    greet
    bori "Is it dead?"
    > "Your {bow} killed it."  { pay 40; deal = paid }
  }

  when deal hired, beast dead {
    journal "Tell {bori} the beast is dead."
    compass bori
    greet
    bori "Is it dead?"
    > "It's dead."  { pay 20; deal = paid }
  }
}
```

## How to read it

- **world**: facts the game decides, at any moment, in any order. A quest can't change these.
- **quest**: facts only the quest changes: by a reply, or by an `on`.
- **on**: something the player does, noticed as it happens. More below.
- **tempter**: why the player would care, in a line. The player never sees it. More below.
- **breadcrumb** and **hook**: what the player comes across, or what happens to them. More below.
- **when**: a rule. They're read from the top, and the first that fits is used.
- **greet**: the person says the line as you walk up, so it's a hook. Without it, the line waits for the Quest button, unless your reply has just led to it.
- **After a reply**, the person goes straight on to their next line, if it isn't a greeting and leaves you something to decide. So "Let me see." leads straight to the beast, but "I'll take it." isn't followed at once by "Is it dead yet?"
- **>**: a reply the player can give, and in { } what it does.
- **twist** and **choice**: what makes it about this player. More below.
- **plot thing**: it can't be lost, given away or sold until the quest is over. The bow is one, so no rule has to say what happens if you sell it.
- **{beast!}**: the player first hears of it here. **{beast}**: they must know of it already.
- **{bori}** is whoever plays Bori in this town, by their own name. After "the", "my" and the like it's the part instead: "my {father}" says "my father". So a name is never written out.

## Mistakes it makes impossible

- The quest falling behind the world.
- Offering "I killed it" when it isn't true.
- Naming a fact, value or person that doesn't exist.
- Talk changing something only the game can change.

## Mistakes the checker catches

It plays the quest every possible way: every reply and every world event, in every order. For this quest that is 33 situations. Run on 51 copies broken on purpose, it caught every one, these among them:

- A situation no rule handles.
- A rule that can never happen.
- The Compass pointing at something dead.
- Speaking of something the player hasn't heard of.
- Naming a thing the quest doesn't have ("the child", "the painted eye").
- A misspelt value.
- A dead end: a quest that can't be finished.
- Being paid twice.
- The Journal going blank mid-quest.
- A line that's too long: over 16 words, or 6 for a reply.
- Someone who speaks, with no rule for their death.
- A name written out ("Bori"), when whoever plays Bori may be called something else.
- Asking what the game can't tell ("is the beast asleep?").

What it says when a case is left out:

```
not handled: bori alive, beast dead,
    deal declined, bow unoffered
  how: "Let me see.", "No.",
    beast becomes dead
```

## Hooks, breadcrumbs and givers (Ken, 27 Dec 2026)

A **hook** happens to the player. A **breadcrumb** waits until they come across it. Both are written the same way: who or what, then a line.

**The plain kind only leads to the giver:**

```
  when deal unread {
    breadcrumb guard "{bori!} has been asking who can read."
    breadcrumb neighbor "{bori!} hasn't slept in days."
    breadcrumb shutters "{bori!}'s shutters are closed at noon."
    greet
    ...
  }
```

- A person says the line. A thing or a place shows it.
- It names the giver and nobody else, and never says what the quest is.
- It stops by itself. Once you've said yes to Bori, nobody can still be sending you there.
- Missing them all costs nothing. Walk straight up to Bori, and the quest works the same.

**With { } it does something,** just as a reply does. Then it can put a line in your Journal, which makes it a giver too:

```
quest DontLook {

  tempter mystery "Who puts a note in a dead man's eye?"

  ...

  text note "He looked. Don't you."

  when deal unfound {
    breadcrumb note "A {skeleton!}, with a {note!} stuffed in its eye."
      { read note; deal = seeking }
    writer "Something under the {lake!} took my {brother!}. Will you go and look?"
    > "I'll look."  { deal = hired }
    > "No."
  }

  when deal seeking {
    journal "Find who wrote the note."
    compass none
    breadcrumb scribe "That's the {writer!}'s hand."
    writer "You found my {brother!}. Something under the {lake!} did that. Will you look?"
    > "I'll look."  { deal = hired }
    > "No."         { deal = declined }
  }

  ...
}
```

- **It's one quest with two givers.** The note gives you the small part, and the writer gives you the big one.
- **Meet the writer first,** and you begin at the big part. Nothing is left hanging.
- **compass none** says "no marker" on purpose. Leaving the marker out by accident is still an error.
- **A hook looks the same:** `hook beast "A {beast!} is loose in town!" { deal = alarmed }`.

**Two people offering the same quest**
- Both may speak in one rule, each with their own replies.
- The quest needs one more fact, for who asked: `quest from: nobody | smith | baker`. That one pays.
- My first try left it out. The checker found the marker sending you to the smith, when only the baker had asked.

**Neither is required.** A quest with no hook and no breadcrumb gets a reminder, not an error.

**What the checker catches,** tried on these quests:
- A breadcrumb that says too much: "this breadcrumb gives away the beast".
- One that leads nowhere: "this breadcrumb doesn't lead to a giver (bori)".
- One still sending you to someone who has already given you the quest.
- A marker on someone you haven't heard of. That's the one that would spoil a mystery.
- The writer dying, with no rule for it: a Journal line nobody could finish.

**What it can't catch:** a line that gives the secret away without naming it. "Bori wants something killed" would pass.

## Tempters (Ken, 27 Dec 2026)

A tempter is what makes the quest interesting. The [catalog](status.html?md=Quest%20Catalog.md) lists nineteen, E1 to E19.

```
  tempter mystery "What does the note say?"
  tempter revenge "The beast killed Bori's father."
```

- **First the kind, then why this player would care.** It's a note to the writer, whether that's you or the AI.
- **A quest with none is an error.** If it can't be said in a line, the quest isn't ready.
- **The player never reads it.** They see it in the lines and the things: "a note stuffed in its eye", not "a note".
- **The kinds are fixed words:** mystery, growth, town, revenge, explore, life, home, family, honor, safety, rest, power, wealth, belonging, choice, yours, new, skill, delight.
- **What the checker can't tell** is whether it's tempting. That takes a person, or an AI asked just that.

## Choices (Ken, 27 Dec 2026)

A **choice** is a fact that's decided once and changes something that lasts. An ordinary answer ("Not now.") is a **reply**.

**One that changes how people treat you,** whole:

```
quest OneDose {

  tempter choice "One dose, and two people dying."

  cast {
    healer:  person
    child:   person
    soldier: person
    mother:  person
    wife:    person
  }

  world healer: alive -> dead
  choice saved: nobody | child | soldier

  when saved child   { done "The child lived." }
  when saved soldier { done "The soldier lived." }
  when healer dead   { fail "The healer is dead." }

  when saved nobody {
    greet
    healer "One dose left, and two dying: a {child!}, and a {soldier!}. Who gets it?"
    > "The child."
        { saved = child; mother feels + 6; wife feels - 6 }
    > "The soldier."
        { saved = soldier; wife feels + 6; mother feels - 6 }
  }
}
```

**One that changes you:**

```
  choice drink: undecided | drunk | refused

  when drink undecided {
    greet
    hermit "Drink from the {well!}, and you'll see in the dark. You'll be weaker, for good."
    > "I'll drink."
        { give nightEyes; drink = drunk }
    > "No."
        { drink = refused }
  }
```

- **mother feels + 6** is how much she likes you, from -10 to 10. The game already keeps that number.
- **give nightEyes** puts on you what the quest calls night eyes, for good: next section.
- **It can be made by doing, too:** `on kill thief { thiefFate = killed; town feels - 3 }`.
- **The game remembers it** after the quest is over, so a later twist can use it.

**What the checker catches,** tried on these:
- A choice made a second time.
- A choice where nothing lasts, whichever way it goes.
- An answer nobody could ever pick.
- A choice whose only lasting part is a gift that wears off.

**What it can't catch:** whether it's hard to decide.

## A quest's own abilities (28 Dec 2026)

Ken, 27 Dec 2026: "those abilities need to be predefined inside of the person or inside of the quest." This is the quest's half. ([The plan](status.html?md=plan-abilities.md).)

The black well's, whole:

```
  abilities {
    gives nightEyes { for good, picture goldenOwl { darkSight 4; hpMore - 1 } }
  }
```

A quest may bring four things:
- **gives:** what someone can put on you by words: a blessing, a curse, a cure, a lesson. A reply gives it by its name: `{ give nightEyes; drink = drunk }`. So can a well: a breadcrumb's { } does the same.
- **thing:** a new kind of thing, like one there is: `thing emberClub like club { when strikes, 1 in 3 { burning for 4s } }`. Put it in the cast by the same name, `emberClub: plot thing`, and `give emberClub` hands it over.
- **creature:** a new kind of creature, like one there is: `creature beast like waterSnake { looks "a snake as thick as a mast"; hp 9; resists stab }`. Put it in the cast by the same name, `beast: creature`. Vox can't read one yet, so for now such a quest doesn't begin in the town ([the plan](status.html?md=plan-new-creatures.md)).
- **condition:** a new one, which the rest of the text can name.

**The inside is vox's own language,** and vox reads and checks it. The quest language carries it unread, and only finds its end. `node ../vox/tools/abilities.js` prints all it may say.

**What the checker catches,** tried on the well:
- A gift the quest doesn't have, or one nobody ever gives.
- One name for two things: in the cast, and as a gift.
- A thing or a creature of the quest's own that nothing in the cast is, or that is a person there.
- Whatever vox finds wrong, on its line in the quest's file.

**What it can't catch:** whether a gift is too strong.

## Twists (Ken, 27 Dec 2026)

A twist is a `revisit` on purpose, at the moment that matters. Bori's has one:

```
  twist when deal hired, beast dead {
    true "The beast wears a collar. Someone keeps it."
    open "Who, and why that matters to this player."
  }
```

- **when** is the critical moment. Here, you've just killed it.
- **true** is fixed before the quest begins. The collar really is on the beast, whoever you are.
- **open** is what nobody knows yet. The AI answers it for you, from your Legacies, your choices, what you carry and who you know.
- **Then the AI rewrites the rest of the quest,** and the checker proves it, as in any `revisit`.
- **The rules you wrote are the plain version.** If the AI fails or is late, you tell Bori it's dead and get paid, as before. You miss the twist, and the quest still ends properly.
- **It starts early:** when you say yes to Bori, not when the beast falls. So it's ready by then. If you gain a Legacy on the way, it's done again.

**Why half is fixed**
- If the AI made up all of it at the last moment, the clues you'd seen wouldn't fit, and someone would have lied to you.
- If all of it were fixed, it couldn't be about you.

**What the checker catches,** tried on Bori's quest:
- A twist that can come before the Journal has said anything. There's nothing to overturn yet.
- One that comes when the quest is over.
- One that can never happen.
- Two in one quest: a reminder.
- A moment with no plain version written.

**What worries me**
- It's the AI writing while you play again, and not only in rare cases. It would be about half the quests.
- About 10 cents each, by my estimate. Not measured.
- So I'd try it by hand first: one quest, four different players, and you read the four.

## Scenes (Ken, 27 Dec 2026)

In a scene, people act something out around the player, a step at a time. It goes inside a rule, and plays when that rule starts to fit. Bori's first words, as a scene:

```
  when deal unread {
    scene {
      bori walks to you
      bori holds out note
    }
    greet
    bori "Can you read? I can't. What does this {note!} say?"
    ...
  }
```

**The shield lesson, whole:**

```
quest ShieldLesson {

  tempter growth "The next blow won't land."

  cast {
    guard:  person
    shield: thing
  }

  world guard:  alive -> dead
  world shield: down <-> up
  world facing: ahead <-> right

  quest lesson: unasked | started
  count blocks to 3

  when guard dead { fail "The guard is dead." }

  when blocks full {
    scene { guard "You'll do." }
    done "You can use a shield."
  }

  when lesson unasked {
    button "Shield"
    hook guard "You'll lose an eye, holding it like that."
    guard "Shall I show you how to hold a {shield!}?"
    > "Show me."  { lesson = started }
    > "Not now."
  }

  when lesson started, shield down {
    journal "Learn the shield from the guard."
    compass guard
    scene {
      guard walks to you
      guard faces you
      guard "Put it up. It covers your left."
    }
  }

  when lesson started, facing ahead {
    journal "Learn the shield from the guard."
    compass guard
    scene { guard "Now turn right a little." }
  }

  when lesson started {
    journal "Block the guard: {blocks} of 3."
    compass guard
    scene again { guard swings at you harmless }
    on block guard    { blocks + 1; guard "Good." }
    on struckBy guard { guard "Further right. Watch my arm." }
  }
}
```

**It needs no list of steps**
- Look at the guard's three rules: shield down, facing ahead, and neither. The lesson is just whichever one fits now.
- Lower your shield halfway through, and the first one fits again. The guard says "Put it up."
- Walk off and come back tomorrow, and it carries on with your blocks still counted.
- So waiting for the player is only the next rule. There's no "wait" to write.

**The new words**
- **scene { }**: the steps, in order. Each finishes before the next starts.
- **scene again**: keeps playing while the rule fits. The guard keeps swinging.
- **What people can do in one:** walks to, faces, points at, holds out, swings at, opens, closes, leaves, and a line in quotes.
- **harmless**: you feel the blow and lose no health. Only for a swing.
- **<->**: a world fact that goes both ways. A shield goes up and down. Someone dead stays dead.
- **on block guard** and **on struckBy guard**: you stopped the blow, or you didn't.
- **button "Shield"**: the line waits under that button, not under Quest.

**What the game does by itself,** so no quest has to say it
- Stops the scene if there's a fight, someone in it is hurt, or the player walks away.
- Skips to the next step on a tap.
- Never moves the camera.

**What the checker catches,** tried on this lesson:
- Someone dead acting in a scene.
- More than two lines, or more than five steps.
- An act nobody can do ("dances").
- A thing that acts. The shield can't walk.
- Speaking of someone the player hasn't heard of.
- A lesson that can't be finished.

The lesson as written has 17 situations and no errors.

**What it can't catch:** whether it looks right. That needs eyes on it, in the game.

## Counting what you do: `on` (Ken, 27 Dec 2026)

Some things the world doesn't remember: digging ore, being seen, which weapon struck. They happen and are gone. So the quest watches for them itself, from the moment it needs to.

```
quest GoldForTheSmith {

  tempter wealth "30 salt for three pieces of ore."

  cast {
    smith:  person
    mine:   area
    trader: person  // the breadcrumb
  }

  world smith: alive -> dead
  quest deal: unasked | declined | hired | paid
  count dug to 3

  ...

  when deal hired, dug short {
    on mine goldOre at mine with magicPickaxe
      { dug + 1 }
    journal "Dig gold in the mine: {dug} of 3."
    compass mine
    smith "Have you dug it?"
    > "Not yet."
  }

  when deal hired, dug full {
    journal "Tell the smith it's dug."
    compass smith
    smith "Have you dug it?"
    > "All three."  { pay 30; deal = paid }
  }
}
```

- **on** is an act, then what it's done to. **at** is where, **with** is the tool that did it.
  - vox already names every act this way, so the words exist: mine, kill, take, give, build, read, throw, search and more.
- **It sits inside a rule,** and only watches while that rule holds. The 20 gold you dug before the smith asked don't count, and it stops by itself at three.
- **count dug to 3** says how high it goes. It's **short** or **full**, and those are the only two cases to write.
- **with** means the tool in use, not one in your pack. Carrying the magic pickaxe while digging with a plain one doesn't count.
- **It isn't only for counting.** It can set any fact of the quest:
  - `on kill beast with bow { kill = byBow }` is Bori's double pay, now in the quest above.
  - `on take ring { found = yes }`

**When not to use it**
- If the world can answer, ask the world. "Bring me three gold ore" looks in your pack, and ore you already had is fine: that's the short talk and the full reward.
- "Dig three with this pickaxe" needs `on`, since only the doing counts.
- So the test is: **does it matter that you have it, or that you did it?**

**The trap in it**
- You dug 20 before the quest, and now the mine has only two left. The quest can't be finished.
- The WGL has to promise enough: the mine holds at least three when the quest is offered, or the quest puts them there.

**What the checker catches,** tried on this quest:
- An act the game doesn't have.
- A count nothing adds to, and the dead end that follows.
- A full count with no rule for it.
- An `on` that can never happen.

## Revisit: the rare cases (Ken, 27 Dec 2026)

Some cases are too rare to write: you cripple the beast for good and never kill it. The quest marks them, and the AI writes them only if they happen.

```
  world beast: alive -> dead | rarely other

  // the last rule: any rare case not written
  else {
    revisit
    journal "Tell {bori} what happened."
    compass bori
    bori "What happened down there?"
    > "It can't hurt anyone now."
        { pay 20; deal = paid }
  }
```

- **other** is anything the game reports about the beast that the quest has no word for: crippled, tamed, turned to stone, walled in.
- **rarely** marks a value as rare. Only a rare value may be left to `revisit`.
- **What happens when it comes up:**
  - The game tells the AI what happened, in a sentence, with the quest and everything done so far.
  - The AI rewrites the rest of the quest.
  - The checker proves it, starting from where the player is now. If it finds a mistake, the AI gets it back to fix.
  - Only a proven quest replaces the old one.
- **It starts the moment the beast is crippled,** not when you next talk to Bori. You're far away in the tunnel, so it's usually ready before you're back.
- **Until it's ready, the lines written in `else` are used.** They fit any case, and they end the quest properly. So if the AI fails, the player still gets paid, and the failure is logged for us.

**The remainder, not the whole**
- What's been said, promised and paid stays. Bori offered 20 salt, so Bori still owes 20 salt.
- People and places the player has met can't change.
- Everything after this moment is free: a new choice, a new ending, a new turn.

**It can't be used to skip work**
- The checker refuses a `revisit` in any case that isn't rare. (A `twist` is allowed anywhere, since its plain version is always written.) Yes, no, killed it, already dead: always written.
- It counts the ones left, so we can see them. A quest with none is finished; a quest with a few is fine.
- We can also ask for a revisit ahead of time, while a quest is being written, if a case turns out not to be so rare.

**Tried on Bori's quest:** 11 rules, 48 situations, 5 of them left to revisit, no errors. With the `else` taken out, it listed those 5 as not handled. With the "it's dead" rule taken out, it refused to let `revisit` cover for it.

**What worries me**
- It lets the AI write again while you play, which is what went wrong before. Three things hold it: short lines, the checker, and that it's rare. The checker still can't tell a dull line from a good one.
- It costs about 10 cents each time, by my estimate. Not measured.

## What it can't catch

- Whether the quest is any fun, or the lines make sense.
- A fact the quest never mentions. If the player could sell the bow and it weren't marked `plot`, some rule would have to say what then. The checker reminds you of any thing a quest gives out unmarked. For the rest, the fix: each kind of thing brings its own standard facts (a person or creature is alive or dead, a thing is somewhere), so they can't be forgotten.

## In the talk page

- A **Quest** button under Topics and Trade. It shows the line and its replies: fixed words, no AI, instant and free.
- Anything typed that isn't about the quest is ordinary conversation with the NPC, as now.

## What it would replace

- The 2020 quests (questData.js) have the same parts: a cast, a journal, a marker, topics. But their conditions are program code, which a checker can't see inside.
- The AI writing each step as you play (tools/live.js) would be switched off.

## What the game would need

- To tell the quest what the player does, as it happens: the act, what it was done to, where, and with what. vox already keeps a list of exactly that, but only passes on four acts: travel, take, drop and fight.
- For scenes: people who can walk up to you, hold something out, and swing without harm. (Talking is there already: vox has a panel for a line and its replies, and a compass.) Also to say whether your shield is up, which way you face, and whether you stopped a blow.

## Left out for now

- Templates, random casts, timers, and quests that depend on other quests.
