# Generation: the world of each game

*Ken, 5 Dec 2026. vox's world guidance (`/sdcard/dev/vox/guidance/Core Canon.md`) holds what is true in every game: the Spearing of the Sun, the gods, the ages, the lineages and the peoples' bodies, mana and caves, the winds, the scarcities, the layers. Fleshing out each game is community's work: its cultures, its history within the fixed ages, its places, then its towns and people. This file says how, and holds the rules the writer is given.*

## Layers

1. **Core Canon.md (fixed, vox's).** The world is Delkus. Never contradicted.
2. **The world of this game (`canonWorld.js`, `Canon.World`).** Written by `node tools/world.js`:
   - a summary of this game's Delkus;
   - its tech ceiling;
   - its history, each event within one of the fixed ages;
   - its lost civilizations, known by their ruins;
   - the deep powers that prey on the free;
   - its places, across the layers;
   - five to eight living cultures, each whole: faith, belief about the Spearing, government, tech, light, food, salt measure, norms on 15 dimensions, opinions on 12 standing topics, superstitions, customs, language and names, lexicon, mysteries, how it regards each of the others.
3. **The town (`canonData.js`, `Canon.Data`).** One town, made from one of the world's cultures, with its newcomers from another. Written 5 Dec 2026 (Ken: "d3 your call"): **Lanternfall**, of the Ostrel, with two Vesari households among them (cut down from three hundred when rule 11 came, by hand), by `node tools/canon.js --culture ostrel --newcomers vesari --place Lanternfall` (Opus, $0.84 at API prices). It has its light, water, units, calendar, landmarks, offices and their holders, troubles, rumors; what each of the sim's jobs and places is here; and the culture's names, with family names in a man's and a woman's form. The sim names its people from them, counts salt in brzany, and gives models the town's words for jobs and places (`Mind.sheet`).
4. **The people.** No more than the town's residents (rule 11). Each person's mind is rolled (`generate.js`) against their culture: the culture holds the defaults (norms, opinions, superstitions), and a person holds only where they differ (`Flogue Cultures.md`). Comes with the town.

## How `tools/world.js` writes it

1. **The sketch** (Opus): everything but the cultures' detail. Each culture is a sketch of a few sentences, so the cultures are made together and set against each other.
2. **Each culture whole** (Opus, four at a time), from the sketch, so each knows the others.
3. **Checks** (`Canon.validateWorld`, loud): every field of its shape; each history event names a fixed age; each culture's people is one Core Canon.md allows (no elves); a norm for every dimension and an opinion on every topic, in order; each culture regards every other.
4. A step whose answer fails its checks is asked once more, with the errors. Each step's answer is kept in `.cache/world/`, so a failure costs only that step; `--again` writes it all anew.

The writer is given Core Canon.md, the rules below, and the Flogue material (`vox/guidance/Sources.md`) as examples to draw on, never as the only answer.

## Rules for the writer

<!-- tools/world.js gives the writer everything from here to the end of the list below. -->

1. **Core Canon.md holds.** Every culture keeps its six bounds ("What every generated culture keeps"): one people and its fixed body; its people's Elder God first, the rest of the pantheon bent its own way; salt for money, under its own name; the fixed ages, and a belief about the Spearing, true or not; the scarcities (stalk, oil, salt, fish, scarce water, light); nothing owed to borrowed works.
2. **The cultures:** five to eight living ones. At least two human (refugees of different surface homelands, and different in how they have taken to the deep: some keep the surface ways, some adapt), one dwarven, one gnomish, one goblin. Kobolds, ogres or trolls only if they earn a place. No elves anywhere in the world's towns: they live only on the moon. Lunars and demons are not among the cultures: they are hostile powers.
3. **When:** the Spearing was about a generation ago. Elders remember the sun; refugees still arrive. *(Core Canon.md's open question 1; Claude's lean, Ken to confirm.)*
4. **Food and farms** (Ken, 5 Dec 2026):
   - Most farms are caverns of fungus: many varieties, some up to three feet tall.
   - Only the rarest farm can afford its own sun. Others that grow green things live by ever-lit oil, natural gas patches, or the warmth of thermal vents, and grow the few crops adapted to dim light.
   - Fish first, where there is water: fish, crayfish, eels.
   - No cows and no sheep. Chickens, yes. Cave beasts may be kept.
   - Every home that can grows a little: small food beds on the roofs, window boxes.
5. **Power** (Ken, 5 Dec 2026):
   - Thermal vents give heat and power, and the gnomes live by them; oozes live by hot vents too, so a vent's warmth is both the prize and the danger.
   - Underground rivers turn water wheels, brine or fresh. Rivers bring fish and power, and demons fear to cross flowing water.
   - Steam, where there is heat and water.
6. **The tech ceiling:** gears, wound springs, water wheels and steam. The gnomes stand highest, with steam-powered light; humans have simple machines; goblins refuse tools. No electricity. *(Claude's assumption; Ken to decide whether the ceiling goes higher.)*
7. **The ladder of light,** from commonest to rarest: oil lamps and fire; glowing fungus, a dim light found widely *(Claude's suggestion; Ken to confirm)*; gas patches and ever-lit oil; gnomish steam light; a magic sun, a crystal of solar mana. Where a household or a town stands on it is its wealth.
8. **Names and words:** each culture's tongue takes one real language as its model for sounds and names (the Flogue Story's practice: Romanian for dwarves, Korean for gnomes, Icelandic for goblins), or respells familiar words. Never the real word itself for a culture's own thing, and never a name from a borrowed work.
9. **The tone:** less whimsy. Grounded, harsh, misty and mysterious, with hope worth fighting for. Humor comes from people, never from silly names or cute creatures.
10. **Offices:** every culture's government says how one comes to hold an office, since a player will one day take offices and even rule (Ken, 5 Dec 2026; `Influence.md`).
11. **Town size** (Core Canon.md, "Towns, and what peoples know", 5): 1 to 99 residents, most about 20. The size is drawn for you (`Canon.rollResidents`, a bell leaning small); build the whole town to it: its summary, its offices and their holders, its newcomers (a household or two, never hundreds), its seers and guilds.
12. **Humans and the deep** (Core Canon, same section, 1): any human group that lived below before the Spearing is rare, secret and its own faction.
13. **Peoples know little of each other** (Core Canon, 2): a culture's regard for another is what its people believe, not the truth; write down what it gets wrong. Traders, guides and gatekeepers know more.
14. **Buildings outlast people** (Core Canon, 3): say which buildings stand empty, burned or fallen in, and why, and where the makeshift shelters are.
15. **Fortune** (Core Canon, 4, with its reasons): the town's fortune is drawn for you (`Canon.fortunes`: thriving, steady, struggling, failing, dying); its beggars, orphans, empty houses, troubles and rumors follow from it.

<!-- end of the rules for the writer -->

## People, and what they cost (Ken, 5 Dec 2026)

- **A town holds 1 to 99 people, most about 20** (rule 11, from Core Canon; `Canon.maxResidents`, `Canon.rollResidents`: a log-normal around 20, half of all towns 13 to 31). `tools/canon.js` draws the size (or takes `--residents N`) and gives it to the writer; the canon says it (`settlement.residents`, checked); the sim refuses to build more than 99 (`world.js`). Some places are no town at all: a cave, buildings found abandoned, a gone culture's halls, with nobody in them or a hermit.
- **The sim builds the canon's town** (5 Dec 2026): the page asks the builder for `Sim.populationFor(settlement.residents)`, which allows for the builder filling out families (asking 40 makes about 46, so it asks 36); a few more than the canon's number is fine (Ken). Towns of 1 to 19 build without the quest test cast (`testCast: false`; the test cast needs 20); a town of one is one grown-up, their home and their trade.
- **Buildings have a state** (rule 14; `Household.buildingStates`, `Structure.state`): kept, makeshift (lived in), or empty, burned or ruined (a `Derelict`, drawn faint, with its reason). The town's fortune (`settlement.fortune`; `Canon.fortunes`, `cBuilder.createDerelicts`) sets how many: none when thriving, about one home in four when struggling, more than the lived-in homes when dying; the poorest homes are the makeshift ones. Perception sees them; the household view says so.
- **Fortune shapes the people** (`Canon.fortunes`: beggars, children, orphans, leaving). In towns of about 36 (seeds 1 to 4): a thriving town has no beggars, 12 children and well under one orphan; a steady one a beggar, 10 children, about one orphan; a struggling one 4 beggars and 7 or 8 children; a failing one 7 or 8 beggars, 5 or 6 children, about 2 orphans, and a third of its grown-ups mean to leave; a dying one 2 children and four times as many empty buildings as a struggling one. A hard town's orphans lost both parents.
- **A child may survive alone** (Ken, 5 Dec 2026: Newt; the children who lived 40 days in the Amazon in 2023): an orphan with no grown-up in town is looked after by the oldest child of ten or more, who may be themself (`CommunityBuilder.aloneAge`). The builder doesn't yet make such a town on purpose.
- **Still to do:** why a house stands empty isn't yet anyone's knowledge (phase 8). Anyone beyond them, a stranger on the road or a face in a far town, is a Potential (`Influence.md`): nobody, until the game needs them.
- **Rolling is free; writing costs.** A person's mind is rolled from tables, no model (0.2 s for 60 people). A model writes about someone (their backstory, their lines) only when the game needs it: when the player first meets them, or hears of them. Nothing is written for the whole town up front.
- **Writing is batched:** one call writes a household or a workplace together, sharing the canon (cached) and each other, rather than one call a person. Everything written is kept, and never written twice.
- **Knowledge is scoped** (rule 13; Plan.md phase 8): what a person knows of other peoples is their culture's belief, not the canon.

## Open, for Ken

1. **When was the Spearing?** The writer assumes about a generation ago (rule 3).
2. **The tech ceiling:** is steam the top, or does anyone have electric light (rule 6)?
3. **Glowing fungus** as a common dim light (rule 7)?
4. **How many cultures,** and must a game always have the dwarves, gnomes and goblins, or can a game lack one?
5. **The sim's jobs and places** (farmer, shepherd, cowboy, beeKeeper, lake...) are named by the town's culture when the town is made; the cowboy goes (no cows). Which jobs the sim should gain (fungus farmer, chicken keeper, lamp-oil seller, vent-keeper, water-carrier)?
