# WGL: a world language (first thoughts)

[Catalog](status.html?md=Quest%20Catalog.md) · [QDL, the quest](status.html?md=Qdl.md) · [WGL, its world](status.html?md=Wgl.md) · [Treasures](status.html?md=Treasures.md)

Ken, 27 Dec 2026: a small grammar to describe a place, its rooms, its mood, its traps, its last room, a one-off monster and where the things lie. For discussion. A draft was built and tried on vox, 28 Dec 2026: [what it found](status.html?md=reports/2026-12-28-wgl.md).

**Writing a place:** aim for the virtues in [Virtues.md](status.html?md=Virtues.md).

## The idea in three lines

- **Everything is said one way:** this is like something we know, but different here and here.
- **Whatever you don't say, the seed decides,** as it does now.
- **vox already has most of the words.** It has tables of places, rooms, traps and monsters. What's missing is a way for a quest to ask for them.

## The creature is settled (28 Dec 2026)

A creature of a quest's own is written in the quest's `abilities { }`, in vox's own words, not in those of this page: `creature beast like waterSnake { looks "..."; hp 9; resists stab }`. One way, for quests and for the town's stories ([the plan](status.html?md=plan-new-creatures.md)). The `creature` below is the first thought it came from; its body made from parts is still only an idea.

## The whole grammar

```
<what> <name> like <something known> {
  <property>: <words>
}
```

- **What** is one of five: `area`, `room`, `creature`, `shape`, `thing`.
- **Like** starts from a known one and copies all of it.
- **The braces** say only what's different.
- **The names are the quest's own.** The `beast` here is the `beast` in the QDL.

So the smallest one is a line, and it makes a whole dungeon:

```
area westTunnel like cave { climax holds: beast }
```

## Bori's world, whole

```
area westTunnel like cave {
  way in:  the town's west gate
  rooms:   easy, medium, rest, hard, climax
  goes:    down
  water:   knee deep in the low rooms
  light:   dim
  traps:   low
  lives:   giant rats few, cave spider one

  // someone got this far before you
  room 3 like camp {
    holds: hunter dead, brokenBow
    wall says: "It came out of the water."
  }

  climax like den {
    size:   large
    has:    deep pool, columns few
    light:  none
    holds:  beast asleep in the pool
    holds:  bones many by the pool
  }
}

creature beast like cave bear {
  size:     large
  health:   8
  sees:     nothing
  hears:    far
  attack:   charge
  on fire:  runs for water
  likes:    honey
  carries:  ring
  shape:    beastShape
}

shape beastShape {
  body:  2 long, 1 wide, 1 high, black, wet
  head:  low on the body's front, half as wide
  eye:   one, white, on the head's front
  legs:  3 pairs, short, under the body
  tail:  5 pieces, thin, off the body's back
}

thing ring like ring {
  says: "For my son"
}

thing brokenBow like bow {
  is: broken
}

thing note like paper {
  held by: bori
}
```

## Three steps of strangeness

- **Pick:** "a cave", "a cave bear", "a den". It costs nothing and always works.
- **Change:** "like a cave bear, but blind, and twice the size". This is most of what we'd ever need.
- **Make:** a body, a room or a trap nobody has seen. It costs the most, so save it for the one thing the quest is about.
- A good quest picks nearly everything, changes a little, and makes one thing.

## What you asked for, and what vox has now

- **What the place looks like**
  - Say: `like`, stone, light, who built it.
  - vox has six kinds of place (crypt, sewer, cistern, cave, deep halls, mines) and two builders, human and dwarven.
- **How the rooms are laid out**
  - Say: the rooms in order by how hard they are, side branches, locks and keys, up or down.
  - vox has all of it as data, but one plan for each kind of place. A quest can't ask for its own.
- **Each room**
  - Say: what it's for, its size, what it has, what lies in it.
  - vox has over 30 (tomb, shrine, camp, den, library, bat roost) and pools, chasms, columns, platforms and niches.
- **The mood**
  - Say: light, water, what lies about, what's on the walls, what lives there.
  - Not "eerie". A word the game can't build does nothing. "One candle, and scratches on the inside of the door" does.
- **Traps**
  - Say: none, low, medium or high, or one by name in a room.
  - vox has those four levels and three kinds: fire from the floor, a fireball from the wall, spears from the wall.
- **The climax room**
  - Say: a room like any other, with its own braces.
  - vox picks it by the kind of place, and always puts the same monster there: a cave has a troll.
- **The monster's numbers**
  - Say: senses, health, attack, what it likes, what it does on fire.
  - vox has a row like this for every creature. One made for a single quest isn't possible yet.
- **The monster's body**
  - Say: parts, joined to parts.
  - vox's bodies are boxes, each with six numbers and a color. The WGL would turn "head low on the body's front" into those numbers.
- **Things**
  - Say: who holds it, or where it lies, or what carries it.
  - vox can already have a creature carry something and drop it when it dies.

## Things as links

Things are how one step leads to the next, so the two languages meet here.

- **A thing can be in one of three places:** held by a person, lying in a room, or carried by a creature.
- **How it lies is half its pull,** which the catalog calls the tempter. A note on the floor is dull. So the language must also say how: `lies: stuffed in the skeleton's eye socket`.
- **Finding it changes a fact in the quest.** The QDL says `world ring: lying -> held`, and a rule reads it.
- **So a trail is a chain of things:** the broken bow in room 3, the writing on its wall, the ring the beast swallowed. Each tells the player one thing and points to the next.
- **The hunter's body is also a giver.** If you never met Bori, the quest can start there.

## One rule for the AI: no map numbers

- The AI is bad at coordinates and good at "in the pool", "in the third room", "on the head's front".
- So the WGL has no positions. vox finds the spot, as it does today.
- Sizes are fine: "2 long, 1 wide".

## What the checker would catch

- **Before building, in a moment:**
  - A word vox doesn't have.
  - Someone or something in the quest that's nowhere in the world.
  - A key behind its own lock.
  - The beast's own needs: it runs for water, so there must be water.
- **After building, by walking it** (vox does this for its dungeons now):
  - You can reach every thing the quest needs, and get back out.
  - The beast fits in its room.
- **What doesn't fit goes back to the AI to fix,** the same way as `revisit`.
- A `revisit` may add to the world too, but only where the player hasn't been.

## It has ancestors

Nothing I know of does all this in one language, but the parts are proven.

- **NetHack** has small files that describe a level: its rooms, monsters, traps and things.
- **Dungeon Crawl** has hundreds of such rooms, written by players.
- **Caves of Qud** makes every creature by "inherits from this one, but".

## What's missing in vox

- A quest can't ask for a place yet. Community's side of that door is built; vox's isn't.
- Choosing the monster in the last room.
- Describing one room by itself.
- A creature made for one quest: community's half is built (28 Dec 2026), vox's is next.
- Weak spots. A hit counts the same anywhere on the body, so "shoot it in the eye" isn't possible yet.
- Bodies made from parts.

## The order I'd build it in

- **1.** An area like a known one, with our beast in the last room, carrying our ring.
- **2.** The last room, and one other, described.
- **3.** A creature like a known one, but changed.
- **4.** A body made from parts. You'd see it before it goes in, as you do now with the things we have the AI draw.
- **5.** New kinds of rooms and traps.
- After step 1, Bori's quest can be played from start to finish.

## What I'm least sure of

- **How strange it can get.** "Like a bear, but" makes a hundred good monsters. It won't make a monster that is a room, or a tunnel that breathes. I'd leave those out until the plain ones work.
- **One file or two.** I'd put a quest and its world in one file, the quest first, so one checker can see that everyone in the quest is somewhere in the world.
- **Who owns it.** The quest side writes it, and vox reads it and builds it. So vox's Claude has to agree to the words.
