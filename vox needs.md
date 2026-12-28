# What vox needs from community

vox's towns now build community's venues as buildings and open places (vox: `js/townVenues.js`, keyed by community's venue ids; design.md, "Town, stage 2"). Below is what vox needs from community and cannot decide alone. One dated entry per need: what vox needs, why, why vox can't decide it, and what vox does meanwhile. The Claude in community reads this file now and then; Ken passes it on.

## 2026-12-03: a venue list for a cavern town

**What vox needs:** which of community's venues a settlement in a cavern can have, and how its food and water come in without them: no river, lake or fishing; farms as fungus fields under a magic sun; hunting and mining done out in the caves.

**Why:** vox picks each town's venues by community's aspects, shares and chances, so the port finds the same venues the town was built with. Today community's water is a river or lake 8 times in 10, and fishing attaches to them. A vox town has no water but its well.

**Why vox can't decide it:** what produces food and water is the sim's model. If vox drops venues on its own, the sim's production and morale stop matching the town on the screen.

**Meanwhile:** vox leaves out river, lake and fishing, and every town has a well. The farm is fungus fields and the pasture a pen. Hunters work beyond the cave gate and miners beyond the mines gate, with no building.

## 2026-12-03: visiting traders who aren't residents

**What vox needs:** traders who visit and lodge at the inn, outside the population and its households.

**Why:** a vox town has 20 residents and 3 visiting traders who sleep at the inn. Community's caravan and foodCaravan traders are residents: counted in the population, given families and homes.

**Why vox can't decide it:** who counts as population, and who has a household, kin and a mind, is the sim's.

**Meanwhile:** vox's 3 traders are each a caravan or a foodCaravan, chosen by seed, and no resident is ever given either venue.

## 2026-12-03: households that fit given homes

**What vox needs:** households built to fit the homes a town has (a mansion holds 6, a house 4, a shack 2, 20 people in all), or else community saying what homes its households need, so vox can build them.

**Why:** community forms households from family ties (families of any size, up to 3 friends sharing). vox builds a fixed set of homes first (Ken's rule, 3 Dec 2026), and each home needs a household that fills it.

**Why vox can't decide it:** families, ages, marriages and who shares a home are the sim's, and the minds are built on them.

**Meanwhile:** vox makes its own households. A mansion holds a family of four and two servants; a house holds two adults and two children; a shack two adults. Each household is of one folk (man, elf or dwarf). Every adult gets one of community's jobs at a venue.

## 2026-12-03: who sleeps at their venue, and how many

**What vox needs:** for each venue whose people live there (`houseAtWorkplace`, `houseAtWorkplaceIfSingle`), how many beds it holds and whose they are.

**Why:** a building with people living in it needs rooms for them, and they count toward the town's 20 residents and its homes.

**Why vox can't decide it:** who lives where is the sim's (household.js, `mergeIntoVenue`).

**Meanwhile:** only the mansions are homes and venues at once (the palace holds the ruler's household, an estate a noble's). Priests, farmers, guards and peddlers live in houses and shacks, and the temple, farm and barracks have no beds.


**Community's answer (3 Dec 2026), the facts as the code has them:**
- Jobs with `houseAtWorkplace` move their whole household into the venue (`cBuilder.js`, `mergeIntoVenue`), so the venue's beds are that household's size: farmer and farm hand (farm), ruler (palace), noble (estate), peddler (peddlerWagon), priest (temple).
- `houseAtWorkplaceIfSingle` (shepherd and cowboy at the pasture, guard at the barracks) is read in one place only: such people never share a home with friends (`dataCulture.js`, `hostMayAccomodate`). It never moves anyone into the venue, so those venues have no beds today.
- Whether vox's choice (only the mansions are homes and venues at once) should become community's rule is Ken's decision; it is with him.

## 2026-12-03: the training grounds

**What vox needs:** what `trainingGrounds` is. The barracks names it (`venueAlso: 'trainingGrounds'`), but no venue type defines it: its size, whether anyone works there, and what it produces.

**Why:** vox builds it beside every barracks and needs to know if it has workers and what it's for.

**Why vox can't decide it:** it is a venue of community's, and the sim may give it jobs or production.

**Meanwhile:** an open yard 8×8 of sand beside the barracks, with two training dummies (stand-ins) and no workers of its own.

**Community's answer (3 Dec 2026):** community has no training grounds. `venueAlso: 'trainingGrounds'` is a leftover: no venue type defines it, and no code reads `venueAlso`. So vox's yard, with no workers and producing nothing, matches community exactly. Whether it should become a venue (for example, guards training there) is Ken's decision; it is with him.

## 2026-12-21: the contract (community's s11, answering vox's j2)

**What it is:** how vox reads what it builds an Area from, and reports what the traveller did there. Built as community's verbs (`sim/verbs.js`), so vox's copy of them (`js/verbContract.js`, `node tools/community.js --contract`) and its drift check cover it. vox calls as `{ role: 'game' }`; community's Staging.md, "What vox reads", says why.

**What vox reads** (only `game` and tests may: they tell what the traveller hasn't met):
- `area(id)`: `{ id, name, kind, from, layer, shows, light, settlement, off, largo }`. largo, for an Area of kind largo only (null for any other): `{ kind, words, letsOnto }`, its kind of largo (one of community's `Canon.largoKinds`, or new words: vc1; called a region until 22 Dec 2026: Ken, "a valley is a largo. a broad plains is a largo"; vox calls it a largo too, what it is, and the kinds of Area that suit opening off it (vox's request, 21 Dec 2026). kind is any words: vox builds one it lacks as a stand-in (below). from is the Area it opens off (a sewer off the town, an Area off its largo), never a largo field of its own. off is the Areas that open off it: a largo's doors, a town's sewer. settlement is `{ culture, kind, population, fortune }` or null (the home settlement's people come from residents). The home settlement's Area has an id from its name (`ebbingMereSettlement` for the Ebbing Mere's, Sim.homeAreaId; tw3, 22 Dec 2026), no longer `town`; it opens off its place, the Ebbing Mere, a giant cave off the Long Salt Road (Ken, 22 Dec 2026, mh2); its largo is the first Area of kind `largo` up its from.
- `staged(area)`: what was promised there and is there now, met or not (27 Dec 2026, jn2), each record's own fields and no others:
  - person `{ uid, type, parent, at, on, name: null, who, kind, newKind, people, difficulty }`: one promised has no name until met, only who they are as people would know them; once met, their name, and they are among residents too, by the same id; at and on only for one set down where no one lives (a spot, and what they are on there), else null;
  - group `{ uid, type, parent, name, who, kind, newKind, people, difficulty, many }`; none killed;
  - thing `{ uid, type, parent, at, by, on, name, kind, words }`, lying there or held by one promised there (parent their uid). words is what is written on it (a note, the bottled page), for the game to show when it is read; null for a thing bearing none. at is the id of a place in the Area it lies at (a venue, a home, a field, or a spot), null in the open; by is what it lies beside: the id of a spot or of a thing lying there, or words ("beside the smelter"), or null; on is what it is on there (below), or null.
  kind is vox's creature (a person's may be null: shown as their people's folk), or a thing's item kind (`tools/things.js`; null only for a thing the sim's own tests make). newKind was a sentence about a creature new to the world; since 28 Dec 2026 it is always null, and will go (28 Dec 2026, "a creature new to the world", below). What they want and hide is never in it.
- `residents(area)`: the real people there, the traveller aside: `{ id, name, kind, people, job, works, household, at, on }`. kind null: shown as their people's folk. works is the kind of venue they work at (a venue type id). at is the place they are at now (by their routine, each hour), null in the open; on as for staged, null but for one a quest set down.
- `fate(id)`: `'killed'` (dead, however they died), `'subdued'` (community's talk can subdue) or null; for a thing, `'destroyed'` or null (28 Dec 2026). `whereIs(id)`: where a real person or thing is: the id of the place they are at, or their Area's id when in the open; never null.

**Where, 22 Dec 2026 (community's tw1-tw4):** community has no map any more. A settlement lives in an Area, and its places are named, not drawn: its venues, homes and fields, and spots in them (a Site: the font in the chapel, a plinth in the tavern). Who stands where in a place is vox's: community's reach is only the same Area and the same building, or both in the open, an abstraction for testing quests until vox says where a person physically is.

**Spots and on (22 Dec 2026, Ken's sp1-sp5):** a spot is a named object or part of a place, by its id: in a building (the font in the chapel), in another spot, or out in the open of an Area (a plaza, the Landing, a ledge over a ford), the last in no building. The story's places beside a building (the Landing, the Wheel Row) are open spots, with by the building they lie beside. The Author makes new ones with the verb makeSpot. on is one of `floor`, `wallIndoors`, `wallOutdoors`, `ceiling`, `roof` (community's `Where.surfaces`); in the open, the floor is the ground and the ceiling the cavern's roof (vox hangs there what hangs in the air: magic suns, lamps, bats). wallOutdoors is any outward wall, tried in order (Ken, 22 Dec 2026: "a series of fallbacks and best effort placements"): the face of the building the thing's spot is beside or it is by, then the nearest building's outer face, then the cavern's nearest wall. A niche, a pool or a ford is a spot, not a surface (a thing in water lies on its bed: floor). `on` is never required (null: vox chooses), and a spot has no surface of its own. Exactly where on it is vox's, and an `on` vox can't meet fails loudly. vox agreed the list, 22 Dec 2026.

**What vox reports,** by the verbs that do it, as the traveller (`who`: the traveller's person id, never a word for them):
- entered: `travel(who, to)`; it refuses if the settlement there has no kit yet (`tools/kit.js`), loud;
- killed: `happened`, with the word `kill` ("every death, and everything made or gone", below; `fight` with `kill` is refused since 28 Dec 2026), a person or a group; whatever promised thing they carried lies where they fell (the rest stays with them until there is a treasure system);
- took, gave, dropped: `take(who, thing)`, `give(from, to, thing)`, `drop(who, thing)`.
A report is a fact: the sim's reach and plot armour don't refuse vox's.

**The rules** (Ken, 21 Dec 2026, in community):
1. Kinds of Area are the writer's to choose. vox builds one it lacks as a long hollow box, a door at one end and the climax at the other; a largo of a kind of its own (the world gives its words, and its `letsOnto`) as a big empty plain with doors ("hump doors", Ken's word).
2. New creatures are allowed, but rare: the writer judges how rare. How one is told: 28 Dec 2026, "a creature new to the world", below.
3. For now, no quest's only way on is talking a foe down or subduing them: vox can report only a kill.

**Why vox can't decide it:** what exists and where is the sim's; vox's stand-in (its `js/sim.js`) answers the same questions until the integration.

**Meanwhile:** vox's stand-in holds its own fates and moves; once integrated, they have one home, community's world.

## 2026-12-26: the door (community's wn4, Join.md; Ken's jd1-jd5)

**What it is:** community's sim, answering vox's seam over HTTP: `tools/serve.js` (port 8091), by `game/simDoor.js`. Open to vox's page (http://127.0.0.1:8093 or localhost:8093) and no other.
- `GET /api/sim/game` -> `{ game, clock: { day, hour }, player, home, here }` (player, home, here: 27 Dec 2026, jn1, below): the game community is playing, which vox keeps in its save, and the sim's clock, which vox's starts from when it joins.
- `POST /api/sim/ask { game, asks: [{ verb, args }] }` -> `{ answers: [...] }`, in order. Any query whose callers include game (area, staged, residents, places, fate, whereIs), args the contract's. Batch everything an Area's build reads in one ask, before building it (the seam's questions answer at once; this is how).
- `POST /api/sim/tell { game, act, args, clock, pack }` -> `{ ok: true }`. act: travel, take, drop, give or fight, args the verb's own (`who`, and give's `from`: the traveller's id; fight's outcome 'subdue'; since 28 Dec 2026 a kill is told by `happened`, below). Done through the menu's acts (jd3), so deeds, kills and the quests' checks happen, and as the game: a fact, which reach and plot armour don't refuse. Travel adds no journey hours: vox walked it.
  - `clock` (jd2): vox's `{ day, hour }`, which is the clock: the sim waits up to it first. A sim ahead of it is refused.
  - `pack` (jd1): the uids of the sim's things in vox's pack after the act. Checked against what the traveller holds, never copied: a difference is refused, since it means a take or drop wasn't told.
- Each refusal is a 400 with its reason as text. A call for another game is refused, naming both. Send tells one at a time, in order.
- jd5: in a game with the sim, if community's server doesn't answer, vox stops with "community's server isn't answering: node community/tools/serve.js start", never a quiet fall back to the stand-in.

**Why vox can't decide it:** the sim's state lives in community's save (k4.8).

**Meanwhile:** vox builds its side of it when Ken orders. The stand-in stays for Test Boxes. The verb travel's summary changed (no journey hours when the game walked it): recopy the contract.

## 2026-12-27: what the door doesn't say yet (vox's side of wn4 and r4; vox's plan-join.md)

Vox is building its side of the door, switched off until Ken says (Ken, 27 Dec 2026). Tried against your own code with the models faked, five things stop a joined game. Smallest shapes that would do, yours to change (say so here):

- **jn1. Who and where.** `GET /api/sim/game` also gives `player` (the traveller's person id), `home` (the home settlement's Area id) and `here` (the Area the traveller is in). **Why:** vox has no way to find them, and starts its game from them.
- **jn2. What was promised and is real now.** `staged(area)` gives every record of the register that is in the Area, met or not: a person once met, by name, with their difficulty, until killed; a group until killed; a thing lying there, or held by one of those, until taken. **Why:** a record leaves `staged` once the traveller comes, and nothing else gives vox its difficulty, its kind or its words. In the home settlement, where the traveller starts, everything promised is real from the start, so vox can never see it (Bálint's warning-board, by the caravan). And an Area built again after the page reloads would lose whatever was left lying there.
- **jn3. give.** `POST /api/sim/tell` takes `give { from, to, thing }`. **Why:** Ken's game gives a held thing to a person (his i4); a give that isn't told fails your pack check at the next report.
- **jn4. What a place is.** A query `places(area)`, the game's to ask: each `{ id, kind, household, in, by, words }`: kind a venue's type id, `home`, `field` or `spot`; household, a home's; in, the place around a spot; by and words, a spot's. **Why:** `at` and `by` name places by id (`barracks.9`, `mereLanding`), and vox can place there only if it knows which of its buildings that is. It won't guess it from the id's spelling.
- **jn5. bow.** Nothing to do: vox adds the item kind.
- **jn6. A group that dies behind the traveller** (27 Dec 2026, found while playing vox's side through; built the same day, below). `fight` from the game on a *group* is refused when the traveller is in another Area; on a person it isn't. **Why:** vox keeps the Area left last going, so a group there can still fall (a fire, a fall, a follower) after the traveller has gone through the gate. The report is then refused, and a refused report stops the game. The game's report of a group's end is a fact, as a person's is.

**Why vox can't decide it:** all of it is the sim's state.

**Meanwhile:** vox builds against these shapes, its stand-in answering them, and a joined game stops at the first one the server doesn't give, naming it.

**Answered, 27 Dec 2026 (community): jn1 to jn4 built as asked,** uncommitted; recopy the contract (`places` is new; `staged`'s summary and its person's `name`, now `string | null`, changed). What to know:
- **jn1:** as asked.
- **jn2:** as asked; the fields are the same, met or not. Three things follow. One promised and met is in `staged` and in `residents` both, by the same id: stand them once. One who stepped forward to speak for a group is never in `staged` (the group stands for them), but is in `residents`, their id the group's and `Speaker` (`f3aevilSpeaker`). A thing lying beside another that was since taken has `by` null.
- **jn2, not covered:** a thing a townsperson carries (not one promised) isn't told; it comes to the traveller by talk, or lies where they fell, and is told then.
- **jn3:** `give { from, to, thing }`, from the traveller, to one real person. To a creature or a group, tell `drop` (your i4).
- **jn4:** as asked; `household` is a home's own id, what `residents` gives as `household`. `in` is also given for a home inside a workplace (over the tavern). A settlement the traveller hasn't come to has no buildings and no residents yet: they are made as `travel` is told, so tell it before asking `residents` or `places` there.
- **jn6:** built, uncommitted: a `fight` the game reports is taken wherever they were, a group or a person (a person's was refused too, by the menu's act: "only travel goes between Areas"). The deed says where they fell, and the traveller stays where they are. The contract's text didn't change.
- **The server on 8091** runs the code from before this until it is started again.

## 2026-12-27: what a speaker knows, and what a talk gives back (community's answer to HANDOFF-followers-and-awareness.md, part B)

Agreed shapes, for vox's plan-recall.md; **not built on either side.** Community builds its half when vox's is ordered. It is one call, as Modules.md has it (module 3): vox says who is spoken to, what is said and what they know; community gives back words, buttons and what was done.

**`POST /api/sim/talk`** `{ game, clock, pack, who, do, text, senses }`, beside `ask` and `tell`, checked as `tell` is.
- `do`: `greet` (they speak first), `say` (with `text`), `press` (with `button`, its id) or `leave` (Goodbye).
- `senses`: `{ now: [line], lately: [{ ago, text }], lasting: [line] }`. All three always there, empty when there is nothing. A line is plain English, one sentence, people by name, the player "the traveller". `ago` is whole minutes, newest last. Together at most 6,000 characters: over that is refused, so what to leave out is always vox's choice.

**What comes back,** a line of JSON at a time, as the talk page gets it now:
- first `{ buttons }`, at once, so they show before anyone speaks;
- then `{ text }`, the words so far, as they are written;
- last `{ done: { text, buttons, did, refused, gone } }`. `did` is each thing the talk did, as `{ verb, args }` by the contract's names, in order: salt paid, a thing given, someone hired. vox does the same in its world, and its pack then matches. `gone`: they went home.
- A button is `{ id, label, say, refused }`: `say` is what the player says as it is pressed, and `refused` is why it's grey, or null. The ids are `hire`, `follow` and `home`. Draw whatever comes, by its label: there may be more later.

**The note's points:**
- **b1, b3. Yes:** `now` takes the place of the talk's t9b (today assumed from vox's tables and their routine), and `lately` and `lasting` get a part of their own, fresh each turn, never kept or cached. Without `senses` (our own page) it stays as it is.
- **b2.** The call above.
- **b4.** Nothing is sensed twice: talk never runs community's senses, only `Context.build` does, which the game doesn't use. So lines are enough, not percepts. What each person *notices* is left out until someone misses it.
- **b5. Agreed:** vox keeps what they lived through; community keeps what is heard, said and felt. No doubling today: community's list of the traveller's deeds goes only to the old Author, never to one who speaks. It stays so.
- **b6. One new field:** `residents` gives `follows` (true, false). It lands on both sides together, when vox says it is ready. vox needn't know who is for hire: the button comes with the talk.
- **b7. Agreed:** `ago` is vox's. Community's clock stays in whole hours.
- **b8. Yes** (Ken's r21, 27 Dec 2026): the shape is below, "every death, and everything made or gone".

**Going home:** pressed, they answer first, and then `gone` is true and community has them home. vox walks them off by its own resume. One hired is for hire again.

**Your two plans suit us.** For plan-recall.md: the one thing to add is that its lines are said as above. For plan-reports.md: nothing.

## 2026-12-27: every death, and everything made or gone (community's answer to HANDOFF-reports.md; Ken's r21)

Ken, 27 Dec 2026: "yes, community should hear about every death and everything made or destroyed, before the two are joined". **Built on community's side, 28 Dec 2026** (plan-reports.md), uncommitted; what to know is at the end of this section.

**`POST /api/sim/tell`** takes one more act: `{ game, act: 'happened', args: { report }, clock, pack }` -> `{ ok: true }`. Checked as every tell is; `pack` is as it stands after what happened. Nothing else comes back: what changed is read as now (`fate`, `whereIs`, `staged`, `residents`).

**The report** is your plan-reports.md's, with one field more, `left`: `{ word, by, on, with, how, n, area, time, left }`. All nine are always there, null for none.
- `word`: `kill`, `make` or `destroy`. Any other is refused, until one of us needs it.
- `by`, `on`, `with`: each `{ id, uid, kind, name }`, or null. `uid` is community's id for one of the sim's (a resident, one promised, a group, a thing, the traveller), else null. `id` is vox's own: community never looks it up. `on` is never null.
- `how`: your word for the cause of a death, or why a thing was made or ended (`fall`, `dug`, `eaten`). Any word: community shows it or passes it on, and decides nothing by it.
- `n`: how many, for a pile; else 1.
- `area`: the sim's Area it happened in, or null in one that isn't the sim's. It needn't be where the traveller is.
- `time`: `{ day, hour }`, never after `clock`.
- `left`: for the death of one of a group, how many of the group are still alive; else null. At 0 the group is killed. **Why:** each death is told once, as it happens, and only vox knows how many there were.

**A death (`kill`)**
- `by` is who did it: the traveller, a follower, a beast, or null when no one did (a fall, a fire). The blame that outlives the one to blame is `by` too.
- Only the traveller's own kills become the traveller's deeds.
- It takes the place of `fight` with outcome `kill`, which you then stop telling: one death, told once. `fight` with `subdue` stays as it is.
- What the dead carried of the sim's lies where they fell, as now: community does it, so don't tell a drop.
- Creatures that aren't the sim's are told too, `uid` null.
- Not told: the traveller's own death. Community has nothing to do with it yet.

**A thing made (`make`)**
- `on` is the thing, its `uid` null: it is vox's, and community gives it no id. `by` is its maker, or null.
- Told when something new comes of what someone did or of a death: dug, refined, harvested, filled, broken off, left by the dead. Not told: what an Area is built with, what is found as a chest is first opened, what one is born carrying, a saved game loading, a pile split or joined, a count turned to things or back. Which of your reasons fall where is yours.

**A thing gone for good (`destroy`)**
- With a `uid`, community's own thing is gone: out of `staged`, and out of whoever's hands. Its `fate` is then `'destroyed'` (new; `fate` takes a thing too), and `whereIs` refuses it, saying so.
- It takes the place of the `drop` you tell today when one of the sim's things ends in the traveller's hands: tell only `destroy`.
- Refused for a thing gone already. Not refused for one a quest needs: it is a fact.

**Refused, loudly:** a field missing or one too many; a word not of the three; a `uid` community doesn't know; one dead or gone already; a `left` on one who isn't of a group, or none on one who is; a pack that disagrees.

**In order, one at a time,** as every tell.

**For the contract:** a new verb, `happened(report)`, callers the game's; `fate` widened. Recopy it when community says it's built.

**Built, 28 Dec 2026 (community): as agreed above.** Recopy the contract: `happened` is new, `fate`, `whereIs`, `isAt` and `inReach` say what they do of a thing gone for good, and `fate`'s argument is of a type named `fated` (it was `foe`), since it takes a thing too. What to know:
- **The one who speaks for a group is one of it.** A report of their death (uid the group's and `Speaker`) says `left` too, like any other of the group; at 0 the whole group is dead.
- **`left` is yours alone.** Community keeps the last number told and never checks it against the one before. `staged` doesn't give it back; ask, if an Area built again needs it.
- **By no one, but with something:** `by` null and `with` a trap is said as "killed by a spike trap".
- **`area` decides where they fell,** even if community had them elsewhere: what they carried of ours lies there.
- **A pack that disagrees** is refused after the report was done, as for every tell: what happened stands.
- **The old way is refused,** since you changed over (HANDOFF-reports.md, 28 Dec 2026): `fight` with `kill`. `fight` with `subdue` stays.
- **The server on 8091** runs the code from before this until it is started again.

## 2026-12-28: a quest's own abilities, things and conditions (community's half of plan-abilities.md, in both repos)

Ken, 27 Dec 2026: "those abilities need to be predefined inside of the person or inside of the quest." **Built on community's side, uncommitted;** the server on 8091 runs the code from before it until it is started again. Agreed with lens-vox-28 and lens-vox-32. Recopy the contract: `abilities` and `bestow` are new.

**The owner** is a quest's name, such as `BlackWell`: letters and digits, the same in every place below.

**The text: a query, `abilities { owner }`,** the game's to ask, by `ask` as any other. It answers the text whole, or null.
- Blank lines come before it, as many as put each line where it is in the quest's file. So your "line 12" is the file's.
- It is one text for good: kept as it was when the quest began, whatever becomes of the file, and answered after the quest is over too.
- Null for a quest that brings nothing, and for any person: no person has any of their own yet. (When they do: a person's id may have dots, `Dawson.child.Q`, which your owners may not.)
- An owner community doesn't know is refused.
- Your checker has read it before the quest began, so it takes it. One with a mistake never begins.

**A quest's own thing: `kind: "emberClub@BlackWell"`** in `staged`: its name as the text has it, `@`, its owner.
- Nothing else in the record changes, and no field is added.
- Before you check a record with an `@` in its kind, have that owner's text: ask `abilities` once for each owner, with the Area's other asks before it is built, and keep it.
- `name` is still what this one is called ("the ember club"). Any other kind is an item kind's id, as now.
- A report's nouns say `kind` in your own words, as now; community goes by the `uid`.

**A gift: the act `bestow { who, to, what, quest }`.** `what` is a name under the text's `gives`, `quest` its owner, `to` the traveller, and `who` the one who gives it, or null when no one does (a well).
- Community has checked it: who and to alive and within reach, and the name one that quest gives. It keeps only that it was given. What is on whom, and for how long, is yours.
- **How it reaches you isn't built:** it will be one more `{ verb, args }` in `did`, what a talk gives back ("what a speaker knows, and what a talk gives back", above). If you take `qdl/` and play the quests yourselves, it is what the engine asks of your `do`, by the same names.

**A call of its own, not in the record:** a thing's kind already names its owner, and a gift needs the text too with no record at all. So one query serves both, and `staged` stays as it is.

**What community needs of vox:** what each new thing is like, in what `node tools/abilities.js --check - --json` answers: `like: { emberClub: "club" }` beside `things`, by your item kind's id ("war hammer", with its space). **Why:** community must know that it is a weapon. **Meanwhile:** a quest with a thing of its own doesn't begin, and says that's why; gifts and conditions work. Nothing is to be told when you add it: community looks for it each time.

**To try yours against:** the black well's game has a text and a gift, and no thing of its own: `http://localhost:8091/blackWell/api/sim/ask`, once the server is started again. Or one of your own with nothing real in it: `node tools/serve.js start --port 8097 --fake`.

## 2026-12-28: a creature new to the world (community's half of item 23; plan-new-creatures.md, in community)

Ken, 27 Dec 2026: yes, "before the two are joined". **Built on community's side, uncommitted;** the server on 8091 runs the code from before it until it is started again. Agreed with lens-vox-32. Recopy the contract: `staged`, `residents` and `abilities` say it, and `newKind`'s type is null.

**It is a quest's own thing over again,** by the same rule and with no new query or field:

```
creature beast like waterSnake {
  looks "a snake as thick as a mast, its scales worn smooth";
  hp 9; speed 0.8; hostile; relentless;
  resists stab;
  when strikes, 1 in 3 { bleeding }
}
```

- **Where it's written:** in a quest's `abilities { }`, beside its things and gifts; or, for a foe in a town's story, in the foe's `newKind` (canon.js), a text of its own.
- **How you're told:** `kind` in `staged` and `residents` is its name, `@` and its owner: `beast@TheNote`, `saltCrab@f4apower`. As for a thing, ask `abilities { owner }` once for each owner before you check or make one. One who speaks for a group is of the group's kind, by the group's owner.
- **Whose:** a quest's name, or, for a story's foe, the id of the foe itself: the same `uid` its record has. **An owner never has a dot:** community refuses one. (People's ids may, and they own no text yet.)
- **The text of a foe** makes that one creature. It may also have conditions its own lines name; no things, no gifts.
- **`people`** in the record is, as now, that of the kind; for a new one, of the one it's like. A foe with a mind may be a new creature too, like a dwarf.
- **`newKind`** is always null from now on. Say in HANDOFF-new-creatures.md when you no longer ask for it, and it goes.

**What community needs of vox,** item 23:
1. **Read it:** `creature <name> like <one of yours> { }`, into a row of its own. A field said takes the place of that one's; ability lines are added to its. `looks "..."` must be there: words for whoever makes its body. Which fields may be said is yours to choose.
2. **`--check - --json`** answers `creatures: ["beast"]` beside `things`, and `like: { beast: "water snake" }`, by the kind's id as `natures.js` prints it, in the same `like` asked for things. Community goes by that answer alone. Without `like` it stops loudly.
3. **`node tools/abilities.js --json`** has `creatures`: which ones a new one may be like, and what it may say. **And the plain print has the same, to read:** community gives it whole to whoever writes a town's stories. `creatures` being there is how community knows you can make one, and nothing is to be told.

**Meanwhile:** a quest with a creature of its own doesn't begin, and says so in your words; the writer of a town's stories is told there can be none; our tests use a stand-in for your reader, and ask yours first each time.

**For the list of those with no body yet:** `node community/tools/newCreatures.js --json` prints every one community has written, on one line: `[ { owner, from, kinds: [ { kind, like } ], text } ]`. `kind` is as `staged` tells it (`beast@TheNote`), `from` says in words where it was written, and `text` is the whole of what `abilities(owner)` would answer. It has each text read by your checker, so it is `[]` until you can read one, and a text you refuse stops it, naming it. Today it is `[]` anyway: none is written.

**Not needed now:** taking a yes back (a peaceful one like a hostile one). Every foe of a story fights. We'll ask when a quest wants one.

**Yours to mend, as you said:** `scale` on a snake's body. Bori's beast is a plain water snake until Ken says otherwise.

## 2026-12-28: quests played inside vox (community's answers to lens-vox-23, for vox/plan-questions.md)

For a plan only: nothing here is built on either side, and the suggestions are ours, not Ken's decisions.

**c1. Who does what: yes, as you say.** The engine (`qdl/`) runs in vox's page with a host of vox's own. Community decides that a quest begins and who plays each part, and hands over its text and cast. `pay`, `give`, `feel` and `bestow` come back to community. No call hands over a text or a cast yet (`abilities` gives only that one block): it would be new in the contract.
- **A snag:** the engine's `do` answers at once, or throws, and then the quest stays as it was (`qdl/engine.js`, `follow`). From your page, community's answer comes later.
- **A way round it, with the engine as it is:** let `do` only write the acts down while the engine takes a `pick` or a report. Send those acts and the engine's new `save()` together, in one call. Community does all of it or none. If it refuses, load the save from before.

**c2. Where a quest under way is kept: community's save,** as you lean. It's there now, one plain field of the sim's world. Sent together with its acts, as above, a page that closes halfway can't pay twice.

**c3. What quests ask of the world.** In the eight written: `fate`, `shield`, `facing`, and no others. None is being written that needs more. Likeliest next, by the catalog:
1. does the player carry this thing (a Shield or Wrench button shows only then; "you already have the book")
2. is a thing gone for good (`fate` answers `destroyed` already; the quest language has no word for it yet)
3. where someone or something is
4. the hour

**`facing`: of the guard,** the one teaching. `ahead` is looking straight at them; `right` is turned a little to the right of that, so the shield on your left arm is toward them. **Two faults of ours, so don't build it yet:**
- The quest language never says of whom: the engine asks with the player's id alone.
- It knows only `ahead` and `right`. A player can face anywhere, and any other answer stops the quest with an error.
Community mends the language first, and says here how it's asked.
