Module.add('canonData',function() {

// The town, built by the sim from seed 357643312 and its story written over it by its writer, its things' item kinds judged by tools/things.js through node tools/canon.js --kinds on 2026-12-21.
// Over 500 lines: a town's story, as data. Of this game's world (canonWorld.js), inside vox's Core Canon. canon.js says what each field is, and checks it here;
// the sim checks each resident it names when it builds the town (Sim.ofTown).
Canon.Data = {
	"town": {
		"culture": "saltmeadow",
		"newcomers": "corrani",
		"place": "the Ebbing Mere",
		"seed": 357643312,
		"newcomerShare": 0
	},
	"settlement": {
		"name": "the Ebbing Mere",
		"fortune": "thriving",
		"residents": 22,
		"summary": "The Ebbing Mere is a stilt-village of Szikéri fishers on the near shore of a black brine sea, under a cavern roof no lamp has ever reached. Ten tarred stilt-houses of lashed stalk stand over the shallows, joined by plank walks, with chicken-baskets swinging beneath them and moss beds on their roofs. The brine river roars in at the north end and turns the Wheel Row, which pumps brine up to the Pans. There, pitch fires boil it down in iron trays day and night. The village lives by eels, cod, crayfish and salt, and it sells smoked eel and pan-salt up the road to the toll-house lodge on the Long Salt Road. It smells of tar, smoke, wet hide and burning pitch. It sounds of shouted prices, wheel-creak, the hiss of the trays and riding songs sung in gallop time by people who never rode. It is thriving and full. Every plank of walk and every arm's-length of shallow is claimed, families from failing towns are turned away at the Landing every season, and the quarrel over where a new stilt-line may go has split half the households.",
		"light": "There is no sun. The brightest light is the Pans, whose pitch fires throw orange over the whole north end and never go out. Glowing fungus is grown along the stilt-walk rails so that no one steps off a plank in the dark. Every house burns oil lamps, and a jar of oil costs a fistful, but a Szikéri household puts its lamp out to save oil and sits talking in the dark. The village owns one gnomish steam lamp. It hangs in whichever house the most boats are tied under, now Lutobor Kemenesi's, and it is lit only for bargaining and births. Beeswax candles are dear, and most burn only at keepsake niches. Watch-fires burn all night on the Watch Stilts because of the far-shore feud. Past them the Mere is black, and boats that go beyond the lamplight do not always come back. Lately a gold seam of light shows between the wrappings on Jolán Kemenesi's hand. Half the village has come to look at it, and the other half says a sun is something to sell.",
		"water": "Fresh water is only what drips from the unseen roof. Hide funnels and stalk gutters catch it into three pitched cisterns behind the Knot Walk, and Borcsa Vajtai keeps the key. Households draw a counted ration each morning. The chipped first cup hangs on its cord apart from the dippers, and any newcomer is handed it free. After that a stranger pays a fistful a dipper, and in a dry season two. The Mere and the river are brine, good for fish, wheels and salt, and fatal to drink. Long Squall seasons slow the drips, and that is when grudges over water get shouted.",
		"units": "Short distances are counted in planks, the length of a walk plank, and in walks, from one stilt-house door to the next. Longer ones are counted in carries, a loaded porter's march from one toll house to the next on the Long Salt Road. Weight is counted in loads, what a porter carries on a forehead strap, and in fistfuls for salt and small goods. Time runs from Zephyr to Squall and back. Within a day they count in boils, the time it takes one zsómer to boil a filling of brine dry, about six to a waking day, and in lamps, one filling of a house lamp. On still days the Ostravi bells at the toll-house carry down the road and give the hour.",
		"calendar": "The week runs Zephyr to Zephyr through seven days, Net-day, Pan-day, Smoke-day, Carry-day, Market-day, Mend-day and Rest-day. On Rest-day the pans are banked and the boats stay tied. Most people go to the Water Stair at the Zephyr for the longest water-prayer of the week, then mend, visit, eat eggs, bargain marriages and air grudges at the water. The walk-guards and the Lodge Fire work it as any day. The year is reckoned by Full Pan Nights, one to a year, when every household's fist is measured against the headman's and the fistful is set for the coming year. The village keeps the Last Ride, and claims, against two other stilt-villages that claim the same, that the last horse was eaten here. The Corrani household keeps the Dark Day quietly in its lean-to, with no lamp, and nobody remarks on it aloud.",
		"history": [
			"Before anyone came down, the Mere held its eels, an Ostravi salt-pan on the north shore, and the quiet far-shore families behind their brine channels, who will not say how long they had been there.",
			"Thirty-one years ago the first Saltmeadow wave reached the Mere's edge. The Black Oars and the tithe took most of them within a season. Lutobor and Vilma Kemenesi, Sambor Vajtai and Rudó Kemenesi are the riders still here who lived through it.",
			"Eighteen years ago Dobos Etelka brought the second wave down the Stair and bargained the first pans out of the Ostravi keeper with barley seed and nerve. Lutobor and Sambor sank the first stilts of this village with their own hands that year.",
			"About fifteen years ago the last Saltmeadow horse died, and this village says it was eaten at the Pans. Two other stilt-villages on the Mere say the same, and every Last Ride the argument is part of the feast.",
			"About twelve years ago the Wheel Row went into the river and the pans doubled. Around then Ilka Bercsényes's family lost their brine-cut in a side valley to the goblin drum-priests, after the salt there killed her husband.",
			"Eight years ago the Black Oars rowed in on a Squall night and burned the Long Walk. Borcsa Vajtai pulled Lutobor out of one fire and Jolán Kemenesi carried Jagna out of another. The watch-fires have burned on the near stilts every night since, and the walk was rebuilt plank for plank.",
			"Since then the nets and pans have never been fuller. For three years the village has turned families away at the Landing, and the turned-away camp a night or two under tarps on the Crab Rocks before walking on.",
			"Last winter a Corrani household from Tegan Llanerran's runaways came along the shore from a fuller village. Sambor Vajtai tied his knot for them, and they grow mushrooms on the Ledge.",
			"This season the village began sinking a new stilt-line, and the quarrel over its bounds split households down the middle. In the same season Jolán Kemenesi came down from the toll-house lodge with gold light leaking from her fist."
		],
		"places": [
			{
				"id": "mereShallows",
				"name": "the Shallows",
				"text": "Knee-to-chest-deep black brine under the stilt-houses, where children wade for crayfish among the stilts and chicken-baskets swing overhead. Past the last stilt the bottom drops away.",
				"is": [
					"lake.2"
				],
				"by": [],
				"about": [],
				"refs": [
					"ebbingMere",
					"fishing"
				]
			},
			{
				"id": "mereNearNets",
				"name": "the Near Nets",
				"text": "The nets and eel-traps strung off the stilt-walks within the lamplight, worked from the walks and from small black boats. The headman sets who fishes which stretch.",
				"is": [
					"fishing.3"
				],
				"by": [],
				"about": [
					"lutobor"
				],
				"refs": [
					"fishing",
					"ebbingMere",
					"viviu"
				]
			},
			{
				"id": "mereRoofBeds",
				"name": "the Roof Beds",
				"text": "Moss and fungus beds on every stilt-house roof, tended as one garden by Vilma Kemenesi, who knows which roof grows what and which household skimps its share of water.",
				"is": [
					"garden.4"
				],
				"by": [],
				"about": [
					"Vilma.botanist.k"
				],
				"refs": [
					"saltmeadow"
				]
			},
			{
				"id": "mereCrabRocks",
				"name": "the Crab Rocks",
				"text": "The wet shore rocks south of the walks, where cave crabs are trapped in pots and brine-birds snared. It is poor folk's food and Szemő Vajtai's living.",
				"is": [
					"hunting.5"
				],
				"by": [],
				"about": [
					"Szemő.hunter.l"
				],
				"refs": [
					"ebbingMere"
				]
			},
			{
				"id": "mereFungusLedge",
				"name": "the Ledge",
				"text": "A rock ledge behind the Pans, warm from the fires, terraced with fungus beds, some knee-high. The Corrani newcomers' hide lean-to is lashed against its back wall.",
				"is": [
					"farm.6"
				],
				"by": [],
				"about": [
					"Csöpi.farmer.m",
					"sambor"
				],
				"refs": [
					"saltmeadow",
					"corrani"
				]
			},
			{
				"id": "mereLashingYard",
				"name": "the Lashing Yard",
				"text": "A stalk-strewn platform where carried-in stalk is cut and lashed into stilts, planks and boat frames. Bori Kemenesi's painted targets stand at its far end.",
				"is": [
					"builder.7"
				],
				"by": [],
				"about": [
					"Bori.mason.o"
				],
				"refs": [
					"saltmeadow"
				]
			},
			{
				"id": "mereFrameRacks",
				"name": "the Frame Racks",
				"text": "Two long rooms behind the Lodge Fire where porters rack their carrying-frames and sleep, and where the walk-guards keep their spears and sleep between watches.",
				"is": [
					"barracks.8",
					"barracks.9"
				],
				"by": [],
				"about": [
					"Ilka.guard.p",
					"jagna"
				],
				"refs": [
					"openHandsLodge",
					"farShoreFeud"
				]
			},
			{
				"id": "mereLodgeFire",
				"name": "the Lodge Fire",
				"text": "The porters' fire-pit, where every bargain in the village is drunk on fungus beer and eel-brandy, with smoked eel on the edge of the coals. Nóra Kemenesi runs it and hears everything said there.",
				"is": [
					"tavern.a"
				],
				"by": [],
				"about": [
					"Nóra.bartender.r"
				],
				"refs": [
					"saltmeadow",
					"openHandsLodge"
				]
			},
			{
				"id": "mereOldStilts",
				"name": "the Old Stilts",
				"text": "The Kemenesi family's cluster of stilt-houses around a zsómer of their own, the oldest pan in the village. One room over the pan has been nailed shut since Dobromir's father's day.",
				"is": [
					"estate.b"
				],
				"by": [],
				"about": [
					"dobromir"
				],
				"refs": [
					"saltmeadow",
					"debtWardens"
				]
			},
			{
				"id": "mereBigPans",
				"name": "the Pans",
				"text": "A row of iron trays over pitch fires at the north end, boiling pumped brine down to coarse salt. They are the village's wealth and its light.",
				"is": [
					"bloomery.c"
				],
				"by": [],
				"about": [
					"jarosz"
				],
				"refs": [
					"saltmeadow",
					"ostraviHalls"
				]
			},
			{
				"id": "mereLittleForge",
				"name": "the Little Forge",
				"text": "The newer of the two pan forges, a hearth and anvil on a stone footing beside the Pans, where Vica Vajtai mends trays, hooks and pump-valves.",
				"is": [
					"smithy.d"
				],
				"by": [],
				"about": [
					"Vica.blacksmith.u"
				],
				"refs": [
					"smithing"
				]
			},
			{
				"id": "mereOldForge",
				"name": "the Old Forge",
				"text": "Rudó Kemenesi's forge, older and blacker, which also makes the iron grave-markers for the Burying Shoal.",
				"is": [
					"smithy.f"
				],
				"by": [],
				"about": [
					"Rudó.blacksmith.w"
				],
				"refs": [
					"smithing"
				]
			},
			{
				"id": "mereTollLodge",
				"name": "the Toll Lodge",
				"text": "The Szikéri porters' lodge beside the Ostravi toll-house where the village path meets the Long Salt Road. Smoked fish and salt go up from here, and strangers come down.",
				"is": [
					"caravan.e"
				],
				"by": [],
				"about": [
					"Jolán.trader.v",
					"Zente.domestic.E"
				],
				"refs": [
					"longSaltRoad",
					"ostraviHalls",
					"openHandsLodge",
					"debtWardens"
				]
			},
			{
				"id": "mereKnotWalk",
				"name": "the Knot Walk",
				"text": "The net-mending walk where Borcsa Vajtai teaches children knots, counting and, to those who will sit for it, letters.",
				"is": [
					"school.g"
				],
				"by": [],
				"about": [
					"Borcsa.teacher.x"
				],
				"refs": [
					"saltmeadow"
				]
			},
			{
				"id": "mereWaterStair",
				"name": "the Water Stair",
				"text": "Stone steps down into the brine at the walks' end, with a cold hearthstone from the surface set at the top as the altar of Solarus. Vilma leads the water-prayer here at every Zephyr, and grudges are shouted here.",
				"is": [],
				"by": [
					"fishing.3"
				],
				"about": [
					"Vilma.botanist.k"
				],
				"refs": [
					"solarus",
					"viviu",
					"prosperity",
					"cunning",
					"lapurra",
					"spokenGrudge"
				]
			},
			{
				"id": "mereLanding",
				"name": "the Landing",
				"text": "Where the path from the toll-house comes down onto the walks, by the knot-post hung with the knot-charms of every stranger a household has vouched for. It is where newcomers are handed the first cup and, these days, told there is no room.",
				"is": [],
				"by": [
					"tavern.a"
				],
				"about": [],
				"refs": [
					"firstCup",
					"longSaltRoad"
				]
			},
			{
				"id": "mereWheelRow",
				"name": "the Wheel Row",
				"text": "A row of stalk water wheels in the roaring brine river, driving the brine-pumps and a grinding stone. It is the one machine the village is truly proud of, and no demon crosses the river beside it.",
				"is": [],
				"by": [
					"bloomery.c"
				],
				"about": [],
				"refs": [
					"ebbingMere",
					"demons"
				]
			},
			{
				"id": "mereDripCisterns",
				"name": "the Drip Cisterns",
				"text": "Three pitched cisterns fed by hide funnels from the roof-drips, the village's only fresh water. The chipped first cup hangs on its own cord beside them.",
				"is": [],
				"by": [
					"school.g"
				],
				"about": [
					"Borcsa.teacher.x"
				],
				"refs": [
					"firstCup"
				]
			},
			{
				"id": "mereWatchStilts",
				"name": "the Watch Stilts",
				"text": "The outermost stilts, where watch-fires burn all night facing the far shore. The walk-guards stand here with horns.",
				"is": [],
				"by": [
					"barracks.8"
				],
				"about": [
					"Ilka.guard.p",
					"jagna"
				],
				"refs": [
					"farShoreFeud",
					"blackOars",
					"stillwater"
				]
			},
			{
				"id": "mereTarps",
				"name": "the Tarps",
				"text": "Hide tarps on the Crab Rocks where turned-away families sleep a night or two before walking on. They are the only shelters in the village that aren't houses, besides the Corrani lean-to.",
				"is": [],
				"by": [
					"hunting.5"
				],
				"about": [],
				"refs": [
					"downcome",
					"stairCamps"
				]
			},
			{
				"id": "mereHeadmansHouse",
				"name": "the Headman's House",
				"text": "Lutobor and Vilma Kemenesi's stilt-house, with a line of boats bearing many households' signs tied up beneath it and the village's steam lamp hanging inside.",
				"is": [
					"Kemenesi-T"
				],
				"by": [],
				"about": [
					"lutobor",
					"Vilma.botanist.k"
				],
				"refs": [
					"lentBoat"
				]
			},
			{
				"id": "mereSamborsDoor",
				"name": "Sambor's Door",
				"text": "Old Sambor Vajtai's stilt-house on the Vajtai walk, with a horse-brass over the door. The keepsake niche beside it now holds only a ring in the dust.",
				"is": [
					"Vajtai-V"
				],
				"by": [],
				"about": [
					"sambor"
				],
				"refs": [
					"keepsake"
				]
			},
			{
				"id": "mereTwoNameBridge",
				"name": "the Two-Name Bridge",
				"text": "The plank bridge joining the Kemenesi walk to the Vajtai sisters' door, which both families say they built. Its lashings were lately cut in the night.",
				"is": [],
				"by": [
					"Vajtai-S"
				],
				"about": [
					"lutobor",
					"Csöpi.farmer.m",
					"Lenke.domestic.z"
				],
				"refs": [
					"saltmeadow"
				]
			},
			{
				"id": "mereNewStilts",
				"name": "the New Stilts",
				"text": "A half-sunk line of fresh stilts off the south walk, meant for the village's eleventh house. Every stilt in it has been moved at least once by someone in the boundary quarrel.",
				"is": [],
				"by": [
					"builder.7"
				],
				"about": [
					"Ilka.guard.p",
					"Nóra.bartender.r",
					"jagna",
					"Zente.domestic.E",
					"dobromir",
					"lutobor",
					"Rudó.blacksmith.w",
					"jarosz"
				],
				"refs": [
					"saltmeadow"
				]
			},
			{
				"id": "mereMiddleWater",
				"name": "the Middle Water",
				"text": "The line of floats halfway across the Mere, past which no boat of the village may row, by the headman's word and the far shore's arrows.",
				"is": [],
				"by": [
					"lake.2"
				],
				"about": [],
				"refs": [
					"farShoreFeud",
					"stillwater",
					"blackOars"
				]
			}
		],
		"offices": [
			{
				"office": "headman",
				"what": "Decides disputes, speaks for the village to the Ostravi toll-house and to traders, sets who fishes which stretch, blesses boats, and says who may stay when the Landing is full.",
				"how": "By the lent boat: whoever the most households lend their boats to. The office ends the moment enough households row theirs home.",
				"holder": "lutobor"
			},
			{
				"office": "mother at the water",
				"what": "Leads the water-prayer at the Water Stair at every Zephyr, dips newborns' feet, and starts the shouting at a grave.",
				"how": "It falls to the oldest woman of the village who can still walk to the water.",
				"holder": "Vilma.botanist.k"
			},
			{
				"office": "cistern-keeper",
				"what": "Holds the key to the Drip Cisterns, counts each household's ration, sells dippers to strangers and hands the first cup.",
				"how": "The headman gives the key to someone every household will trust with it. Borcsa has held it through three headmen because nobody has caught her short a dipper.",
				"holder": "Borcsa.teacher.x"
			},
			{
				"office": "watch-warden",
				"what": "Keeps the watch-fires on the Watch Stilts, sets the walk-guards' turns, and sounds the horn for raiders.",
				"how": "The walk-guards choose among themselves by wrestling it out in a standing ring, and the headman nods.",
				"holder": "Ilka.guard.p"
			},
			{
				"office": "keeper of the Toll Lodge",
				"what": "Runs the porters' lodge at the toll-house, counts beds, sells the village's fish and salt up the road, and deals with the Ostravi toll-master on his rounds.",
				"how": "The Ostravi toll-master hands the lodge's keys to whichever Szikéri he finds honest by his ledger. It is the one office in the village a dwarf gives.",
				"holder": "Jolán.trader.v"
			}
		],
		"troubles": [
			{
				"text": "The village is full, and families from failing towns come down the road every season. Lutobor Kemenesi, as headman, keeps saying no at the Landing. Dobromir Kemenesi and Jolán Kemenesi say a village that turns away hands is a village that stops growing, and both would like the boats Lutobor holds.",
				"about": [
					"lutobor",
					"dobromir",
					"Jolán.trader.v"
				]
			},
			{
				"text": "The boundary quarrel over the New Stilts has split the walks. Ilka Bercsényes is at odds with Nóra and Jagna Kemenesi, Zente Vajtai and Dobromir Kemenesi with Lutobor, and Rudó Kemenesi with Jarosz Kemenesi, each over where a stilt may stand and whose shallow it shades.",
				"about": [
					"Ilka.guard.p",
					"Nóra.bartender.r",
					"jagna",
					"Zente.domestic.E",
					"dobromir",
					"lutobor",
					"Rudó.blacksmith.w",
					"jarosz"
				]
			},
			{
				"text": "Debts tie the village in knots. Jagna and Nóra Kemenesi owe Jolán Kemenesi, Ilka Bercsényes owes Lutobor, Vica Vajtai owes porters at dice, and Vilma and Rudó Kemenesi each say the other owes and neither has shouted it yet.",
				"about": [
					"jagna",
					"Nóra.bartender.r",
					"Jolán.trader.v",
					"Ilka.guard.p",
					"lutobor",
					"Vica.blacksmith.u",
					"Vilma.botanist.k",
					"Rudó.blacksmith.w"
				]
			},
			{
				"text": "Jolán Kemenesi's right hand has gone white and cold to the elbow around the gold thing she bought, and she will not set it down. Rudó sits up with her, and Zsuzsa Bercsényes won't leave her side.",
				"about": [
					"Jolán.trader.v",
					"Rudó.blacksmith.w",
					"Zsuzsa.child.A"
				]
			},
			{
				"text": "The young keep talking about the road. Jarosz, Jagna and Jancsó Kemenesi and even Zente Vajtai want to see the world. In a full village every family that leaves frees a house, and some neighbours have started counting whose it would be.",
				"about": [
					"jarosz",
					"jagna",
					"Jancsó.domestic.G",
					"Zente.domestic.E"
				]
			}
		],
		"rumors": [
			{
				"text": "Rudó Kemenesi sold Sambor Vajtai pump-hooks on a written chit, and neither of them can read it. People say it names half the salt Sambor paid.",
				"about": [
					"Rudó.blacksmith.w",
					"sambor"
				]
			},
			{
				"text": "The moss Vilma Kemenesi sold Rudó last season was cut with brine-moss from the Crab Rocks, and that is why she won't shout her own grudge against him.",
				"about": [
					"Vilma.botanist.k",
					"Rudó.blacksmith.w"
				]
			},
			{
				"text": "Vica Vajtai has been seen at the Lodge Fire dice losing more than a season's mending pay, and some porters are owed it by her fist.",
				"about": [
					"Vica.blacksmith.u"
				]
			},
			{
				"text": "The shut room in Dobromir Kemenesi's Old Stilts talks on Squall nights, and whatever is in it knows the names of people standing outside.",
				"about": [
					"dobromir"
				]
			},
			{
				"text": "The children say Irén Kemenesi is the richest person in the village and keeps it all under a floorboard.",
				"about": [
					"Irén.child.B"
				]
			},
			{
				"text": "Lenke Kemenesi hears a bell under the brine at the Squall's turn. Half the walk says she's in love, and Szemő Vajtai says it loudest.",
				"about": [
					"Lenke.domestic.z",
					"Szemő.hunter.l"
				]
			}
		],
		"theme": "The town with no room: every plank, stilt and shallow at the Ebbing Mere is claimed twice over, and in a village this full, what a person owns, owes or is owed is worth fighting a neighbour for.",
		"arc": "Jolán Kemenesi has carried a Gilt Grotto crystal into a village that has never had a sun. Dobromir wants it hoisted over the New Stilts so the village can grow green and take in the families it turns away. Lutobor says a sun is for selling and light is for work. Jolán, who wants a say in how the village is run, has been showing its glow to households who might lend her their boats. But the crystal was pried out of the dark font in the Halls of Teodrin, it is killing her, and every day it is gone the font below stays open. The village must choose between growing, getting rich and sending it back down, and whoever decides may end up headman.",
		"opening": [
			{
				"text": "As the player comes down from the toll-house, Jolán Kemenesi falls in beside them on the path. Her right hand is wrapped in eel-hide with a gold seam of light leaking between the wraps, and she asks, too warmly, whether they are the kind who goes deep.",
				"about": [
					"Jolán.trader.v"
				]
			}
		],
		"reaches": [
			"The Last Gold Roof reaches the Mere in Jolán Kemenesi's fist: a Grotto crystal pried out of Teodrin's dark font, now argued over as the village's sun, its fortune or its doom.",
			"The Far Shore Feud keeps watch-fires burning on the Watch Stilts every night and floats strung across the Middle Water, and the Long Walk's burning is still blamed on the far shore.",
			"Seed and Kin lives in the Corrani household on the Ledge, whose Greywater kin send word down the Stair to come home, and in the oil the village sends up to the Stair's young on the quiet.",
			"The Open Hands' porters sleep in the Frame Racks and drink at the Lodge Fire, and the Debt Strike tearing their lodge apart is argued over every night at the fire-pit."
		],
		"ways": [
			{
				"id": "thirdNightKnot",
				"name": "the third-night knot",
				"what": "A stranger may sleep two nights at the Mere for the price of a bed. To stay a third, a household must tie one of its boat knot-charms to the stranger's wrist and hang its twin on the knot-post at the Landing, promising to feed them and answer for them. In a village with no room, a knot is rarely given.",
				"shows": "A newcomer sees the knot-post at the Landing hung with a few faded charms. On their second evening someone asks, not unkindly, whose knot they mean to sleep under tomorrow.",
				"breaks": "A stranger found on the walks a third night without a knot is rowed to the far end of the Crab Rocks with their pack and the first cup's worth of water. A household that ties more knots than it can feed has its grudge shouted at the water and its boat called home from the headman. The headman sees to both.",
				"teaches": "A player whose two nights are up must win a household's knot, by mending, fishing or settling one of its grudges, before the third Squall.",
				"gives": "A knot makes the player one of the village. They pay Szikéri prices for beds and water instead of the stranger's ten fistfuls, may borrow a boat, and are counted when the boats are lent.",
				"refs": [
					"saltmeadow",
					"firstCup",
					"lentBoat",
					"ebbingMere",
					"humans"
				]
			}
		]
	},
	"newcomers": {
		"who": "One Corrani household of four, from Tegan Llanerran's runaways. They are a young husband and wife who slipped down from the Stair's upper ledges six years ago, their dark-born daughter of two, and the wife's younger brother. They came along the shore last winter from a fuller stilt-village where Tegan lives, because there was no room left there either. Sambor Vajtai tied his knot for them, and they live in a hide lean-to lashed against the back of the Ledge, the only shelter in the village that is not a house. The couple grow mushrooms by Tegan's methods beside Csöpi Vajtai and Sambor, and the brother cuts stalk at the Lashing Yard.",
		"standing": "They are on Sambor's knot and pay a share of their mushrooms into the headman's store for the right to stay. They bring a better yield from the Ledge than it has ever given, a lap-harp, and a waking hymn sung at the Zephyr that half the village finds lovely and half finds an insult. No household has lent them a boat, so they fish from the walk, have no voice when boats are counted, and may not row past the Near Nets. They eat fungus like anyone now, but they still keep a line of yellow thread at the collar and say 'when he wakes'. Greywater has cleared their places at table.",
		"quarrels": [
			"At the Water Stair the Szikéri thank a dead hero in the past tense, 'when he shone'. The Corrani wife answers under her breath, 'when he wakes', and old Vilma has started to hear it.",
			"If anyone of the household dies, the village will bury them within a day near the water with salt in the mouth. The household will want to carry the body up the Stair face up with glass over the eyes, and there is no one to carry it but strangers.",
			"The Corrani are quiet, and a quiet stranger among the Szikéri is a plotter. Nobody has ever heard them shout a grudge, so people suspect they keep a list.",
			"They light a lamp at dusk, set it pointing upward and will not let it go out. Neighbours who sit in the dark to save oil call it waste and show, and the brother has been asked to pay for his own oil.",
			"Every Szikéri child is raised on Dobos Etelka trading the seed barley for pans. The household was raised on the same story told as a betrayal, and the Last Ride is a hard night in their lean-to.",
			"Word keeps coming down the Stair that the wife's mother sits sick in Greywater. Going home means admitting to fungus and the deep, and the village's oil sent up quietly has been passing through her brother's hands."
		]
	},
	"quests": {
		"cards": [
			{
				"slot": "concern",
				"type": "stolenThing",
				"subject": {
					"axis": "town",
					"id": "town",
					"name": "the Ebbing Mere"
				},
				"twist": "it was taken to keep it safe",
				"complication": null,
				"hooks": [
					"scene",
					"greeting",
					"place"
				],
				"roles": {
					"owner": {
						"person": "sambor"
					},
					"thief": {
						"person": "jagna"
					},
					"witness": {
						"person": "jarosz"
					}
				},
				"pointers": [],
				"away": [],
				"things": [
					{
						"is": "the stolen thing",
						"at": null,
						"with": "thief",
						"town": false
					}
				],
				"foes": []
			},
			{
				"slot": "arc",
				"type": "cursedRelic",
				"subject": {
					"axis": "arc",
					"id": "lastGoldRoof",
					"name": "The Last Gold Roof"
				},
				"twist": "the bearer cannot let go",
				"complication": "silentWitness",
				"hooks": [
					"approach",
					"greeting",
					"note"
				],
				"roles": {
					"bearer": {
						"person": "Jolán.trader.v"
					},
					"finder": {
						"outside": true
					},
					"wanter": {
						"person": "Zsuzsa.child.A"
					}
				},
				"pointers": [],
				"away": [
					{
						"hint": "whence it came",
						"area": "teodrinHalls",
						"kind": "dead city",
						"hub": null,
						"name": "the Halls of Teodrin"
					}
				],
				"things": [
					{
						"is": "the cursed relic",
						"at": null,
						"with": "bearer",
						"town": false
					},
					{
						"is": "a note that leads to it",
						"at": "teodrinHalls",
						"with": null,
						"town": false
					}
				],
				"foes": []
			},
			{
				"slot": "other",
				"type": "sealedEvil",
				"subject": {
					"axis": "civilization",
					"id": "teodrin",
					"name": "the Halls of Teodrin"
				},
				"twist": "the seal is a person",
				"complication": null,
				"hooks": [
					"rumor",
					"scene",
					"place"
				],
				"roles": {
					"warner": {
						"person": "Lenke.domestic.z"
					},
					"dismisser": {
						"person": "Szemő.hunter.l"
					},
					"evil": {
						"outside": true
					}
				},
				"pointers": [
					"Vilma.botanist.k"
				],
				"away": [
					{
						"hint": "where it was sealed",
						"area": "tallyPits",
						"kind": "slave pits",
						"hub": null,
						"name": "the Tally Pits"
					}
				],
				"things": [],
				"foes": [
					{
						"role": "evil",
						"at": "tallyPits"
					}
				]
			},
			{
				"slot": "other",
				"type": "forbiddenKnowledge",
				"subject": {
					"axis": "legacy",
					"id": "archer",
					"name": "archer"
				},
				"twist": "the secret is a lure",
				"complication": null,
				"hooks": [
					"note",
					"asking",
					"place"
				],
				"roles": {
					"seeker": {
						"person": "Bori.mason.o"
					},
					"warner": {
						"person": "Jancsó.domestic.G"
					},
					"power": {
						"outside": true
					}
				},
				"pointers": [],
				"away": [
					{
						"hint": "where the secret is kept",
						"area": "area4a",
						"kind": null,
						"hub": "longSaltRoad",
						"name": null
					}
				],
				"things": [
					{
						"is": "a book or token of the secret",
						"at": "area4a",
						"with": null,
						"town": false
					},
					{
						"is": "a note that leads to it",
						"at": "area4a",
						"with": null,
						"town": false
					}
				],
				"foes": [
					{
						"role": "power",
						"at": "area4a"
					}
				]
			},
			{
				"slot": "other",
				"type": "desecration",
				"subject": {
					"axis": "way",
					"id": "keepsake",
					"name": "the keepsake"
				},
				"twist": "the keeper let it happen",
				"complication": null,
				"hooks": [
					"rumor",
					"scene",
					"place"
				],
				"roles": {
					"keeper": {
						"person": "Rudó.blacksmith.w"
					},
					"defiler": {
						"outside": true
					},
					"mourner": {
						"person": "Nóra.bartender.r"
					}
				},
				"pointers": [
					"Irén.child.B"
				],
				"away": [
					{
						"hint": "the defiled place",
						"area": "area5a",
						"kind": null,
						"hub": "longSaltRoad",
						"name": null
					}
				],
				"things": [],
				"foes": [
					{
						"role": "defiler",
						"at": "area5a"
					}
				]
			},
			{
				"slot": "other",
				"type": "forbiddenDoor",
				"subject": {
					"axis": "profession",
					"id": "trading",
					"name": "trading"
				},
				"twist": "the voice is someone lost",
				"complication": null,
				"hooks": [
					"rumor",
					"asking",
					"note"
				],
				"roles": {
					"drawn": {
						"person": "Zente.domestic.E",
						"becomes": "trader"
					},
					"forbidder": {
						"person": "dobromir"
					},
					"within": {
						"outside": true
					}
				},
				"pointers": [
					"Vica.blacksmith.u"
				],
				"away": [],
				"things": [
					{
						"is": "a note that leads to it",
						"at": null,
						"with": null,
						"town": true
					}
				],
				"foes": []
			},
			{
				"slot": "other",
				"type": "theFeud",
				"subject": {
					"axis": "home",
					"id": "house",
					"name": "a house"
				},
				"twist": "the bridge is the cause",
				"complication": "teachersPrice",
				"hooks": [
					"scene",
					"greeting",
					"place"
				],
				"roles": {
					"side": {
						"person": "lutobor"
					},
					"otherSide": {
						"person": "Csöpi.farmer.m"
					}
				},
				"pointers": [],
				"away": [],
				"things": [],
				"foes": []
			},
			{
				"slot": "other",
				"type": "retakeTheHold",
				"subject": {
					"axis": "transformation",
					"id": "drumKin",
					"name": "Drum-kin"
				},
				"twist": "the hold is cursed",
				"complication": null,
				"hooks": [
					"scene",
					"place"
				],
				"roles": {
					"exile": {
						"person": "Ilka.guard.p"
					},
					"usurper": {
						"outside": true
					},
					"doubter": {
						"person": "Borcsa.teacher.x"
					}
				},
				"pointers": [],
				"away": [
					{
						"hint": "the fallen hold",
						"area": "area8a",
						"kind": null,
						"hub": "longSaltRoad",
						"name": null
					}
				],
				"things": [],
				"foes": [
					{
						"role": "usurper",
						"at": "area8a"
					}
				]
			}
		],
		"stories": [
			{
				"title": "Sambor's Empty Niche",
				"surface": "Old Sambor Vajtai's keepsake, the brass bit of the mare he rode on the Saltmeadow, is gone from the niche by his door after a Squall night. The walk mutters about the turned-away families on the Tarps, and some glance at the Corrani lean-to he vouched for.",
				"truth": "Sambor, who cannot read and has never said so, made his mark at the Lodge Fire on a thaw-crew boss's paper. He was trading the bit for a place on a crew climbing to the Frostlands, his pilgrimage to see the dead sun once before he dies. Selling a keepsake would have put him out of every human settlement below. Jagna Kemenesi, on the walk-watch, heard the bargain, and after the doors barred she lifted the bit from his niche to keep it safe from him. She carries it sewn into her coat. She has not given it back because the crew boss comes back down the road before Full Pan Night and she does not trust Sambor until he has gone. She owes Jolán salt and wants two hundred fistfuls to leave the village, and the crew boss has offered to buy the bit from her too.",
				"parts": "Sambor Vajtai is the owner, an old rider who wants his mare's bit back and will not say why he can't read the paper he signed. Jagna Kemenesi is the thief, a walk-guard who took it to save him from himself and is tempted by what it would fetch. Jarosz Kemenesi is the witness: he saw Jagna's covered lantern at Sambor's door after the Squall rose, and because he is fond of her he has told only his wife.",
				"hooks": [
					"At the Zephyr, Sambor stands on the Water Stair bellowing a grudge against 'the hand that took my mare's bit'. The fishers call back that a grudge with no name isn't a grudge, and Lutobor wades in to quiet his oldest friend.",
					"Sambor, to the player: 'Rider. You came down the road last night? Then you passed my door. Tell me what you saw on it, and I'll owe you a fistful by my own hand.'",
					"At Sambor's Door the horse-brass still hangs over the lintel, but the keepsake niche holds only a burned-down candle stub and a clean ring in the dust where the bit lay."
				],
				"things": [
					{
						"is": "the stolen thing",
						"name": "Sambor's mare's brass bit",
						"kind": "horse bit"
					}
				],
				"areas": [],
				"topic": "Sambor's bit",
				"minds": [
					{
						"person": "sambor",
						"line": "My mare's brass bit is gone from the niche by my door, and it went on a Squall night. Thirty-one years I've kept it. Whoever's holding it, I'll shout their name at the water once I know it.",
						"opens": "yes"
					},
					{
						"person": "jagna",
						"line": "She has the bit sewn into her coat. She took it so Sambor couldn't sell it to the thaw-crew boss for a place on his climb. She won't give it back until the boss has come and gone. She also can't stop thinking of what the boss offered her for it, and how close it would bring her to her two hundred fistfuls.",
						"opens": "no"
					},
					{
						"person": "jarosz",
						"line": "After the Squall rose he saw Jagna's covered lantern at Sambor's door. He is fond of her, so he has told no one but Bori, and he hopes nobody thinks to ask him.",
						"opens": "no"
					}
				],
				"settlements": [],
				"foes": []
			},
			{
				"title": "Jolán's Sun",
				"surface": "Jolán Kemenesi bought a sun-crystal from a scavenger who came up the deep road to the Toll Lodge. She says she means to hoist it and make the Mere a sun-village, and that she has only caught a chill. Some say she is showing it round to buy the headman's boats.",
				"truth": "It is a crystal chipped from the Gilt Grotto's roof years ago. An Ostravi party of the hidden road carried it down to the Halls of Teodrin and wedged it point-down in the throne-gallery's dark font to stop it, and the scavenger pried it out. Now the font in Teodrin is open again, and the crystal has soaked up its dark: it shines gold, but it drinks the warmth of the hand that holds it. Jolán cannot let go. Her fingers have closed over it and will not open, and she sleeps with her fist on her chest. Her husband Rudó saw the scavenger and heard where it came from, and he will not speak. Part of the salt they paid was forty fistfuls he cheated out of Sambor Vajtai, so telling where the crystal came from means telling how it was bought. Zsuzsa Bercsényes wants it for a lit hen-house of her own, and it does not seem to cling to her the way it clings to Jolán. No one knows why.",
				"parts": "Jolán Kemenesi is the bearer, a lodge-keeper who wanted a say in the village and now cannot open her hand. The finder was a deep scavenger who sold it at the Toll Lodge and went back down the road. Zsuzsa Bercsényes is the wanter, a ten-year-old who sits with Jolán and wants the crystal's light over hens of her own.",
				"hooks": [
					"Jolán falls in beside the player on the path down from the toll-house, her right hand wrapped in eel-hide with a gold seam of light leaking between the wraps.",
					"Jolán: 'You've the look of someone who goes deep, friend. I'll pay by my own fist, and it's a good fist. Only it'll have to be the left.'",
					"In the throne-gallery of the Halls of Teodrin, beside the dark font, a slate leans against the stone, chalked in the common tongue in a square dwarvish hand."
				],
				"note": "Ostravi of the hidden road, to whoever comes after. We set the Grotto crystal in this font, point down, the year the great bell first rang by itself. It holds the door shut. Take it out and the door opens and the crystal sours. Do not carry it home to light your house. Set it back as we did and go out quietly. Counted four of us in, four out.",
				"things": [
					{
						"is": "the cursed relic",
						"name": "the soured Grotto crystal",
						"kind": "crystal"
					},
					{
						"is": "a note that leads to it",
						"name": "the Ostravi slate in the throne-gallery",
						"kind": "inscribed slate"
					}
				],
				"areas": [],
				"topic": "Jolán's sun",
				"minds": [
					{
						"person": "Jolán.trader.v",
						"line": "I've a sun in my fist, friend, the first this village ever had. It's only a chill in the arm. But I need someone who goes deep to find out what it wants, before this hand forgets it's mine.",
						"opens": "yes"
					},
					{
						"person": "Zsuzsa.child.A",
						"line": "It's warm when I hold it, not cold like it is for Jolán. If she'd let me have it I'd hang it over a hen-house and my hens would think every day was a Zephyr.",
						"opens": "yes"
					}
				],
				"settlements": [],
				"foes": []
			},
			{
				"title": "The Bell Under the Water",
				"surface": "Lenke Kemenesi swears she hears a bell ringing under the Mere at the Squall's turn, and the eels have started running upriver. Most of the walk laughs and says she's in love.",
				"truth": "The Tally Pits' endless digging has reached down to something the breakout dwarves walled in a century and more ago: the overseer who drove their grandparents, buried alive under a fallen Carcite seam. It is waking. The seal is a person. Vetuța, the last bell-ringer of Teodrin, was taken with her city, and for thirty-odd years she has hummed the great bell's note into the seam-crack every Squall night, because that note keeps it sleeping. The water running down from the Mere to the pits carries her humming up, and that is what Lenke hears. Vetuța is old and failing. When she stops, it wakes. Someone must take up her note, ring it louder, free her and let it come, or go down and end it.",
				"refusal": "Szemő Vajtai: 'The rocks tell me more than any bell. Crabs have run before and come back. A full village that starts hearing bells under the water empties by the next carry, and I'll not have Lenke laughed off the walks for saying it.'",
				"parts": "Lenke Kemenesi is the warner, a young domestic who lies awake on Squall nights and hears what no one else will listen for. Szemő Vajtai is the dismisser, a hunter sweet on her who would rather call her foolish himself than hear the walk call her mad. What wakes is the buried overseer under the Tally Pits' Carcite seam. Vilma Kemenesi points the way: she fears the Squall more than she admits, and remembers an Ostravi pan-keeper in the first years who hummed that same note and told her it was Teodrin's bell, heard wherever water runs down to the pits.",
				"hooks": [
					"Nóra at the Lodge Fire: 'Lenke's hearing bells under the brine again. Either she's in love or the Mere is, and I'd rather it was her.'",
					"At the Squall's turn, Lenke kneels on the walk with her ear to the water while Szemő hauls her up by the arm, telling her to come in before the doors bar.",
					"At the Near Nets every eel-trap is empty with its mouth swung to face upriver, and on the still brine a ring spreads and fades, spreads and fades, in time with nothing anyone can hear."
				],
				"things": [],
				"areas": [],
				"topic": "the bell under the water",
				"minds": [
					{
						"person": "Lenke.domestic.z",
						"line": "There's a bell ringing under the Mere at the Squall's turn, and the eels are running away from it. I'm not in love, whatever they say on the walk. Put your ear to the water tonight and tell me I'm wrong.",
						"opens": "yes"
					},
					{
						"person": "Szemő.hunter.l",
						"line": "Lenke hears bells. Crabs run and they come back again. Talk like that empties a full village by the next carry, so leave it be, rider, and don't go feeding it.",
						"opens": "yes"
					},
					{
						"person": "Vilma.botanist.k",
						"line": "In my first years here an Ostravi pan-keeper hummed a note, and he told me it was Teodrin's bell, heard wherever water runs down to the pits. If Lenke hears it now, someone down there is still ringing it. I don't like what Squall nights carry.",
						"opens": "yes"
					}
				],
				"settlements": [],
				"foes": [
					{
						"role": "evil",
						"name": "the Buried Overseer",
						"who": "A dwarf who drove the pit slaves in the old Carcite days, walled in alive under a fallen seam, and now stirring in the dark beneath the Tally Pits.",
						"wants": "You are waking, and you want the seam off you and the hands that dug you under made to pay. A bell-note is the only thing that has kept you down. You take anyone who comes into the pits for a runaway or a digger to be driven, and you hate being counted. Someone who names the debt owed to the dead and does not flinch could win you into lying still.",
						"kind": "dwarf",
						"many": "one",
						"difficulty": "hard",
						"culture": "ostravi",
						"job": "mineForeman"
					}
				]
			},
			{
				"title": "The Eye-Shot",
				"surface": "Bori Kemenesi has taken to shooting a bow at painted eyes in the Lashing Yard and skinning a boat too small for fishing. She says she'll kill the thing in the deep water that takes nets and the hands holding them.",
				"truth": "When Bori was small, the thing in the deep water took her father's boat, and Lutobor found her alone on the walk. Now she has found a bottled page washed onto the Crab Rocks: a first-wave porter-archer's notes on striking a beast in the eye, mouth, ankle and hand, with the rest said to be kept in a grotto across the water. The secret is a lure. The Net-Taker, a warped brine-beast, lairs in that grotto. It cannot write, but it has learned that its dead archer's bottles bring people, and it pushes them back out on the tide. The book is real and lies in its lair.",
				"refusal": "Jancsó Kemenesi: 'I found my father's empty boat with a page like that in the bottom. I've four colts and a wife on the walk. I've told you what it cost. That's all the help a living man gives.'",
				"parts": "Bori Kemenesi is the seeker, a mason who wants to set right the old wrong of her father's death and has begun to go after the archer's craft. Jancsó Kemenesi is the warner: he knows exactly what the page costs and will say so only if asked. The power is the Net-Taker, which holds the book in its lair and uses it as bait.",
				"hooks": [
					"A bottle, stoppered with eel-fat, comes ashore among the crab pots, with a dry page rolled inside.",
					"Only Jancsó, if asked about the bottle, goes quiet, then tells of his father's empty boat and the same handwriting in its bottom.",
					"In the Lashing Yard a row of stalk targets stands with painted eyes shot through, and beside them a narrow boat half-skinned in eel-hide, built for one."
				],
				"note": "Eye first, if it has one. Then the mouth, when it opens to take you. Ankle if it walks, hand if it grips. The rest I have written in the book, which I keep dry on the high shelf in the wading gallery, past the second fall. The beast does not come in there. — H. M., porter, first year down",
				"things": [
					{
						"is": "a book or token of the secret",
						"name": "Hajdú Márton's eye-shot book",
						"kind": "book"
					},
					{
						"is": "a note that leads to it",
						"name": "the bottled page",
						"kind": "bottled message"
					}
				],
				"areas": [
					{
						"area": "area4a",
						"name": "the Wading Gallery",
						"kind": "grotto",
						"shows": "A long flooded grotto across the water, waist-deep, falling in two shelves. Rusted arrowheads are buried in its walls at eye height, and on a high dry shelf lies a book wrapped in oilcloth. Fresh corked bottles bob in a back eddy where nothing should have put them."
					}
				],
				"topic": "the bottled page",
				"minds": [
					{
						"person": "Bori.mason.o",
						"line": "The thing in the deep water took my father's boat when I was small. Now a page has come ashore that tells how to put an arrow in its eye, and the rest of it is in a book across the water. I mean to go and get it.",
						"opens": "yes"
					},
					{
						"person": "Jancsó.domestic.G",
						"line": "He found his father's empty boat with a page in that same hand lying in the bottom. He knows the bottles are bait. He won't go near it with four children on the walk, and he says so only to someone who asks him straight.",
						"opens": "no"
					}
				],
				"settlements": [
					{
						"area": "area4a",
						"culture": "none",
						"kind": "none",
						"population": 0,
						"fortune": "none"
					}
				],
				"foes": [
					{
						"role": "power",
						"name": "the Net-Taker",
						"who": "A warped brine-beast of the deep water that drags nets and the hands holding them under, and lairs in the grotto across the Mere.",
						"wants": "You drag under whatever wades or rows into your water, and you take hands and nets first. You have learned that the bottles you push out on the tide bring warm things to you, and you guard the gallery where they come. You do not bargain. Only an arrow in the eye or the mouth turns you.",
						"kind": "cave lamprey",
						"many": "one",
						"difficulty": "hard",
						"culture": "none",
						"job": "none"
					}
				]
			},
			{
				"title": "The Opened Shoal",
				"surface": "Graves on the Burying Shoal have been dug up, the salt in the dead's mouths spilled, and the keepsakes buried with the last of their lines taken. Rudó Kemenesi, who keeps the Shoal's iron markers, says it was Black Oars.",
				"truth": "A grave-fence from the Stair Camps has been digging the Shoal for surface keepsakes to sell to the Amber Court's collectors as Ambershore relics. Rudó let it happen. He took the fence's salt to look the other way, meaning to pay his debt to Vilma, and he told himself that keepsakes of families with no one left alive harmed nobody. Then the fence opened Nóra Kemenesi's mother's grave too, and took the horse-brass Nóra had laid in her hands. The fence still camps on the Shoal's far end with two hired hands and plans one more night's digging.",
				"parts": "Rudó Kemenesi is the keeper, a smith who let the Shoal be robbed for salt and now cannot meet anyone's eye. The defiler is a grave-fence from the Stair Camps who sells the dead's keepsakes as relics. Nóra Kemenesi is the mourner, whose mother lies opened on the Shoal and who means to shout a grudge against the wrong people. Irén Kemenesi points the way: from the Old Stilts' back walk she saw Rudó's lantern, the one with the cracked green pane, out on the Shoal beside a stranger's.",
				"hooks": [
					"Nóra at the Lodge Fire: 'Somebody's rowing to the Shoal on Squall nights. Only the dead live out there, and they don't row.'",
					"At the Zephyr, Nóra stands on the Water Stair shouting a grudge against the Black Oars for opening her mother, while Rudó stands at the back of the crowd looking at his boots.",
					"On the Burying Shoal the opened graves lie in a neat row, salt heaped beside each, and the iron markers have been bent back carefully rather than torn."
				],
				"things": [],
				"areas": [
					{
						"area": "area5a",
						"name": "the Burying Shoal",
						"kind": "crypt",
						"shows": "A low salt-crusted island where the brine river splits, rowed with graves under iron markers. Several are dug open, with keepsake hollows empty and the dead's mouths gaping where the salt was spilled, and a fence's lantern burns behind a tarp at the far end."
					}
				],
				"topic": "the opened graves",
				"minds": [
					{
						"person": "Rudó.blacksmith.w",
						"line": "He took a grave-fence's salt to look away while the dead with no kin left were dug up, so he could pay Vilma what he owes. Then the fence opened Nóra's mother. He blames the Black Oars and can't look anyone in the eye.",
						"opens": "no"
					},
					{
						"person": "Nóra.bartender.r",
						"line": "Someone opened my mother on the Shoal and took the horse-brass I laid in her hands. It was the Black Oars, and I'll shout it at the water till they hear it across the Mere.",
						"opens": "yes"
					},
					{
						"person": "Irén.child.B",
						"line": "I saw Rudó's lantern out on the Shoal, the one with the cracked green pane, and another lantern beside it that wasn't from here. Mother says it was raiders. Raiders don't carry Rudó's lantern.",
						"opens": "yes"
					}
				],
				"settlements": [
					{
						"area": "area5a",
						"culture": "saltmeadow",
						"kind": "camp",
						"population": 4,
						"fortune": "struggling"
					}
				],
				"foes": [
					{
						"role": "defiler",
						"name": "the grave-fence",
						"who": "A stranger from the Stair Camps who digs the Burying Shoal for surface keepsakes and sells them to collectors as Ambershore relics.",
						"wants": "You are here for one more night's digging, then you are gone with the keepsakes. You take any stranger on the Shoal for a rival or an informer, and you will have your hired hands deal with them. You would sooner pay a share or leave than fight where the Mere's people could hear.",
						"kind": "smuggler",
						"many": "one",
						"difficulty": "fair",
						"culture": "corrani",
						"job": "peddler"
					},
					{
						"role": "defiler",
						"name": "the fence's hired hands",
						"who": "Two hired hands who dig and carry for the grave-fence and keep watch over the tarp at the Shoal's far end.",
						"wants": "You are paid by the night to dig, carry and watch, and you want your salt and nothing more. You take a stranger who comes near the lantern for trouble. You would not fight for the fence if the pay stopped or the odds turned against you.",
						"kind": "cutthroat",
						"many": "many",
						"difficulty": "easy",
						"culture": "corrani",
						"job": "bum"
					}
				]
			},
			{
				"title": "The Voice in the Shut Room",
				"surface": "Dobromir Kemenesi keeps a room over his family's zsómer nailed shut. Porters say it talks on Squall nights, offers bargains and knows your name. Dobromir says it's the pipes.",
				"truth": "The Old Stilts were built against an Ostravi listening-pipe that runs from the toll-house down to a debt-gallery under Varnita Gate's outer halls. The voice in it is someone lost: Margit Vajtai, Zente's sister, who went into debt-tenancy twenty years ago, was sold on and is still alive. She whispers up the pipe to anyone listening, offering what she has overheard of the debt-wardens' ledgers in trade for salt to buy out her debt. Dobromir's father heard her and nailed the door shut. Dobromir knows whose voice it is and has kept it from Zente. Once he cheated Zente's wife Borcsa on a trade using something the voice let slip.",
				"refusal": "Dobromir Kemenesi: 'My father nailed that door and lived to sixty. Whatever talks in there talks to the debt-wardens too. Open it and the Old Stilts are in a dwarf's ledger by morning. I want a quiet life and a full pan.'",
				"parts": "Zente Vajtai is the one drawn: a man who wants to set right an old wrong, and who takes up a trader's work, buying and selling up the road, to raise the salt for his sister's debt and to bargain through the pipe. Dobromir Kemenesi is the forbidder, who keeps the door nailed for his household's safety and his own secret. Within is Margit Vajtai's voice, carried up the pipe from a debt-gallery far away. Vica Vajtai points the way: she mended the iron grille over the pipe-mouth beneath the room and heard a woman's voice say 'Zente' through it.",
				"hooks": [
					"Porters at the Lodge Fire: the shut room at the Old Stilts talks on Squall nights, and a porter who stood outside it heard his own mother's name.",
					"Only Vica, asked about the grille she mended at the Old Stilts, admits what the voice said, and goes pale saying it.",
					"Nailed inside the shut room's door frame, where only someone who opens it will see, hangs a stalk board burned with a warning in Bálint Kemenesi's hand. Zente cannot read it and must find someone who can."
				],
				"note": "Shut by me. The woman in the pipe is Margit Vajtai. She says her debt is sold to a warden at the lower seams of Varnita. Do not tell her brother. He will go after her, and the wardens hear everything said into their pipes. — Bálint Kemenesi",
				"things": [
					{
						"is": "a note that leads to it",
						"name": "Bálint Kemenesi's warning-board",
						"kind": "warning board"
					}
				],
				"areas": [],
				"topic": "the shut room",
				"minds": [
					{
						"person": "Zente.domestic.E",
						"line": "They say the shut room at the Old Stilts talks on Squall nights, and knows names. I've an old wrong to set right, rider, and a man my age doesn't get many chances to put it right. I'd stand outside that door and listen if Dobromir let me.",
						"opens": "yes"
					},
					{
						"person": "dobromir",
						"line": "He tells people it's the pipes. He knows the voice is Margit Vajtai, Zente's lost sister, and he has kept it from Zente all these years. Once he cheated Borcsa using something the voice let slip, and he fears the debt-wardens hear every word said into that pipe.",
						"opens": "no"
					},
					{
						"person": "Vica.blacksmith.u",
						"line": "While she was mending the grille over the pipe-mouth under the shut room, a woman's voice said 'Zente' through it. She has told no one, and goes pale whenever she thinks of it.",
						"opens": "no"
					}
				],
				"settlements": [],
				"foes": []
			},
			{
				"title": "Whose Stilts",
				"surface": "Lutobor Kemenesi says the house where Csöpi and Vica Vajtai live stands on stilts he sank, and that it should come back to the Kemenesi when Lenke marries. Csöpi says nothing at all. The walks have taken sides, Kemenesi against Vajtai, and someone has cut the plank bridge between the two walks.",
				"truth": "The bridge is the cause, in both senses. Lenke Kemenesi lives in the Vajtai house, and she is the bridge between the two families. She wants to marry and needs a house in a village with no room, so she asked Lutobor, who loves her best, to find her one. He remembered the stilts. Borcsa Vajtai holds the old scratch-tally of who sank which stilt and on what terms, and she will read it only for a price: a book brought from outside the village. The tally says Lutobor sank the stilts and traded them to the sisters' dead parents for a lent boat and the right to run his walk across their bridge. Both sides are right, and so both are wrong.",
				"refusal": "Csöpi Vajtai: 'I can't argue a board I can't read, and I won't stand on the walk and pretend I can. I'll keep the Ledge and keep quiet, and they can shout over my head till they're hoarse.'",
				"parts": "Lutobor Kemenesi is one side: the headman, who wants the house won for Lenke or the quarrel ended before it costs him his boats. Csöpi Vajtai is the other side: a farmer who wants a quiet life, will not speak, and so looks guilty in a village where only plotters keep quiet. Borcsa Vajtai, who can read the tally, is the teacher who asks a price first.",
				"hooks": [
					"Lutobor stands at the cut end of the plank bridge, shouting the house's whole history across a gap of black water at the Vajtai sisters' shut door, while neighbours call out whose fist was bigger in the old trade.",
					"Lutobor, to the player: 'Rider! Whose side of this water did you sleep on? Never mind. You'll pick one soon enough. Everyone does in a full village.'",
					"The Two-Name Bridge hangs in two halves, its lashings cut clean in the night and its planks floating in the Shallows. A ladder Lenke has propped against the Vajtai stilts is the only way across."
				],
				"things": [],
				"areas": [],
				"topic": "the Vajtai stilts",
				"minds": [
					{
						"person": "lutobor",
						"line": "I sank the stilts under the Vajtai sisters' house with my own hands, and Lenke needs a house to marry into. Somebody cut the bridge in the night, and now the whole walk is shouting. I'll see it settled before it costs me my boats.",
						"opens": "yes"
					},
					{
						"person": "Csöpi.farmer.m",
						"line": "She can't read, and she won't argue over a tally board she can't make out, or let the walk find out why. So she keeps quiet on the Ledge, and in a village where only plotters keep quiet, that makes her look guilty.",
						"opens": "no"
					}
				],
				"settlements": [],
				"foes": []
			},
			{
				"title": "The Bercsényes Cut",
				"surface": "Ilka Bercsényes's family once held a brine-cut in a side valley off the Mere, until goblin drum-priests drove them out after her husband died. Ilka wants it back for Zsuzsa, and to pay her debts. Borcsa Vajtai says it is lost for good.",
				"truth": "The hold is cursed. The cut broke into a seep where Balgur's mana weeps into the brine. Its salt tastes of iron, the people who panned it sickened, and it killed Ilka's husband from the throat down. The Dröfnung priests did not take the cut to keep it. They took it to seal it, packing stone back into the wound, and about this one wound they are right. Whoever helps them finish the sealing while Ilka, its miner, watches would be welcome in every drum-hall and shunned by every smith on the Mere.",
				"refusal": "Borcsa Vajtai: 'I sat with your man while that salt ate him, Ilka. I'll not teach your girl her letters only to bury her beside him. Lost is a mercy, and I'll say so at the water if I must.'",
				"parts": "Ilka Bercsényes is the exile, a watch-warden who wants her family's cut back for her daughter's sake and to clear her debts. The usurpers are a band of Dröfnung drum-priests packing the cut shut with stone. Borcsa Vajtai is the doubter, who nursed Ilka's husband to his death and will not help send anyone back.",
				"hooks": [
					"On the Watch Stilts Ilka points past the fires toward a drum-beat thudding faintly through the rock, while Zsuzsa asks her if that's where their house was.",
					"At the cut's mouth drum-skins are stretched across the entrance, the Bercsényes horse-brass hangs among broken picks as a trophy, and the brine in the old pans has gone rust-red."
				],
				"things": [],
				"areas": [
					{
						"area": "area8a",
						"name": "the Bercsényes Cut",
						"kind": "mines",
						"shows": "A narrow brine-cut in a side valley, its pans crusted red and its seep weeping dark through the salt. Goblin priests chant over a half-built wall of packed stone closing off the deepest gallery."
					}
				],
				"topic": "the Bercsényes cut",
				"minds": [
					{
						"person": "Ilka.guard.p",
						"line": "My family panned a brine-cut in a side valley until the goblin drum-priests drove us out. You can hear their drums from the Watch Stilts. It's Zsuzsa's by right, and with it I could clear every fistful I owe.",
						"opens": "yes"
					},
					{
						"person": "Borcsa.teacher.x",
						"line": "I sat with Ilka's man while that cut's salt ate him from the throat down. It's lost, and losing it was a mercy. I'll not help send her or her girl back to it, rider, and I'd ask you not to either.",
						"opens": "yes"
					}
				],
				"settlements": [
					{
						"area": "area8a",
						"culture": "drofnung",
						"kind": "camp",
						"population": 9,
						"fortune": "steady"
					}
				],
				"foes": [
					{
						"role": "usurper",
						"name": "the drum-priests",
						"who": "A band of Dröfnung drum-priests who drove the Bercsényes family from their brine-cut and are packing its deepest gallery shut with stone.",
						"wants": "You are here to seal the wound where Balgur's mana weeps into the brine, and you will finish it. You take any stranger for a miner come to reopen it, and you answer with drums and spears. You can be won over by someone who helps carry stone, or who shows you the cut will stay closed.",
						"kind": "goblin",
						"many": "many",
						"difficulty": "hard",
						"culture": "drofnung",
						"job": "priest"
					}
				]
			}
		]
	}
};

let errors = Cards.checkTown(Canon.Data);
if( errors.length ) throw new Error( 'The town (canonData.js) has errors; if canon.js\'s shape has changed since it was written, node tools/canon.js writes it anew:\n  '+errors.join('\n  ') );

return {};

});
