Module.add('canonData',function() {

// The town, built by the sim from seed 357643303 and its story written over it by opus, through node tools/canon.js on 2026-12-11.
// Of this game's world (canonWorld.js), inside vox's Core Canon. canon.js says what each field is, and checks it here;
// the sim checks each resident it names when it builds the town (Sim.ofTown). The Way's refs were added by Claude, 2026-12-11; its landmarks made places, pages tied to the sim's workplaces (is) or beside them (by), by Claude, 2026-12-11.
Canon.Data = {
	"town": {
		"culture": "saltmeadow",
		"newcomers": "corrani",
		"place": "the Ebbing Mere",
		"seed": 357643303
	},
	"settlement": {
		"name": "the Ebbing Mere",
		"fortune": "thriving",
		"residents": 22,
		"summary": "The Ebbing Mere village is a cluster of eleven tarred stilt-houses on the near shore of a black brine sea. The cavern roof is too high for any lamp to find, so above the walks there is only dark and the sound of drips. At the north end the brine river comes down hard over a stone lip and turns a row of water wheels, which drive the brine-pumps and grinding stones. That roar never stops, and it is why no demon has ever come up this shore on the Squall. Plank walks join the houses. Chicken-baskets swing beneath them, and moss and mushroom beds cover the roofs. A horse-brass hangs over every door. The air smells of pitch smoke, smoked eel and wet salt, and the hems of everyone's clothes are crusted white from the pans. Carrying songs, haggling, and someone shouting a price fill the day. Twenty-six souls live here, and every loft is full. The nets are fat and the pans boil every day, and the Long Salt Road wants all the smoked fish the village can carry. So people keep coming down the shore asking to be taken on, and lately the village has had to tell them no.",
		"light": "There is no sun crystal here, and nobody misses one; a Szikéri will tell you a sun is something to sell. The brightest thing in the village is the row of pitch fires under the pans, which burns orange from the first boil to the last. The plank walks are edged with glowing fungus, dim and greenish, just enough to keep a foot off the edge. Every household keeps one oil lamp and puts it out to save oil, then sits talking in the dark. The csolnár's house holds the one gnomish steam lamp, which Sári Abonyi lights only for bargains and births; a lit window at the Abonyi Stilts means salt is being counted. All night, three watch-fires burn on the far ends of the outer stilts, facing the middle water, because of the far-shore raids. They cost every household oil, and the cost is grumbled about. Past the last lamp on the Gravel Spit it is fully dark, and that is where the turned-away camp. Oil is cheap, but lamp-glass is not, and a cracked chimney goes back up the road with Lutobor's line to be swapped.",
		"water": "Fresh water falls only as drips from the unseen roof. Each household hangs oiled fungus-cloth catch-sheets over its roof and runs them into its own jars, and what a house catches is its own. The common store is a stone cistern under the lodge, fed by the biggest catch-sheets over the Long Racks. Orsi Pálfalvi keeps it and hands out the first cup from a chipped cup on a cord. After the first cup a stranger pays a fistful for a jug, and in a dry month two. Everything else is brine: the Mere, the river, the pans. Children learn early to taste before they drink, and to spit.",
		"units": "Salt is counted in fistfuls, by the payer's fist, and argued over at every trade. Loads are counted by the frame: 'a load' is what a grown porter carries from one toll house to the next, about a sack of smoked fish. Fish are counted only once the boat is tied up. Short distances are walk-lengths, one plank walk from stilt to stilt. On the water a distance is boat-lengths. On the road it is 'a carry', the stretch between two toll houses of the Long Salt Road, and the Mere's porters reckon the road in carries. Time runs from the Zephyr, the dawn wind, to the Squall, the night wind. The working day is split into boils, the time it takes one pan-tray to boil dry, four to a day. The night is split into fire-feeds, the times the watch tops up the watch-fires with oil, three to a night.",
		"calendar": "Seven days, named for what is mostly done on them: Net Day, Pan Day, Smoke Day, Carry Day (when Lutobor's line sets out), Hen Day, Market Day (when traders come for fish), and Rest Day. On Rest Day the pans are banked and the boats tied. The village gathers at the water at the Zephyr for the water-prayer, then mends, visits, bargains over marriages, airs grudges and eats eggs. The guards and the lodge fire work it as on any day. Days are reckoned Zephyr to Zephyr, and the year by the Full Pan Night boil. The feasts kept here are the Last Ride, which this village keeps louder than most because it happened on this shore, and Full Pan Night, when every household's fist is measured against the csolnár's. The village also keeps the night of the Burning Walk with watch-fires, not songs. The Corrani lodgers keep their own Longest Day and Dark Day quietly on the Back Ledge.",
		"history": [
			"Thirty-one years ago, first-wave Saltmeadow refugees reached the Mere shore and were mostly taken by tithe and slavers within a season. A few, Kincső, Lutobor and Kamilla among them, hid in the wheel-race roar, where the demons would not come, and lived.",
			"About seventeen years ago, Dobos Etelka bargained the first salt pans of the Mere out of an Ostravi pan-keeper for barley seed. The second wave raised stilts on this shore. Sári Abonyi's mother took the Abonyi zsómer as her family's share, and the Abonyi Stilts have been the old family's ever since.",
			"About fifteen years ago, the last Saltmeadow horse on the Mere died at the foot of the Horse Post, and the whole village ate it together. Its bones were buried by the water. The grave was later found dug up, and nobody admits knowing why.",
			"About nine years ago came the Night of the Burning Walk. A stilt-house at the outer end caught fire on a Squall night and the flames ran down the plank walks. Half the village pulled the other half out: Dobromir carried Kincső, Kamilla dragged Lutobor clear, Bori and Orsi got Tera out, Ágota saved Jarosz and Hermina saved Anikó. The far shore was blamed. The watch-fires have burned every night since, and boats are forbidden to cross the middle water.",
			"About three years ago, a household of Tegan Llanerran's Corrani runaways came up from her mushroom-growers' camp further along the shore and were let a loft on the Back Ledge. That was the last time the village had room.",
			"This year, debtors fleeing the Debt Strike at Varnita Gate and families from failing towns began arriving by the tens. Sári Abonyi, as csolnár, started turning them away, and the Waiting Post at the landing filled with marks.",
			"Last season a turned-away family took a borrowed boat toward the far shore at night, and the boat drifted back empty. The village blames the Black Oars."
		],
		"places": [
			{
				"id": "landing",
				"name": "the Landing",
				"text": "The stone shelf where the shore path meets the first plank walk, with the first cup on its cord and the Waiting Post beside it.",
				"is": [],
				"by": [
					"lake.2"
				],
				"about": [
					"Orsi.domestic.E"
				],
				"refs": [
					"waitingPostPole",
					"waitingPost"
				]
			},
			{
				"id": "waitingPostPole",
				"name": "the Waiting Post",
				"text": "A stalk pole at the Landing, thick with the scratched marks of everyone told there is no room.",
				"is": [],
				"by": [
					"lake.2"
				],
				"about": [],
				"refs": [
					"landing",
					"waitingPost"
				]
			},
			{
				"id": "shallows",
				"name": "the Shallows",
				"text": "The brine shallows of the Ebbing Mere under the stilt-houses, where the walks run out over the water.",
				"is": [
					"lake.2"
				],
				"by": [],
				"about": [],
				"refs": []
			},
			{
				"id": "wheelRace",
				"name": "the Wheel Race",
				"text": "The north end where the brine river pours over a stone lip and turns the water wheels, loud enough that you shout to be heard.",
				"is": [],
				"by": [
					"lake.2"
				],
				"about": [],
				"refs": [
					"pans"
				]
			},
			{
				"id": "pans",
				"name": "the Pans",
				"text": "The village salt pans, pitch fires under iron trays boiling brine down to salt, where Jagna Ladányi works and the whole shore smells of smoke.",
				"is": [
					"bloomery.e"
				],
				"by": [],
				"about": [
					"jagna"
				],
				"refs": [
					"wheelRace",
					"scrape"
				]
			},
			{
				"id": "abonyiStilts",
				"name": "the Abonyi Stilts",
				"text": "The old family's cluster of stilt-houses with its own zsómer and the gnomish steam lamp, where Sári Abonyi keeps the csolnár's line of lent boats tied up beneath.",
				"is": [
					"estate.c"
				],
				"by": [],
				"about": [
					"Sári.noble.u"
				],
				"refs": []
			},
			{
				"id": "lodgeFire",
				"name": "the Lodge Fire",
				"text": "The porters' lodge fire-pit, where Bori Dorgosi pours and every bargain is drunk.",
				"is": [
					"tavern.b"
				],
				"by": [],
				"about": [
					"Bori.bartender.t"
				],
				"refs": [
					"longRacks",
					"lutoborsLine"
				]
			},
			{
				"id": "longRacks",
				"name": "the Long Racks",
				"text": "The lodge's two frame-rack rooms where porters and walk-guards sleep, under Imola Kanizsai's eye.",
				"is": [
					"barracks.9",
					"barracks.a"
				],
				"by": [],
				"about": [
					"Imola.captain.r",
					"Berkó.guard.q",
					"Szidi.guard.s"
				],
				"refs": [
					"lodgeFire"
				]
			},
			{
				"id": "lutoborsLine",
				"name": "Lutobor's Line",
				"text": "The string of porters carrying salt fish up the Long Salt Road, setting out from the lodge every Carry Day.",
				"is": [
					"foodCaravan.3"
				],
				"by": [],
				"about": [
					"lutobor"
				],
				"refs": [
					"lodgeFire"
				]
			},
			{
				"id": "nearNets",
				"name": "the Near Nets",
				"text": "The near-shore nets and eel-traps off the stilt-walks, Emese Füzéri's water.",
				"is": [
					"fishing.7"
				],
				"by": [],
				"about": [
					"Emese.fisher.o"
				],
				"refs": [
					"shallows"
				]
			},
			{
				"id": "roofBeds",
				"name": "the Roof Beds",
				"text": "Moss and fungus beds on the stilt-roofs, and Anikó Vecsei's hives of blue-striped bees.",
				"is": [
					"garden.4"
				],
				"by": [],
				"about": [
					"Anikó.bee keeper.l"
				],
				"refs": []
			},
			{
				"id": "backLedge",
				"name": "the Back Ledge",
				"text": "The fungus beds behind the pans, Sambor Vecsei's, with the Corrani lodgers' loft at its far end.",
				"is": [
					"farm.5"
				],
				"by": [],
				"about": [
					"sambor"
				],
				"refs": [
					"pans",
					"corrani"
				]
			},
			{
				"id": "henWalk",
				"name": "the Hen Walk",
				"text": "The hung row of chicken-baskets under the walks that Kamilla Ladányi tends.",
				"is": [
					"pasture.6"
				],
				"by": [],
				"about": [
					"Kamilla.shepherd.n"
				],
				"refs": []
			},
			{
				"id": "lashingYard",
				"name": "the Lashing Yard",
				"text": "Where Tera Dombai cuts carried-in stalk for stilts and boats, and never has enough of it.",
				"is": [
					"builder.8"
				],
				"by": [],
				"about": [
					"Tera.mason.p"
				],
				"refs": [
					"lutoborsLine"
				]
			},
			{
				"id": "brassBench",
				"name": "the Brass Bench",
				"text": "Ágota Zámori's bench, where horse-brasses are hammered from scrap.",
				"is": [
					"jeweler.d"
				],
				"by": [],
				"about": [
					"Ágota.jeweler.v"
				],
				"refs": [
					"horsePost"
				]
			},
			{
				"id": "scrape",
				"name": "the Scrape",
				"text": "A rock-salt scrape in the cavern wall above the pans, Hermina Vecsei's.",
				"is": [
					"mine.f"
				],
				"by": [],
				"about": [
					"Hermina.miner.x"
				],
				"refs": [
					"pans"
				]
			},
			{
				"id": "dobromirsShed",
				"name": "Dobromir's Shed",
				"text": "Where crossbows and fish-spears are mended.",
				"is": [
					"bowyery.g"
				],
				"by": [],
				"about": [
					"dobromir"
				],
				"refs": []
			},
			{
				"id": "knotWalk",
				"name": "the Knot Walk",
				"text": "The net-mending walk where Jarosz Dorgosi teaches children knots, counting and their letters.",
				"is": [
					"school.h"
				],
				"by": [],
				"about": [
					"jarosz"
				],
				"refs": []
			},
			{
				"id": "horsePost",
				"name": "the Horse Post",
				"text": "The iron ring by the water where the last horse was tethered; its brass is touched by every rider passing.",
				"is": [],
				"by": [
					"lake.2"
				],
				"about": [],
				"refs": [
					"brassBench"
				]
			},
			{
				"id": "burntPilings",
				"name": "the Burnt Pilings",
				"text": "The charred stumps at the outer end where the Burning Walk began, with the watch-fires on the stilts behind them.",
				"is": [],
				"by": [
					"lake.2"
				],
				"about": [],
				"refs": []
			},
			{
				"id": "gravelSpit",
				"name": "the Gravel Spit",
				"text": "The dark shore past the last lamp, where turned-away families camp under tarps and wait for the Waiting Post to call them.",
				"is": [],
				"by": [
					"lake.2"
				],
				"about": [],
				"refs": [
					"waitingPostPole",
					"waitingPost"
				]
			}
		],
		"offices": [
			{
				"office": "headman (csolnár)",
				"what": "Judges disputes the crowd can't settle, sets who fishes which water and who works which pan, speaks for the village to the Ostravi and to traders, and decides who is taken on and who is turned away.",
				"how": "Whoever the most households lend their boats to. It ends the moment enough of them row their boats home.",
				"holder": "Sári.noble.u"
			},
			{
				"office": "mother at the water",
				"what": "Leads the dawn water-prayer to Viviu at the Zephyr, dips newborns' feet, and stands by while grudges are shouted, saying when one is fairly priced.",
				"how": "The oldest woman who still works the shore takes it. Kincső Kocsordi and Kamilla Ladányi are the same age, and Kincső simply got to the water first one morning.",
				"holder": "Kincső.domestic.I"
			},
			{
				"office": "captain of the walk-guards",
				"what": "Keeps the night watch and the three watch-fires, guards the Landing and the middle water, and leads the walk-guards and any porters who will fight when raiders row in.",
				"how": "Chosen by the csolnár and kept by the guards' willingness to follow. Sári gave it to Imola Kanizsai young, partly for her great-grandfather Kanizsai Bodor's name.",
				"holder": "Imola.captain.r"
			},
			{
				"office": "keeper of the cistern",
				"what": "Keeps the common drip-cistern under the lodge, hands every newcomer the first cup, and sells jugs after that.",
				"how": "Given by the csolnár to someone everyone trusts not to water the salt-price or sell the first cup. Orsi Pálfalvi has held it since the Burning Walk.",
				"holder": "Orsi.domestic.E"
			},
			{
				"office": "master of the line",
				"what": "Leads the porters carrying salt fish up the Long Salt Road, bargains at the toll houses and with buyers, and brings back the goods the village needs, stalk most of all.",
				"how": "Whoever the porters will follow on the road. Lutobor Kocsordi has carried longest and lost fewest.",
				"holder": "lutobor"
			},
			{
				"office": "lodge-keeper",
				"what": "Keeps the Lodge Fire, witnesses bargains, and pours the drink without which no deal is trusted. Keeps the count of who drank to what.",
				"how": "Whoever keeps the fire lit and the porters coming back. Bori Dorgosi took it over when the last keeper died and nobody argued.",
				"holder": "Bori.bartender.t"
			}
		],
		"troubles": [
			{
				"text": "Every loft is full and the shore keeps filling. Sári Abonyi turns debt-runaways and failing-town families away at the Landing, after Orsi Pálfalvi has given them the first cup. Lutobor Kocsordi says riders feed the stranger and put them to work by morning, and he is quietly gathering lent boats to take her place.",
				"about": [
					"Sári.noble.u",
					"lutobor",
					"Orsi.domestic.E"
				]
			},
			{
				"text": "There is no stalk to raise more stilts. Tera Dombai's Lashing Yard waits on what Lutobor's line can carry, and the debt-wardens' new writs at the toll houses have halved it.",
				"about": [
					"Tera.mason.p",
					"lutobor"
				]
			},
			{
				"text": "Dobromir Vecsei and Berkó Ladányi have quarrelled for years over where the Ladányi net-water ends and the Vecsei stilt-line begins. Now that every hand-width of shore is worth salt, neither will shout it at the water. Everyone fears one will act on it unshouted, which would be worse than the wrong itself.",
				"about": [
					"dobromir",
					"Berkó.guard.q"
				]
			},
			{
				"text": "This small village is knotted with debts to kin, and those are holy. Kincső Kocsordi owes Sári Abonyi, Lutobor owes Hermina Vecsei, Jarosz Dorgosi owes Imola Kanizsai, and Emese Füzéri owes Szidi Mocsolyai. None of the debts has been shouted, and none of them is being paid.",
				"about": [
					"Kincső.domestic.I",
					"Sári.noble.u",
					"lutobor",
					"Hermina.miner.x",
					"jarosz",
					"Imola.captain.r",
					"Emese.fisher.o",
					"Szidi.guard.s"
				]
			},
			{
				"text": "The watch-fires eat oil every night. Imola Kanizsai has only Berkó Ladányi and Szidi Mocsolyai to keep them, and the porters sleeping in the Long Racks resent being woken to stand watch over a middle water nobody has crossed in years.",
				"about": [
					"Imola.captain.r",
					"Berkó.guard.q",
					"Szidi.guard.s"
				]
			}
		],
		"rumors": [
			{
				"text": "They say the mother at the water herself, Kincső Kocsordi, once kept a lamp lit late for Berkó Ladányi while Lutobor was three carries up the road.",
				"about": [
					"Kincső.domestic.I",
					"Berkó.guard.q",
					"lutobor"
				]
			},
			{
				"text": "Jarosz Dorgosi pleads empty fists to Imola Kanizsai, but the floor under the Dorgosi house is said to clink when you walk it. Ágota Zámori's is said to do the same.",
				"about": [
					"jarosz",
					"Imola.captain.r",
					"Ágota.jeweler.v"
				]
			},
			{
				"text": "Bori Dorgosi says she pours more eel-brandy than the lodge drinks. The difference, people guess, goes home in the coats of Emese Füzéri, Tera Dombai and Berkó Ladányi, each drinking alone and each thinking they are the only one.",
				"about": [
					"Bori.bartender.t",
					"Emese.fisher.o",
					"Tera.mason.p",
					"Berkó.guard.q"
				]
			},
			{
				"text": "Kamilla Ladányi has never forgiven Lutobor Kocsordi for the trade he made with her after the Burning Walk, though she pulled him out of the fire. Some say she would lend her boat to anyone but him.",
				"about": [
					"Kamilla.shepherd.n",
					"lutobor"
				]
			},
			{
				"text": "Dobromir Vecsei will not walk past the burial shallows after the Squall, and they say it was he who dug up the last horse's bones and sold them to someone from the Chalk Beds, to be rid of something he heard there.",
				"about": [
					"dobromir"
				]
			},
			{
				"text": "Anikó Vecsei talks of rowing out and seeing the world. Szidi Mocsolyai, it is said, would carry her to the end of the Long Salt Road if she were asked, and Sambor Vecsei hasn't noticed.",
				"about": [
					"Anikó.bee keeper.l",
					"Szidi.guard.s",
					"sambor"
				]
			}
		],
		"theme": "the full house. A fisher village rich enough that it has had to learn to say no, among a people whose proudest saying is that every one of them came down that stair.",
		"arc": "Last season Sári Abonyi turned away a family of debt-runaways from Varnita Gate. That night they took a boat from the line toward the far shore, and the boat drifted back empty. The village shouted it against the Black Oars and the far-shore families, and added it to the Far Shore Feud. Imola Kanizsai was on watch that night. She has not said aloud that she pushed the boat off the Landing herself, to spare Sári the scene, and that is the old wrong she wants to set right. Lutobor Kocsordi is using the empty boat to call boats home from Sári's line. He promises to take everyone in, though there is no stalk to stand them on. If the family is alive among the Stillwater Kin, who have room behind their brine maze, then the feud the village built its watch-fires on is a lie, and the far shore is the one place with space to spare. Whoever crosses the middle water to find out decides whether the full house opens a door, picks a new csolnár, or burns another walk.",
		"opening": [
			{
				"text": "At the Zephyr a family of six from the Varnita debt-camps stand on the Landing passing round Orsi Pálfalvi's first cup while Sári Abonyi tells them there is no room. Before she finishes, Emese Füzéri wades out, unties her boat from Sári's line and rows it under Lutobor Kocsordi's stilts, and the whole walk starts counting the boats that are left.",
				"about": [
					"Orsi.domestic.E",
					"Sári.noble.u",
					"Emese.fisher.o",
					"lutobor"
				]
			}
		],
		"reaches": [
			"The Far Shore Feud: the watch-fires, the Burnt Pilings and the forbidden middle water are this village's whole defence, and its oldest grudges are shouted against the Stillwater Kin.",
			"The Debt Strike: runaway debtors from Varnita Gate arrive at the Landing every week, and the debt-wardens' writs at the toll houses choke Lutobor's line and the stalk it carries.",
			"Seed and Kin: the village lodges a household of Corrani runaways, and Lutobor quietly sends oil up the Stair for the keepers' young, which Greywater pretends not to know.",
			"The Open Hands: Lutobor's porters are members, and the road's lodges admit riders first because of Imola Kanizsai's great-grandfather, Kanizsai Bodor. She dreams of walking his three days of road as a pilgrimage."
		],
		"ways": [
			{
				"id": "waitingPost",
				"name": "the Waiting Post",
				"what": "Anyone turned away may cut their mark on the stalk post at the Landing. When room opens, from a death, a family leaving or a new stilt raised, the oldest mark still uncrossed is sent for, wherever they went, and nobody may jump the line. It is how a village that cannot feed everyone keeps its word to the stair.",
				"shows": "Beside the first cup stands a post scarred top to bottom with marks: a fish, a hand, a horse-shoe. Some are crossed through, some are years old. A turned-away mother is handed a knife and shown where to cut.",
				"breaks": "Whoever takes someone in ahead of the post, for kin or for salt, has it shouted against them at the water. The households lending them boats call them home. The csolnár judges what the jumped family is owed.",
				"teaches": "When a stilt-loft opens, a player is sent to find the family behind the oldest mark, who have moved on down the Long Salt Road or into a debt-camp, and bring them back before the next mark is called.",
				"gives": "A family brought off the post is bound to whoever fetched them. The csolnár trusts a player who honours it. A player may cut their own mark and, in time, be taken on as a villager with a loft and a share of water.",
				"refs": [
					"saltmeadow",
					"firstCup",
					"stairCamps"
				]
			}
		]
	},
	"newcomers": {
		"who": "One Corrani household of young runaways, five souls with a baby among them, and a sixth who comes and goes, came up the shore about three years ago from Tegan Llanerran's mushroom-growers' camp further along the Mere. They were the last people the village had room for. They live in a lashed loft at the far end of the Back Ledge, rent paid in mushrooms, and they grow fungus beside Sambor Vecsei's beds better than any Szikéri. They mend nets at the Knot Walk on slow days and haul at the pans when the boil is heavy.",
		"standing": "The village counts them useful and odd. They own no boat, so they cannot lend one and have no say in who is csolnár, and they may not fish the Near Nets. Their mushrooms feed the lodge. They owe their rent and their share of watch-fire oil like anyone else. They are welcome at the Lodge Fire, but they talk too softly, and a quiet guest worries a Szikéri house. Some of the walk-guards suspect them of plotting simply because they don't shout. Because their loft is the only one ever let to outsiders, people on the Gravel Spit point at it when they argue they should be taken in too.",
		"quarrels": [
			"The sun: the Corrani still won't say he is dead, and a Szikéri at the Lodge Fire who says 'when he shone' gets corrected under the breath. A player is asked to word a pan-share bargain so both sides can drink to it.",
			"Rest day: the Corrani keep the first day of the week by the old surface count and the Szikéri keep the seventh, so the lodgers work the village's rest day and rest on its Net Day. Sambor wants their hands on his busiest day.",
			"Light: the walks are lit by fungus glow, and the Corrani will not light a lamp from it. Szikéri households put their lamps out to save oil, which the Corrani see as a slight to the sleeper. A shared watch-fire night ends in a shouting match.",
			"The dead: the Szikéri bury within a day, near water, with salt in the mouth. If one of the lodgers dies, their kin will want the body carried face up all the way to the Stair. Someone must haul it up the Long Salt Road through a Squall, or let the village bury it its own way.",
			"Speech and grudges: the Corrani won't shout a grudge at the water, which to the Szikéri means any wrong done to them is unpriced and any revenge they take is murder. A player must teach one of them to shout, or speak for them.",
			"Barley: the Corrani have never forgiven Dobos Etelka's seed-barley deal. At a wedding where the Szikéri share their one barley cake, the lodgers refuse a bite, and refusing food is an insult."
		]
	}
};

let errors = Canon.validate(Canon.Data);
if( errors.length ) throw new Error( 'The town (canonData.js) has errors; if canon.js\'s shape has changed since it was written, node tools/canon.js writes it anew:\n  '+errors.join('\n  ') );

return {};

});
