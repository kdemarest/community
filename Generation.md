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
11. **Every town has 1 to 99 residents, most about 20** (Ken, 5 Dec 2026). The size is drawn for you, on a bell leaning small (`Canon.rollResidents`): a single house, a hamlet of a dozen, now and then a town near 99; build the town to it. Each resident is a person the game runs, named and with a mind, and a player can't keep more in mind: Skyrim's largest city has about 90 named people. Keep everything to that size: its summary, its offices and their holders, its newcomers (a few households, never hundreds), its seers and guilds. Never "thousands of souls". A culture spread over several towns and steadings may number a few hundred in all; a migration or a rescue is counted in tens. Hostile powers in the far deep may hold more.
14. **Buildings are not people** (Ken, 5 Dec 2026). A town's buildings tell its story, and many stand empty: houses left when their families died or moved on, burned ones, fallen-in ones, a shut workshop, a gone culture's hall the newcomers squat in. The poor and the newest refugees live in makeshift shelters (lean-tos of stalk and hide, a tarp across a cave mouth, a hut of fungus stems), the deep's tent-camp. Say which buildings stand empty or ruined, and why, and where the makeshift ones are.
15. **Towns differ in fortune, more than Skyrim's** (Ken, 5 Dec 2026). Skyrim's towns were all fairly prosperous and alike: many houses, a nearly fixed share of beggars, one or two orphans. Here the range is wider. Each town is given a fortune (`Canon.fortunes`, drawn): thriving, steady, struggling, failing or dying, and everything follows from it: how many beggars and orphans, how many houses stand empty, what is mended and what is left, who is leaving and who still comes, what people fear and hope. A dying town may have more empty houses than lived-in ones; a thriving one turns refugees away.
12. **Humans and the deep** (Ken, 5 Dec 2026). Humans knew nothing of the deep before the Spearing: caves were the oozes', and the deep peoples were myth to them. Nearly every human culture came down after the Spearing, as refugees. A rare few human groups came down at once, or lived below in secret before it (where water kept the oozes off); they are their own faction, odd and close, at odds with the surface refugees, and few know they exist.
13. **Peoples know little of each other** (Ken, 5 Dec 2026). The canon is the Author's truth; a person knows their own culture well, their neighbours by rumour and stereotype, often wrong, and far peoples barely or not at all. Traders, guides, gatekeepers and the well-travelled know more. So a culture's regard for another is what its people believe, not the truth, and what it gets wrong is worth writing down.

<!-- end of the rules for the writer -->

## People, and what they cost (Ken, 5 Dec 2026)

- **A town holds 1 to 99 people, most about 20** (rule 11; `Canon.maxResidents`, `Canon.rollResidents`: a log-normal around 20, half of all towns 13 to 31). `tools/canon.js` draws the size (or takes `--residents N`) and gives it to the writer; the canon says it (`settlement.residents`, checked); the sim refuses to build more than 99 (`world.js`). Some places are no town at all: a cave, buildings found abandoned, a gone culture's halls, with nobody in them or a hermit.
- **Buildings outnumber people** (rule 14): empty, burned, fallen-in and makeshift ones are part of a town. **Still to do:** the sim's buildings have no such state yet (lived in, empty, burned, ruined, makeshift); every one is lived in or worked. And the sim builds about its asked population plus the test cast (30 asked, 37 alive), not the canon's number, and can't yet build a town of one house. Anyone beyond them, a stranger on the road or a face in a far town, is a Potential (`Influence.md`): nobody, until the game needs them.
- **Rolling is free; writing costs.** A person's mind is rolled from tables, no model (0.2 s for 60 people). A model writes about someone (their backstory, their lines) only when the game needs it: when the player first meets them, or hears of them. Nothing is written for the whole town up front.
- **Writing is batched:** one call writes a household or a workplace together, sharing the canon (cached) and each other, rather than one call a person. Everything written is kept, and never written twice.
- **Knowledge is scoped** (rule 13; Plan.md phase 8): what a person knows of other peoples is their culture's belief, not the canon.

## Open, for Ken

1. **When was the Spearing?** The writer assumes about a generation ago (rule 3).
2. **The tech ceiling:** is steam the top, or does anyone have electric light (rule 6)?
3. **Glowing fungus** as a common dim light (rule 7)?
4. **How many cultures,** and must a game always have the dwarves, gnomes and goblins, or can a game lack one?
5. **The sim's jobs and places** (farmer, shepherd, cowboy, beeKeeper, lake...) are named by the town's culture when the town is made; the cowboy goes (no cows). Which jobs the sim should gain (fungus farmer, chicken keeper, lamp-oil seller, vent-keeper, water-carrier)?
