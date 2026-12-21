Module.add('canonWorld',function() {

// The world of this game, written by opus through node tools/world.js on 2026-12-11.
// Inside vox's Core Canon.md (fixed); Generation.md says how. canon.js says what each field is, and checks it here.
// Transformations: written by Claude in the Termux session on 2026-12-11, standing in for the world writer (tools/world.js now asks for them).
// Data: ids and refs given to every entry by Claude in the Termux session, 2026-12-11, reading the world as written (tools/world.js now asks for them).
// Cultures: trimmed to a dull roar (Generation.md, rules 22 and 23) by Claude in the Termux session, 16 Dec 2026, at Ken's word.
// Kits: saltmeadow, corrani, drofnung, ostravi, myeongol, stillwater, amberWoken, written by node tools/kit.js (latest 2026-12-16).
// Its Outlands and Mixes written by opus through node tools/world.js --outlands on 2026-12-16.
// The Kalvasti Pipelands renamed by hand from "Kalvasti of the Pipes" (Ken, 16 Dec 2026: no "of" in an Outland's name).
// Its factions written by opus through node tools/world.js --factions on 2026-12-21.
Canon.World = {
	"summary": "Thirty-one years after the Spearing, Delkus is a black sky over ice, with a dead sun hanging cold in it. Below, a thousand caverns are held by whoever can keep a light burning. The dwarves of the Ostravi Free Halls were already in the deep when everyone else came down, and they own the roads, the salt and the say. Their bells sound the hours along the reopened Deep Ways, and they let refugees in as tenants, debtors and diggers, never as equals. The humans are a rabble of the Downcome, scattered across a dozen failing settlements, each still arguing about which surface homeland it lost. The gnomes sit warm and smug on their vents. The goblin drum-clans raid anyone who digs. Below them all, the Chain Below takes its tithe of gold and people every season the Squall runs long. What marks this game is the Thaw-Trade. Crews climb to the Frostlands to cut the frozen dead out of the ice and carry them down: some to bury, some to wake, and some to question about the old crafts and the old roads. Whether the thawed are blessings, burdens or something worse is the argument in every town. Meanwhile the Squall has been running a few breaths longer each year, and the elders who remember the sun swear the dead disc has lately shown a seam of dull red.",
	"ceiling": "The ceiling is steam, sprung clockwork, water wheels and gears, with no electricity. The Myeongol gnomes stand highest. Their vent-boilers drive pistons, bellows and hammer-trains, and their steam lamps keep a white light behind thick glass without a sun crystal. A few of their great clocks run whole galleries of doors and lifts off a single wound spring-tower. The Ostravi dwarves match them in pumps, sluices and bells, but not in fine work. Humans have pulleys, hand-cranks, the odd water wheel, and a few bought gnomish lamps. Goblins refuse tools on principle. Two older peoples went past this ceiling and are gone. The Stilled City of Ohwan built walking automata that no living gnome can rebuild. The Ilargians worked mana into objects in ways no one below understands; when one of their crafted things turns up, it is treated as wonder or curse.",
	"civilizations": [
		{
			"id": "ostraviHalls",
			"name": "the Ostravi Free Halls",
			"people": "dwarves",
			"rank": 1,
			"state": "living",
			"seed": "These are the descendants of the dwarves who broke out of the demons' Carcite pits a century before the Spearing. They carved free halls in the deep and swore never to be owned again. Today they are the one real power below: they hold the salt mines, keep the Deep Ways open as toll roads, and coin salt into heavy stamped discs. They take in refugees because they need hands, and they cannot quite see that their debt-tenancy looks like the chains they escaped. Every hall still runs a hidden road to buy, steal or break their kin out of the slave pits deeper down.",
			"marks": "Their halls are cut square and deep, with no stalk anywhere and only stone and iron, and every tunnel mouth is carved as a monument to someone who died getting free. Bronze bells and listening holes run through the walls, so a whisper at a gate is heard three galleries in. A player finds toll gates, salt counters, freed-slave lodgings full of the newly broken-out, gem shrines for quiet contemplation, and doors that are traps if the bells say so.",
			"refs": [
				"dwarves",
				"ostravi",
				"varnitaGate",
				"longSaltRoad",
				"chainBelow",
				"tallyPits",
				"debtWardens",
				"jerdh",
				"logiko",
				"mining"
			]
		},
		{
			"id": "chainBelow",
			"name": "the Chain Below",
			"people": "demons",
			"rank": 2,
			"state": "living",
			"seed": "Balgur's children hold the far deep and the slave pits above it. They come up through dark fonts on the Squall to take their tithe of gold and people from any town too weak to refuse. Most have the Shadowspear done and the sun's heart taken, so they no longer need Carcite as badly. Now they want souls and labour for whatever their father is building next. They prefer bargains to raids, because a town that pays is a town that keeps paying.",
			"marks": "Their places are fiery hellscape caves, red-lit from cracks in the floor, with chains bolted into the walls at heights no captive could reach. They are hot enough that oil sweats from the stone. A player finds tally-walls scratched with tithes owed, cages, cracked dark fonts that must be stopped with solar crystal, and sometimes a living captive who has forgotten the way home.",
			"refs": [
				"demons",
				"balgur",
				"tallyPits",
				"titheTakers",
				"envoy",
				"balgurMana"
			]
		},
		{
			"id": "myeongolWorks",
			"name": "the Myeongol Works",
			"people": "gnomes",
			"rank": 3,
			"state": "living",
			"seed": "The gnomes of the Works live on the great vents, a string of warm steam-towns linked by piped tunnels where the Zephyr and Squall play through chimneys as music. They have the best light below and know it. They sell steam lamps, springs and lock-work to anyone with salt, and they quietly look down on any people who cannot fix their own pumps. Their bane is the oozes that also love a vent's warmth; every Works town is one cracked seal from being eaten.",
			"marks": "Their towns are terraces of brass pipe and riveted plate around a roaring vent, with white steam light behind thick green glass. Doors open by lever and counterweight, and a constant hiss and tick fills the air. A player finds workshops, spring-towers, ooze-sluices flooded with water, and glass cases of half-finished machines no one will explain.",
			"refs": [
				"gnomes",
				"myeongol",
				"hwaroTerraces",
				"oozes",
				"jerdh",
				"glassQuarrel"
			]
		},
		{
			"id": "moonHollow",
			"name": "the Ilargians of the Moon-Hollow",
			"people": "the elves",
			"rank": 4,
			"state": "half-lost",
			"seed": "Ilargia's children ruled above and below in the Age of the Moon, then left the world with the last shard of her heart for a great cavern inside the moon. No one below has seen one in living memory. Yet something still trades: certain Ostravi halls leave gold in an old Ilargian vault and find, a season later, a crafted thing of moon-metal in its place. The dwarves call their silent partners the Far Buyers and do not ask questions. The Moon-Hollow's own wants are unknown, and many guesses are told.",
			"marks": "Their Deep Ways and outposts are tall, narrow and curved like ribs, cut from pale stone that holds a faint blue-grey glow long after any light has gone. Their carvings show a moon where the sun should be. A player finds sealed vaults, dry fountains, star-maps on ceilings, lunarium fittings worth a fortune, and doors that open only by moonlight from above.",
			"refs": [
				"elves",
				"ilargia",
				"ostraviHalls",
				"longSaltRoad",
				"lunarMana"
			]
		},
		{
			"id": "drumClans",
			"name": "the Dröfnung drum-clans",
			"people": "goblins",
			"rank": 5,
			"state": "living",
			"seed": "These goblins hold that the earth was whole until other peoples began cutting it open. Each mine and each forge is a wound, and the Spearing was the earth's fever breaking out. Their priest-caste rules the many short-lived common goblins by fear, crystal and great drums heard through miles of rock. They are fierce and fast-breeding, but they are also a disunited wreck. They raid diggers, salt-cutters and refugee camps that start to build, and they fight each other just as often.",
			"marks": "Their warrens are natural caves left almost untouched: no cut stone, only what the earth already made. They are lit by glowing fungus and decorated with bones and broken tools hung as trophies. A player finds drum-hollows, crystal shrines with an unhealthy glow, pens of captives taken from mines, and the hunting trails of the great tunnel-worms they track.",
			"refs": [
				"goblins",
				"drofnung",
				"drumhollows",
				"drofnungPriests",
				"jerdh"
			]
		},
		{
			"id": "downcome",
			"name": "the Downcome",
			"people": "humans",
			"rank": 6,
			"state": "living",
			"seed": "This is no nation, only everyone who came down. Most are refugees from the frozen surface homelands: the fishing shires of Corran Vale, the horse-and-barley country of the Saltmeadow, and a hundred villages no one now remembers. They are scattered across struggling settlements, Ostravi debt-camps and demon tithe-towns. Some keep the surface ways and wait for the sun to wake; others take to fungus, oil and the deep, and the two sides do not forgive each other. Rumour says a few humans lived below in secret before the Spearing, by the water. Most think it a tale.",
			"marks": "Their settlements are lean-tos of stalk and hide, squatted ruins with surface heirlooms on the walls, and roof-beds of moss and mushroom. The poorest are tarps across cave mouths. A player finds Solarus altars made from whatever was carried down, graves dug in the old surface style, arguments at every well, and families who will trade almost anything for a seed.",
			"refs": [
				"humans",
				"stairCamps",
				"corrani",
				"saltmeadow",
				"stillwater",
				"amberWoken",
				"solarus",
				"ostraviHalls",
				"chainBelow"
			]
		},
		{
			"id": "frostVigil",
			"name": "the Frost Vigil",
			"people": "Lunars",
			"rank": 7,
			"state": "living",
			"seed": "Ilargia's other children, left behind at the Moonfall, have dwindled since her light went out and nurse a bitterness the ice suits. They have come down onto the frozen surface since the Spearing. They patrol it hovering and glowing, and they treat every Thaw-Trade crew as grave-robbers on their ground. They breathe madness and illusion, and a crew that meets them may come home with a wrong count of who went out.",
			"marks": "Their places are rings of ice-pillars on high frozen ground, faintly lit silver, where the snow lies unmarked by any foot. A player finds frozen dead set in careful rows as if on display, mirror-ice that shows things not there, and old surface relics arranged into shrines no one understands.",
			"refs": [
				"lunars",
				"ilargia",
				"vennick",
				"frostWatch"
			]
		},
		{
			"id": "chalkHive",
			"name": "the Chalk Queen's Hive",
			"people": "ants",
			"rank": 8,
			"state": "living",
			"seed": "A single sentient queen, vast and old beneath the chalk beds, rules a hive of giant ants that have no minds of their own. She bargains through scent and through the human and dwarven speakers she keeps as interpreters, who are fed and housed and never let go. She trades salt-licks and silk for fresh water and for the dead. Nobody knows what she does with the dead, and nobody likes to guess.",
			"marks": "The hive is white chalk tunnels, perfectly smooth, sloping down in spirals, with a sour sharp smell. A player finds fungus gardens tended by blind workers, chambers of stored water, the interpreters' small dwellings, and deeper down, rooms full of carefully wrapped bodies.",
			"refs": [
				"insects",
				"chalkBeds",
				"humans",
				"dwarves"
			]
		},
		{
			"id": "ohwan",
			"name": "the Stilled City of Ohwan",
			"people": "gnomes",
			"rank": 8,
			"state": "lost",
			"seed": "Ohwan was a gnomish vent-city of the Age of the Sun that built walking, working automata and handed them nearly every task. When its great vent shifted, oozes came up through the boiler halls in a single night. The automata, with no one left to give them orders, went on doing the last thing asked of them. The Myeongol gnomes say Ohwan was proud and careless; they also send crews to strip its workshops, and few return.",
			"marks": "Ohwan is a city of brass and stone around a cold, ooze-slick vent, with streets of stopped carts and lifts frozen between floors. A player finds machine-halls, plans no living gnome can read, ooze pools near the warm cracks, and automata that still sweep, guard or bar a door they were told to keep shut.",
			"refs": [
				"gnomes",
				"stilledCity",
				"constructs",
				"oozes",
				"myeongolWorks"
			]
		},
		{
			"id": "teodrin",
			"name": "the Halls of Teodrin",
			"people": "dwarves",
			"rank": 9,
			"state": "lost",
			"seed": "Teodrin was the first free dwarven city after the breakout, and the proudest. It refused to hide and sounded its bells loud enough to be heard down to the pits. The Chain Below came for it in the last years before the Spearing, and took everyone. The Ostravi do not speak its name lightly; they say its bells taught them silence. Some freed slaves swear Teodrin's people are still alive in the pits, still digging.",
			"marks": "Teodrin is great carved halls deep under the inhabited layers, its monuments half-finished and its gates broken from inside. A player finds a cracked bell the height of a house, scratched names on every wall, dried-out salt vaults, demon claw-marks, and a dark font that keeps reopening in the throne-gallery.",
			"refs": [
				"dwarves",
				"teodrinHalls",
				"chainBelow",
				"tallyPits",
				"ostraviHalls",
				"balgurMana"
			]
		},
		{
			"id": "ambershore",
			"name": "the Ambershore Crowns",
			"people": "humans",
			"rank": 9,
			"state": "lost",
			"seed": "The Ambershore Crowns were the richest human realm of the Age of the Sun, a coast of timber halls, amber trade and sun-temples to the Twelve. They believed caves were the oozes' and the deep a children's story. The freeze took them standing. Their cities lie under the Frostlands now, with their dead still at table, and they are the Thaw-Trade's favourite hunting ground for relics, books and people who may yet wake.",
			"marks": "Their cities are timber towns buried to the rooftops in ice, with temples where statues of the Twelve stand in frost. A player finds frozen dead in every room, true timber worth more than gold, books that crumble if warmed too fast, seed jars, and now and then a Lunar ring set among the streets.",
			"refs": [
				"humans",
				"vennick",
				"theTwelve",
				"amberWoken",
				"frostVigil"
			]
		}
	],
	"history": [
		"the Making: The Elder Gods made the earth, and Jerdh became it. Balgur rushed into the core and was chained in molten iron, and the Pact made every thinking thing mortal. Dwarven tellings add that Jerdh's will was already stirring in the rock as stone that wanted to walk.",
		"the Age of the Moon: The Ilargians built empires above and below under Ilargia's light. Their Deep Ways linked caverns for a thousand miles, and their craft bound moonlight into metal and stone. The Earth Children lived under their rule and remember it as a yoke.",
		"the Age of the Moon: The dwarves came up out of the deep earth into the Ilargian roads. The Ilargians used them as diggers and they did not like it, and every Ostravi hall still keeps a grievance from then.",
		"the Moonfall: Goaded by Balgur, Jerdh killed Ilargia. The Ilargians fled to the moon with the last shard of her heart and left their roads and vaults empty, and Jerdh lay down to sleep in guilt. The Lunars, left behind, have never forgiven their kin.",
		"the Age of the Sun: Solarus took up the light, the Twelve woke, and humans spread over the surface. The Ambershore Crowns grew rich on timber, amber and the sea and never once looked under the ground.",
		"the Age of the Sun: The halflings split over tools. Those who kept them went to the vents and became the gnomes, who later built the automaton city of Ohwan. Those who refused became the goblins and swore to stop every wound in the earth.",
		"the Age of the Sun: Balgur's demons enslaved the dwarves and drove them for centuries to dig Carcite for the Shadowspear's shaft and chain. Ohwan fell to oozes in a single night, and its automata kept working.",
		"the Age of the Sun: About a century before the Spearing, a breakout freed some hundreds of dwarves from the Carcite pits. They founded Teodrin, which sounded its bells in defiance and was taken whole by the Chain Below a few years before the end. The survivors went quiet and founded the Ostravi Free Halls.",
		"the Spearing: Thirty-one years ago Balgur hurled the Shadowspear into Solarus and hauled him close. Fiery blood scalded half the world into the Charlands, and Solarus quenched himself. Balgur tore out his heart, and the Flux rained into the deeps and warped what it touched. The other half froze, and the Ambershore Crowns died in a week under falling ice.",
		"the Going-Under: The freeze killed the oozes near the surface. In the first years, the surface peoples poured down into caves they had feared all their lives, and the demons and goblins met them at the bottom. Most of the first wave was enslaved or tithed within a season.",
		"the Going-Under: The Ostravi opened their outer halls to refugees as tenants and diggers. They reopened stretches of the Deep Ways as salt roads, and their toll gates became the nearest thing below to law.",
		"the Going-Under: A second wave came down about eighteen years ago, when the last milder surface valleys of Corran Vale and the Saltmeadow failed. It brought seeds, horses that did not survive, and the bitter split between those who keep the surface ways and those who adapt.",
		"the Going-Under: About ten years ago the Thaw-Trade began, when a crew carried a frozen Ambershore scribe down and woke her. Every town since has argued over the thawed, and the Frost Vigil has begun hunting crews on the ice.",
		"the Going-Under: Now refugees still trickle down by the tens. The Squall runs a little longer each year, and the Chain Below's tithes grow heavier. Elders who remember the sun say the dead disc has lately shown a thin seam of red."
	],
	"places": [
		{
			"id": "vennick",
			"name": "Vennick-under-Ice",
			"layer": "the frozen surface",
			"summary": "An Ambershore Crowns harbour city buried to its rooftops, where the sea froze around the moored ships. Thaw-Trade crews come through the bell-tower windows and cut down into houses where the dead still sit at table.",
			"yields": "Frozen dead to wake or bury, true timber from roof-beams and hulls, amber, books, sealed seed jars, and temple statues of the Twelve that pilgrims pay to touch. It has no warmth, no water that isn't ice, and no light but stars and the moon. Crews burn what they cut and come home short on oil.",
			"who": "Thaw-Trade crews out of the Stair Camps, mostly human and desperate, with an Ostravi buyer or two waiting below. Ambershore descendants come looking for a grandmother's house, and scholars want one particular frozen guildmaster, said to know the old glass-making.",
			"dangers": "The cold kills a careless sleeper in one night. Roofs give way into rooms forty feet down. The Frost Vigil hovers over the harbour and has set some of the dead in rows on the ice, and crews swear the rows move between visits. Rival crews will cut a rope for a good find.",
			"areaKind": "buried city",
			"region": "greywaterHollow",
			"refs": [
				"ambershore",
				"frostVigil",
				"weepingLanterns",
				"glassmaker",
				"sunglass"
			]
		},
		{
			"id": "greywaterHollow",
			"name": "Greywater Hollow",
			"layer": "the frozen surface",
			"summary": "The last milder valley of Corran Vale, kept just above freezing by hot springs, where a few households still live under the open sky and refuse to go down. Their fields fail a little more each year.",
			"yields": "Fresh hot water, a few hardy surface crops grown in steam-houses of salvaged glass, and real surface eggs and seed. Starlight is not enough to grow on, so they burn oil bought from below at ruinous prices. They lack salt, iron and young people.",
			"who": "Thirty-odd surface-keepers waiting for the sun to wake, led by elders who remember it. Deep-dwelling humans come up to buy seed and to beg kin to come down. Thaw crews rest here on the way out, which the Hollow resents and charges for.",
			"dangers": "Lunars drift along the ridge on clear nights and the children are kept indoors. The springs have started to cool, and no one says it aloud. The Hollow's own pride is a danger too: they turn away anyone who has taken to the deep.",
			"areaKind": "region",
			"regionKind": "surfaceValley",
			"refs": [
				"corrani",
				"seedAndKin",
				"viviu"
			]
		},
		{
			"id": "glassShore",
			"name": "the Glass Shore",
			"layer": "the frozen surface",
			"summary": "The seam where the Charlands meet the Frostlands, where the sun's blood ran into the ice and set into miles of black and amber glass. It is still warm underfoot in places, and steams where the ice creeps back.",
			"yields": "Natural glass, the one thing every town needs to hold solar power, sold by the slab. There is warmth enough to camp without fire, and sometimes a crust of crystallized gold mana where the sun's blood cooled thickest. It has no water fit to drink, no food, and no shelter from the wind.",
			"who": "Glass-cutters, Myeongol buyers who pay best for clear pieces, and pilgrims who believe the sun's blood is holy and come to lie on it. Rumour says the Ostravi know a tunnel that comes up near it and are not sharing.",
			"dangers": "The glass cuts boots to ribbons and hides cracks over pockets of still-molten rock. Flux-warped beasts from the Charland side come to the warmth. The fumes off certain vents bring on dreams that do not stop when one wakes.",
			"areaKind": "region",
			"regionKind": "frozenPlain",
			"refs": [
				"solarus",
				"glassQuarrel",
				"myeongolWorks",
				"ostraviHalls"
			]
		},
		{
			"id": "stairCamps",
			"name": "the Stair Camps",
			"layer": "the inhabited deep",
			"summary": "A chain of refugee camps clinging to a long natural shaft from the surface, the Downcome's front door. Every newcomer for thirty years has come down this stair, and many stopped at the first ledge with room for a tarp.",
			"yields": "Fresh hands, news from above, thaw crews for hire, and frozen dead bought and sold at the middle landing. Seeds change hands here before anywhere else. It lacks almost everything: water is hauled up in skins and sold by the cup, and light is one oil fire per ledge, put out when the Squall comes up the shaft.",
			"who": "The newest refugees, thaw crews and their buyers, Corrani surface-keepers holding out on the upper ledges, and adapters further down. At the middle landing stands the Landing Tower, where the Amber Court keeps its Empty Throne and its windows blaze with glass lamps. Off the same landing is the shuttered room of the Wrong Count. There is also an Ostravi recruiter who offers debt-tenancy to anyone strong. Chain Below agents are said to watch the bottom.",
			"dangers": "The Squall roars up the shaft at night and has blown people off the ledges. Falling ice from above. Thieves, sickness and grief. Goblin raiders hit the lower ledges whenever someone starts to dig a proper room.",
			"areaKind": "region",
			"regionKind": "shaft",
			"refs": [
				"downcome",
				"envoy",
				"seedAndKin",
				"wrongCount",
				"firstCup"
			]
		},
		{
			"id": "varnitaGate",
			"name": "Varnita Gate",
			"layer": "the inhabited deep",
			"summary": "The greatest Ostravi toll hall, cut square into a salt mountain where three Deep Ways meet. Its bells keep the hours for every road within a day's walk.",
			"yields": "Salt, the one money everyone takes, cut and stamped into heavy discs here. It also yields iron, bells, the safest road below, and the word of the toll-masters, which passes for law. Its own food is fish and fungus, and it must buy timber, glass and green things from outside.",
			"who": "Ostravi dwarves and their human debt-tenants, who dig salt to pay off the price of being let in. Traders of every people pass through, and there is a freed-slave lodging full of the newly broken-out. A sealed vault deep inside is where gold is left for the Far Buyers.",
			"dangers": "Little from outside: the gates are traps if the bells say so. The danger is the debt, which grows faster than most tenants can dig, and the quiet way a debtor who argues is sent to the worst seams. Every whisper here is heard.",
			"areaKind": "toll hall",
			"region": "longSaltRoad",
			"refs": [
				"ostraviHalls",
				"ostravi",
				"longSaltRoad",
				"debtStrike"
			]
		},
		{
			"id": "longSaltRoad",
			"name": "the Long Salt Road",
			"layer": "the inhabited deep",
			"summary": "A reopened Ilargian Deep Way, tall and ribbed, its pale stone still faintly glowing, and the main road between Varnita Gate, the Works and the human settlements. Ostravi toll houses sit at every narrowing.",
			"yields": "Passage, trade and work as a porter or guard. There are fishing huts where the road crosses underground streams, outposts selling oil and fungus bread, and side passages into Ilargian vaults nobody has opened. It has no light of its own beyond the stone's glow, and no safety off the paved stretch.",
			"who": "Pack-beast caravans, porters carrying loads on their backs, Ostravi toll-keepers, pilgrims, smugglers who avoid the tolls through side ways, and refugees walking to anywhere that might take them.",
			"dangers": "Squall nights, when caravans shut themselves into the toll houses and anyone caught in the open is fair game for whatever comes on the wind. Warped beasts in the side passages, goblin ambushes at the cut stretches they hate most, and road-robbers who know the toll-keepers' habits.",
			"areaKind": "region",
			"regionKind": "deepWay",
			"refs": [
				"moonHollow",
				"ostraviHalls",
				"debtWardens",
				"openHandsLodge",
				"myeongolWorks"
			]
		},
		{
			"id": "hwaroTerraces",
			"name": "the Hwaro Terraces",
			"layer": "the inhabited deep",
			"summary": "The largest Myeongol steam-town, terraces of brass pipe and riveted plate stacked around a roaring vent. Its chimneys play the Zephyr and the Squall as music. Its white steam light can be seen down the approach tunnel like a false dawn.",
			"yields": "Steam lamps, wound springs, lock-work, pumps and repairs, all for salt and at a gnome's price. It has heat, power and light enough to grow pale greens on the upper terraces. It lacks fresh water, which it distils at great cost, and it lacks metal, which it buys from the Ostravi and resents.",
			"who": "Myeongol gnomes, buyers from every town who want light, and crews outfitting to strip the Stilled City. At the foot of everything, beside the scrap heap, live the hired hands of the Lowest Terrace, forbidden the machines and making do with what the gnomes throw away.",
			"dangers": "Oozes rise toward the vent's warmth, and the town lives behind flooded water-sluices that must never run dry. A cracked seal in the boiler halls is everyone's nightmare. The gnomes' contempt is a lesser danger: a stranger who touches a machine is thrown out.",
			"areaKind": "steam-town",
			"region": "longSaltRoad",
			"refs": [
				"myeongolWorks",
				"myeongol",
				"lowestTerrace"
			]
		},
		{
			"id": "ebbingMere",
			"name": "the Ebbing Mere",
			"layer": "the inhabited deep",
			"summary": "An underground sea of black brine under a cavern roof too high for any lamp to reach. A brine river pours into it hard enough to turn a row of water wheels, and the stilt-villages of fishers live on its edge.",
			"yields": "Fish, eels and pale crayfish, salt from the drying pans, power from the wheels, and safety on Squall nights, because demons will not cross the river's flowing water. It has no fresh water but rain caught from the cavern drips, no stalk to build with but what is carried in, and almost no light.",
			"who": "Saltmeadow fisher families who adapted fast and are proud of it. Among them live Tegan Llanerran's Corrani runaways, who grow mushrooms and are not spoken of in Greywater. There is also a dwarven salt-pan keeper, traders buying smoked fish, and folk from failing towns hoping to be taken on. Some say a few families here lived by this water before the Spearing and keep to themselves on the far shore.",
			"dangers": "Things in the deep water that take a net and the hand holding it. Boats that go out past the lamplight and come back empty. Raiders who row in from the far shore and are gone before anyone can name them.",
			"areaKind": "region",
			"regionKind": "subterraneanValley",
			"refs": [
				"saltmeadow",
				"stillwater",
				"farShoreFeud",
				"blackOars",
				"fishing"
			]
		},
		{
			"id": "stilledCity",
			"name": "the Stilled City of Ohwan",
			"layer": "the wild and abandoned deep",
			"summary": "The dead gnomish vent-city, all stopped carts and frozen lifts around a cold, ooze-slick vent. Its automata still sweep the streets, guard the doors and carry loads no one will ever collect.",
			"yields": "Gears, springs, fine brass, plans no living gnome can read, and now and then a working automaton part worth a household's salt for a year. It has no light, no food and no water but the ooze-fouled pools.",
			"who": "Myeongol salvage crews who say Ohwan was careless and then steal from it. Scavengers from every people, a lone gnome who claims to be the city's last heir, and treasure-seekers with a stolen map.",
			"dangers": "Oozes in the warm cracks, which come up when a lamp is lit too long. Automata that will not let anyone through the door they were told to keep shut, and do not stop. Collapsing lift shafts, and other crews who would rather no one else came back.",
			"areaKind": "dead city",
			"refs": [
				"ohwan",
				"constructs",
				"oozes",
				"orderBook"
			]
		},
		{
			"id": "teodrinHalls",
			"name": "the Halls of Teodrin",
			"layer": "the wild and abandoned deep",
			"summary": "The first free dwarven city, deep under the inhabited layers, its monuments half-finished and its gates broken from inside. A cracked bell the height of a house still hangs in the great hall.",
			"yields": "Dwarven tools, monument stone, dry salt vaults with a little left in them, names scratched on every wall that Ostravi families pay to have copied, and a way down toward the slave pits. Nothing grows and no water runs.",
			"who": "Ostravi rescuers on the hidden road, who use it as a last stop before the pits. Grieving families, looters, and freed slaves who swear the bell sometimes rings by itself.",
			"dangers": "A dark font in the throne-gallery that keeps reopening however often it is stopped, and lets things through. Demon claw-marks are fresh in places. The Chain Below watches it, because whoever comes to Teodrin is usually heading further down.",
			"areaKind": "dead city",
			"refs": [
				"teodrin",
				"dwarves",
				"chainBelow",
				"balgurMana"
			]
		},
		{
			"id": "chalkBeds",
			"name": "the Chalk Beds",
			"layer": "the wild and abandoned deep",
			"summary": "Smooth white spiral tunnels sloping down under the chalk, home of the Chalk Queen's hive. The air smells sour and sharp, and the walls are clean enough to see one's reflection in a good lamp.",
			"yields": "Salt-licks and silk sold through the Queen's interpreters, stored fresh water that she trades back to the desperate, and fungus from the blind workers' gardens. She does not sell light, and none of her tunnels has any.",
			"who": "The Queen's interpreters, who are fed and housed and never let go. Traders who come in dry seasons, and families bringing their dead because she pays for them in water. Nobody asks what she wants them for.",
			"dangers": "The workers, who are harmless until the scent changes. Getting lost in tunnels that all look alike. The lowest chambers of wrapped bodies, where some of the wrappings are said to move.",
			"areaKind": "hive",
			"refs": [
				"chalkHive",
				"insects"
			]
		},
		{
			"id": "drumhollows",
			"name": "the Drumhollows",
			"layer": "the wild and abandoned deep",
			"summary": "A maze of natural caves held by the strongest of the Dröfnung drum-clans, untouched by any tool, lit green by glowing fungus and hung with bones and broken picks. Their great drums can be heard through the rock in three towns.",
			"yields": "Glowing fungus, cave game, the unhealthy crystals the priests use, and captives that families pay to ransom. The goblins have the hunting trails of the great tunnel-worms and know the rock better than anyone. They make no metal, no cloth, and nothing cut.",
			"who": "Dröfnung goblins, their priests and the many short-lived commoners they rule. Captives from mines and refugee camps, ransom-carriers, and the odd brave trader who comes with empty hands to show he carries no tools.",
			"dangers": "Anyone carrying a pick or a saw is an enemy here. The crystal shrines sicken those who sleep near them. Clan fights break out without warning, and the tunnel-worms come when the drums call them.",
			"areaKind": "cave maze",
			"refs": [
				"drumClans",
				"drofnung",
				"goblins"
			]
		},
		{
			"id": "giltGrotto",
			"name": "the Gilt Grotto",
			"layer": "the wild and abandoned deep",
			"summary": "A cave carved by sun-mana long ago, lush with pale ferns, real moss and a warm gold glow from the crystals in its roof. It is the only place below where green grows without anyone tending it, and it lies two days off any road.",
			"yields": "Solar crystal, which stops up a dark font and can become a town's sun. It also yields green plants, fresh water from a clean spring, and healing at an old altar of Solarus that some say was here before humans came down. It has no defences, and no one has been able to hold it.",
			"who": "Whoever gets there first and can stay. A Downcome band camps there now, then an Ostravi party, then neither. Pilgrims, crystal-thieves, and every town that dreams of its own sun.",
			"dangers": "Everyone else who wants it. Beasts drawn to the light and water. The Chain Below would dearly like it gone, and each year a little more of the gold light on its roof has gone dark.",
			"areaKind": "grotto",
			"refs": [
				"solarMana",
				"solarus",
				"lastGoldRoof",
				"goldPalm"
			]
		},
		{
			"id": "tallyPits",
			"name": "the Tally Pits",
			"layer": "the far deep",
			"summary": "The Chain Below's slave pits, red-lit from cracks in the floor, where the old Carcite seams were dug for the Shadowspear. The digging never stopped, though no one alive knows what for. Tally-walls run the length of every gallery, scratched with what each town owes.",
			"yields": "Carcite, the god-binding metal, for anyone mad enough to steal it. Freed slaves for any rescue that comes back. The truth of what Balgur is building next. There is no light that is not fire, no water but what the masters hand out, and no rest.",
			"who": "Demons and their imps, enslaved dwarves and tithed humans, and some say the lost people of Teodrin, still digging. Ostravi rescuers come down on the hidden road, and the odd captive has lived here so long they no longer want to leave.",
			"dangers": "Everything: the heat, the demons, who grow stronger here than anywhere above, dark fonts open in the floors, and oozes by the hottest vents. Worst is despair. Rescuers say the pits make a free person forget why they came.",
			"areaKind": "slave pits",
			"refs": [
				"chainBelow",
				"demons",
				"dwarves",
				"titheTakers"
			]
		}
	],
	"powers": [
		{
			"id": "titheTakers",
			"name": "the Chain Below's tithe-takers",
			"text": "demons and imps coming up through dark fonts on long Squall nights, into any town too weak to refuse, taking gold, salt and people, a share counted on the tally-walls and raised a little every year",
			"refs": [
				"chainBelow",
				"demons",
				"balgurMana",
				"tallyPits"
			]
		},
		{
			"id": "envoy",
			"name": "the Envoy Who Bargains",
			"text": "a soft-spoken demon who walks into towns under a covered lantern and offers terms in place of a raid, at the Stair Camps' lower ledges and the human tithe-towns. He takes a promise of children not yet born, a town's silence about a font, or one volunteer a season, and he always keeps his word to the letter. The Saltmeadow folk say it was he who took Szabó Gyula's forty and left the red notch in Gyula's palm",
			"refs": [
				"chainBelow",
				"demons",
				"stairCamps",
				"saltmeadow",
				"owedMark"
			]
		},
		{
			"id": "emberPenitents",
			"name": "the Ember Penitents",
			"text": "a human cult of refugees who believe Balgur won and the sun is never coming back, so the only sense is to serve the victor. They hide in the struggling settlements and the debt-camps, and they take strays and debtors to hand over at the fonts, and lamp oil to keep the fonts warm",
			"refs": [
				"balgur",
				"balgurMana",
				"downcome",
				"debtStrike"
			]
		},
		{
			"id": "drofnungPriests",
			"name": "the Dröfnung priests",
			"text": "goblin priest-caste of the drum-clans, out of the Drumhollows, raiding every mine, salt-cut and refugee camp that starts to dig. They take tools to break, diggers to cage and ransom, and sometimes children to raise as goblin-minded",
			"refs": [
				"drumClans",
				"drofnung",
				"drumhollows",
				"goblins",
				"mining"
			]
		},
		{
			"id": "blackOars",
			"name": "the Black Oars",
			"text": "brine-raiders of the Ebbing Mere's far shore, human and dwarf both, rowing out of the dark to strip fishing villages and salt pans. They take fish, salt, boats and young hands, and they sell some captives on to the Chain Below's agents at the river's mouth, where demons will not cross",
			"refs": [
				"ebbingMere",
				"humans",
				"dwarves",
				"chainBelow",
				"farShoreFeud",
				"fishing"
			]
		},
		{
			"id": "weepingLanterns",
			"name": "the Weeping Lanterns",
			"text": "Morrella's wights, who walk the old graveyards and the thaw crews' camps. They raise the unburied and the badly thawed as mindless dead, and they take corpses, the newly dead before burial, and anyone who sleeps beside one",
			"refs": [
				"morrella",
				"undead",
				"vennick"
			]
		},
		{
			"id": "debtWardens",
			"name": "the debt-wardens of the Free Halls",
			"text": "Ostravi toll-masters whom no one who must deal with them dares call an enemy. On the salt roads and in the outer halls they take a tenant's labour for a debt that never quite ends, the worst seams for those who argue, and the right to sell a debt on",
			"refs": [
				"ostraviHalls",
				"ostravi",
				"longSaltRoad",
				"debtStrike"
			]
		},
		{
			"id": "frostWatch",
			"name": "the Frost Vigil's watch",
			"text": "Lunars hovering over the Frostlands' buried cities. They take crews who stay out after moonset, minds left wandering in mirror-ice, and the frozen dead the crews came for, set back in rows on the ice",
			"refs": [
				"frostVigil",
				"lunars",
				"vennick"
			]
		}
	],
	"arcs": [
		{
			"id": "redSeam",
			"name": "The Red Seam",
			"text": "The dead sun has shown a thin seam of dull red, and the Squall runs a few breaths longer each year. The tithes on the tally-walls rise to match. The elders split over what it means. Some say Solarus is stirring in his sleep. Others say Balgur is pouring his own fire into the empty shell to make a second Burning Eye in the sky. The Ember Penitents preach the second, and they welcome it. The Chain Below's rising demand for souls and labour feeds whatever is happening, and the Tally Pits' endless digging is part of it. Whoever learns the truth, from a freed slave, a thawed astronomer or the Envoy's own careless word, can turn it: starve the work, wake hope, or hand the Penitents their proof.",
			"refs": [
				"solarus",
				"balgur",
				"balgurMana",
				"emberPenitents",
				"chainBelow",
				"tallyPits",
				"envoy",
				"titheTakers"
			]
		},
		{
			"id": "glassmaker",
			"name": "The Glassmaker in the Ice",
			"text": "Somewhere in Vennick-under-Ice sits a frozen Ambershore guildmaster said to know how the Crowns made clear glass. Clear glass would let any town hold solar power without buying it from the Myeongol or cutting it from the Glass Shore. Thaw crews, gnome agents and Ostravi buyers all want her. The Frost Vigil has set her row closest to its ice-pillars. Some thawed come back wrong, and the Weeping Lanterns gather wherever a thaw goes badly. If she wakes whole and teaches freely, light spreads to the poor towns. If she wakes for one buyer, that buyer rules the ladder of light. If she wakes wrong, every town that ever thawed anyone will turn on the Thaw-Trade.",
			"refs": [
				"vennick",
				"ambershore",
				"myeongolWorks",
				"glassShore",
				"ostraviHalls",
				"frostVigil",
				"weepingLanterns",
				"solarMana",
				"glassblowing"
			]
		},
		{
			"id": "selfRingingBell",
			"name": "The Bell That Rings Itself",
			"text": "Freed slaves swear the cracked bell of Teodrin has begun to ring by itself, and now and then a newly broken-out dwarf names a Teodrin grandmother still digging in the Tally Pits. A faction of young Ostravi wants a rescue loud enough to empty a whole gallery: forty souls, perhaps sixty, brought up in one push. Their elders say Teodrin's bells taught them silence, and that a loud rescue brings the Chain Below to Varnita Gate. If the rescue succeeds, the Free Halls turn outward, and their debt-tenants may finally ask why the freed are welcomed and they are not. If it fails, the Ostravi go quieter and harder than ever.",
			"refs": [
				"teodrin",
				"teodrinHalls",
				"tallyPits",
				"ostraviHalls",
				"chainBelow",
				"varnitaGate",
				"debtStrike",
				"tongueOfTeodrin",
				"dwarves"
			]
		},
		{
			"id": "lastGoldRoof",
			"name": "The Last Gold Roof",
			"text": "Each year another stretch of the Gilt Grotto's glowing roof goes dark. It is the only free solar font anyone knows of, and every town dreams of carrying a crystal home to be its own sun. Downcome bands and Ostravi parties take it in turns and lose it in turns. Crystal-thieves chip at it, and something of the Chain Below's is draining it from beneath. Hold it, and it can stop up the font in Teodrin or light a failing town for a generation. Strip it, and a few towns shine for a while and the deep loses its last green place. Lose it, and the darkness creeps one more step up toward the inhabited layers.",
			"refs": [
				"giltGrotto",
				"solarMana",
				"solarus",
				"downcome",
				"ostraviHalls",
				"chainBelow",
				"teodrinHalls",
				"goldPalm"
			]
		},
		{
			"id": "jerdhTurnsOver",
			"name": "Jerdh Turns Over",
			"text": "The Dröfnung drums have changed their beat, and the priests are telling the clans that the earth is waking early, angry at its wounds. New tremors close old passages and open others, and a spring breaks out in a dry town while another sours overnight. The seasons below, which follow Jerdh's sleep, have gone strange. If the sleeping god truly stirs, he could be the one power that might face his brother. But the goblins mean to greet him with the extermination of every digger, and the Ostravi would sooner he stayed asleep. Whoever reaches his waking first, with an offering or an argument, decides whose god he wakes as.",
			"refs": [
				"jerdh",
				"drumClans",
				"drofnungPriests",
				"ostraviHalls",
				"balgur",
				"goblins",
				"mining"
			]
		}
	],
	"conflicts": [
		{
			"id": "debtStrike",
			"name": "The Debt Strike",
			"text": "The human debt-tenants of the Ostravi outer halls stand against the debt-wardens of the Free Halls, over debts that grow faster than anyone can dig and debts sold on like goods. At the lower seams of Varnita Gate a few dozen tenants have laid down their picks. The wardens answer by closing the toll houses on the Long Salt Road to any human without a stamped writ. The quarrel puts checkpoints at every narrowing of the road, runaway debtors hiding in the unopened Ilargian side passages, and bounties posted for them in salt. It also brings Ember Penitents moving among the desperate, offering a way out at the fonts.",
			"refs": [
				"ostraviHalls",
				"debtWardens",
				"varnitaGate",
				"longSaltRoad",
				"downcome",
				"emberPenitents",
				"mining"
			]
		},
		{
			"id": "seedAndKin",
			"name": "Seed and Kin",
			"text": "The surface-keepers stand against the adapters, Greywater Hollow and the upper ledges of the Stair Camps against the deep settlements and the Ebbing Mere's fishers. They fight over the last true surface seed and over the young who keep slipping down the stair. The Hollow has stopped selling seed and eggs to anyone who has eaten fungus bread. The adapters have answered by refusing to carry oil up, and the springs are cooling. The quarrel puts a guarded ledge partway up the Stair where keepers search everyone going up, families split across the line, and seed smuggled in hems and boot-soles. Each winter brings a handful of half-starved keepers down who will not admit they came.",
			"refs": [
				"greywaterHollow",
				"stairCamps",
				"ebbingMere",
				"corrani",
				"saltmeadow",
				"downcome",
				"farming"
			]
		},
		{
			"id": "glassQuarrel",
			"name": "The Glass Quarrel",
			"text": "The Myeongol Works stand against the Ostravi Free Halls over the Glass Shore. The gnomes say the Ostravi have a secret tunnel up to it and are hoarding clear glass. The Ostravi say the gnomes overcharge every town for lamps made with dwarven metal. Hwaro has raised the price of steam lamps to Ostravi buyers, and Varnita has cut iron to the Works by half. The quarrel puts gnome scouts on the Glass Shore, Ostravi guards at a tunnel mouth nobody admits exists, and caravans searched both ways at the Long Salt Road's middle toll house. Towns caught between with a dead lamp cannot get either glass or metal.",
			"refs": [
				"myeongolWorks",
				"ostraviHalls",
				"glassShore",
				"hwaroTerraces",
				"varnitaGate",
				"longSaltRoad",
				"glassblowing",
				"smithing"
			]
		},
		{
			"id": "farShoreFeud",
			"name": "The Far Shore Feud",
			"text": "The fisher villages of the Ebbing Mere stand against the quiet families of its far shore. They blame the far shore for the Black Oars' raids, though most of the Oars row from somewhere else. The far-shore families have kept to themselves since before anyone came down, and they will not say how long they have lived there, which the fishers take as guilt. The feud puts watch-fires burning on the near-shore stilts all night, a burned stilt-house that each side blames on the other, and boats forbidden to cross the middle water. The Chain Below's agents at the river mouth are pleased to buy captives from both sides.",
			"refs": [
				"ebbingMere",
				"saltmeadow",
				"stillwater",
				"blackOars",
				"chainBelow",
				"fishing"
			]
		}
	],
	"cultures": [
		{
			"id": "ostravi",
			"name": "the Ostravi",
			"selfName": "They call themselves the Ostravi, 'those who walked out', and their realm the Free Halls; every family descends from someone who escaped the pits or was brought home free since. Humans call them the tollfolk, never to their faces, and gnomes 'the bell-dwarves'. Goblins have one drum-beat for them, and it means 'the deepest wound'.",
			"people": "dwarves",
			"home": "They hold the Free Halls: Varnita Gate, cut into a salt mountain where three Deep Ways meet, and the toll houses along the Long Salt Road. Their grandparents broke out of the Carcite pits, now the Tally Pits, and built Teodrin, which the Chain Below took whole. A few halls are hidden, their doors unmarked and their names said only outdoors.",
			"gods": "Jerdh the Sleeper comes first, and he owes them: his children were enslaved while he slept, so at gem shrines they recite to an uncut stone what the family has suffered since, ready for his waking. Logiko hears every bargain, and Solarus is a robbed debtor whose heart will be paid back with interest. The faith says forget no debt, your own included; they remember others' better.",
			"spearing": "Their grandmothers dug the Shadowspear's chain under the whip, so the dark is a debt the Chain Below owes them, and every slave brought home free is a payment on it. The elders would collect it one soul at a time; the young, whispering Victri's name, want it all at once, in fire. Some say the Unstruck Link was kept back so a dwarf could one day bind Balgur with it.",
			"government": "Each hall is run by its table, one seat for every dwarf who has brought a slave home free by the hidden road; there is no lord. A seat lasts only while the freed one lives in the hall, so seat-holders fuss over their freed one's coughs, and the young keep going down. One objection at the table stops anything until the objector is talked round or bought off.",
			"family": "A household is whoever shares a hearth and lies in trance together, often not kin: a rescuer takes in those they brought home, and the freed take the rescuer's name. Marriage is a contract of terms renewed every seven years, and many are not renewed. Those who walked out themselves are fewer each year, and a household that lets a grandmother's memories go unwritten on the name-walls is shamed.",
			"tech": "They work by muscle, oil forges and water wheels on the brine streams, and their stonecutting is the best below, square and true. Speaking tubes carry a whisper three galleries in, and gate-hall floors drop and doors lock at a bell's signal. Steam lamps and lock-springs they must buy from the gnomes, which galls them, and they forge no chains of any kind, even for prisoners.",
			"light": "They stand low on the ladder of light by choice: dwarven eyes need little, so an inner hall keeps one pale oil flame per corridor, and bought gnomish steam lamps burn only at the gates, to show strangers who owns the road. Humans take the dimness for poverty. The pits were lit by fire from the floor, and a red glow under a door still makes an old dwarf reach for a pick.",
			"food": "Fish comes first: blind white cave fish and eels from cut-stone cisterns, pounded with salt and mushroom meal into pesmar, hard cakes that keep a season on the road. The fungus caverns are worked by debt-tenants, whose own meals are charged against what they owe. Green food is bought, and so rare that a dwarf will save a single leaf of it for a guest.",
			"measure": [
				"leiu",
				"lei"
			],
			"money": "Money is salt from their own mountain, stamped at Varnita Gate into palm-wide grey discs of one leiu each, and every people below takes lei. A day's digging earns 4 lei; a toll on foot is 1 leiu, and a meal at a toll house the same. A debt-tenant starts 400 lei down and is charged for food and bed at toll-house rates, which is why the debt grows instead of shrinking.",
			"housing": "They cut square into living rock, walls true enough to lay a level on, and carve the faces of dwarves who died getting free over their tunnel mouths. Debt-tenants live outside the inner gate in stalk lean-tos, since no stalk crosses a dwarf's threshold. Rooms of those who went down and never came back stay sealed for decades, and the tenants sleep crowded against their walls.",
			"clothing": "They wear cave-hog leather and felted fungus-cloth in grey, rust and slate, with iron-studded aprons at the digging face, and never anything at wrist or neck (see their way, bare wrists). Braids are tied off with a knot that tells the line's pit, for those who can read it. Seat-holders wear no badge, since they claim no rank, yet everyone knows who they are.",
			"arts": "Their art is meant to outlast them: faces carved over tunnel mouths, name-walls of every dwarf who died in the pits, and bells tuned so each hall's peal is a chord no other hall makes. They call a trap beautiful, the more so if it never springs. Teodrin's bellfounder said a free people should never whisper; Teodrin fell, and they whisper still.",
			"norms": [
				"servitude: no dwarf may own or be owned, but a debt worked off is not servitude",
				"debt: sacred to the letter, owed until paid, and may be sold on",
				"marriage: a spoken contract of terms, renewed or ended every seven years",
				"light and fire: dim by choice; a steady pale flame is home, red or open fire is the pits",
				"age: those who walked out are revered; the young are trusted once they have gone down"
			],
			"opinions": [
				"the Spearing: Our grandmothers dug that spear, so the dark is a debt, and we will collect it.",
				"the surface: A sad thing for the humans, but the dwarves never had the sky, so we never lost it.",
				"refugees: We let them in and feed them, and they repay it by digging; what more could anyone fairly ask?",
				"the old civilizations: The Ilargians used us as diggers, so their vaults are back wages.",
				"strangers: Say your business twice and pay your toll, and you will be treated fairly, no more and no less."
			],
			"superstitions": [
				"A bell that rings with no hand on it means a dwarf has died in the pits, and whoever hears it must say a name aloud, any name of the pit-dead, so the dead one is not forgotten."
			],
			"customs": [
				"Hospitality: a guest who arrives on a Squall evening has the first night's toll waived and is given the best-lit room, which they will find dim.",
				"Coming of age: a young dwarf is counted grown on first walking the hidden road as far as Teodrin and back, whether or not they bring anyone home.",
				"Death: the body is sealed in a cut-stone niche, the name is cut into the hall's name-wall, and thick beer is drunk standing."
			],
			"holidays": [
				"the Quiet Bell: a fast day for the fall of Teodrin. No bell is rung, no one speaks above a whisper, nothing is cooked, and the toll gates stand open and unkept, the one day a year passage is free."
			],
			"sayings": [
				"Said twice is iron.",
				"A debt is a chain you can see the end of.",
				"Who went down is listened to; who stayed up is heard."
			],
			"oaths": [
				"By the Sleeper's stone."
			],
			"address": [
				"an elder: 'grandmother' or 'grandfather' to one who walked out of the pits, whatever the kinship; any other elder is their name with 'old' before it, as 'old Voica'",
				"a friend: 'link', as in a chain, said fondly to kin and close friends"
			],
			"language": "Their tongue takes Romanian as its model: soft hushing sounds, rolled r's, -escu and -ița endings, words that slide together. They speak it near a whisper even among themselves, a habit from the pits and the listening walls. Outsiders take this for secretiveness, and it usually is.",
			"names": "Given names are Romanian-sounding: Grigor, Radu, Ilinca, Voica. A family name comes from whoever brought the line's first free ancestor home, with -escu added, so Ilinca Grigorescu descends from someone Grigor carried out; lines that walked out themselves carry their pit's name, as Toma Sarepit. A dwarf who has rescued many may have half a corridor bearing their name.",
			"words": [
				"leiu: a stamped salt disc, their measure of money (plural lei)",
				"masar: one who holds a seat at a hall's table",
				"vamar: a toll-master, keeper of a gate on the road",
				"pesmar: hard cakes of pounded salt-fish and mushroom meal"
			],
			"speech": "They speak short and exact, low and level, and say terms back before agreeing: 'One leiu for the bed. One leiu for the bed. Said.' They say 'it is owed' where humans say 'that's fair', and go quieter, not louder, when angry. Ask one something private indoors and you get silence; later they fall in beside you on the road outside and answer.",
			"heroes": [
				"Ruxa Who Counted: the overseer's tally-dwarf in the Carcite pits who kept the count wrong by one for eleven years, so that a single finished link of the Shadowspear's chain was never handed over. That is the Unstruck Link. She is the patron of patience, and children are told her story before any other.",
				"Mihnea Bellfounder: who cast Teodrin's great bell and said a free people should never whisper. They honour him and blame him in the same breath, and his name is said with a sigh.",
				"Stancu the Seller (an outcast): a seat-holder who, the tale goes, sold the turnings of the hidden road to the Chain Below for his own freedom from a debt-bargain. Some say he is why Teodrin fell. His name is left off every wall, and calling a dwarf 'a Stancu' starts a fistfight that no one at the table will stop."
			],
			"mysteries": [
				"Where is the Unstruck Link? The tables swear it lies sealed in Varnita Gate's deepest vault, beside the one where gold is left for the Far Buyers. But no seat-holder alive has seen it, freed slaves whisper that it was traded to the moon for the moon-metal that bought the Free Halls' first iron, and the Chain Below has never stopped looking.",
				"Who sold Teodrin? Every Ostravi blames Stancu the Seller, but the oldest who walked out are oddly silent about him, and one name-wall in Teodrin has a name scratched out by a dwarven pick, not a demon's claw."
			],
			"ways": [
				{
					"id": "spokenTerms",
					"name": "said twice",
					"what": "Nothing binds until it has been said twice: once by the one offering, and once back by the one accepting, word for word. After that it holds to the letter, exactly as said, whatever either party meant. It is how the Ostravi keep Logiko's law and how they were never again cheated, as they were cheated in the pits by promises of release.",
					"shows": "At a toll counter the newcomer hears a dwarf and a trader saying the same sentence back and forth like a chant, 'Six lei for the beast and the load. Six lei for the beast and the load', and then the dwarf says 'Said', and the trader pays without another word.",
					"breaks": "One who goes back on a twice-said term owes its whole value to the other party, set by a seat-holder neither chose, and is barred from the toll roads until it is paid. One who never says terms back finds nothing they agreed to is held binding for them, though the dwarf may still hold them to what they said.",
					"teaches": "A player is cheated by an agreement they said back carelessly, or has to word a ransom or a bargain so exactly that the other side cannot slip out of it to the letter.",
					"gives": "Ostravi will deal with a player who says terms properly, at fair prices and without the stranger's mark-up, and a player who knows the letter of a deal can turn a dwarf's own words against them before a table.",
					"refs": [
						"ostravi",
						"logiko"
					]
				},
				{
					"id": "listeningWalls",
					"name": "the listening walls",
					"what": "Every Ostravi hall is threaded with listening holes and speaking tubes, so anything said indoors is taken as said to the whole hall. Private things are said only out on the open road, beyond bell-reach, or not at all. To ask a dwarf about the hidden road, a seat-holder's rescue or a debt indoors is to ask them to tell the hall.",
					"shows": "The newcomer asks a dwarf at Varnita Gate something about the freed-slave lodging and gets only silence and a glance at a small round hole in the wall. Later the same dwarf falls in beside them on the road outside and answers in full.",
					"breaks": "One who speaks a hall's secret indoors has spoken it to every ear in the hall, and the table may treat them as having told the Chain Below. Someone who repeats what they overheard through a wall to an outsider is put out of the hall by its seat-holders, and a dwarf's name is cut off the wall.",
					"teaches": "A player overhears through a listening hole something that endangers a rescue, and must decide whom to tell, and where, without the walls hearing.",
					"gives": "A player who keeps it will be told things on the road no stranger hears at the counter, rumours of the hidden road among them, and the Ostravi may trust them with a message that must not be carried through a hall.",
					"refs": [
						"ostravi",
						"ostraviHalls"
					]
				},
				{
					"id": "bareWrists",
					"name": "bare wrists",
					"what": "Nothing is worn around the wrist, the ankle or the neck, and no one is bound there, ever: no bracelet, no collar, no cord, no rope, not even a prisoner's. That is where the chains went. A debtor is held by their debt and a thief by the bells, never by iron.",
					"shows": "The newcomer sees a dwarf at the gate stare at a human trader's bead bracelet until the trader takes it off, and sees a caught smuggler marched to the table with his arms free and a bell-warden walking calmly behind him.",
					"breaks": "A stranger who wears a band or collar into a hall is refused service until it comes off, and is spat at by old dwarves. One who binds anyone's hands or neck, even an enemy's, is barred from every Free Hall, and the table may take their salt in fine. A dwarf who does it loses their seat.",
					"teaches": "A player brings back a captive or a runaway debtor and must get them to a Free Hall without tying them, or takes off a keepsake worn at the neck to be let through the gate.",
					"gives": "The old who walked out will speak to a player with bare wrists, and freed slaves will trust them. It also gives a sharp question: why debt is allowed where chains are not, which some young dwarves are beginning to ask.",
					"refs": [
						"ostravi",
						"chainBelow"
					]
				}
			],
			"regard": [
				"The Saltmeadow folk: Good diggers, loud talkers and ungrateful. They said their terms of entry twice, so the Debt Strike is plain theft of labour, surely stirred up by the gnomes or the Ember Penitents; the tables cannot see that the strikers simply cannot dig their way out of the debt.",
				"The Myeongol: Clever with a spring and stupid with a promise, selling dwarven iron back as lamps at four times its weight. Their oracle is a few old gnomes behind a curtain, which is half right, and they hoard the Glass Shore's glass, which is wrong.",
				"The Dröfnung: A rabble that breeds faster than it thinks, every one of whom would bury the dwarves alive in their halls and call it healing. Yet a drum-clan's ransom is paid in lei to the letter, for goblins keep terms better than most humans."
			],
			"refs": [
				"ostraviHalls",
				"dwarves",
				"jerdh",
				"logiko",
				"victri",
				"solarus",
				"varnitaGate"
			]
		},
		{
			"id": "myeongol",
			"name": "the Myeongol",
			"selfName": "They call themselves the Myeongol, 'the ones who keep it running', and their towns together the Works. Others say vent-gnomes, or, behind their backs, the Tickers. A gnome who hears 'Ticker' corrects your pronunciation of Myeongol, slowly, twice.",
			"people": "gnomes",
			"home": "The steam-towns of the great vents, joined by piped tunnels that carry steam, water and sound: chief the Hwaro Terraces, about seventy gnomes, then Sobang Deep and Seuryeo Crack. Their grandparents' grandparents built the Stilled City of Ohwan. They disown it as a careless house, and send crews to strip it.",
			"gods": "Jerdh comes first, as the Great Boiler: the world is his machine, and the warmth in the vents proves he still runs. Logiko is the Plan behind it, Pyutra the rust in every joint, and the rest are other people's superstitions; upkeep is prayer. Old oil readers read his will in a dish of vent-oil, and lately some dishes show a thin red thread that no reader will discuss in public.",
			"spearing": "To them the Spearing was a machine failure: Solarus was a great lamp run hard for an age with no inspection, until a fault let Balgur's spear in. Most say tend your own vent and sell lamps to the fools. A loud young faction wants the heart recovered and the sun rebuilt properly this time, with inspection ports.",
			"government": "Each town is run by its council, the Unfaulted. To take any office, from sluice warden to a council seat, you build a machine that does its work and the council spends a day trying to fault it; you keep the office until someone builds a better one, so every holder watches the apprentices. Outsiders may try, and are faulted with real pleasure; none has ever passed.",
			"family": "A household is a workshop, named for its first good machine: a couple or trio, few children and late, apprentices, an old maker or two. At sixty-four a gnome hands down the bench and walks the roads below as a wandering mender. Many come home to sit on councils; some never do, and their workshops stay sealed, waiting for them.",
			"tech": "The vents drive their boilers, and the boilers drive pistons, lifts, pumps, spring-towers that run a gallery's doors all day, and distillers that turn brine to drinking water. They refuse to build anything they cannot take apart and mend. Yet every lamp needs Ostravi brass and Glass Shore glass, and the Works resent both sellers.",
			"light": "Near the top of the ladder: steam light, white and steady behind thick green glass, the best below short of a sun. A dim or flickering lamp shames its workshop and warns that something behind it is failing, so a failing workshop keeps its lamps the brightest in the gallery. They scorn a magic sun as a thing no one built and no one can mend.",
			"food": "Fungus grows on the warm lower terraces, pale bitter greens under steam light above, crayfish and blind eels in the condensate tanks; pale hogs turn the capstans and end in the pot. Everything is steamed over the vent. Water is the scarcest thing they have, distilled from brine at a cost in fuel, and a town whose distiller fails has days, not weeks.",
			"measure": [
				"jaeun",
				"jaeun"
			],
			"money": "A jaeun is a short brass tube of salt, filled to an exact weight at a town's weigh-house and stamped shut; a meal costs 1, a cup of water 1, a journeyman's day 8, a small steam lamp 200. A jaeun is never opened to pay: the stamp is the one promise in the Works nobody checks. Repairs are priced by the part, with a fee on top for whoever let it break.",
			"housing": "They build in terraces stepped around the vent, of riveted brass plate, cut stone and bought iron, with an inspection hatch on everything. Hired hands of other peoples live in stalk lean-tos on the lowest terrace, against the scrap heap. Above them, empty workshops stand sealed, some scorched where a seal cracked years ago, and no gnome will give one away or live in it.",
			"clothing": "Close-fitting oiled leather and fungus felt, nothing loose to catch in a gear, and thick glasses with extra lenses hinged on. A brass ring on the left thumb marks each office won by a passed machine, so a glance tells a stranger whom to ask, and an old councillor may wear five. Loose cloaks are thought sloppy, and their wearers are watched near the machines.",
			"arts": "The most beautiful thing is a machine that runs for years and asks for nothing. Their chimneys are tuned, so the Zephyr and the Squall play each town's own chord at dawn, and a gnome far from home goes homesick at another town's. They engrave valve-covers on the inside, where only an inspector will ever see.",
			"norms": [
				"the dead: given to the boiler fire, never left to rot where Pyutra can use them",
				"age: standing comes from machines that still run, not years; at sixty-four one goes out on the roads",
				"honor and face: face is a thing you built still working, lost when your failure is seen",
				"light and fire: steady steam light is decency; open flame near a seal is a crime",
				"salvage and ruins: stripping dead cities is honest work, even Ohwan, which their own forebears built"
			],
			"opinions": [
				"the Spearing: a badly kept lamp failed, and anyone who weeps over it should go and check their own seals.",
				"machines and tools: the only honest proof of a mind; a people without them is a people without excuses.",
				"strangers: they will touch things; watch their hands and sell them a lamp.",
				"work: upkeep is the highest work, and building new before mending old is vanity.",
				"the deep powers: demons are pressure from below and need a stronger seal, but oozes are the real enemy, because they are patient."
			],
			"superstitions": [
				"A lamp that flickers three times in a row means a seal is weeping somewhere in town, and no gnome sleeps until someone has walked the sluices."
			],
			"customs": [
				"Hospitality: a guest is seated on the warm pipe and offered a cup of distilled water, the dearest thing in the house; finishing it is the polite thing to do.",
				"Death: the body goes into the boiler fire at the town's vent with the workshop standing by, and their best machine is run one last time and then handed on.",
				"The rest day: every seventh day no one builds, and everyone inspects: walking the pipes, testing seals, oiling joints, sweeping the sluice gratings."
			],
			"holidays": [
				"the Day of Faults: once a year any gnome may bring a fault against any office-holder's machine before the council, and offices change hands; it is half trial, half feast, and much drunker than the Myeongol admit."
			],
			"sayings": [
				"Mend it before it breaks, and it never breaks.",
				"One cracked seal is one town.",
				"The sun was not killed; it was neglected."
			],
			"oaths": [
				"Rust take it (the everyday curse, at a stuck bolt or a careless hand)."
			],
			"address": [
				"a stranger: 'hand', said flat and a little cold, as in 'Hand, keep back from that.'",
				"a ruler: 'Unfaulted', with the workshop name, as in 'Unfaulted Ryu', to anyone who holds an office by a passed machine."
			],
			"language": "Their tongue takes Korean as its model: soft syllables, many vowel glides, clipped final consonants, family names first. To others it sounds like someone reading a list under their breath, broken by hard little stops like a ratchet catching. Every machine's manual is written in their compact angular script, yet no living gnome can read the script of Ohwan, their own forebears' city.",
			"names": "A gnome's family name is a single syllable put first, and it is the name of the workshop that trained them, not the one that bore them. So Ryu Sojin trained at the Ryu bench, while her brother may be Gang Minbo; given names run like Haeru, Bora, Jaeil or Taegil. One who has passed a council machine may add it in formal speech, as in Baek Haeru of the Third Sluice.",
			"words": [
				"jaeun: their salt measure, a crimped brass tube of salt of honest weight",
				"bichae: a steam lamp",
				"tolmi: a steamed cake of pressed fungus and crayfish, the everyday meal",
				"Hwagong: the master of a town's great boiler, who speaks first in council"
			],
			"speech": "Precise and a little impatient, in short complete sentences, as if dictating a manual, and everything is machinery: a sad person is 'running rough', a fool has 'no inspection hatch'. 'What did you mend today?' is a greeting, and 'it will hold' is high praise. Contempt is polite: a long, patient explanation of something you did not ask about.",
			"heroes": [
				"Hero: Baek Haeru of the Third Sluice, who rebuilt Hwaro's flooded gates in a single night when the first ooze came up the boiler halls, using scrap and her own spectacles for a lens. Her mended gate still runs, and children are taken to see it.",
				"Hero: old Pyo Wonbae, who went out on the roads at sixty-four, walked every road below for forty years, and came home with the distiller design that lets Hwaro drink. He is thought of as proof that the roads teach.",
				"Outcast: Jin Chulgi, the sluice warden who skipped an inspection to finish a clock and lost Seuryeo Crack's lower terrace and eleven gnomes to the ooze. His name is scratched off every machine he built, and the machines still run, which troubles everyone."
			],
			"mysteries": [
				"The red thread in the dish: for two years, a few oil readings in every town have shown a thin red line through the amber that no reader can explain or will admit to. Some say the Boiler is warning of the red seam in the sky, and others say someone is tampering with the vent-oil itself. A player could chase it through the readers' private records, the oil seeps, and a reader who has stopped sleeping.",
				"Who can read the Ohwan script? No living gnome can, the council says. Yet salvage from Ohwan's deepest halls keeps disappearing before it reaches the weigh-house, and a gnome who calls himself Ohwan's last heir talks as if he has read the order-book's first page."
			],
			"ways": [
				{
					"id": "askFirst",
					"name": "hands off the machines",
					"what": "No one touches a machine that is not theirs, not to steady it, not to admire it, not to help, without asking its maker and being told yes. A hand that does not know a machine can open a valve, foul a seal or let the oozes in, and every gnome has heard of a town lost to a helpful stranger. Even a gnome asks before touching another workshop's work.",
					"shows": "The first lever a newcomer reaches for at a Hwaro door, a gnome appears, says 'Hand, stop,' and works it for them with a long cold look. Brass plates on every machine give the maker's name and the words 'Ask Ryu', or whoever made it.",
					"breaks": "A stranger who touches a machine unasked is put out of town by the sluice wardens, and their name is posted at the weigh-house so no workshop sells to them for a season. If anything was harmed, they owe its full repair, priced by the maker.",
					"teaches": "A player must get a dying gnome's stuck lift working to save her, and must find the absent maker and win his leave before laying a hand on it, while she waits.",
					"gives": "Workshops will let a player who keeps it into their bench rooms, show them machines and take their orders for lamps and lock-work. In time a maker may give leave to touch, and that leave is how a stranger is first trusted at a seal.",
					"refs": [
						"myeongol",
						"oozes"
					]
				},
				{
					"id": "sluiceWater",
					"name": "water for the sluices",
					"what": "Anyone arriving in a Myeongol town pours a cup of water into the ooze-sluices at the gate before entering: fresh if they can, brine if they must. The sluices are what stand between the town and the oozes, they must never run low, and everyone who shelters behind them adds to them. Gnomes do it every time they come home.",
					"shows": "At the head of the approach tunnel a newcomer sees a channel of dark running water with a dipper chained beside it, and every gnome ahead of them pouring a cupful in with a murmur before passing the gate.",
					"breaks": "One who walks in without pouring is stopped and charged a full jaeun of water at the gate, and is spoken of as a person who lets others keep them safe. Gate-wardens see to it, and the story follows the stranger round the terraces.",
					"teaches": "A player arrives at a vent-steading whose sluices are running low after its spring failed, and must find and carry enough water to fill them before the Squall brings the oozes up.",
					"gives": "Gate-wardens wave a player who keeps it in without searching their pack, and a few will warn them of a weeping seal or trouble in town before anyone else hears.",
					"refs": [
						"myeongol",
						"oozes"
					]
				},
				{
					"id": "oilReading",
					"name": "the oil reading",
					"what": "No Myeongol strikes a deal, starts a machine or takes an office without having vent-oil read in a dish first. If the sheen is dull, they wait a day, however much is lost. To them it is the Boiler's own gauge, and ignoring a gauge is how lamps die.",
					"shows": "A newcomer agrees a price with a lamp-seller, and instead of taking the salt the gnome calls a Reader. Both stand in silence while an old woman pours oil into a white dish and squints at it. Then she shakes her head, and the gnome says, 'Tomorrow.'",
					"breaks": "A gnome who deals against a bad reading is not trusted to keep any bargain, and their machines are faulted at the next council for the asking. An outsider who pushes a gnome to skip the reading loses the deal and is not dealt with again. The oil readers keep the memory.",
					"teaches": "A player needs a gnome's help today, the dish says wait, and they must find another way through, or learn to read the oil well enough to show the Reader something she missed.",
					"gives": "A player who keeps it is dealt with at fair prices and without haggling. A player who learns to read the dish can tell when a gnome is likely to say yes, and Readers will talk about things others will not, including the red thread.",
					"refs": [
						"myeongol",
						"jerdh"
					]
				}
			],
			"regard": [
				"the Ostravi: solid builders of pumps and bells with no feel for fine work, sitting on the metal the Works need; the gnomes are sure they hide a tunnel to the Glass Shore. They are wrong about the fine work: the Ostravi simply refuse to sell it.",
				"the Amber Court in Waiting: thawed ghosts who think they still own the world. Their knowing of clear glass could break the Works' hold on light, so the gnomes want it, fear it, and mean to buy it before anyone else does.",
				"the Dröfnung: a people who threw away the one gift that makes a mind useful, pitiable and dangerous; the gnomes wrongly believe they will one day run out of numbers. Every Myeongol child is told the goblins are what gnomes would be without tools."
			],
			"refs": [
				"myeongolWorks",
				"gnomes",
				"jerdh",
				"logiko",
				"pyutra",
				"viviu",
				"boig",
				"hwaroTerraces"
			]
		},
		{
			"id": "drofnung",
			"name": "the Dröfnung",
			"selfName": "They call themselves the Dröfnung, the Unbroken, after rock that was never cut. The Myeongol call them the Refusers, and it stings, because gnomes and goblins were one people once. Most humans just say 'the drums', since the booming through the rock is all of them most humans ever meet.",
			"people": "goblins",
			"home": "Perhaps three hundred of them live in uncut caves of the wild deep, and the strongest clans hold the Drumhollows, a green-lit maze whose drums carry through the rock to three towns. Their forebears were halflings who refused the Owl's sharpened stone. A cave a digger has cut is abandoned as a scar, so every new tunnel shrinks the rock left to them.",
			"gods": "Jerdh is everything: the sleeping body of the world, his bones the rock, his blood the water, every mine a wound in him. The other gods are his nightmares, kept quiet by the drums, but Pyutra is his cleansing rot, and old raiders pray to her before burning a digger's camp. Whether the Owl was Logiko or Lapurra in feathers, the priests still quarrel.",
			"spearing": "The Spearing was the earth's fever breaking: the diggers' poison burned out of Jerdh, and the cold is his healing. The cure is finished by closing every wound, every digger driven off and every forge put out. Lately the priests preach that he is waking early and angry, and that his anger will fall on the slow as well as the guilty.",
			"government": "Each clan is ruled by its priests, and the one who has kept a crystal longest speaks first. A priest is made one way: a commoner drums alone in the worm-trails until a tunnel-worm answers through the rock, and most who try are eaten. Rumour says an outsider was answered once, and the priests have never settled whether that made him a priest.",
			"family": "Goblins breed fast, three or four litters a year, and the aunts raise the litters together in warm pens, so a pup knows its litter-mates better than its parents. Commoners are old at twenty-five, while priests live for generations. Children taken in raids are raised in the pens beside goblin pups, and after a few years many will not go home when ransomed.",
			"tech": "They refuse tools: anything cut, sharpened, carved, forged or spun. Every tool they capture they break and hang as a trophy. A stone found sharp is 'the Sleeper's tooth' and may be used as it lies, and a good share of found edges were found with help; a commoner caught chipping one is cast into the cut tunnels.",
			"light": "They stand on the lowest rungs of the ladder by choice: green fungus glow, and fire carried from seeps that burn on their own. A crystal sun over a town is a fever brought back on purpose, and they raid lit towns harder than dark ones. Yet every priest wears a glowing crystal at the throat, and they will not call that light: it is 'the scab's shine'.",
			"food": "They eat what the earth gives and the raids bring: fish and eels tickled out of cold pools by hand, wild fungus never planted in rows, and a tunnel-worm brought down by a whole clan is a feast for days. The priests teach that diggers' bread is poison; commoners eat every crust they can steal. Fresh water belongs to whichever clan holds the pool, and that is half their wars.",
			"measure": [
				"sölt",
				"sölts"
			],
			"money": "Wealth is counted in sölts, salt-stones found in brine seeps and used as they lie, licked by each holder to taste them true. A day's hard labour fetches one, and a caged digger is ransomed for forty to sixty. A niche far from the priests' crystal shrines costs two sölts a night; near them it is free, and the poor who sleep there die young.",
			"housing": "Nothing is built: they sleep in caves exactly as the earth made them, and prize a cave whose ceiling rings when struck. Fallen stones may be piled against the Squall, never shaped. The walls are hung with snapped picks and rusted saws, each one a boast, so a clan's pride depends on the diggers it hates staying near enough to raid.",
			"clothing": "They go barefoot always, to feel the Sleeper's pulse, and a goblin in boots has gone over. Commoners wear tooth-softened hide and stripes of stream clay that show clan and litter. Priests wrap in pale worm-skin, and their own skin goes grey and papery with the years: the more papery, the more feared, and a few commoners have begun to wonder what it feeds on.",
			"arts": "Drumming above everything: each clan beats a great drum of flowstone or ringing rock with bare palms and leg-bones, and every goblin carries a small one. They paint with wet clay where the drips will wash it clean, since lasting art scratches the Sleeper. This year the Drumhollows changed their beat, and some swear the new beat came up through the rock from far below first.",
			"norms": [
				"servitude: captives are caged and made to carry, fetch and drum, never to dig; their children are raised as goblins",
				"light and fire: fire found burning in a seep is allowed, struck fire is sin, and bright light pains the Sleeper",
				"age: priests are revered for their long years; a commoner who grows old is whispered to be stealing life",
				"debt: a licked stone binds the licker, and a debt dies with the debtor, which in a short life is soon",
				"the dead: given back whole to a natural crack, never buried in dug ground and never burned"
			],
			"opinions": [
				"the surface: It is the Sleeper's skin cooling, and anyone climbing up to cut the dead out of the ice is picking at a scab.",
				"refugees: They came down soft and harmless and then they started digging rooms, so now they are diggers like the rest.",
				"machines and tools: Every tool is the Owl's beak, and a goblin who sharpens a stone has started becoming a gnome.",
				"the rich: A dwarf with a vault of stamped salt is a thief who carved up the Sleeper's sweat and called it money.",
				"the deep powers: The Chain Below are the burning dream walking about; fight them when they come, and never take their bargains, because their fire is the worst wound of all."
			],
			"superstitions": [
				"If your drumming echoes back to you twice, a worm is listening and deciding whether you are a priest or a meal, so a goblin who hears it either falls silent at once or drums on, gambling on the crystal."
			],
			"customs": [
				"Hospitality: a guest is seated on bare stone and fed from the host's own hand.",
				"Coming of age: a young goblin goes on a first raid and comes home with a digger's tool to break before the clan, and the broken piece is hung with their name drummed over it.",
				"Death: the body is carried whole to a natural crack and slid in feet first, so the Sleeper takes it back, and the clan drums a slow beat until the Squall comes."
			],
			"holidays": [
				"the Long Drum: the night the Squall runs longest each season, when the whole clan drums until the Zephyr to keep Balgur's nightmare from waking the Sleeper badly; on the night after, no one raids."
			],
			"sayings": [
				"A found edge is a gift; a made edge is a wound.",
				"Short life, loud drum.",
				"The worm answers who it likes, and eats who it doesn't."
			],
			"oaths": [
				"Digger's spawn! (the commonest insult, flung at goblins as often as at strangers)"
			],
			"address": [
				"a stranger: 'Hands?', asked bluntly before anything else, and then 'bare-hands' if they show them empty",
				"an elder: 'long-lasted', said to an old commoner with a touch of suspicion, since old age in a commoner looks like theft"
			],
			"language": "Their tongue takes Icelandic as its model: throaty, heavy with ð and þ and rolled r's, running in clipped bursts like drumbeats. To others it sounds like stones grinding in a stream, with sudden silences. Much of the meaning rides on beats tapped on chest or stone as they speak, so a goblin talking with still hands is saying less than it seems.",
			"names": "A commoner has one given name, such as Urki, Hylla or Grýla, and takes their mother's name with -lingur, 'of the litter of': Urki Hyllulingur is Urki of Hylla's litter. A priest drops the litter-name for the place where the worm answered, as Snöf Djúpgjá, Snöf of the Deep Crack. No pup is named Tíni any more: it is the word for a traitor.",
			"words": [
				"sölt: their measure of salt, a found salt-stone, uncarved and licked true",
				"Ómvaki: a priest, literally 'echo-waker'",
				"hrýfa: a priest's crystal",
				"gröfnir: a great tunnel-worm"
			],
			"speech": "In the common tongue they speak in short hard bursts, often in threes ('No pick. No saw. No lie.'), tapping the beat on their chest. The earth is 'him', any mine or building a 'wound', and they say 'found' where others say 'made'. Commoners are quick, crude and blunt ('You will be dead before me. Talk fast.'); priests whisper slowly, and no one interrupts them.",
			"heroes": [
				"Grömm Three-Worms, a commoner whose drumming was answered by three tunnel-worms at once. She refused the crystal, saying the Sleeper wanted her loud and short-lived, and led the raid that broke every pick in a dwarven salt-cut in a single night. Commoners drum her beat when they want to defy a priest and keep their skins.",
				"Old Hrúgur, the eldest priest of the Drumhollows, said to have heard the halflings split. Commoners honour him and fear him in equal measure, and no one living has seen him walk.",
				"Outcast: Tíni the Sharp, a commoner who chipped a stone to dig her litter out of a cave-in and saved all six. She was cast into the cut tunnels for it. She is said to live now among the hired hands on Hwaro's lowest terrace, where the gnomes will not let her touch their machines, and to make broken things work one more time with her bare goblin hands. Her name is the word for a traitor, and her litter is still alive."
			],
			"mysteries": [
				"What do the crystals really do? The priests say the hrýfa lengthens a holy life. Commoners who sleep near the shrines sicken and die by thirty, and the priests grow older and more papery every year. A few commoners have begun to wonder aloud whether the crystal gives the priest life, or takes it from everyone sleeping nearby and hands it over.",
				"Where did the new beat come from? The drums of the Drumhollows changed their beat this year, and the priests say they changed it because Jerdh is waking angry. But some commoners swear the new beat came first through the rock from far below, from no clan at all, and that the priests only learned it afterward and claimed it."
			],
			"ways": [
				{
					"id": "noShapedThing",
					"name": "no shaped thing",
					"what": "Nothing that has been cut, sharpened, carved, forged or spun may enter a Dröfnung cave, and any such thing found there is broken on the spot. A tool is the Owl's beak and a wound carried in the hand, and bringing one under the Sleeper's roof is like carrying a knife into a sickroom. Found things, such as a naturally sharp stone, a bone or a salt-stone, are allowed, and the priests decide which is which.",
					"shows": "At the mouth of every warren hangs a wall of snapped picks, saws and buckles. A newcomer is met by goblins who stare first and only at their hands, then strip them of every knife and button and smash each one on the rock with great satisfaction.",
					"breaks": "A stranger who smuggles a tool inside is caged as a digger and held for ransom. A goblin caught shaping anything is cast into the cut tunnels as Owl-touched, never to return. The priests judge it and the commoners carry it out, gladly.",
					"teaches": "A player must enter the Drumhollows to ransom a captive and get in, bargain and come out carrying nothing made, which means learning to bind, carry and pay with found things alone.",
					"gives": "The Dröfnung will let a player who keeps it into their caves to talk, trade and ransom captives, and goblin raiders will hesitate before attacking someone they have seen walk bare-handed. Porters of the Open Hands treat such a player as one of their own on the Drumhollows run.",
					"refs": [
						"drofnung",
						"jerdh"
					]
				},
				{
					"id": "answeringTheDrum",
					"name": "answering the drum",
					"what": "When a clan's great drum sounds the calling beat, everyone in hearing stops what they are doing and drums the beat back, on their chest, a stone or the floor. Silence is how a digger behaves, so a goblin or guest who does not answer is either deaf, dead or an enemy. The beats change with the message, and anyone who stays long learns the common ones: all-well, raid, worm, mourning.",
					"shows": "A newcomer's first evening in a warren is broken by a deep booming through the rock. At once every goblin around them stops mid-word and pounds their chest in rhythm, staring hard at the stranger until they join in.",
					"breaks": "A guest who stays silent through a calling beat is taken for a spy and seized. A goblin who does not answer is beaten by their own litter-mates, who will be blamed alongside them. Repeat offenders are given to the priests.",
					"teaches": "A player must learn the warning beats well enough to understand a drumbeat message carried through the rock, perhaps a worm rising or a raid setting out, and answer it correctly in time.",
					"gives": "A player who knows the beats can understand Dröfnung drums heard from miles away, which gives warning of raids before they come. Clans trust them enough to let them stay the night, and it is the first step toward trying the worm-call themselves.",
					"refs": [
						"drofnung",
						"drumClans"
					]
				},
				{
					"id": "lickedBargain",
					"name": "the licked bargain",
					"what": "Any bargain, debt or promise is sealed by both parties licking the same salt-stone. The lick proves the salt true and binds the one who licks it, and it is the only oath a Dröfnung trusts. Stamped coins cannot be licked into a bargain until they have been 'healed' in brine, so a deal paid in dwarven salt takes days, or half the price.",
					"shows": "A newcomer who tries to buy a fish is handed a grubby salt-stone, still wet, and watched expectantly. Behind them, two goblins argue loudly over whether a stone was licked before or after a price was named.",
					"breaks": "One who refuses the lick is no longer bargained with by anyone in that clan. One who breaks a licked bargain owes their life to the other party, and the priests will hand them over. Goblins hold others to it exactly and hold themselves to it out of fear.",
					"teaches": "A player must bargain for a captive's ransom using raw salt-stones rather than coin, and keep a licked promise to a goblin even when it would be easier to break it.",
					"gives": "A player who has kept a licked bargain can trade with any Dröfnung clan at fair weight. Raw salt goes further among them than stamped coin does, and a goblin who has licked a bargain with a player will keep it to the death, which is rare and useful trust below.",
					"refs": [
						"drofnung"
					]
				}
			],
			"regard": [
				"the Myeongol: Kin who took the Owl's stone and went soft at the vents, drinking the Sleeper's warmth through brass straws, hated more bitterly than any digger because they were once the same people. The goblins are sure the gnomes secretly envy them, which no gnome does.",
				"the Ostravi: The worst diggers there are, carving his bones into halls and his sweat into stamped coins. The goblins believe the dwarves chose slavery under the demons for love of digging, not knowing they were dragged there in chains.",
				"the Amber Court in Waiting: Dead diggers cut out of the Sleeper's healing skin and made to walk again, a wound reopened on purpose. The goblins think the thawed are Balgur's nightmare wearing the faces of the dead, and every thaw-camp is a target."
			],
			"refs": [
				"drumClans",
				"goblins",
				"jerdh",
				"pyutra",
				"balgur",
				"lapurra",
				"logiko",
				"drumhollows"
			]
		},
		{
			"id": "corrani",
			"name": "the Corrani",
			"selfName": "They call themselves the Corranwyr, the folk of Corran, a Vale now under ice; everyone else says Corrani. The adapters on the Stair call them 'the keepers', with a curl of the lip. A keeper is exactly what they mean to be, so the insult never lands, which annoys the adapters more than any answer would.",
			"people": "humans",
			"home": "Greywater Hollow, the last mild valley of Corran Vale, where some thirty live under the open sky by hot springs and glass, with twenty more on the Stair Camps' upper ledges. Their forebears were lake-fishers and shepherds; they came down eighteen years ago, or refused to. The springs are cooling, and the three Gwelan who walked to the source came back saying nothing.",
			"gods": "Solarus is not dead but sleeping, wounded, his fire drawn in around the hurt. They pray to Hope to keep faith alive, and to Mercy so that he wakes loving his children, not angry at how far they fell; Greed is blamed for every adapter. Jerdh, who hides men from the sun, gets no prayers, though every Corrani on the Stair sleeps in his caves.",
			"spearing": "The Striker's spear struck the sun, and he drew his fire in so the world would not burn. The red seam on the disc is his eyelid stirring: keep his ways, stay near the sky where he left his children, take nothing from the Chain Below. A few of the young whisper the Penitents' reading, that the seam is the Striker's fire in an empty shell; saying it in Greywater ends the talk.",
			"government": "A council of Gwelan rules, elders who can tell a sunrise true enough to satisfy the rest; no one born below may ever sit. Seven of twelve seats are filled, the youngest Gwelan is thirty-seven, and every death is a crisis no one plans for. Some Gwelan wonder privately whether a thawed Ambershore elder, who saw the sun far longer, could be given a seat; others would sooner the council died out.",
			"family": "Three generations under one roof, the eldest ruling the hearth, and in a famine the old are fed first. That is why the young go hungry, and why they slip down the Stair. A runaway's place stays set at table for a year, empty and never spoken of, then it is cleared; a child born below is dark-born, said tenderly at home and cruelly in a quarrel.",
			"tech": "Muscle, oil and hot springs: rope hoists on the Stair, hand-pumps, and steam-houses of salvaged timber and glass over the springs, their great work. They refuse fungus farming and distrust gnomish machines, though the council house has two steam lamps and nobody calls that hypocrisy aloud. Glass is what they lack most, one cracked pane can kill a crop, and the gnomes have it to sell.",
			"light": "Oil lamps, the lowest rung of the ladder, and one beeswax candle per house on feast days; never fungus glow, which is deep-light. Every flame stands in for the sleeping sun: it points upward, and letting one go out carelessly is a slight to him. Every drop of that oil is bought dear from below and carried up, so the sun's stand-in is paid for in the deep's salt.",
			"food": "Fish first, as in the Vale's lakes; kale, leeks, oats and beans from the steam-houses; hens whose eggs go to weddings and sickbeds; mutton cut from sheep that froze thirty-one years ago, now two days' walk out on the ice. No fungus bread under any roof. The hungry eat mushrooms outside, standing up, and nobody speaks of it.",
			"measure": [
				"pinch",
				"pinches"
			],
			"money": "Salt by the pinch, counted into a palm with thumb and forefinger, and everyone argues about whose fingers are thick. Ostravi lei go at about twenty pinches to the disc; a bowl of broth is twenty pinches, a day hauling on the Stair eighty. A twist of surface seed fetches four hundred, and the Hollow no longer sells it to anyone who eats fungus, which on the Stair is nearly everyone.",
			"housing": "Old Vale farmhouses of dry stone and turf; nine of twenty-odd stand empty, and two have had their roof timbers pulled for steam-house frames. On the Stair they live in lean-tos propped with posts cut from the frozen dead's houses, each with a keepsake shelf. The council's lodging below, a sealed cave-room on the highest ledge, has the only real door on the whole Stair.",
			"clothing": "Wool if it can be had, and hide is for adapters. Every Corrani stitches a line of yellow thread at the collar, the sun's mark, unpicked and resewn onto each new garment, and the elders still wear broad sun hats against a sun dark thirty-one years. Runaways eating fungus below keep the thread too, and Greywater cannot decide whether that is faith or theft.",
			"arts": "Singing above all: a waking hymn sung upward at the Zephyr, a dreaming song at the Squall, so low it is nearly humming. A Corrani choir in a cave stops even the Ostravi, and every lap-harp is a family treasure. The finest art is the telling, one elder's sunrise, learned word for word by children who have never seen one and soon will have no one to check it.",
			"norms": [
				"servitude: no Corrani works off a debt; tenancy is slavery with a ledger, and a family that takes it is shamed",
				"the surface: the true home, still lived on; every step down is a fall",
				"light and fire: a flame points upward, is never let go out carelessly, and is never lit from fungus glow",
				"age: the old rule and are fed first; anyone born below can never sit in council",
				"honor and face: never admit hunger, for that would admit the deep has won"
			],
			"opinions": [
				"the Spearing: A blow he took for us, from which he will wake; the red seam proves it, and saying otherwise is the Striker's work.",
				"the deep powers: The Chain Below are the Striker's dogs, the Penitents are traitors, and the Ostravi wardens are slavers who pray.",
				"refugees: Give them the first cup and pray for them, but a family that keeps walking down was never worth keeping.",
				"machines and tools: A good timber tool is a friend; gnomish brass is clever and soulless, though the council's two lamps are a necessity.",
				"the rich: Wealth below is salt dug by slaves; real wealth is seed, eggs and glass."
			],
			"superstitions": [
				"Never sleep face down, or the deep learns your face and comes looking for it: a Corrani will shake awake a guest who has rolled over, and wishes it on an enemy as a curse."
			],
			"customs": [
				"Hospitality: the first cup at the door, the seat facing up the Stair or toward the eastern ridge for the guest, and the best food the house will admit to having.",
				"The rest day: on the first day of the week by the old surface count, no hauling is done, every lamp but one goes out at dusk, and an elder tells a sunrise.",
				"Death: the household sings the dreaming song over the body for a night and a day before it is carried upward to be buried."
			],
			"holidays": [
				"the Dark Day: the anniversary of the Spearing, a fast with no lamps and no food from Squall to Squall, ending at the Zephyr with the waking hymn and the names of everyone lost on the way."
			],
			"sayings": [
				"He sleeps; he does not die.",
				"Going down is quick. It's the way back up that's long.",
				"Who eats from the dark, sleeps in it."
			],
			"oaths": [
				"As he sleeps and as he'll wake."
			],
			"address": [
				"a ruler: Gwelan, before the name (Gwelan Nesta), for an elder of the council; the lesser offices are called by their work, Warden or Steward",
				"a child: little sparrow, after a surface bird none of the children have seen"
			],
			"language": "Their tongue is modeled on Welsh: breathed double l's, soft dd's, w and y as vowels, long names that run like water, in a rising, falling lilt. To others it sounds like singing interrupted by throat-clearing; dwarves think it beautiful, gnomes imprecise. Most of the young on the Stair speak the common tongue better than their own, and their grandparents mourn it.",
			"names": "Given names are Welsh-sounding (Bryn, Eluned, Tegan, Owain, Seren). The family name is the farm, lake or fold the family left in Corran Vale, such as Morfa, Cefnwy or Llanerran. A dark-born child still takes it, so 'Nesta Cefnwy' names a person and a hillside under the ice.",
			"words": [
				"pinch: their measure of salt",
				"Gwelan: an elder of the council, one who saw the sun",
				"dark-born: a child born below, who can never sit among the Gwelan",
				"pallen: an adapter, one who has given up the sun; spoken as a slur"
			],
			"speech": "The common tongue with a lilt and a tag: 'isn't it', 'mind you', 'there's lovely'. The sun is always future: 'when he wakes', never 'when he shone'. They are stiff with strangers until fed or flattered, and never shout a grudge. Nobody says 'I'm hungry'; they say 'I've eaten', and the voice is too light.",
			"heroes": [
				"Old Bryn Morfa, honoured: climbed the Greywater ridge every Zephyr for nineteen years to watch the east, and was found dead up there, frozen, face to the sky, with his last words scratched in the snow: 'It opened.' His grave on the ridge is the most visited.",
				"Eluned of the Springs, honoured: led the last Vale families through the freeze to Greywater by following steam on the wind, carrying her own mother on her back for the final mile.",
				"Tegan Llanerran, shunned: a Gwelan's daughter who taught mushroom-growing on the Stair and led twenty-six young Corrani down to the Ebbing Mere, where she lives yet; her name is not said in Greywater, and her mother still sits on the council."
			],
			"mysteries": [
				"What did Old Bryn Morfa see open? Some say the sun's eyelid, some the red seam's first showing, some a door in the ice of the ridge. His granddaughter has his last winter's notes and will not show them to anyone who cannot tell her a sunrise.",
				"The Greywater springs are cooling, and three of the Gwelan walked up to their source last autumn and came back saying nothing. They have barred anyone else from going, and one of them has not sung since."
			],
			"ways": [
				{
					"id": "sleepingTongue",
					"name": "the sun sleeps",
					"what": "No one under a Corrani roof speaks of the sun as dead, fallen or gone. He sleeps, and one says 'while he sleeps' and 'when he wakes,' never 'the dead sun' or 'when he shone.' To speak him dead is to help kill him, they believe, because a sleeper hears what is said around his bed.",
					"shows": "A newcomer hears a Saltmeadow trader at the Greywater gate say 'since the sun died,' and the whole doorway goes cold. An old woman says flatly, 'He sleeps, traveller,' and the bargain ends there. On the Stair, a mother corrects a toddler mid-sentence.",
					"breaks": "A stranger who speaks the sun dead gets the first cup and nothing more: no bed, no seed, no talk. A Corrani who does it is ashed on the brow by a shrine-keeper and sits outside the telling until the next feast. The Gwelan see to both.",
					"teaches": "A player must carry a Saltmeadow headman's offer of oil to the Gwelan and speak it for him, turning his 'the sun is dead' into words the elders will hear without walking out.",
					"gives": "The Gwelan will listen to a player who keeps it, Corrani speak freely about the red seam and the Vale, and the player may buy eggs and seed in Greywater.",
					"refs": [
						"corrani",
						"solarus"
					]
				},
				{
					"id": "cleanTable",
					"name": "the clean table",
					"what": "No fungus crosses a Corrani threshold as food, and a guest who has eaten fungus since the last Zephyr eats on the doorstep, not at the table. Food grown in the dark carries the dark in it, and a table is where the household asks the sun's blessing.",
					"shows": "A host asks a guest, pleasantly and at once, 'What did you break your fast on?' Then the newcomer may see a bowl set on a doorstep for an Ostravi trader, who eats it there with dignity. Among the hungry, someone eating a mushroom behind a lean-to turns away, ashamed.",
					"breaks": "A household that is found keeping fungus has its keepsake shelf covered with a cloth for a week and loses its share of eggs and seed. A stranger who lies about their meal and is found out is barred from every Corrani home. The steward of the oil and the household's eldest see to it.",
					"teaches": "A player must keep a starving Greywater family alive through a bad month without fungus, by finding fish, frozen mutton from the far ice or eggs, or by finding the one elder who might be persuaded otherwise.",
					"gives": "A seat at a Corrani table, where the best gossip is told; the trust of the household; and the right to buy surface seed, which the Hollow sells only to clean mouths.",
					"refs": [
						"corrani",
						"solarus"
					]
				},
				{
					"id": "upwardGrave",
					"name": "the upward grave",
					"what": "The Corrani dead are buried face up, as near the sky as the living can carry them, with a shard of glass laid over the eyes so the sun sees them first when he wakes. To bury a Corrani in the deep, sell their body, or carry them down to be thawed is to hide them from him forever.",
					"shows": "On the Stair, a newcomer sees a family hauling a shrouded body up past the guarded ledge, singing low, with a scrap of glass carried before it like a lamp. On the Greywater ridge, the graves lie under starlight, each marked with a glint of glass.",
					"breaks": "A family that buries its dead below, or sells a body to the Chalk Queen for water, is put out of Corrani company and its farm name is struck from the telling. A thaw crew caught cutting a Corrani grave is stoned off the ledges. The Gwelan judge it and every Corrani enforces it.",
					"teaches": "A player must carry a Corrani body up the Stair through a rising Squall, past thieves and the Weeping Lanterns, and lay it face up on the ridge before the wind breaks.",
					"gives": "The dead person's family is bound to the player and will feed and shelter them. The Gwelan count the player as nearly kin. Corrani grave-markers on the ice will be read to the player, and they mark where the frozen Vale dead lie.",
					"refs": [
						"corrani",
						"solarus"
					]
				}
			],
			"regard": [
				"The Ostravi: Fair-spoken slavers who keep a ledger instead of a whip; their bells are lovely, their debts are chains, and no Corrani should owe them a pinch. They never hear that the dwarves forbid owning anyone.",
				"The Saltmeadow folk: Loud turncoats who speak the sun dead and dig salt for dwarves; they took the Corrani young in, and the Corrani will not forgive them for that, or for being right about fish.",
				"The Amber Court in Waiting: Sun-folk out of the ice, half-mad and to be pitied, who call the sun Father Above as if he were far away; yet they saw him for years, and some Gwelan look at them with a hunger they don't admit."
			],
			"refs": [
				"downcome",
				"humans",
				"solarus",
				"hope",
				"mercy",
				"greed",
				"viviu",
				"greywaterHollow"
			]
		},
		{
			"id": "saltmeadow",
			"name": "the Saltmeadow folk",
			"selfName": "They call themselves the Szikéri, 'the riders of the salt flat', and still say 'we riders', though no Szikéri under fifty has sat a horse. Others call them the Saltmeadow folk or Meadowers, and Corrani keepers call them 'the Fistfuls', not kindly. A stranger who has carried a load beside them gets called 'rider' too, and it is meant.",
			"people": "humans",
			"home": "About three hundred live below: fishers in the stilt-villages of the Ebbing Mere, porters at the toll houses of the Long Salt Road, and most of the human debt-tenants at Varnita Gate. Their forebears came down from the Saltmeadow, a surface country of salt marsh and horse herds. The first wave was tithed or enslaved within a season, and their grandchildren still ask what was promised for it.",
			"gods": "Solarus comes first, as a dead hero who died well: they speak of him only in the past tense and ask him for nothing. They pray to Prosperity and Cunning for full nets and the clever way out, and at dawn when the Zephyr blows the oldest woman leads the prayer to Viviu at the water. Many quietly add Lapurra, the thief-goddess, to that prayer, and nobody admits it.",
			"spearing": "Balgur threw the spear, and Solarus quenched his own fire rather than let the world burn: a warrior's death, chosen, and nobody is coming back. So live, fish and bargain, and pay the Chain Below nothing but trouble. A loud handful of the young say the dead are owed vengeance and talk of following the Ostravi rescuers down to the Tally Pits; their elders say that's how you join the dead early.",
			"government": "Each village, lodge or camp has a headman, man or woman: whoever the most households lend a boat to (see the lent boat). The office ends when enough households row their boats home, often in the middle of a sentence, and one elder's shouted grudge can do it inside a week. A stranger can become headman; it has happened twice, and both times it ended in a grudge.",
			"family": "A household is whoever shares a boat or a pan: a couple, many children ('the dead need us to be more'), a grandparent, often a cousin. The old are heeded because they remember the horses and the open sky, and are expected to work until they drop. An orphan is never left: a household that can feed one takes it and sets it mending nets at once, which is kindness, though it doesn't look it.",
			"tech": "Muscle, oil and water: wheels in the river drive their brine-pumps, the one machine they are proud of, and pitch fires boil brine in iron pans, since no sun dries it. Their boats are stalk frames skinned in eel-hide and pitched black. Anything finer they buy from gnomes or dwarves, mend badly and run until it dies, so a stranger who can truly mend a pump is welcome at any pan.",
			"light": "Low on the ladder, and they don't much mind: oil lamps, pitch fires at the pans, glowing fungus along the stilt-walks. A household puts its lamp out to save oil and sits talking in the dark, which shocks other humans, and a village's one gnomish steam lamp, lit only for bargaining and births, hangs wherever the boats are tied. A sun crystal, to them, is something to sell.",
			"food": "Fish first, salted, smoked or both, with smoked eel at every feast, flat hard fungus bread, and eggs from chickens in baskets slung under the stilts. Barley is a memory: in the first years they traded nearly all their seed barley for salt pans and boats, and the Corrani have never forgiven them. A barley cake, bought at a terrible price, is a wedding food now.",
			"measure": [
				"fistful",
				"fistfuls"
			],
			"money": "Salt is counted in fistfuls, one closed fist of coarse pan-salt, heaped, and whose fist is argued at every trade (see the paying hand). A day's carrying earns three, a meal or a lodge-floor bed costs one, and Ostravi lei go at about a fistful to the disc. Their debts to the Free Halls are counted in lei, and any Szikéri can tell you how much faster the debt grows than a back can carry.",
			"housing": "On the Ebbing Mere they live in tarred stilt-houses of lashed stalk over the brine shallows, joined by plank walks, with chicken-baskets beneath and moss beds on the roofs. In the debt-camps of Varnita Gate they sleep in lean-tos against the outer hall's stone, or rent empty cut rooms from the dwarves they already owe. Over every door hangs a horse-brass or a bit of harness.",
			"clothing": "Eel-leather and oiled fungus-cloth, crusted white at the hems from the pans, and hair grown long and braided like a mane; cutting off someone's braid is the gravest insult. A porter's forehead strap leaves a pale groove across the brow, and that groove is how one rider knows another. On feast days the old riding coats come out, patched until little of the first coat is left.",
			"arts": "Their art is songs: carrying songs with a walking beat, and riding songs in gallop time, sung by people who never rode. They tell long, loud stories of the herds and the day the last horse died, and three villages on the Mere each swear it was eaten at theirs. They hold a full net, a fat child and a good bargain beautiful; craft for its own sake is a gnome's vice.",
			"norms": [
				"servitude: selling your own labour, even into debt, is survival and no shame; selling another person is not",
				"debt: a debt to kin is holy; a debt to the dwarves is a yoke to slip however one can",
				"light and fire: light is for work; burning oil for show is foolish, and the dark is free",
				"justice: a grudge is shouted openly and settled by payment, a beating or exile",
				"honor and face: lose face loudly, win it back loudly; a quiet one is plotting"
			],
			"opinions": [
				"the Spearing: It was a battle, and he lost, and the world is ours now to keep or throw away.",
				"the deep powers: Pay the Chain Below only when there's no other way, lie to it whenever there is, and never let it see you afraid.",
				"strangers: Loud talk and a fair fist make a friend; a stranger who won't haggle is hiding something.",
				"work: Carrying is the one honest thing left in the world, and a rider with a load on their back owes nobody.",
				"drink: Fungus beer and eel-brandy at every bargain, and a deal made sober isn't trusted."
			],
			"superstitions": [
				"Never count a catch aloud before the boat is tied up, or Viviu takes the difference; so boats come in silent, and the counting starts, loud, once the rope is on the post."
			],
			"customs": [
				"Birth: The newborn is carried to the nearest water at the next Zephyr and its feet are dipped while the oldest woman asks Viviu to let it float. Every household nearby brings a fistful of salt.",
				"Death: The dead are buried within a day, near water if there is any, with a fistful of salt in the mouth. The mourners shout the dead person's best bargain and worst grudge over the grave, and then go back to work.",
				"Rest day: One day in seven the pans are banked and the boats stay tied. People mend, visit, bargain over marriages and air grudges at the water. Eggs are eaten."
			],
			"holidays": [
				"the Last Ride: The day, about fifteen years ago, when the last Saltmeadow horse died below and the whole village ate it together rather than let it go to waste. It is kept with smoked meat, riding songs sung in gallop time, and the old telling everyone exactly how the meadow smelled. It is half wake and half feast, and it ends drunk."
			],
			"sayings": [
				"He died so we'd live. Don't make it a bad bargain.",
				"Speak the grudge or swallow it; there's no third way that doesn't end in a grave.",
				"Light the lamp when there's work; the dark's free."
			],
			"oaths": [
				"By the last horse!"
			],
			"address": [
				"a stranger: 'rider', whatever their people; 'friend' only when about to bargain",
				"a child: 'colt', whatever the child's sex; a household's children are its colts"
			],
			"language": "Their tongue takes Hungarian as its model: stress on the first syllable, long vowels, 'sz', 'zs', 'cs' and 'gy' sounds, and endings piled on. To others it sounds fast and faintly argumentative, as if every sentence were the start of a price. They speak the common tongue at the pans and lodges and keep their own for songs, curses and haggling among themselves.",
			"names": "Among themselves the family name comes first, then the given name: Dobos Ilka, Kanizsai Bence. Family names are those of the old horse herds of the Saltmeadow, so a name says which herd one's grandparents rode with. Families whose herd is forgotten take the name of their first boat below, and the old families never let them forget it. To strangers they turn it round: Ilka Dobos.",
			"words": [
				"fistful: their measure of salt, one heaped closed fist",
				"csolnár: a village headman, 'the one the boats are lent to'",
				"zsómer: a salt pan and the iron boiling-tray over it",
				"hátló: a porter, 'back-horse'; said with pride by porters and as an insult by anyone else"
			],
			"speech": "Loud, quick and full of prices ('two fistfuls of trouble'), with horse talk everywhere: 'saddle up' to get to work, 'rein in' to calm down. They interrupt to show interest, repeat an offer back louder to agree, and speak of the sun only in the past tense, 'when he shone'. A Szikéri who goes quiet is angry; one shouting 'Saddle up, colt, the eels won't salt themselves' is content.",
			"heroes": [
				"Dobos Etelka: the headman who led the second wave down the Stair with forty souls and seven horses. She bargained the first salt pans of the Ebbing Mere out of an Ostravi pan-keeper with nothing but barley seed and nerve. Every Szikéri child knows her deal by heart, and every Corrani curses it.",
				"Kanizsai Bodor: a porter who carried a dying Ostravi toll-master three days down the Long Salt Road through two Squall nights, and refused payment. He is why the Open Hands' lodges admit Saltmeadow folk first. Some now say he should have asked for a debt to be torn up.",
				"Outcast, Szabó Gyula: the headman of the first-wave column who walked his people into a bargain with the Envoy Who Bargains and came back alone, unharmed, with a red notch in his palm. His name is shouted as a curse at every grudge-telling, and the Szikéri swear he still lives somewhere in the Stair Camps."
			],
			"mysteries": [
				"The Lost Column: About forty Saltmeadow folk of the first wave went with Szabó Gyula to meet the Envoy, and none but Gyula came back. Freed slaves at Varnita Gate say Saltmeadow names are scratched on a Tally Pits wall but marked as paid, not owed. What did Gyula promise, what became of the forty, and is the bargain still running against their grandchildren?",
				"Hoofprints in the Chalk: Ransom-carriers swear they have seen a horse's hoofprints in the Chalk Beds, and the Chalk Queen once offered a Szikéri headman water in exchange for 'the beast-dead you ate'. Did she take the last horses' bones, or did one Saltmeadow horse live after all, somewhere in her hive?"
			],
			"ways": [
				{
					"id": "payingHand",
					"name": "the paying hand",
					"what": "Salt changes hands by the fist of whoever is paying, never by scoop, dish or scale. Using a measure says you think the other side cheats. A big fist is a gift of the cat, so households with a big-handed member send them to pay, and households with small hands send them to be paid. Every trade opens with both sides showing their fists and arguing about them.",
					"shows": "At the Ebbing Mere's salt pans a newcomer watches a grown man and a grandmother hold their fists up side by side, shouting, while a crowd offers opinions. Then a huge-handed boy is fetched from a boat to pay for the household.",
					"breaks": "Pull out a scoop or a scale with a Saltmeadow trader and they double the price or walk off. Word spreads along the pans that you think them cheats. A Szikéri caught paying with a loose, hollow fist faces a shouted grudge from the buyer, and the headman settles what's owed.",
					"teaches": "A player must settle a deal between a Saltmeadow pan-woman and an Ostravi buyer who will only pay in stamped lei, and work out with both of them how many fistfuls a disc is worth, by whose hand.",
					"gives": "A player who pays by hand and haggles properly gets Saltmeadow prices on fish, salt and porterage instead of the stranger's price. Their fist is talked about along the pans, so a player with a good fist can be asked to pay for others.",
					"refs": [
						"saltmeadow",
						"cunning"
					]
				},
				{
					"id": "lentBoat",
					"name": "the lent boat",
					"what": "To lend your boat, or in the debt-camps your carrying-frame, is the deepest trust a Szikéri gives, and it is also how they choose their headman. A borrowed boat must come back better than it left, with a patch, a mended knot or a fish in the bottom. A household can call its boat home at any time, and when enough do, the headman is finished.",
					"shows": "A newcomer sees a line of boats marked with many households' signs tied up under one stilt-house, and is told that's the headman's house. Later they see an angry woman wade out, untie one boat and row it home, and a crowd gathers at once to count what's left.",
					"breaks": "A boat returned worse, or not returned, starts a grudge between households that may last a generation. Whoever lost a boat through a stranger's carelessness will never lend to them again, and tells everyone. The boat's household and the headman see to the payment.",
					"teaches": "A player borrows a boat to reach the far shore of the Ebbing Mere and must bring it back with something added, though raiders and the deep water try to make sure it doesn't return at all.",
					"gives": "Each household that lends the player a boat is a friend and a voice. With enough lent boats a player can become headman of a Saltmeadow village and speak for it in the Debt Strike.",
					"refs": [
						"saltmeadow",
						"fishing"
					]
				},
				{
					"id": "spokenGrudge",
					"name": "the shouted grudge",
					"what": "Anyone wronged must shout the grudge aloud at the water at dawn, before Viviu and whoever is there: who did it, what they did, and what would end it. Revenge taken without first shouting is the one thing worse than the wrong itself. A grudge once paid is closed for good, and the two often become fast friends.",
					"shows": "At the Zephyr, a newcomer hears someone at the water's edge bellowing a neighbour's name and the price of a stolen net. Fishers keep working and call out whether the price is fair, and the neighbour shouts back from a boat.",
					"breaks": "Whoever strikes, steals back or burns without having shouted first is treated as a murderer, whatever they were owed. The village takes back every boat lent to them, and they are put out past the last lamp. Whoever shouts a grudge already paid loses face and is laughed off the walks. The headman judges both.",
					"teaches": "A player wakes to hear their own name shouted at the water over something they did, or that someone says they did, and must pay the named price, prove it false, or get the grudge withdrawn before it ruins their standing.",
					"gives": "A player who listens at dawn learns the open grudges, which is a map of who will help whom and who wants what. Settling a grudge, their own or someone else's, makes a Saltmeadow friend for life.",
					"refs": [
						"saltmeadow",
						"viviu"
					]
				}
			],
			"regard": [
				"the Ostravi: Fair to the letter, and the letter is a noose. Every Szikéri owes a dwarf or knows someone who does, and they respect the Ostravi fist while swearing to break the ledgers.",
				"the Corrani: Proud, hungry cousins starving on their principles, still waiting on a dead god. The Szikéri never forgive the keepers for calling them blasphemers, and never stop sending oil up the stair, on the quiet, for the young ones.",
				"the Stillwater Kin: The silent far-shore people, who row with the Black Oars and won't say how long they've been here. The Mere's Szikéri blame them for every raid, and the grudges shouted against them are the oldest on the water."
			],
			"refs": [
				"downcome",
				"humans",
				"solarus",
				"prosperity",
				"cunning",
				"viviu",
				"lapurra",
				"ebbingMere"
			]
		},
		{
			"id": "stillwater",
			"name": "the Stillwater Kin",
			"selfName": "They call themselves the Kytöväki, \"the folk of the kept fire\", and rarely say it aloud. The fishers of the Ebbing Mere call them the Quiet Ones, or worse; the few Ostravi who trade with them, the Wet Hearths. A stranger who says \"Kytöväki\" has plainly been told it by one of them, and the Kin will want to know who.",
			"people": "humans",
			"home": "Three stilt-hamlets on the far shore of the Ebbing Mere, behind brine channels their forebears dug because oozes will not cross salt; fewer than sixty Kin are left. They came down nine generations ago by the Drowned Stair, a flooded sea-cave from a white-cliffed coast. Its mouth still opens behind the largest hamlet, half silted and black, and no one alive has swum its length.",
			"gods": "Solarus first, as the Kept Sun: a coal of true sunfire the founders carried down and set to a Naphtha seep, from which every Kin fire is lit. They thank the Night Watcher, the Thirteenth, who warned them, above the Family, and never name Balgur, only \"the one below\". Whether the first seep is truly the sun's or only oil with a gold edge, no outsider has been let near enough to say.",
			"spearing": "Foretold: the Night Watcher showed their foremother the sun going dark, and refugees are latecomers who ignored their own legends. The old cords promise the Kept Sun will one day be carried up to relight the sky, and the elders say not yet. The young have seen the red seam on the dead disc; some say the day has come, some that the one below is stealing it, and a few row with the Black Oars.",
			"government": "The keeper of the first seep, called the Eldest whatever her age, rules by the fire she tends: she settles quarrels, decides who crosses the channels, and names tenders and boat-masters, who serve at her word. She picks her own heir and ties a white cord at the heir's wrist. No outsider may keep the first seep, but a stranger who saves a seep-fire from going dark may be named its tender.",
			"family": "A household is everyone who lights by one seep, under its eldest woman; a husband moves to his wife's fire and takes its house-name. The Kin are so few that their knotted lineage cords now forbid most matches, so they quietly need outsiders, and hate needing them. A grandmother too old to stand sits by the seep and is asked about everything.",
			"tech": "Muscle, oil and water: stone and stalk spades, sluice-boards that flood a channel to drive back an ooze, narrow Pitch-sealed boats with muffled oars, and the best eel weirs on the Mere. They write nothing, keep every record in knots, and refuse gnomish lamps and anything that ticks. All their iron comes from one Ostravi salt-pan keeper, in trade for eel.",
			"light": "High on the ladder for humans: ever-lit Naphtha seeps burning orange under stone hoods in every house, tended for generations. Light, they say, is a duty and not wealth, yet they keep their hamlets dark on the water side so the fishers never see how much they have. That hiding is half of why the fishers hate them.",
			"food": "Eel first, smoked, salted or boiled in brine, then pale crayfish, blind fish, fungus grown on floating rafts, and cakes of grey-green brine-moss; anything green is a wonder. Fresh water is roof drip and one sweet spring behind the first hamlet, which the keeper rations. Some households have lately bought chickens from the near shore, and the elders call it shameful.",
			"measure": [
				"knot",
				"knots"
			],
			"money": "Salt is kept as knots on a household's salt-cord, one knot for each measure in its crock; a Kin pays by untying knots onto another's cord before a witness. Between Kin the salt itself may move later, or never, so no one knows how many crocks are as full as their cords. Outsiders pay in real salt: two knots for a day on the channels, one for a meal, three for a bed by a seep, seldom offered.",
			"housing": "Stilt-houses of stalk and Pitch-sealed hide stand over the brine, each built around a stone seep-well; the founders' low stone houses are lived in still. Two seep-houses stand hooded and dark, one emptied by fever and one left in shame for the Black Oars, and the Kin will not relight it. A Saltmeadow family they took in lives in a tarp shelter on the outer bank, not yet let across.",
			"clothing": "Close-fitting oiled eel-skin, undyed and grey-brown, hoods up near the water. Everyone wears the household's salt-cord knotted at the waist, and a long cord means a rich house, though counting another's knots is rude; tenders wear a soot thumbprint on the brow, the keeper and her heir a white cord. Young Kin who row with the Black Oars blacken their cords, and their elders pretend not to see.",
			"arts": "Knot-work above all: lineage cords the length of a hall record nine generations, and a good knotter reads a family's history by touch in the dark. They sing low rounds on the water with long silences in them, said to carry the way back up the Drowned Stair. But the oldest cord holds a pattern no one alive can read, and the keeper keeps it wrapped.",
			"norms": [
				"light and fire: a fire is kept, never owned, and letting one die is the worst sin",
				"the dead: weighted with stones and sunk in the deep still water of the Mere, never left on land",
				"the surface: left on purpose; no Kin goes up until the day the Kept Sun is carried",
				"marriage: the husband moves to the wife's seep, and every match is checked against the lineage cords",
				"honor and face: silence is dignity; explaining oneself to an outsider is shameful"
			],
			"opinions": [
				"the gods: The sun is not dead but kept, here, by them, and the Night Watcher who warned them deserves more thanks than he gets.",
				"the Spearing: It was foretold and it came; grief is for those who were not warned.",
				"refugees: Latecomers who ignored their own legends, now crowding the shore and blaming the Kin for it.",
				"machines and tools: A spade, an oar and a cord are enough; ticking things break and then you have nothing.",
				"the deep powers: The one below is not to be named, his envoys not to be heard, and his tithe-takers cannot cross the channels."
			],
			"superstitions": [
				"Never blow out a flame, not even a candle: hood it or let it starve, or a seep somewhere goes dark. A Kin will cup a hand over a stranger's candle before they can blow on it, and a stranger seen blowing one out is not let across the channels that day."
			],
			"customs": [
				"Hospitality: a guest across the channels is given hot brine broth and a seat facing away from the fire, so they do not stare at it.",
				"Death: the body is wrapped in eel-skin, weighted with shore stones and lowered into the deep middle of the Mere at moon-dark, with a lit wick that burns as it sinks.",
				"The rest day: the day after each new moon no boats go out, and each household recites its lineage cord aloud by its seep."
			],
			"holidays": [
				"the Lighting Down: the day the founders set the first coal to the first seep. The whole far shore goes dark for one breath, then every household relights its fire from a taper lit at the keeper's."
			],
			"sayings": [
				"A bought light is not a kept one.",
				"They were told too. They only didn't listen.",
				"Tend first, speak after, and better not to speak."
			],
			"oaths": [
				"By the Kept Sun."
			],
			"address": [
				"a stranger: \"latecomer\", said flatly, or nothing at all until spoken to twice",
				"a ruler: \"Eldest\", for the keeper of the first seep, whatever her age"
			],
			"language": "Their tongue takes Finnish as its model: long words, doubled vowels and consonants, stress on the first syllable, soft k's and h's, spoken low and even with long pauses. To the fishers it sounds like someone counting under their breath, and they swear the Kin curse them in it. Among themselves the Kin say much with silence and touch: a knot pressed into a palm can say a whole sentence.",
			"names": "Given names are short and old: Aino, Sirkka and Ilta for women, Veli, Ilmari and Kalle for men. The family name belongs to the seep-house, not the father, as Uppola, Kalvala or Syvänen, and a man who marries in takes his wife's: Veli Uppola is Veli who lights by the Uppola seep. Only one name makes a Kin spit: Juho, the Teller who went back up the Stair.",
			"words": [
				"solma: a knot of salt, one measure",
				"kytevi: a household seep-fire",
				"ankeri: eel",
				"myöhkä: a latecomer, any refugee who came down after the Spearing"
			],
			"speech": "Short, flat and slow, with long silences that strangers rush to fill, and what a stranger says to fill them the Kin remember. They answer a question with a question, never say \"sorry\", and speak of the sun in the present tense, as if in the next room: \"the sun is resting in the Uppola seep tonight.\" A stranger who can sit through the silence gets plainer answers than one who talks.",
			"heroes": [
				"Aamu the Told, the foremother who saw the vision and carried the coal down the Drowned Stair in her mouth, burning her tongue so badly she never spoke again. That, the Kin say, is why they speak little.",
				"Ilta Kalvala, the keeper who flooded every channel in one night during the first refugee years, when a goblin war-band came across the shallows, and drowned it without losing a fire.",
				"Shunned: Juho the Teller, who went back up the Drowned Stair some generations ago to warn the surface of the coming dark, and is said to have told the secret to someone. The Kin spit when they say his name, though the young have started to wonder whether he was right."
			],
			"mysteries": [
				"Is the first seep's fire really a spark of Solarus? It burns with a gold edge no other Naphtha flame has. Since the red seam showed on the dead disc, the old women say that edge has gone faintly red at the Squall. If the fire is truly the sun's, what does carrying it up mean, and who would want to stop it?",
				"Where does the Drowned Stair come out, and what did the founders leave at the top? The oldest cord has a knot-pattern no one alive can read. The keeper keeps it wrapped, and the one or two who have touched it say it is a map."
			],
			"ways": [
				{
					"id": "wadingIn",
					"name": "wading in",
					"what": "No one crosses into a Kin hamlet over a bridge. A visitor wades the last brine channel up to the waist and stands dripping on the far side until a tender comes. The salt water is what kept the oozes off for nine generations, and they trust nothing that has not been washed in it, which is also how they keep strangers few and slow.",
					"shows": "At the channel mouth a newcomer finds the plank bridge pulled up and a hooded figure watching from the far bank. The figure says nothing at all until they step down into the cold brine.",
					"breaks": "Anyone who crosses dry, by a dropped plank or a boat to the walkways, is pushed back into the channel by the nearest tender. They may not cross again until the keeper allows it. A Kin who lets someone in dry loses their tending for a season.",
					"teaches": "A player must bring a message or a rescued Kin child to the far shore, and learns that only one who walks the channel and waits, soaked and silent, is ever answered.",
					"gives": "A player who wades in properly is allowed onto the walkways, may trade eel and salt directly at the seep-houses, and is given hot brine broth instead of a stare.",
					"refs": [
						"stillwater",
						"oozes"
					]
				},
				{
					"id": "carriedSpark",
					"name": "the carried spark",
					"what": "A Kin never lights a fire from flint or a stranger's lamp. Every flame must be lit from a seep-fire, and through it from the first seep, so each Kin going out carries a covered ember-pot of moss-tinder. Fire not descended from the Kept Sun is to them only burning, and lighting their seep from it would poison the line.",
					"shows": "A newcomer sees fishers and channel-diggers with small clay pots hung at the belt, glowing through a slit. When a stranger offers a light from their own lamp, it is refused as if they had offered a dead rat.",
					"breaks": "Whoever lights a seep or a household fire from an outside flame has that fire hooded and starved by the keeper's order. The household must relight from the first seep on its knees before everyone, and the offender carries no ember for a year.",
					"teaches": "A player escorts a Kin tender home through the Squall after his ember-pot has cracked, and must keep the last coal alive with their own body and breath rather than relight it from anything else.",
					"gives": "A player who keeps a spark lit for the Kin is given an ember-pot of their own, light that does not go out on the road, and the right to be named a tender if they ever save a seep.",
					"refs": [
						"stillwater",
						"solarus"
					]
				},
				{
					"id": "unaskedQuestion",
					"name": "the unasked question",
					"what": "Never ask one of the Kin how long their people have lived below, where they came from, or how they got down. The founders' secret held for nine generations because no one ever said it aloud, and to the Kin the question itself is an attack. It is the thing the fishers shout at them across the water.",
					"shows": "A newcomer who asks a Kin on the shore how long the far-shore folk have been here watches the face close like a door. The Kin turns and walks back into the brine without a word, and anyone listening steps away from the asker.",
					"breaks": "The asker is refused every door and every light on the far shore until the keeper hears an apology made with a gift of salt. A Kin who answers the question to an outsider is cut from the lineage cord, the worst thing that can be done short of drowning.",
					"teaches": "A player must learn the truth about the far shore for the fishers or for the Corrani, and finds that the only way in is to never ask, wait, and let a Kin choose to tell them.",
					"gives": "A player who never asks is, in time, told something: the way to the Drowned Stair, the lineage of a missing Oar, or the founders' vision. The Kin also speak plainly to them as to no other outsider.",
					"refs": [
						"stillwater",
						"farShoreFeud"
					]
				}
			],
			"regard": [
				"the Saltmeadow folk: The loud fishers across the Mere, who burned a stilt-house and blame every Black Oars raid on the Kin. The Kin believe, wrongly, that every Saltmeadow fisher wants their channels and their seeps, and calling the sun dead is to them an obscenity.",
				"the Corrani: Latecomers who still pray to an empty sky. Their talk of the sun sleeping is almost right, which makes it worse, and the Kin are sure they would steal the Kept Sun to warm their failing valley.",
				"the Ostravi: The only outsiders the Kin trade with, through one quiet salt-pan keeper. They respect a people who also hid and also keep a grudge, but believe the dwarves would lock a seep-fire in a vault and charge rent on it."
			],
			"refs": [
				"humans",
				"solarus",
				"thirteenth",
				"mercy",
				"nurture",
				"viviu",
				"pyutra",
				"ebbingMere"
			]
		},
		{
			"id": "amberWoken",
			"name": "the Amber Court in Waiting",
			"selfName": "They call themselves the Ravhoff, the Court, the King's people; others say the Amber Court, the woken, or the thawed. In the Stair Camps they are the Old Coats, and in Varnita Gate, where the Ostravi hire them to keep ledgers, they are the clerks who think they are lords. Any of them, woken or born below, shows the Court with a bead of amber at the throat.",
			"people": "humans",
			"home": "Fewer than seventy of them squat in the Landing Tower, a stone waystation no one remembers building at the middle landing of the Stair Camps, hung with Crown banners; a dozen more rent rooms in Varnita Gate. Their forebears are the Ambershore Crowns, whose harbour city of Vennick lies under the ice. They grow chiefly when a thaw crew carries another of their frozen down the Stair.",
			"gods": "Solarus comes first, but they never say his name: the Father Above has gone into his inner hall for a long winter, and the Twelve keep his house, each household a candle before one. The old wardens swear Vennick's chief temple had a thirteenth niche, always curtained, and none can say what stood behind it. Near a thaw no one names Morrella, whose wights gather at bad wakings.",
			"spearing": "They hold there was no Spearing, only the Great Winter of the Crowns' almanacs, long and ending; the red seam on the sun is the Father's hearth being lit again. So they mean to wake the Crowns from the ice in order, the royal house first, and find the Sunglass to crown the King. Some young ones born below believe in the spear, and keep quiet about it at table.",
			"government": "The highest-ranked woken presides, each keeping the rank they held the day the ice fell; for now that is Lord Steward Halvor Brandt, Vennick's old harbourmaster, keeping the staff for the Empty Throne. Only a crowned King grants new rank, so the way up is to thaw a woken of rank whole and be sworn into their house. Whoever wakes one of the royal house starts a quarrel over who speaks for the King.",
			"family": "Households are written into ledgers and made by contract between houses, and the ice has tangled their ages. A woken grandmother of thirty still heads the house of her grey grandson of fifty, and he must ask her leave to marry. A widow whose husband lies frozen may not remarry until he is cut out and buried, and she will pay whoever can bring him down.",
			"tech": "They keep crafts the deep lost: clear glass from Glass Shore slabs, reading lenses, double ledgers, charts and true timber frames, all on muscle and oil, never steam. Those crafts live in the woken's heads, and the gnomes pay well for lenses and better for a glassmaker's secrets. A body thawed too fast goes to Pyutra, the rot, and takes its craft with it.",
			"light": "They stand mid-ladder, higher than their numbers deserve: oil burned in glass-chimneyed lamps of their own blowing, steadier and brighter than any open dish. They say true light comes only from above and call a crystal sun 'the lamp in the roof', yet they live by selling the best lamps below. A lamp let go out means a house in disorder, and neighbours notice.",
			"food": "They eat what the deep eats, smoked fish, eels and fungus, and call the fungus by the names of surface vegetables, which annoys everyone. Their pride is food cut from the ice of Vennick: dark bread of frozen grain, thirty-year-old honey, kept for feasts and weddings, and every slice spent is one the thaw crews must replace. A sprig of real cress is passed round a table to smell.",
			"measure": [
				"skilde",
				"skilder"
			],
			"money": "They price everything first in ravlinger, the Crowns' coins of stamped amber, which nobody below takes. So at every counter amber is weighed against salt, counted in skilder: a skilde balanced one ravling on Vennick's customs scales. A day's work is 4 skilder; a thaw crew's fee is 60 to 200, paid from the chest under the Steward's chair, whose balance every member can recite.",
			"housing": "The Landing Tower is four storeys of rough stone around a stair; its hall holds a long table of Vennick roof-beams, carried down at ruinous cost, with the Empty Throne at its head. Its north rooms stand burned and empty: visitors are told goblins did it, but it was a woken lamp-maker who did not understand oil. Those who can't pay sleep in a lean-to at the base the Court calls the porter's lodge.",
			"clothing": "The woken wear what they were frozen in, wool coats and gowns in faded blues and russets, mended for years, with amber buttons and a badge of office no woken goes without. Many hide blackened fingertips and ears under fingerless gloves and close caps. A descendant in eel-leather wears at least one amber bead; one who stops has left the Court, and is called fungus-eater.",
			"arts": "Their art is letters: illuminated rolls of the Crowns' laws, songs and lineages, copied as honoured labour. Every roll traces back to one copy of the law, Mistress Sigrid Pennehus's, and she is still alive and tired of being asked. They sing sea songs and sun-hymns in slow parts, with no drums, and hold beautiful anything clear and ordered: a clean glass, a balanced ledger, a table seated right.",
			"norms": [
				"marriage: binding still, though one spouse lies frozen in the ice",
				"the dead: the frozen are sleepers, to be woken gently, never questioned like prisoners",
				"salvage and ruins: all of Vennick is the Crown's; what is cut from it must be bought back, not sold",
				"justice: the highest-ranked woken present judges, by Crown law read aloud from the rolls",
				"honor and face: face is rank; a seat below one's place is an insult answered in writing"
			],
			"opinions": [
				"the Spearing: There was no spear, only the Great Winter of the almanacs, and it is ending.",
				"the surface: Vennick and the Crowns are home, frozen and waiting, and the Court will rule from the shore again.",
				"refugees: Poor souls who forgot themselves in the dark, and should be taught letters and order.",
				"strangers: A stranger is welcome at the foot of the table, and should know where the foot is.",
				"the rich: Wealth should follow rank, and the deep's salt-rich upstarts have it backwards."
			],
			"superstitions": [
				"Never warm a frozen face with your hands or your breath, or the sleeper wakes knowing your face and not their own."
			],
			"customs": [
				"Hospitality: a guest is given mead in glass and a seat by rank, and the host reads them the house's lineage, which can take some time.",
				"Death: the dead below are wrapped and laid facing up the Stair, and their names are kept to be carried home and buried properly in Vennick when the thaw is done.",
				"A waking: when a frozen kinsman wakes whole, the household lights every lamp it owns and the Court comes to stand round the bed in order of rank."
			],
			"holidays": [
				"Midsummer Light: on the old calendar's longest day, though no summer comes, every lamp the Court owns is lit at once and the Landing Tower's windows blaze down the shaft. It marks the Father Above at his strongest, and the promise that he will be again."
			],
			"sayings": [
				"Winter is long, but it is winter.",
				"Sit where you are seated.",
				"A ledger never lies, only its keeper."
			],
			"oaths": [
				"By the Father Above."
			],
			"address": [
				"a ruler: 'Hærre' with the office, as 'Hærre Steward' or 'Hærre Captain', said to any woken of rank; never their given name.",
				"an elder: 'Mother' or 'Father' with the family name, whatever their woken age, so a woman of thirty may be Mother Brandt to a grey man of fifty."
			],
			"language": "Their tongue takes Danish as its model: soft and swallowed, full of glottal catches, vowels sliding and word-ends melting, so to others it sounds like singing with a cold. They write it in a flowing script that only they and a few Ostravi clerks can read. They teach it to anyone who pays, so the Court's letters are never as private as it thinks.",
			"names": "Given names are plain and old: Sigrid, Halvor, Ebba, Joran, Ylva. The woken take house names from their frozen hall or street, often with af, 'of': Halvor Brandt af Strandgade. Those born below go by a father's or mother's name, Esben Torbensen or Ylva Ragnasdatter, until they can prove their forebears' house, and proving it is worth a great deal to them.",
			"words": [
				"skilde: their measure of salt, the weight that balanced one amber coin on the Vennick customs scales",
				"ravling: an amber coin of the Crowns, pressed and stamped",
				"hærre: lord or lady, said to any woken of rank",
				"isbrød: bread baked from grain cut out of frozen granaries"
			],
			"speech": "They speak the common tongue slowly and correctly, in the present tense for the Crowns: 'The King holds Vennick.' Debts 'stand' or 'are struck', people are 'seated well' or 'seated low', 'when the thaw is done' means someday, and old sailors still swear by the Old Moon-Lady, Ilargia. Descendants talk like the Downcome until an elder walks in, and the change is funny and sometimes sad.",
			"heroes": [
				"Mistress Sigrid Pennehus, the Ambershore scribe whom the first thaw crew carried down ten years ago. She woke whole and taught letters to anyone who would sit still, and her copy of the Crown law-rolls is the Court's foundation. She is honoured as the first woken. She is still alive and dislikes being a hero.",
				"Admiral Joran Skibsted, said to stand frozen at the helm of the flagship in Vennick harbour, sword drawn against the falling dark. The Court has paid three crews to reach him and none has come back, and the children are raised on his stories.",
				"Outcast: Mogens Brandt, the Lord Steward's own brother, who sold a gnome agent the right to thaw and question their father. The old man woke wrong and died babbling glass recipes, and Mogens's name is struck from the house ledger and never spoken in the Landing Tower."
			],
			"mysteries": [
				"The King's barge is not in Vennick harbour. Crews have counted every mooring and the royal berth is empty, its ice smooth, as though the barge sailed out after the sea froze. Did the King flee, and where, and do the Frost Vigil know?",
				"The woken temple wardens all remember the thirteenth niche in Vennick's chief sun-temple, always curtained, and none of them remembers what stood behind the curtain, though each is sure they knew once. The Sunglass of the Crowns was kept in that same temple."
			],
			"ways": [
				{
					"id": "oldRank",
					"name": "old rank",
					"what": "Among the Court everyone holds the rank they or their forebears held before the ice fell, and every seat, greeting and turn to speak follows it. A woken ship's boy is seated above a born-below hero, and no one argues aloud. Rank is all the Crowns have left that the dark cannot take.",
					"shows": "A newcomer sits down at the Landing Tower's long table and is quietly moved three seats down by a grey-haired woken in a patched coat, who then stands when a girl of nineteen with a harbour badge walks in.",
					"breaks": "One who takes a seat above their rank, or speaks over their betters, is formally asked to rise and stand at the foot of the table for the meal, and the slight is written in the house ledger. A stranger who keeps refusing is no longer served at the table. The highest-ranked woken present sees to it.",
					"teaches": "A player must seat a feast for twelve woken whose ranks and old feuds clash, without giving mortal offence, so that the Lord Steward will sign a letter they need.",
					"gives": "A player who keeps it is trusted at the table and told what the woken remember. It is also the first step to a seat of their own: whoever thaws a woken of rank whole is sworn into that house.",
					"refs": [
						"amberWoken"
					]
				},
				{
					"id": "emptyChair",
					"name": "the empty chair",
					"what": "Every Court household keeps one chair at its table, true timber if it can get it, for the kin still frozen in the ice, and sets a cup and a plate before it at each meal. No one sits in it, not a child, not a guest, not a lord. When a frozen kinsman wakes whole, the chair is theirs, and a new one is set out for the next.",
					"shows": "At every Court meal a newcomer sees a chair left empty with a full cup in front of it. In the great hall there is a high carved chair at the table's head, the Empty Throne, with a candle burning on its seat.",
					"breaks": "Whoever sits in an empty chair has insulted the frozen, and must pay to have it scrubbed and blessed by a warden and buy a candle for it. Someone who sits in the Empty Throne is put out of the Landing Tower and down the Stair. The head of the household sees to the first, and the Lord Steward to the second.",
					"teaches": "A player carries a household's empty chair, its cup and the name of its sleeper up to Vennick, and finds the frozen kinsman it is kept for.",
					"gives": "A household that sees a player honour its chair will tell them who its frozen kin are and where they lie in Vennick. That knowledge leads to thawing contracts, a sworn place in a house, and sometimes to the places of things the Court wants found.",
					"refs": [
						"amberWoken",
						"vennick"
					]
				},
				{
					"id": "gentleYear",
					"name": "not telling the year",
					"what": "No one tells a woken how many years have passed until they ask outright, and even then they are told slowly, in the presence of their kin. Too many of the early woken were told bluntly and walked out into the Squall, or stopped eating. Among the old woken, many have never asked and never will, and the Court lets them be.",
					"shows": "A newcomer hears an old woman at the well ask whether the harvest at home has been brought in, and everyone around her answers that it is nearly in, and changes the subject.",
					"breaks": "One who tells a woken the year without being asked, or mocks them for not knowing, is barred from the Landing Tower, and the Court will write nothing for them again. If the woken comes to harm, their house will seek the teller's life. The woken's house sees to it.",
					"teaches": "A player must bring a newly woken captain to accept what has happened, in his own time, so that he will tell them the way into the drowned quarter of Vennick.",
					"gives": "The woken will speak freely and at length to a player who keeps it: of old crafts, routes, harbours, and the Crowns' secrets that they would never tell a questioner.",
					"refs": [
						"amberWoken"
					]
				}
			],
			"regard": [
				"the Myeongol: Clever, vulgar tinkers who pay well for lenses and would gladly cut a frozen glassmaker open to learn her secrets. The Court fears them more than demons, and says, wrongly, that the gnomes cannot make clear glass at all.",
				"the Ostravi: Hard landlords and the best employers of scribes below. The Court takes them for salt-miners with ideas above their station, and does not know or care that their halls are older than the Crowns.",
				"the Corrani: Good surface folk who keep the old ways, sadly provincial, and future subjects of the Crowns. The Corrani count the Court as ghosts who eat their seed and know nothing of farming."
			],
			"refs": [
				"ambershore",
				"humans",
				"solarus",
				"theTwelve",
				"creativity",
				"prosperity",
				"greed",
				"loyalty",
				"ilargia",
				"pyutra",
				"morrella",
				"vennick"
			]
		}
	],
	"humanWays": [
		{
			"id": "squallDoor",
			"name": "the barred door",
			"what": "From the first breath of the Squall until the Zephyr, no human household opens its door to a knock, a voice or a cry, however familiar. Too many first-wave refugees opened to a neighbour's voice and found something else outside. Anyone caught out sleeps out, and the household leaves them oil and a blanket in the morning if they lived.",
			"shows": "At dusk the newcomer hears doors slam up and down the cavern and bars dropping. Later comes the sound of someone pleading at a door that stays shut, and a household inside praying aloud to drown it out.",
			"breaks": "Whoever opens is shunned and their door is marked with soot. If anything came in, the neighbours burn the house with its oil and give the survivors nothing. The street's eldest decides.",
			"teaches": "A player is caught out on a Squall night with a voice begging at the barred door beside them, and must choose whether to help the stranger outside or the family within.",
			"gives": "Humans will put up a player who keeps it, and leave them inside after dark. Night-watch work opens to them, and so does the trust of any household that lost someone to an opened door.",
			"refs": [
				"humans"
			]
		},
		{
			"id": "firstCup",
			"name": "the first cup",
			"what": "Every human who comes down is owed one cup of fresh water, free, from whatever settlement they reach first, because everyone alive was once that thirsty stranger at the bottom of the stair. Only the first cup is free; after that a refugee pays like anyone else.",
			"shows": "At every human well a chipped cup hangs on a cord apart from the others. A newcomer is handed it without a word before anyone asks their name or homeland.",
			"breaks": "A settlement that charges for the first cup gets a name for it, and refugees and traders pass word to walk on by. A person who takes a second free cup by lying is put out past the last lamp. The well-keeper sees to both.",
			"teaches": "A player finds a well-keeper selling the first cup to pay a tithe, and must find water or salt to make the custom whole again, or let a family of newcomers go dry.",
			"gives": "Refugees anywhere will talk freely to someone who honours it, so news from above, rumours from the Stair and the trust of the newest arrivals all come with it. The cup itself turns away no one.",
			"refs": [
				"humans",
				"stairCamps"
			]
		},
		{
			"id": "keepsake",
			"name": "the keepsake",
			"what": "Every refugee family keeps one thing carried down from the surface: a timber spoon, a horse-brass, a dried flower, a stone from a doorstep. It stands for the home that was lost, and it is never sold. A keepsake may be given only as a pledge of life or marriage, and to take or break someone else's is worse than theft.",
			"shows": "A small shelf or niche by every human door holds one worn object, often lit by the household's only candle. People touch it on the way out, and an old woman will tell a newcomer its whole story before saying anything else.",
			"breaks": "A keepsake-thief is cast out by every human settlement that hears of it, and word travels faster than salt. Breaking one by accident costs a year's labour to the family, set by their elders.",
			"teaches": "A player recovers a family's keepsake from a debt-warden's strongbox or a Black Oars hoard, and learns from its owner why it is worth more than the salt they were offered for it.",
			"gives": "A family that gets its keepsake back is bound to the player, which may bring a pledge, a home to return to or a vote in the settlement. Pawn-sellers and fences know what a keepsake is worth to its family, and a player who knows it too can bargain.",
			"refs": [
				"humans"
			]
		}
	],
	"guilds": [
		{
			"id": "wrongCount",
			"from": "illusionist",
			"name": "the Wrong Count",
			"seat": "the Stair Camps",
			"seed": "Thaw crews who met the Frost Vigil came home with a wrong count of who went out, and a few of them came home knowing how it was done. From a shuttered room off the middle landing, the Wrong Count sells what they learned on the ice: a guard who forgets he saw you, a debt-warden sure your writ was stamped, a buyer who believes a thawed body is someone else's grandmother. They serve runaway debtors, Ostravi rescuers on the hidden road, and anyone who can pay in a secret worth having. What they want now is to learn what the Envoy Who Bargains knows about the Red Seam, without his ever knowing he was asked. Nobody remembers who led them last. Whoever walks into the Tally Pits and scratches a town's name off the tally-wall, so that the Chain Below forgets that town ever owed, will be the one they stop forgetting.",
			"ways": [
				{
					"id": "borrowedName",
					"name": "the borrowed name",
					"what": "A member never gives their own name on guild business. They borrow a name from the frozen dead of Vennick, cut from a doorpost or a grave-board, and answer to it until the job is done. A stranger who learns your true name holds a thread that can unravel you.",
					"shows": "In the Stair Camps a newcomer meets a quiet woman who introduces herself as a man forty years dead, and nobody near her laughs or corrects her.",
					"breaks": "A member who lets their true name be spoken on a job is struck off. The others act as if they had never met them, and that pretence is not a game. The last one who sat in the shuttered room sees to it.",
					"teaches": "A player is sent to find a usable name among the frozen dead, and learns the dead man's story well enough to wear it past a toll house where someone knew him.",
					"gives": "The guild will sell the player its lesser tricks, and a borrowed name gets a player past one checkpoint where their own face is wanted.",
					"refs": [
						"wrongCount",
						"vennick"
					]
				},
				{
					"id": "countingTwice",
					"name": "counting twice",
					"what": "Before any job and after it, members count their company aloud and scratch the number on the wall where they gathered. The Lunars taught them how easily a count goes wrong, and a member who cannot trust their own eyes must trust the wall.",
					"shows": "Inside the door of the Wrong Count's room the plaster is covered in paired tally-marks, and one pair near the ceiling does not match. No one will say why.",
					"breaks": "A member who skips the count is not taken on the next job, and if someone was lost, the skipper goes out alone to look. The company itself enforces it.",
					"teaches": "A player comes back from a job with one more companion than went out, and must work out by the marks on the wall which of them is not real.",
					"gives": "A player who keeps it cannot easily be fooled by illusions, Lunar or otherwise, and the guild trusts them on its longer jobs.",
					"refs": [
						"wrongCount",
						"frostVigil"
					]
				},
				{
					"id": "tradedSecret",
					"name": "the traded secret",
					"what": "A secret learned is never given away. It is traded for another secret of like weight, or for salt, and the guild keeps the reckoning. Giving one away free makes the knowledge cheap for everyone.",
					"shows": "A newcomer who asks a member the way to a well is asked in return what they saw at the bottom of the stair, and the member waits, polite and unmoving, until they answer.",
					"breaks": "A member who gives secrets away is sold out in turn: the guild lets slip one of theirs to whoever would most like it. The member who keeps the reckoning decides which.",
					"teaches": "A player needs to know where a runaway debtor is hiding, and must find a secret of equal weight to trade for it.",
					"gives": "The guild will buy secrets from the player, and a player who keeps the reckoning honestly can buy almost any rumour on the Stair.",
					"refs": [
						"wrongCount"
					]
				}
			],
			"refs": [
				"illusionist",
				"stairCamps",
				"frostVigil",
				"vennick",
				"envoy",
				"redSeam",
				"tallyPits",
				"debtWardens"
			]
		},
		{
			"id": "openHandsLodge",
			"from": "brawler",
			"name": "the Open Hands",
			"seat": "the Long Salt Road",
			"seed": "The porters of the Long Salt Road carry everyone's loads and are allowed no blades inside the toll houses, where the Ostravi will not have blood spilled under the bells, so they learned to settle things with fists and throws. Their lodge at the middle toll house is the only hall below whose fighters can walk into the Drumhollows, because they carry nothing a goblin calls a tool. They carry ransoms to the drum-clans, guard caravans on Squall nights, and throw drunks out of the lodges. Now the Debt Strike is tearing them in half: the debt-wardens want to hire them to break the strikers, and the strikers are their own brothers and cousins. They have no head at present. The one who throws a tithe-taker of the Chain Below bodily into flowing water, with nothing in hand, will be followed by every porter on the road.",
			"ways": [
				{
					"id": "openHands",
					"name": "open hands",
					"what": "Entering a lodge, a toll house or a goblin's cave, a member stops in the doorway and shows both palms, empty. Nothing with an edge comes under the roof. It began as the toll-masters' rule and became the porters' pride: a fighter who needs a blade is only half a fighter.",
					"shows": "At every porters' lodge on the road, a newcomer sees broad-shouldered men and women pause in the doorway with their hands raised, and sees the rack outside heavy with knives.",
					"breaks": "One who comes in armed is thrown out by whoever is nearest. One who draws a blade inside is thrown out of the guild and off the road, and porters will carry nothing for them again.",
					"teaches": "A player carries a ransom into the Drumhollows and must get in, bargain and get out with nothing in their hands but the salt.",
					"gives": "The Dröfnung will let a player who keeps it walk into their caves to talk, and the porters' lodges will shelter them on Squall nights.",
					"refs": [
						"openHandsLodge",
						"drumClans"
					]
				},
				{
					"id": "throwingRing",
					"name": "the standing ring",
					"what": "A quarrel between members is settled by wrestling inside a ring of the others, standing shoulder to shoulder. The one thrown out of the ring loses, and the matter is closed, whatever it was. Holding grudges on the road gets people killed.",
					"shows": "On a quiet night in a toll house, a newcomer sees porters form a tight circle, and hears thuds, grunts, then laughter, and then two bruised people sharing a cup.",
					"breaks": "One who reopens a settled quarrel must stand in the ring against every member present, one after another. The eldest porter on the road calls it.",
					"teaches": "A player finds two porters about to come to knives over a stolen load, and must get them into the ring instead, or step into it themselves.",
					"gives": "A player who wins in the ring has their word taken as settled among the porters, and they can call the ring to end a quarrel of their own.",
					"refs": [
						"openHandsLodge"
					]
				},
				{
					"id": "carryTheFallen",
					"name": "carrying the fallen",
					"what": "A member carries home anyone they have knocked down and cannot rise, friend or stranger, before going about their business. Porters carry; it is what they are. Leaving a beaten man on the road in Squall country is murder by another name.",
					"shows": "After a brawl a newcomer sees the winner hoist the loser onto a shoulder and set off down the road with him, still arguing.",
					"breaks": "One who leaves a fallen opponent behind loses their place on every caravan, since no one will walk with them. The porters of that stretch see to it.",
					"teaches": "A player wins a fight on the road as the Squall is rising, and must get the beaten bandit to a toll house in time, though he would cheerfully have killed them.",
					"gives": "Porters, road guards and even some road-robbers will spare a player known for it, and caravans will take them on.",
					"refs": [
						"openHandsLodge"
					]
				}
			],
			"refs": [
				"brawler",
				"longSaltRoad",
				"ostraviHalls",
				"drumhollows",
				"drumClans",
				"debtStrike",
				"titheTakers",
				"chainBelow"
			]
		},
		{
			"id": "lowestTerrace",
			"from": "macgyver",
			"name": "the Lowest Terrace",
			"seat": "the Hwaro Terraces",
			"seed": "The hired hands kept on Hwaro's lowest terrace are forbidden to touch the gnomes' machines, so they learned to make do with what the gnomes threw away: a cracked spring, a split lamp-glass, a bent valve, a scrap of Ohwan brass. They grab whatever is to hand and make it work once more, hard and badly, until it breaks, and that includes Ilargian things and solar crystal no one understands. The Myeongol call this desecration, since a thing should be kept, not spent, and still send for them when a seal cracks at the worst hour. They serve towns caught in the Glass Quarrel with dead lamps and salvage crews going into Ohwan. They want into Ohwan's boiler halls, where the best scrap lies. Whoever gives an Ohwan automaton a new order and makes it obey, which no gnome alive has managed, will be the terrace's head.",
			"ways": [
				{
					"id": "sayWhatItWas",
					"name": "saying what it was",
					"what": "Before putting a found thing to a new use, a member says aloud what it was made for and who made it, if they know. It is a courtesy to the maker, and it is the only reason the gnomes tolerate them at all.",
					"shows": "A newcomer sees a dwarf wedge a broken lamp-arm into a jammed door and murmur first, 'Lamp-arm, gnome-made, out of the third terrace,' as if apologizing.",
					"breaks": "One who misuses a thing without saying is barred from the scrap heap for a season. If a gnome hears of it, the whole terrace pays a fine in salt to the Myeongol, and the terrace takes it out of the culprit.",
					"teaches": "A player must get an unknown Ilargian fitting working in an emergency, and first has to find out what it was made for so they can say it.",
					"gives": "The Myeongol will let a player who keeps it buy their castoffs and sometimes their help, and the terrace's members will teach their tricks.",
					"refs": [
						"lowestTerrace",
						"myeongol"
					]
				},
				{
					"id": "brokenPile",
					"name": "the broken pile",
					"what": "Whatever a member has used up and broken goes onto a common heap at the foot of the lowest terrace, and anyone in the guild may take from it. Nothing is truly finished; a thing broken one way still works another.",
					"shows": "At the bottom of Hwaro a newcomer finds a great sprawl of snapped springs, cracked glass and burned-out parts, with two or three people sorting it by lamplight and arguing over a valve.",
					"breaks": "One who hoards broken things, or sells them off the pile, is put off the terrace by the others, and gnome guards are happy to help.",
					"teaches": "A player must build something that works from the pile alone, to save a town's dead lamp before nightfall.",
					"gives": "A player who keeps it may take from the pile, which is always deep in odd parts, and the terrace will make do for them in a crisis.",
					"refs": [
						"lowestTerrace"
					]
				}
			],
			"refs": [
				"macgyver",
				"hwaroTerraces",
				"myeongolWorks",
				"ohwan",
				"stilledCity",
				"glassQuarrel",
				"solarMana"
			]
		}
	],
	"gifts": [
		{
			"id": "sleepersHiding",
			"name": "the Sleeper's Hiding",
			"text": "lies in Jerdh, the sleeping earth; it lets a person step into living rock and stand inside it as one stands in deep water, unseen and unbreathing, until the next wind. It is won by lying a whole night in the Drumhollows' untouched stone with no tool on one's body while the drums play, and being found at dawn by a tunnel-worm that does not eat you.",
			"refs": [
				"jerdh",
				"drumhollows",
				"drumClans"
			]
		},
		{
			"id": "secondSelf",
			"name": "the Second Self",
			"text": "lies in the mirror-ice of the Frost Vigil at Vennick-under-Ice; it calls up a likeness of oneself that walks, speaks and draws eyes away for a short while, though it remembers things you never did. It is won by looking into the mirror-ice until it shows a face it has kept, and taking that reflection back by force of will before the Lunars notice.",
			"refs": [
				"frostVigil",
				"vennick",
				"lunars"
			]
		},
		{
			"id": "owedMark",
			"name": "the Owed Mark",
			"text": "lies with the Envoy Who Bargains of the Chain Below; a red notch burned into the palm makes every tithe-taker and imp count its bearer as already owed and pass them by. It is won by striking a bargain with the Envoy, who keeps it to the letter, and the price is always something the bearer will one day wish they had not promised. Szabó Gyula of the Saltmeadow is said to carry one.",
			"refs": [
				"envoy",
				"chainBelow",
				"saltmeadow",
				"titheTakers"
			]
		},
		{
			"id": "queensScent",
			"name": "the Queen's Scent",
			"text": "lies in the Chalk Queen beneath the Chalk Beds; her workers and every other insect take its bearer for one of their own, and hives open to them. It is won by serving one full season as her interpreter and then being let go, which no interpreter has ever been, so the bargain for one's release is the deed.",
			"refs": [
				"chalkHive",
				"chalkBeds",
				"insects"
			]
		},
		{
			"id": "goldPalm",
			"name": "the Gold Palm",
			"text": "lies in the old altar of Solarus in the Gilt Grotto; the bearer's hand glows gold in the dark and burns any Deep Child it touches, but it fades if they go a day without tending a flame for someone else. It is won by tracking down a crystal chipped from the Grotto's roof, getting it back from whoever carried it off, however far they took it, and setting it back in its place.",
			"refs": [
				"solarus",
				"giltGrotto",
				"demons",
				"solarMana"
			]
		},
		{
			"id": "stayedDeath",
			"name": "the Stayed Death",
			"text": "lies in Morrella, the weeping goddess of second chances; once, when the bearer would die, she holds the death back for a single night, and they stand and go on with their mind whole until the next wind, when they must reach an altar of Solarus or fall for good. Ever after, a Weeping Lantern walks a little way behind them. It is won by giving a thawed body that woke wrong back the name it lost, so it can be buried as a person and not raised as a thing.",
			"refs": [
				"morrella",
				"weepingLanterns",
				"solarus"
			]
		}
	],
	"relics": [
		{
			"id": "unstruckLink",
			"name": "the Unstruck Link",
			"text": "a single link of Carcite, the last the enslaved dwarves forged for the Shadowspear's chain and hid instead of handing over, since a link of that chain alone can bind a god. Made in the Carcite pits a century and more ago. The Ostravi swear it is sealed in Varnita Gate's deepest vault; freed slaves say it was traded to the Far Buyers; the Chain Below has never stopped looking for it.",
			"refs": [
				"dwarves",
				"ostraviHalls",
				"varnitaGate",
				"moonHollow",
				"chainBelow",
				"smithing"
			]
		},
		{
			"id": "tongueOfTeodrin",
			"name": "the Tongue of Teodrin",
			"text": "the iron clapper of Teodrin's great bell, cast from the first iron the freed dwarves dug as free people. The Chain Below tore it out when it took the city and carried it down to the Tally Pits. Freed slaves say whoever rings the cracked bell with it will be heard by every dwarf in the pits, and that is why it is kept.",
			"refs": [
				"teodrin",
				"teodrinHalls",
				"chainBelow",
				"tallyPits",
				"selfRingingBell"
			]
		},
		{
			"id": "orderBook",
			"name": "the Ohwan Order-Book",
			"text": "the brass-leaved ledger from which every automaton in the Stilled City takes its orders, written by Ohwan's master machinists in a script no living gnome can read. Whoever writes in it commands the whole city's machines. It lies in Ohwan's boiler halls beneath the ooze pools by the cold vent.",
			"refs": [
				"ohwan",
				"stilledCity",
				"constructs",
				"gnomes",
				"oozes",
				"scribing"
			]
		},
		{
			"id": "sunglass",
			"name": "the Sunglass of the Crowns",
			"text": "the great clear lens of the Ambershore Crowns' chief sun-temple, ground by their glass guild to gather sunlight on the Twelve's feast days, and said to hold a little of the last true sunlight still. It is frozen somewhere in Vennick-under-Ice, and the Amber Court in Waiting says it will crown their king again; the Frost Vigil has built one of its rings of ice-pillars right over where it is thought to lie.",
			"refs": [
				"ambershore",
				"vennick",
				"theTwelve",
				"amberWoken",
				"frostVigil",
				"solarMana",
				"glassblowing"
			]
		}
	],
	"kits": {
		"saltmeadow": {
			"men": [
				"Bence",
				"Árpi",
				"Gyula",
				"Csaba",
				"Imre",
				"Lajos",
				"Ferkó",
				"Bodor",
				"Szilárd",
				"Ottó",
				"Peti",
				"Jenő",
				"Zsolt",
				"Levente",
				"Botond",
				"Kálmán",
				"Tibold",
				"Örs",
				"Vazul",
				"Gergő",
				"Dénes",
				"Lőrinc",
				"Barnó",
				"Ambrus",
				"Elek",
				"Mátyus",
				"Szabolcs",
				"Kende",
				"Ernő",
				"Gáspár",
				"Tihamér",
				"Győző",
				"Bálint",
				"Domó",
				"Andor",
				"Ákos",
				"Csongor",
				"Előd",
				"Huba",
				"Koppány",
				"Zoárd",
				"Taksony",
				"Bulcsú",
				"Ompoly",
				"Vendel",
				"Ödön",
				"Kelemen",
				"Benedek",
				"Márkó",
				"Pongrác",
				"Szörény",
				"Tóbiás",
				"Lackó",
				"Jancsó",
				"Misó",
				"Palkó",
				"Gazsi",
				"Laci",
				"Sanyi",
				"Dezső",
				"Kristóf",
				"Lóránd",
				"Zente",
				"Bódi",
				"Csanád",
				"Orbó",
				"Géza",
				"Endre",
				"Tasziló",
				"Szemő",
				"Ricse",
				"Duló",
				"Vencel",
				"Ábel",
				"Rudó",
				"Tormó",
				"Gyárfás",
				"Ágoston",
				"Csepő",
				"Zsigó",
				"Berkó",
				"Tódor",
				"Ivó",
				"Ernye",
				"Kopor",
				"Vidor",
				"Bartó",
				"Lőke"
			],
			"women": [
				"Ilka",
				"Zsófi",
				"Réka",
				"Tünde",
				"Lenke",
				"Vilma",
				"Kata",
				"Dorka",
				"Boróka",
				"Etelka",
				"Piri",
				"Gizi",
				"Emese",
				"Csenge",
				"Enikő",
				"Jolán",
				"Klára",
				"Margit",
				"Orsi",
				"Panna",
				"Rozi",
				"Sári",
				"Teca",
				"Zsuzsa",
				"Juci",
				"Erzsi",
				"Bori",
				"Kinga",
				"Csilla",
				"Dalma",
				"Ildikó",
				"Kriszta",
				"Edina",
				"Ágota",
				"Benke",
				"Borcsa",
				"Dóra",
				"Emőke",
				"Hedvig",
				"Irén",
				"Jutka",
				"Kató",
				"Lujza",
				"Magdó",
				"Netti",
				"Rozália",
				"Szidi",
				"Terka",
				"Vica",
				"Zita",
				"Zselyke",
				"Anikó",
				"Bözsi",
				"Cili",
				"Eszti",
				"Fruzsi",
				"Gréti",
				"Hédi",
				"Ilus",
				"Juli",
				"Karola",
				"Rézi",
				"Sára",
				"Tera",
				"Veron",
				"Adél",
				"Csöpi",
				"Dóri",
				"Flóra",
				"Gitta",
				"Hanka",
				"Imola",
				"Jozefa",
				"Kamilla",
				"Lívia",
				"Nóra",
				"Tímea",
				"Vanda",
				"Zelma",
				"Ágnes",
				"Etus",
				"Kincső",
				"Szabina",
				"Tekla",
				"Edvina",
				"Hermina",
				"Izabó",
				"Jolka",
				"Ternike",
				"Zóra"
			],
			"families": [
				[
					"Kanizsai",
					"Kanizsai"
				],
				[
					"Várkonyi",
					"Várkonyi"
				],
				[
					"Halmágyi",
					"Halmágyi"
				],
				[
					"Tormási",
					"Tormási"
				],
				[
					"Kelecsényi",
					"Kelecsényi"
				],
				[
					"Ompolyi",
					"Ompolyi"
				],
				[
					"Dorgosi",
					"Dorgosi"
				],
				[
					"Pálfalvi",
					"Pálfalvi"
				],
				[
					"Ercsei",
					"Ercsei"
				],
				[
					"Mérai",
					"Mérai"
				],
				[
					"Gyarmathy",
					"Gyarmathy"
				],
				[
					"Lőkösi",
					"Lőkösi"
				],
				[
					"Bajcsai",
					"Bajcsai"
				],
				[
					"Rédei",
					"Rédei"
				],
				[
					"Zsombori",
					"Zsombori"
				],
				[
					"Ujlaki",
					"Ujlaki"
				],
				[
					"Dévényi",
					"Dévényi"
				],
				[
					"Tarcsai",
					"Tarcsai"
				],
				[
					"Herényi",
					"Herényi"
				],
				[
					"Kocsordi",
					"Kocsordi"
				],
				[
					"Barsi",
					"Barsi"
				],
				[
					"Somlyai",
					"Somlyai"
				],
				[
					"Ecsedi",
					"Ecsedi"
				],
				[
					"Mocsolyai",
					"Mocsolyai"
				],
				[
					"Zámori",
					"Zámori"
				],
				[
					"Szalacsi",
					"Szalacsi"
				],
				[
					"Pölöskei",
					"Pölöskei"
				],
				[
					"Nyárádi",
					"Nyárádi"
				],
				[
					"Bogáti",
					"Bogáti"
				],
				[
					"Tasnádi",
					"Tasnádi"
				],
				[
					"Vecsei",
					"Vecsei"
				],
				[
					"Ladányi",
					"Ladányi"
				],
				[
					"Csákvári",
					"Csákvári"
				],
				[
					"Iszkai",
					"Iszkai"
				],
				[
					"Rimai",
					"Rimai"
				],
				[
					"Ozorai",
					"Ozorai"
				],
				[
					"Pácsonyi",
					"Pácsonyi"
				],
				[
					"Gelencsi",
					"Gelencsi"
				],
				[
					"Torbágyi",
					"Torbágyi"
				],
				[
					"Hevesdi",
					"Hevesdi"
				],
				[
					"Fajszi",
					"Fajszi"
				],
				[
					"Abonyi",
					"Abonyi"
				],
				[
					"Ebesi",
					"Ebesi"
				],
				[
					"Füzéri",
					"Füzéri"
				],
				[
					"Garadnai",
					"Garadnai"
				],
				[
					"Ivánkai",
					"Ivánkai"
				],
				[
					"Kemenesi",
					"Kemenesi"
				],
				[
					"Lápossy",
					"Lápossy"
				],
				[
					"Martonfi",
					"Martonfi"
				],
				[
					"Ormosdi",
					"Ormosdi"
				],
				[
					"Peresi",
					"Peresi"
				],
				[
					"Rábai",
					"Rábai"
				],
				[
					"Sajói",
					"Sajói"
				],
				[
					"Tiszlai",
					"Tiszlai"
				],
				[
					"Udvardi",
					"Udvardi"
				],
				[
					"Vajtai",
					"Vajtai"
				],
				[
					"Zalkai",
					"Zalkai"
				],
				[
					"Dombai",
					"Dombai"
				],
				[
					"Ecsegi",
					"Ecsegi"
				],
				[
					"Hidasi",
					"Hidasi"
				],
				[
					"Kálnoki",
					"Kálnoki"
				],
				[
					"Bercsényes",
					"Bercsényes"
				],
				[
					"Szántai",
					"Szántai"
				],
				[
					"Ternyei",
					"Ternyei"
				],
				[
					"Csobádi",
					"Csobádi"
				]
			],
			"trades": {
				"farmer": "tends fungus beds and roof moss-plots behind the stilt-houses",
				"farmHand": "an orphan or cousin taken on to haul brine-moss and turn fungus beds",
				"shepherd": "keeps the chicken-baskets slung under the stilt-houses",
				"hunter": "traps cave crabs and brine-birds along the Mere's shore",
				"fisher": "near-shore fisher in a pitched eel-hide boat, nets for cod, eel and crayfish",
				"foodTrader": "sells salted and smoked fish up the Long Salt Road",
				"botanist": "a wise grandmother who knows which fungi heal and which kill",
				"beeKeeper": "keeps a few wild-caught wax-bee skeps for candle wax to sell",
				"grocer": "keeps a lodge stall of bukkó, salt fish and fungus beer",
				"mason": "lays stone footings for pans and stilts, or patches dwarf-cut rooms",
				"carpenter": "lashes stalk into stilt-houses, walks and boat frames, no nails",
				"captain": "a hard veteran porter who leads loads or guards the walks in a raid",
				"guard": "a stilt-walk watcher with a lamp, a hook-pole and a loud voice",
				"medic": "sets bones and salts wounds at the pans, unpaid but owed",
				"artist": "hammers horse-brasses from scrap and ties boat knot-charms",
				"bartender": "keeps the beer and eel-brandy at a porters' lodge, sits in on every bargain",
				"bard": "sings carrying songs and gallop-time riding songs, knows the herd-tellings",
				"server": "a lodge child carrying eel and beer to the fire-pit",
				"director": "the old rider who stages the Last Ride telling",
				"actor": "plays the last horse and Dobos Etelka in the Last Ride telling",
				"ruler": "the csolnár, headman for as long as the boats stay lent",
				"planner": "sets the pan-boils and who fishes which water, the headman's right hand",
				"functionary": "keeps the count of lei debts and lent boats, by knots and memory",
				"servant": "a debt-tenant working off lei in an Ostravi hall",
				"noble": "a ladó, an elder who rode on the surface, heeded but still working",
				"trader": "a big-fisted haggler dealing salt and fish with dwarves and gnomes",
				"peddler": "a hátló carrying a frame of goods from toll house to toll house",
				"smelterForeman": "runs the zsómer boils, judging brine and pitch fire",
				"smelter": "stokes pitch fires and rakes salt off the iron boiling-trays",
				"brewer": "brews fungus beer and stills eel-brandy",
				"clothier": "cures eel-leather and oils fungus-cloth",
				"tailor": "cuts eel-leather coats and patches old riding coats",
				"haberdasher": "makes forehead straps, braid-cords and harness-scrap trinkets",
				"cobbler": "makes eel-hide boots greased against brine",
				"armorer": "hardens eel-leather jerkins and hide shields",
				"gaunter": "makes thick hide mitts for raking hot pans and hauling nets",
				"bowyer": "mends bought crossbows and makes fish-spears",
				"fletcher": "makes crossbow bolts and harpoon heads from scrap",
				"jeweler": "hammers fine horse-brasses for wedding gifts",
				"lapidary": "polishes salvaged glass and shell into charms",
				"glassBlower": "mends cracked lamp glass, badly but well enough",
				"mineForeman": "leads a salt-scraping or thaw-salvage crew",
				"miner": "scrapes rock salt or digs for an Ostravi debt-master",
				"blacksmith": "mends iron boiling-trays, hooks and pump parts",
				"smithApprentice": "a strapless child working the bellows at the pan forge",
				"librarian": "an elder who holds the herd-names and old bargains in memory",
				"principle": "the oldest woman who decides what the children must learn",
				"teacher": "an elder teaching nets, knots, songs and counting salt",
				"priest": "the mother at the water, who leads the dawn prayer to Viviu",
				"acolyte": "a girl or boy who carries the salt and oil for the dawn prayer",
				"scribe": "the rare Szikéri who reads lei ledgers, hired to check dwarf sums",
				"doctor": "a bonesetter-midwife whose fee is argued like any other",
				"nurse": "a grandmother nursing the sick between net-mendings",
				"domestic": "keeps a household's boat, pan and chickens while others carry",
				"bum": "an idle drinker pitied on the walks, or a grudge-exile past the last lamp",
				"enchanter": "a knot-charm tier who ties luck into boat-cord and nets, priced like any bargain and paid only if the net fills",
				"alchemist": "a brine-boiler gone clever, who stills eel-oil, pan-ash and fungus into salves and fixers, and haggles over every dose"
			},
			"places": {
				"well": "a guarded fresh seep, the household's most precious claim",
				"river": "the Mere's inflowing river, turning brine-pump wheels",
				"lake": "the brine shallows of the Ebbing Mere under the stilt-houses",
				"farm": "a fungus cavern or a ledge of fungus beds behind the pans",
				"pasture": "a hung row of chicken-baskets under the walks",
				"hunting": "shore rocks where cave crabs and brine-birds are trapped",
				"fishing": "the near-shore nets and eel-traps off the stilt-walks",
				"foodCaravan": "a line of porters carrying salt fish up the Long Salt Road",
				"garden": "moss and fungus beds on the stilt-house roofs",
				"grocery": "a lodge stall of bukkó, salt fish and beer",
				"builder": "the lashing yard where stalk is cut for stilts and boats",
				"barracks": "the lodge's frame-rack room where porters and walk-guards sleep",
				"studio": "a scrap-forge corner where horse-brasses are hammered",
				"tavern": "the porters' lodge fire-pit, where every bargain is drunk",
				"theater": "the shore by the water where songs, tellings and grudges are shouted",
				"palace": "the headman's stilt-house, with lent boats tied below",
				"estate": "an old family's cluster of stilt-houses and its own zsómer",
				"caravan": "a toll-house porters' lodge on the Long Salt Road",
				"peddlerWagon": "a porter's loaded carrying-frame",
				"bloomery": "the pans: pitch fires under iron trays boiling brine to salt",
				"brewery": "a smoky hut brewing fungus beer and stilling eel-brandy",
				"clothier": "an eel-hide curing rack and oiling tub",
				"armorer": "a hide-hardening shed",
				"bowyery": "a shed mending crossbows and fish-spears",
				"jeweler": "the brass-hammerer's bench",
				"glassBlower": "a lamp-mender's bench of salvaged glass",
				"mine": "a rock-salt scrape, or an Ostravi debt-dig",
				"smithy": "the pan forge, mending trays, hooks and pumps",
				"library": "the elders' fire, where the herd-tellings are kept by mouth",
				"school": "the net-mending walk where children learn knots and counting",
				"temple": "the water's edge at dawn, with a lamp and a salt dish",
				"scriptorium": "a corner where a hired reader checks dwarf ledgers",
				"doctor": "the bonesetter-midwife's stilt-house",
				"hospital": "a lodge back-room where the sick lie by the fire",
				"enchantery": "a stilt-house corner hung with knotted cords and horse-brasses, where charms are tied and sold for salt",
				"apothecary": "a lodge back-shelf or pan-side hut of stoppered jars, where salves and brews are measured out for salt"
			}
		},
		"corrani": {
			"men": [
				"Rhodri",
				"Gwil",
				"Cadell",
				"Iolo",
				"Emrys",
				"Owain",
				"Dafydd",
				"Gethyn",
				"Llewan",
				"Idrys",
				"Cadwy",
				"Maddoc",
				"Bedwyn",
				"Cynfael",
				"Tewdri",
				"Gwallen",
				"Hywan",
				"Rhydderyn",
				"Aeddan",
				"Llyfnor",
				"Morcan",
				"Ithel",
				"Gruffen",
				"Eifyn",
				"Dyfran",
				"Caradwy",
				"Llywen",
				"Meurin",
				"Tudyr",
				"Ednyw",
				"Hefan",
				"Ieufan",
				"Brychel",
				"Gwrion",
				"Cynwal",
				"Selyfan",
				"Rhunog",
				"Anwel",
				"Bleddor",
				"Cadfyn",
				"Einon",
				"Glynor",
				"Hwyel",
				"Iestran",
				"Llorig",
				"Madryn",
				"Nefydd",
				"Ogwal",
				"Peredwy",
				"Rhisan",
				"Sulwyn",
				"Tegwal",
				"Uchdryn",
				"Wynfael",
				"Ystwyn",
				"Bedrog",
				"Cenwal",
				"Dewyn",
				"Elfyn",
				"Ffranog",
				"Garmyn",
				"Heddwal",
				"Idwyn",
				"Llanfor",
				"Mabyn",
				"Neirin",
				"Owydd",
				"Rhodwal",
				"Siorwyn",
				"Trahael",
				"Gwyndor",
				"Elwal",
				"Caeron",
				"Bryddan",
				"Deinal",
				"Edern",
				"Ffowin",
				"Hydwal",
				"Iorwal",
				"Lleuan",
				"Medwal",
				"Rhydwen",
				"Tanog",
				"Cyndel",
				"Arwyn",
				"Gwernal"
			],
			"women": [
				"Eluned",
				"Tegan",
				"Mabli",
				"Nesta",
				"Gwenllian",
				"Angharad",
				"Heledd",
				"Elerwen",
				"Gwawrin",
				"Lleucu",
				"Morfedd",
				"Rhianwy",
				"Ceinydd",
				"Dilwen",
				"Ffionell",
				"Gwyneira",
				"Hunydd",
				"Ithwen",
				"Llinwen",
				"Mererid",
				"Neriel",
				"Ollwy",
				"Rhoswen",
				"Sionedd",
				"Tanwedd",
				"Wenna",
				"Bethal",
				"Caryth",
				"Delaith",
				"Eiriona",
				"Ffraid",
				"Glenyth",
				"Hafwedd",
				"Ifanwy",
				"Lowen",
				"Margedd",
				"Nanno",
				"Ofwen",
				"Rhiwen",
				"Siwan",
				"Tudwen",
				"Brangwy",
				"Catrys",
				"Dwynell",
				"Efannwy",
				"Gwladwen",
				"Iola",
				"Llieth",
				"Melanwy",
				"Nonwen",
				"Rhunedd",
				"Tegwedd",
				"Wenllys",
				"Aerwen",
				"Bronwy",
				"Cerwen",
				"Dyddanwy",
				"Elinwy",
				"Ffanwen",
				"Gwerful",
				"Hywedd",
				"Iwerys",
				"Llywenna",
				"Mairwen",
				"Nesyll",
				"Rhoslyn",
				"Sannan",
				"Telwen",
				"Ynyra",
				"Cadi",
				"Dyfanwy",
				"Euryth",
				"Gwenedd",
				"Hedwy",
				"Lluned",
				"Marchwen",
				"Nefwen",
				"Rhianell",
				"Seirwen",
				"Tiriel",
				"Wynnes",
				"Gwenfredd",
				"Annest",
				"Morwedd"
			],
			"families": [
				[
					"Morfa",
					"Morfa"
				],
				[
					"Cefnwy",
					"Cefnwy"
				],
				[
					"Pengallt",
					"Pengallt"
				],
				[
					"Llanerran",
					"Llanerran"
				],
				[
					"Hafodwen",
					"Hafodwen"
				],
				[
					"Tal-y-Corran",
					"Tal-y-Corran"
				],
				[
					"Glyncorran",
					"Glyncorran"
				],
				[
					"Cwmyddan",
					"Cwmyddan"
				],
				[
					"Rhosgallen",
					"Rhosgallen"
				],
				[
					"Abercorran",
					"Abercorran"
				],
				[
					"Pantyrhedd",
					"Pantyrhedd"
				],
				[
					"Maesyllan",
					"Maesyllan"
				],
				[
					"Tregwynor",
					"Tregwynor"
				],
				[
					"Carnedwy",
					"Carnedwy"
				],
				[
					"Hendrefor",
					"Hendrefor"
				],
				[
					"Nantgarwy",
					"Nantgarwy"
				],
				[
					"Ystrad-Corran",
					"Ystrad-Corran"
				],
				[
					"Dolwenna",
					"Dolwenna"
				],
				[
					"Bwlch-yr-Allt",
					"Bwlch-yr-Allt"
				],
				[
					"Llynddewy",
					"Llynddewy"
				],
				[
					"Penrhydwen",
					"Penrhydwen"
				],
				[
					"Cae-Morwal",
					"Cae-Morwal"
				],
				[
					"Talgarwen",
					"Talgarwen"
				],
				[
					"Pentrefyn",
					"Pentrefyn"
				],
				[
					"Llanwyddan",
					"Llanwyddan"
				],
				[
					"Gorsedwy",
					"Gorsedwy"
				],
				[
					"Hafod-y-Llyn",
					"Hafod-y-Llyn"
				],
				[
					"Cefn-Garreth",
					"Cefn-Garreth"
				],
				[
					"Rhydallen",
					"Rhydallen"
				],
				[
					"Blaencorran",
					"Blaencorran"
				],
				[
					"Ty-Gwyddel",
					"Ty-Gwyddel"
				],
				[
					"Maenorwy",
					"Maenorwy"
				],
				[
					"Corsyddan",
					"Corsyddan"
				],
				[
					"Llwyn-Elfed",
					"Llwyn-Elfed"
				],
				[
					"Nant-y-Ffald",
					"Nant-y-Ffald"
				],
				[
					"Bodwenydd",
					"Bodwenydd"
				],
				[
					"Penllyfnor",
					"Penllyfnor"
				],
				[
					"Caerhedyn",
					"Caerhedyn"
				],
				[
					"Glan-y-Pwll",
					"Glan-y-Pwll"
				],
				[
					"Trefallen",
					"Trefallen"
				],
				[
					"Dinas-Ywen",
					"Dinas-Ywen"
				],
				[
					"Eithinog",
					"Eithinog"
				],
				[
					"Ffald-Gwern",
					"Ffald-Gwern"
				],
				[
					"Gelli-Corran",
					"Gelli-Corran"
				],
				[
					"Henllyndd",
					"Henllyndd"
				],
				[
					"Llechwedd-Ddu",
					"Llechwedd-Ddu"
				],
				[
					"Moelwyddan",
					"Moelwyddan"
				],
				[
					"Nantmorwy",
					"Nantmorwy"
				],
				[
					"Pwll-Garnedd",
					"Pwll-Garnedd"
				],
				[
					"Rhiwgallen",
					"Rhiwgallen"
				],
				[
					"Tyddyn-Elwy",
					"Tyddyn-Elwy"
				],
				[
					"Ynys-Corran",
					"Ynys-Corran"
				],
				[
					"Allt-Wennol",
					"Allt-Wennol"
				],
				[
					"Bryngarwen",
					"Bryngarwen"
				],
				[
					"Cwm-Ffraid",
					"Cwm-Ffraid"
				],
				[
					"Dol-y-Defaid",
					"Dol-y-Defaid"
				],
				[
					"Esgair-Llyn",
					"Esgair-Llyn"
				],
				[
					"Ffynnonwy",
					"Ffynnonwy"
				],
				[
					"Garth-Idwyn",
					"Garth-Idwyn"
				],
				[
					"Hafod-Rhian",
					"Hafod-Rhian"
				],
				[
					"Llyn-Tegwal",
					"Llyn-Tegwal"
				],
				[
					"Pen-y-Ffald",
					"Pen-y-Ffald"
				]
			],
			"trades": {
				"farmer": "a woman who keeps a caddrew, growing kale, leeks, turnips, oats and beans under salvaged glass over the springs; never fungus",
				"farmHand": "a young hand who hauls spring water, patches panes and weeds the steam-house rows",
				"shepherd": "keeper of the last surface hens in the steam-houses, guarding every egg; the old title from the Vale's flocks",
				"hunter": "an ice-crew man who walks two days onto the frozen pastures to cut mutton from sheep that froze thirty-one years ago",
				"fisher": "a man who nets the small pale fish of the Greywater pools with old Vale lines",
				"foodTrader": "a Stair hauler who buys smoked fish from the Ebbing Mere and carries it up, pretending not to know who caught it",
				"botanist": "a seed-keeper who saves surface seed, grows the herbs worth their weight in salt, and decides who is clean enough to buy",
				"beeKeeper": "the candle-keeper, who trades below for beeswax and tends a few dark-bred hives in a steam-house corner to work the bean flowers, and is grumbled at for it",
				"grocer": "a ledge-stall keeper on the Stair selling leek-and-fish broth, eggs and dried herbs by the pinch",
				"mason": "a dry-stone waller who mends the old Vale farmhouse walls, the spring channels and the ridge graves",
				"carpenter": "a worker of prennach, true timber cut from the frozen dead's houses; scorns stalk and mends tools until they are more mend than tool",
				"captain": "the leader of an ice crew or a hauling party up the Stair, answerable to the ledge-warden",
				"guard": "a ledge-watch on the Stair who searches those going up and keeps fungus and thaw crews off the Corrani ledges",
				"medic": "a herb-wife or herb-man who sets bones and treats frostbite on the ice crews",
				"artist": "a quilter who embroiders sunrises over named Vale hills so the dark-born will know them",
				"bartender": "keeper of the cup-house on the Stair, who sells spring water at ten pinches and oat-beer only at weddings",
				"bard": "a teller and lap-harpist who gives a sunrise word for word and plays a family's timber harp",
				"server": "a girl or boy who carries cups and broth at the cup-house or the council table",
				"director": "the choir-leader who sets the parts of the waking hymns and dreaming songs",
				"actor": "a choir singer or a young teller performing the tellings at feasts",
				"ruler": "a Gwelan, an elder who saw the sun and proved it by telling a sunrise before the council",
				"planner": "the reckoner who lays out steam-house rows, seed shares and the order of who eats first",
				"functionary": "a council-trusted office-holder: the well-keeper, the oil steward who rations lamp oil, or the ledge-warden",
				"servant": "a poor cousin who lives in a Gwelan's household and works for food and a place by the fire",
				"noble": "an old Vale farm family whose name is still told and whose eldest sits on the council",
				"trader": "a Corrani dealer who sells eggs and seed to clean mouths and buys oil and glass below, counting in pinches while paid in lei",
				"peddler": "a pack-carrier who walks the ledges with thread, needles, gold collar-thread and lamp wicks on their back",
				"smelterForeman": "the elder who decides which old surface iron is worth reheating and which is beyond saving",
				"smelter": "a worker who reheats scrap surface iron over oil fire; no Corrani smelts new ore",
				"brewer": "the one household that malts a little oat-beer for weddings, when the oats allow",
				"clothier": "a spinner who cards fleece stripped from the frozen flocks and spins wool by hand",
				"tailor": "a seamstress who patches old surface coats into new ones and sews every collar's gold line",
				"haberdasher": "a felter who makes and stiffens the elders' broad-brimmed sun hats and unpicks and resews the sun's thread",
				"cobbler": "a mender of old surface boots, resoling them with felted wool and salvaged leather",
				"armorer": "a maker of quilted wool jacks and mender of the few old surface mail shirts for the ice crews",
				"gaunter": "a knitter of thick wool mittens and fleece-lined gloves for ice-cutting",
				"bowyer": "a maker of timber crossbows and slings for the ledge-watch",
				"fletcher": "a maker of crossbow bolts from prennach splinters and scrap iron",
				"jeweler": "a keepsake-maker who carves pledges from old timber and bits of Vale silver for weddings",
				"lapidary": "a cutter of glass shards for the eyes of the dead and of small panes from broken glass",
				"glassBlower": "a glazier who recuts and reseats salvaged panes in the steam-houses; the one who tries to melt cullet is watched with hope",
				"mineForeman": "the leader of a salvage cut, choosing which snowed-under Vale house to open and what may be taken with a word",
				"miner": "a salvage-digger who cuts down through snow into abandoned Vale farmhouses for timber, iron and glass",
				"blacksmith": "a smith who mends old surface iron tools and hoist hooks over an oil-fired forge",
				"smithApprentice": "a dark-born youth working the bellows and learning to mend iron",
				"librarian": "the keeper of the Vale's few carried books and the copied tellings",
				"principle": "the eldest teller, who decides which sunrises the children must learn",
				"teacher": "an elder who teaches children the tellings word for word, and their letters",
				"priest": "a Hope-keeper or Mercy-keeper, an elder who tends a shrine and leads the waking hymn and dreaming song",
				"acolyte": "a young shrine-helper who keeps the shrine lamp pointed upward and ashes brows when told",
				"scribe": "a copier of tellings, farm names and family lines onto precious surface paper",
				"doctor": "the elder healer with surface learning, who keeps the herb store and the sickroom",
				"nurse": "a sickroom tender who feeds the ill on broth and the rare egg",
				"domestic": "a household worker keeping the hearth, the keepsake shelf and the one feast candle",
				"bum": "a hungry Corrani sleeping on a Stair ledge who says 'I've eaten' too lightly, or a cast-out family's last member",
				"enchanter": "a sun-keeper who prays gold sun-magic into a pane, a lamp or a keepsake, singing the waking hymn over it; the council trusts only this magic, and moon or deep workings are never done under a Corrani roof",
				"alchemist": "a herb-wife or herb-man who brews tinctures, salves and frost-draughts from steam-house herbs, spring water and oil; no fungus ever goes into the pot"
			},
			"places": {
				"well": "a hand-pump over the springs in Greywater, or the guarded cistern on the Stair's upper ledge",
				"river": "the stone channels that carry hot spring water through the steam-houses",
				"lake": "the Greywater pools, warm and shrinking as the springs cool",
				"farm": "a caddrew, a timber-framed steam-house glazed with salvaged glass over the springs",
				"pasture": "a hen-run in a warm steam-house, or the old frozen sheep pastures far out on the ice",
				"hunting": "the far ice pastures where crews cut frozen mutton from the old flocks",
				"fishing": "a netting ledge at the edge of the Greywater pools",
				"foodCaravan": "a hauling party carrying smoked Mere fish and oil up the Stair on their backs",
				"garden": "herb boxes under scraps of glass, and turf-roof beds where the springs' warmth reaches",
				"grocery": "a ledge-stall on the Stair selling broth, eggs and herbs by the pinch",
				"builder": "a waller's and timber yard of stacked prennach beams and dressed Vale stone",
				"barracks": "the ledge-warden's post on the Stair, a timber-propped lean-to commanding the way up",
				"studio": "a quilting room in an old farmhouse, where sunrise quilts are stretched and stitched",
				"tavern": "the cup-house on the Stair, where the first cup is poured and water is sold",
				"theater": "the singing cave on the Stair or the council house floor, where the choir sings and the elders tell",
				"palace": "the council house in Greywater, lit by its two gnomish steam lamps, and the council's sealed cave-room on the highest ledge with the Stair's only door",
				"estate": "an old Vale farmhouse still held whole by a Gwelan's family, with its own steam-house",
				"caravan": "a Corrani trading party going down to the Ebbing Mere or the Ostravi roads for oil and glass",
				"peddlerWagon": "a peddler's back-frame of thread, wicks and oddments carried along the ledges; no wheels",
				"bloomery": "an oil-fired hearth where old surface iron is reheated; no ore is smelted",
				"brewery": "the one farmhouse kitchen where oat-beer is malted for weddings",
				"clothier": "a spinning room in a farmhouse, full of frozen-flock fleece and hand looms",
				"armorer": "a corner of the smithy where quilted wool jacks and old mail are mended",
				"bowyery": "a timber-worker's bench making crossbows and slings for the ledge-watch",
				"jeweler": "a keepsake-carver's bench by a farmhouse window, working timber and Vale silver",
				"glassBlower": "the glazier's shed by the steam-houses, where every pane is recut and reseated, and a small furnace that seldom works",
				"mine": "a salvage cut down through the snow into an abandoned Vale farmhouse, taken from with a word",
				"smithy": "a stone shed where old surface iron is mended over an oil-fired forge",
				"library": "a chest of carried Vale books and copied tellings kept in the council house",
				"school": "the telling-hearth, where an elder teaches children sunrises word for word",
				"temple": "a small shrine to Hope or to Mercy, its lamps pointed upward, where the hymns are sung at each wind",
				"scriptorium": "a table under the council's steam lamps where tellings and farm names are copied",
				"doctor": "the healer's farmhouse, hung with drying herbs from the steam-houses",
				"hospital": "a sickroom in the warmest steam-house, among the leeks and the hens",
				"enchantery": "a small shrine-side bench in Greywater where a sun-keeper blesses panes, lamps and keepsakes with gold, its work lit by a lamp pointed upward",
				"apothecary": "a farmhouse room hung with drying steam-house herbs, where salves and frost-draughts are brewed and sold by the pinch, with no fungus on any shelf"
			}
		},
		"drofnung": {
			"men": [
				"Hrötti",
				"Gnöggur",
				"Skrölli",
				"Urtki",
				"Bjölkur",
				"Drummi",
				"Hnöddi",
				"Kraddi",
				"Þrömbi",
				"Göttur",
				"Hrakki",
				"Snoddi",
				"Vöddur",
				"Röddli",
				"Glumpur",
				"Skröggi",
				"Öttki",
				"Bröddi",
				"Hnúggur",
				"Fjölki",
				"Grúmsi",
				"Þöggur",
				"Klötti",
				"Stúnki",
				"Dröggi",
				"Hjöddi",
				"Gnýrri",
				"Urðki",
				"Kröllur",
				"Sköffi",
				"Brúddi",
				"Hröggvi",
				"Gúddri",
				"Þjölli",
				"Mussli",
				"Ýkri",
				"Snorrki",
				"Hvöddi",
				"Grönki",
				"Báldi",
				"Kúfli",
				"Dröppi",
				"Ölmi",
				"Hrumsi",
				"Skjöggur",
				"Þvörri",
				"Gnúddi",
				"Bjarðki",
				"Hnúski",
				"Vöskri",
				"Rúddur",
				"Snæggi",
				"Klúmpi",
				"Fröddi",
				"Ökki",
				"Hjúrri",
				"Glöddi",
				"Þrúmi",
				"Skúddi",
				"Hrafki",
				"Brölli",
				"Gummri",
				"Sprökki",
				"Dúnri",
				"Urgi",
				"Knöddur",
				"Tröggi",
				"Hnýpi",
				"Skvöddi",
				"Ýrkur",
				"Gröppi",
				"Bjúfi",
				"Stöggur",
				"Hrjóði",
				"Völkri",
				"Klaffi",
				"Þúrri",
				"Grumbi",
				"Skrúggi",
				"Dröllur",
				"Hnaggi",
				"Ottli",
				"Búrfi",
				"Gljúbbi",
				"Röddur"
			],
			"women": [
				"Hyrtla",
				"Vöddra",
				"Skjölla",
				"Gnýfa",
				"Krúmpa",
				"Örsa",
				"Bjöddra",
				"Drymja",
				"Hrönkla",
				"Fjöggra",
				"Snúfa",
				"Urtla",
				"Þöddra",
				"Glýpa",
				"Hnöffa",
				"Krödda",
				"Skrumpa",
				"Vöxla",
				"Grömpa",
				"Ýrla",
				"Hjúffa",
				"Dröttla",
				"Ösra",
				"Brúmma",
				"Sköffra",
				"Þrumla",
				"Gnúffa",
				"Hrölla",
				"Stöbba",
				"Klöbbra",
				"Röggla",
				"Snöffla",
				"Glumma",
				"Hryffla",
				"Ömbla",
				"Frödda",
				"Dúfla",
				"Gúrpa",
				"Bröska",
				"Hnýla",
				"Skjúfa",
				"Þjóbba",
				"Úrka",
				"Kvörpa",
				"Gröddla",
				"Hvíffa",
				"Mörfla",
				"Snöldra",
				"Tröffa",
				"Ylvra",
				"Bjúmma",
				"Hrubba",
				"Dröffa",
				"Skrýna",
				"Örnla",
				"Glöppa",
				"Þúbbla",
				"Kúrla",
				"Vörsa",
				"Hjöddra",
				"Grumla",
				"Strúfa",
				"Ýdda",
				"Bröttla",
				"Gnöllra",
				"Hrafla",
				"Sköbba",
				"Úrsla",
				"Dörsla",
				"Kröffla",
				"Fjúmma",
				"Snýrta",
				"Gjölla",
				"Hnöbbra",
				"Vúdda",
				"Þrösla",
				"Rúmpa",
				"Ösfa",
				"Glúrka",
				"Brýfa",
				"Hryndla",
				"Skumla",
				"Ukkra"
			],
			"families": [
				[
					"Hyrtlulingur",
					"Hyrtlulingur"
				],
				[
					"Vöddrulingur",
					"Vöddrulingur"
				],
				[
					"Skjöllulingur",
					"Skjöllulingur"
				],
				[
					"Gnýfulingur",
					"Gnýfulingur"
				],
				[
					"Krúmpulingur",
					"Krúmpulingur"
				],
				[
					"Örsulingur",
					"Örsulingur"
				],
				[
					"Bjöddrulingur",
					"Bjöddrulingur"
				],
				[
					"Drymjulingur",
					"Drymjulingur"
				],
				[
					"Hrönklulingur",
					"Hrönklulingur"
				],
				[
					"Fjöggrulingur",
					"Fjöggrulingur"
				],
				[
					"Snúfulingur",
					"Snúfulingur"
				],
				[
					"Urtlulingur",
					"Urtlulingur"
				],
				[
					"Þöddrulingur",
					"Þöddrulingur"
				],
				[
					"Glýpulingur",
					"Glýpulingur"
				],
				[
					"Hnöffulingur",
					"Hnöffulingur"
				],
				[
					"Kröddulingur",
					"Kröddulingur"
				],
				[
					"Skrumpulingur",
					"Skrumpulingur"
				],
				[
					"Vöxlulingur",
					"Vöxlulingur"
				],
				[
					"Grömpulingur",
					"Grömpulingur"
				],
				[
					"Ýrlulingur",
					"Ýrlulingur"
				],
				[
					"Hjúffulingur",
					"Hjúffulingur"
				],
				[
					"Dröttlulingur",
					"Dröttlulingur"
				],
				[
					"Ösrulingur",
					"Ösrulingur"
				],
				[
					"Brúmmulingur",
					"Brúmmulingur"
				],
				[
					"Sköffrulingur",
					"Sköffrulingur"
				],
				[
					"Þrumlulingur",
					"Þrumlulingur"
				],
				[
					"Gnúffulingur",
					"Gnúffulingur"
				],
				[
					"Hröllulingur",
					"Hröllulingur"
				],
				[
					"Stöbbulingur",
					"Stöbbulingur"
				],
				[
					"Klöbbrulingur",
					"Klöbbrulingur"
				],
				[
					"Rögglulingur",
					"Rögglulingur"
				],
				[
					"Snöfflulingur",
					"Snöfflulingur"
				],
				[
					"Glummulingur",
					"Glummulingur"
				],
				[
					"Hryfflulingur",
					"Hryfflulingur"
				],
				[
					"Ömblulingur",
					"Ömblulingur"
				],
				[
					"Fröddulingur",
					"Fröddulingur"
				],
				[
					"Dúflulingur",
					"Dúflulingur"
				],
				[
					"Gúrpulingur",
					"Gúrpulingur"
				],
				[
					"Bröskulingur",
					"Bröskulingur"
				],
				[
					"Hnýlulingur",
					"Hnýlulingur"
				],
				[
					"Skjúfulingur",
					"Skjúfulingur"
				],
				[
					"Kvörpulingur",
					"Kvörpulingur"
				],
				[
					"Gröddlulingur",
					"Gröddlulingur"
				],
				[
					"Mörflulingur",
					"Mörflulingur"
				],
				[
					"Snöldrulingur",
					"Snöldrulingur"
				],
				[
					"Tröffulingur",
					"Tröffulingur"
				],
				[
					"Ylvrulingur",
					"Ylvrulingur"
				],
				[
					"Hrubbulingur",
					"Hrubbulingur"
				],
				[
					"Örnlulingur",
					"Örnlulingur"
				],
				[
					"Kúrlulingur",
					"Kúrlulingur"
				],
				[
					"Hyllulingur",
					"Hyllulingur"
				],
				[
					"Vörsulingur",
					"Vörsulingur"
				],
				[
					"Strúfulingur",
					"Strúfulingur"
				],
				[
					"Glúrkulingur",
					"Glúrkulingur"
				],
				[
					"Þrumgjöll",
					"Þrumgjöll"
				],
				[
					"Gnoðrumb",
					"Gnoðrumb"
				],
				[
					"Hlýmsgjöð",
					"Hlýmsgjöð"
				],
				[
					"Vörkulsdröm",
					"Vörkulsdröm"
				],
				[
					"Þjölmhrunn",
					"Þjölmhrunn"
				],
				[
					"Djúbbskröð",
					"Djúbbskröð"
				],
				[
					"Ómhrötta",
					"Ómhrötta"
				],
				[
					"Krúðgjöl",
					"Krúðgjöl"
				],
				[
					"Snýfaldrumb",
					"Snýfaldrumb"
				],
				[
					"Hröddvæð",
					"Hröddvæð"
				],
				[
					"Gúmbrunn",
					"Gúmbrunn"
				]
			],
			"trades": {
				"farmer": "a spore-spitter, who spits fungus spores onto good damp rock and never tills or plants in rows",
				"farmHand": "a pup or captive who gathers wild fungus by hand where it grows",
				"shepherd": "keeps raided chickens in lashed stalk pens until the clan eats them",
				"hunter": "a pack-hunter who brings down cave game with thrown stones, teeth and bare hands",
				"fisher": "a tickler, who takes fish, crayfish and eels by hand from cold pools or stuns them with a thrown stone",
				"foodTrader": "a raid-carrier who swaps seized food and fish between clans for licked sölts",
				"botanist": "a fungus-finder who knows by taste and glow which wild caps feed, heal or kill",
				"beeKeeper": "robs wild blue-striped bee nests bare-handed for wax and honey, and wears the stings proudly",
				"grocer": "keeps a found stone hollow of fungus and seared fish to swap for sölts",
				"mason": "a stone-heaper, who piles stones the Sleeper has dropped into Squall-breaks without shaping one",
				"carpenter": "a stalk-snapper, who breaks off mushroom stalk and lashes it with sinew into screens and pen-fences",
				"captain": "the breaker, a commoner named raid-leader by the priests for one raid, until it comes home",
				"guard": "a hand-watcher at the warren mouth who stares at strangers' hands and strips them of every shaped thing",
				"medic": "an aunt who chews moss into poultices and sets bones by hand",
				"artist": "a clay-painter who paints with fingers and wet clay where the drips will wash it clean",
				"bartender": "keeps the svepgrautur basin, a found stone hollow of fermented mash",
				"bard": "a drummer of beats, warnings and sleep-songs on hide and ringing rock",
				"server": "a pup who carries food from hand to hand, since guests are fed from the host's own hand",
				"director": "leads the clan's rough unison singing and the Long Drum",
				"actor": "a mimic who plays out raids and diggers' foolishness for the clan between drums",
				"ruler": "the eldest Ómvaki, the priest who has kept a crystal longest and so speaks first",
				"planner": "a priest's ear who listens to the rock for where to sleep, which pools to hold and where to raid",
				"functionary": "a tally-drummer who keeps count of broken tools, licked debts and ransoms and beats them on the great drum",
				"servant": "a caged captive made to carry, fetch and drum, never to dig",
				"noble": "a lesser Ómvaki, taken up when a worm answered, never again counted among the common",
				"trader": "a go-between who carries salt-stones and ransoms between clans and outsiders, often with the Open Hands porters",
				"peddler": "a wanderer with a hide sack of found things: sharp stones, salt, bone, worm-skin",
				"smelterForeman": "keeper of the trophy wall, who decides where each broken tool is hung and whose name is drummed over it",
				"smelter": "a breaker who snaps and crushes captured metal tools for the trophy wall, melting nothing",
				"brewer": "chews and spits fungus into a stone hollow to ferment the svepgrautur",
				"clothier": "a hide-chewer who softens skins with teeth for hip-wraps and drumheads",
				"tailor": "a knotter who ties hides and worm-skin together with chewed sinew, never needle or thread",
				"haberdasher": "a stripe-mixer who gathers clay and ochre from stream-beds for clan and litter stripes",
				"cobbler": "a foot-tender who picks stones and splinters out of bare soles and salves them, since no goblin wears boots",
				"armorer": "wraps raiders in layered chewed hide and tunnel-worm skin",
				"gaunter": "binds raiders' knuckles in knotted sinew for fist-fighting",
				"bowyer": "knots slings from chewed sinew for throwing stones",
				"fletcher": "picks and sorts the best throwing stones from stream-beds, found round, never chipped",
				"jeweler": "strings saw-teeth, pup teeth and worm-teeth on sinew cords for raiders",
				"lapidary": "a salt-finder who gathers salt-stones from brine seeps and drying pools and licks them true",
				"glassBlower": "a smasher of captured glass and lenses, since glass holds the hated sun",
				"enchanter": "a stone-hider, who seeks the earth's own gifts such as hiding in the rock",
				"mineForeman": "a cave-finder who leads the search for untouched caves whose ceilings ring",
				"miner": "a seep-tender who gathers weeping oil and burning fire where they lie, cutting nothing",
				"blacksmith": "a tool-breaker who smashes captured iron picks and saws on the breaking rock",
				"smithApprentice": "a pup who carries broken tools from the breaking rock to the trophy wall",
				"librarian": "a rememberer who keeps the clan's histories as drummed beats in their head",
				"principle": "the eldest aunt over the litter-pens",
				"teacher": "an aunt who teaches pups the beats, the Ways and which stones were found",
				"priest": "an Ómvaki, an echo-waker, crystal at the throat, who rules, judges and drums",
				"acolyte": "a commoner who drums alone in the worm-trails hoping a worm will answer",
				"scribe": "a drum-relay, who carries messages by beat from rock to rock, since nothing is written",
				"doctor": "a priest who judges sickness by drum and silence and sends the sick to sleep by the shrine",
				"nurse": "an aunt in the warm pens tending nursing mothers and litters",
				"alchemist": "a brewer of fungus draughts and seep-poisons, praying to Pyutra",
				"domestic": "a commoner who tends the sleeping niches and the found fire in its stone bowl",
				"bum": "a long-lasted old commoner whispered to be stealing life, or a cast-off who drums too little"
			},
			"places": {
				"well": "a fresh pool held by the clan, and fought over",
				"river": "an underground stream for tickling fish, and a ward demons will not cross",
				"lake": "a still pool or a brine seep where salt-stones dry",
				"farm": "a stretch of damp rock spat with fungus spores",
				"pasture": "a stalk pen of raided chickens",
				"hunting": "the worm-trails and wild caves where the packs hunt",
				"fishing": "a cold tickling pool",
				"foodCaravan": "a raid party coming home laden with food",
				"garden": "a wild fungus patch, never rowed or tilled",
				"grocery": "a found stone hollow of food traded for sölts",
				"builder": "a pile of fallen stones and snapped stalk ready for windbreaks",
				"barracks": "the raiders' ledge near the warren mouth",
				"studio": "a wet clay wall where the drips wash paintings away",
				"tavern": "the mash cave, round the svepgrautur basin",
				"theater": "a ringing chamber where the clan sings together",
				"palace": "the crystal shrine where the priests sit in its sickly shine",
				"estate": "a priest's own niches, deep and far from the commoners",
				"caravan": "the Open Hands porters' resting place outside the warren mouth",
				"peddlerWagon": "a hide sack on a wanderer's back",
				"bloomery": "the trophy wall of snapped picks, saws and buckles",
				"brewery": "the chewing-hollow where fungus-mash ferments",
				"clothier": "the hide-chewing ledge",
				"armorer": "a hide and worm-skin store",
				"bowyery": "a sling-knotting nook",
				"jeweler": "a tooth-stringing ledge",
				"glassBlower": "the rock where captured glass is smashed",
				"enchantery": "a hiding-crack where the earth's gifts are sought",
				"mine": "an oil or salt seep worked bare-handed, never cut",
				"smithy": "the breaking rock where captured tools are smashed",
				"library": "the drum cave where the clan's histories are beaten out",
				"school": "the drum floor of the litter-pens",
				"temple": "the dynhol cave, the clan's great ringing drum-rock",
				"scriptorium": "a drum-relay ledge where messages are beaten on",
				"doctor": "the niche beside the crystal shrine where the sick are laid",
				"apothecary": "a cache of healing caps and fungus draughts",
				"hospital": "the warm pens where aunts tend mothers and litters"
			}
		},
		"ostravi": {
			"men": [
				"Grigor",
				"Toma",
				"Vasilie",
				"Codrin",
				"Iosif",
				"Marcu",
				"Radu",
				"Doru",
				"Mihnea",
				"Tudor",
				"Ilie",
				"Dragomir",
				"Vlaicu",
				"Neagu",
				"Bogdan",
				"Costin",
				"Sorin",
				"Horia",
				"Petru",
				"Pavel",
				"Matei",
				"Andrei",
				"Silviu",
				"Viorel",
				"Zaharia",
				"Gavril",
				"Simion",
				"Oprea",
				"Preda",
				"Stoian",
				"Dumitru",
				"Nistor",
				"Nicoara",
				"Aurel",
				"Ilarion",
				"Danciu",
				"Calin",
				"Mircea",
				"Petrache",
				"Sava",
				"Tanase",
				"Mitrut",
				"Iancu",
				"Dobre",
				"Costache",
				"Gheorghe",
				"Teofil",
				"Varlaam",
				"Ilies",
				"Mirel",
				"Codres",
				"Vasoru",
				"Grigeș",
				"Radomir",
				"Stoica",
				"Nedelcu",
				"Voicu",
				"Moise",
				"Ivascu",
				"Drăgan",
				"Ganea",
				"Pârvu",
				"Socol",
				"Tatu",
				"Pătru",
				"Ilvan",
				"Tudrin",
				"Marcoș",
				"Iorel",
				"Velcu",
				"Drăgoi",
				"Hrisan",
				"Zosim",
				"Anghel",
				"Simeș",
				"Coman",
				"Stroe",
				"Arsenie",
				"Dinu",
				"Gelu",
				"Horea",
				"Voinea",
				"Lazăr",
				"Rădoi",
				"Iorga",
				"Cozma",
				"Vintilă",
				"Bratu"
			],
			"women": [
				"Ilinca",
				"Voica",
				"Sanda",
				"Rada",
				"Despina",
				"Ruxa",
				"Floarea",
				"Anica",
				"Maricica",
				"Tudora",
				"Vetuța",
				"Zamfira",
				"Stanca",
				"Dochița",
				"Safta",
				"Smaranda",
				"Paraschiva",
				"Irina",
				"Ioana",
				"Marioara",
				"Aurica",
				"Catrina",
				"Domnica",
				"Elisaveta",
				"Frăsina",
				"Gherghina",
				"Ileana",
				"Lenuța",
				"Neaga",
				"Oana",
				"Profira",
				"Reveica",
				"Sevastița",
				"Tinca",
				"Varvara",
				"Zoița",
				"Ancuța",
				"Anastasia",
				"Bălașa",
				"Chiajna",
				"Dafina",
				"Ecaterina",
				"Fevronia",
				"Gafița",
				"Ilisafta",
				"Joița",
				"Măriuca",
				"Nastasia",
				"Petra",
				"Rodica",
				"Saveta",
				"Todora",
				"Veta",
				"Zinca",
				"Anisia",
				"Călina",
				"Dobrița",
				"Ghenia",
				"Ilva",
				"Liuba",
				"Nedelia",
				"Oprița",
				"Radița",
				"Stoiana",
				"Tudorița",
				"Vasilca",
				"Voichița",
				"Zamfirița",
				"Codrina",
				"Grigora",
				"Iosifa",
				"Mihnița",
				"Radomira",
				"Despa",
				"Ruxandra",
				"Ilinuța",
				"Sandița",
				"Voicuța",
				"Anuța",
				"Florica",
				"Mitra",
				"Tecla",
				"Agafia",
				"Axinia",
				"Casiana",
				"Evdochia",
				"Filofteia",
				"Iuliana"
			],
			"families": [
				[
					"Grigorescu",
					"Grigorescu"
				],
				[
					"Tomescu",
					"Tomescu"
				],
				[
					"Vasilescu",
					"Vasilescu"
				],
				[
					"Codrinescu",
					"Codrinescu"
				],
				[
					"Iosifescu",
					"Iosifescu"
				],
				[
					"Marcescu",
					"Marcescu"
				],
				[
					"Radescu",
					"Radescu"
				],
				[
					"Dorescu",
					"Dorescu"
				],
				[
					"Mihnescu",
					"Mihnescu"
				],
				[
					"Tudorescu",
					"Tudorescu"
				],
				[
					"Iliescu",
					"Iliescu"
				],
				[
					"Ilincescu",
					"Ilincescu"
				],
				[
					"Voicescu",
					"Voicescu"
				],
				[
					"Sandescu",
					"Sandescu"
				],
				[
					"Despinescu",
					"Despinescu"
				],
				[
					"Ruxescu",
					"Ruxescu"
				],
				[
					"Floarescu",
					"Floarescu"
				],
				[
					"Anicescu",
					"Anicescu"
				],
				[
					"Zamfirescu",
					"Zamfirescu"
				],
				[
					"Vetescu",
					"Vetescu"
				],
				[
					"Dragomirescu",
					"Dragomirescu"
				],
				[
					"Vlaicescu",
					"Vlaicescu"
				],
				[
					"Neagescu",
					"Neagescu"
				],
				[
					"Costinescu",
					"Costinescu"
				],
				[
					"Sorinescu",
					"Sorinescu"
				],
				[
					"Horescu",
					"Horescu"
				],
				[
					"Petrescu",
					"Petrescu"
				],
				[
					"Pavelescu",
					"Pavelescu"
				],
				[
					"Mateescu",
					"Mateescu"
				],
				[
					"Gavrilescu",
					"Gavrilescu"
				],
				[
					"Simionescu",
					"Simionescu"
				],
				[
					"Oprescu",
					"Oprescu"
				],
				[
					"Predescu",
					"Predescu"
				],
				[
					"Stoianescu",
					"Stoianescu"
				],
				[
					"Nistorescu",
					"Nistorescu"
				],
				[
					"Mircescu",
					"Mircescu"
				],
				[
					"Savescu",
					"Savescu"
				],
				[
					"Tanasescu",
					"Tanasescu"
				],
				[
					"Iancescu",
					"Iancescu"
				],
				[
					"Dobrescu",
					"Dobrescu"
				],
				[
					"Ilarionescu",
					"Ilarionescu"
				],
				[
					"Zaharescu",
					"Zaharescu"
				],
				[
					"Velcescu",
					"Velcescu"
				],
				[
					"Comanescu",
					"Comanescu"
				],
				[
					"Stroescu",
					"Stroescu"
				],
				[
					"Arsenescu",
					"Arsenescu"
				],
				[
					"Smarandescu",
					"Smarandescu"
				],
				[
					"Saftescu",
					"Saftescu"
				],
				[
					"Sarepit",
					"Sarepit"
				],
				[
					"Lowseam",
					"Lowseam"
				],
				[
					"Blackshaft",
					"Blackshaft"
				],
				[
					"Coldvein",
					"Coldvein"
				],
				[
					"Deepsump",
					"Deepsump"
				],
				[
					"Ashgallery",
					"Ashgallery"
				],
				[
					"Longdrop",
					"Longdrop"
				],
				[
					"Ironfloor",
					"Ironfloor"
				],
				[
					"Brinecut",
					"Brinecut"
				],
				[
					"Emberfloor",
					"Emberfloor"
				],
				[
					"Slagway",
					"Slagway"
				],
				[
					"Hollowlode",
					"Hollowlode"
				],
				[
					"Tallyrow",
					"Tallyrow"
				],
				[
					"Narrowseam",
					"Narrowseam"
				],
				[
					"Weepingshaft",
					"Weepingshaft"
				],
				[
					"Ninefathom",
					"Ninefathom"
				],
				[
					"Saltcrook",
					"Saltcrook"
				],
				[
					"Dimseam",
					"Dimseam"
				],
				[
					"Firstcut",
					"Firstcut"
				],
				[
					"Grimstair",
					"Grimstair"
				]
			],
			"trades": {
				"farmer": "debt-tenant working the fungus caverns outside the inner gate: grey-cap, pillar-stalk, red brack",
				"farmHand": "newer debt-tenant hauling spawn-mulch and picking caps, credited 3 lei a day",
				"shepherd": "keeper of the pale cave-hog pens and the outer halls' chickens",
				"hunter": "dwarf who stalks cave game and warped vermin in the old galleries with crossbow and pick",
				"fisher": "cistern-keeper raising blind white fish and eels in cut-stone tanks fed by brine streams",
				"foodTrader": "buyer of Mere crayfish by the basket and green leaves by the handful, sold on at the weigh-counter",
				"botanist": "tender of spawn stock and the rare lamp-lit leaf bed, who knows which brack is bitter enough",
				"beeKeeper": "keeper of the dark-adapted blue-striped bees in the old galleries, for honey and candle wax",
				"grocer": "weigh-counter keeper selling pesmar, salt-fish and meal at the hall's own rate",
				"mason": "stonecutter dressing living rock square and true; the first craft of the Free Halls",
				"carpenter": "the rare dwarf or tenant who works stalk, and only outside the inner gate: lean-tos, crates, ladders",
				"captain": "leader of a party down the hidden road to bring the enslaved home; or a vamar holding a gate",
				"guard": "gate-watch dwarf with pick and crossbow, posted under the clopar's bells",
				"medic": "bone-setter of the digging face, who knows crush wounds and pit-lung",
				"artist": "face-carver of the tunnel mouths and cutter of monument doorways",
				"bartender": "toll-house keeper pouring thin mushroom beer and selling loft beds on Squall nights",
				"bard": "bell-ringer and leader of humming in parts and counting work-chants",
				"server": "tenant carrying pesmar and beer at the toll-house counter",
				"director": "clopar, the bell-warden, who keeps the hall's tuned chord and sounds its signals",
				"actor": "name-reader who speaks the pit-dead aloud at the Walking Out and at burials",
				"ruler": "masar, a seat-holder at the hall's table, kept there by a freed one living free",
				"planner": "gallery-reckoner laying out new cuts, sound tunnels and bell-sprung drop-gates",
				"functionary": "weigh-clerk or toll-clerk counting lei and keeping debt-tenants' ledgers to the letter",
				"servant": "debt-tenant working off the debt of entry in a dwarven household's outer rooms",
				"noble": "one of the old who walked out themselves, revered without any title or badge",
				"trader": "Ostravi salt-dealer moving lei and goods along the Long Salt Road by pack beast",
				"peddler": "tenant or freed one walking the toll houses with a pack of needles, wax and pesmar",
				"smelterForeman": "master of an oil-fired furnace, judging the iron by the colour of the steady flame",
				"smelter": "furnace hand feeding ore and naphtha, minding the bloom",
				"brewer": "brewer of mushroom beer, thin for every day and thick for funerals",
				"clothier": "felter of fungus-cloth in grey, rust and slate",
				"tailor": "cutter of close digging clothes and hoods from felt and hog leather",
				"haberdasher": "maker of braid-cords and line-knots that tell a pit, and toll-masters' bell cords",
				"cobbler": "maker of iron-nailed hog-leather boots for the face",
				"armorer": "maker of iron-studded aprons, caps and plate for gate-watch and rescue parties",
				"gaunter": "maker of hog-leather digging gloves, cut short so the wrist stays bare",
				"bowyer": "maker of iron crossbows, the gate-watch's weapon and the traps' trigger-bows",
				"fletcher": "maker of crossbow bolts with iron heads",
				"jeweler": "die-cutter of the leiu stamp and caster of small tuned bells; never jewellery, which is vulgar",
				"lapidary": "finder and keeper of uncut shrine stones, cleaning them and never cutting them",
				"glassBlower": "rare maker of lamp-glass for the iron lamp cages; most good glass is bought",
				"enchanter": "worker of magic whose terms are known, binding it into locks and bells; watched closely",
				"mineForeman": "face-master of a salt or iron working, deciding where to cut and who goes",
				"miner": "free digger at the salt mountain or the iron seam, earning 4 lei a day",
				"blacksmith": "forger of iron bars, hinges, pump fittings and picks, never chains or manacles",
				"smithApprentice": "young dwarf or freed one learning the forge, not yet gone down",
				"librarian": "keeper of the hall's records: contracts, debts, and the accounts copied from the old",
				"principle": "head of a corridor's counting room, chosen by the table",
				"teacher": "corridor elder teaching children to count, keep silent and listen",
				"priest": "gem-keeper, chosen by the table, who keeps the shrine stone and the account for the Sleeper",
				"acolyte": "helper at a gem shrine, cleaning niches and fetching the account books",
				"scribe": "wall-cutter copying the old ones' memories and new deaths onto the name-walls",
				"doctor": "healer who tends the freed ones newly home, watched anxiously by their seat-holders",
				"nurse": "sickroom tender in the transa-chambers and the freed ones' lodging",
				"alchemist": "brewer of salves, salt-cures and naphtha blends, trusted only so far as the recipe is known",
				"domestic": "keeper of a hearth-room and transa-chamber, often a freed one or a tenant",
				"bum": "tenant fallen out of work, sleeping in the outer galleries against the sealed doors"
			},
			"places": {
				"well": "a fresh spring held behind an iron door and a bell-lock",
				"river": "a brine stream turning water wheels for pumps and salt-presses",
				"lake": "a cut-stone fish cistern, or the Ebbing Mere's salt shore",
				"farm": "a fungus cavern outside the inner gate, worked by debt-tenants",
				"pasture": "stone pens of pale cave-hogs and the outer halls' chicken runs",
				"hunting": "the old galleries beyond the halls, where cave game and warped vermin run",
				"fishing": "the cisterns and brine channels where blind fish and eels are netted",
				"foodCaravan": "a pack-beast train of crayfish baskets and pesmar on the Long Salt Road",
				"garden": "a lamp-lit bed of green leaves, so rare a leaf is saved for a guest",
				"grocery": "a weigh-counter selling pesmar, salt-fish and meal",
				"builder": "a stonecutters' yard of picks, wedges and squared blocks",
				"barracks": "the gate-watch room beside the bell-ropes and drop-gate levers",
				"studio": "a carvers' hall where faces and name-stones are cut",
				"tavern": "a toll house: counter, thin beer, pesmar, and a loft for Squall nights",
				"theater": "a sound tunnel or bell-hall where name-readings and work-chants are sung",
				"palace": "the hall's table room, a long stone slab with a seat for each masar",
				"estate": "a rescuer's corridor, its hearth-rooms full of freed ones bearing the rescuer's name",
				"caravan": "a pack-beast train of salt discs along the Long Salt Road, tolled at every gate",
				"peddlerWagon": "a peddler's pack beast and folding stall at a toll house; there are no wagons",
				"bloomery": "an oil-fired iron furnace burning a steady, pale naphtha flame",
				"brewery": "a stone vault of mushroom-beer vats",
				"clothier": "a felting room for fungus-cloth and a leather bench for hog hide",
				"armorer": "a forge-room making studded aprons, caps and plate",
				"bowyery": "a crossbow-maker's bench of iron prods and trigger-springs",
				"jeweler": "the salt-disc press and die room, where every leiu is stamped with the hall's bell",
				"glassBlower": "a small furnace making lamp-glass; most fine glass is bought from gnomes",
				"enchantery": "a sealed workroom for magic whose terms are known, under a seat-holder's eye",
				"mine": "the salt mountain's workings, or an iron seam cut square",
				"smithy": "an oil-fired forge for bars, hinges, pumps and picks; no chain is ever made",
				"library": "the record vault of contracts, debts and the old ones' accounts",
				"school": "a corridor counting room where children learn numbers and silence",
				"temple": "a gem shrine: an uncut stone in a niche, sat before in transa",
				"scriptorium": "the name-wall gallery, where memories and deaths are cut into stone",
				"doctor": "a bone-setter's room near the digging face",
				"apothecary": "a salve-and-salt-cure shop behind the weigh-counter",
				"hospital": "the freed ones' lodging and sickroom, dim and quiet, tended by anxious seat-holders"
			}
		},
		"myeongol": {
			"men": [
				"Minbo",
				"Jaeil",
				"Taegil",
				"Gyeom",
				"Hyeonso",
				"Dahan",
				"Wonbae",
				"Chulgi",
				"Seobin",
				"Jaeryeon",
				"Gwanho",
				"Doyul",
				"Hwanseok",
				"Taemun",
				"Yeongbo",
				"Chaeseok",
				"Gyuhan",
				"Sanghwi",
				"Inbo",
				"Junseol",
				"Mugyeol",
				"Pyeonggil",
				"Haebin",
				"Okbae",
				"Sihyeon",
				"Baekgil",
				"Ryeongho",
				"Gilhwan",
				"Dongwi",
				"Hyeongbo",
				"Jeolmin",
				"Taeyun",
				"Wolgu",
				"Chanseol",
				"Gyeongdo",
				"Yunbae",
				"Seokhwi",
				"Bomun",
				"Dalgyeom",
				"Hoyul",
				"Jinbae",
				"Myeonggu",
				"Pilseo",
				"Heuigil",
				"Rangbo",
				"Tobae",
				"Yeonsik",
				"Gamhyeon",
				"Daeul",
				"Hwigeol",
				"Inchul",
				"Jangbo",
				"Kyeolmin",
				"Muhwan",
				"Nobae",
				"Ohgil",
				"Pyeongjun",
				"Sangyeol",
				"Taebo",
				"Ubin",
				"Wonseok",
				"Yeolgu",
				"Chaebo",
				"Doyeon",
				"Geumbae",
				"Hyeonbo",
				"Ilgyeom",
				"Jeonghwi",
				"Seungbo",
				"Taeheon",
				"Yongbae",
				"Gisu",
				"Hwalbo",
				"Jungwon",
				"Pyeolmin",
				"Ryuseo",
				"Sobae",
				"Tagyeom",
				"Ugil",
				"Wonhyeok",
				"Yeongseo",
				"Chungbo",
				"Dabin",
				"Gwangil",
				"Haejun",
				"Igyeol"
			],
			"women": [
				"Sojin",
				"Haeru",
				"Seoyul",
				"Bora",
				"Yeonhwa",
				"Mirae",
				"Ilsun",
				"Dahye",
				"Hyeyul",
				"Seori",
				"Jiwol",
				"Nayeon",
				"Chaeun",
				"Boyeong",
				"Ahrin",
				"Eunsol",
				"Gayul",
				"Haewon",
				"Jaehee",
				"Minseo",
				"Ohyeon",
				"Rahee",
				"Soyeol",
				"Taeri",
				"Yuhwa",
				"Wolhee",
				"Daeun",
				"Hanbi",
				"Insol",
				"Jinae",
				"Mihyang",
				"Okhee",
				"Purae",
				"Ryeohwa",
				"Sehwa",
				"Uyeon",
				"Yeseul",
				"Bomi",
				"Chaesol",
				"Dayun",
				"Eunbi",
				"Hayul",
				"Hyeonji",
				"Jowon",
				"Kyurin",
				"Mayeon",
				"Naeul",
				"Ohui",
				"Riyeon",
				"Seunghwa",
				"Tahee",
				"Ujin",
				"Wonhui",
				"Yeonsu",
				"Biru",
				"Dohye",
				"Gaeun",
				"Hwaseul",
				"Ijeong",
				"Jeongsol",
				"Mirin",
				"Nayul",
				"Seolha",
				"Taeyeon",
				"Ahyeon",
				"Boseul",
				"Chaewol",
				"Eunhwa",
				"Haesol",
				"Inhwa",
				"Jiryeong",
				"Mohye",
				"Pyeori",
				"Seohyang",
				"Yeori",
				"Gyuhee",
				"Hwarin",
				"Sunae",
				"Wolsun",
				"Dalhye",
				"Ryehwa",
				"Saeyun",
				"Doran",
				"Hyangi"
			],
			"families": [
				[
					"Baek",
					"Baek"
				],
				[
					"Ryu",
					"Ryu"
				],
				[
					"Seo",
					"Seo"
				],
				[
					"Gang",
					"Gang"
				],
				[
					"Ho",
					"Ho"
				],
				[
					"Do",
					"Do"
				],
				[
					"Pyo",
					"Pyo"
				],
				[
					"Jin",
					"Jin"
				],
				[
					"Hwan",
					"Hwan"
				],
				[
					"Gyeol",
					"Gyeol"
				],
				[
					"So",
					"So"
				],
				[
					"Tak",
					"Tak"
				],
				[
					"Yeom",
					"Yeom"
				],
				[
					"Byeon",
					"Byeon"
				],
				[
					"Cheon",
					"Cheon"
				],
				[
					"Dang",
					"Dang"
				],
				[
					"Eom",
					"Eom"
				],
				[
					"Gil",
					"Gil"
				],
				[
					"Gung",
					"Gung"
				],
				[
					"Haek",
					"Haek"
				],
				[
					"Hyeon",
					"Hyeon"
				],
				[
					"Jeom",
					"Jeom"
				],
				[
					"Kyeong",
					"Kyeong"
				],
				[
					"Myeon",
					"Myeon"
				],
				[
					"No",
					"No"
				],
				[
					"Ok",
					"Ok"
				],
				[
					"Pung",
					"Pung"
				],
				[
					"Rim",
					"Rim"
				],
				[
					"Saeng",
					"Saeng"
				],
				[
					"Seon",
					"Seon"
				],
				[
					"Tae",
					"Tae"
				],
				[
					"Ul",
					"Ul"
				],
				[
					"Wol",
					"Wol"
				],
				[
					"Yeok",
					"Yeok"
				],
				[
					"Bung",
					"Bung"
				],
				[
					"Chae",
					"Chae"
				],
				[
					"Gwak",
					"Gwak"
				],
				[
					"Jae",
					"Jae"
				],
				[
					"Kwan",
					"Kwan"
				],
				[
					"Paeng",
					"Paeng"
				],
				[
					"Ruk",
					"Ruk"
				],
				[
					"Seok",
					"Seok"
				],
				[
					"Yun",
					"Yun"
				],
				[
					"Wan",
					"Wan"
				],
				[
					"Daek",
					"Daek"
				],
				[
					"Gok",
					"Gok"
				],
				[
					"Jung",
					"Jung"
				],
				[
					"Maek",
					"Maek"
				],
				[
					"Pil",
					"Pil"
				],
				[
					"Rae",
					"Rae"
				],
				[
					"Tam",
					"Tam"
				],
				[
					"Yeo",
					"Yeo"
				],
				[
					"Chung",
					"Chung"
				],
				[
					"Hun",
					"Hun"
				],
				[
					"Joo",
					"Joo"
				],
				[
					"Kyu",
					"Kyu"
				],
				[
					"Pae",
					"Pae"
				],
				[
					"Ryeom",
					"Ryeom"
				],
				[
					"Sik",
					"Sik"
				],
				[
					"Tun",
					"Tun"
				],
				[
					"Ung",
					"Ung"
				],
				[
					"Hyeok",
					"Hyeok"
				],
				[
					"Gyun",
					"Gyun"
				],
				[
					"Myo",
					"Myo"
				],
				[
					"Ban",
					"Ban"
				]
			],
			"trades": {
				"farmer": "a workshop gnome tending the fungus beds on the warm lower terraces",
				"farmHand": "a hired hand of another people hauling compost and steam-trays on the terraces",
				"shepherd": "keeps teolbo hogs at the capstans and chickens in warm coops on the pipe-runs",
				"hunter": "a trapper setting spring-snares for cave game in the tunnels beyond the sluices",
				"fisher": "keeps crayfish and blind eels in the warm condensate tanks",
				"foodTrader": "buys smoked fish from the Ebbing Mere and sells tolmi and dried fungus down the pipes",
				"botanist": "breeds new fungus strains and coaxes bitter-leaf, pale cress and white bean under steam light",
				"beeKeeper": "keeps dark-adapted bees in warm hive-boxes for candle wax and seal grease",
				"grocer": "keeps the dry-stores of fungus cake, beans and salted eel, sold by weight",
				"mason": "cuts and fits stone for terrace walls and boiler footings",
				"carpenter": "works stalk, only for scaffolds and crates, and never near a seal",
				"captain": "the chief sluice warden, who holds the gate and walks the sluices at Squall",
				"guard": "a sluice warden or gate-warden with a lever-pike, watching hands and seals",
				"medic": "a scald-dresser kept by the boiler halls for burns and crushed fingers",
				"artist": "an engraver of fine patterns inside valve-covers, where only inspectors look",
				"bartender": "keeps a water-house on the warm pipe, pouring distilled water and fungus spirit",
				"bard": "a chimney-tuner who keeps the town's chord true and sings the Squall songs",
				"server": "a hired hand carrying tolmi and water cups in a water-house",
				"director": "the feast-master who chooses which machine's manual is read and who reads it",
				"actor": "a reciter who reads long machine manuals aloud at feasts",
				"ruler": "the Hwagong, master of the great boiler, who speaks first in council",
				"planner": "a draughtsman drawing machines and terrace works for the council to fault",
				"functionary": "a weigh-house clerk filling, crimping and stamping jaeun and keeping the ledgers",
				"servant": "a hired hand of another people paid by the day for heavy work",
				"noble": "one of the Unfaulted, a councillor holding a seat by a machine no one could fault",
				"trader": "a workshop's seller of lamps and lock-work, who also buys iron, brass and glass",
				"peddler": "a wandering mender past sixty-four, mending and selling springs along the roads",
				"smelterForeman": "master of the scrap foundry, judging Ohwan salvage and bought iron",
				"smelter": "melts scrap brass and iron in vent-heated crucibles",
				"brewer": "distills fungus spirit in a sealed still, for feasts only",
				"clothier": "sells oiled leather and felted fungus-fibre by the length",
				"tailor": "cuts close-fitting work clothes with nothing loose to catch a gear",
				"haberdasher": "makes many-pocketed tool aprons, straps and hinged lens frames",
				"cobbler": "makes and mends oiled boots soled against hot plate",
				"armorer": "makes riveted plate guards and scald-hoods for sluice wardens",
				"gaunter": "makes heat-gloves for boiler work, taken off before every handshake",
				"bowyer": "builds spring-crossbows and wound bolt-throwers for the gates",
				"fletcher": "turns iron bolts for the spring-crossbows",
				"jeweler": "makes the brass thumb-rings that mark each passed machine",
				"lapidary": "grinds lenses for glasses and lamps, and cuts solar crystal for fuel",
				"glassBlower": "mends and reshapes bought green glass for steam lamps, resenting the Glass Shore",
				"enchanter": "a crystal-fitter who sets solar crystal as fuel in sealed housings, and explains every part",
				"mineForeman": "leads a salvage crew into Ohwan's halls and keeps the haul honest for the weigh-house",
				"miner": "a salvage-digger stripping dead cities, or a hand cutting stone and clay",
				"blacksmith": "forges valves, levers and fittings at a steam-hammer",
				"smithApprentice": "an apprentice at the steam-hammer, bound for years and paid in learning",
				"librarian": "keeper of the manual hall and the glass cases of unfinished machines",
				"principle": "the master of apprentices, who judges when a mend has run a full year",
				"teacher": "an old maker teaching a workshop's apprentices the script and the trade",
				"priest": "a Yunmok, an oil reader pouring vent-oil into a white dish to read the Boiler's will",
				"acolyte": "a reader's apprentice who draws the oil and keeps the dishes spotless",
				"scribe": "copies manuals in the compact angular script and writes marriage terms",
				"doctor": "a body-mender who treats a patient as a machine to inspect and repair",
				"nurse": "tends the sick on the warm pipe, keeping their water cup full",
				"alchemist": "refines vent-oil and mixes seal compounds and greases",
				"domestic": "a hired hand keeping a workshop's lofts and steam pots",
				"bum": "a broken-down hand by the scrap heap, or a gnome whose failure was seen"
			},
			"places": {
				"well": "a distiller house turning brine to drinking water at the cost of fuel",
				"river": "a flooded ooze-sluice channel kept running at the gate",
				"lake": "a condensate cistern or a brine pool feeding the distillers",
				"farm": "a warm lower terrace of fungus beds over the vent",
				"pasture": "teolbo pens at the capstans and chicken coops on the pipe-runs",
				"hunting": "snare-runs in the tunnels beyond the sluices",
				"fishing": "warm condensate tanks of crayfish and blind eels",
				"foodCaravan": "a pack-hog train bringing smoked fish from the Ebbing Mere",
				"garden": "an upper terrace of bitter-leaf, cress and white bean under steam light",
				"grocery": "a dry-store selling fungus cake, beans and salted eel by weight",
				"builder": "a plate-and-rivet yard by the scrap heap",
				"barracks": "the sluice wardens' gatehouse at the head of the approach tunnel",
				"studio": "an engraver's bench for valve-covers and name-plates",
				"tavern": "a water-house on the warm pipe, serving distilled water and fungus spirit",
				"theater": "the feast hall where manuals are read aloud under the tuned chimneys",
				"palace": "the council hall of the Unfaulted beside the great boiler",
				"estate": "an old great workshop of many benches, its first machine still running",
				"caravan": "a trade train of pack-hogs on the piped tunnels between the Works",
				"peddlerWagon": "a wandering mender's pack of tools and springs",
				"bloomery": "a vent-heated scrap foundry remelting salvage and bought iron",
				"brewery": "a sealed still for fungus spirit, kept far from any seal",
				"clothier": "a leather and fungus-felt shop",
				"armorer": "a plate-guard and scald-hood workshop",
				"bowyery": "a spring-crossbow and bolt-thrower workshop",
				"jeweler": "a thumb-ring and fine brass workshop",
				"glassBlower": "a lens-grinding and lamp-glass mending shop",
				"enchantery": "a crystal-fitter's shop where solar crystal is cut and sealed as fuel",
				"mine": "a salvage dig in a dead city's halls, or a stone cut",
				"smithy": "a steam-hammer forge for valves, levers and fittings",
				"library": "the manual hall, with glass cases of unfinished machines",
				"school": "an apprentice hall of benches",
				"temple": "the oil readers' room at the vent, with white dishes and a seep",
				"scriptorium": "a copy-room where manuals and marriage terms are written",
				"doctor": "a body-mender's bench room",
				"apothecary": "an oil-refiner's shop of greases, seal compounds and remedies",
				"hospital": "a warm-pipe sickroom by the boiler halls"
			}
		},
		"stillwater": {
			"men": [
				"Veli",
				"Ilmari",
				"Kalle",
				"Aarvo",
				"Eelo",
				"Haanu",
				"Ilkko",
				"Joosa",
				"Kaapo",
				"Laari",
				"Mikku",
				"Nuuvo",
				"Ollo",
				"Paavu",
				"Raamo",
				"Sakkeri",
				"Tahvi",
				"Uoti",
				"Valto",
				"Veikku",
				"Arkko",
				"Eskel",
				"Hekki",
				"Isko",
				"Jaakki",
				"Kauno",
				"Lassu",
				"Matvo",
				"Niivo",
				"Ossuli",
				"Pekko",
				"Rihto",
				"Santti",
				"Teppu",
				"Unnu",
				"Vesko",
				"Aatvo",
				"Elkku",
				"Hiskko",
				"Ilppo",
				"Jalvo",
				"Kostu",
				"Laukko",
				"Mauvo",
				"Nikku",
				"Oltto",
				"Pauvo",
				"Reiku",
				"Sulvo",
				"Tuovo",
				"Urkko",
				"Vehto",
				"Askku",
				"Emppu",
				"Harvo",
				"Ilvo",
				"Jouvo",
				"Kimmu",
				"Lehko",
				"Mairo",
				"Neevo",
				"Oivu",
				"Pirtu",
				"Rauvo",
				"Seevo",
				"Taavu",
				"Uunu",
				"Vilppo",
				"Aimu",
				"Erkku",
				"Hilvo",
				"Ivvo",
				"Jussu",
				"Kaarvo",
				"Lennu",
				"Mattu",
				"Nooki",
				"Orvo",
				"Perkko",
				"Raiku",
				"Saavu",
				"Tenhu",
				"Unkko",
				"Vaarni",
				"Allu",
				"Heivo"
			],
			"women": [
				"Aino",
				"Sirkka",
				"Ilta",
				"Aili",
				"Eevi",
				"Hilppa",
				"Iiri",
				"Jaana",
				"Kaisu",
				"Leeni",
				"Maaru",
				"Niina",
				"Oili",
				"Pirva",
				"Raila",
				"Saini",
				"Tyyra",
				"Ulla",
				"Vaanu",
				"Aalli",
				"Elvi",
				"Helkka",
				"Inkki",
				"Jooli",
				"Kerva",
				"Liisu",
				"Maila",
				"Noora",
				"Orvi",
				"Peeli",
				"Rinna",
				"Senni",
				"Tiini",
				"Unni",
				"Veeli",
				"Aada",
				"Eila",
				"Hanni",
				"Ilppa",
				"Jertta",
				"Kaarli",
				"Loona",
				"Mirkka",
				"Nelli",
				"Oona",
				"Piia",
				"Riia",
				"Siilu",
				"Tuuva",
				"Uuna",
				"Veeni",
				"Aune",
				"Elsu",
				"Hertta",
				"Irmi",
				"Jonna",
				"Kaimu",
				"Laila",
				"Meeri",
				"Nuuli",
				"Ossa",
				"Pirta",
				"Reeta",
				"Saara",
				"Tellu",
				"Uppa",
				"Vaini",
				"Aija",
				"Eini",
				"Hellu",
				"Ivvi",
				"Jaali",
				"Kiira",
				"Lummi",
				"Merri",
				"Neevi",
				"Oskka",
				"Pauni",
				"Raimi",
				"Siva",
				"Taari",
				"Uilla",
				"Vaula",
				"Ailu",
				"Eela",
				"Hyyti",
				"Inni"
			],
			"families": [
				[
					"Uppola",
					"Uppola"
				],
				[
					"Kalvala",
					"Kalvala"
				],
				[
					"Syvänen",
					"Syvänen"
				],
				[
					"Ahvola",
					"Ahvola"
				],
				[
					"Ervola",
					"Ervola"
				],
				[
					"Hiikala",
					"Hiikala"
				],
				[
					"Ilppola",
					"Ilppola"
				],
				[
					"Jaavela",
					"Jaavela"
				],
				[
					"Kaarvio",
					"Kaarvio"
				],
				[
					"Keuvola",
					"Keuvola"
				],
				[
					"Laakkia",
					"Laakkia"
				],
				[
					"Lummela",
					"Lummela"
				],
				[
					"Maavio",
					"Maavio"
				],
				[
					"Niivala",
					"Niivala"
				],
				[
					"Olkkola",
					"Olkkola"
				],
				[
					"Paavio",
					"Paavio"
				],
				[
					"Raamela",
					"Raamela"
				],
				[
					"Saarvela",
					"Saarvela"
				],
				[
					"Tahkala",
					"Tahkala"
				],
				[
					"Uuttila",
					"Uuttila"
				],
				[
					"Vaarnio",
					"Vaarnio"
				],
				[
					"Ahkonen",
					"Ahkonen"
				],
				[
					"Ervänen",
					"Ervänen"
				],
				[
					"Hilvänen",
					"Hilvänen"
				],
				[
					"Ilvonen",
					"Ilvonen"
				],
				[
					"Jaaskonen",
					"Jaaskonen"
				],
				[
					"Kauvonen",
					"Kauvonen"
				],
				[
					"Lehvänen",
					"Lehvänen"
				],
				[
					"Maironen",
					"Maironen"
				],
				[
					"Nuuvonen",
					"Nuuvonen"
				],
				[
					"Orvanen",
					"Orvanen"
				],
				[
					"Pirvonen",
					"Pirvonen"
				],
				[
					"Raiskonen",
					"Raiskonen"
				],
				[
					"Sammela",
					"Sammela"
				],
				[
					"Teppola",
					"Teppola"
				],
				[
					"Ulkkonen",
					"Ulkkonen"
				],
				[
					"Vehtola",
					"Vehtola"
				],
				[
					"Aalvio",
					"Aalvio"
				],
				[
					"Eelonen",
					"Eelonen"
				],
				[
					"Harvola",
					"Harvola"
				],
				[
					"Iivalo",
					"Iivalo"
				],
				[
					"Joovanen",
					"Joovanen"
				],
				[
					"Kiivala",
					"Kiivala"
				],
				[
					"Laskio",
					"Laskio"
				],
				[
					"Meeltola",
					"Meeltola"
				],
				[
					"Noukkala",
					"Noukkala"
				],
				[
					"Ovvala",
					"Ovvala"
				],
				[
					"Peevola",
					"Peevola"
				],
				[
					"Riikala",
					"Riikala"
				],
				[
					"Sulvola",
					"Sulvola"
				],
				[
					"Tuovinen",
					"Tuovinen"
				],
				[
					"Untola",
					"Untola"
				],
				[
					"Viiskala",
					"Viiskala"
				],
				[
					"Aatsola",
					"Aatsola"
				],
				[
					"Haakkio",
					"Haakkio"
				],
				[
					"Kurvela",
					"Kurvela"
				],
				[
					"Lavvonen",
					"Lavvonen"
				],
				[
					"Maarvela",
					"Maarvela"
				],
				[
					"Paarvio",
					"Paarvio"
				],
				[
					"Reikkola",
					"Reikkola"
				],
				[
					"Seevänen",
					"Seevänen"
				],
				[
					"Taavela",
					"Taavela"
				],
				[
					"Uhkola",
					"Uhkola"
				],
				[
					"Veikkola",
					"Veikkola"
				],
				[
					"Arvela",
					"Arvela"
				],
				[
					"Keivola",
					"Keivola"
				],
				[
					"Huuvala",
					"Huuvala"
				],
				[
					"Jyrvänen",
					"Jyrvänen"
				],
				[
					"Kovvala",
					"Kovvala"
				],
				[
					"Mellänen",
					"Mellänen"
				],
				[
					"Näävälä",
					"Näävälä"
				],
				[
					"Rytvola",
					"Rytvola"
				],
				[
					"Säävälä",
					"Säävälä"
				],
				[
					"Tuuvio",
					"Tuuvio"
				],
				[
					"Yrvola",
					"Yrvola"
				]
			],
			"trades": {
				"farmer": "tends fungus on floating rafts in the still shallows",
				"farmHand": "poles and turns the fungus rafts, scrapes brine-moss",
				"shepherd": "keeps the few bought chickens in stilt coops, quietly shamed for it",
				"hunter": "snares cave game along the shore with cord traps",
				"fisher": "works the eel weirs and crayfish pots from muffled boats",
				"foodTrader": "rows smoked eel across to the one Ostravi salt-pan keeper",
				"botanist": "grows brine-moss and coaxes pale shoots by the seep-light",
				"beeKeeper": "keeps blue-striped cave bees in the founders' stone walls, for burial wicks",
				"grocer": "keeps a household's eel smokes and moss cakes, given out by its eldest woman",
				"mason": "sets stone seep-wells and hoods, cuts burial weights",
				"carpenter": "builds stilts, walkways and sluice-boards of stalk",
				"captain": "a boat-master, named by the Eldest to lead the boats",
				"guard": "a channel tender, soot on the brow, watching the wade-in",
				"medic": "a grandmother who binds wounds and boils brine poultices",
				"artist": "a knotter of lineage cords and message knots",
				"bartender": "the seep-house woman who ladles hot brine broth to guests",
				"bard": "a singer of the low rounds on the water, silences and all",
				"server": "a young Kin carrying broth and moss cakes at the seep",
				"director": "the elder who leads the rounds on the Lighting Down",
				"actor": "a voice in the rounds, or a reciter of lineage cords on rest days",
				"ruler": "the Eldest, keeper of the first seep, with the white cord",
				"planner": "the channel-master who decides where the brine is cut",
				"functionary": "a tender who witnesses salt knots untied between cords",
				"servant": "a married-in husband or child fetching drip-water and oil",
				"noble": "the heir with the white cord, and the first seep's household",
				"trader": "a Kin who deals with outsiders on the outer bank, saying little",
				"peddler": "a lone boat working the Mere's edges with eel and cord",
				"smelterForeman": "oversees the Pitch-rendering for boat-sealing",
				"smelter": "boils down Pitch in clay pots to seal hulls and hides",
				"brewer": "brews sour moss ale and the hot brine broth",
				"clothier": "keeps the household's store of cured eel-skin",
				"tailor": "sews close-fitting oiled eel-skin hoods and suits",
				"haberdasher": "twists salt-cords and the soot-dark cords of tenders",
				"cobbler": "makes soft eel-skin wading boots",
				"armorer": "layers hardened eel-skin into channel coats",
				"gaunter": "sews oiled eel-skin weir gloves",
				"bowyer": "makes eel spears and stalk spear-throwers",
				"fletcher": "files bone barbs for spears and weir hooks",
				"jeweler": "makes cord-beads of bone and shell, never metal",
				"lapidary": "polishes shore stones for burial weights",
				"glassBlower": "fits rare bought Ostravi glass chips into seep-hood peepholes",
				"enchanter": "an old woman who knots wards against the Squall into cords",
				"mineForeman": "leads the digging of a new brine channel",
				"miner": "a channel-digger with a stone or stalk spade",
				"blacksmith": "cold-mends bought Ostravi iron: hooks, spade edges",
				"smithApprentice": "files rust from bought iron and fetches oil",
				"librarian": "keeper of the lineage cords in the long cord hall",
				"principle": "the eldest knotter, who teaches the reading of cords",
				"teacher": "a grandmother teaching knots and silence by the seep",
				"priest": "a seep tender who keeps a fire alight",
				"acolyte": "a young Kin learning to tend, carrying the ember-pot",
				"scribe": "a knotter who ties records in cord, for nothing is written",
				"doctor": "the grandmother everyone asks, by her seep",
				"nurse": "a woman sitting watch by the sick with broth and brine",
				"alchemist": "a tender who blends Naphtha and moss-tinder for ember-pots",
				"domestic": "keeps a stilt-house's seep hooded and its walkway swept",
				"bum": "a Kin cut from the lineage cord, or a latecomer on the outer bank"
			},
			"places": {
				"well": "a roof-drip cistern, or the sweet spring behind the first hamlet",
				"river": "a dug brine channel that keeps the oozes off",
				"lake": "the Ebbing Mere, its deep still middle where the dead are sunk",
				"farm": "floating fungus rafts moored in the still shallows",
				"pasture": "a stilt coop of bought chickens, kept out of sight",
				"hunting": "cord snare-runs along the shore rocks",
				"fishing": "an eel weir across a channel mouth",
				"foodCaravan": "the eel boat bound for the Ostravi salt-pan",
				"garden": "brine-moss frames hung on the walkways",
				"grocery": "a household's smoke-loft of eel and moss cakes",
				"builder": "the stalk-yard where stilts and sluice-boards are cut",
				"barracks": "the tenders' hooded watch-hut at the channel mouth",
				"studio": "a dim knotting room by a seep",
				"tavern": "the broth seat in a seep-house, facing away from the fire",
				"theater": "the open water where the rounds are sung",
				"palace": "the first seep's founder house of low stone",
				"estate": "a large old seep-house with a long salt-cord",
				"caravan": "the landing where the Ostravi salt-boat ties up",
				"peddlerWagon": "a lone trading boat at the outer bank",
				"bloomery": "the Pitch-rendering pit on the outer bank",
				"brewery": "the broth and moss-ale kettles over a seep",
				"clothier": "the skin-curing racks over the brine",
				"armorer": "a shed where eel-skin coats are layered and hardened",
				"bowyery": "a spear-maker's bench on the walkway",
				"jeweler": "a bead-maker's corner at a seep",
				"glassBlower": "the hood-fitter's bench where bought glass is set",
				"enchantery": "an old woman's ward-knotting nook",
				"mine": "a channel being dug, or the shore stone-pit",
				"smithy": "the cold-mending bench for bought iron",
				"library": "the long cord hall where lineage cords hang",
				"school": "a grandmother's seat by the seep",
				"temple": "the first seep under its stone hood",
				"scriptorium": "the knot-house where records are tied",
				"doctor": "the grandmother's seep-side",
				"apothecary": "a shelf of brine poultices and moss salves",
				"hospital": "a sick-house on stilts, apart from the others"
			}
		},
		"amberWoken": {
			"men": [
				"Halvor",
				"Joran",
				"Esben",
				"Mogens",
				"Torben",
				"Aksel",
				"Arvid",
				"Asger",
				"Bendt",
				"Bertel",
				"Carsten",
				"Didrik",
				"Eggert",
				"Ejvind",
				"Eskil",
				"Folmer",
				"Frode",
				"Gunder",
				"Helge",
				"Henning",
				"Holger",
				"Iver",
				"Jeppe",
				"Jesper",
				"Kasper",
				"Kjeld",
				"Knud",
				"Lauge",
				"Laurids",
				"Leif",
				"Malte",
				"Mads",
				"Morten",
				"Niels",
				"Oluf",
				"Ove",
				"Palle",
				"Peder",
				"Poul",
				"Rasmus",
				"Regner",
				"Sejer",
				"Severin",
				"Sigvald",
				"Sune",
				"Svend",
				"Thorkil",
				"Ulrik",
				"Valdemar",
				"Viggo",
				"Villads",
				"Aage",
				"Ejner",
				"Erling",
				"Evald",
				"Gregers",
				"Hartvig",
				"Hemming",
				"Jens",
				"Joakim",
				"Kresten",
				"Mikkel",
				"Preben",
				"Sophus",
				"Troels",
				"Tønnes",
				"Ditlev",
				"Elof",
				"Herluf",
				"Ingvar",
				"Mattis",
				"Ottar",
				"Tyge",
				"Ubbe",
				"Vermund",
				"Aslak",
				"Haldor",
				"Hjalte",
				"Ketil",
				"Torvald",
				"Brodde",
				"Jørn",
				"Gotfred",
				"Ansgar",
				"Bastian",
				"Eilert",
				"Absalon",
				"Nikolaj",
				"Tormod"
			],
			"women": [
				"Sigrid",
				"Ebba",
				"Ylva",
				"Abelone",
				"Agnete",
				"Asta",
				"Bodil",
				"Birthe",
				"Dagmar",
				"Dorte",
				"Elin",
				"Gudrun",
				"Gunhild",
				"Hedvig",
				"Herdis",
				"Inger",
				"Ingeborg",
				"Jytte",
				"Karen",
				"Kirsten",
				"Lene",
				"Lisbet",
				"Malene",
				"Margrethe",
				"Mette",
				"Nanna",
				"Oda",
				"Ragna",
				"Rigmor",
				"Runa",
				"Sofie",
				"Thyra",
				"Tove",
				"Trine",
				"Ulla",
				"Valborg",
				"Vibeke",
				"Åse",
				"Alvilda",
				"Benedikte",
				"Bolette",
				"Cecilie",
				"Ditte",
				"Eline",
				"Estrid",
				"Frederikke",
				"Gyda",
				"Hanne",
				"Hilda",
				"Ida",
				"Inge",
				"Jonna",
				"Kamma",
				"Karna",
				"Magda",
				"Maren",
				"Merete",
				"Ninna",
				"Petra",
				"Ranveig",
				"Rikke",
				"Sidsel",
				"Stine",
				"Svanhild",
				"Tora",
				"Ulrikke",
				"Vigga",
				"Birgitte",
				"Christence",
				"Elsebeth",
				"Gertrud",
				"Gunver",
				"Helga",
				"Johanne",
				"Karin",
				"Kristine",
				"Marthe",
				"Nille",
				"Ragnhild",
				"Torborg",
				"Unna",
				"Ingrid",
				"Yrsa",
				"Dorthea",
				"Asfrid",
				"Jorunn",
				"Bothild",
				"Gjertrud",
				"Ottilia"
			],
			"families": [
				[
					"Brandt",
					"Brandt"
				],
				[
					"Skibsted",
					"Skibsted"
				],
				[
					"Pennehus",
					"Pennehus"
				],
				[
					"Ravnsholt",
					"Ravnsholt"
				],
				[
					"Kjærulf",
					"Kjærulf"
				],
				[
					"Bækgaard",
					"Bækgaard"
				],
				[
					"Lindvig",
					"Lindvig"
				],
				[
					"Saltorp",
					"Saltorp"
				],
				[
					"Fjeldsø",
					"Fjeldsø"
				],
				[
					"Hammerich",
					"Hammerich"
				],
				[
					"Rosenvinge",
					"Rosenvinge"
				],
				[
					"Sehested",
					"Sehested"
				],
				[
					"Ambrohus",
					"Ambrohus"
				],
				[
					"Strandvig",
					"Strandvig"
				],
				[
					"Kjeldsted",
					"Kjeldsted"
				],
				[
					"Vennerup",
					"Vennerup"
				],
				[
					"Halsted",
					"Halsted"
				],
				[
					"Tornholt",
					"Tornholt"
				],
				[
					"Glarbo",
					"Glarbo"
				],
				[
					"Lerdrup",
					"Lerdrup"
				],
				[
					"Holmsted",
					"Holmsted"
				],
				[
					"Bryggevad",
					"Bryggevad"
				],
				[
					"Sandrup",
					"Sandrup"
				],
				[
					"Ravnkilde",
					"Ravnkilde"
				],
				[
					"Engsted",
					"Engsted"
				],
				[
					"Toldbo",
					"Toldbo"
				],
				[
					"Fyrholt",
					"Fyrholt"
				],
				[
					"Mølsted",
					"Mølsted"
				],
				[
					"Kragelund",
					"Kragelund"
				],
				[
					"Hvidsted",
					"Hvidsted"
				],
				[
					"Gravsholt",
					"Gravsholt"
				],
				[
					"Lyngbo",
					"Lyngbo"
				],
				[
					"Bundgaard",
					"Bundgaard"
				],
				[
					"Hesselberg",
					"Hesselberg"
				],
				[
					"Kirkstrup",
					"Kirkstrup"
				],
				[
					"Ankerhus",
					"Ankerhus"
				],
				[
					"Bøgvad",
					"Bøgvad"
				],
				[
					"Skærbo",
					"Skærbo"
				],
				[
					"Trangsted",
					"Trangsted"
				],
				[
					"Rinkenæs",
					"Rinkenæs"
				],
				[
					"Sundvad",
					"Sundvad"
				],
				[
					"Østerholt",
					"Østerholt"
				],
				[
					"Fogedsted",
					"Fogedsted"
				],
				[
					"Lystrup",
					"Lystrup"
				],
				[
					"Sejrup",
					"Sejrup"
				],
				[
					"Tårnholt",
					"Tårnholt"
				],
				[
					"Torbensen",
					"Torbensdatter"
				],
				[
					"Halvorsen",
					"Halvorsdatter"
				],
				[
					"Esbensen",
					"Esbensdatter"
				],
				[
					"Joransen",
					"Joransdatter"
				],
				[
					"Iversen",
					"Iversdatter"
				],
				[
					"Knudsen",
					"Knudsdatter"
				],
				[
					"Pedersen",
					"Pedersdatter"
				],
				[
					"Laursen",
					"Laursdatter"
				],
				[
					"Jeppesen",
					"Jeppesdatter"
				],
				[
					"Holgersen",
					"Holgersdatter"
				],
				[
					"Ragnasen",
					"Ragnasdatter"
				],
				[
					"Ylvasen",
					"Ylvasdatter"
				],
				[
					"Ebbasen",
					"Ebbasdatter"
				],
				[
					"Sigridsen",
					"Sigridsdatter"
				],
				[
					"Mortensen",
					"Mortensdatter"
				],
				[
					"Villadsen",
					"Villadsdatter"
				]
			],
			"trades": {
				"farmer": "born-below hands working the fungus beds, which the Court insists on calling turnips and leeks",
				"farmHand": "descendants in eel-leather hauling spawn and dung in the fungus caverns",
				"shepherd": "keeps the Tower's chickens and a few penned cave beasts on the landing ledges",
				"hunter": "stalks cave game on the Stair's side ledges with a crossbow",
				"fisher": "lines and traps the meltwater pools below the landing for fish, crayfish and eels",
				"foodTrader": "brings smoked fish and fungus up from Varnita Gate on pack beasts, paid in skilder",
				"botanist": "a woken gardener nursing surface cress and seed under glass-chimneyed lamps",
				"beeKeeper": "keeps a hive of blue-striped deep bees for candle wax and a little mead",
				"grocer": "keeps the Court's larder, weighing amber against salt and doling out isbrød for feasts",
				"mason": "patches the Landing Tower's rough stone and walls up its burned rooms",
				"carpenter": "works stalk for everyday, and true timber from Vennick for chairs and frames",
				"captain": "leads a thaw crew up the Stair to cut the frozen out of Vennick's ice",
				"guard": "a Tower watchman with a harbour badge, keeping the landing and the doors at the Squall",
				"medic": "a thaw-tender who warms the newly cut slowly, never with hands or breath",
				"artist": "an illuminator painting the Crowns' law-rolls and lineages",
				"bartender": "pours mead in glass at the Court's table, by rank",
				"bard": "leads the slow part-songs, sea songs and sun-hymns, without drums",
				"server": "a born-below youth waiting the long table in order of precedence",
				"director": "the woken who orders the Court's ceremonies: wakings, Midsummer Light, a seating",
				"actor": "a reader who recites lineages and Crown law aloud before the table",
				"ruler": "the highest-ranked woken presiding, now the Lord Steward with the staff of the Empty Throne",
				"planner": "a woken chartmaker plotting thaw routes through Vennick's streets and harbour",
				"functionary": "a ledger-keeper of the Steward's chest and the house books",
				"servant": "a born-below kinsman serving a woken house until their own house is proven",
				"noble": "a woken of rank, badge at the coat, who sits high and judges by the rolls",
				"trader": "sells Court lamps, lenses and clear glass to the Ostravi and the gnomes",
				"peddler": "carries lamps and reading lenses on his back to the Stair Camps",
				"smelterForeman": "keeps the glass furnace burning oil for melting Glass Shore slabs",
				"smelter": "melts Glass Shore slabs and scrap from the ice into clear glass stock",
				"brewer": "brews mead from deep-bee honey and fungus beer the woken refuse to call ale",
				"clothier": "keeps and trades the old wool cloth cut from Vennick's warehouses",
				"tailor": "mends and remends the woken's frozen-day coats and gowns",
				"haberdasher": "makes amber buttons, beads at the throat and badges of office",
				"cobbler": "resoles surface boots with eel-leather for the Stair",
				"armorer": "keeps old Crown mail and harbour-guard plate cut from the ice in repair",
				"gaunter": "sews the fingerless gloves and close caps that hide frostbitten fingers and ears",
				"bowyer": "makes crossbows of true timber for the Tower watch and the thaw crews",
				"fletcher": "fits bolts of stalk with iron heads cut from Vennick's scrap",
				"jeweler": "sets amber and old surface gold, and presses ravlinger no one below will take",
				"lapidary": "polishes amber and grinds reading lenses from clear glass",
				"glassBlower": "blows the Court's clear glass: lamp chimneys, cups and lenses, a guarded craft",
				"enchanter": "a temple warden trying to hold the Father's light in Court glass, so far in vain",
				"mineForeman": "the ice-gang boss who decides where in Vennick's ice the saws go",
				"miner": "an ice-cutter on a thaw crew, sawing out the frozen, their grain and their beams",
				"blacksmith": "forges ice saws, crampons and lamp fittings from scrap iron",
				"smithApprentice": "a born-below lad at the forge bellows, hoping to be sworn to a house",
				"librarian": "keeps the law-rolls, charts and almanacs, and who may read them",
				"principle": "heads the letters school founded by Mistress Pennehus",
				"teacher": "teaches letters, the old script and Crown law to children and paying strangers",
				"priest": "a woken temple warden keeping the Twelve's candles and never naming the Father",
				"acolyte": "a child tending a household's candle before one of the Twelve",
				"scribe": "copies law-rolls and lineages, and keeps ledgers for hire in Varnita Gate",
				"doctor": "a woken physician who knows thaw-sickness and fights the rot of a fast waking",
				"nurse": "sits through the slow waking at the bedside, not telling the year",
				"alchemist": "mixes lamp oil, glass flux and the salves for blackened flesh",
				"domestic": "keeps a woken house's lamps lit and its empty chair set",
				"bum": "one who can't pay, sleeping in the lean-to the Court calls the porter's lodge"
			},
			"places": {
				"well": "a stone cistern at the landing catching the Stair's drip",
				"river": "the meltwater runnel down the Stair, turning a small wheel",
				"lake": "a meltwater pool below the landing, or a cistern",
				"farm": "a fungus cavern off the Stair, its beds named for surface vegetables",
				"pasture": "a ledge pen for chickens and cave beasts",
				"hunting": "the side ledges and cracks of the Stair, where cave game runs",
				"fishing": "the cold meltwater pools for fish, crayfish and eels",
				"foodCaravan": "a pack-beast string bringing food up from Varnita Gate",
				"garden": "window boxes of cress and seed under glass-chimneyed lamps",
				"grocery": "the Court larder, weighing amber against salt",
				"builder": "the yard where true timber from Vennick is stored and stalk is cut",
				"barracks": "the thaw crews' bunkroom and gear store",
				"studio": "the illuminators' room, lit bright for painting law-rolls",
				"tavern": "the lower hall where mead is poured in glass by rank",
				"theater": "the great hall cleared for part-songs and lineage readings",
				"palace": "the Landing Tower's great hall, with the Empty Throne",
				"estate": "a woken house's rooms in the Tower, its empty chair at table",
				"caravan": "the outfitter's landing where thaw crews set off up the Stair",
				"peddlerWagon": "a backpack pedlar's pitch on the Stair Camps' landings, no wheels",
				"bloomery": "the oil-fired glass furnace where Glass Shore slabs are melted",
				"brewery": "a mead and fungus-beer cellar",
				"clothier": "the room of old Vennick wool and mended coats",
				"armorer": "a mending bench for old Crown mail",
				"bowyery": "a crossbow maker's bench of true timber",
				"jeweler": "an amber-setter's bench of beads, buttons and badges",
				"glassBlower": "the Court's glasshouse, its secrets guarded from gnomes",
				"enchantery": "a temple warden's room trying to hold light in glass",
				"mine": "the ice cuttings of Vennick, where the frozen and their goods are sawn out",
				"smithy": "a scrap-iron forge for ice saws and lamp fittings",
				"library": "the roll room of Crown law, charts and almanacs",
				"school": "the letters room Mistress Pennehus began",
				"temple": "a chapel of the Twelve's niches, candles burning",
				"scriptorium": "the copying room of law-rolls and ledgers",
				"doctor": "the thaw room, where the frozen are warmed slowly",
				"apothecary": "a shelf of salves for frostbite and the rot",
				"hospital": "the warming ward for the newly woken, lit with every lamp"
			}
		}
	},
	"transformations": [
		{
			"id": "drumKin",
			"name": "Drum-kin",
			"text": "the Dröfnung priest-caste adopts one who seals a living mine for them, stone back into the wound, while its miners watch. It unlocks the goblins as a playable people: welcome in every drum-hall, and shunned by every miner and smith who learns of it.",
			"refs": [
				"drumClans",
				"drofnungPriests",
				"goblins",
				"mining",
				"smithing"
			]
		},
		{
			"id": "unfinished",
			"name": "Morrella's Unfinished",
			"text": "one who dies holding the Stayed Death may refuse to come back whole, and rise undead with their mind kept, the first of Morrella's in an age. It unlocks the undead as a playable state; the hunger to live again sets them hunting their living kin, and Solarus's altars burn them.",
			"refs": [
				"stayedDeath",
				"morrella",
				"undead",
				"solarus"
			]
		},
		{
			"id": "moonHollowDoor",
			"name": "the Moon-Hollow's Door",
			"text": "the elves still trade, through hands no one names. Whoever follows that trade back to its source and is let through learns the Ilargians are not gone. It unlocks the elves' own Legacy, and Ilargia as a god who answers; the Frost Vigil hunts anyone who has been through.",
			"refs": [
				"moonHollow",
				"elves",
				"ilargia",
				"frostVigil"
			]
		},
		{
			"id": "discoverThirteenth",
			"name": "the Thirteenth",
			"text": "some say the Twelve had a thirteenth, of curses, secrets and the deep of night. One who gathers the shards of its statue from the Ambershore Crowns' drowned sun-temples discovers a new god, and the few who still keep it in hiding. Every faith of the Twelve calls that heresy.",
			"refs": [
				"thirteenth",
				"theTwelve",
				"ambershore",
				"stillwater",
				"amberWoken",
				"vennick"
			]
		}
	],
	"outlands": [
		{
			"id": "cinderIsles",
			"name": "the Cinder Isles",
			"people": "kobolds",
			"land": "Far under the Charlands, black islands of cooled crust stand in a lake of slow red lava that lights a cavern no one has seen the roof of, and the thin crust-bridges between them form and crack and form again with every Squall.",
			"folk": "Kobolds who walk the bridges the hour they set, remap them each night on knotted cords, spin a hard green glass from the shore's slag, and count a child grown on the day it crosses to another isle alone and comes back.",
			"names": [
				"Tukari",
				"Qespa",
				"Wallmi",
				"Achuy",
				"Sirqa",
				"Pukyu",
				"Llanqo",
				"Chimpu",
				"Yarqha",
				"Qolla",
				"Umantu",
				"Nawqa",
				"Tikra",
				"Usqo"
			]
		},
		{
			"id": "kalvasti",
			"name": "the Kalvasti Pipelands",
			"people": "humans",
			"land": "A topland city of grey stone towers beyond the far edge of the Frostlands, buried in ice to its third storeys, whose long-dead builders ran water from a hot mountain through every floor, and the pipes still run warm under a sky of only starlight.",
			"folk": "Humans who never went down, some forty of them, who live in the dozen rooms the warm pipes still reach, break up the empty houses to mend the pipes, cut from the ice the ones who fell asleep in the cold rooms, and think everyone below a coward who ran from a little dark.",
			"names": [
				"Aarni",
				"Helvi",
				"Ilmo",
				"Kaisa",
				"Lauri",
				"Mirja",
				"Oiva",
				"Pihla",
				"Reino",
				"Sanni",
				"Tuomo",
				"Venla",
				"Eero",
				"Siiri"
			]
		},
		{
			"id": "siftingDeep",
			"name": "the Sifting Deep",
			"people": "trolls",
			"land": "A deep land of bone-dry passages where no water has run in ages, and a fine pale dust drifts in the still air like slow snow, burying anything that stops moving for long.",
			"folk": "Trolls who walk without rest in long lines roped together, mouths wrapped in cloth, letting their bodies wither to brown leather between the few seeps they keep secret even from each other, and growing back fat and green the day they drink.",
			"names": [
				"Gvadzi",
				"Mzkhara",
				"Tsotar",
				"Khvelo",
				"Dzughar",
				"Lashka",
				"Vakhto",
				"Merdzi",
				"Rtveli",
				"Shkhar",
				"Tkemu",
				"Zviro",
				"Ghvari",
				"Natso"
			]
		},
		{
			"id": "rimewell",
			"name": "Rimewell",
			"people": "gnomes",
			"land": "A deep cavern around a gate to the moon, so cold that frost grows on its walls in silver feathers where the rock should be warm, with one hot vent at its heart holding the cold back by a few paces.",
			"folk": "Gnomes who keep the vent's heat in a ring of brass pipe around the gate, listen at it day and night through long trumpets for voices from inside the moon, and write every sound down in books no outsider is let read.",
			"names": [
				"Thoa",
				"Khiem",
				"Lanh",
				"Phuong",
				"Duc",
				"Nhan",
				"Vuong",
				"Tham",
				"Quyen",
				"Hieu",
				"Loan",
				"Binh",
				"Tuyet",
				"Khoi"
			]
		}
	],
	"mixes": [
		{
			"culture": "ostravi",
			"share": "some",
			"from": [
				"saltmeadow",
				"amberWoken"
			]
		},
		{
			"culture": "myeongol",
			"share": "few",
			"from": [
				"rimewell",
				"cinderIsles"
			]
		},
		{
			"culture": "drofnung",
			"share": "few",
			"from": [
				"siftingDeep"
			]
		},
		{
			"culture": "corrani",
			"share": "few",
			"from": [
				"kalvasti",
				"amberWoken"
			]
		},
		{
			"culture": "saltmeadow",
			"share": "many",
			"from": [
				"corrani",
				"cinderIsles",
				"amberWoken"
			]
		},
		{
			"culture": "stillwater",
			"share": "few",
			"from": [
				"ostravi"
			]
		},
		{
			"culture": "amberWoken",
			"share": "some",
			"from": [
				"corrani",
				"kalvasti"
			]
		}
	],
	"factions": [
		{
			"id": "kindlingCourt",
			"name": "the Kindling Court",
			"people": "demons",
			"known": "nothing",
			"secret": "Within the Chain Below, the Kindling Court means to make a second Burning Eye of the dead sun. The Tally Pits' endless digging is their work: a flue lined with Carcite, cut upward from the far deep. Each long Squall pushes Balgur's fire a little higher up it, and the red seam on the disc is where that fire has begun to touch the empty shell. They raised the tithes to feed the flue with souls and labour. The flue's root has also reached under the Gilt Grotto and drinks its sun-mana. The Ember Penitents are their hands, though no Penitent has ever seen a member of the Court. The Court is in a hurry, because the Letter House would rather keep the world bargaining than burn it.",
			"places": [
				"tallyPits",
				"giltGrotto",
				"teodrinHalls"
			],
			"regard": [
				"The Letter House: clerks who would trade the sky away one promise at a time. The Court means to finish the flue before the Envoy's ledgers make it pointless.",
				"The Overseers: useful whips who think the pits exist to dig for them. The Court lets them hunt their dwarven trinket so long as the digging never slows.",
				"The Myeongol: their oil readers have begun to see the Court's fire in their dishes. The Court would like a few of them to stop sleeping for good."
			],
			"traces": [
				{
					"id": "redThreadOil",
					"name": "the red thread in the dish",
					"seen": "For two years, some vent-oil readings in every Myeongol town have shown a thin red line through the amber. The readers will not discuss it, and one at Hwaro has stopped sleeping.",
					"truth": "The flue's heat has cracked into the oil seams that feed the gnomes' vents. Balgur's mana bleeds up into the vent-oil with it, and the thread is its colour. If a reader traced the thread's seeps downward, they would find the flue's line.",
					"refs": [
						"hwaroTerraces",
						"myeongol",
						"oilReading",
						"balgurMana",
						"redSeam"
					]
				},
				{
					"id": "fontOilJars",
					"name": "the jars at the cracks",
					"seen": "On the Stair Camps' lower ledges, lamp oil goes missing in the night. Small clay jars of it turn up later, set neatly beside cracks in the rock that feel warm to the hand.",
					"truth": "The Ember Penitents leave oil to keep the dark fonts warm and open, as the Court's whispers taught them. Each jar marks a font that is quietly widening. The warm cracks line up with the flue's path as it climbs.",
					"refs": [
						"stairCamps",
						"emberPenitents",
						"balgurMana",
						"downcome"
					]
				},
				{
					"id": "darkeningRoof",
					"name": "the dark patches on the gold roof",
					"seen": "Each year another stretch of the Gilt Grotto's glowing roof goes dark. People blame crystal-thieves, or say the Grotto is simply old.",
					"truth": "The flue's root lies under the Grotto and drinks the solar font from beneath, and the dark patches spread outward from a single point. A crystal set back in its place would slow the flue for a season.",
					"refs": [
						"giltGrotto",
						"lastGoldRoof",
						"solarMana",
						"goldPalm"
					]
				}
			],
			"refs": [
				"demons",
				"chainBelow",
				"balgur",
				"balgurMana",
				"solarus",
				"solarMana",
				"tallyPits",
				"giltGrotto",
				"teodrinHalls",
				"stairCamps",
				"hwaroTerraces",
				"emberPenitents",
				"titheTakers",
				"redSeam",
				"lastGoldRoof",
				"myeongol",
				"oilReading",
				"downcome",
				"mining"
			]
		},
		{
			"id": "letterHouse",
			"name": "the Letter House",
			"people": "demons",
			"known": "The free know the Envoy Who Bargains, and that some of the Chain Below would sooner strike terms than raid. People say his kind keep their word to the letter, and that this is worse than lying.",
			"secret": "The Letter House believes a soul promised freely is worth ten taken in a raid, and it keeps a ledger of every promise made to it for a generation: unborn children, silences, volunteers. When the ledger is full it means to call every debt in on one night, and to stand in Balgur's favour above the Kindling Court. Gyula's Lost Column did not die. The forty were paid as the price of the Ebbing Mere's safety, which is why no demon has crossed its river since, and the bargain ends the night Gyula dies. The House buys captives from the Black Oars at the river mouth, and debts sold on by the Ostravi wardens, through a human agent.",
			"places": [
				"stairCamps",
				"varnitaGate",
				"ebbingMere",
				"tallyPits"
			],
			"regard": [
				"The Kindling Court: arsonists who would burn the whole ledger to light one lamp in the sky. The House would sell them out to the Ostravi if it could do so to the letter.",
				"The Saltmeadow folk: the House's best customers, clever bargainers who never read a promise twice. The forty they think are dead are the House's proudest entry.",
				"The Ostravi: the only people below who bargain as it does, by the word said twice. The House admires them, and buys their tenants' debts as fast as the wardens sell them."
			],
			"traces": [
				{
					"id": "boughtDebts",
					"name": "the quiet buyer of debts",
					"seen": "At Varnita Gate a soft-spoken human broker buys sold-on tenant debts for more salt than they are worth, and never comes to collect. Tenants whose debts he holds say they sleep badly.",
					"truth": "The broker is a Letter House agent who bears the Owed Mark. Every debt he buys is carried down and entered on the tally-walls as a promise, and each will come due on the night the House calls in its ledger.",
					"refs": [
						"varnitaGate",
						"debtWardens",
						"debtStrike",
						"owedMark",
						"envoy"
					]
				},
				{
					"id": "quietRiver",
					"name": "the river no demon crosses",
					"seen": "The Saltmeadow fishers say the Ebbing Mere is safe on Squall nights because demons fear its flowing river. Old Gyula insists on it loudest of all.",
					"truth": "Demons fear flowing water, but they would have tried the Mere long ago. They have not tried because Gyula promised forty souls for its safety, said twice, for as long as he lives. He is old, and the House is counting the days.",
					"refs": [
						"ebbingMere",
						"saltmeadow",
						"owedMark",
						"spokenTerms"
					]
				},
				{
					"id": "paidNames",
					"name": "the names marked paid",
					"seen": "Freed slaves at Varnita Gate say Saltmeadow names are scratched on a Tally Pits wall and marked as paid, not owed. No one there knows what that means.",
					"truth": "The forty of the Lost Column are alive, kept in a sealed gallery of the pits as the bargain's surety, since a promise needs its price still breathing. Their tally is the first page of the Letter House's ledger.",
					"refs": [
						"tallyPits",
						"saltmeadow",
						"chainBelow"
					]
				}
			],
			"refs": [
				"demons",
				"chainBelow",
				"balgur",
				"envoy",
				"owedMark",
				"blackOars",
				"debtWardens",
				"debtStrike",
				"stairCamps",
				"varnitaGate",
				"ebbingMere",
				"tallyPits",
				"saltmeadow",
				"ostravi",
				"spokenTerms",
				"logiko",
				"redSeam"
			]
		},
		{
			"id": "overseers",
			"name": "the Overseers",
			"people": "demons",
			"known": "The freed say the pits have masters who never raise their voices, and who count every slave by name. To the free, they are simply the Chain Below's whips.",
			"secret": "The Overseers want the Unstruck Link, the one thing in the world that could bind their father's jailers or their father himself, and they have never believed it left the dwarves' hands. For years they have let a trickle of slaves escape by the hidden road so that it stays in use. Now they strike Teodrin's cracked bell from beneath, through the dark font they keep open in the throne-gallery. They hope it will lure a loud rescue that they can follow home to Varnita Gate's deepest vault. The Tongue of Teodrin is their bait for the day the young Ostravi come.",
			"places": [
				"tallyPits",
				"teodrinHalls"
			],
			"regard": [
				"The Ostravi: runaway property who stole a link of the chain they were made to forge. The Overseers will have it back, and the Ostravi with it.",
				"The Letter House: liars who spread the tale that the Link went to the moon, so that the Overseers would look the wrong way.",
				"The Kindling Court: wastrels who spend good diggers on a flue to nowhere. The Overseers count every slave the Court burns as stolen from them."
			],
			"traces": [
				{
					"id": "ringingBell",
					"name": "the bell that rings itself",
					"seen": "Freed slaves and rescuers swear Teodrin's cracked bell has begun to ring with no hand on it. Every Ostravi who hears of it says a name of the pit-dead aloud.",
					"truth": "Overseers strike the bell from below, reaching through the throne-gallery's font. Each ringing makes the young Ostravi angrier and readier for a loud rescue, which is what the Overseers want.",
					"refs": [
						"teodrinHalls",
						"selfRingingBell",
						"tongueOfTeodrin",
						"ostravi"
					]
				},
				{
					"id": "transaHummers",
					"name": "the hummers in the lodging",
					"seen": "In Varnita Gate's freed-slave lodging, a few of the newly broken-out hum the same slow work-chant in their transa. The Ostravi think it is an old habit from the pits and let it be.",
					"truth": "The Overseers let those slaves go on purpose. In transa their chant carries whatever they hear through the listening walls down to any dark font nearby, so the Overseers hear what the hall hears. Two of the hummers have lately heard talk of the deepest vault.",
					"refs": [
						"varnitaGate",
						"listeningWalls",
						"ostraviHalls",
						"unstruckLink"
					]
				}
			],
			"refs": [
				"demons",
				"chainBelow",
				"balgur",
				"balgurMana",
				"titheTakers",
				"tallyPits",
				"teodrinHalls",
				"varnitaGate",
				"teodrin",
				"unstruckLink",
				"tongueOfTeodrin",
				"selfRingingBell",
				"ostravi",
				"ostraviHalls",
				"listeningWalls",
				"dwarves"
			]
		},
		{
			"id": "rowKeepers",
			"name": "the Row-Keepers",
			"people": "lunars",
			"known": "Thaw crews know the Lunars set the frozen dead in rows on the ice at Vennick, and swear the rows move between visits. Nobody knows why they do it.",
			"secret": "The Row-Keepers hold that the ice and everything frozen in it belongs to Ilargia's cold, and that the frozen dead are theirs. Into the rows they press slivers of their own minds, so that some of the dead who are cut out and thawed wake with a Lunar riding behind their eyes. Most of those who woke wrong are ridden badly, but a few are ridden well, and those watch the deep for the Vigil. Their ring of ice-pillars over the Sunglass is there to keep it buried, because it holds a little true sunlight, and a crowned king of the Crowns would bring the sun-folk back up onto their ice.",
			"places": [
				"vennick",
				"greywaterHollow",
				"stairCamps"
			],
			"regard": [
				"The Moon-Climbers: kin who would crawl back to the elves who abandoned them all. The Row-Keepers would sooner see them frozen in a row.",
				"The Amber Court in Waiting: grave-robbers of their own dead. Yet the Court is the Row-Keepers' best door into the deep, since it carries the ridden down the Stair and seats them by rank.",
				"The Corrani: stubborn sun-folk still living on the Row-Keepers' ice. The Row-Keepers drift along Greywater's ridge, waiting for the springs to die."
			],
			"traces": [
				{
					"id": "movingRows",
					"name": "the rows on the harbour ice",
					"seen": "On the ice of Vennick harbour the Lunars have laid frozen dead in careful rows. Crews swear the rows are in a different order each time they come.",
					"truth": "The Row-Keepers reorder the rows as they ready each body, and the ones nearest the pillars carry the deepest slivers. The Glassmaker's place near the front is no accident.",
					"refs": [
						"vennick",
						"frostWatch",
						"glassmaker",
						"frostVigil"
					]
				},
				{
					"id": "unaskingWoken",
					"name": "the woken who never ask",
					"seen": "In the Landing Tower some of the old woken have never asked what year it is, and the Court is kind enough not to tell them. They are quiet, keep good rank, and like to sit by the windows at moonrise.",
					"truth": "A few of them never ask because the Lunar behind their eyes already knows. They watch the Stair and pass what they see to the Vigil at moonrise. One of them sat in the Wrong Count's room before the guild learned to count twice.",
					"refs": [
						"stairCamps",
						"amberWoken",
						"gentleYear",
						"wrongCount"
					]
				},
				{
					"id": "sunglassRing",
					"name": "the ring over the temple",
					"seen": "A ring of ice-pillars stands over the place in Vennick where the Sunglass is thought to lie. Crews who dig inside the ring come back with their count wrong.",
					"truth": "The Row-Keepers raised the ring to keep the Sunglass buried. They fear its sunlight more than any crew's pick, and the illusions inside the ring are thickest wherever the digging comes close.",
					"refs": [
						"vennick",
						"sunglass",
						"ambershore",
						"secondSelf"
					]
				}
			],
			"refs": [
				"lunars",
				"frostVigil",
				"ilargia",
				"lunarMana",
				"frostWatch",
				"vennick",
				"greywaterHollow",
				"stairCamps",
				"amberWoken",
				"corrani",
				"ambershore",
				"sunglass",
				"glassmaker",
				"secondSelf",
				"gentleYear",
				"wrongCount",
				"illusionist"
			]
		},
		{
			"id": "moonClimbers",
			"name": "the Moon-Climbers",
			"people": "lunars",
			"known": "nothing",
			"secret": "A few Lunars want back inside the moon, among the Ilargians who left them behind, and they have made themselves the hands of the Far Buyers trade. They carry the Ostravi gold through a gate to the moon whose cold leaks into a deep cavern the gnomes of Rimewell listen at. They keep a share for themselves, and hope it will one day buy their way in. The Ostravi never meet them: things move between vaults while no one watches. The price the Moon-Hollow named for their return is the Unstruck Link, and the Climbers are certain the freed slaves' rumour is wrong and it still lies in Varnita Gate.",
			"places": [
				"varnitaGate",
				"longSaltRoad"
			],
			"regard": [
				"The Row-Keepers: kin who would keep all of the fallen frozen out on the ice forever. They must not learn where the Climbers' road runs.",
				"The Ostravi: careless partners who leave gold in a vault and never ask who takes it. The Climbers mean to keep them careless until the Link is in hand.",
				"The Overseers: the only other hunters of the Link, and far closer to the vault than the Climbers would like."
			],
			"traces": [
				{
					"id": "frostedMoonMetal",
					"name": "the frost on the moon-metal",
					"seen": "When a Far Buyers' piece of lunarium turns up in Varnita Gate's sealed vault, it is always furred with frost, though the vault is dry and mild. The Ostravi wipe it off and say nothing.",
					"truth": "The frost is the Moon-Climbers' touch, carried down from the cold gate. Each piece is a little lighter than the moon-craft should weigh, because the Climbers shave lunarium from every piece for their own price.",
					"refs": [
						"varnitaGate",
						"moonHollow",
						"ostraviHalls",
						"lunarMana"
					]
				},
				{
					"id": "blueLampNights",
					"name": "the blue-lamp nights",
					"seen": "Some nights on the Long Salt Road the ribbed stone glows brighter, every caravan lamp burns blue, and porters wake to frost on their packs. They call these bad-luck nights and do not travel the next day.",
					"truth": "Those are the nights a Moon-Climber passes along the old Deep Way to or from the vault. The Ilargian stone answers the Lunar's mana by brightening, as it once did for its builders.",
					"refs": [
						"longSaltRoad",
						"openHandsLodge",
						"moonHollow"
					]
				}
			],
			"refs": [
				"lunars",
				"ilargia",
				"lunarMana",
				"moonHollow",
				"elves",
				"ostraviHalls",
				"ostravi",
				"varnitaGate",
				"longSaltRoad",
				"unstruckLink",
				"moonHollowDoor",
				"frostVigil",
				"openHandsLodge",
				"trading"
			]
		},
		{
			"id": "slagSpinners",
			"name": "the Slag-Spinners",
			"people": "kobolds",
			"known": "nothing",
			"secret": "Kobolds of the lava isles far under the Charlands climb a long crust-tunnel to the Glass Shore and spin its slag into glass. The Myeongol's thick green lamp-glass is theirs, bought in secret and passed off as gnome work. The tunnel the gnomes accuse the Ostravi of hiding is the kobolds', and the Ostravi guards found it and struck a quiet bargain for glass in return for iron. The kobolds can spin clear glass and sell neither people any. Their lava lake is rising, by the Kindling Court's fire, and they mean to sell clear glass for a new home before the isles go under.",
			"places": [
				"glassShore"
			],
			"regard": [
				"The Myeongol: vain buyers who would melt every Spinner into a lamp sooner than admit who makes their glass.",
				"The Ostravi: fair dealers who keep the kobolds' tunnel quiet and pay in iron. Their silence is worth more to the Spinners than their iron.",
				"The Kindling Court: whatever pours fire downward has set the Spinners' lake rising, and they have begun to map where it comes from on their cords."
			],
			"traces": [
				{
					"id": "greenLampGlass",
					"name": "the green lamp-glass",
					"seen": "Every Myeongol steam lamp burns behind thick green glass. The gnomes say it is a Works recipe and send anyone who asks away.",
					"truth": "No gnome alive can make it. It comes up the kobolds' tunnel and is bought through one Hwaro family that keeps the secret, and the Glass Quarrel would end in an hour if it were told.",
					"refs": [
						"hwaroTerraces",
						"myeongol",
						"glassQuarrel",
						"glassblowing"
					]
				},
				{
					"id": "knotCords",
					"name": "the knotted cords on the glass",
					"seen": "Gnome scouts on the Glass Shore find lengths of cord knotted in long patterns and left weighted with slag. They take them for Ostravi tally-cords, and proof of the dwarves' secret dealings.",
					"truth": "They are Spinner maps of the crust-bridges and of the shore's hot pockets, dropped or left as markers. Anyone who could read them would find the way down to the isles.",
					"refs": [
						"glassShore",
						"glassQuarrel",
						"myeongolWorks"
					]
				},
				{
					"id": "quietTunnel",
					"name": "the tunnel nobody admits",
					"seen": "Ostravi guards stand at a tunnel mouth near the Glass Shore that neither they nor anyone else admits exists.",
					"truth": "The Ostravi did not dig it. It is the Spinners' road, and the guards keep it as half of a bargain: they keep the gnomes away, and are paid in glass.",
					"refs": [
						"glassShore",
						"ostraviHalls",
						"ostravi",
						"glassQuarrel"
					]
				}
			],
			"refs": [
				"kobolds",
				"jerdh",
				"glassShore",
				"hwaroTerraces",
				"myeongol",
				"myeongolWorks",
				"ostravi",
				"ostraviHalls",
				"glassQuarrel",
				"glassmaker",
				"glassblowing",
				"trading",
				"solarMana"
			]
		},
		{
			"id": "ropedLines",
			"name": "the Roped Lines",
			"people": "trolls",
			"known": "Ransom-carriers and runaways tell of giants walking roped together through the dry deep, mouths wrapped in cloth. Most take it for a story to frighten porters.",
			"secret": "The trolls' secret seeps are failing, and a whole line followed the scent of water into the Chalk Beds. The Chalk Queen took them, dried them to leather and wrapped them, and she keeps them unwatered as hostages. The Lines now carry what she asks for out of the wild deep in exchange for single cups to keep their kin alive. Their scouts creep nearer the towns for water. A troll that withers past waking can still come back if it is watered, and some of the dried corpses found in the side passages are not dead.",
			"places": [
				"chalkBeds",
				"longSaltRoad",
				"ebbingMere"
			],
			"regard": [
				"The Saltmeadow folk: they bury the leather dead with salt in the mouth, and salt dries a troll past any watering. The Lines count those burials as murders.",
				"The Dröfnung: they share the worm-trails and trade a little water for a troll's strength in a raid. The goblins have never asked where the trolls go after.",
				"The Ostravi: they own every spring near the road and would never sell a cup to a giant."
			],
			"traces": [
				{
					"id": "leatherMen",
					"name": "the leather men",
					"seen": "Runaway debtors hiding in the Long Salt Road's side passages find huge withered bodies, brown and hard as old hide, curled in the dust. People say they are the Ancients' dead, and porters leave them be.",
					"truth": "They are troll scouts who ran out of water and withered on the way to the Mere. A cup or two poured on one would start it growing back, hungry and grateful or simply hungry.",
					"refs": [
						"longSaltRoad",
						"debtStrike",
						"openHandsLodge"
					]
				},
				{
					"id": "movingWrappings",
					"name": "the wrappings that move",
					"seen": "In the Chalk Queen's lowest chambers of wrapped bodies, some of the wrappings are said to move.",
					"truth": "Those are the Roped Lines' hostages, dried but alive, stirring whenever the hive's stored water is moved past them. Their kin carry the Queen's errands to keep them that way.",
					"refs": [
						"chalkBeds",
						"chalkHive",
						"queensScent"
					]
				},
				{
					"id": "brineDrinkers",
					"name": "the brine-drinkers at the drying pans",
					"seen": "Fishers on the Ebbing Mere find the brine of the drying pans drunk low overnight, with great handprints in the salt crust. They blame the far shore, as they blame it for everything.",
					"truth": "Troll scouts drink the brine in desperation. It keeps them moving but not whole, and they cannot drink enough of it to grow back.",
					"refs": [
						"ebbingMere",
						"farShoreFeud",
						"saltmeadow"
					]
				}
			],
			"refs": [
				"trolls",
				"jerdh",
				"chalkBeds",
				"chalkHive",
				"longSaltRoad",
				"ebbingMere",
				"saltmeadow",
				"drofnung",
				"ostravi",
				"queensScent",
				"debtStrike",
				"farShoreFeud",
				"openHandsLodge"
			]
		},
		{
			"id": "deepHulls",
			"name": "the Deep Hulls",
			"people": "ogres",
			"known": "nothing",
			"secret": "A handful of ogres hold a black rock island in the Ebbing Mere's middle water, beyond any lamp. The Black Oars row for them, human and dwarf debtors paying off what they owe in captives and salt. The ogres burned the stilt-house and keep the Far Shore Feud alive, because while the fishers and the Kin hate each other, no boat crosses the middle water to find the island. They sell captives to the Letter House at the river mouth. What they want most is the Stillwater Kin's Drowned Stair, a way up and out that they are too big to swim.",
			"places": [
				"ebbingMere"
			],
			"regard": [
				"The Stillwater Kin: keepers of the only road out of the Mere. The Hulls mean to have their channels, their cord-map and a Kin who can swim the Stair for them.",
				"The Saltmeadow folk: loud, easy prey who blame everyone but the Hulls. Every grudge they shout across the water is worth a boatload to the island.",
				"The Letter House: honest buyers at the river mouth. The Hulls are careful to promise them nothing, having seen what a promise costs."
			],
			"traces": [
				{
					"id": "burnedStiltHouse",
					"name": "the burned stilt-house",
					"seen": "A stilt-house on the near shore burned one night, and each side of the Mere blames the other for it. Its charred posts still stand in the water as a grudge.",
					"truth": "Ogres waded in from the middle water under the Squall and fired it to keep the feud hot. Ogre-sized handholds are still scorched into the posts below the waterline, where no one has looked.",
					"refs": [
						"ebbingMere",
						"farShoreFeud",
						"stillwater",
						"saltmeadow",
						"spokenGrudge"
					]
				},
				{
					"id": "emptyBoats",
					"name": "the boats that come back empty",
					"seen": "Boats that go out past the lamplight sometimes drift home with no one in them and the nets cut. The fishers say something in the deep water takes them.",
					"truth": "The Hulls take the crews to their island and sell them on through the Black Oars, and they cut the nets so it looks like the water's doing. Some of those taken are still on the island, hauling stone.",
					"refs": [
						"ebbingMere",
						"blackOars",
						"fishing",
						"chainBelow"
					]
				}
			],
			"refs": [
				"ogres",
				"jerdh",
				"ebbingMere",
				"blackOars",
				"farShoreFeud",
				"stillwater",
				"saltmeadow",
				"unaskedQuestion",
				"spokenGrudge",
				"chainBelow",
				"fishing"
			]
		}
	]
};

let errors = Canon.validateWorld(Canon.World);
if( errors.length ) throw new Error( 'The world (canonWorld.js) has errors; if canon.js\'s shape has changed since it was written, node tools/world.js writes it anew:\n  '+errors.join('\n  ') );

return {};

});
