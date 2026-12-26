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

**What it is:** how vox reads what it builds an Area from, and reports what the traveller did there. Built as community's verbs (verbs.js), so vox's copy of them (`js/verbContract.js`, `node tools/community.js --contract`) and its drift check cover it. vox calls as `{ role: 'game' }`; community's Staging.md, "What vox reads", says why.

**What vox reads** (only `game` and tests may: they tell what the traveller hasn't met):
- `area(id)`: `{ id, name, kind, from, layer, shows, light, settlement, off, largo }`. largo, for an Area of kind largo only (null for any other): `{ kind, words, letsOnto }`, its kind of largo (one of community's `Canon.largoKinds`, or new words: vc1; called a region until 22 Dec 2026: Ken, "a valley is a largo. a broad plains is a largo"; vox calls it a largo too, what it is, and the kinds of Area that suit opening off it (vox's request, 21 Dec 2026). kind is any words: vox builds one it lacks as a stand-in (below). from is the Area it opens off (a sewer off the town, an Area off its largo), never a largo field of its own. off is the Areas that open off it: a largo's doors, a town's sewer. settlement is `{ culture, kind, population, fortune }` or null (the home settlement's people come from residents). The home settlement's Area has an id from its name (`ebbingMereSettlement` for the Ebbing Mere's, Sim.homeAreaId; tw3, 22 Dec 2026), no longer `town`; it opens off its place, the Ebbing Mere, a giant cave off the Long Salt Road (Ken, 22 Dec 2026, mh2); its largo is the first Area of kind `largo` up its from.
- `staged(area)`: what is promised there and not met yet, each record's own fields and no others:
  - person `{ uid, type, parent, at, on, name: null, who, kind, newKind, people, difficulty }`: one promised has no name until met, only who they are as people would know them; at and on only for one set down where no one lives (a spot, and what they are on there), else null;
  - group `{ uid, type, parent, name, who, kind, newKind, people, difficulty, many }`; none killed;
  - thing `{ uid, type, parent, at, by, on, name, kind, words }`, lying there or held by one promised there (parent their uid). words is what is written on it (a note, the bottled page), for the game to show when it is read; null for a thing bearing none. at is the id of a place in the Area it lies at (a venue, a home, a field, or a spot), null in the open; by is what it lies beside: the id of a spot or of a thing lying there, or words ("beside the smelter"), or null; on is what it is on there (below), or null.
  kind is vox's creature (a person's may be null: shown as their people's folk), or a thing's item kind (`tools/things.js`; null only for a thing the sim's own tests make). newKind is null, or a sentence about a creature new to the world, whose body is kind until vox makes it one. What they want and hide is never in it.
- `residents(area)`: the real people there, the traveller aside: `{ id, name, kind, people, job, works, household, at, on }`. kind null: shown as their people's folk. works is the kind of venue they work at (a venue type id). at is the place they are at now (by their routine, each hour), null in the open; on as for staged, null but for one a quest set down.
- `fate(id)`: `'killed'`, `'subdued'` (community's talk can subdue) or null. `whereIs(id)`: where a real person or thing is: the id of the place they are at, or their Area's id when in the open; never null.

**Where, 22 Dec 2026 (community's tw1-tw4):** community has no map any more. A settlement lives in an Area, and its places are named, not drawn: its venues, homes and fields, and spots in them (a Site: the font in the chapel, a plinth in the tavern). Who stands where in a place is vox's: community's reach is only the same Area and the same building, or both in the open, an abstraction for testing quests until vox says where a person physically is.

**Spots and on (22 Dec 2026, Ken's sp1-sp5):** a spot is a named object or part of a place, by its id: in a building (the font in the chapel), in another spot, or out in the open of an Area (a plaza, the Landing, a ledge over a ford), the last in no building. The story's places beside a building (the Landing, the Wheel Row) are open spots, with by the building they lie beside. The Author makes new ones with the verb makeSpot. on is one of `floor`, `wallIndoors`, `wallOutdoors`, `ceiling`, `roof` (community's `Where.surfaces`); in the open, the floor is the ground and the ceiling the cavern's roof (vox hangs there what hangs in the air: magic suns, lamps, bats). wallOutdoors is any outward wall, tried in order (Ken, 22 Dec 2026: "a series of fallbacks and best effort placements"): the face of the building the thing's spot is beside or it is by, then the nearest building's outer face, then the cavern's nearest wall. A niche, a pool or a ford is a spot, not a surface (a thing in water lies on its bed: floor). `on` is never required (null: vox chooses), and a spot has no surface of its own. Exactly where on it is vox's, and an `on` vox can't meet fails loudly. vox agreed the list, 22 Dec 2026.

**What vox reports,** by the verbs that do it, as the traveller (`who`: the traveller's person id, never a word for them):
- entered: `travel(who, to)`; it refuses if the settlement there has no kit yet (`tools/kit.js`), loud;
- killed: `fight(who, target, 'kill')`, a person or a group; whatever promised thing they carried lies where they fell (the rest stays with them until there is a treasure system);
- took, gave, dropped: `take(who, thing)`, `give(from, to, thing)`, `drop(who, thing)`.
A report is a fact: the sim's reach and plot armour don't refuse vox's.

**The rules** (Ken, 21 Dec 2026, in community):
1. Kinds of Area are the writer's to choose. vox builds one it lacks as a long hollow box, a door at one end and the climax at the other; a largo of a kind of its own (the world gives its words, and its `letsOnto`) as a big empty plain with doors ("hump doors", Ken's word).
2. New creatures are allowed, but rare (newKind, above): the writer judges how rare.
3. For now, no quest's only way on is talking a foe down or subduing them: vox can report only a kill.

**Why vox can't decide it:** what exists and where is the sim's; vox's stand-in (its `js/sim.js`) answers the same questions until the integration.

**Meanwhile:** vox's stand-in holds its own fates and moves; once integrated, they have one home, community's world.

## 2026-12-26: the door (community's wn4, Join.md; Ken's jd1-jd5)

**What it is:** community's sim, answering vox's seam over HTTP: `tools/serve.js` (port 8091), by `tools/simDoor.js`. Open to vox's page (http://127.0.0.1:8093 or localhost:8093) and no other.
- `GET /api/sim/game` -> `{ game, clock: { day, hour } }`: the game community is playing, which vox keeps in its save, and the sim's clock, which vox's starts from when it joins.
- `POST /api/sim/ask { game, asks: [{ verb, args }] }` -> `{ answers: [...] }`, in order. Any query whose callers include game (area, staged, residents, fate, whereIs), args the contract's. Batch everything an Area's build reads in one ask, before building it (the seam's questions answer at once; this is how).
- `POST /api/sim/tell { game, act, args, clock, pack }` -> `{ ok: true }`. act: travel, take, drop or fight, args the verb's own (`who`: the traveller's id; fight's outcome 'kill'). Done through the menu's acts (jd3), so deeds, kills and the quests' checks happen, and as the game: a fact, which reach and plot armour don't refuse. Travel adds no journey hours: vox walked it.
  - `clock` (jd2): vox's `{ day, hour }`, which is the clock: the sim waits up to it first. A sim ahead of it is refused.
  - `pack` (jd1): the uids of the sim's things in vox's pack after the act. Checked against what the traveller holds, never copied: a difference is refused, since it means a take or drop wasn't told.
- Each refusal is a 400 with its reason as text. A call for another game is refused, naming both. Send tells one at a time, in order.
- jd5: in a game with the sim, if community's server doesn't answer, vox stops with "community's server isn't answering: node community/tools/serve.js start", never a quiet fall back to the stand-in.

**Why vox can't decide it:** the sim's state lives in community's save (k4.8).

**Meanwhile:** vox builds its side of it when Ken orders. The stand-in stays for Test Boxes. The verb travel's summary changed (no journey hours when the game walked it): recopy the contract.
