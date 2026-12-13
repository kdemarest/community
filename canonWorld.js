Module.add('canonWorld',function() {

// The world of this game, written by opus through node tools/world.js on 2026-12-11.
// Inside vox's Core Canon.md (fixed); Generation.md says how. canon.js says what each field is, and checks it here.
// Transformations: written by Claude in the Termux session on 2026-12-11, standing in for the world writer (tools/world.js now asks for them).
// Data: ids and refs given to every entry by Claude in the Termux session, 2026-12-11, reading the world as written (tools/world.js now asks for them).
// Kits: saltmeadow, corrani, drofnung, written by node tools/kit.js (latest 2026-12-13).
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
			"selfName": "They call themselves the Ostravi, 'those who walked out', and speak of their realm as the Free Halls. Humans of the outer halls call them the tollfolk or the stonelords, and never to their faces. Gnomes call them 'the bell-dwarves'. Goblins have one drum-beat for them that means 'the deepest wound'.",
			"people": "dwarves",
			"home": "They live in the Free Halls of the inhabited deep. The greatest is Varnita Gate, cut into a salt mountain where three Deep Ways meet. Others are the toll houses at every narrowing of the Long Salt Road, the salt pan on the Ebbing Mere, and a few hidden halls whose doors are never marked and whose names are said only outdoors. Their grandparents broke out of the Carcite pits under what are now the Tally Pits a century before the Spearing. They built Teodrin, watched the Chain Below take it whole, and went quiet. Every Ostravi family is descended from those who walked out, or from someone brought home free since.",
			"gods": "Jerdh comes first, as the Sleeper. His stone hid the escaped when nothing else would, and his own children were made slaves while he slept, so the Ostravi hold that he owes them. They do not pray to him so much as remind him. At a gem shrine one sits in transa before an uncut stone and recites, quietly and exactly, what the family has suffered since his last waking, so the account will be ready when he wakes. Logiko is the god of the terms: every bargain is struck in his hearing, and a broken bargain is a sin against him. Victri is named only in whispers, by the young who want war on the Chain Below, and an elder who hears her name said aloud leaves the room. They speak of Solarus as a debtor robbed of his goods, and they say his heart is stolen property that will one day be returned with interest. They call Ilargia 'the old masters' mother' and keep no rites for her. They refuse Morrella entirely: the dead stay dead and stay named. There are no priests over anyone. Each shrine has a gem-keeper, chosen by the hall's table, who keeps the stone clean, keeps the account of the dead, and is listened to because they listen best. The faith asks for exactness, patience and the keeping of records. One must never forget a wrong or a debt, one's own included, though in practice they remember others' debts better.",
			"spearing": "They say the Spearing was paid for in dwarven sweat. Every link of the Shadowspear's chain and every hand-span of its shaft was dug by their grandmothers under the whip, so the dark over the world is a debt the Chain Below owes the Ostravi, and they mean to collect. Every freed slave brought home is counted as a payment against that debt. The elders say it will be paid back one soul at a time, quietly. The young say it is owed all at once, in fire, and some of them whisper that the Unstruck Link was kept back so a dwarf could one day bind Balgur with what dwarves dug. They give humans little sympathy over the sun: 'You lost the sky. We lost three hundred years.' They read the red seam as proof the Chain Below is spending what it owes on something new, and that makes them angrier, not more afraid.",
			"government": "Each hall is run by its table, a long stone slab with one seat for every Ostravi who holds a place there. There is no lord, no king and no chief. A matter passes when it has been said twice before the table and no seated voice has objected within hearing of the bells. One objection stops it until the objector is talked round, bought off, or leaves the hall. A seat at the table, or the keeping of a toll-gate, goes to anyone who brings a freed slave home through the hidden road. The seat lasts as long as the freed one lives in the hall as a free person. If the freed one dies or leaves, the seat lapses, and the holder must go down again or stand aside. This is why the young keep going down, why seats are anxious things, and why a seat-holder fusses over their freed one's health. By the letter, 'anyone' includes a human, but no human has done it, and debt-tenants have no seats. Toll-masters hold their gates on the same terms and answer to the nearest table. A dispute goes to a seat-holder neither party chose, who reads the terms exactly as they were spoken, in Logiko's hearing, and nothing more.",
			"family": "A household is whoever shares one hearth-room and one transa-chamber, and it is often not kin by blood. Rescuers take in the freed ones they brought home, and the freed take the rescuer's name. Marriage is a contract of terms spoken before witnesses: what each brings, what each owes, and when it may be ended. Most are renewed every seven years, and many are not. Children are few and slow in coming. They are raised by the whole corridor and taught to count, to keep silent and to listen before they can carry a lamp. Each child is told the name of the pit their line came out of. The old who walked out themselves are fewer each year and are treated with fierce, quiet reverence. Their memories are copied onto the name-walls before they die, and a household that lets a grandmother's account go unwritten is shamed.",
			"tech": "They work by muscle, oil-fired forges and water. Their pick-work and stonecutting are the best below, square and true. They make iron bars and fittings, pumps and sluices driven by water wheels on the brine streams, salt-presses and disc-stamps, and bronze bells cast in every size. In their walls run listening holes and speaking tubes that carry a whisper three galleries in. Their trap-doors and drop-gates are set off by bell signals, built as carefully as monuments. They buy gnomish steam lamps and lock-springs rather than make their own, and it galls them. They will not build with stalk inside a hall: it burns, it rots, and it is what slaves were housed in. They refuse chains and manacles of any kind, even for prisoners. They do not make fine clockwork, and they mistrust any machine whose workings cannot be seen.",
			"light": "They sit low on the ladder by choice as much as by want. Dwarven eyes see in very low light, so the inner halls are kept dim: Naphtha lamps in iron cages turned low, a single pale flame per corridor. Humans find this frightening and take it for poverty. Bright light is for gates, toll counters and guests, and the great gate halls burn bought gnomish steam lamps to show strangers who owns the road. They mistrust red and flickering light, because the pits were lit by fire from the floor. A steady pale flame means home, and a red glow under a door makes old dwarves reach for a pick. Varnita Gate has no sun and does not want one, though every table knows a hall with a sun crystal would draw tenants by the score.",
			"food": "Fish comes first: blind white cave fish and eels raised in cut-stone cisterns fed by brine streams, and crayfish from the Mere bought in by the basket. Salt is never short. Their staple is pesmar, salt-fish pounded with mushroom meal and pressed into hard cakes that keep for a season on the road. Debt-tenants work the fungus caverns: grey-cap, tall pillar-stalk grown for eating young, and a bitter red brack that dwarves love and humans spit out. Chickens are kept in every outer hall for eggs. Pale cave-hogs are raised in pens on the scraps and slaughtered for feast days. Mushroom beer is brewed thin for every day and thick for funerals. Green food is bought, and it is rare enough that a dwarf will save a leaf of it for a guest. Honey and beeswax come from the blue-striped bees in the old galleries.",
			"measure": [
				"leiu",
				"lei"
			],
			"money": "Salt, cut from their own mountain and stamped into heavy grey discs the width of a palm at Varnita Gate's press, one leiu each, marked with the hall's bell. Every people below takes lei, and the Ostravi take raw salt only at their own weigh-counters, at their own rate: a Saltmeadow fistful is weighed at a shade under a leiu, never quite one, and a Corrani pinch at nothing at all. They change gnomish jaeun at a loss to the gnome, and old surface gold by weight only. A toll on foot is 1 leiu, and a pack beast is 4. A meal of pesmar and beer at a toll house is 1 leiu, and a bed in the toll-house loft on a Squall night is 2. A free digger earns 4 lei a day. A debt-tenant is credited 3 lei a day against a debt of entry that begins at 400 lei, and their food and bed are charged against it at the toll-house rate. That is where the debt grows.",
			"housing": "They cut square into living rock: right angles, flat ceilings and walls dressed true enough to lay a level on. Doors are iron or solid stone on pivots, and every door and floor-plate in a gate hall can be dropped or locked by a bell. Tunnel mouths are carved as monuments to dwarves who died getting free, and their faces look out over everyone who passes. Inner halls hold the transa-chambers: small, dark, stone-lined rooms where a household lies in trance together, with a listening hole to the corridor. Debt-tenants live outside the inner gate, in the outer galleries, in stalk lean-tos and hide partitions the dwarves will not have past the threshold. Rooms whose holders went down the hidden road and did not come back are sealed with a stone carved with their name. They stand empty for decades, because to reopen one is to say the holder is dead. Varnita has a whole corridor of them, and the tenants sleep crowded against those walls.",
			"clothing": "They wear cave-hog leather and felted fungus-cloth in grey, rust and slate, cut close for digging, with heavy aprons studded with iron for work at the face. Hoods are worn up indoors among strangers and down among kin. Hair and beards are braided, and the braids are tied off with a knot whose pattern tells the line's pit, for those who can read it. Their wrists and necks are always bare (see their ways). Seat-holders wear nothing to show it, since a badge is a kind of rank, but everyone knows. Toll-masters carry a bell on a cord at the hip. The freed newly come home wear whatever they are given until they choose otherwise, and nobody remarks on it.",
			"arts": "Their art is monumental and meant to outlast them. They carve faces at tunnel mouths, name-walls listing every dwarf known to have died in the pits, and doorways whose proportions are argued over for years. They cast bells and tune them to one another, so that a hall's bells together sound a chord only that hall makes. Their sound tunnels make a footstep sing at a gate. They consider a well-built trap beautiful, the more so if it never has to spring. Gems are not jewellery: an uncut stone in a shrine niche is for looking into in transa, and to wear one is vulgar. Music is bells, low humming in parts, and slow work-chants that count. They hold beautiful what is square, permanent, exact and quiet.",
			"norms": [
				"servitude: no dwarf may own or be owned, but a debt worked off is not servitude",
				"magic: tolerated if its terms are known, feared if not",
				"same-gender love: unremarked; a marriage is a contract, and any two may make one",
				"marriage: a spoken contract of terms, renewed or ended every seven years",
				"outsiders and refugees: let in as tenants and diggers, never as equals",
				"debt: sacred to the letter, owed until paid, and may be sold on",
				"the dead: buried in stone, named on the walls, never raised and never forgotten",
				"salvage and ruins: Ilargian ruins are back pay; dwarven ruins are graves and not looted",
				"the surface: a human loss, not theirs; mildly curious, rarely gone to",
				"light and fire: steady pale light good; red and open fire distrusted",
				"justice: the terms as spoken, read by a disinterested seat-holder; fines in lei or labour",
				"gender and work: none; whoever can dig, digs; whoever goes down, rises",
				"age: those who walked out are revered; the young are trusted once they have gone down",
				"food: eat what keeps; waste of salt or fish is shameful",
				"honor and face: one's word kept to the letter is everything; showing feeling is weakness"
			],
			"opinions": [
				"the gods: The Sleeper owes us, Logiko keeps the books, and the rest can mind their own affairs.",
				"the Spearing: Our grandmothers dug that spear, so the dark is a debt, and we will collect it.",
				"the surface: A sad thing for the humans, but the dwarves never had the sky, so we never lost it.",
				"refugees: We let them in and feed them, and they repay it by digging; what more could anyone fairly ask?",
				"machines and tools: A tool you cannot see the workings of is a tool that can betray you.",
				"magic: Fine, if you know its terms; a power with no terms is a demon's bargain.",
				"the old civilizations: The Ilargians used us as diggers, so their vaults are back wages.",
				"strangers: Say your business twice and pay your toll, and you will be treated fairly, no more and no less.",
				"the rich: Wealth is salt kept honestly; a rich dwarf who will not go down is not respected.",
				"work: Work is what free people choose and slaves are made to do, and the difference is all that matters.",
				"drink: Thin beer daily, thick beer for the dead, and never drunk at the table.",
				"the deep powers: The Chain Below owes us everything, and one day we will be in a position to say so."
			],
			"superstitions": [
				"Never knock three times on stone: that is how the overseers in the pits called the count, and something below may answer.",
				"A bell that rings with no hand on it means a dwarf has died in the pits, and whoever hears it must say a name aloud, any name of the pit-dead, so the dead one is not forgotten."
			],
			"customs": [
				"Birth: the child is held up to the household's listening hole so the hall hears its first cry, and is told the name of the pit its line came out of before it is a day old.",
				"Coming of age: a young dwarf is counted grown when they first walk the hidden road as far as Teodrin and back, whether or not they bring anyone home; until then they may not sit in on the table.",
				"Marriage: terms are spoken before two witnesses, and the pair share a loaf of pesmar and a cup of thick beer; a seven-year renewal is a smaller feast with the same terms read again.",
				"Death: the body is laid in a cut-stone niche and sealed, the name is cut into the hall's name-wall, and the gem-keeper adds the death to the account kept for the Sleeper; thick beer is drunk standing.",
				"Hospitality: a guest's toll is waived for the first night if they arrive on a Squall evening, and they are given the best-lit room, which they will find dim.",
				"The rest day: every seventh day the forges are banked and the picks hung up, and households spend the waking hours at the shrines or copying the old ones' memories onto the walls."
			],
			"holidays": [
				"the Walking Out: the anniversary of the breakout from the Carcite pits. Every bell in every hall is rung at once, all the names of those who walked out are read aloud, and the freed brought home that year are seated first at the feast, ahead of everyone.",
				"the Quiet Bell: a fast day for the fall of Teodrin. No bell is rung from Zephyr to Squall, no one speaks above a whisper, nothing is cooked, and the toll gates stand open and unkept, the one day a year passage is free."
			],
			"sayings": [
				"Said twice is iron.",
				"Stone hid us; stone remembers.",
				"A debt is a chain you can see the end of.",
				"The wall hears what the mouth forgets.",
				"Free is not a gift. Free is a debt paid.",
				"No stalk under a dwarf's roof.",
				"Count the links before you curse the chain.",
				"Who went down is listened to; who stayed up is heard."
			],
			"oaths": [
				"By the Sleeper's stone.",
				"Said and heard, before Logiko.",
				"On my line's pit.",
				"May you dig for another's salt.",
				"Owned! (the worst insult, said of one who acts as a slave would)",
				"Back down with you.",
				"May your name be left off the wall."
			],
			"address": [
				"To a stranger: 'traveller', and after they have paid their toll, 'guest of the gate'.",
				"To an elder who walked out: 'grandmother' or 'grandfather', whatever the kinship; to any other elder, their name with 'old' before it: 'old Voica'.",
				"To a seat-holder: 'masar', and to a toll-master: 'vamar', or the name of their gate: 'Middle Gate'.",
				"To a gem-keeper: 'keeper', said quietly.",
				"To kin and close friends: 'link', as in a chain, said fondly.",
				"To a child: 'little free one'; to a freed one newly home, simply their name, as often as possible."
			],
			"language": "Their tongue takes Romanian as its model: soft hushing sounds, rolled r's, -escu and -ița endings, and words that seem to slide together. To humans it sounds like murmuring in a church, very low and very fast. They speak it at a near whisper even among themselves, a habit from the pits and the listening walls, and outsiders take this as secretiveness. It usually is.",
			"names": [
				"Men: Grigor, Toma, Vasilie, Codrin, Iosif, Marcu, Stancu, Radu, Doru, Mihnea, Tudor, Ilie",
				"Women: Ilinca, Voica, Sanda, Rada, Despina, Ruxa, Floarea, Anica, Maricica, Tudora, Vetuța, Zamfira",
				"Family names are not taken from blood. A line takes its name from whoever brought its first free ancestor home, with -escu added: a dwarf named Ilinca Grigorescu is descended from someone Grigor carried out. Those who walked out in the breakout itself took the name of their pit instead, so the oldest lines carry pit-names: Toma Sarepit, Voica Lowseam.",
				"A freed one newly home takes the rescuer's name, and the rescuer's household takes them in; a dwarf who has rescued several may have half a corridor bearing their name."
			],
			"words": [
				"leiu: a stamped salt disc, their measure of money (plural lei)",
				"vamar: a toll-master, keeper of a gate on the road",
				"masar: one who holds a seat at a hall's table",
				"sloboran: one brought home free from the pits",
				"pesmar: hard cakes of pounded salt-fish and mushroom meal",
				"Somnar: Jerdh, the Sleeper",
				"clopar: a bell-warden, who keeps a hall's bells and sounds its signals"
			],
			"speech": "They speak in short, exact sentences, low and level, with long pauses. They repeat terms back before agreeing to anything ('One leiu for the bed. One leiu for the bed. Said.'). They favour numbers, quantities and conditions over feelings, and say 'it is owed' or 'it is not owed' where humans would say 'that's fair' or 'that's wrong'. They rarely say 'I think' and never 'I promise' unless they mean it to the letter, which they always do. They answer a question with a question when they don't trust you, and use 'free' as the highest praise: 'a free piece of work', 'a free answer'. When angry they go quieter, not louder. They will not say anything private indoors, so a dwarf with something to tell you will suggest a walk.",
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
				},
				{
					"id": "standAtTheBell",
					"name": "standing at the bell",
					"what": "When a hall's bell strikes three, then three again, everyone in the hall stops exactly where they are and does not move until a single long stroke. Every floor-plate and door in a gate hall can be dropped or locked by the bells, and the bell-warden is springing them on something.",
					"shows": "The newcomer's first hour at Varnita Gate: the bells strike three and three, and every dwarf, tenant and trader in the gate hall freezes mid-step, a basket half-lifted. Somewhere a door crashes shut, and a minute later everyone moves again as if nothing happened.",
					"breaks": "One who moves on the bell is likely to fall through a floor, be locked in, or be taken for the thing the trap was set for. Anyone who survives it pays for the reset in lei and is watched by the bell-warden from then on.",
					"teaches": "A player is caught in a Varnita gate hall as the bell sounds for an intruder, and must keep still and watch the floor-plates to learn where the traps are and whom they are for.",
					"gives": "A player who keeps it can walk Ostravi halls safely when the bells are live, and a player who knows the bell signals can read what is happening anywhere in a hall from its sound.",
					"refs": [
						"ostravi",
						"ostraviHalls"
					]
				}
			],
			"regard": [
				"The Myeongol: Clever with a spring and stupid with a promise. They sell us our own iron back as lamps at four times its weight, and they think their oracle runs them, though everyone knows it's a few old gnomes behind a curtain. The Ostravi are half right about that, and wholly wrong that the gnomes are hoarding the Glass Shore's glass.",
				"The Dröfnung: Every one of them would bury us alive in our own halls and call it healing. They are a disunited rabble who breed faster than they think, and a drum-clan's ransom is paid in lei to the letter, because they keep terms better than most humans.",
				"The Corrani: Proud surface-keepers starving on a hill, who would sooner die looking at the stars than dig a decent room. The Ostravi count them as poor tenants and good for nothing but seed, and they take the Corrani hatred of the deep for cowardice, when it is grief.",
				"The Saltmeadow folk: Good diggers, loud talkers, and ungrateful. They signed their terms of entry twice, so the Debt Strike is plain theft of labour, and the tables are sure the gnomes or the Ember Penitents are stirring it up. They cannot see that the strikers simply cannot dig their way out of the debt.",
				"The Stillwater Kin: Most dwarves think they are a fishers' story, and those who have met them are sure they are the Black Oars by another name. The one Ostravi salt-pan keeper on the Mere's far shore knows they kept their own lamp burning below before the Spearing, and respects them more than any refugee for it, and tells no one.",
				"The Amber Court in Waiting: Dead lords with dead titles, who expect a dwarf to bow to a ship-captain thawed out last season. But their letters, ledgers and glass are worth a great deal of salt, so the Ostravi buy their knowledge, refuse their coin, and quietly hope their king stays in the ice."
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
			"selfName": "They call themselves the Myeongol, 'the ones who keep it running', and their towns together the Works. Others say the Myeongol, the vent-gnomes, or, behind their backs, the Tickers.",
			"people": "gnomes",
			"home": "The steam-towns of the great vents, joined by piped tunnels that carry steam, water and sound between them. Chief among them is the Hwaro Terraces, with about seventy gnomes. Smaller works sit at Sobang Deep and Seuryeo Crack, and lone vent-steadings hold a household or two each. All told the Myeongol are a few hundred souls. Their forebears were the halflings who kept their tools and went to the warm vents. Their grandparents' grandparents built the Stilled City of Ohwan, and they disown Ohwan as a careless house while sending crews to strip it.",
			"gods": "Jerdh comes first, as the Great Boiler. The world is his machine, and his warmth comes up through the vents as proof that he still runs, though he sleeps. A vent that cools is the Boiler idling, and a vent that shifts is the Boiler resettling. Logiko comes second, as the Plan behind the Boiler, the law every working thing obeys. Pyutra is the enemy, the rust in the joint and the ooze at the seal, and every chore of upkeep is prayer against her. They speak of Solarus as the great lamp that failed. Viviu is thanked for water, Boig blamed for a machine that works for no reason, and the rest of the gods are other people's superstitions. Their priests are the oil readers, old gnomes who pour a measure of vent-oil into a white dish and read the Boiler's will in its colour, sheen and spread. A clear amber sheen means go ahead, a dull film means wait, and lately some dishes show a thin red thread, which no reader will discuss in public. The faith asks for upkeep: inspect, oil, tighten, replace before failure. Their creed is that neglect is the only sin.",
			"spearing": "The Spearing was a machine failure. Solarus was a great lamp built badly, with no spare parts, no inspection and no one tending him, and he was run hard for a whole age until a fault let Balgur's spear in. The quenching was a safety cut-off, crude but working. The heart was a part pulled out of a dead machine. Every Myeongol child learns it as a lesson for anyone who will not maintain things. As for what to do, most say nothing: tend your own vent and sell lamps to the fools. A loud young faction says a lamp with its core removed can be refitted, and wants the heart recovered and the sun rebuilt properly this time, with inspection ports. The oil readers mutter that the red seam means someone is running the shell again on the wrong fuel, and that this always ends in an explosion.",
			"government": "Each town is run by its council, the Unfaulted, whose seats are held only by gnomes whose machine the council could not fault. Any office works this way: sluice warden, keeper of the light, master of the boiler halls, a council seat itself. A candidate builds a working machine that does that office's work: a better sluice-gate, a steadier lamp, a seal-tester. They set it running before the sitting council, which spends a day trying to find a fault: a leak, a waste, a part that cannot be replaced, a way it fails dangerous rather than safe. If no one can fault it, the candidate takes the office, and the machine goes into service with the builder's name on it. An office is held until someone builds a better machine for the same work and the council faults the old one, which can happen at any age. The master of a town's great boiler speaks first in council. Outsiders may try, and the council will fault them with real pleasure, but a machine is a machine. The world has never yet seen a non-gnome pass.",
			"family": "A household is a workshop, named for its first good machine, and it holds whoever works there: a couple or a trio, their children, apprentices taken in young, and an old maker or two. Gnomes marry at about thirty, once both have finished an apprenticeship. A marriage is a written partnership between workshops, with terms, and it can be renewed or wound down without shame. Children come few and late and are raised by the whole workshop. A child takes the name of the workshop that trains them, not the one that bore them. At sixty-four a gnome hands down their bench and goes out on the roads as a wandering mender for some years, to learn what the Works do not know. Many come home and sit on councils or read oil into their second century, and some never come back. The very old, past a hundred, are honoured for their memories and watched for their mistakes.",
			"tech": "Their power comes from the vents. Boilers take the vent's heat and drive pistons, bellows, hammer-trains, lifts and pumps, and a spring-tower is wound by steam each dawn to run a gallery's doors all day off one great spring. Their steam lamps hold white light behind thick green glass. They make wound springs, lock-work, valves, gauges, seal-testers, distillers to turn brine to drinking water, and water-sluices kept flooded against the oozes. Doors open by lever and counterweight, never by hand. They buy iron and brass from the Ostravi and glass from the Glass Shore, and they resent both. They refuse to build anything they cannot take apart and mend, and they refuse open flame near a seal. They distrust Ilargian and Ohwan things that work by means they cannot see. They will not sell a machine to a buyer who has not been shown how to maintain it, and they charge for the showing.",
			"light": "They stand near the top of the ladder: steam light, white and steady day and night, the best light below short of a sun. In a Myeongol town, light is proof of upkeep. A dim or flickering lamp is a shame to its workshop and a warning that something is failing behind it. They look down on oil fires as crude and dangerous, on glowing fungus as giving up, and on a magic sun as a thing no one built and no one can mend.",
			"food": "Fungus comes first: dozens of kinds grown on the warm lower terraces where the vent-heat lies, some waist-high, steamed or dried or pressed into cakes. The upper terraces grow pale greens under steam light, crisp and bitter: bitter-leaf, pale cress and a small white bean. Crayfish and blind eels are raised in the warm condensate tanks. Fish is bought smoked from the Ebbing Mere and counted a treat. They keep chickens in warm coops on the pipe-runs, and pale burrowing hogs that turn capstans and end in the pot. Water is the scarcest thing, distilled from brine at the cost of fuel and time, and they waste none of it. Everything is steamed over the vent's own heat, and nothing is wasted. Surface grain and fruit are almost unknown.",
			"measure": [
				"jaeun",
				"jaeun"
			],
			"money": "A jaeun is a short brass tube of salt, filled at a town's weigh-house to an exact weight and crimped and stamped shut. An unbroken stamp is proof of honest weight, so a jaeun is never opened to pay. Raw salt is taken only after it is weighed, and at one part in five less, for the trouble and the doubt. Ostravi lei are accepted by weight, grudgingly. A meal of fungus cake and bitter-leaf costs 1 jaeun. A cup of distilled water costs 1 jaeun, and nobody laughs at the price. A bed on the warm lowest terrace costs 2. A hired hand's day earns 3, and a Myeongol journeyman's 8. A small steam lamp costs about 200, and its showing another 20. Repairs are priced by the part, with a fee on top for whoever let it break.",
			"housing": "They build in terraces stepped around the vent, from riveted brass plate, cut stone and bought iron. Stalk is used only for scaffolds and crates, because it burns. Each workshop is a home: a bench room at the front on the pipe-run, sleeping lofts behind, and a heat-pipe through every room. Sleeping rooms are small, since gnomes need only about four hours. Everything has an inspection hatch. The lowest terrace holds hired hands of other peoples in stalk-and-plate lean-tos against the scrap heap. Empty workshops are sealed rather than given away. Some stand empty because their makers went out at the half-life and never returned, and some because a seal cracked under them years ago, with the ooze burned out and the walls still scorched. No gnome will live in one.",
			"clothing": "Close-fitting oiled leather and felted fungus-fibre, with nothing loose to catch in a gear. A tool apron has many small pockets. Thick glasses are worn by nearly every adult, often with extra lenses hinged on. A brass ring on the left thumb shows each office the wearer holds by a passed machine, and an old councillor may wear five. Gloves are taken off before shaking hands, because a gloved hand hides its calluses. Visitors in loose cloaks are thought sloppy and are watched near the machines.",
			"arts": "To them the most beautiful thing is a machine that runs for years with nothing wasted and every part replaceable. Its beauty is that it needs nothing and asks nothing. Their chimneys are tuned, so the Zephyr and the Squall play through them each day, and every town has its own chord. A gnome far from home gets homesick at another town's dawn. They engrave fine patterns on valve-covers, inside where only an inspector will see. They write long careful manuals in praise of particular machines, read aloud at feasts. Glass cases of unfinished machines hold ideas their makers could not yet make work, and are respected like unfinished poems.",
			"norms": [
				"servitude: no gnome is owned; hired hands are paid by the day and apprentices bound for years, which they insist is different",
				"magic: trusted only if it can be taken apart and explained; solar crystal is fuel, Ilargian work is suspect",
				"same-gender love: unremarked; a household is a workshop, and any partners who can run one may marry",
				"marriage: a written partnership between workshops, renewed or wound down by its terms",
				"outsiders and refugees: welcome as buyers, kept on the lowest terrace as workers, never trusted near a seal",
				"debt: a debt is a stuck valve; it has a term, and if the term runs out a machine is forfeit",
				"the dead: given to the boiler fire, never left to rot where Pyutra can use them",
				"salvage and ruins: stripping the dead cities is honest work, and taking from careless makers is no theft",
				"the surface: a dead, cold machine with nothing in it worth having but glass",
				"light and fire: steady steam light is decency; open flame near a seal is a crime",
				"justice: a wrong is a fault, heard before the council like a faulted machine, and paid in work",
				"gender and work: none; everyone is a maker and everyone takes a turn at the sluices",
				"age: standing comes from machines that still run, not from years; at sixty-four one goes out on the roads",
				"food: steam it, waste nothing, eat what the vent grows",
				"honor and face: face is a thing you built still working; it is lost when your failure is seen"
			],
			"opinions": [
				"the gods: the Boiler runs whether you pray or not, so do your upkeep and call that prayer.",
				"the Spearing: a badly kept lamp failed, and anyone who weeps over it should go and check their own seals.",
				"the surface: cold scrap, worth a trip only for the Glass Shore and whatever the Crowns' glassmakers knew.",
				"refugees: useful hands and good buyers, as long as they stay on the lowest terrace and off the machines.",
				"machines and tools: the only honest proof of a mind; a people without them is a people without excuses.",
				"magic: lazy engineering by people who did not want to show their working.",
				"the old civilizations: brilliant, careless and dead; strip what they left and learn from their mistakes.",
				"strangers: they will touch things; watch their hands and sell them a lamp.",
				"the rich: wealth is fine if it runs, and a hoard of unused salt is a seized engine.",
				"work: upkeep is the highest work, and building new before mending old is vanity.",
				"drink: a little fungus spirit at feasts, never on sluice duty; the drunk who misses a seal is remembered for generations.",
				"the deep powers: demons are pressure from below and need a stronger seal, but oozes are the real enemy, because they are patient."
			],
			"superstitions": [
				"A lamp that flickers three times in a row means a seal is weeping somewhere in town, and no gnome sleeps until someone has walked the sluices.",
				"Never whistle back at the Squall in a chimney: the music belongs to the Boiler, and answering it invites the ill wind to answer you."
			],
			"customs": [
				"Birth: each member of the workshop winds the baby's first spring-toy one turn, and the child keeps it as long as it can be mended.",
				"Coming of age: an apprentice becomes a journeyman when a repair they made alone has run a full year without fault, and the workshop eats together beside the mended thing.",
				"Marriage: the partners sign their terms before an oil reader, and each workshop gives the other a tool from its own bench.",
				"Death: the body goes into the boiler fire at the town's vent with the workshop standing by, and their best machine is run one last time and then handed on.",
				"Hospitality: a guest is seated on the warm pipe and offered a cup of distilled water, the dearest thing in the house; finishing it is the polite thing to do.",
				"The rest day: every seventh day no one builds, and everyone inspects: walking the pipes, testing seals, oiling joints, sweeping the sluice gratings."
			],
			"holidays": [
				"the Cold Day: once a year a town shuts its vent valves from Zephyr to Zephyr and inspects every boiler from the inside, while everyone shivers together. It marks the night Ohwan fell, and children are told that is what careless houses get.",
				"the Day of Faults: any gnome may bring a fault against any office-holder's machine before the council, and offices change hands; it is half trial, half feast, and much drunker than the Myeongol admit."
			],
			"sayings": [
				"Mend it before it breaks, and it never breaks.",
				"Who maintains it? Ask that of any gift.",
				"One cracked seal is one town.",
				"The sun was not killed; it was neglected.",
				"A machine you cannot open is a promise you cannot check.",
				"Steady light, steady house.",
				"Build new and you are clever. Keep old and you are wise.",
				"Ohwan was proud too."
			],
			"oaths": [
				"By the Boiler's steady heat (a solemn promise).",
				"Within tolerance (agreed, it will do).",
				"Seal it (it is settled, done, sworn).",
				"May your seals weep (a bitter curse).",
				"Rust take it.",
				"Pyutra's kiss on you (said of someone careless, worse than any insult).",
				"Ohwan's luck (said of a thing that will fail at the worst moment)."
			],
			"address": [
				"To a stranger: 'hand', as in 'Hand, keep back from that.'",
				"To an elder: 'old maker'.",
				"To an office-holder: 'Unfaulted', with the workshop name, as in 'Unfaulted Ryu'.",
				"To an oil reader: 'Reader'.",
				"To kin and workshop-mates: 'bench-mate'.",
				"To a child: 'small spring'."
			],
			"language": "Their tongue takes Korean as its model for sounds and names: soft-edged syllables, many vowel glides, final consonants clipped short, and family names put first. To others it sounds quick and murmured, like someone reading a list under their breath, broken by hard little stops like a ratchet catching. They write in a compact angular script that fits on a valve-cover, and they pride themselves that every machine's manual is written in it.",
			"names": [
				"Women: Sojin, Haeru, Seoyul, Bora, Yeonhwa, Mirae, Ilsun, Dahye.",
				"Men: Minbo, Jaeil, Taegil, Gyeom, Hyeonso, Dahan, Wonbae, Chulgi.",
				"Family names are workshop names, one syllable put first, taken from the workshop that trained a gnome rather than the one that bore them: Baek, Ryu, Seo, Gang, Ho, Do, Pyo, Jin.",
				"A gnome who changes workshops changes name, so Ryu Sojin trained at the Ryu bench, and her brother may be Gang Minbo.",
				"A gnome who has passed a council machine may add its name in formal speech, as in Baek Haeru of the Third Sluice."
			],
			"words": [
				"jaeun: their salt measure, a crimped brass tube of salt of honest weight",
				"Yunmok: an oil reader, their priest",
				"bichae: a steam lamp",
				"tolmi: a steamed cake of pressed fungus and crayfish, the everyday meal",
				"sseulip: bitter-leaf, the pale green grown under steam light",
				"teolbo: a pale burrowing hog kept to turn capstans and for meat",
				"Hwagong: the master of a town's great boiler, who speaks first in council"
			],
			"speech": "Precise and a little impatient, in short complete sentences, as if dictating a manual. They speak of everything as machinery: a plan is 'within tolerance' or 'out of true', a sad person is 'running rough', a fool has 'no inspection hatch', an argument has 'seized'. They ask 'Who maintains it?' of almost anything, and 'What did you mend today?' as a greeting. Numbers are exact, never 'about'. They correct grammar and pronunciation unasked. Praise is rare and grudging: 'it will hold' is high praise and 'it runs' higher still. Contempt is quiet and polite, a long patient explanation of something the listener did not ask about.",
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
				},
				{
					"id": "mendedThing",
					"name": "the mended thing",
					"what": "Before a Myeongol will sell anything of worth to a stranger, the stranger must show something they have mended with their own hands: a boot, a strap, a pot, a knife. A people who cannot mend their own things cannot keep a machine, and selling them one is wasting it.",
					"shows": "A newcomer asks to buy a steam lamp, and the gnome holds out a hand and says, 'Show me what you mended.' A Saltmeadow porter ahead of them in line sheepishly produces a patched waterskin, and is turned away because the patch leaks.",
					"breaks": "A stranger who shows something mended by someone else and is found out is never sold to again in any Myeongol town. The workshop that caught them sends word down the pipes.",
					"teaches": "A player must mend something broken and important to them, well enough to pass a gnome's inspection, before Hwaro will sell them the lamp a failing town needs.",
					"gives": "A player who keeps it can buy steam lamps, springs and lock-work at the Works. A mend good enough draws a gnome's grudging respect, and with it the first offer of an apprenticeship at a lowly bench.",
					"refs": [
						"myeongol"
					]
				}
			],
			"regard": [
				"the Ostravi: solid builders of pumps and bells with no feel for fine work, sitting on the metal the Works need. The gnomes are sure they hide a tunnel to the Glass Shore, and the Glass Quarrel is the proof. They are wrong that the dwarves cannot do fine work; the Ostravi simply refuse to sell it.",
				"the Dröfnung: a people who threw away the one gift that makes a mind useful. The gnomes think them pitiable and dangerous, and wrongly believe they will one day run out of numbers. Every Myeongol child is told the goblins are what gnomes would be without tools.",
				"the Corrani: proud surface-keepers who pray for a broken lamp to relight itself, and who would rather starve than eat fungus. The gnomes think their steam-houses are clumsy imitations of gnomish work, and that the Corrani cannot mend them; this is half true.",
				"the Saltmeadow folk: loud, practical and good at carrying things, and the best of the humans because they adapted. The gnomes mistake their patching for mending and are always surprised when Saltmeadow work holds.",
				"the Stillwater Kin: odd, silent fishers who have kept the same Naphtha seeps alight for generations, which the gnomes call the nearest thing to proper upkeep any human has managed. They suspect, without evidence, that the Kin stole the knowing of it from gnomes long ago.",
				"the Amber Court in Waiting: thawed ghosts who think they still own the world. Their knowing of clear glass could break the Works' hold on light, so the gnomes want it, fear it, and mean to buy it before anyone else does."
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
			"selfName": "Dröfnung, 'the Unbroken', meaning the rock that was never cut. The Ostravi call them drum-goblins, the Myeongol call them the Refusers, and most humans just say 'the drums', because that is all of them most humans ever meet.",
			"people": "goblins",
			"home": "They live in untouched natural caves scattered through the wild deep. The strongest clans hold the Drumhollows, a green-lit maze whose drums carry through the rock to three towns. Smaller clans squat in worm-trails and flooded grottoes wherever no one has cut stone. All of them together count perhaps three hundred, a number that swells and crashes with every litter and every raid. Their forebears were the halflings who refused the Owl's sharpened stone in the Age of the Sun and never left the living rock. Their kin who took the stone went to the vents and became gnomes, and the Dröfnung have not forgiven them.",
			"gods": "Jerdh is everything: the sleeping body of the world. His bones are the rock, his blood is the water, and the oil is the sweat of his long fever. Every mine, quarry and forge is a wound in his flesh. The other gods are his nightmares, and the Dröfnung drum to keep them quiet. Balgur is the burning dream in his belly, a brother he dreams of strangling. Solarus was a fever-dream that has now broken, and good riddance. Ilargia is the dream he weeps over, so her name is never said aloud, out of pity for him. Pyutra is honoured as his own cleansing rot, the thing that eats a wound clean, and old raiders pray to her before they burn a digger's camp. The Twelve are 'the sun-folk's stone dolls', and they are mocked. The Owl, who first taught a halfling to sharpen a stone, is the root of all sin. Some priests whisper that the Owl was Logiko wearing feathers. Others say Lapurra, since the Owl stole the stone's edge from Jerdh. The priests listen to the rock and the worms, and their rites are drumming, sleep-songs and salt-stones pushed into cracks for the Sleeper to taste. The faith asks for bare hands, untouched stone, and the breaking of every tool a goblin can reach.",
			"spearing": "The Spearing was the earth's fever breaking. For an age the diggers poisoned Jerdh, with the dwarves' pits, the Ilargian roads and the gnomes' vent-taps, until his body threw off the heat in one great burning. The cold that followed is the cool cloth on his brow: Jerdh healing. What should be done is to finish the cure. Every wound must be closed, every digger driven off or broken, and every forge put out. When the last cut is healed, the Sleeper will wake whole and forgiving. Lately the priests preach that he is waking early and angry at the wounds still open, and that his anger will fall on the slow as well as the guilty. They do not agree on whether the red seam on the dead sun is the fever coming back or the last of it burning off.",
			"government": "Each clan is ruled by its priests, the Ómvakar, 'echo-wakers'. Commoners give them food, labour and obedience in return for the drums that keep the nightmares off. Among a clan's priests, the one who has kept a crystal longest speaks first, so the oldest rules, and the oldest priests are very old indeed. A priest is made one way only. When a commoner drums alone in the deep caves and a tunnel-worm answers through the rock, and an old priest hears it, that commoner is taken up, given a crystal and never again counted among the common. Anyone may try. Most who drum too long in the worm-trails are simply eaten. Rumour says an outsider once did it, and the priests have never settled whether that made him a priest. For each raid, the priests name a raid-leader from among the commoners, usually whoever broke the most tools last season. The office lasts until the raid comes home. Clans have no overlord. A clan whose priests grow weak is raided by its neighbours until its commoners are absorbed, and that is the 'disunited wreck' outsiders see.",
			"family": "Goblins breed fast, with short carryings and three or four litters a year, so a commoner mother is rarely without a nursing litter. Commoners pair by season. A pairing ends without quarrel when the litter is weaned, and many pair again with the same mate out of fondness. Litters are raised together in warm pens by the aunts: commoners past bearing, or those the priests have told not to bear. A child knows its litter-mates better than its parents. Commoners live hard and short and are old at twenty-five. Few pass thirty, and one who reaches forty is whispered about. Priests take what mates they please and father few, but they live for generations. Children taken in raids are raised in the litter-pens beside goblin pups, and after a few years many of them will not go home when ransomed.",
			"tech": "They refuse tools: anything cut, sharpened, carved, forged or spun. They hold this as the first law of the faith, and they live by it more strictly than any other people below lives by anything. What they allow is what Jerdh gives already shaped. A stone found sharp is 'the Sleeper's tooth' and may be used as it lies, but to chip it is sin. Commoners argue endlessly over whether a given stone was found that way, and priests rule on it. A good share of 'found' edges were found with help. They use bone and sinew, chewed and knotted by hand. Hides are softened with teeth and stretched over natural stone hollows to make drums. They carry fire in found stone bowls from burning seeps, and fight with fists, thrown stones, teeth, and numbers. They know the rock better than anyone, its ringing, its cracks, the worm-trails, the places where oil weeps. They make no metal, no cloth, no cut stone and no machine. Every tool they capture they break and hang as a trophy.",
			"light": "They stand on the lowest rungs of the ladder by choice. Their light is glowing fungus, a dim green, with fire carried from natural gas vents and oil seeps that burn on their own. A sun is the worst thing they can imagine. A crystal hoisted over a town, to them, is a fever brought back on purpose and a nightmare given a pole to hang from. They believe bright light pains the Sleeper's eyes through the rock and keeps him dreaming badly. They raid lit towns harder than dark ones. The sickly glow of their priests' crystals is the one strong light they live beside, and they do not call it light at all. They call it the scab's shine.",
			"food": "They eat whatever the earth gives and the raids bring. Fish, crayfish and eels are caught by hand, tickled out of cold pools, or stunned with a thrown stone. Wild fungus is gathered where it grows, never planted in rows, because tilling is wounding. Spores are spat onto good damp rock instead, which the priests allow. They hunt cave game in packs with stones and bare hands. A tunnel-worm brought down by a whole clan is a feast for days. Most food is eaten raw or seared on a burning seep. They keep no beasts, but they eat raided chickens with relish. The priests teach that diggers' bread is poison, yet commoners eat every crust they can steal, and the priests rarely ask. Fresh water belongs to the clan that holds the pool, and that is the cause of half their wars.",
			"measure": [
				"sölt",
				"sölts"
			],
			"money": "Wealth is counted in sölts, salt-stones found in brine seeps and drying pools and used just as they lie. A sölt is never carved, broken or stamped. It passes hand to hand, and each holder licks it to taste that it is true. A stone the size of a goblin's thumb-joint is one sölt, and a fist-sized stone is worth about ten, depending on who is weighing it. A day's hard labour fetches one sölt. A handful of fungus and a seared fish fetch one. A sleeping niche far from the crystal shrines costs two, while commoners sleep near the shrines for free, which is why they die young. A caged digger is ransomed for forty to sixty, more if they were skilled. Stamped Ostravi lei and Myeongol brass tubes are taken only at half their weight. A lei must be 'healed' by dropping it into a brine pool until it crusts over into an honest stone, and the brass is broken and thrown away.",
			"housing": "Nothing is built. They live in caves exactly as the earth made them, sleeping in natural niches, ledges and pockets. A clan prizes a cave whose ceiling rings when struck. Stones Jerdh has dropped may be moved and piled into windbreaks against the Squall, but never shaped. Mushroom stalk, which is growth and not earth, may be broken off and lashed with sinew into screens and pen-fences, though strict priests call even that close to sin. Walls are hung with hides, bones and the broken tools of raided diggers, rows of snapped picks and rusted saws, each one a boast. A cave that a digger has ever cut is abandoned as a scar.",
			"clothing": "They go barefoot always. Their big feet feel the Sleeper's pulse, and a goblin in boots is a goblin who has gone over. Commoners wear little: tooth-softened hide at the hips, and stripes of clay and ochre gathered from stream-beds, never dug. A commoner's stripes show their clan and litter. Raiders wear cords of knotted sinew strung with teeth from broken saws. Priests wrap themselves in tunnel-worm skin, pale and ridged, and wear their crystal at the throat in a cage of knotted gut. A priest's skin goes grey and papery with the years, and the more papery the more feared. Long hair is worn loose by all. Cutting hair is a small wound, so they let it grow until it tangles and falls out on its own.",
			"arts": "Drumming above everything. Each clan has a great drum, a curtain of flowstone or a hollow rock-throat in its home cave, struck with bare palms and leg-bones. The great drums of the Drumhollows can be heard through the rock in three towns. The small drums are hide stretched over stone bowls the earth made, and every goblin has one. Beats are a language: warnings, calls, mourning, sleep-songs for Jerdh. They paint with wet clay and fingers on stone that the drips will wash clean in a season, since art that lasts is a scratch on the Sleeper. They hold beautiful whatever the earth made untouched: a column of flowstone, a chamber that hums, a pool so still it holds the fungus-light. They sing in rough unison, and a full clan singing in a ringing cave is said to make strangers weep without knowing why.",
			"norms": [
				"servitude: captives are caged and made to carry, fetch and drum, never to dig; their children are raised as goblins",
				"magic: the earth's own gifts, like hiding in stone, are holy; every other god's magic is a nightmare and light-magic is filth",
				"same-gender love: unremarked; love is the commoners' own business, and litters are the priests'",
				"marriage: commoners pair by season and part without blame; priests take whom they please",
				"outsiders and refugees: anyone who digs is an enemy; a stranger with bare hands may sit and talk",
				"debt: a licked stone binds the licker, and a debt dies with the debtor, which in a short life is soon",
				"the dead: given back whole to a natural crack, never buried in dug ground and never burned",
				"salvage and ruins: cut-stone ruins are scars to be shunned; tools taken from them are broken, food and salt kept",
				"the surface: the Sleeper's cooling skin, a scab to be left alone until it heals",
				"light and fire: found fire from seeps is allowed, struck fire is sin, bright light pains the Sleeper",
				"justice: priests judge by drum and silence; the guilty sleep beside the crystal shrine or are cast into cut tunnels",
				"gender and work: anyone raids, drums or hunts; mothers nurse and the aunts raise the litters",
				"age: priests are revered for their long years; a commoner who grows old is whispered to be stealing life",
				"food: eat anything the earth or a raid gives, raw or seep-seared; never plant in rows",
				"honor and face: honour is tools broken and diggers caged; the worst shame is to be seen holding a shaped thing"
			],
			"opinions": [
				"the gods: There is the Sleeper, and there are the bad dreams he is having, and you drum to quiet the dreams.",
				"the Spearing: It was a fever breaking, the diggers' poison burned out of him, and the cold is his healing.",
				"the surface: It is his skin cooling, and anyone climbing up to cut the dead out of the ice is picking at a scab.",
				"refugees: They came down soft and harmless and then they started digging rooms, so now they are diggers like the rest.",
				"machines and tools: Every tool is the Owl's beak, and a goblin who sharpens a stone has started becoming a gnome.",
				"magic: The rock's own gifts are holy, and the rest is borrowed from his nightmares and will turn on whoever borrows it.",
				"the old civilizations: The moon-folk cut the first roads through his flesh and the dwarves did their digging for them, and every ruin is an old wound.",
				"strangers: Look at their hands first; if they hold nothing shaped, hear them out, and if they do, break what they hold.",
				"the rich: A dwarf with a vault of stamped salt is a thief who carved up the Sleeper's sweat and called it money.",
				"work: Fetching, hunting, drumming and raiding are work; digging, building and making are wounding.",
				"drink: Fermented fungus-mash is drunk at the Long Drum and at deaths, and diggers' brewed drink is fine to steal.",
				"the deep powers: The Chain Below are the burning dream walking about; fight them when they come, and never take their bargains, because their fire is the worst wound of all."
			],
			"superstitions": [
				"If your drumming echoes back to you twice, a worm is listening, and it is deciding whether you are a priest or a meal.",
				"Never sleep on your back: the Owl lands on an open chest and whispers how to sharpen things."
			],
			"customs": [
				"Birth: a new litter is passed a salt-stone to lick, the first taste of the Sleeper, and each pup is named at the first drum after it opens its eyes.",
				"Coming of age: a young goblin goes on a first raid and comes home with a digger's tool to break before the clan, and the broken piece is hung with their name drummed over it.",
				"Pairing: two commoners share a niche and a drum for a season, and the clan drums a short beat for them; parting is marked by nothing at all.",
				"Death: the body is carried whole to a natural crack and slid in, feet first, so the Sleeper takes it back; the clan drums a slow beat until the Squall comes.",
				"Hospitality: a guest is seated on bare stone, fed from the host's own hand, and offered a salt-stone to lick, and refusing the lick is an insult.",
				"Rest: on the night after each Long Drum no one raids, hunts or quarrels, and the clan lies close together and listens to the rock."
			],
			"holidays": [
				"the Long Drum: the night the Squall runs longest each season, when the whole clan drums until the Zephyr to keep Balgur's nightmare from waking the Sleeper badly.",
				"the Count of Broken Things: once a year the trophies of tools broken in the season are counted aloud on the great drum, and the raid-leader with the most is feasted on worm-meat."
			],
			"sayings": [
				"A found edge is a gift; a made edge is a wound.",
				"The Sleeper feels every pick.",
				"Short life, loud drum.",
				"Look at the hands before the face.",
				"Stamped salt has forgotten where it came from.",
				"The worm answers who it likes, and eats who it doesn't.",
				"Cut stone never stops bleeding."
			],
			"oaths": [
				"By his bones and his blood.",
				"May the worm answer me last.",
				"Owl take your hands! (a grave curse, wishing a person into tool-use and ruin)",
				"Digger's spawn! (the commonest insult)",
				"May you die in a cut room.",
				"I lick it true. (said when swearing to a bargain or a statement)"
			],
			"address": [
				"to a stranger: 'Hands?', asked bluntly, and then 'bare-hands' if they show them empty",
				"to an elder commoner: 'long-lasted', said with a touch of suspicion",
				"to a raid-leader: 'breaker'",
				"to a priest: 'Ómvaki' or 'Ear of the Sleeper', with eyes on the floor",
				"to kin: 'litter-mate' for siblings, 'aunt' for whoever raised them",
				"to a child: 'pup'"
			],
			"language": "Their tongue takes Icelandic as its model. It is throaty and heavy with ð, þ, long rolled r's and doubled consonants, and it runs in clipped bursts like drumbeats. Speakers drop into a beat when they argue. To others it sounds like stones grinding in a stream: guttural and fast, with sudden silences. A good deal of meaning rides on drummed patterns tapped on chest or stone while speaking, so a goblin talking with empty hands at their sides is saying less than they seem.",
			"names": [
				"Hroði",
				"Gnúpur",
				"Skarfi",
				"Urki",
				"Bjölli",
				"Drölli",
				"Hnefi",
				"Snöf",
				"Hylla",
				"Grýla",
				"Vöttra",
				"Ösk",
				"Fjóla",
				"Krumma",
				"Family names: a commoner takes their mother's name with -lingur, 'of the litter of', so Urki Hyllulingur is Urki of Hylla's litter, and litter-mates share it. A priest drops the litter-name and takes the name of the place where the worm answered: Snöf Djúpgjá, 'Snöf of the Deep Crack'."
			],
			"words": [
				"sölt: their measure of salt, a found salt-stone, uncarved and licked true",
				"Ómvaki: a priest, literally 'echo-waker'",
				"gnúfi: a common goblin, one of the many short-lived",
				"gröfnir: a great tunnel-worm",
				"hrýfa: a priest's crystal",
				"sárari: a digger, any person who cuts the earth",
				"dynhol: the clan's great drum, the ringing rock in the home cave",
				"svepgrautur: fermented fungus-mash, their drink"
			],
			"speech": "In the common tongue they speak in short hard bursts, often in threes ('No pick. No saw. No lie.'), and they tap the beat on their chest or a rock as they talk. They say 'him' or 'the Sleeper' for the earth and 'wound' for any mine, cut or building, and they avoid the words 'make' and 'build', saying 'found' or 'given' instead. Everything is 'his': his bones (stone), his blood (water), his sweat (oil). They ask 'Hands?' before anything else, call outsiders 'diggers' without meaning it as an insult, and judge age and worth bluntly ('You will be dead before me. Talk fast.'). Commoners are quick, crude and often funny. Priests speak slowly, in a dry whisper, and are never interrupted.",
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
				"the Ostravi: The worst diggers there are, born from the Sleeper's will and gone wrong. They carve his bones into halls and his sweat into stamped coins, and the Dröfnung believe the Ostravi chose slavery under the demons because they loved digging so much, not knowing the dwarves were dragged there in chains.",
				"the Myeongol: Kin who took the Owl's stone and went soft at the vents, drinking the Sleeper's warmth through brass straws. They are hated more bitterly than any digger because they were once the same people, and the goblins are sure gnomes secretly envy them, which no gnome does.",
				"the Corrani: Sun-worshippers who pray for the fever to come back and grow green things under stolen light. They are thought harmless only so long as they stay up on the ice, and the goblins wrongly believe they dug the first wound into the deep.",
				"the Saltmeadow folk: Loud refugees who learned the deep fast and now cut salt from the brine pans and seams like little dwarves. They are raided often, and the Dröfnung half-respect them for carrying loads on their backs instead of building roads.",
				"the Stillwater Kin: The quiet ones by the water who never dug, so the priests half-believe the Sleeper himself hid them. The goblins rarely raid them, mistake them for some lost Earth Children wearing human skins, and are wrong.",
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
			"selfName": "They call themselves the Corranwyr, the folk of Corran. Everyone else says Corrani, and the adapters say 'the keepers' with a curl of the lip.",
			"people": "humans",
			"home": "Greywater Hollow, the last mild valley of Corran Vale, where thirty-odd of them still live under the open sky by hot springs and glass. Some twenty more hold the upper ledges of the Stair Camps, as near the surface as they can stand and as far down as they will go. All told they are perhaps sixty souls, and fewer each winter. Their forebears were lake-fishers and hill-shepherds of Corran Vale, a country of black lakes, stone sheepfolds and wet green slopes. They came down in the second wave about eighteen years ago, when the Vale's last valleys froze, or refused to come down at all.",
			"gods": "Solarus first and nearly only. He is not dead but sleeping, struck and wounded, his fire drawn in the way a hurt man curls around his wound. They pray chiefly to two of the Twelve. Hope keeps the world's faith alive while he sleeps. Mercy keeps his dreams kind, so that he wakes loving his children and not angry at how far they fell. The other Twelve are honoured on their days and otherwise left alone. Greed is blamed for every adapter. Viviu is thanked quietly at the Greywater springs as the one who keeps the water warm. Jerdh is the thief who hides men from the sun, and they will not pray to him; his caves are where the faithless go. Balgur is the Striker, never prayed to and seldom named. The Lunars' moon is a cold false lamp. Their keepers are elder women and men who tend a small shrine to Hope or to Mercy. At each Zephyr they lead a short waking hymn, sung upward. At each Squall they sing a low dreaming song so that he sleeps easy. The faith asks patience, the surface ways kept whole, and no going down further than need drives you.",
			"spearing": "The Striker threw his spear, and the sun took the blow and drew his fire in to keep the world from burning entirely. The Charlands show how close it came. The heart-tearing is a lie told in the deep to make men despair: a sleeper's heart beats slow and dark, that is all. The red seam on the disc is his eyelid stirring, and he will wake within the elders' lifetimes. Some say he will wake when the elders who remember him are all gone, and that is a fear no one says aloud. What should be done is to keep his ways, stay near the sky so he finds his children where he left them, and refuse the deep's bread and the deep's bargains. A few of their young whisper the Penitents' reading, that the seam is the Striker's fire poured into an empty shell. Saying so in Greywater ends a conversation.",
			"government": "A council of Gwelan rules both Greywater and the upper ledges. These are elders who saw the sun with their own eyes. One takes a seat by standing before the sitting Gwelan and telling a sunrise: its colours, its warmth on the face, which hill it came over. The others question them until they are satisfied the memory is true and not a story learned at a grandmother's knee. Anyone born below can never sit. The youngest Gwelan, Nesta Cefnwy, was six at the Spearing and is thirty-seven now. Seven seats are filled of the twelve, and every death is a crisis no one plans for. Lesser offices are given by the council to whoever it trusts, young or old: the well-keeper, the ledge-warden who searches those going up the Stair, the oil steward who rations lamp oil, and the shrine-keepers of Hope and Mercy. One rises to these by service and by being seen to keep the ways. In private, some Gwelan have begun to wonder whether a thawed Ambershore elder, who saw the sun far longer than any of them, could be given a seat. Others would sooner the council die out.",
			"family": "Three generations under one roof, the eldest ruling the hearth. Marriages are arranged by elders between Corrani families, sealed with a keepsake given as pledge, and expected to make children for the sun to wake to. Children are fewer each year, because hungry women miscarry and young couples slip down the Stair to the adapters. A child born below is called dark-born, tenderly at home and cruelly in a quarrel. Such a child is raised on stories of a sun it has never seen and will never govern. The old are fed first in a famine, which is why the young go hungry and why they leave. Runaways are not spoken of at table. Their place stays set, empty, for a year, and then it is cleared.",
			"tech": "Muscle, oil and the hot springs. They keep hand-pulleys, rope hoists on the Stair ledges, hand-pumps and stone channels that lead spring water through the steam-houses, spindles, hand looms, and tools of true timber and old surface iron, mended until there is more mend than tool. Their steam-houses are their great work: frames of salvaged timber glazed with whatever glass could be carried or cut. Spring-steam warms them and oil braziers help on the coldest nights. They refuse to farm fungus. They distrust gnomish machines but have bought two steam lamps for the council house, and they pretend this is not hypocrisy. Glass is the thing they lack most. One cracked pane in a steam-house can kill a crop.",
			"light": "Oil lamps for everyday, bought dear from below and carried up. One beeswax candle per household burns on feast days and by the keepsake shelf. In Greywater, moonlight is gathered through steam-house glass, and on bright moon nights the whole valley seems to glow. They will not use glowing fungus at all: a fungus glow is deep-light, and lighting a lamp from it is like drinking from a sewer. To them every flame is a small stand-in for the sleeping sun, borrowed and humble, and must point upward. To light a lamp is a prayer, and to let one go out carelessly is a slight to him.",
			"food": "Fish where they can get it, which is their old way from the Vale's lakes. They take small pale fish from the Greywater pools, and the Stair families buy smoked fish from the Ebbing Mere while pretending not to know who caught it. The steam-houses give them kale, leeks, small bitter turnips, a few rows of oats and beans, and herbs worth their weight in salt. They keep surface hens in the steam-houses, the last of the Vale's flocks, and an egg is a gift for a wedding or a sickbed. Frozen mutton cut from sheep that froze on the old pastures thirty-one years ago was once their mainstay. The near flocks are eaten out now, and crews must walk two days onto the ice for a carcass. There is no fungus bread under any roof. Hungry folk do eat mushrooms outside, standing up, and never speak of it. Grain is rare and bread is a feast. A whole loaf of oat bread marks a wedding.",
			"measure": [
				"pinch",
				"pinches"
			],
			"money": "Salt by the pinch, as when salt was seasoning on a Vale table. A pinch is honestly small. They count it into a palm with the thumb and forefinger and argue about whose fingers are thick. They take Ostravi lei grudgingly at about twenty pinches to the disc. They take Saltmeadow fistfuls by weighing them, which always starts a quarrel. Old Vale silver is kept but no longer spent. A cup of water on the Stair costs ten pinches. A bowl of leek-and-fish broth costs twenty. A rug-space on an upper ledge for the night costs thirty. A surface egg costs fifty, and a day's hauling up the Stair pays about eighty. A twist of surface seed, ten good oats or six beans, fetches four hundred pinches or more, and the Hollow no longer sells it to anyone who eats fungus. Gwelan are paid in food, not salt, and say so with pride.",
			"housing": "In Greywater, the old Vale farmhouses still stand: thick dry-stone walls, turf roofs under packed snow, timber lintels black with age. Of the twenty-odd houses, nine stand empty, their families dead or gone down the Stair. Two have been stripped of their roof timbers for steam-house frames, and their walls stand open to the stars. The steam-houses cluster around the springs, and the best of them are warmer than any home. On the Stair's upper ledges, the Corrani live in lean-tos like everyone else. Theirs are propped with timber posts cut from the frozen dead's houses, and each has a keepsake shelf, which they are proud of. One cave-room on the highest ledge is sealed with stone and timber. It is the council's lodging below, and it has the Stair's only real door.",
			"clothing": "Wool and only wool if it can be had: fleeces stripped from the frozen flocks and spun by hand, and old surface coats patched with each other until no one remembers the colour. Hide is for adapters. Every Corrani stitches a line of yellow or gold thread at the collar, the sun's mark, unpicked and resewn onto each new garment. The elders still wear broad-brimmed sun hats, felted and stiffened, against a sun that has not shone in thirty-one years. They will tell anyone who laughs that he will be bright when he wakes. Adapters' hide and Saltmeadow back-packs look to them like beggars' clothes.",
			"arts": "Singing above all: the waking hymns at dawn, sung upward in parts, and the dreaming songs at dusk, sung so low they are nearly humming. A Corrani choir in a cave is something even Ostravi stop to hear. Lap-harps of true timber, strung with gut, are each a family treasure. Quilts are embroidered with sunrises over named hills, so that the dark-born will know them. The finest art is the telling: an elder describing one sunrise exactly, which children learn word for word. Beauty to them is gold, green, a real horizon, and the grain of old timber worn smooth by hands.",
			"norms": [
				"servitude: no Corrani sells his labour against a debt; Ostravi tenancy is slavery with a ledger, and a family that takes it is shamed",
				"magic: gold sun-magic is holy, all else suspect, and Lunar tricks are plain devilry",
				"same-gender love: let be quietly, but such a couple is expected to foster an orphan for the sun",
				"marriage: arranged by elders, Corrani to Corrani, sealed with a keepsake; marrying an adapter is leaving",
				"outsiders and refugees: the first cup to anyone; Vale folk welcomed home, others may rest but not stay",
				"debt: owe a pinch, pay a pinch, and never owe the deep",
				"the dead: buried face up and as high as can be carried; never sold, never thawed, officially",
				"salvage and ruins: surface ruins are kin's houses, taken from with a word; deep ruins are unclean",
				"the surface: the true home; every step down is a fall",
				"light and fire: a flame points upward and is never lit from fungus glow",
				"justice: the Gwelan hear it, and the worst sentence is to be sent down the Stair",
				"gender and work: both haul; women keep the steam-houses and hens, men the pools and the ice-cutting",
				"age: the old rule and are fed first; the born-below never sit in council",
				"food: no fungus bread under the roof; surface food is near holy, fish allowed",
				"honor and face: never admit hunger, because that would admit the deep has won"
			],
			"opinions": [
				"the gods: The sun sleeps, Hope and Mercy keep watch, and the rest of the gods are either his kin or his enemies.",
				"the Spearing: A blow he took for us, from which he will wake. The red seam proves it, and saying otherwise is the Striker's work.",
				"the surface: It is home, frozen but not lost, and the people who stay on it will be the first he sees.",
				"refugees: Give them the first cup and pray for them, but a family that keeps walking down was never worth keeping.",
				"machines and tools: A good timber tool is a friend; gnomish brass is clever and soulless, though the council's two lamps are a necessity.",
				"magic: The sun's gold heals and is his gift; anything from the moon, the deep or the dead is a trap.",
				"the old civilizations: The Ambershore were sun-folk like us, and their frozen halls deserve respect, not looting; the Ilargian roads are cold and wrong.",
				"strangers: Polite at the door, measured by what they ate today and whether they say the sun sleeps.",
				"the rich: Wealth below is salt dug by slaves; real wealth is seed, eggs and glass.",
				"work: Hard work is prayer, and idle hands are how the deep gets in.",
				"drink: Spring water first, a little oat-beer at weddings; fungus liquor is poison for the soul as well as the gut.",
				"the deep powers: The Chain Below are the Striker's dogs, the Penitents are traitors, and the Ostravi wardens are slavers who pray."
			],
			"superstitions": [
				"Never sleep face down, or the deep learns your face and comes looking for it.",
				"An egg with two yolks means the sun turned over in his sleep, and the household should sing that night."
			],
			"customs": [
				"Birth: the newborn is lifted toward the sky, or toward the top of the Stair, and named aloud with its family's Vale farm name, even if it will never see the farm.",
				"Coming of age: at sixteen a child is walked to the Greywater ridge on a clear night to look at the sleeping sun, and an elder tells them a sunrise word for word.",
				"Marriage: the families exchange keepsakes as pledge, the couple shares the year's best egg, and there is oat bread if any can be found.",
				"Death: the household sings the dreaming song over the body for a night and a day, then carries it upward to be buried.",
				"Hospitality: the first cup at the door, then the seat facing up the Stair or toward the eastern ridge for the guest, and the best food the house will admit to having.",
				"The rest day: on the first day of the week, kept by the old surface count, no hauling is done, all lamps but one are put out at dusk, and the elders give the telling."
			],
			"holidays": [
				"the Longest Day: midsummer by the surface count, when every lamp in Greywater is lit at once and set facing east, the elders tell every sunrise they remember, and the children try to stay awake till the Zephyr.",
				"the Dark Day: the anniversary of the Spearing, a fast with no lamps and no food from Squall to Squall, ending at the Zephyr with the waking hymn and the names of everyone lost on the way."
			],
			"sayings": [
				"He sleeps; he does not die.",
				"Timber remembers the sun; stalk never saw it.",
				"Going down is quick. It's the way back up that's long.",
				"A pinch saved is a pinch for the morning.",
				"Who eats from the dark, sleeps in it.",
				"Don't wake a sleeper by shouting at him.",
				"Fair morning, and may he see it. (said at the Zephyr)"
			],
			"oaths": [
				"By Hope's open hand.",
				"As he sleeps and as he'll wake.",
				"Mercy keep him dreaming.",
				"May you die in the dark and lie face down.",
				"Stalk-hearted! (to a coward or turncoat)",
				"Go eat fungus, then. (to someone who has lost the argument and won't admit it)"
			],
			"address": [
				"to a stranger: traveller, or friend from the stair",
				"to an elder: old mother, old father",
				"to an office-holder: Gwelan and the name for a council elder, or Warden, Steward, Well-keeper for the lesser offices",
				"to a priest: Hope-keeper or Mercy-keeper",
				"to kin: cousin, for anyone of Corrani blood, however distant",
				"to a child: little sparrow, after a surface bird none of the children have seen"
			],
			"language": "Their tongue is modeled on Welsh: double l's breathed through the side of the mouth, soft dd's, w and y used as vowels, and long names that run like water. It is spoken in a rising, falling lilt. To others it sounds like singing interrupted by throat-clearing. Dwarves think it beautiful and gnomes think it imprecise. Most young Corrani on the Stair speak the common tongue better than their own, and their grandparents mourn it.",
			"names": [
				"Bryn",
				"Eluned",
				"Gwil",
				"Tegan",
				"Rhodri",
				"Mabli",
				"Cadell",
				"Nesta",
				"Iolo",
				"Gwenllian",
				"Emrys",
				"Seren",
				"Owain",
				"Angharad",
				"Dafydd",
				"Heledd",
				"Family names are the name of the farm, lake or fold the family left in Corran Vale: Morfa, Cefnwy, Pengallt, Llanerran, Hafodwen, Tal-y-Corran. A dark-born child still takes the farm name, so 'Nesta Cefnwy' names a person and a hillside under the ice."
			],
			"words": [
				"pinch: their measure of salt",
				"Gwelan: an elder of the council, one who saw the sun",
				"caddrew: a steam-house, a glass growing-house over the springs",
				"llwydig: fungus bread, and anything grown in the dark; an insult in the mouth",
				"pallen: an adapter, one who has given up the sun; spoken as a slur",
				"prennach: true timber, surface wood, as opposed to stalk",
				"dark-born: a child born below, who can never sit among the Gwelan"
			],
			"speech": "They speak the common tongue with a lilt and a tag: 'isn't it,' 'mind you,' 'there's lovely.' They always use the future tense for the sun: 'when he wakes,' 'he'll see that,' never 'he was.' They count prices in pinches, even while paying in lei. They talk of weather they no longer have, saying fair morning at the Zephyr, a raw evening when the Squall rises, and wishing for rain. They are proud and stiff with strangers until fed or flattered, then warm and sentimental, and they return to the Vale in every story. Hunger shows in what they won't mention: no one says 'I'm hungry.' They say 'I've eaten,' and their voice is too light.",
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
				"the Ostravi: Fair-spoken slavers who keep a ledger instead of a whip; their bells are lovely, their debts are chains, and no Corrani should owe them a pinch.",
				"the Myeongol: Clever, cold, and charging a fortune for a lamp; the Corrani think them a people with no god but their own boilers, and envy their glass more than they will ever say.",
				"the Dröfnung: Cave-devils who hate every honest spade; the Corrani wrongly believe they eat their captives, and are surprised to hear that the goblins also think the deep is a wound.",
				"the Saltmeadow folk: Loud turncoats who speak the sun dead and dig salt for dwarves; they took Corrani young in, and the Corrani will not forgive them for that or for being right about fish.",
				"the Stillwater Kin: A fishers' tale, and if true, then cowards who hid in the dark while the Vale froze; the Corrani find the idea that anyone chose the deep before they had to almost obscene.",
				"the Amber Court in Waiting: Sun-folk out of the ice, half-mad and wholly to be pitied, who name the sun Father Above as if he were far away; yet they saw him for years, and some Gwelan look at them with a hunger they don't admit."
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
			"selfName": "They call themselves the Szikéri, 'the riders of the salt flat', and still say 'we riders' though no Szikéri under fifty has sat a horse. Others call them the Saltmeadow folk or Meadowers. Corrani keepers call them 'the Fistfuls', and not kindly.",
			"people": "humans",
			"home": "Perhaps three hundred live below, spread thin. The largest share is in the stilt-villages and salt pans of the Ebbing Mere, where they are the near-shore fishers. Most of the human debt-tenants in the debt-camps of Varnita Gate are theirs, and their porters' lodges stand at the toll houses of the Long Salt Road. A few households live at the lower ledges of the Stair Camps. Their forebears came from the Saltmeadow, a flat country of salt marsh, barley and horse herds on the surface. They came down in both waves. The first wave, thirty-one years ago, was mostly tithed or enslaved within a season. The second came about eighteen years ago, when the last Saltmeadow valley failed, and brought horses that all died below inside three winters.",
			"gods": "Solarus comes first, but as a dead hero, not a sleeping one. He fell fighting, he took the blow so the world would not burn whole, and he died well. The living honour him by surviving, and every year one of them lives is a year he bought. They speak of him only in the past tense: 'he was', 'he gave', 'when he shone'. There are no prayers asking him for anything, because the dead cannot give. They thank him at meals with a pinch of salt dropped in the lamp-oil. Their daily prayers go to two of the Twelve. They pray to Prosperity, the cow, for full nets and a good market, and to Cunning, the cat, for the clever way out, the better bargain and the lie that saves a child. At any water, fresh or brine, they pray to Viviu, who can only make and never take, for fish, births and boats that come back. They have no priests. The oldest woman at each salt pan or lodge leads the water-prayer at dawn when the Zephyr blows, and any headman may bless a boat. The faith asks for little beyond living: don't waste what he died for, don't lie down and die, and don't give the Chain Below anything you can keep. Many Saltmeadow folk quietly add Lapurra, the thief-goddess, to the dawn prayer, and nobody admits it.",
			"spearing": "Balgur threw the spear, Solarus fought him in the sky and lost, and he quenched his own fire rather than let the whole world burn. That was a warrior's death, chosen. The sun is a corpse, his heart is stolen, and no one is coming back. To wait for him to wake, as the Corrani do, is to insult his choice and waste his gift. What should be done is to live, breed, fish, dig and bargain until the deep is ours, and to pay back nothing to the Chain Below but trouble. They read the red seam on the dead disc as 'the last coal in a cold hearth', or say that Balgur is hollowing out the corpse to wear it. Either way it means harder times, not hope. A loud handful of the young say the dead are owed vengeance, and talk of following the Ostravi rescuers down to the Tally Pits. Their elders tell them that revenge is how you join the dead early.",
			"government": "Each village, lodge or camp has a headman, man or woman, who is whoever the most households will lend a boat to (see the lent boat). In the debt-camps, where nobody owns a boat, they lend carrying-frames instead. A headman decides disputes, speaks for the village to the Ostravi and the traders, and sets who fishes where. The office lasts exactly as long as the boats stay lent. When enough households call their boats home, the headman is done, often in the middle of a sentence. There is no office above the headman. When villages must act together, as now in the Debt Strike, the headmen meet loudly at the water and whoever holds the most boats among them speaks first. Elders have no office, but an elder's open grudge (see the shouted grudge) can sink a headman inside a week. A stranger can become headman. It has happened twice, and both times it ended in a grudge.",
			"family": "A household is whoever shares a boat or a pan: usually a couple, their children, a grandparent, and often a cousin or an orphan taken on as a hand. Marriage is a bargain struck between two households, loudly, with salt counted in front of witnesses. A love match is fine, so long as the fistfuls are argued properly. Children are wanted and many, because 'the dead need us to be more'. A child carries loads from the age of six and is mending nets by eight. The old are kept and listened to, because they remember the horses and the open sky. But the old are expected to work until they drop, and an elder who sits idle is pitied more than honoured. Orphans are never left. Any household that can feed one takes one, and sets it to work at once. That is kindness among them, though it doesn't look like it.",
			"tech": "Muscle, oil and water. On the Ebbing Mere they run brine-pumps and grinding stones off water wheels in the river, the only machines they are truly proud of. They boil brine down in iron pans over pitch fires, since no sun dries it. Their boats are stalk frames skinned in eel-hide and pitched black. They make carrying-frames, forehead straps, nets, fish-smokers, rope of fungus fibre, and stilt-houses lashed rather than nailed. They will buy a gnomish lamp or a dwarven pump, mend it badly and use it until it dies, and they see no shame in that. They refuse nothing that works. They have no patience for a tool that is beautiful but slow.",
			"light": "They stand low on the ladder and don't much mind. They use oil lamps and pitch fires at the pans, glowing fungus along the stilt-walks, and, in a headman's house, one bought gnomish steam lamp, run only for bargaining and births. Light to them is for working by, not praying to. A Szikéri household will put its lamp out to save oil and sit talking in the dark, which shocks other humans. They do not dream of a town sun the way the Corrani do. A sun crystal, to them, is something to sell.",
			"food": "Fish first: black-brine cod, eels, pale crayfish, all of it salted, smoked or both. Smoked eel is the dish of every feast. They eat fungus bread, flat and hard, baked on the pan-fires, and a sour fungus porridge. They keep chickens in baskets slung under the stilt-houses, and eat eggs on rest days. Cave crabs and brine-moss are poor folks' food. Barley is a memory. In the first years they traded nearly all their seed barley for salt-pans and boats, and the Corrani have never forgiven them for it. A barley cake now is a wedding food, made from grain bought at a terrible price. Horse meat is spoken of with a strange tenderness, because the last horses were eaten. Everything is too salty for anyone else.",
			"measure": [
				"fistful",
				"fistfuls"
			],
			"money": "Salt is counted in fistfuls: one closed fist of coarse pan-salt, heaped. Whose fist it is gets argued at every trade (see the paying hand). A day's carrying on the Long Salt Road earns three fistfuls, and a dangerous day earns five. A meal of eel and fungus bread is one fistful. A bed on a lodge floor is one, a dry stilt-loft two. A small boat is about sixty fistfuls. They take Ostravi lei willingly at about a fistful to the disc, and then argue over whose fist was meant. The dwarves always weigh a fistful a shade light, which is a grudge every pan has shouted. They take Myeongol jaeun only to sell on, and Corrani pinches only as a joke. Their own debts to the Free Halls are counted in lei, and every Szikéri can tell you to the fistful how much faster that debt grows than their back can carry.",
			"housing": "On the Ebbing Mere they live in stilt-houses of lashed stalk over the brine shallows, joined by plank walks. The houses are tarred against rot, with chicken-baskets beneath and moss beds on the roofs. In the debt-camps of Varnita Gate they sleep in rows of stalk-and-hide lean-tos against the outer hall's square stone, or in the empty cut rooms the Ostravi let at a price. Porters' lodges along the Long Salt Road are long shared rooms with a fire-pit and a rack for frames. Wherever they live, the house faces the water if there is water. Over every door hangs a horse-brass or a bit of harness.",
			"clothing": "They wear eel-leather and oiled fungus-cloth, crusted white at the hems from the pans. Porters wear a broad forehead strap that leaves a pale groove across the brow, and they are proud of it: it is how one rider knows another. Hair is grown long and braided like a mane, men's and women's both, and cutting off someone's braid is the gravest insult. Old riding coats from the surface are worn on feast days by whoever inherited them, patched until little of the first coat is left. A headman wears nothing special, but everyone knows who it is.",
			"arts": "Their art is songs: carrying songs with a walking beat, and the old riding songs sung in a gallop rhythm by people who have never ridden. Every porter knows forty of them. They hammer horse-brasses from scrap, and a fine one is a wedding gift. They tie knot-charms for boats. They tell stories, long, loud and contradicting each other, about the herds, the open meadow, and the day the last horse died. They hold a full net, a fat child and a good bargain beautiful. Craft for its own sake is a gnome's vice.",
			"norms": [
				"servitude: Selling your own labour, even into debt, is survival and no shame. Selling another person is unforgivable, though the 'any means' teaching makes this a line some cross.",
				"magic: Fine if it works and the price is fair. Nobody trusts what they can't haggle over.",
				"same-gender love: Ordinary. A household is whoever shares the boat.",
				"marriage: A bargain between households, struck aloud with salt counted. Love is welcome but not required.",
				"outsiders and refugees: Taken on readily if they can carry or fish. Watched closely if they can't.",
				"debt: A debt to kin is holy. A debt to the dwarves is a yoke to be got out from under however one can.",
				"the dead: Buried quickly near water, with salt in the mouth. They are mourned loudly and not waited for.",
				"salvage and ruins: Everything left lying is fair game. Leaving a usable thing behind is the real waste.",
				"the surface: A lost country to sing about and never go back to.",
				"light and fire: Light is for work. Burning oil for show is foolish.",
				"justice: Grudges are spoken openly and settled by payment, a beating or exile. The headman judges what the crowd can't agree on.",
				"gender and work: Everyone carries, fishes and pans. Strength and stamina decide the work, not sex.",
				"age: The old are heeded for memory but expected to work to the end. The young are expected to be loud.",
				"food: Eat everything, salt everything, waste nothing. Refusing food you're offered is an insult.",
				"honor and face: Lose face loudly, win it back loudly. A quiet man is suspected of plotting."
			],
			"opinions": [
				"the gods: Solarus died well and is owed our survival, the cow and the cat are the useful ones, and anyone still praying for the sun to come back is wasting breath he paid for.",
				"the Spearing: It was a battle, and he lost, and the world is ours now to keep or throw away.",
				"the surface: Good for songs and thaw-salvage, and anyone who still lives up there by choice is too proud to be saved.",
				"refugees: Every one of us came down that stair, so feed them, then put them to work by morning.",
				"machines and tools: Use anything that works, mend it with spit, and laugh at gnomes who'd rather polish it.",
				"magic: If it puts fish in the net or salt in the fist, pay for it; if it can't be priced, walk away.",
				"the old civilizations: The moon-folk built good roads and fine vaults, and both are better used by the living.",
				"strangers: Loud talk and a fair fist make a friend; a stranger who won't haggle is hiding something.",
				"the rich: Every rich man got rich somehow, and it's worth finding out how.",
				"work: Carrying is the one honest thing left in the world, and a rider with a load on their back owes nobody.",
				"drink: Fungus beer and eel-brandy at every bargain, and a deal made sober isn't trusted.",
				"the deep powers: Pay the Chain Below only when there's no other way, lie to it whenever there is, and never let it see you afraid."
			],
			"superstitions": [
				"Never count your catch aloud before the boat is tied up, or Viviu takes the difference.",
				"If you dream of hoofbeats, someone in your household will die or marry within the month, and you'd better know which before you spend salt on it."
			],
			"customs": [
				"Birth: The newborn is carried to the nearest water at the next Zephyr and its feet are dipped while the oldest woman asks Viviu to let it float. Every household nearby brings a fistful of salt.",
				"Coming of age: At about fourteen a child carries a full adult load from one toll house to the next without setting it down. That evening they are given a forehead strap and their first braid is tied as a mane.",
				"Marriage: The two households bargain over the bride-salt in front of the whole village, as loudly and long as possible. A quick agreement is thought unlucky. The couple then share a barley cake, the one barley most will eat that year.",
				"Death: The dead are buried within a day, near water if there is any, with a fistful of salt in the mouth. The mourners shout the dead person's best bargain and worst grudge over the grave, and then go back to work.",
				"Hospitality: A guest is given smoked eel and a cup of beer, and is expected to talk. A silent guest worries the house. A guest who stays a second night carries water or mends a net.",
				"Rest day: One day in seven the pans are banked and the boats stay tied. People mend, visit, bargain over marriages and air grudges at the water. Eggs are eaten."
			],
			"holidays": [
				"the Last Ride: The day, about fifteen years ago, when the last Saltmeadow horse died below and the whole village ate it together rather than let it go to waste. It is kept with smoked meat, riding songs sung in gallop time, and the old telling everyone exactly how the meadow smelled. It is half wake and half feast, and it ends drunk.",
				"Full Pan Night: The night the year's biggest salt boil is drawn off the pans. Every household brings its fist to be measured against the headman's, and the night's arguments set the fistful for the coming year."
			],
			"sayings": [
				"He died so we'd live. Don't make it a bad bargain.",
				"A rider without a horse is still a rider; ask the load.",
				"Speak the grudge or swallow it; there's no third way that doesn't end in a grave.",
				"The cat eats where the cow can't.",
				"Big fist, small heart.",
				"Brine floats a boat better than tears.",
				"Lend the boat, learn the man.",
				"Light the lamp when there's work; the dark's free."
			],
			"oaths": [
				"By the last horse!",
				"On my fist (a promise to pay)",
				"As he shone, I swear (a solemn oath, in the past tense)",
				"May your boat come back without you.",
				"May your fist shrink.",
				"Go and wait for the sun, then (a curse meaning: go and starve like a keeper)",
				"Viviu sink you."
			],
			"address": [
				"to a stranger: 'rider', whatever their people, or 'friend' when about to bargain",
				"to an elder: 'old rider', or 'ladó' to one who truly sat a horse on the surface",
				"to an office-holder: the headman is 'csolnár', or just by name with 'boat-holder' added when angry",
				"to a priest: there are none; the woman who leads the water-prayer is 'mother at the water'",
				"to kin: 'herd-brother', 'herd-sister', or 'my saddle' for a spouse",
				"to a child: 'colt' or 'filly', whatever the child's sex"
			],
			"language": "Their own tongue takes Hungarian as its model for sounds and names: stress on the first syllable, long vowels, 'sz', 'zs', 'cs' and 'gy' sounds, and word-endings piled on. To others it sounds fast, emphatic and always faintly argumentative, as if every sentence were the start of a price. Most speak the common tongue at the pans and lodges and keep their own for songs, curses and haggling among themselves.",
			"names": [
				"Women: Ilka, Zsófi, Réka, Tünde, Lenke, Vilma, Kata, Dorka, Boróka, Etelka, Piri, Gizi",
				"Men: Bence, Árpi, Gyula, Csaba, Imre, Lajos, Ferkó, Bodor, Szilárd, Ottó, Peti, Jenő",
				"Family names come first, as in 'Dobos Ilka' or 'Kanizsai Bence'. They are the names of the old horse herds and their brands on the Saltmeadow, so a family name says which herd one's grandparents rode with. Families whose herd is forgotten take the name of their first boat below, which old families mock."
			],
			"words": [
				"fistful: their measure of salt, one heaped closed fist",
				"csolnár: a village headman, 'the one the boats are lent to'",
				"hátló: a porter, 'back-horse'; said with pride by porters and as an insult by anyone else",
				"ladó: an elder who rode a horse on the surface",
				"pörkenye: smoked eel, the feast dish",
				"bukkó: their hard flat fungus bread",
				"zsómer: a salt pan and the iron boiling-tray over it"
			],
			"speech": "Loud, quick and full of numbers. They speak in prices, counts and comparisons ('that's two fistfuls of trouble', 'worth a lent boat'). Horse talk runs through everything: 'saddle up' for getting to work, 'rein in' for calm down, 'colt' for anyone younger. They always speak of the sun in the past tense, even in idle phrases: 'when he shone', 'it was like noon once'. They interrupt as a sign of interest and repeat an offer back louder as a sign of agreement. A Szikéri who goes quiet is angry. Grudges are spoken outright, with names. They swear easily and laugh at their own misfortunes, but never at their dead. Typical lines: 'Saddle up, colt, the eels won't salt themselves.' 'He gave us the dark to live in. Live in it, then.'",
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
				"the Ostravi: They are fair to the letter, and the letter is a noose. Every Szikéri owes or knows someone who owes a dwarf, and they respect the Ostravi's fist while swearing to break their ledgers.",
				"the Myeongol: Clever little lamp-sellers who would rather let a town go dark than see their work mended by an honest hand. Their prices are a grudge nobody has shouted loud enough yet. (In truth the gnomes look down on the Szikéri far less than on most peoples, for they do at least mend things.)",
				"the Dröfnung: Mad, toolless and dangerous, but their ransoms can be bargained down if you come with open hands and a loud voice. The Szikéri wrongly think the goblins hate them less than other diggers, because they only pan salt.",
				"the Corrani: Proud, hungry cousins starving to death on their principles, still waiting on a dead god. The Szikéri never forgive the keepers for calling them blasphemers, and never stop sending oil up the stair on the quiet for the young ones.",
				"the Stillwater Kin: The silent far-shore people, who row with the Black Oars and won't say how long they've been here. The Mere's Szikéri blame them for every raid, and the shouted grudges against them are the oldest on the water.",
				"the Amber Court in Waiting: Frozen lords who wake up demanding chairs. They are worth thawing for what they know about glass and ledgers, worth robbing for their amber, and worth laughing at the moment they call a Szikéri porter 'peasant'."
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
			"selfName": "They call themselves the Kytöväki, \"the folk of the kept fire\", and say it rarely aloud. The fishers of the Ebbing Mere call them the far-shore folk, the Quiet Ones, or worse. The few Ostravi who deal with them call them the Wet Hearths.",
			"people": "humans",
			"home": "Three stilt-hamlets and a scatter of hooded seep-houses on the far shore of the Ebbing Mere. They lie behind a maze of brine channels their forebears dug and keep dug, because the oozes would not cross salt water. Fewer than sixty of them live there now, in eleven households. Their founders came down, they say, about nine generations ago by a flooded sea-cave from a surface coast whose name they have lost or will not give. The old cords say it had white cliffs and a winter that lasted half the year. The flooded way, the Drowned Stair, still opens at the back of the largest hamlet. It is half silted and black, and no one has swum its length in living memory.",
			"gods": "Solarus comes first, but not as a god in the sky. To the Kin he is a spark entrusted to them: the founders carried a coal of true sunfire down the Drowned Stair and set it to a Naphtha seep, and every seep-fire on the far shore was lit from that one. They pray to the flame, not to the dead disc, and they call it the Kept Sun. The vision that sent the founders below came from the Thirteenth of the Twelve, whom they call the Night Watcher, the keeper of secrets. They honour the Watcher above the Family, and they think surface folk who forget him are fools. Of the Family they keep only Mercy and Nurture, at births and deaths. Viviu is the water that kept them safe, and they thank her at every channel. Pyutra is the ooze and the rot, and they scrub for her. They do not speak of Balgur at all; they call him only \"the one below\". There are no priests. The eldest woman who keeps the first seep is the nearest thing, and each household's seep-tender says the rites at its own fire: a word at hooding and unhooding, and an eel's first cut given to the flame. The faith asks silence, patience and tending. A fire let out through carelessness is the gravest sin they know.",
			"spearing": "They say the Spearing was foretold, and that it is no catastrophe but a prophecy coming true. The Night Watcher showed their foremother the sun going dark, and the founders went below to keep a spark of him safe. To the Kin, the refugees are latecomers who were warned in their own legends and did not listen. What should be done is the quarrel of their age. The old cords say a day will come when the Kept Sun is carried up to relight the sky, and the elders say: not yet, keep tending, keep hidden. The young have seen the red seam on the dead disc, and some say the day has come, or that the one below is stealing it. A few of the restless join the Black Oars for want of anything else to do with their anger.",
			"government": "The eldest woman, the keeper of the first seep, rules by the fire she tends. She hoods and unhoods it, settles quarrels, names the household seep-tenders and the boat-masters, and decides who may cross the channels. She chooses her own heir, not always the next eldest, and ties a knot of white cord at her wrist. When the keeper dies, the heir takes the seep and is called the eldest from that day, whatever her age, which the old men grumble about. Seep-tenders and boat-masters hold office at the keeper's word and lose it the same way. An outsider can never keep the first seep. But anyone, even a stranger, who saves a seep-fire from going dark, or brings back a lost light, may be named a tender of that seep. Tenders sit at the keeper's fire when she asks for counsel.",
			"family": "A household is the people who light by one seep: grandmother, daughters and their husbands, unmarried sons, and whoever the household takes in. Husbands move to their wife's seep. The household's eldest woman owns its fire, and a man who marries in takes its house-name. Children are few and precious, because there are so few Kin, and cousins are reckoned by knotted lineage cords to keep marriages from coming too close. That is why the Kin now quietly need outsiders, and hate needing them. The old are honoured as those who have tended longest. A grandmother who can no longer stand still sits by the seep and is asked about everything.",
			"tech": "Muscle, oil and water. They dig and keep brine channels with stone and stalk spades, and they work sluice-boards that flood a channel to drive an ooze back or to cut a path. Their boats are long and narrow, stalk sealed with Pitch, and rowed with muffled oars. They build hooded seep-wells of stone and copper so the Squall cannot reach the flame, and their eel traps and weirs are the best on the Mere. They tie their cords and write nothing. Records, debts and lineages are all knots. They will not buy gnomish lamps (\"a bought light is not a kept one\"), and they have no water wheels. They mistrust anything that ticks. Iron is scarce and comes from the Ostravi salt-pan keeper in trade for eel.",
			"light": "High on the ladder for humans: ever-lit Naphtha seeps, tended in every house for generations, burning a rich steady orange under stone hoods. The first seep burns with a faint gold edge that the Kin say is the sun's own colour, and outsiders say is a trick of the oil. Light to them is duty, not wealth. A fire is kept, never owned, and to let one out is to fail the sun. They keep their hamlets dim toward the water side so the fishers will not see how much light they have, and that secrecy is part of why the fishers hate them.",
			"food": "Eel first, smoked, salted, boiled in brine, or eaten raw and thin on feast days. After eel come pale crayfish, the blind fish of the far shallows, and brine-moss, a grey-green moss that grows on channel walls near the seeps' warmth and is pounded into cakes. They grow fungus on floating stalk rafts. A few households have taken chickens from the near shore in the last ten years, and the elders think it shameful. Anything green is a wonder. Fresh water comes from drip-catches in the roof and a single sweet seep-spring behind the first hamlet, which the keeper rations.",
			"measure": [
				"knot",
				"knots"
			],
			"money": "Salt is kept on salt-cords, knotted cords of eel-gut with one knot for each measure of salt held in the household's salt-crock. The cord is the record, and the crock the store. A Kin pays by untying knots onto another's cord before a witness, and the salt changes crocks later, or never, between Kin. Outsiders must bring real salt. A day's labour on the channels is worth two knots, a meal of eel and moss-cake one knot, and a bed by a seep three knots, though strangers are rarely offered one. An Ostravi lei is reckoned at a knot, grudgingly, and Saltmeadow fistfuls and Corrani pinches are argued over and weighed. Their own trade is mostly smoked eel and channel-salt sold through the dwarven salt-pan keeper, who asks no questions.",
			"housing": "Stilt-houses of stalk and Pitch-sealed hide stand over the brine, built around a stone seep-well at the centre of each floor, so the house is literally built around its fire. The oldest seep-houses are stone, cut low into the shore rock by the founders, and they are lived in still. Narrow walkways and plank bridges join the hamlets across the channels, and the bridges can be pulled up. Two seep-houses stand empty and hooded with no flame. One went dark in a fever year and its family died out. The other's family left to join the Oars, and the Kin will not relight a seep left in shame. A Saltmeadow family, newly taken in, lives in a tarp shelter on the outer channel bank and is not yet allowed across.",
			"clothing": "Oiled eel-skin and fish-leather, close-fitting, undyed and grey-brown, with hoods drawn up near the water. Everyone wears their household's salt cord knotted around the waist, and a long cord means a rich house, though it is rude to count another's knots. Seep-tenders wear a soot thumbprint on the brow, renewed at each unhooding. The keeper wears a white cord at her wrist, and so does her heir. Young people who row with the Oars blacken their cords, and their elders pretend not to see.",
			"arts": "Knot-work above all. Lineage cords the length of a hall record every marriage and birth for nine generations, and a skilled knotter can read a family's whole history by touch in the dark. They sing low and slow on the water, in rounds with long silences in them, and the songs are said to carry the way back up the Drowned Stair. They carve eel-bone into small flame-shapes. They hold beautiful a flame that does not flicker, still water, and a thing done for so long that no one remembers who began it.",
			"norms": [
				"servitude: no Kin may be owned or sold; they will barter an outsider's labour for years but call it debt, not chains",
				"magic: mistrusted except the tending of fire; visions are honoured only from the keeper",
				"same-gender love: tolerated quietly, so long as the household's seep still has an heir",
				"marriage: the husband moves to the wife's seep; matches are checked against the lineage cords",
				"outsiders and refugees: latecomers who did not listen, kept beyond the channels unless the keeper says otherwise",
				"debt: a knot owed is a knot owed until death, and then the household owes it",
				"the dead: weighted and given to the still water of the Mere, never left on land",
				"salvage and ruins: what is found in the water belongs to the water's keeper; ruins are the latecomers' business",
				"the surface: the home they left on purpose; no Kin goes up until the day of carrying",
				"light and fire: a fire is kept, never owned; letting one die is the worst sin",
				"justice: the keeper decides; the worst punishment is to be refused a light",
				"gender and work: women own the fires and the cords; men row, fish and dig the channels; either may tend",
				"age: the longer one has tended, the more one is heard",
				"food: eel first, a cut of every catch given to the flame, nothing green wasted",
				"honor and face: silence is dignity; to explain oneself to an outsider is shameful"
			],
			"opinions": [
				"the gods: The sun is not dead but kept, here, by them, and the Night Watcher who warned them deserves more thanks than he gets.",
				"the Spearing: It was foretold and it came; grief is for those who were not warned.",
				"the surface: A place they left on purpose and will go back to only when the Kept Sun is carried up.",
				"refugees: Latecomers who ignored their own legends, now crowding the shore and blaming the Kin for it.",
				"machines and tools: A spade, an oar and a cord are enough; ticking things break and then you have nothing.",
				"magic: Most of it is the one below's or the Lunars' tricks, and a careful person keeps away from it.",
				"the old civilizations: They forgot to keep anything, and that is why they are gone.",
				"strangers: A stranger is a question with no answer yet; let them wait across the channel.",
				"the rich: Rich is a long cord and a steady fire; anything more is showing off.",
				"work: Tending is work that never finishes, and that is its worth.",
				"drink: Eel-wine is for the feast and the funeral; a drunk tender lets fires die.",
				"the deep powers: The one below is not to be named, his envoys not to be heard, and his tithe-takers cannot cross the channels."
			],
			"superstitions": [
				"Never blow out any flame, not even a candle; hood it or let it starve, or a seep somewhere goes dark.",
				"Never row across a still patch of water where no ripple moves; the Watcher is looking up through it, and he will learn your secret."
			],
			"customs": [
				"Birth: the newborn is held up to the household seep and given the name the keeper chose, and the first knot of its own cord is tied that night.",
				"Coming of age: at about fifteen a young Kin tends the household fire alone through a whole Squall, and in the morning is given a full cord of their own.",
				"Marriage: the groom rows himself across to the bride's seep-house at the Zephyr, and the two households knot their lineage cords together where everyone can watch.",
				"Death: the body is wrapped in eel-skin, weighted with shore stones and lowered into the deep middle water of the Mere at moon-dark, with a lit wick that burns down as it sinks.",
				"Hospitality: a guest across the channels is given hot brine broth and a seat facing away from the fire, so they do not stare at it.",
				"The rest day: on the day after each new moon no boats go out, and each household relays the stones of its seep-hood and recites its lineage cord aloud."
			],
			"holidays": [
				"the Lighting Down: the anniversary of the day the founders set the first coal to the first seep. Every household brings a taper to the keeper's fire to relight its own from it, and the whole shore goes dark for one breath beforehand.",
				"the Telling Night: once a year since the Spearing, the Kin sit up all night and the eldest recites the founders' vision word for word. The young listen for whether the day of carrying has come."
			],
			"sayings": [
				"A bought light is not a kept one.",
				"They were told too. They only didn't listen.",
				"Still water keeps what it is given.",
				"Tend first, speak after, and better not to speak.",
				"One knot is one knot, even in the dark.",
				"A fire doesn't care who you were, only whether you came back to it.",
				"The latecomer always shouts loudest at the door."
			],
			"oaths": [
				"By the Kept Sun.",
				"On my fire, and may it go out if I lie.",
				"Watcher hear it.",
				"May your knots come untied.",
				"Go dark, then.",
				"Back to the Stair with you."
			],
			"address": [
				"To a stranger: \"latecomer\", flatly, or nothing at all until spoken to twice.",
				"To an elder: \"long-tender\".",
				"To the keeper of the first seep: \"Eldest\", whatever her age.",
				"To a seep-tender: their house-name alone, as \"Uppola\".",
				"To kin: \"cord-brother\", \"cord-sister\", or the given name.",
				"To a child: \"little spark\"."
			],
			"language": "Their tongue takes Finnish as its model: long words, doubled vowels and consonants, stress always on the first syllable, and soft k's and h's. They speak it in low, even voices with long pauses. To the fishers it sounds like water running under a hull, or like someone counting under their breath, and the fishers swear the Kin use it to curse them. Among themselves they use a great deal of silence and touch; a knot pressed into a palm can say a whole sentence.",
			"names": [
				"Aino",
				"Sirkka",
				"Lempi",
				"Venla",
				"Kerttu",
				"Ilta",
				"Hilja",
				"Marjut",
				"Veli",
				"Tuomas",
				"Ilmari",
				"Oskari",
				"Pentti",
				"Joel",
				"Aaro",
				"Kalle",
				"Family names belong to the seep-house, not the father: Uppola, Kalvala, Syvänen, Lepola, Ruokola, Saarvi. A man who marries in takes his wife's house-name, so \"Veli Uppola\" means Veli who lights by the Uppola seep."
			],
			"words": [
				"suolnau: the knotted cord on which a household keeps its salt count",
				"solma: a knot of salt, one measure",
				"Liekatar: the keeper of the first seep, the Eldest",
				"kytevi: a household seep-fire",
				"ankeri: eel",
				"kalvesam: brine-moss, the grey-green moss pounded into cakes",
				"myöhkä: a latecomer, any refugee who came down after the Spearing"
			],
			"speech": "Short, flat and slow, with long silences that strangers rush to fill, which the Kin find telling. They answer a question with a question, or not at all. They prefer \"kept\", \"tended\", \"still\", \"late\" and \"told\", and they speak of the sun in the present tense, as something in the next room (\"the sun is resting in the Uppola seep tonight\"). They never say \"sorry\". They count things aloud by knots. A Kin is marked by doubling the soft middle consonant of a name (\"the Merre\", \"Illa\" for Ila), by never naming Balgur, and by calling every refugee \"late\" without meaning it kindly.",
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
				"the Ostravi: The only outsiders the Kin trade with, through one quiet salt-pan keeper. They respect a people who also hid and also keep a grudge, but they believe the dwarves would put a seep-fire in a vault and charge rent on it.",
				"the Myeongol: They sell bought light to people who never earned it. The Kin think them clever children who will be eaten the day they forget to flood a sluice, and that day is coming.",
				"the Dröfnung: Raiders who drowned in the Kalvala channels a generation ago. The Kin wrongly believe the goblins worship the one below, and they fear the drums more than they admit.",
				"the Corrani: Latecomers who still pray to an empty sky. The Kin find the keepers' talk of the sun sleeping almost right, which makes it worse, and they think the Corrani would steal the Kept Sun to warm their failing valley.",
				"the Saltmeadow folk: The loud fishers across the Mere, who burned a stilt-house and blame every Black Oars raid on the Kin. The Kin believe, wrongly, that every Saltmeadow fisher wants their channels and their seeps, and they think speaking of the sun as dead is an obscenity.",
				"the Amber Court in Waiting: Proof of everything the Kin believe: a people warned in their own temples who did not listen, now thawed and still not listening. Yet the Kin are uneasily curious whether a woken Ambershore scholar might read the founders' oldest cord."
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
			"selfName": "They call themselves the Ravhoff, the Court, and speak of each other as the King's people. Everyone else calls them the Amber Court, the woken, or the thawed. In the Stair Camps they are the Old Coats, and in Varnita Gate they are the clerks who think they are lords.",
			"people": "humans",
			"home": "They are fewer than seventy in all: some twenty-five woken and perhaps forty descendants. Most live in the Landing Tower, a squatted stone tower-house cut into the shaft wall at the middle landing of the Stair Camps. It was a waystation built by no one anyone remembers, and they have hung it with Crown banners and furnished it with timber carried down from Vennick. A dozen more rent a scatter of rooms in Varnita Gate's outer halls, where the Ostravi hire them as letter-writers and ledger-keepers. Their forebears are the Ambershore Crowns, whose harbour cities lie under the ice at Vennick and along the frozen coast. The woken were cut out of that ice. The descendants come from Ambershore merchant families who happened to be inland, buying horses or selling amber, the week the ice fell, and who came down the Stair with the first wave.",
			"gods": "Solarus comes first, but they never speak his name. He is the Father Above, and naming him would be like calling a king by his given name at table. He is the lord of a great house who has gone into his inner hall for a long winter, as lords do, and left his household to keep order until he comes out. That household is the Twelve, kept in the old temple order of the niches in the sun-temples of the Crowns: Wisdom, Mercy, Leadership, Nurture, Ignorance, Hope, Greed, Beauty, Loyalty, Cunning, Creativity, Prosperity. Each guild of the Crowns had its patron. The glassmakers kept Creativity, the merchants Prosperity and Greed, honoured frankly as the son who keeps the house fed, and the sailors Loyalty. Older woken whisper that the chief temple in Vennick had a thirteenth niche, always curtained, which no warden ever explained. Of the other gods they keep little. Ilargia is the Old Moon-Lady that sailors swore by and still swear by. Pyutra is the rot that takes a body thawed too fast. Morrella is not named at all within earshot of a thaw, because her wights gather at bad wakings. Their priests are temple wardens, and the senior woken warden is Mother Warden Inger Solvang, who kept the lesser sun-temple of Vennick and remembers every feast by its date. The rites are a sun-hymn sung at the Zephyr, where the dawn should be; a candle kept before a small carved figure of whichever of the Twelve a household serves; and the Twelve's feast days, kept by the old calendar as though the seasons still turned. The faith asks for patience, for keeping the household in order, and for a tithe to the thaw fund.",
			"spearing": "Most of them do not believe there was a Spearing at all. The Crowns' almanacs spoke of a Great Winter that comes once in many lifetimes, when the Father Above withdraws, and the Ravhoff hold that this is that winter: long, terrible, and ending. They say the tale of a spear thrown from below is a story the deep folk made up to frighten refugees into their debt. The woken who saw the sky go dark remember only a great shadow and a cold that came down in a single week, and that the Crowns' cities froze standing, the dead still at their tables, which to them proves the Crowns are kept and not killed. The red seam on the dead sun is the Father's hearth being lit again in his inner hall. What should be done is plain to them. They should bring the Crowns up out of the ice in their proper order, the royal house first, and wake them whole. They should find the Sunglass of the Crowns to crown the King again, and keep the old crafts ready, so that when the thaw is finished the Crowns rule from the shore as they always did. A few younger descendants, born below, believe the spear story and keep quiet about it at table.",
			"government": "The Court is ruled by precedence, not by vote. Every woken holds exactly the rank they held the day the ice fell, and the highest-ranked woken presides. No one of the royal house has yet been woken whole, so the Court is led by Lord Steward Halvor Brandt, who was harbourmaster of Vennick and the King's appointed keeper of its port. He holds the Steward's staff in trust for the Empty Throne. Below him sit the woken guildmasters, captains and wardens, and below them every descendant, who ranks by the guild standing of their merchant forebears. A woken ship's boy outranks a born-below grandson who has led fifty people through a goblin raid, and the Court accepts this. New rank cannot be made, since only a crowned King grants patents, and this is the Court's great bind. There are only two ways in. A person may marry into a house and take its rank one step down. Or a person may pay for or carry up a frozen woken of rank and see them wake whole. Whoever does so is sworn into that woken's house as their liegeman, and holds a place at the Court's table one step below their lord. A player can rise this way. The higher the woken they thaw whole, the higher they sit. Thawing a member of the royal house would make them a lord of the Crowns, and a power in the quarrel over who speaks for the King.",
			"family": "Their households are tangled by the ice. A woken grandmother may be thirty, and her inland grandson fifty and grey. By the Court's reckoning she is still the head of his house, and he must ask her leave to marry. Woken husbands and wives sometimes wake years apart, and a woken who wakes to find their spouse lived on, remarried and died below is counted as still married to the dead. A woken widow may not remarry until her spouse is cut from the ice and buried, or confirmed lost. Marriages are made between houses with a written contract and a dowry, often in amber, and both houses keep a copy in their ledgers. Children are few, since most of the woken are past childbearing in spirit if not in body, and every child born below is fussed over as the Court's future and taught letters before they can walk well. The old are honoured, and the very old woken, who remember the reign before the last King, are treated as treasure, questioned gently, and written down.",
			"tech": "Their tools are surface tools carried down, mended, and rebuilt from memory: hand-looms, a pole-lathe, block and tackle, glass-blowing pipes, a small bellows furnace fed with oil. They know crafts the deep has lost or never had. They can write and read, keep double ledgers, grind lenses, blow clear glass from Glass Shore slabs in small batches, cut sails and rig a boat, draw charts, and build a true timber frame. Their furnace is muscle and oil, with no vent and no steam. They make glass lamp-chimneys, writing-ink from fish gall and soot, vellum from eel and cave-beast hides, and reading lenses that gnomes pay well for. They refuse little on principle, but they look on gnomish steam as noisy cleverness and dwarven square-cut halls as cellars. They refuse to build in stalk where timber can be had, at any cost.",
			"light": "They stand near the middle of the ladder of light, higher than their numbers deserve. They light by oil like everyone else, but they burn it in glass-chimneyed lamps of their own blowing, which give a steadier, brighter flame with less smoke than any open dish. These lamps are their pride and a large part of their income. Beeswax candles burn before the household's figure of the Twelve. They have no sun crystal and no steam light. To them light is borrowed until the Father Above returns: they will not call a magic sun a sun, only 'the crystal' or 'the lamp in the roof', and they say true light comes from above or not at all. Losing light shames a household: a lamp let go out is a house in disorder.",
			"food": "They eat smoked and salted fish bought from the Ebbing Mere's fishers, eels, crayfish, and fungus. They eat fungus because they must, and call the varieties by the names of surface vegetables they resemble, which annoys everyone. Their pride is food out of the ice: grain cut from frozen granaries in Vennick and baked into a dense dark bread, frozen cheese and salt herring from Ambershore larders, jars of honey and preserved berries thirty years old. These are eaten only on feast days and at weddings, and a slice of ice-grain bread is a gift fit for a lord. They keep a few chickens in the Landing Tower's upper room for eggs. Mead from the blue-striped bees' honey is their drink, and they serve it in glass. Fresh green things are almost unknown to them, and a single sprig of real cress from the Hwaro Terraces is passed round a table to smell.",
			"measure": [
				"skilde",
				"skilder"
			],
			"money": "They count in amber ravlinger, the Crowns' old coin of pressed and stamped amber, and they price everything in it first. Nobody below takes amber as money, so at every counter the ravling is weighed against salt, and the Court counts that salt in skilder: a skilde is the weight of salt that balanced one standard ravling on the scales of the Vennick customs house. Among themselves they pay in ravlinger. With anyone else they pay in salt and complain. A day's labour is about 4 skilder. A plain meal of fish and fungus bread is 1, and a bed in the Landing Tower's lower hall is 2. A letter written for a stranger costs 2 skilder, and reading one aloud costs 1. A glass lamp-chimney fetches 15, a reading lens 40, and a slice of ice-grain bread 5 on a feast day. A thaw crew's fee to cut one body from Vennick and carry it down runs from 60 to 200 skilder, depending on how deep the room lies. The Court's thaw fund, kept in a locked chest under the Steward's chair, is everyone's tithe, and every member of the Court can recite its balance.",
			"housing": "They live in what stone they can squat and fill it with timber. The Landing Tower is four storeys of rough stone around a stair. Its great hall on the second floor holds a long table of true timber cut from Vennick roof-beams, carried down in pieces by porters at ruinous cost, with the Empty Throne at its head and the Crown banners on the walls. The Steward and the woken of rank have rooms above. Descendants and new-woken sleep in the lower hall in curtained beds, and the top room is the glass-shop and the chicken loft. The tower's third floor had a fire in the second winter and its north rooms stand burned and empty. Visitors are told this was the doing of goblins, and those who were there say it was a woken lamp-maker who did not understand oil. In Varnita Gate they rent square dwarven rooms they call cellars, and they hang them with whatever cloth and timber they can afford, to make them look like Ambershore houses. Those who cannot pay their rent sleep in a tarp-roofed lean-to against the tower's base, which the Court pretends is a porter's lodge.",
			"clothing": "The woken wear what they were frozen in, kept mended for years: heavy wool coats and gowns in faded blues and russets, fur collars gone patchy, and buttons and brooches of amber. Rank shows in chains and badges of office, a harbourmaster's anchor, a guildmaster's glass bead, a captain's silver whistle, and no woken ever goes without theirs. Many of the woken have blackened or missing fingertips and ears from the ice, and they wear fingerless gloves and close caps to hide it. Descendants dress in deep clothes, eel-leather and fungus-felt, but wear at least one bead of amber at the throat to show the Court. A descendant who stops wearing the amber has left the Court, and everyone notices.",
			"arts": "Their art is letters. They keep illuminated rolls of the Crowns' laws, songs and genealogies, written in iron-gall ink with capitals coloured in fungus-dyes, and copying them is honoured labour. They blow glass beads and small vessels, carve amber into figures of the Twelve, and make ship models from scraps of Vennick timber with rigging of thread. Their music is sea songs and sun-hymns sung in parts, slow and grave, with no drums. Their old ones find dwarven bells mournful and goblin drums barbarous. They hold beautiful anything clear, ordered and permanent: a clean glass, a page without a blot, a ledger that balances, a table where everyone is seated in the right place.",
			"norms": [
				"servitude: Service to one's betters is right and honourable; owning people is the deep's barbarism, and debt-tenancy is no better.",
				"magic: Distrusted unless it comes from the Father Above or the Twelve's temples; the rest is deep-folk trickery.",
				"same-gender love: Tolerated in private and never spoken of; it does not make a marriage in the ledgers.",
				"marriage: Contracted between houses, written down, and binding even after one spouse dies frozen in the ice.",
				"outsiders and refugees: Courteous to all, but outsiders are guests, never equals, until the ice-right or a marriage makes them family.",
				"debt: A debt is written, witnessed and paid in full; an unwritten debt is a quarrel waiting.",
				"the dead: The frozen dead are sleepers, not dead, and must be woken with care and never questioned like prisoners.",
				"salvage and ruins: Vennick is the Crowns' property; anything cut from it belongs to the Crown and must be bought back, not sold.",
				"the surface: The surface is home and will be home again; they are only lodging below.",
				"light and fire: A lamp is kept clean and lit; letting it go out without cause is slovenly.",
				"justice: Judged by the highest-ranked woken present, by Crown law read aloud from the rolls.",
				"gender and work: Rank and guild decide work, not sex; a woken mistress-glazier outranks any man of a lesser guild.",
				"age: The old are honoured, and the woken count their age from their birth, not from their waking.",
				"food: Ice-grain and surface food are for feasts and gifts; fungus is eaten but never served to a guest of rank.",
				"honor and face: Face is rank; to be seated below one's place is an insult that must be answered in writing."
			],
			"opinions": [
				"the gods: The Father Above is wintering in his inner hall, and the Twelve keep his house until he comes out.",
				"the Spearing: There was no spear, only the Great Winter of the almanacs, and it is ending.",
				"the surface: Vennick and the Crowns are home, frozen and waiting, and the Court will rule from the shore again.",
				"refugees: Poor souls who forgot themselves in the dark, and should be taught letters and order.",
				"machines and tools: Good tools are a craftsman's honour; the gnomes' engines are clever and vulgar.",
				"magic: Crystal suns and deep-folk spells are borrowed light, not true light.",
				"the old civilizations: The moon-folk who built the roads were great but gone, and the Crowns will be greater.",
				"strangers: A stranger is welcome at the foot of the table, and should know where the foot is.",
				"the rich: Wealth should follow rank, and the deep's salt-rich upstarts have it backwards.",
				"work: Honest craft and a good ledger are worth more than salt-digging, which is labour for debtors.",
				"drink: Mead in a glass at table is civilized; drink in a ditch is the deep's way.",
				"the deep powers: Bandits and pretenders, frightening but beneath notice until the Crowns can raise a guard."
			],
			"superstitions": [
				"Never warm a frozen face with your hands or your breath, or the sleeper wakes knowing your face and not their own.",
				"Never write a year at the head of a page in front of a woken, or they will feel the ice close over them again that night."
			],
			"customs": [
				"Birth: a newborn is entered in the house ledger with its rank before it is named, and a bead of amber is tied at its wrist.",
				"Coming of age: at fourteen a child copies one page of the Crowns' law-rolls without a blot before the Court, and is given a seat at the table.",
				"Marriage: two houses sign a contract before witnesses, the bride and groom share a slice of ice-grain bread, and both ledgers are read aloud.",
				"Death: the dead below are wrapped and laid facing up the Stair, and their names are kept to be carried home and buried properly in Vennick when the thaw is done.",
				"A waking: when a frozen kinsman wakes whole, the household lights every lamp it owns and the Court comes to stand round the bed in order of rank.",
				"Hospitality: a guest is given mead in glass and a seat by rank, and the host reads them the house's lineage, which can take some time.",
				"The rest day: on the old calendar's rest day there is no trade and no thawing; the Court sings the sun-hymn at the Zephyr and spends the day copying and mending."
			],
			"holidays": [
				"Midsummer Light: kept on the old calendar's longest day, though no summer comes. Every lamp the Court owns is lit at once, the windows of the Landing Tower blaze down the shaft, and the Court eats ice-grain bread and sings until the Squall. It marks the Father Above at his strongest, and the promise that he will be again.",
				"Icefall Day: the anniversary of the week the ice fell, kept as a fast. The woken sit silent at the long table from Zephyr to Squall, and the names of every Crown subject known frozen are read from the rolls, and the reading is never finished."
			],
			"sayings": [
				"Winter is long, but it is winter.",
				"What is written stands; what is said goes up the Stair with the Squall.",
				"Sit where you are seated.",
				"The ice keeps what the dark would spend.",
				"A ledger never lies, only its keeper.",
				"Wake them gently; they slept for us.",
				"Amber holds the fly, and the Crowns hold their own."
			],
			"oaths": [
				"By the Father Above.",
				"By the Twelve in their niches.",
				"On my seat at the table.",
				"Old Moon-Lady keep me (a sailor's oath).",
				"May you wake without your name!",
				"Ice take your ledger.",
				"Fungus-eater (an insult, spoken to descendants who stop wearing amber)."
			],
			"address": [
				"To a stranger: 'Goodman' or 'Goodwife', and 'friend of the Court' once they have eaten at the table.",
				"To an elder: 'Mother' or 'Father' with the family name, whatever their woken age.",
				"To an office-holder or woken of rank: 'Hærre' with the office, as 'Hærre Steward' or 'Hærre Captain'; never their given name.",
				"To a temple warden: 'Warden', or 'Mother Warden' to Fru Inger Solvang.",
				"To kin: by given name, but a junior addresses a senior woken of their own house as 'my lord grandmother' or the like.",
				"To a child: 'little seat' or by given name."
			],
			"language": "Their tongue takes Danish as its model. It is soft and swallowed, full of glottal catches, with vowels that slide and consonants that melt away at the ends of words, and to others it sounds like someone singing with a cold. They write it in a flowing script that only they and a few Ostravi clerks can read, and they teach that script to anyone who pays.",
			"names": [
				"Sigrid",
				"Halvor",
				"Ebba",
				"Joran",
				"Inger",
				"Aksel",
				"Tove",
				"Mogens",
				"Bodil",
				"Esben",
				"Gunhild",
				"Torben",
				"Ragna",
				"Asmund",
				"Kirsten",
				"Eskild",
				"Ylva",
				"Søren",
				"The woken use house names tied to their frozen hall or street, often with af ('of'): Halvor Brandt af Strandgade, Sigrid af the Pennehus. Descendants born below take father- or mother-names in -sen and -datter, Esben Torbensen or Ylva Ragnasdatter, until they can prove their forebears' house, when they proudly take its name instead."
			],
			"words": [
				"skilde: their measure of salt, the weight that balanced one amber coin on the Vennick customs scales",
				"ravling: an amber coin of the Crowns, pressed and stamped",
				"hærre: lord or lady, said to any woken of rank",
				"vaagling: one of the woken, a thawed person",
				"isbrød: bread baked from grain cut out of frozen granaries",
				"regnskav: a ledger, especially a house's book of rank and debts"
			],
			"speech": "They speak the common tongue slowly and correctly, with long courteous sentences and the present tense for the Crowns: 'The King holds Vennick', 'my ship lies in the harbour'. The old woken say 'when the thaw is done' as others say 'someday', and they refer to the season or the year as though no time had passed, then correct themselves with a little frown or not at all. They count in ravlinger and convert to salt aloud with distaste. They use sea and ledger words: things are 'shipshape' or 'out of true', debts 'stand' or 'are struck', and people are 'seated well' or 'seated low'. They never say 'sun' without 'Father' near it. Descendants born below speak more like the Downcome but slip into Court manners in front of their elders, and the gap between the two is often funny and sometimes sad.",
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
				"the Ostravi: Hard landlords and the best scribes' employers below. The Court believes the Ostravi are mere salt-miners with ideas above their station, and does not know or care that their halls are older than the Crowns.",
				"the Myeongol: Clever and vulgar tinkers who pay well for lenses and would gladly cut a frozen glassmaker open to learn her secrets. The Court fears them more than demons, and says, wrongly, that the gnomes cannot make clear glass at all.",
				"the Dröfnung: Savages and bandits, according to the Court, who has never met one and believes the goblins are the Spearing tale's inventors.",
				"the Corrani: Good surface folk who keep the old ways, though sadly provincial, and the Court counts them future subjects of the Crowns. The Corrani count the Court as ghosts who eat their seed and know nothing of farming.",
				"the Saltmeadow folk: Fungus-eating, sun-forgetting rabble who chatter in the past tense about the Father Above. The Court is grateful only for their backs, which carry the timber.",
				"the Stillwater Kin: Fishers' tales the Court does not believe, though one or two woken wardens have read old Crown records of a sect that went into the ground and are quietly very curious."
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
	]
};

let errors = Canon.validateWorld(Canon.World);
if( errors.length ) throw new Error( 'The world (canonWorld.js) has errors; if canon.js\'s shape has changed since it was written, node tools/world.js writes it anew:\n  '+errors.join('\n  ') );

return {};

});
