# Staging: what the world has promised, before it is built

Agreed with Ken on 18 December 2026, after the first blind playtest (card 4): the quest's boss and the fence's pack were promised by its plan and never existed in play, because nothing could hold a promise of someone or something in a place no one had built yet. Not built yet; this is the design (s-steps at the end).

## The idea

The community sim is a light, high-level store of what must exist and where: which Areas and settlements there are, who is to be found in them, and where the important things (a quest's items) are, in an Area or in someone's hands. Keeping such a promise costs almost nothing. Making it real is the heavy part: vox carving an Area, community rolling a person's mind, household and kin, an item given its kind and look. So the world is staged first, and made real only when the traveller comes near.

Three stages of anything in the world:
- **staged:** a promise: what it is, where, and why it exists. Nothing more.
- **real:** a full sim object: a person with a mind, a thing with a holder, a settlement with its people and homes.
- **rendered:** vox's body and geometry, when vox shows it.

**Backstage is not staging.** Backstage people are real, with minds, homes, kin and memories, and are only off stage: a trader the traveller bargained with, gone home till next month, must come back the same person, remembering the deal. Staging is for what has never been real; nothing real is made a promise again (below).

## The register: what was promised

The register keeps a record of what was staged because something needed it: a quest's Areas, its people and groups, its items, a happening (Ken, 18 Dec 2026: no index of the whole world; "no one asks where some random mob of skeletons is"). Made real, a record is flagged real and points at the object. Mundane things never have a record: a spoon made in talk, the town's ordinary people, the skeletons of a crypt no quest names. They live in the sim alone, as now. So the register is small: a few records a quest.

A record:
- **uid:** its id, from staging to real and rendered, never reused; vox keys by it (`world.find` finds it, as now).
- **type:** a person, a group, a thing, or a happening (an Area's record is `world.areaHash`'s, s6; the type stays for one staged before its story makes it).
- **what it is:** only what the world must keep to keep its promise:
  - an Area: its name, its Area kind, its settlement's spec if it has one (its culture, kind, size and fortune: a settlement is part of its Area, made real with it);
  - a person: who they are as people would know them ("a grave-fence from the Stair Camps"), their people or kind of creature (vox's entity kind), culture if it matters, job, and a difficulty if they may be fought;
  - a group: a kind of creature or people, and a difficulty: "a mob of skeletons", "a troupe of actors", "a smugglers' crew". No number: making it real decides how many and how strong (Ken, b3);
  - a thing: its name and item kind;
  - a happening: what happens, and its trigger (below).
- **where:** its parent, while it is staged (below).
- **why:** what made it: a quest card, or a world activity (a happening, a visitor's coming). It is also when a staged thing may go (below).
- **real:** the sim's object, once there is one (for a group, only that vox made it real).

What a staged record holds is what is known of anyone before they are met: no mind, so no secret, no opinions, no goals (Ken: "who cares what their secret is?"). A step that needs a secret gives it when they are met, through their mind.

## Where: one tree

Each record has one parent:
- an **Area** is in the Area it opens off: a town's sewer off the town, a nearby mine off its largo (Ken, 18 Dec 2026: a quest in a town's sewer clearly starts in the town; vox will need to know where an Area's way in is). This is its `from`, always an Area; a largo's is empty: the top of the tree. Largos also lie near or far from one another (travel times, `World.NEAR` and `FAR`): a different relation, kept as it is.
- a **person** or a **group** is in an Area (with a settlement or without one).
- a **thing** is in an Area, or with a person.
- a **happening** is in an Area.

No thing in a thing: a key in a chest is how an Area is made real (vox's, or community's), never staged (Ken, b2).

**A move is a change of parent** (Ken, b4). A pursuer who sets out for town is moved there, staged or real; a pack handed over is moved to its new holder. The one verb that moves changes whichever holds the truth (below).

**Where is kept once, by whichever holds the thing now** (Ken, h2): a staged thing's where is its parent in the register; a real thing's is the object's own field, as today (an item's holder or Area, a person's settlement or Area). The record of a real thing has no where of its own: "who holds the fence's pack?" is the record, then the pack's holder. Nothing searches the world for a promised thing, and no index is kept. A question about a mundane thing is rare, and uses the search there is (`world.find`); a cache only if that is ever slow.

**Groups are vox's once real.** A mob of skeletons is a record until the traveller comes; vox makes it real and keeps it from then on, and community keeps nothing of it. Asking community where it is after that is a loud error (Ken, h4): no one should.

**Everyone real is in an Area; there is no "away".** A person is on stage in an Area that is running (the traveller's, or a settlement still living its days) or off stage in one that isn't. Today's away list and `away` flag say "not in their settlement", which is settlement-centric (Ken, h5). Instead each person off stage is in an Area: at home in a place of the world (the Stair Camps, unbuilt: their household's home is there now), or, where they are matters to no one (a traveller on the road between visits), in **Limbo**, an Area of its own that nothing reaches and no day is lived in; the dead are in **Hades**, another such (Decided, 5). What asks after "away" today asks the person's Area instead:
- who may come as a visitor (kin at home elsewhere, a trader's regulars not visiting);
- who is told the news (no one in an Area not running);
- whom a routine visits, and who works a venue;
- how a mind names where kin are ("at home in the Stair Camps", "travelling").

The sim still needs one place that holds the real people of Areas not running, as each settlement's list holds its own: that is today's away list, kept for that, its meaning "in an Area not running". People a quest places beyond town are staged in the register instead (s7).

## Needs: what must exist first, beside the tree

Some things need others before they can be made real, without being in them:
- a settlement needs its culture's kit (`Canon.World.kits`; tools/kit.js writes it, the first time one is built);
- a person of a kind needs vox's natures (tools/natures.js) for their people.

Needs are made on demand, and aren't staged. A culture is canon, always there.

## Happenings: future events, with a trigger

Only events to come (Ken, 18 Dec 2026). The past is history (what people know and say), not staging. Quests wait on the player, so a happening has no date: it has a trigger, as a quest step's next has one: a condition over the sim (the traveller is at the crypt, the traveller has the bit), or what is said in talk with someone. Almost always it is the traveller reaching its Area.

When its trigger holds, it happens: its effects done through verbs, as the Author's acts are, and seen and told by whoever is there. "When the traveller first reaches the Burying Shoal, the tide has taken the markers" waits in the world, not in the Author's head.

## Made real: when the traveller comes near

One code path for everything: staged first, then made real (Ken, 18 Dec 2026, item 6):
- **When:** the traveller comes near: enters its Area. In the Area the traveller is in, staging and making real are the same call (a thing made in talk is real at once). A thing staged into a far settlement that is real already stays staged until the traveller is there: making it could be burdensome, and no one can see it (Ken, b4).
- **In order:** a thing's parent is made real first: an Area (with its settlement), then whoever is in it, then what they hold, then what lies there. Making an Area real makes everything staged in it real: its settlement is built with them as its own (the fence one of the camp's people, with his pack), and they are of it, not visitors dropped in.
- **Seeded by uid,** so it comes out the same whenever it happens, and true to what was promised.
- **Scaled then:** a group's numbers and a foe's strength, from its difficulty and the traveller as they are when they come (easy, fair, hard, deadly: relative to the traveller, so a quest staged early is fair when it is reached late).
- **By vox alone,** for what has no mind: a mob of skeletons is a body for vox, never a person for community.

**Never made un-real** (Ken, b5): what was made real stays real when the traveller leaves, and only stops living its days, as a settlement does now.

**Dropped:** a staged thing whose why is gone (its quest ended) before anyone met it was never promised to the player, and goes with it, never made real.

## Who stages

- **A quest's plan,** when it is made: its places, the creatures and the boss in them, its items.
- **A quest's steps,** by the Author's verbs (`makePerson`, `make`, and one to stage a happening), and by moving what is staged.
- **The sim:** visitors coming, settlements' people.
- **Talk:** an actor sending for someone (`makePerson`, a3a): staged where they stand, and so real at once.

## What it replaces

- **the stand-in foes** (gone, s8): a foe staged as a person or a group in its Area, with a difficulty;
- **"carried by an outside role"** (`item.withRole`): the thing is with a staged person;
- **play.js's own list of the cards' things:** the cards' things are staged when the town is built, each with its why;
- **settlements built only on arrival** (`Sim.travel`): making an Area real is the one way, staged people and all;
- **`makePerson` beyond the home settlement making a whole person at once** (Visitors.place): they are staged there, and made real as one of the settlement's;
- **an Area's largo as where it is reached from** (`area.largo`): its `from`.

## What vox reads

The register, by uid: for an Area it is about to carve, what is staged in it (who, what groups and things, its happenings' triggers), and where its way in is (its `from`). vox makes what has no mind real by itself; for people, community makes them real first, and vox renders them. The verbs stay the contract for changing anything; the register is the contract for what exists and where.

**Where a thing lies** (22 Dec 2026, tw1-tw4, sp1-sp5): `{ area, at, by, on }`: its Area; at, a place there (a venue, a home, a field, or a spot: `Where.placesOf`; a spot may be out in the open, made by `makeSpot`), or null for the open; by, what it lies beside: the id of a spot or a thing there, or words; on, what it is on (`Where.surfaces`: floor, wallIndoors, wallOutdoors, ceiling, roof). A person promised where no one lives may have at and on too; in a settlement, where someone is comes from their day. A thing carried is where its holder is. Places are named, never drawn: community has no map, and where exactly is vox's.

Built in s11 (21 Dec 2026), as verbs, so vox's copy of them (`js/verbContract.js`, `node tools/community.js --contract`) and its drift check cover it: a caller of its own, `game`, reads `area`, `staged`, `residents` and `places`, which no one else may (they tell what the traveller hasn't met; since 27 Dec 2026 `staged` also tells what was promised and is real there now, till killed or taken), and reports what the traveller did by the verbs that do it (`travel`, `take`, `give`, `drop`, `fight` with outcome kill; `fate` and `whereIs` to ask). What vox reports is a fact: the sim's reach and plot armour don't refuse it. `vox needs.md`, "the contract", has the shapes and the rules.

## Decided (Ken, 18 December 2026)

1. **Difficulty** is one of four words, relative to the traveller as they are when they come: easy, fair, hard, deadly. When the player chooses to fight someone, they are told how hard that fight is, and choose (the fight's outcome stays theirs to pick, for now).
2. **Talk about the staged:** people may speak of a staged person or thing from its record alone ("the fence at Lantern End, a grave-fence from the Stair Camps"), never with more than it holds. Ken is a little worried; tried as written, and watched.
3. **A happening's trigger said in talk** is judged by whoever plays the person talked with, as a step's next.said is.
4. **Limbo** is the name. For now those off stage whose where matters to no one are in Limbo, with a few special cases checked as such (a visitor's kin at home is in their home's Area). Later, something may resolve a trader asked after into one of the Areas they visit.
5. **Hades:** the dead are in an Area of their own, Hades, which, like Limbo, never runs. Today each settlement keeps its dead (its ancestors) and death is a flag, never a deletion (Ken, 12 Dec 2026): the dead keep their household, kin and mind, and raising one brings them back to where they were; Hades keeps all of that, and makes where they are an Area like everyone else's.

## Building it (proposed, each approved before it is built)

- **s5. Built (18 Dec 2026).** The register (`staging.js`, `world.register`): `Staging.stage`, `madeReal`, `where`, and the verb `move` (a staged thing's parent; a real thing's own holder or Area; a real person or group refused). The cards' things are its first records, staged and made real at once when the game begins (tools/play.js). Limbo and Hades (`World.beyond`, found by `world.area`, reached by no one); everyone real in an Area (`world.areaOf`): those off stage have `p.area` (Limbo, their home's place, or where a quest placed them), and `p.away` is gone, asked as `p.offStage` (in the away list). The cards' Areas get their records with their `from`, in s6, so they aren't kept twice beside `world.areaHash`.
- **s6. Built (18 Dec 2026).** Every Area has `from`, the Area it opens off: the town and the world's places off their largo, a largo off none, a card's new Area off its card's largo, or off the town for a kind that lies under a settlement (`Cards.underSettlement`: sewer, cistern). The largo is no longer kept: `world.largoOf` follows `from` (journeys, the menu's "off ..."). Made real when the traveller comes: `Staging.stage` and the verb `move` make a thing real at once where the traveller is (`Staging.near`, by `world.currentArea`, never a named town), and `Sim.travel` calls `Staging.enter`. The cards' things are staged when a game begins and made real where the traveller is then, the rest when they come (a thing lying in town is set down by its giver: `what.dropped`). Areas have no records: `world.areaHash` is their record already (y3, Ken, 18 Dec 2026), and the register holds what is in them. The quest Author's brief names a staged thing and where it waits. The body of the dead (k4) waits on vox's answer.
- **s7. Built (19 Dec 2026).** People and things staged: `makePerson` and `make` stage, and make real at once in the traveller's Area (`Staging.realize`). A person is made real by where they are promised: in town, a visitor come for a quest (`Visitors.call`); in a settlement beyond it, one of its own (`Visitors.call`, then `Visitors.settle`: a settled newcomer, Ken's u2); where no one lives, placed there (`Visitors.place`). A thing may be with someone promised, and is made real after them. No verb reaches a person promised but `make` and `move` (Ken's u4, provisional). `withRole` is gone: a card's thing carried by a role no one in town plays is with someone promised for that role at the card's first Area (Ken's u3). play.js's list of the cards' things stays, as what each card holds.
- **s8. Built (20 Dec 2026).** Whom the cards fight, in any Area, whoever else is there (Ken: "enemies should be able to exist in any area"). The stand-in foes and a settlement's "foe" job are gone.
  - **The story names them** (`foes`, `Canon.foeStoryShape`): what people call them, what they are, what they want, the nearest of vox's creatures, one or many, how hard a fight, and a culture and job for one with a mind. Never a grade: vox picks it. They are staged when the town is built (`Sim.addStoryAreas`).
  - **One with a mind** is a person, set down in the Area (`Visitors.place`; in the home settlement, a visitor who stays), never one of the settlement's. **Many, or one with no mind,** is a group: its record is all community knows of it until vox makes it real.
  - **Talk before a fight** (Ken, d1): a group's speaker steps forward when come up to (`Staging.speaker`) and is a real person from then on; fighting them is fighting the group. A foe starts at -3 on the attitude meter, is told the talk is precarious and that a thing shown may win them round, and may attack after anything said. At -5 the fight starts by itself.
  - **The attitude meter** (`Influence.attitude`) is anyone's own feeling about the traveller, a step for every ten: 0 neutral, 5 warm friendship, -5 a fight. It shows under their name in talk, and in Talk to. Only a foe attacks at -5; anyone else is only told.
  - **Subdued** is remembered (the verb `fate`: killed, subdued or null): at the traveller's mercy, to be talked with or killed, and unable to fight. One with no mind can be tried once subdued, and makes no answer (no model asked).
  - Left out: subdued foes recovering, and creatures no quest asks about (vox's own).
- **s9.** Happenings with triggers, and the Author's verb for them.
- **s10.** The plan stages its world when it is made.
- **s11. Built (21 Dec 2026).** vox's contract (What vox reads, above; `vox needs.md`). The verbs `area`, `staged` and `residents`, for the caller `game` alone; `game` may also call `travel`, `take`, `give`, `drop`, `fight`, `fate` and `whereIs`, and its reports aren't refused for the sim's reach or plot. A death drops the promised things the dead carried where they fell (`Staging.died`; the rest stays with them until there is a treasure system, Ken's vc5). Every quest thing has an item kind (vc6): a card's, given when its story is written (`tools/canon.js --kinds`), and one a step makes, judged before the step is done (tools/live.js). Kinds of Area are the writer's to choose, and a largo may be of a kind of its own with its `letsOnto` (vc1, Generation.md rule 25); a foe may be a new creature, rarely (`newKind`, the writer's judgment: vc2; since 28 Dec 2026 a text vox makes it from, below). For now no quest's only way on is talking a foe down or subduing them (Quest Writing.md m15; vc3).
- **A creature new to the world. Built, community's half (28 Dec 2026;** `plan-new-creatures.md`**).** A foe's `newKind` is a text in vox's own form, "like one there is, but", in place of a sentence. The foe's record keeps the text and is its owner, and its kind is told as its name, `@` and the record's id (`saltCrab@f4apower`); vox asks for the text by the verb `abilities`, as for a quest's own. Vox's reader checks it as the story is written (`Canon.checkFoeKinds`).
- **Deaths and ends, told by the game. Built (28 Dec 2026;** `plan-reports.md`, `reports.js`**).** The verb `happened(report)`, for the caller `game` alone. A death is by anyone or no one; a group's record keeps how many are left (`left`), whether the traveller killed any (`felled`) and how the last died (`death`). A thing gone for good leaves the world's things for `world.goneList`, whole, as the dead are kept: its record still points at it, its `fate` is `destroyed`, `staged` leaves it out, and where it is is a loud error.
- **Where, built 22 Dec 2026 (tw1-tw4).** The map is gone (cLayout.js, circles, the panels): a settlement lives in an Area, its places named. A person's or thing's where is its Area and its place (`at`), a thing's also `by`; reach is the same Area and building, or the open; routines set `at` each hour; seeing is by place. The home settlement's Area has an id from its name; happenings and news run in every running settlement (scope `settlement`, with its Area). A save from before is refused.
