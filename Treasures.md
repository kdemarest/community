# Treasures: a brainstorm for vox

[Catalog](status.html?md=Quest%20Catalog.md) · [QDL, the quest](status.html?md=Qdl.md) · [WGL, its world](status.html?md=Wgl.md) · [Treasures](status.html?md=Treasures.md)

Ken, 27 Dec 2026: objects you pick up that truly improve what you can do, whatever your Legacies. The golden statues are the first of them. Ideas for vox. **DONE** before an idea: built and tested. The first 18 are in your game since 26 Dec 2026; the 11 that say "not in your game yet" wait to be published.

## What was in vox before

Seven golden animals, and a backpack. They lie in chests, no two alike in a dungeon.

- **Fish:** you swim as fast as you walk.
- **Spider:** you climb any wall.
- **Frog:** you leap 2 blocks further.
- **Cheetah:** you sprint faster, 8 blocks a second and not 6.
- **Dolphin:** you hold your breath twice as long, 30 seconds.
- **Mouse:** you crawl nearly as fast as you walk.
- **Owl:** you see 8 blocks round you in the dark.

Each took a place in your pack. Built 27 Dec 2026, not in your game yet: they have a row of their own (p1, below).

## How they became data

Built in vox, 27 Dec 2026:

- **One list of what a body can do,** each with its normal number: how high it jumps, how far it leaps, how fast it climbs, which walls it can hold, how far it sees in the dark, how far it reaches, how far it falls unhurt, and so on.
- **A treasure is one line:** its name, which of those it changes, and by how much. Add 2, or times 2.
- **Two for the same power both count.** Leaps add, breath multiplies, and in the dark the farther sight wins.
- **Creatures use the same list.** vox does this already for climbing and crawling: small creatures and the player share the rule. So anything a creature can do, a treasure could give you.
- **Choices use it too (28 Dec 2026).** A quest can offer you a trade in these: see in the dark for good, and have less health for good. [How it's written](status.html?md=Qdl.md). (K7 in the [catalog](status.html?md=Quest%20Catalog.md).)
- **Then a new treasure needs no code,** as long as its power is on the list.
- **Abilities (Ken, 27 Dec 2026).** Not only golden animals: any thing or creature may have a list of abilities, always on or set off by a blow. Built in vox (`vox/plan-abilities.md`), and a quest can bring its own (28 Dec 2026).

## What makes a good one

- **It opens places.** After it, you look at an old wall and think: now I can.
- **You see the lock first.** A ledge just too high, a river too strong, a gap too wide. Weeks later you come back.
- **You feel it at once,** without reading a number.
- **It leaves some danger.** The owl sees 8 blocks, not the whole cave.
- **It isn't a Legacy's work.** Anyone can use it, and no Legacy loses its point.

## The ideas

After each one, how hard it is, from what I found in vox today:
- **one line:** the power is there already. It only needs a new number.
- **easy:** the game has the number, but no treasure can change it yet.
- **work:** needs a new rule.
- **big:** needs something the game doesn't have.

**Jumping and falling**
- DONE **P1. Hare:** you jump two blocks up, not one. (easy)
- DONE **P2. Grasshopper:** you leap 4 blocks further, twice the frog. (one line)
- **P3. Flea:** a second jump in the air. (work)
- DONE **P4. Cat:** you fall twice as far before it hurts. (easy)
- **P5. Moth:** hold jump, and you drift down. (work)
- DONE **P6. Goat:** blows don't push you back. (easy now; not in your game yet)

**Climbing**
- DONE **P7. Squirrel:** you climb as fast as you walk, twice as fast as now. (easy)
- DONE **P8. Ibex:** you jump twice as far along a wall. (easy)
- DONE **P9. Woodpecker:** you climb wood. (easy now; not in your game yet)
- DONE **P10. Lizard:** you climb bare rock. (easy now; not in your game yet)
- DONE **P11. Raccoon:** you climb brick and cut stone. (easy now; not in your game yet)
  - The spider, which climbs everything, then becomes the rare one you find last.
- **P12. Gecko:** you climb across ceilings. (big)

**Water**
- DONE **P13. Salmon:** you swim up a strong current. (easy) Every current in vox is weak enough to swim up without it, so for now it only makes you quicker.
- DONE **P14. Whale:** five minutes of breath. (one line)
- DONE **P15. Crocodile:** you see clearly under water. (easy)
- DONE **P16. Otter:** your lantern stays lit under water. (easy now; not in your game yet)
- **P17. Water strider:** you walk on water. (big)

**Seeing and sensing**
- DONE **P18. Fox:** you see 16 blocks in the dark, twice the owl. (one line)
- **P19. Mole:** you feel living things through walls, as a ghoul does. (work)
- **P20. Magpie:** treasure glints, even through a wall. (work)
- **P21. Canary:** it sings when gas or a trap is near. (work)
- DROPPED **P22. Rooster:** you know the hour, even deep down. (Ken, 27 Dec 2026: the hour already shows on everyone's screen)
- **P23. Pigeon:** your Compass can always point to the way out. (work)
- **P24. Bat:** clap, and you see the shape of a dark room for a moment. (big)
- **P25. Hound:** you see the tracks of whatever passed. (big)
- **P26. Raven:** you can read the old writing that others can't. (big)

**Not being noticed**
- DONE **P27. Lynx:** crouched, you're seen from half as far as now. (easy)
- DONE **P28. Snake:** you have no smell. Rats don't come for your food. (easy now; not in your game yet)
- DONE **P29. Scarab:** the undead can't feel your life. A ghoul walks past you. (easy now; not in your game yet)
- **P30. Lamb:** beasts leave you be until you strike one. (work)
- DONE **P31. Chameleon:** stand still, and nothing sees you. (easy now; not in your game yet)
- **P32. Firefly:** a soft light with both hands free, and it doesn't give you away. (work)

**Hands and pack**
- DONE **P33. Donkey:** two more places in your pack. (easy)
- DONE **P34. Hamster:** everything piles twice as high. (easy)
- DONE **P35. Monkey:** you reach a block further. (easy)
- DONE **P36. Falcon:** you throw twice as far. (easy)
- **P37. Badger:** you dig with your bare hands. (work)
- **P38. Ox:** you push heavy blocks. (big)

**Taking harm**
- DONE **P39. Tortoise:** 7 health, not 5. (easy)
- DONE **P40. Starfish:** you start to heal after 5 seconds, not 10. (easy)
- DONE **P41. Camel:** a full stomach lasts twice as long. (easy)
- DONE **P42. Mongoose:** no bite makes you ill. (easy)
- DONE **P43. Salamander:** fire hurts you half as much. (easy now; not in your game yet)
- DONE **P44. Boar:** nothing knocks you down to a crawl. (easy now; not in your game yet)
- DONE **P45. Hedgehog:** whatever bites you gets hurt. (easy now; not in your game yet)
- **P46. Phoenix:** once a day, a killing blow leaves you standing. (work)

**Odd ones**
- **P47. Worm:** you fit through a gap half a block high. (big)
- **P48. Parrot:** you understand what goblins and kobolds say to each other. (big)

## How many are easy

30 of the 48, not ten. The ten were only the ones I'd have built first.

- **19 from the start:** 18 are DONE, and the rooster was dropped.
- **11 more, DONE 27 Dec.** Each was real work before powers were data.
- **The 18 left** need a new rule, or something the game doesn't have.

## As a quest

- This is type **T9, Treasure**, in the [catalog](status.html?md=Quest%20Catalog.md). In a Fetch, someone else gets the thing. In a Treasure, you keep it.
- The best tempter is somebody who had it: "He walked down there with no lamp, and never tripped."
- The best lock is one the player has already met and given up on.

## Questions for Ken

~~p1. Should treasures use up places in your pack?~~ answered 27 Dec: No. They get a row of their own, and all of them count. Built 27 Dec, not in your game yet.
~~p2. Should every treasure be a golden animal?~~ answered 27 Dec: Yes.
~~p3. Shall I send vox this list, with the ten easiest to build first?~~ answered 27 Dec: all the easy ones, in a separate task (`vox/HANDOFF-treasures.md`); each is marked DONE above once it works. And 27 Dec: "there must be more than ten that are easy": 30 are, and the 11 left were built too
