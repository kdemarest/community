Module.add('canon',function() {

// The canon (Plan.md, phase 6; the c-list's c3 world, c4 culture, c5 settlement): what every mind
// shares, written once by the author model and checked here when it loads. It has two layers:
//
// - The world of this game (Canon.World, canonWorld.js, written by node tools/world.js; Generation.md):
//   Delkus as this game has it, generated inside vox's fixed bedrock (/sdcard/dev/vox/guidance/Core Canon.md:
//   the Spearing of the Sun, the gods, the ages, the lineages, mana, the winds, the scarcities). Its
//   cultures, its history within the fixed ages, its lost civilizations, its places.
// - The town (Canon.Data, canonData.js, written by node tools/canon.js): one town, its region, its
//   culture, its settlement. Lanternfall, of the Ostrel, with Vesari newcomers (written 5 Dec 2026; Ken had said
//   "wait on the town itself", then "d3 your call").

let Canon = {};

// A Way (Axes.md, "Ways"; Quests.md, "Culture: asks"): one unit of culture a player must learn, owned by a
// people, a town, a guild or a faction. Each makes exactly one ask: a new way of being, under a plain name
// anyone understands ("the Spirit Hat", never a word of their tongue). A new word for a familiar thing is
// the other kind of ask, and lives in a culture's words, not here. A player learns a Way only by doing a
// quest that involves it, and learning it gives them something (Ken, 11 Dec 2026).
// Every entry the world names (a Way, a civilization, an arc...) has an id, unique among every id the canon
// has, and refs: the ids of what it touches, checked to exist (Canon.refIndex). Code reads what goes with what
// from them (axes.js, questSeed.js): Ken, 11 Dec 2026, the world as data.
Canon.refsDoc = ['refs', 'the ids of what it touches: the places, cultures, peoples, civilizations, gods, powers, guilds, Ways, Legacies and professions it names or turns on, and any other entry it ties to (Canon.refIndex lists every id)'];
Canon.wayShape = {
	id:		['id', 'a short id, lower camelCase, unique in the world'],
	name:		['text', 'its plain name, which a stranger understands at once: "the Spirit Hat", "salt hospitality", "the ash jars"; never a word of their tongue'],
	what:		['text', 'what people do and why, in plain words, two or three sentences'],
	shows:		['text', 'how a newcomer first meets it: what they see or hear in town'],
	breaks:		['text', 'what befalls one who breaks it, and who sees to it'],
	teaches:	['text', 'the kind of quest that would teach it to a player by doing, a sentence'],
	gives:		['text', 'what a player gains by learning it: a door that opens, a person who trusts them, a skill, a price, a power'],
	refs:		Canon.refsDoc
};
// One entry of a list the world names: an arc, a conflict, a power, a gift, a relic, a transformation.
Canon.entryShape = {
	id:		['id', 'a short id, lower camelCase, unique in the world'],
	name:		['text', 'its name'],
	text:		['text', 'a few creative sentences'],
	refs:		Canon.refsDoc
};

// Flogue's Legacies: ways of adventuring, many of which never fight (Ken, 11 Dec 2026). A player has
// about three by mid-game (Axes.md). The 26 of flogue/src/dataLegacy.js, and four more from the Flogue
// Feature And Issue List (vox/guidance/Sources.md, "Legacies, professions and guilds"). A world's guilds
// grow from three Legacies or professions drawn at random (Canon.drawGuilds).
Canon.legacies = {
	airMage:	'commands wind and air',
	alchemist:	'learns potions fast, brews more and stronger, even in the field',
	archer:		'aims at a creature\'s weak points: eye, mouth, ankle, hand',
	assassin:	'disguise in a dead creature\'s skin, hidden nests, poisons that disable, the kill unseen',
	blaster:	'blasting powder and its machines',
	brawler:	'fists, throws and shoves',
	brewer:		'brews with pearls won by experience; every potion needs one',
	caveman:	'club and rock, eats anything he kills, afraid of the uncanny',
	cleric:		'a healer who stands in front and smites with light',
	decimage:	'untamed magic that shatters weapons and armor and dissolves doors and walls',
	druid:		'a private garden; plants that fight; greening the dark; travel through roots',
	earthMage:	'walks through stone, raises walls, opens pits, feels tremors',
	enchanter:	'empowers items, moves and strips their magic, unmakes constructs',
	hoplite:	'shield and spear, bracing against the charge',
	illusionist:	'confuses, lures, frightens, persuades, learns what others know, is forgotten',
	macgyver:	'picks up anything and uses it, breaking it soon, even spells',
	monk:		'self-discipline makes the body a weapon',
	neuromancer:	'bends and rules minds',
	ninja:		'unseen, scentless, catches missiles, throws foes into traps',
	planarMage:	'a base on another plane, and the planes unlocked one by one',
	possessor:	'leaves the body to take another\'s; hides in coffins and chests',
	priest:		'prays for power, sacrifices, serves a god\'s demands, gathers followers',
	ranger:		'tracks, detects, knows every creature\'s ways',
	soldier:	'swordsmanship, armor, the shower of blows',
	stitcher:	'builds creatures from monsters\' parts, each part bearing its power',
	tamer:		'tames by patient feeding, learns a creature\'s senses',
	temporalist:	'stops others\' time, gains extra moves, rewinds their own',
	thermaturge:	'fire and ice beyond all resistance; ice walls, boiling water',
	tinker:		'builds constructs that fight, and rides in them',
	trapper:	'traps that kill, better hidden and better triggered with time'
};
// Professions: trades that make things or serve (alchemy is the profession, alchemist the Legacy). The
// ones a guild could grow from; the sim's jobs (dataAspect.js) are their people.
Canon.professions = ['smithing', 'armoring', 'bowmaking', 'brewing', 'jewelcraft', 'glassblowing', 'mining', 'hunting', 'fishing', 'farming', 'masonry', 'carpentry', 'tailoring', 'scribing', 'healing', 'trading', 'alchemy', 'enchanting', 'music', 'theater'];
// Three Legacies or professions, drawn at random from both (Ken, 11 Dec 2026: "pick a random three and
// make sure that they are informing World generation"). rand() gives 0 to 1.
Canon.drawGuilds = function(rand) {
	let pool = Object.keys(Canon.legacies).concat(Canon.professions), out = [];
	while( out.length < 3 ) { let x = pool[Math.floor( rand()*pool.length )]; if( !out.includes(x) ) out.push(x); }
	return out;
};

// Each field: its type, and what it is, for the author model and for anyone reading. Types:
// 'text'; 'list' of texts; 'pair' of words; 'map' of the keys Canon.mapKeys gives to texts;
// ['objects', shape, min, max]: a list of objects, each of the shape given.
// ['number', doc, min, max]: a whole number from min to max.
// The town (canonData.js), made code first (Ken, 11 Dec 2026): code draws its frame (its culture and
// newcomers, its place, its seed, its size and fortune) and the sim builds its people, homes and minds
// from the seed; then the author writes its story over the town as built: offices held by its real
// residents, troubles and rumors about them, its theme, arc and opening. A resident is named by their
// id in the sim ('resident'). What every town of a culture shares (names, what its jobs and places are
// called) is the culture's kit (Canon.kitShape), not the town's.
// An office, and who holds it now.
Canon.officeShape = {
	office:		['text', 'its name, in plain words'],
	what:		['text', 'what it does'],
	how:		['text', 'how one comes to hold it'],
	holder:		['resident', 'who holds it now: a resident\'s id']
};
// Something the town knows or whispers, and whom it is about (none, one or more residents).
Canon.storyShape = {
	text:		['text', 'it, in a sentence or two, naming the residents it is about by name'],
	about:		['residents', 'the ids of the residents it is about; empty if none']
};
// A place in town, as a page (Ken, 11 Dec 2026: "places become pages"): what the town calls it, what it is,
// and the sim's thing it is, so it can be asked about, gone to, and have facts said of it (tools/chat.js).
// A place is one or more of the sim's workplaces or homes (is), or lies in or beside one (by), where the sim
// makes it a spot of its own (Sim, world.js).
Canon.townPlaceShape = {
	id:		['id', 'its id, unique among every id the canon has'],
	name:	['text', 'what the town calls it, with its article: "the Lashing Yard"'],
	text:	['text', 'what it is, a sentence or two'],
	is:		['sims', 'the ids of the sim\'s workplaces or homes this place is, as listed (most often one); empty if it is none of them'],
	by:		['sims', 'for a place that is none of them: the one workplace or home it lies in or beside; empty if it is one'],
	about:	['residents', 'the ids of the residents it belongs to or is known for; empty if none'],
	refs:	Canon.refsDoc
};
Canon.shape = {
	town: {
		culture:	['ref', 'culture', 'the world\'s culture the town belongs to (an id in canonWorld.js)'],
		newcomers:	['ref', 'culture', 'the culture of the newest arrivals living in town (an id in canonWorld.js)'],
		place:		['ref', 'place', 'the world\'s place the town is (a name in canonWorld.js\'s places)'],
		seed:		['number', 'the seed the sim builds this town from: its people, homes and minds, which the story is written over', 1, 2147483647]
	},
	settlement: {
		name:		['text', 'the town\'s name, as the place gives it'],
		fortune:	['fortune', 'how the town is faring (Canon.fortunes; Generation.md, rule 15): thriving, steady, struggling, failing or dying'],
		residents:	['number', 'how many people the canon gives the town (Generation.md, rule 11); the sim builds about this many (Sim.populationFor)', 1, 99],
		summary:	['text', 'the town in a paragraph: its cavern, what it lives by, how it looks and sounds and smells'],
		light:		['text', 'its light: its sun and who keeps it, its lamps, gas and fungus, what is dark, what light costs'],
		water:		['text', 'its fresh water: where it comes from, who holds it, what it costs, what is brine'],
		units:		['text', 'how the town measures distance, weight and time, with no sky: the winds, the sun\'s hoisting, the lamps. In plain terms: any word of their own is one of the culture\'s words'],
		calendar:	['text', 'the days of the week (seven; the seventh a rest day, most don\'t work, many go to the temple in the morning, guards and the tavern work it), how days are reckoned, the feast days kept here'],
		history:	['list', 'its founding and what has happened since, oldest first'],
		places:		['objects', Canon.townPlaceShape, 8, 30, 'its places everyone knows: every workplace the sim built, named as the town does, and the other spots that matter (its landing, its shrine, its edge)'],
		offices:	['objects', Canon.officeShape, 1, 8, 'its offices, each held by a resident now'],
		troubles:	['objects', Canon.storyShape, 2, 6, 'what worries the town now, from what the town as built holds: its fortune, its quarrels and debts, its empty houses, its newcomers'],
		rumors:		['objects', Canon.storyShape, 2, 6, 'what people whisper, true or not'],
		theme:		['text', 'the town\'s one theme (Axes.md, 16): a phrase, then a sentence ("the graveyard town"). Everything else about the town leans on it'],
		arc:		['text', 'the town\'s seed arc: its own story, a few sentences, tied to one of the world\'s arcs or conflicts where it can be, and to its residents. Play fleshes it out'],
		opening:	['objects', Canon.storyShape, 1, 1, 'the first thing that happens, as the player arrives: one happening, from the theme or the arc'],
		reaches:	['list', 'which of the world\'s arcs, conflicts and guilds reach this town, and how, a sentence each', 1, 4],
		ways:		['objects', Canon.wayShape, 0, 2, 'the town\'s own Ways, beyond its culture\'s: none, one or two, from its theme']
	},
	newcomers: {
		who:		['text', 'the newcomers living in town: how many, since when, why they came, where they live and what work they do'],
		standing:	['text', 'how the town treats them, what they owe, what they bring, what they may and may not do'],
		quarrels:	['list', 'where the two cultures\' ways rub: norms, faith, food, speech; each a quest waiting']
	}
};

// A culture's kit (Generation.md, "Towns from kits"): what every town of the culture shares, written once
// per culture by tools/kit.js into the world (Canon.World.kits), before any town of it is built. Its first
// pieces: names, and what the sim's jobs and kinds of place are called. Offices' rules, trouble templates
// and themes come later.
Canon.kitShape = {
	men:		['words', 80, 'eighty or more men\'s given names of the culture, one word each, each different'],
	women:		['words', 80, 'eighty or more women\'s given names of the culture, one word each, each different'],
	families:	['pairs', 60, 'sixty or more family names of the culture, each a pair: [the man\'s form, the woman\'s form], the same twice where it doesn\'t change'],
	trades:		['map', 'for each of the sim\'s jobs (the keys), what that work is among this culture, a few words: who does it and with what (a farmer works the fungus beds; a carpenter works stalk)'],
	places:		['map', 'for each of the sim\'s kinds of place (the keys), what it is among this culture, a few words (a farm is a fungus cavern; a lake is a cistern or a brine pool)']
};

// The fixed ages (Core Canon.md, The ages): every history entry names one.
Canon.ages = ['the Making', 'the Age of the Moon', 'the Moonfall', 'the Age of the Sun', 'the Spearing', 'the Going-Under'];

// The peoples a culture may belong to (Core Canon.md, Peoples: the bodies are fixed). No Ilargians: elves
// live only on the moon, and none are in the world's towns.
Canon.peoples = ['humans', 'dwarves', 'gnomes', 'goblins', 'kobolds', 'ogres', 'trolls'];

// The norms' dimensions (Flogue Cultures.md): each culture takes a stance on every one.
Canon.normDimensions = ['servitude', 'magic', 'same-gender love', 'marriage', 'outsiders and refugees', 'debt', 'the dead', 'salvage and ruins', 'the surface', 'light and fire', 'justice', 'gender and work', 'age', 'food', 'honor and face'];

// The standing topics a culture holds an opinion on (Flogue Cultures.md, Opinion sets); its people
// differ from it on a few each.
Canon.opinionTopics = ['the gods', 'the Spearing', 'the surface', 'refugees', 'machines and tools', 'magic', 'the old civilizations', 'strangers', 'the rich', 'work', 'drink', 'the deep powers'];

// One culture of the world, whole (tools/world.js writes each from the world's sketch of it).
Canon.cultureShape = {
	id:		['text', 'a short id, lower camelCase, as the world\'s sketch gave it'],
	name:		['text', 'the short name the others use, exactly as the world\'s sketch gave it ("the Ostrel")'],
	selfName:	['text', 'what they call themselves in their own tongue, and what others call them'],
	people:		['text', 'their people, one of: '+Canon.peoples.join(', ')+'. They keep that people\'s fixed body (Core Canon.md, Peoples)'],
	home:		['text', 'where they live now, among the world\'s places, and where their forebears came from'],
	gods:		['text', 'their faith: their people\'s Elder God first (Core Canon.md, The gods), how they bend the rest of the pantheon (one god, a few, or a tinted many), their priests and rites, what it asks'],
	spearing:	['text', 'what they believe about the Spearing of the Sun, true or not, and what they think should be done'],
	government:	['text', 'who rules and how, and how one comes to hold an office'],
	family:		['text', 'households, marriage, children, the old'],
	tech:		['text', 'their tools and works, under the world\'s ceiling: what powers them (muscle, oil, gas, vents, water, steam), what they make, what they refuse'],
	light:		['text', 'their light, on the world\'s ladder of light (Generation.md), and what light means to them'],
	food:		['text', 'what they eat and grow: fish first where there is water; fungus; the rare lit crops; what they keep (chickens, cave beasts); what is rare'],
	measure:	['pair', 'their measure of salt, singular and plural, e.g. ["grain", "grains"]. Salt is money (Core Canon.md); the sim counts whole measures'],
	money:		['text', 'how they trade: salt in their measure, their own coins if any (as the dwarves\' salt coins, the gnomes\' Winders), what a day\'s work, a meal, a bed fetch'],
	housing:	['text', 'how and where they build, with stalk, stone and what else'],
	clothing:	['text', 'what they wear, and what it says'],
	arts:		['text', 'their art, music and craft; what they hold beautiful'],
	norms:		['list', 'exactly one norm per dimension, in this order: '+Canon.normDimensions.join('; ')+'. Each: "dimension: the stance, in a few plain words"'],
	opinions:	['list', 'their opinion on each standing topic, in this order: '+Canon.opinionTopics.join('; ')+'. Each: "topic: the stance, a sentence"'],
	superstitions:	['list', 'two superstitions everyone of them knows, in plain words', 1, 3],
	customs:	['list', 'their customs at birth, coming of age, marriage, death, hospitality and the rest day, in plain words and mostly as any people\'s are; anything unusual enough that a stranger must learn it is one of their ways, not here'],
	holidays:	['list', 'one or two feast or fast days, each with a plain name ("the Dark Feast"), and what it marks', 1, 2],
	sayings:	['list', 'four to eight proverbs and sayings, in plain words', 4, 8],
	oaths:		['list', 'oaths and curses'],
	address:	['list', 'forms of address: to a stranger, an elder, an office-holder, a priest, kin, a child'],
	language:	['text', 'their tongue: the real language it takes as its model for sounds and names (as the Flogue Story\'s dwarves take Romanian), and how it sounds to others'],
	names:		['list', 'twelve or more personal names, men\'s and women\'s, and how family names work'],
	words:		['list', 'four to eight of their own words for familiar things, exact spellings: "word: the familiar thing it names" (their salt measure, a title, a food). A word is never also a new way of being: that is one of their ways, under a plain name', 4, 8],
	speech:		['text', 'how they speak the common tongue: rhythm, favored words, what marks one of them; for writing their lines'],
	heroes:		['list', 'two or three heroes they honor and outcasts they shun', 2, 3],
	mysteries:	['list', 'one or two mysteries the culture holds: a question a player could chase', 1, 2],
	ways:		['objects', Canon.wayShape, 2, 4, 'their Ways (Axes.md): what a stranger must learn to live among them. Humans: two or three, beyond the Ways every human culture shares (the world\'s humanWays). Other peoples: three or four'],
	regard:		['list', 'how they regard each of the world\'s other cultures, by name, a sentence each'],
	refs:		Canon.refsDoc
};

// The world's sketch of a culture: tools/world.js writes these first, then each culture whole.
Canon.cultureSketchShape = {
	id:		['text', 'a short id, lower camelCase'],
	name:		['text', 'what they call themselves'],
	people:		['text', 'their people, one of: '+Canon.peoples.join(', ')],
	home:		['text', 'where they live now, and where their forebears came from'],
	sketch:		['text', 'the culture in three or four sentences: its god, its belief about the Spearing, its ways, its tech and light, what sets it apart and against whom']
};

// One place of the world (Core Canon.md, Places: the layers).
Canon.placeShape = {
	id:		['id', 'a short id, lower camelCase, unique in the world'],
	name:		['text', 'its name'],
	layer:		['text', 'its layer: the frozen surface, the inhabited deep, the wild and abandoned deep, the far deep'],
	summary:	['text', 'what it is, a sentence or two'],
	yields:		['text', 'what it gives, and what it lacks'],
	who:		['text', 'who lives there or goes there, and why'],
	dangers:	['text', 'what threatens there'],
	refs:		Canon.refsDoc
};

// A civilization: a people's organized life, ranked by weight (Axes.md, 3; Ken, 11 Dec 2026). The dwarves are
// the major civilization of the deep, already there when the humans came; the humans are a disorganized refugee
// rabble; the elves are lost, but not quite, and their ancient works are found in the core of the Moon. Below
// those, monster civilizations, then lost ones. A few sentences each: play fleshes them out.
Canon.civilizationStates = ['living', 'half-lost', 'lost'];
Canon.civilizationShape = {
	id:		['id', 'a short id, lower camelCase, unique in the world'],
	name:		['text', 'its name'],
	people:		['text', 'whose it is: one of the peoples ('+Canon.peoples.join(', ')+'), the elves, or a lineage of creatures'],
	rank:		['number', 'its weight in this world: 1 for the one major civilization (the dwarves), larger for lesser ones', 1, 9],
	state:		['oneOf', 'living, half-lost (as the elves), or lost', Canon.civilizationStates],
	seed:		['text', 'a few creative sentences: who they are or were, what they want or wanted, what they leave in the world'],
	marks:		['text', 'how a place of theirs looks, and what a player finds there'],
	refs:		Canon.refsDoc
};
// A guild (Axes.md, 5): grown from a Legacy or a profession. No ladder: one becomes its head by doing
// something important enough (Ken, 11 Dec 2026). A player who takes up a Legacy is drawn into its guild.
Canon.guildShape = {
	id:		['id', 'a short id, lower camelCase, unique in the world'],
	from:		['text', 'the Legacy or profession it grew from, exactly as given'],
	name:		['text', 'its name'],
	seat:		['text', 'where its hall is: one of the world\'s places, or among a civilization'],
	seed:		['text', 'a few creative sentences: what it does, whom it serves, what it wants now, and the kind of deed that would make someone its head'],
	ways:		['objects', Canon.wayShape, 2, 3, 'its Ways: what a member must learn'],
	refs:		Canon.refsDoc
};

// The world of this game (canonWorld.js), generated inside Core Canon.md's bounds (Generation.md).
Canon.worldShape = {
	summary:	['text', 'Delkus in this game, a paragraph: what this game\'s world is like, now, in the Going-Under, and what makes it this game\'s'],
	ceiling:	['text', 'the tech ceiling of this game: the most any culture has reached (Generation.md), and who reached it'],
	history:	['list', 'eight to fourteen events, oldest first, each beginning with its age and a colon ("the Age of the Sun: ..."): the civilizations that rose and fell within the fixed ages, the Spearing as it struck here, the waves of refugees since'],
	arcs:	['objects', Canon.entryShape, 3, 5, 'three to five world arcs: stories the whole world can resolve, as an old enemy returning, or a war for who rules. Each text: what is happening, who drives it, what resolving it would change, in a few creative sentences. Seeds only: play fleshes them out'],
	conflicts:	['objects', Canon.entryShape, 2, 4, 'two to four political conflicts, between towns, cultures, civilizations or factions. Each text: who against whom, over what, and what it puts in the world (camps, checkpoints, refugees, blockades), a few sentences'],
	civilizations:	['objects', Canon.civilizationShape, 6, 12, 'the civilizations, living and lost, ranked: the dwarves 1, the elves half-lost, the humans a rabble, monster civilizations, and two or more lost ones known by their ruins'],
	guilds:		['objects', Canon.guildShape, 3, 3, 'three guilds, one grown from each Legacy or profession given'],
	gifts:	['objects', Canon.entryShape, 4, 6, 'four to six extraordinary powers a player can collect, each won where it resides and gathered one by one. Each text: where the power resides (a god, a civilization, a demon), what it does, how one wins it. Make them surprising'],
	relics:	['objects', Canon.entryShape, 2, 4, 'two to four great objects of the world\'s story, sought for ages. Each text: what it is, who made it, where it lies or who holds it'],
	transformations:	['objects', Canon.entryShape, 2, 4, 'two to four transformations (Axes.md, 10): unlockings a player can earn, each a door in the world\'s story: a playable people behind a gate, a Legacy or a profession, a god discovered. Each text: what it unlocks, how it is earned, what it costs'],
	humanWays:	['objects', Canon.wayShape, 2, 4, 'the Ways every human culture shares (Axes.md, 4): what a refugee of any surface homeland keeps, or what the deep forced on all of them'],
	powers:		['objects', Canon.entryShape, 4, 10, 'the deep powers that prey on the free: slavers, priesthoods, demon cults: who, where, what they take'],
	places:		['objects', Canon.placeShape, 8, 14],
	cultures:	['objects', Canon.cultureShape, 5, 8],
	kits:		['kits', 'each culture\'s kit (Canon.kitShape), by its id: written by tools/kit.js, a culture at a time, before a town of it is built']
};

// The keys a 'map' field must have: every job and every kind of place the sim can make (dataAspect.js),
// so that each has its name in the town.
Canon.mapKeys = {
	trades: () => Object.keys(JobTypeHash).filter( j => !['child','adventurer'].includes(j) ),
	places: () => Object.keys(VenueTypeHash).filter( v => !['family','around','adventureVenue'].includes(v) )
};

// No town is larger than this (Ken, 5 Dec 2026; Generation.md, rule 11): every resident is a person
// the sim runs and the player may meet, and a player can't keep more in mind (Skyrim's largest city
// has about 90 named people). The sim checks its own count against it (world.js).
Canon.maxResidents = 99;

// How many live in a town, drawn on a bell leaning small (Ken, 5 Dec 2026): most towns about 20, a few
// near 99, some a single house. A log-normal around 20: half the towns 13 to 31, one in forty above 65.
// rand() gives 0 to 1. Abandoned sites (a cave, a gone culture's buildings) are places, not towns:
// nobody lives there, or one hermit.
Canon.residentsCentre = 20;

// A town's fortune (Ken, 5 Dec 2026; Generation.md, rule 15): wider than Skyrim's towns, which were all
// fairly prosperous. Drawn by weight; the writer builds the town to it.
// In the sim (cBuilder.createDerelicts): derelict, buildings no one lives in, as a share of the lived-in
// homes; makeshift, the share of homes that are shelters of stalk and hide, the poorest first; mix, how
// the empty ones fell (empty, burned, ruined), by weight. In its people (cBuilder, generate.js): beggars
// and children, how many against a steady town (the indigent and family aspects' shares); orphans, the
// chance a child's mother is dead though a living woman could have been; leaving, the chance a grown-up
// means to leave (a goal). A dying town's few are its stubborn, so fewer mean to leave than in a failing one.
Canon.fortunes = [
	{ id: 'thriving',   w: 1,   derelict: 0,    makeshift: 0.05, mix: { empty: 1 },                       beggars: 0.3, children: 1.2, orphans: 0.03, leaving: 0.02, trouble: 0.6, text: 'thriving: more come than it can take; few beggars, no empty houses, it turns people away' },
	{ id: 'steady',     w: 3,   derelict: 0.08, makeshift: 0.1,  mix: { empty: 3, ruined: 1 },            beggars: 1,   children: 1,   orphans: 0.1,  leaving: 0.05, trouble: 1, text: 'steady: it gets by; a few beggars, an orphan or two, a house or two empty' },
	{ id: 'struggling', w: 3,   derelict: 0.25, makeshift: 0.2,  mix: { empty: 3, burned: 1, ruined: 1 }, beggars: 2,   children: 0.9, orphans: 0.2,  leaving: 0.15, trouble: 1.4, text: 'struggling: something it lives by is failing; more beggars, orphans, houses left empty, quarrels over what is left' },
	{ id: 'failing',    w: 1.5, derelict: 0.6,  makeshift: 0.25, mix: { empty: 2, burned: 1, ruined: 2 }, beggars: 3,   children: 0.6, orphans: 0.3,  leaving: 0.4,  trouble: 1.8, text: 'failing: people are leaving; many houses empty or fallen in, the poor many and the rich few' },
	{ id: 'dying',      w: 0.5, derelict: 1.4,  makeshift: 0.15, mix: { empty: 1, burned: 1, ruined: 3 }, beggars: 2,   children: 0.25, orphans: 0.4, leaving: 0.2,  trouble: 2.2, text: 'dying: a handful hold on among ruins; more empty houses than lived in, and few children' }
];
// trouble: how often hard things happen to the town and its people (happenings.js), against good ones.
// The town's fortune, from the canon.
Canon.fortune = function() {
	let id = Canon.Data.settlement.fortune;
	let f = Canon.fortunes.find( f => f.id === id );
	if( !f ) throw new Error( 'Canon.fortune: the town\'s fortune is "'+id+'", not one of Canon.fortunes (canonData.js, settlement.fortune)' );
	return f;
};
Canon.rollFortune = function(rand) {
	let total = Canon.fortunes.reduce( (n,f) => n+f.w, 0 ), r = rand()*total;
	return Canon.fortunes.find( f => (r -= f.w) < 0 ) || Canon.fortunes[Canon.fortunes.length-1];	// the last when r lands on the total exactly
};
Canon.rollResidents = function(rand) {
	let u = Math.max( rand(), 1e-9 ), v = rand();	// Box-Muller; u kept off 0, where the log is infinite
	let normal = Math.sqrt( -2*Math.log(u) ) * Math.cos( 2*Math.PI*v );
	let n = Math.round( Canon.residentsCentre * Math.exp( 0.6*normal ) );
	return Math.min( Canon.maxResidents, Math.max( 1, n ) );
};

// Checks data against a shape; returns the errors, each naming where.
Canon.check = function(data,shape,where) {
	let errors = [];
	if( !data || typeof data !== 'object' || Array.isArray(data) ) return [where+': an object'];
	Object.entries(shape).forEach( ([key,[type,...rest]]) => {
		let v = data[key];
		let at = where+'.'+key;
		if( type === 'text' && (typeof v !== 'string' || !v.trim()) ) errors.push(at+': a text');
		if( type === 'id' && (typeof v !== 'string' || !/^[a-z][a-zA-Z0-9]*$/.test(v)) ) errors.push(at+': an id, lower camelCase');
		if( type === 'refs' && (!Array.isArray(v) || !v.every( x => typeof x === 'string' && /^[a-z][a-zA-Z0-9]*$/.test(x) )) ) errors.push(at+': a list of ids, lower camelCase (empty if it touches nothing); which exist is checked by Canon.checkRefs');
		if( type === 'resident' && (typeof v !== 'string' || !v.trim()) ) errors.push(at+': a resident\'s id');
		if( type === 'sims' && (!Array.isArray(v) || !v.every( x => typeof x === 'string' && x.trim() )) ) errors.push(at+': a list of the sim\'s workplace or home ids (empty if none)');
		if( type === 'residents' && (!Array.isArray(v) || !v.every( x => typeof x === 'string' && x.trim() )) ) errors.push(at+': a list of residents\' ids (empty if none)');
		if( type === 'kits' ) {
			// Only the cultures that have had a town need one, so a culture without a kit is no error here; Canon.kit asks for it.
			if( !v || typeof v !== 'object' || Array.isArray(v) ) { errors.push(at+': an object of kits, by culture id'); return; }
			Object.entries(v).forEach( ([id,kit]) => {
				if( !(data.cultures || []).some( c => c.id === id ) ) errors.push(at+'.'+id+': no such culture');
				errors.push( ...Canon.check(kit,Canon.kitShape,at+'.'+id) );
			});
		}
		if( type === 'oneOf' && !rest[1].includes(v) ) errors.push(at+': one of '+rest[1].join(', ')+', not "'+v+'"');
		if( type === 'fortune' && !Canon.fortunes.some( f => f.id === v ) ) errors.push(at+': one of '+Canon.fortunes.map( f => f.id ).join(', '));
		if( type === 'number' && (!Number.isInteger(v) || v < rest[1] || v > rest[2]) ) errors.push(at+': a whole number from '+rest[1]+' to '+rest[2]);
		if( type === 'pair' && (!Array.isArray(v) || v.length !== 2 || !v.every( x => typeof x === 'string' && /^[\p{L}'-]+$/u.test(x) )) ) errors.push(at+': two words, singular and plural');	// any letters: a tongue may have ö or ą
		if( type === 'list' ) {
			let [,min,max] = rest;	// optional bounds; without them, one or more
			if( !Array.isArray(v) || !v.length || !v.every( x => typeof x === 'string' && x.trim() ) ) errors.push(at+': a list of texts');
			else if( min !== undefined && (v.length < min || v.length > max) ) errors.push(at+': '+min+' to '+max+' texts, not '+v.length);
		}
		if( type === 'map' ) {
			if( !v || typeof v !== 'object' || Array.isArray(v) ) { errors.push(at+': an object of texts'); return; }
			let want = Canon.mapKeys[key]();
			want.forEach( k => { if( typeof v[k] !== 'string' || !v[k].trim() ) errors.push(at+'.'+k+': missing (the sim has it)'); } );
			Object.keys(v).forEach( k => { if( !want.includes(k) ) errors.push(at+'.'+k+': the sim has no such key'); } );
		}
		if( type === 'words' ) {
			let [min] = rest;
			if( !Array.isArray(v) || v.length < min || !v.every( x => typeof x === 'string' && /^[^\s,;()]+$/.test(x) ) ) errors.push(at+': '+min+' or more single words');
			else if( new Set(v).size !== v.length ) errors.push(at+': a word given twice ('+v.filter( (x,i) => v.indexOf(x) !== i ).join(', ')+')');
		}
		if( type === 'pairs' ) {
			let [min] = rest;
			if( !Array.isArray(v) || v.length < min || !v.every( x => Array.isArray(x) && x.length === 2 && x.every( w => typeof w === 'string' && /^[^\s,;()]+$/.test(w) ) ) ) errors.push(at+': '+min+' or more pairs of single words');
			else if( new Set(v.map( x => x[0] )).size !== v.length ) errors.push(at+': a name given twice');
		}
		if( type === 'ref' ) {
			let [kind] = rest;
			if( !Canon.World ) { errors.push(at+': names a '+kind+' of the world, and no world is loaded (canonWorld.js)'); return; }
			let ok = kind === 'culture' ? Canon.World.cultures.some( c => c.id === v ) : Canon.World.places.some( p => p.name === v );
			if( !ok ) errors.push(at+': no '+kind+' "'+v+'" in the world (canonWorld.js)');
		}
		if( type === 'objects' ) {
			let [sub,min,max] = rest;
			if( !Array.isArray(v) || v.length < min || v.length > max ) { errors.push(at+': a list of '+min+' to '+max); return; }
			v.forEach( (x,i) => errors.push( ...Canon.check(x,sub,at+'['+i+']') ) );
		}
	});
	Object.keys(data).forEach( key => { if( !shape[key] ) errors.push(where+'.'+key+': not a field'); } );
	return errors;
};

// A shape as the writer reads it: each field, its kind and what it is, objects' fields indented under them.
Canon.describe = function(shape,indent = '') {
	let kind = ([type,a,b,c]) =>
		type === 'list' ? (b === undefined ? 'a list of strings' : 'a list of '+b+' to '+c+' strings') :
		type === 'pair' ? 'a list of two words' :
		type === 'number' ? 'a whole number from '+b+' to '+c :
		type === 'oneOf' ? 'one of: '+b.join(', ') :
		type === 'fortune' ? 'one of: '+Canon.fortunes.map( f => f.id ).join(', ') :
		type === 'id' ? 'a string: an id, lower camelCase' :
		type === 'refs' ? 'a list of ids, each one that exists: the world\'s own, or those listed as fixed' :
		type === 'resident' ? 'a string: a resident\'s id, as listed' :
		type === 'residents' ? 'a list of residents\' ids, as listed (empty if none)' :
		type === 'sims' ? 'a list of the sim\'s workplace or home ids, as listed (empty if none)' :
		type === 'map' ? 'an object whose keys are exactly the sim\'s ids listed below, each a string' :
		type === 'words' ? 'a list of '+a+' or more strings' :
		type === 'pairs' ? 'a list of '+a+' or more two-string lists' : 'a string';
	let doc = f => f[0] === 'words' || f[0] === 'pairs' ? f[2] : f[1];
	return Object.entries(shape).map( ([k,f]) =>
		!Array.isArray(f) ? indent+k+':\n'+Canon.describe(f,indent+'  ') :
		f[0] === 'objects' ? indent+k+' (a list of '+f[2]+' to '+f[3]+' objects'+(f[4] ? ': '+f[4] : '')+'; each with these fields):\n'+Canon.describe(f[1],indent+'    ') :
		indent+k+' ('+kind(f)+'): '+doc(f) ).join('\n');
};

// The town's canon: every part present and of its shape. Returns the errors.
Canon.validate = function(data) {
	if( !data || typeof data !== 'object' ) return ['the canon is an object'];
	let errors = Canon.check(data,Object.fromEntries( Object.entries(Canon.shape).filter( ([,v]) => Array.isArray(v) ) ),'town')
		.filter( e => !/: not a field$/.test(e) );
	Object.entries(Canon.shape).filter( ([,v]) => !Array.isArray(v) ).forEach( ([part,fields]) => errors.push( ...(data[part] ? Canon.check(data[part],fields,part) : [part+': missing']) ) );
	Object.keys(data).forEach( part => { if( !Canon.shape[part] ) errors.push(part+': not a part of the canon'); } );
	if( !errors.length && data.town.culture === data.town.newcomers ) errors.push('town.newcomers: a culture other than the town\'s own');
	if( !errors.length && Canon.World ) errors.push( ...Canon.checkRefs(Canon.World,data).filter( e => e.startsWith('settlement.') || e.startsWith('Canon.refIndex') ) );
	return errors;
};

// The residents the town's story names, against the town as built (ids: the sim's residents' ids).
// Returns the errors. The writer checks with it, and the sim when it builds the town with its story.
// simIds: the ids of the sim's workplaces and homes, and which of them are workplaces with someone working
// there, each of which some place must be.
Canon.checkResidents = function(data,ids,sims) {
	let errors = [], s = data.settlement, known = new Set(ids);
	let need = (id,at) => { if( !known.has(id) ) errors.push(at+': "'+id+'" is no resident of the town as built (seed '+data.town.seed+')'); };
	s.offices.forEach( (o,i) => need( o.holder, 'settlement.offices['+i+'].holder' ) );
	['troubles','rumors','opening','places'].forEach( k => s[k].forEach( (x,i) => x.about.forEach( id => need( id, 'settlement.'+k+'['+i+'].about' ) ) ) );
	if( !sims || !Array.isArray(sims.all) || !Array.isArray(sims.worked) ) throw new Error( 'Canon.checkResidents: sims is { all, worked }, the sim\'s workplace and home ids' );
	let all = new Set(sims.all);
	s.places.forEach( (p,i) => {
		let at = 'settlement.places['+i+']';
		[...p.is,...p.by].forEach( id => { if( !all.has(id) ) errors.push(at+': "'+id+'" is no workplace or home of the town as built'); } );
		if( (p.is.length > 0) === (p.by.length > 0) ) errors.push(at+': either is (the sim\'s places it is) or by (the one it lies beside), not both or neither');
		if( p.by.length > 1 ) errors.push(at+'.by: one place, not '+p.by.length);
	});
	sims.worked.filter( id => !s.places.some( p => p.is.includes(id) ) ).forEach( id => errors.push('settlement.places: no place is the workplace "'+id+'"') );
	return errors;
};
// An office as words: its name, what it does, who holds it and how one comes to (name: the holder's name).
Canon.officeText = (o,name) => o.office+': '+o.what+'. '+name+' holds it; '+o.how;

// Every id the canon has, and what each is: { id: { list, entry } }. list names where it lives (gods, places,
// arcs...). The fixed ones: Canon.Core's lists, the Legacies and the professions; the world's own: its
// cultures, places, civilizations, guilds, arcs, conflicts, powers, gifts, relics, transformations and Ways,
// and the town's Ways (town: Canon.Data, optional: the world is checked before any town exists).
// partial: the world is still being written in layers (tools/world.js), so lists not written yet are
// left out; otherwise every list must be there. Throws on an id given twice, since then a ref couldn't say which it meant.
Canon.refIndex = function(world,town = null,partial = false) {
	console.assert( Canon.Core, 'Canon.refIndex: Canon.Core isn\'t loaded (canonCore.js, before canonWorld.js)' );
	let index = {};
	let put = (list,entry) => {
		if( index[entry.id] ) throw new Error( 'Canon.refIndex: the id "'+entry.id+'" is given twice, in '+index[entry.id].list+' and in '+list );
		index[entry.id] = { list, entry };
	};
	Object.entries(Canon.Core).forEach( ([list,entries]) => entries.forEach( x => put(list,x) ) );
	Object.entries(Canon.legacies).forEach( ([id,gist]) => put( 'legacies', { id, name: id, text: gist, refs: [] } ) );
	Canon.professions.forEach( id => put( 'professions', { id, name: id, text: 'a trade', refs: [] } ) );
	let lists = ['cultures','places','civilizations','guilds','arcs','conflicts','powers','gifts','relics','transformations','humanWays'];
	lists.forEach( list => { if( !world[list] && !partial ) throw new Error( 'Canon.refIndex: the world has no '+list ); } );
	lists.filter( list => list !== 'humanWays' && world[list] ).forEach( list => world[list].forEach( x => put(list,x) ) );
	let ways = (world.humanWays || []).concat( ...(world.cultures || []).map( c => c.ways || [] ), ...(world.guilds || []).map( g => g.ways ), town ? town.settlement.ways : [] );
	ways.forEach( w => put( 'ways', w ) );
	if( town ) town.settlement.places.forEach( p => put( 'townPlaces', p ) );
	return index;
};
// The ids every game has, for a writer to name in refs: { list: [ids] }.
Canon.fixedIds = function() {
	console.assert( Canon.Core, 'Canon.fixedIds: Canon.Core isn\'t loaded (canonCore.js)' );
	let out = {};
	Object.entries(Canon.Core).forEach( ([list,entries]) => out[list] = entries.map( x => x.id ) );
	out.legacies = Object.keys(Canon.legacies);
	out.professions = Canon.professions.slice();
	return out;
};
Canon.fixedIdsText = () => Object.entries(Canon.fixedIds()).map( ([list,ids]) => list+': '+ids.join(', ') ).join('\n');
// The refs anywhere in the world (and the town, optional) that name no id, or the entry itself. Returns the errors.
// partial: as for Canon.refIndex.
Canon.checkRefs = function(world,town = null,partial = false) {
	let index, errors = [];
	try { index = Canon.refIndex(world,town,partial); } catch( e ) { return [e.message]; }
	let walk = (x,at) => {
		if( Array.isArray(x) ) return x.forEach( (y,i) => walk(y,at+'['+i+']') );
		if( !x || typeof x !== 'object' ) return;
		if( Array.isArray(x.refs) ) x.refs.forEach( r => {
			if( !index[r] ) errors.push(at+'.refs: "'+r+'" is no id the canon has');
			if( r === x.id ) errors.push(at+'.refs: "'+r+'" is the entry itself');
		});
		Object.entries(x).forEach( ([k,y]) => { if( k !== 'refs' && typeof y === 'object' ) walk(y,at+'.'+k); } );
	};
	walk(world,'world');
	if( town ) { walk(town.settlement.ways,'settlement.ways'); walk(town.settlement.places,'settlement.places'); }
	return errors;
};

// The world's canon: its shape, and Core Canon.md's bounds that a machine can check.
Canon.validateWorld = function(data) {
	let errors = Canon.check(data,Canon.worldShape,'world');
	if( errors.length ) return errors;
	data.history.forEach( (h,i) => { if( !Canon.ages.some( a => h.toLowerCase().startsWith(a.toLowerCase()+':') ) ) errors.push('world.history['+i+']: begins with one of the fixed ages and a colon ('+Canon.ages.join(', ')+'), not "'+h.slice(0,40)+'"'); } );
	errors.push( ...Canon.checkCivilizations(data.civilizations) );
	let wayIds = Canon.ways(data).map( w => w.id );
	wayIds.forEach( (id,i) => { if( wayIds.indexOf(id) !== i ) errors.push('world: the Way id "'+id+'" is used twice'); } );
	data.guilds.forEach( (g,i) => { if( !Canon.legacies[g.from] && !Canon.professions.includes(g.from) ) errors.push('world.guilds['+i+'].from: a Legacy or profession (canon.js), not "'+g.from+'"'); } );
	let ids = data.cultures.map( c => c.id );
	data.cultures.forEach( (c,i) => {
		if( ids.indexOf(c.id) !== i ) errors.push('world.cultures['+i+'].id: "'+c.id+'" used twice');
		errors.push( ...Canon.checkCulture( c, data.cultures.filter( o => o !== c ).map( o => o.name ), 'world.cultures['+i+'] ('+c.id+')' ) );
	});
	errors.push( ...Canon.checkRefs(data) );
	return errors;
};

// The civilizations' axioms (Ken, 11 Dec 2026): the dwarves alone are rank 1, and living; the elves are
// half-lost; the humans rank below the dwarves; two or more are lost.
Canon.checkCivilizations = function(list) {
	let errors = [], of = word => list.filter( c => new RegExp('\\b'+word,'i').test(c.people) );
	let first = list.filter( c => c.rank === 1 );
	if( first.length !== 1 || !/dwar/i.test(first[0].people) || first[0].state !== 'living' ) errors.push('world.civilizations: exactly one of rank 1, the dwarves\' and living (the major civilization of the deep)');
	if( !of('elf').concat( of('elves') ).some( c => c.state === 'half-lost' ) ) errors.push('world.civilizations: the elves\', half-lost (lost, but not quite; their works are in the Moon\'s core)');
	if( !of('human').length || of('human').some( c => c.rank <= 1 ) ) errors.push('world.civilizations: the humans\', ranked below the dwarves (a refugee rabble)');
	if( list.filter( c => c.state === 'lost' ).length < 2 ) errors.push('world.civilizations: two or more lost ones');
	return errors;
};

// One culture's bounds that a machine can check, past its shape: its people, a norm per dimension and
// an opinion per topic in order, a regard for each other culture (others: their names), no elves.
Canon.checkCulture = function(c,others,at) {
	let errors = [];
	if( !Canon.peoples.includes(c.people) ) errors.push(at+'.people: one of '+Canon.peoples.join(', ')+', not "'+c.people+'"');
	let inOrder = (list,keys,field,what) => {
		if( list.length !== keys.length ) errors.push(at+'.'+field+': one per '+what+', '+keys.length+', not '+list.length);
		list.forEach( (n,j) => { if( keys[j] && !n.toLowerCase().startsWith(keys[j].toLowerCase()+':') ) errors.push(at+'.'+field+'['+j+']: begins "'+keys[j]+':"'); } );
	};
	inOrder(c.norms,Canon.normDimensions,'norms','dimension');
	inOrder(c.opinions,Canon.opinionTopics,'opinions','topic');
	others.forEach( name => { let bare = name.replace( /^the /i, '' ).toLowerCase(); if( !c.regard.some( r => r.toLowerCase().includes(bare) ) ) errors.push(at+'.regard: says nothing of '+name); } );
	// Elves live only on the moon (Core Canon.md): no culture of the world is theirs, and none lives among them.
	if( /\belf\b/i.test(c.people) ) errors.push(at+'.people: no elves in the world\'s towns (Core Canon.md)');
	if( c.people === 'humans' && c.ways.length > 3 ) errors.push(at+'.ways: two or three for a human culture, beyond the shared human Ways (Axes.md, 4), not '+c.ways.length);
	return errors;
};

// One part as text, for a prompt (c3 world and region, c4 culture, c5 settlement).
Canon.text = function(part) {
	console.assert( Canon.Data, 'Canon: no canon loaded (canonData.js; node tools/canon.js writes it)' );
	let d = Canon.Data[part];
	console.assert( d, 'Canon: no part "'+part+'"' );
	return Canon.asText(d);
};
Canon.asText = function(d,indent = '') {
	return Object.entries(d).map( ([key,v]) => indent+key+': '+(
		Array.isArray(v) && v.length && typeof v[0] === 'object' ? '\n'+v.map( x => Canon.asText(x,indent+'  ') ).join('\n'+indent+'  ---\n') :
		Array.isArray(v) ? '\n'+v.map( x => indent+'- '+x ).join('\n') :
		v && typeof v === 'object' ? '\n'+Object.entries(v).map( ([k,x]) => indent+'- '+k+': '+x ).join('\n') : v) ).join('\n');
};

// Every Way of the world, and of the town if one is given, each with its owner ("humans", a culture's
// id, a guild's name, "town"): what a player may learn (Axes.md, Ways).
Canon.ways = function(world,town) {
	let own = (list,owner) => list.map( w => Object.assign( { owner }, w ) );
	return own( world.humanWays, 'humans' )
		.concat( ...world.cultures.filter( c => c.ways ).map( c => own( c.ways, c.id ) ) )	// the sketch's cultures have none yet
		.concat( ...world.guilds.map( g => own( g.ways, g.name ) ) )
		.concat( town ? own( town.settlement.ways, 'town' ) : [] );
};

// A culture of the world, by id.
Canon.culture = function(id) {
	console.assert( Canon.World, 'Canon.culture: no world loaded (canonWorld.js; node tools/world.js writes it)' );
	let c = Canon.World.cultures.find( c => c.id === id );
	console.assert( c, 'Canon.culture: the world has no culture "'+id+'" (it has '+Canon.World.cultures.map( c => c.id ).join(', ')+')' );
	return c;
};

// The town's culture, and the newcomers', from the world (canonWorld.js).
Canon.townCulture = () => Canon.culture( Canon.Data.town.culture );
Canon.newcomerCulture = () => Canon.culture( Canon.Data.town.newcomers );

// An amount of salt in the town's measure: "1 brzana", "10 brzany". Salt is money (Core Canon.md); the
// sim counts whole measures (verbs: salt, pay, measure).
Canon.salt = function(n) {
	console.assert( Canon.Data, 'Canon.salt: no town loaded (canonData.js)' );
	console.assert( Number.isInteger(n), 'Canon.salt: a whole number of measures, not '+n );
	let [one,many] = Canon.townCulture().measure;
	return n+' '+(n === 1 ? one : many);
};

// A culture's kit (Canon.kitShape), by its id: loud when it hasn't been written.
Canon.kit = function(cultureId) {
	console.assert( Canon.World, 'Canon.kit: no world loaded (canonWorld.js)' );
	let k = Canon.World.kits[cultureId];
	if( !k ) throw new Error( 'Canon.kit: the culture "'+cultureId+'" has no kit yet: node tools/kit.js '+cultureId+' writes it (canonWorld.js, kits)' );
	return k;
};
Canon.townKit = () => Canon.kit( Canon.Data.town.culture );

// What a job and a kind of place are in this town, from its culture's kit (the sim keeps its own ids; models are given these).
Canon.trade = function(jobId) {
	let t = Canon.townKit().trades[jobId];
	console.assert( t, 'Canon.trade: the town\'s culture has no trade for the job "'+jobId+'" (canonWorld.js, its kit)' );
	return t;
};
Canon.place = function(venueTypeId) {
	let t = Canon.townKit().places[venueTypeId];
	console.assert( t, 'Canon.place: the town\'s culture has no place for "'+venueTypeId+'" (canonWorld.js, its kit)' );
	return t;
};

Canon.Data = null;	// canonData.js sets it: the town
Canon.World = null;	// canonWorld.js sets it: the world of this game

return {
	Canon: Canon
}

});
