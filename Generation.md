# Generation: the world of each game

*Ken, 5 Dec 2026. vox's world guidance (`/sdcard/dev/vox/guidance/Core Canon.md`) holds what is true in every game: the Spearing of the Sun, the gods, the ages, the lineages and the peoples' bodies, mana and caves, the winds, the scarcities, the layers. Fleshing out each game is community's work: its cultures, its history within the fixed ages, its places, then its towns and people. This file says how, and holds the rules the writer is given.*

## Layers

1. **Core Canon.md (fixed, vox's).** The world is Delkus. Never contradicted.
2. **The world of this game (`data/canonWorld.js`, `Canon.World`).** Written by `node tools/world.js`:
   - a summary of this game's Delkus;
   - its tech ceiling;
   - its history, each event within one of the fixed ages;
   - three to five world arcs and two to four political conflicts, a few sentences each (vox's `guidance/Axes.md`);
   - its civilizations, ranked: the dwarves major, the humans a rabble, the elves half-lost, monster civilizations, lost ones known by their ruins;
   - three guilds, grown from three Legacies or professions drawn at random, each with two or three Ways;
   - four to six extraordinary powers a player can collect, and two to four great objects;
   - the Ways every human culture shares;
   - the deep powers that prey on the free;
   - its places, across the layers;
   - five to eight living cultures, each whole: faith, belief about the Spearing, government, tech, light, food, salt measure, norms on 15 dimensions, opinions on 12 standing topics, two or three to four Ways, about two superstitions, customs in plain words, language and names, four to eight words for familiar things, mysteries, how it regards each of the others.
3. **The town (`data/canonData.js`, `Canon.Data`).** One town, made from one of the world's cultures, with its newcomers from another. Written 5 Dec 2026 (Ken: "d3 your call"): **Lanternfall**, of the Ostrel, with two Vesari households among them (cut down from three hundred when rule 11 came, by hand), by `node tools/canon.js --culture ostrel --newcomers vesari --place Lanternfall` (Opus, $0.84 at API prices). It has its light, water, units, calendar, landmarks, offices and their holders, troubles, rumors; what each of the sim's jobs and places is here; and the culture's names, with family names in a man's and a woman's form. The sim names its people from them, counts salt in brzany, and gives models the town's words for jobs and places (`Mind.sheet`).
4. **The people.** No more than the town's residents (rule 11). Each person's mind is rolled (`generate.js`) against their culture: the culture holds the defaults (norms, opinions, superstitions), and a person holds only where they differ (`Flogue Cultures.md`). Comes with the town.

## How `tools/world.js` writes it

1. **The layers** (Opus; Ken, 11 Dec 2026), each reading everything before it and free to rewrite any of it (rule 21):
   1. the bones: the world now, the tech ceiling, the civilizations ranked, the history;
   2. where: the places, the deep powers, and the factions of the peoples with no culture in the towns, with their secrets and traces (rule 24), so everything after can grow around them;
   3. the stakes: the arcs, the conflicts;
   4. the peoples: each culture sketched in a few sentences, so they are made together and set against each other; the shared human Ways;
   5. what a player collects: the three guilds, the extraordinary powers, the great objects, the transformations.

   **The world is data** (Ken, 11 Dec 2026): every entry (a place, a civilization, a guild, an arc, a conflict, a power, a gift, a relic, a transformation, a culture, a Way) has an id and `refs`, the ids of what it touches. A ref names a fixed id, which every game has (`canonCore.js`: the gods, mana, lineages and peoples, home life, dungeon kinds; `canon.js`: the Legacies and professions), or one of the world's own. `Canon.refIndex` lists them all and `Canon.checkRefs` checks each ref exists, loudly, in the layers and at the end. Code reads what goes with what from them (`axes.js`, `questSeed.js`). This world got its ids and refs by Claude's reading, 11 Dec 2026, as the writer will give them from now on.

   **The world is a wiki** (Ken, 11 Dec 2026: "I'm almost wondering if world gen is wiki generation"): each entry is a page, and its refs are its links. The town's places are pages too (`settlement.places`: id, name, text, links), each tied to the sim: one or more of its workplaces or homes (`is`, whose names they take), or a spot of its own beside one (`by`, a Site). The world is one truth: people tell what is so or say they don't know; a misbelief, a group's or one person's, comes only from a quest, and a rumor is true or a vague push onto a lead. What a person makes up in talk becomes true, kept on the page it is about (a new page if none names it), and reaches everyone whose reach holds that page; if the world contradicts it past squaring, it is that person's mistake, with a cause a player can follow (`tools/chat.js`). Pages not yet needed need not be written: later, the world may be a spine of names and links, its pages written when first reached.

   Nobody reviews between layers (Ken: "that is the whole point"); only the machine's checks run.
2. **Each culture whole** (Opus, four at a time), from its sketch, so each knows the others. A faction's culture isn't: `tools/faction.js` (`needFaction`) writes it when a quest first needs one of them (`tools/canon.js`, when a foe is of a faction), keeping its sketch and traces. This world was written before factions, so `node tools/world.js --factions` laid them into it (21 Dec 2026, Opus, $1.65), rewriting nothing; `world/Factions.md` shows them. Talk tells a trace's face and what the free know of a faction (`Context.face`), never a truth or a secret; the Author's seeds (`axes.js`, axis 8) carry both.
3. **The editor's pass** (Opus): the whole world read once, mending what breaks the rules (asks above all) and making it better as fiction, without tidying away the contradictions people hold.
4. **Checks** (`Canon.validateWorld`, loud): every field of its shape; each history event names a fixed age; each culture's people is one Core Canon.md allows (no elves); a norm for every dimension and an opinion on every topic, in order; each culture regards every other.
5. A step whose answer fails its checks is asked once more, with the errors. Each step's answer is kept in `.cache/world/`, so a failure costs only that step; a step asked anew makes every later one asked anew; `--again` writes it all anew.

The writer is given Core Canon.md, the rules below, and the Flogue material (`vox/guidance/Sources.md`) as examples to draw on, never as the only answer.

## Rules for the writer

<!-- tools/world.js gives the writer everything from here to the end of the list below. -->

1. **Core Canon.md holds.** Every culture keeps its six bounds ("What every generated culture keeps"): one people and its fixed body; its people's Elder God first, the rest of the pantheon bent its own way; salt for money, under its own name; the fixed ages, and a belief about the Spearing, true or not; the scarcities (stalk, oil, salt, fish, scarce water, light); nothing owed to borrowed works.
2. **The cultures:** five to eight living ones. At least two human (refugees of different surface homelands, and different in how they have taken to the deep: some keep the surface ways, some adapt), one dwarven, one gnomish, one goblin. Kobolds, ogres or trolls only if they earn a place. No elves anywhere in the world's towns: they live only on the moon. Lunars and demons are never among the cultures of the towns: they are hostile, but minded, and live in factions of their own (rule 24; Ken, 21 Dec 2026, hp4).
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
13. **Peoples know little of each other** (Core Canon, 2): a culture's regard for another is what its people believe, not the truth; write down what it gets wrong. Traders, guides and gatekeepers know more. A culture regards only the two or three others it feels most strongly about; of the rest it has no settled view (Ken, 16 Dec 2026).
14. **Buildings outlast people** (Core Canon, 3): say which buildings stand empty, burned or fallen in, and why, and where the makeshift shelters are.
15. **Fortune** (Core Canon, 4, with its reasons): the town's fortune is drawn for you (`Canon.fortunes`: thriving, steady, struggling, failing, dying); its beggars, orphans, empty houses, troubles and rumors follow from it.
16. **Seeds, not encyclopedias** (Ken, 11 Dec 2026; vox's `guidance/Axes.md`). Each arc, conflict, civilization, guild, power and great object is a few creative sentences. Play fleshes it out, so leave room: write what drives it, not everything about it.
17. **Few asks** (`Quests.md`, "Culture: asks"). A player tires of learning. Every thing a stranger must learn to live among a people is one of its Ways, under a plain name anyone understands ("the Spirit Hat", never a word of their tongue). A new word for a familiar thing (their salt measure, a title, a food) is the other kind of ask, and goes in their words. Never both at once: a custom is either a plain-named Way or a word for a familiar thing. Everything else is written in plain words, mostly as any people's customs are; don't name new institutions, rites or offices in passing. Every human culture shares a few Ways; each culture adds two or three; a town adds none, one or two; a culture has one superstition, and its own words for only two of those it addresses (`canon.js`, `Canon.addressees`).
18. **The civilizations** (Ken, 11 Dec 2026): the dwarves are the major civilization of the deep: they were already there. The humans are a disorganized refugee rabble. The elves are lost, but not quite: their ancient works are found in the core of the Moon. Below these, monster civilizations (some of the creatures' lineages are cultures of their own), then lost civilizations known by their ruins.
19. **Guilds** grow from Legacies (ways of adventuring, many of which never fight) and professions (trades: alchemy is the profession, alchemist the Legacy). Three are drawn for you. A guild has no ladder: one becomes its head by doing something important enough.
20. **A town has exactly one theme** ("the graveyard town"), a seed arc of its own tied to the world's arcs or conflicts where it can be, and an opening: the first thing that happens as the player arrives.
21. **Creative liberty** (Ken, 11 Dec 2026). The world is written in layers, and each may change what the earlier ones wrote to fit a better idea. Keep a reasonable consistency, but a storyteller's, not a programmer's: be strict only where the game is mechanical (a creature, an item, a treasure, a place the game must build has to be one that exists). In the fiction, and above all between people, contradiction is life: legends disagree, peoples misremember each other, a faith's teaching and its practice differ, two tellings of one war both go round. Don't tidy them away.

22. **A dull roar** (Ken, 16 Dec 2026: "otherwise it gets dense and we become an anthropologist more than a game player"). Each list keeps only what sets a people apart: at most five norms, and five opinions the whole culture shares; one superstition, three customs, one holiday, three sayings, one oath, three or four words, two or three Ways; regard for two or three others. The one superstition must matter in play: a player sees it, it ties into one of the world's arcs, or it changes how a town behaves in a way anyone would notice (a bell that rings by itself means a dwarf has died, and whoever hears it says a name aloud). Never one only a scholar would know.
23. **Prose with a crack** (Ken, 16 Dec 2026: "autocracy is boring; autocracy dependent on a family in rebellion is interesting"). Every prose field of a culture (home, gods, government, money and the rest):
   - **g1. Three sentences, 400 characters at most:** the plain fact; the crack; what a player sees or could act on.
   - **g2. One crack each**, of these kinds: it depends on what threatens it (the autocrat who needs the rebel family); what it teaches is not what is done; a debt or bargain still owed; a hollow centre (the oracle that is a few old gnomes behind a curtain); a succession in dispute; a rule everyone breaks, and the one who would pay for it; its pride running out (salt, light, water, the last who saw the sun); an outsider who holds the key.
   - **g3. Never a bare default.** "Ruled by a king", "a council of elders", "they worship many gods" only when the crack is the point.
   - **g4. Vary the cracks:** no kind used more than twice in a culture (it has some sixteen prose fields), and at least one tied to the world's arcs (the Spearing, the Chain Below).
   - **g5. Cut the machinery:** procedures, edge cases and exceptions ("by the letter, 'anyone' includes a human") are for play to find (rule 16).
   - **g6. One concrete image** beats three general statements; a number or a name stays only if it bites.
24. **Factions and their traces** (Ken, 21 Dec 2026: "if we don't write them right off the bat then worldwide ramifications of the cultures' existence could get lost"). The peoples with no culture in the world's towns live in factions: the demons and the lunars always, and any of the peoples the cultures leave out (kobolds, ogres, trolls). One to three factions each, set against each other within a people and across peoples (rivals for Balgur's favor, a sect that wants the moon back and one that claims the ice). Each faction:
   - **Is known, or not:** what the free know of it, or nothing at all, for one no one knows exists (agents disguised among a people, a hand behind events).
   - **Has a secret:** what it really wants, what it did, what it is doing now behind the scenes.
   - **Leaves traces,** two to four, seeded long before a player meets it, as Skyrim's dragons have their graves and word walls and its princes their shrines: an artifact found here and there, a shrine, a grave, agents among a people, an event of the history it caused, a custom or a fear whose root no one remembers, a mystery's first clues, a hold on one of the cultures (a debt, a pact). Each has a face, what anyone sees and says of it, with no hint of the truth; and its truth, kept from the world until a quest reveals it. Round stones found here and there that turn out, much later, to be lunar eggs: that kind of thing, never that exact thing. At least one trace of each faction lies in the inhabited deep, where the towns are, so the early game touches it.
   - **Is tied to the world:** its places, the cultures it preys on or uses, the deep powers that are its hands (a power can be a faction's work), the arcs and conflicts it drives, the relics it wants.
   - Its culture is written whole only when a quest first needs one of them, and keeps every trace.
25. **Kinds of Area and creatures are the writer's to choose** (Ken, 21 Dec 2026, s11). Any kind of Area may be written, in a few words; the game builds one it lacks as a long hollow box, a door at one end and the climax at the other. A hub may be of a kind of its own, said in a few words with the kinds of Area that open off it; the game builds it as a big empty plain with doors. A creature new to the world, none of the game's, is allowed but rare: say which of the game's creatures it is most like, how it looks, and what else differs, in the game's own form. For now every foe can be beaten by killing them, since the game can report only a kill: no quest's only way on is talking a foe down or subduing them.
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

## Towns from kits (Ken, 11 Dec 2026)

Begun (11 Dec 2026): each culture's kit holds its names and what the sim's jobs and places are among them (`tools/kit.js`, `Canon.kitShape`); the town is built by the sim from a seed, and its story (item 2) is written over it, naming only real residents, by id (`tools/canon.js`). Offices' rules, trouble templates and themes in the kit are still to come, and so is a town with no story pass at all.

Decided:
1. **Code makes the town; a kit per culture customizes it.** When the world is written, each culture also gets a town kit from the AI: rules, not text about one town. Name lists; offices, each with a rule for who holds it (an expression over the sim's query verbs, checked as the quest conditions are); trouble and rumor templates tied to what the sim builds; a few themes and arc seeds; what its jobs and places are called. Code tests a kit for free, by building towns of several sizes and checking that every rule finds its people. Every holder and every trouble is then a real resident, and towns cost nothing and are made at once, Backstage ones too.
2. **Important towns get one short AI story pass** (the start, story towns): the theme, arc and opening, written over the town code built. Ordinary towns get none.
3. **Ways stay text** for now, with no effect in code.
4. **The principle behind it** (Ken): give the AI confident tools, checked well enough that it can't break things, so it can shortcut elaborate processes, and let it write code that uses them. vox's tables are such tools: themes in layers, purposes, styles, decor kinds, pieces drawn from boxes, Test Boxes that expect. A culture's look (a red hat its women wear), its towns' decor and its ruins' dungeons could be written by the AI as entries in them.

## Open, for Ken

1. **When was the Spearing?** The writer assumes about a generation ago (rule 3).
2. **The tech ceiling:** is steam the top, or does anyone have electric light (rule 6)?
3. **Glowing fungus** as a common dim light (rule 7)?
4. **How many cultures,** and must a game always have the dwarves, gnomes and goblins, or can a game lack one?
5. **The sim's jobs and places** (farmer, shepherd, cowboy, beeKeeper, lake...) are named by the town's culture when the town is made; the cowboy goes (no cows). Which jobs the sim should gain (fungus farmer, chicken keeper, lamp-oil seller, vent-keeper, water-carrier)?
