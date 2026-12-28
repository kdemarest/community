Module.add('canon',function() {

// The canon (Plan.md, phase 6; the c-list's c3 world, c4 culture, c5 settlement): what every mind
// shares, written once by the author model and checked here when it loads. It has two layers:
//
// - The world of this game (Canon.World, canonWorld.js, written by node tools/world.js; Generation.md):
//   Delkus as this game has it, generated inside vox's fixed bedrock (/sdcard/dev/vox/guidance/Core Canon.md:
//   the Spearing of the Sun, the gods, the ages, the lineages, mana, the winds, the scarcities). Its
//   cultures, its history within the fixed ages, its lost civilizations, its places.
// - The town (Canon.Data, canonData.js, written by node tools/canon.js): one town, its largo, its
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
		seed:		['number', 'the seed the sim builds this town from: its people, homes and minds, which the story is written over', 1, 2147483647],
		newcomerShare:	['number', 'of every hundred the sim builds, how many are newcomers, of the newcomers\' culture (code rolls it from the town culture\'s Mix: Canon.rollShare); 0 for a town built before Mixes (16 Dec 2026), whose story was written over people all of its own culture', 0, 50]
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
	// The town's quests (Quests.md, "Cards before people"): the cards code drew and cast onto the town as built
	// (cards.js), and the story the writer wrote over each, in the cards' order.
	quests: {
		cards:		['cards', 'the cards, as cards.js drew and cast them (Cards.check checks them against the town as built)'],
		stories:	['objects', null, 1, 12, 'each card\'s story, in the cards\' order (Canon.questStoryShape)']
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
// The hostile peoples (Core Canon.md: Balgur's demons, Ilargia's lunars): never a culture of the world's towns, but minded,
// in factions of their own (Canon.factionShape; Ken, 21 Dec 2026, hp4: "that rule doesn't seem right to me").
Canon.hostilePeoples = ['demons', 'lunars'];

// The norms' dimensions (Flogue Cultures.md): each culture takes a stance on every one.
Canon.normDimensions = ['servitude', 'magic', 'same-gender love', 'marriage', 'outsiders and refugees', 'debt', 'the dead', 'salvage and ruins', 'the surface', 'light and fire', 'justice', 'gender and work', 'age', 'food', 'honor and face'];

// The standing topics a culture holds an opinion on (Flogue Cultures.md, Opinion sets); its people
// differ from it on a few each.
Canon.opinionTopics = ['the gods', 'the Spearing', 'the surface', 'refugees', 'machines and tools', 'magic', 'the old civilizations', 'strangers', 'the rich', 'work', 'drink', 'the deep powers'];

// Kept to a dull roar (Ken, 16 Dec 2026: "otherwise it gets dense and we become an anthropologist more than a
// game player"): prose fields are 'prose', at most Canon.proseMax characters, written to Generation.md's rules for
// prose (a plain fact, one crack, what a player sees); the lists are short, and each keeps only what sets them apart.
Canon.proseMax = 400;

// Whom one addresses: a culture gives its own word for two of these, the two where it is most its own; to the rest
// it says what anyone would ("mother", "sir", "friend"), so the player has only two to learn (Ken, 16 Dec 2026).
Canon.addressees = ['a stranger', 'a child', 'a mother', 'a father', 'an uncle or aunt', 'an elder', 'a ruler', 'a guard', 'a priest', 'a healer', 'a friend', 'a spouse', 'a trader'];

// What a culture thinks of the cultures its regard doesn't name: nothing settled (Ken, 16 Dec 2026: regard is kept to
// the two or three it feels most strongly about).
Canon.regardOfOthers = 'no settled view: each one is judged as they come';

// One culture of the world, whole (tools/world.js writes each from the world's sketch of it).
Canon.cultureShape = {
	id:		['text', 'a short id, lower camelCase, as the world\'s sketch gave it'],
	name:		['text', 'the short name the others use, exactly as the world\'s sketch gave it ("the Ostrel")'],
	selfName:	['prose', 'what they call themselves in their own tongue, and what others call them'],
	people:		['text', 'their people, one of: '+Canon.peoples.join(', ')+'. They keep that people\'s fixed body (Core Canon.md, Peoples)'],
	home:		['prose', 'where they live now, among the world\'s places, and where their forebears came from'],
	gods:		['prose', 'their faith: their people\'s Elder God first (Core Canon.md, The gods), how they bend the rest of the pantheon (one god, a few, or a tinted many), and what it asks'],
	spearing:	['prose', 'what they believe about the Spearing of the Sun, true or not, and what they think should be done'],
	government:	['prose', 'who rules, and how one comes to hold an office'],
	family:		['prose', 'households, marriage, children, the old'],
	tech:		['prose', 'their tools and works, under the world\'s ceiling: what powers them (muscle, oil, gas, vents, water, steam), what they make, what they refuse'],
	light:		['prose', 'their light, on the world\'s ladder of light (Generation.md), and what light means to them'],
	food:		['prose', 'what they eat and grow: fish first where there is water; fungus; the rare lit crops; what they keep (chickens, cave beasts); what is rare'],
	measure:	['pair', 'their measure of salt, singular and plural, e.g. ["grain", "grains"]. Salt is money (Core Canon.md); the sim counts whole measures'],
	money:		['prose', 'how they trade: salt in their measure, their own coins if any (as the dwarves\' salt coins, the gnomes\' Winders), what a day\'s work, a meal, a bed fetch'],
	housing:	['prose', 'how and where they build, with stalk, stone and what else'],
	clothing:	['prose', 'what they wear, and what it says'],
	arts:		['prose', 'their art, music and craft; what they hold beautiful'],
	norms:		['list', 'at most five norms, only where they stand apart from the world\'s other peoples; each on one of these dimensions, none twice: '+Canon.normDimensions.join('; ')+'. Each: "dimension: the stance, in a few plain words"', 1, 5],
	opinions:	['list', 'at most five opinions the whole culture shares (a person may differ), each on one of these standing topics, none twice: '+Canon.opinionTopics.join('; ')+'. Each: "topic: the stance, a sentence"', 1, 5],
	superstitions:	['list', 'one superstition everyone of them knows, in plain words, that matters in play: a player sees it, it ties into one of the world\'s arcs, or it changes how a town behaves in a way anyone would notice', 1, 1],
	customs:	['list', 'three customs, the ones a visitor would notice, from birth, coming of age, marriage, death, hospitality and the rest day, in plain words and mostly as any people\'s are; anything unusual enough that a stranger must learn it is one of their ways, not here', 3, 3],
	holidays:	['list', 'one feast or fast day, with a plain name ("the Dark Feast"), and what it marks', 1, 1],
	sayings:	['list', 'three proverbs or sayings, in plain words', 3, 3],
	oaths:		['list', 'one oath or curse, the one most often heard', 1, 1],
	address:	['list', 'their own word for two of these, the two where they are most their own: '+Canon.addressees.join(', ')+'. Each: "<one of those>: the word, and how it is used"; to the others they say what anyone would', 2, 2],
	language:	['prose', 'their tongue: the real language it takes as its model for sounds and names (as the Flogue Story\'s dwarves take Romanian), and how it sounds to others'],
	names:		['prose', 'how their names work: given names and family names, with an example or two'],
	words:		['list', 'three or four of their own words for familiar things, exact spellings: "word: the familiar thing it names" (their salt measure, a title, a food). A word is never also a new way of being: that is one of their ways, under a plain name', 3, 4],
	speech:		['prose', 'how they speak the common tongue: rhythm, favored words, what marks one of them; for writing their lines'],
	heroes:		['list', 'two or three heroes they honor and outcasts they shun', 2, 3],
	mysteries:	['list', 'one or two mysteries the culture holds: a question a player could chase', 1, 2],
	ways:		['objects', Canon.wayShape, 2, 3, 'their Ways (Axes.md): what a stranger must learn to live among them, two or three (a human culture\'s beyond the Ways every human culture shares, the world\'s humanWays)'],
	regard:		['list', 'how they regard the two or three other cultures of the world they feel most strongly about, each by name, a sentence each; of the rest they hold '+Canon.regardOfOthers, 2, 3],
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

// Factions (Generation.md, "Factions and their traces"; Ken, 21 Dec 2026): the peoples with no culture in the world's
// towns, the hostile peoples always and any of the peoples the world gives no culture, each in one to three factions,
// sketched with the world so its places, arcs and relics can grow around them. Each has a secret, and traces: things
// in the world that come from it, whose face anyone sees and whose truth stays on the faction's page until a quest
// reveals it (Ken: "some kind of insinuation of future cultures into map generation"). Its culture is written whole
// only when first needed (tools/faction.js needFaction), and keeps its sketch and its traces.
Canon.traceShape = {
	id:		['id', 'a short id, lower camelCase, unique in the world'],
	name:		['text', 'what people call it, a few words ("the round stones")'],
	seen:		['text', 'what anyone who comes on it sees, finds or hears of it, and what is said of it, a sentence or two, with no hint of the truth: this is all the world knows'],
	truth:		['text', 'what it really is, and how it ties to the faction, a few sentences: kept from the world until a quest reveals it'],
	refs:		['refs', 'the ids of the places, cultures, civilizations, powers, relics or other entries it is found at or tied to (Canon.refIndex lists every id)']
};
Canon.factionSketchShape = {
	id:		['id', 'a short id, lower camelCase, unique in the world'],
	name:		['text', 'its short name, as the others would say it ("the Lantern House")'],
	people:		['text', 'its people: one of '+Canon.hostilePeoples.join(', ')+', or one of the peoples that has no culture in the world'],
	known:		['text', 'what the free know of it, a sentence or two; or "nothing", for a faction no one knows exists'],
	secret:		['text', 'the truth the world does not know: what it really wants, what it did, what it is doing now behind the scenes, a few sentences'],
	places:		['refs', 'the ids of the world\'s places where it holds or lives'],
	regard:		['list', 'how it regards the one to three other factions or cultures it feels most strongly about, each by name, a sentence each: rivals within its own people, enemies, prey, those it uses', 1, 3],
	traces:		['objects', Canon.traceShape, 2, 4, 'two to four traces: things in the world that come from it, seeded long before a player meets it (an artifact found here and there, a shrine, a grave, agents disguised among a people, an event of the history it caused, a custom or a fear whose root no one remembers, a mystery\'s first clues). At least one in a place of the inhabited deep, where the towns are, so the early game touches it'],
	refs:		Canon.refsDoc
};
// A faction's culture, whole (tools/faction.js): of a culture, what a mind of it uses in talk, and its names; none of
// what a town of it needs (food, tech, money, housing, customs, Ways, words: no settlement of theirs is built yet).
Canon.factionCultureShape = Object.assign( Object.fromEntries( ['id','name','selfName','people','gods','spearing','government','family','norms','opinions','superstitions','sayings','oaths','address','language','names','speech','heroes','mysteries'].map( k => [k, Canon.cultureShape[k]] ) ), {
	id:		['text', 'its id, as the faction\'s sketch gave it'],
	name:		['text', 'its short name, exactly as the faction\'s sketch gave it'],
	people:		['text', 'its people, as the faction\'s sketch gave it. They keep that people\'s fixed body (Core Canon.md)'],
	regard:		['list', 'how they regard the two or three other factions or cultures of the world they feel most strongly about, each by name, a sentence each; of the rest they hold '+Canon.regardOfOthers, 2, 3],
	men:		Canon.kitShape.men,
	women:		Canon.kitShape.women,
	families:	Canon.kitShape.families,
	refs:		['refs', 'the ids of what it touches, every one of its faction\'s traces among them (Canon.refIndex lists every id)']
});
Canon.factionShape = Object.assign( {}, Canon.factionSketchShape, {
	culture:	['whole', 'its culture whole, once written (tools/faction.js); absent until it is first needed', Canon.factionCultureShape]
});

// One place of the world (Core Canon.md, Places: the layers).
Canon.placeShape = {
	id:		['id', 'a short id, lower camelCase, unique in the world'],
	name:		['text', 'its name'],
	layer:		['text', 'its layer: the frozen surface, the inhabited deep, the wild and abandoned deep, the far deep'],
	summary:	['text', 'what it is, a sentence or two'],
	yields:		['text', 'what it gives, and what it lacks'],
	who:		['text', 'who lives there or goes there, and why'],
	dangers:	['text', 'what threatens there'],
	areaKind:	['text', 'what kind of Area it is (an Area: a whole place one enters, a navigable map of blocks): "largo" for one with many attachment points, many Areas opening off it (a valley, a broad plain, a road of many branches; a road only from one place to another is no largo), which lets onto those that suit it; otherwise what it is for, in a few words: a buried city, a toll hall, a hive, a cave maze'],
	largoKind:	['maybe', 'for a largo only: its kind of largo, one of the ids of Canon.largoKinds (set below), or a new kind of largo in a few words (Ken, 21 Dec 2026, vc1: the game builds one it lacks as a big empty plain with doors)'],
	letsOnto:	['maybe', 'for a largo of a new kind only: the kinds of Area that suit opening off it, in words, separated by commas ("camp, ruin, lair")'],
	largo:		['maybe', 'for any Area but a largo: the id of the largo (a place here) it opens off; left out when no largo of the world suits it yet'],
	refs:		Canon.refsDoc
};

// A quest card's story (canon.js writes it over each card, tools/canon.js): what the town sees and what is so,
// in its own names; Canon.checkQuestStories checks it against its card.
Canon.thingStoryShape = {
	is:		['text', 'the thing as the card gives it, word for word ("the stolen thing")'],
	name:	['text', 'what it really is, as people would name it: a few words'],
	kind:	['maybe', 'never yours to write: its item kind, which code gives after (tools/canon.js, tools/things.js), as the game builds it']
};
Canon.areaStoryShape = {
	area:	['text', 'the new Area\'s id, as the card gives it (area3a)'],
	name:	['text', 'its name, as people say it'],
	kind:	['text', 'what kind of Area it is, a few words: one its largo lets onto (listed with the card), or a new kind in their spirit'],
	shows:	['text', 'what one finds on arriving, a sentence or two: what shows the trouble']
};
// Who lives in a card's new Area (Quests.md, the Areas plan, step 4; Ken, 13 Dec 2026: the entities "actually exist
// so that when the player walks into an area they can see the entities walking around"): a settlement the sim builds
// from the culture's kit when the traveller first comes (tools/play.js), or no one. Checked by checkQuestStories.
Canon.settlementStoryShape = {
	area:		['text', 'the new Area\'s id, as in areas (area3a)'],
	culture:	['text', 'the id of the world\'s culture whose people live there now, or "none" when no one lives there (a crypt, a sealed vault, a lair of beasts)'],
	kind:		['text', 'their settlement, or "none": '+Object.values(SettlementKindHash).map( k => k.id+' ('+k.is+')' ).join('; ')],
	population:	['number', 'how many live there, 0 when no one does', 0, 60],
	fortune:	['text', 'how they are faring, as a town\'s fortune is said (thriving, steady, struggling, failing, dying), or "none"']
};
// Whom a card fights (Staging.md, s8; Ken, 20 Dec 2026: "enemies should be able to exist in any area. to not matter whether
// there are other creatures there or a settlement there"): staged in the card's Area whatever else is there
// (Sim.addStoryAreas): one with a mind as a person, many or a mindless one as a group. kind and newKind are
// checked against vox's creatures where vox can be read (Canon.checkFoeKinds).
Canon.foeStoryShape = {
	role:		['text', 'the card\'s role they are, word for word, of those it fights ("evil")'],
	name:		['text', 'what people call it, or them, a few words: "the Net-Taker", "the grave-fence"'],
	who:		['text', 'what it is, or they are, as anyone who had met them would know it, a sentence: no secret told'],
	wants:		['text', 'told to them alone, as "you": what you are doing there, what you want, what you take a stranger who comes for, and what could calm you or win you round, two or three sentences; for a creature with no mind, what it does'],
	kind:		['text', 'the nearest of the game\'s creatures to it, one of those listed, word for word; or, for a creature new to the world, the name newKind gives it'],
	newKind:	['maybe', 'only when it is a creature new to the world, none of those listed, which should be rare (Ken, 21 Dec 2026): how it differs from the one it is most like, in the game\'s own form, which the list of the game\'s creatures ends with'],
	many:		['oneOf', 'one, or many (a band, a pack, two hired hands)', ['one','many']],
	difficulty:	['oneOf', 'how hard a fight it is, or they are together, for the traveller as they are when they come', Staging.difficulties],
	culture:	['text', 'the id of the world\'s culture they are of, one of the kind\'s people, living somewhere beyond the town\'s own place (those listed with the creatures); "none" for a creature with no mind'],
	job:		['text', 'their work, the nearest of the sim\'s jobs: '+Object.keys(JobTypeHash).filter( j => JobTypeHash[j].isJobType && !JobTypeHash[j].isChild ).join(', ')+'; "none" for a creature with no mind']
};
// What is on one person's mind about a card (Ken, 12 Dec 2026: "most should probably open with what is on their
// mind. only if [the] player is not taking the bait is that needed"; context.js, the talk's t12).
Canon.mindStoryShape = {
	person:	['resident', 'the person\'s id, one the card casts or who points the way'],
	line:	['text', 'what is on their mind about it, a sentence or two in their own voice, as they might first say it to a stranger who walked up; or, for one who hides it, what they hide and why'],
	opens:	['oneOf', 'whether they open with it to a stranger: yes for most (a giver, a witness, a worrier, one who points the way); no for one who hides it (a thief, a culprit, one ashamed)', ['yes','no']]
};
Canon.questStoryShape = {
	title:		['text', 'what the town would call the matter, a few words'],
	topic:		['text', 'the matter as a stranger would ask after it, two to four words, a thing or a name where it can be: "the Forge Don", "Sambor\'s bit", "the bell under the water"'],
	minds:		['objects', Canon.mindStoryShape, 1, 12, 'what is on the mind of each person the card casts and each who points the way, one each'],
	surface:	['text', 'what the town sees and says of it, true or not'],
	truth:		['text', 'what is really so, which the player can find out; the card\'s twist is in it'],
	refusal:	['maybe', 'only when the card has one who refuses: why they won\'t act, in their own terms'],
	parts:		['text', 'each person the card casts, by name, and their part in it, a sentence each; and who points the way, in a sentence'],
	hooks:		['list', 'how each of the card\'s hooks shows, one each, in the card\'s order: the words of a greeting, what the rumor says, what the place shows'],
	note:		['maybe', 'only when the card has a note: its words, as written'],
	things:		['objects', Canon.thingStoryShape, 0, 8, 'each thing the card puts in the world, named'],
	areas:		['objects', Canon.areaStoryShape, 0, 4, 'each new Area the card goes to, named'],
	settlements:	['objects', Canon.settlementStoryShape, 0, 4, 'for each new Area in areas, who lives there, if anyone'],
	foes:		['objects', Canon.foeStoryShape, 0, 4, 'whom the card fights, at least one for each role it says is fought, as the truth has them; two for one role when they are of two sorts (a fence, and their hired hands); none when it fights no one. People who live there are no foe for living there. For now, every foe can be beaten by killing them: no card\'s only way on is talking a foe down or subduing them, for the game can only report a kill yet']
};
Canon.shape.quests.stories[1] = Canon.questStoryShape;

// A quest's plan (Quest Writing.md, m1; Ken, 18 Dec 2026): written once, when the player first hears of the quest,
// hidden from them; the steps follow it. Written by the quest's Author (tools/questPlan.js), checked by code for its
// parts (o4), not scored.
Canon.planStepShape = {
	step:	['text', 'what happens, or what the player does, at this step of the path'],
	lead:	['text', 'how the player learns where to go next: who says it, or what shows it, naming the person or place outright (Quest Writing.md, m3)'],
	log:	['text', 'the line the player\'s quest log shows for it, short and plain: "Ask the miller what she saw"']
};
Canon.planEndingShape = {
	name:	['text', 'the ending, a few words'],
	what:	['text', 'what happens, for whom'],
	lasts:	['text', 'what stays true in the world after it: who remembers, what changed (m4)']
};
Canon.planPlaceShape = {
	existing:	['text', 'the id of a place of the world, as listed, or "new"'],
	name:		['text', 'its name'],
	wasFor:		['text', 'what it was for, and what it is now: a crypt, a mine, a cistern, a temple; now a lair, a ruin'],
	builders:	['maybe', 'who built it, and who is there now'],
	condition:	['maybe', 'kept, ruined, flooded, burned, sealed...'],
	senses:		['maybe', 'its light, air and sound: what you see, hear and smell first'],
	mood:		['maybe', 'its mood, in a few words'],
	creatures:	['maybe', 'its creatures: one set of enemies (of the game\'s creatures, or people), and how they act'],
	boss:		['maybe', 'the boss at the end: who, why there, what they hold'],
	reveals:	['maybe', 'what exploring reveals: one to three discoveries, and where'],
	carriesOut:	['maybe', 'what the player carries out of it'],
	size:		['maybe', 'small, medium or large'],
	way:		['maybe', 'the way there: who knows it, how long it takes'],
	more:		['maybe', 'anything else it should be']
};
Canon.planItemShape = {
	name:	['text', 'what it is called'],
	what:	['text', 'what it is, and why it matters to the quest; what is special about it, if anything (m7)'],
	where:	['text', 'where it is when the quest begins: who carries it, or the place it lies in']
};
Canon.planPersonShape = {
	role:	['text', 'their part in the quest, a word or two (the card\'s roles are a minimum: m9)'],
	who:	['text', 'who they are: what they are, where from, what they want'],
	where:	['text', 'where they are, and when the player meets them (some come to town at a step)']
};
Canon.questPlanShape = {
	careWorld:	['text', 'what is at stake in the world, and for whom (m2)'],
	carePlayer:	['text', 'what is in it for this player (m2)'],
	careLine:	['text', 'why this player should care, in one line'],
	path:		['objects', Canon.planStepShape, 3, 10, 'the happy path: the steps a player is most likely to take, in order, each leaving a lead; about six to eight for a small quest (m12)'],
	otherPath:	['objects', Canon.planStepShape, 0, 10, 'a second path, if there is one, parting from the first at the crux or before; empty if none'],
	cruxChoice:	['text', 'the one choice that matters (m4)'],
	cruxEndings:	['objects', Canon.planEndingShape, 2, 3, 'the endings the choice leads to'],
	places:		['objects', Canon.planPlaceShape, 1, 3, 'where the player goes (m5)'],
	twist:		['maybe', 'what the player finds out that changes how they see the quest, about half the time (m6); leave out if none'],
	items:		['objects', Canon.planItemShape, 0, 6, 'the things the quest turns on (m7)'],
	people:		['objects', Canon.planPersonShape, 0, 6, 'people the quest needs beyond those cast: someone from outside, a boss (m9); empty if none'],
	reward:		['text', 'what the player earns, by which path (m8)'],
	delight:	['text', 'what the player will remember and keep'],
	noReturn:	['list', 'the points of no return, after which what they settled is never replanned (m10)', 1, 5]
};

// Each story against its card: one each, in order; a refusal where the card has one who refuses, a note where it
// has a note, a hook text for each hook, every thing named and every new Area named, none more.
Canon.checkQuestStories = function(stories,cards) {
	let errors = [];
	if( stories.length !== cards.length ) return ['quests.stories: '+cards.length+' stories, one for each card, not '+stories.length];
	stories.forEach( (s,i) => {
		let c = cards[i], at = 'quests.stories['+i+'] ('+c.type+')';
		let refuser = Object.entries(c.roles).some( ([id,x]) => x.person && QuestTypes.find(c.type).roles[id].refuses );
		if( refuser !== (s.refusal !== undefined) ) errors.push(at+'.refusal: '+(refuser ? 'the card has one who refuses: say why' : 'no one refuses in this card: leave it out'));
		let note = c.things.some( t => /note/.test(t.is) );
		if( note !== (s.note !== undefined) ) errors.push(at+'.note: '+(note ? 'the card has a note: give its words' : 'the card has no note: leave it out'));
		if( s.hooks.length !== c.hooks.length ) errors.push(at+'.hooks: one for each of the card\'s '+c.hooks.length+' hooks ('+c.hooks.join(', ')+'), not '+s.hooks.length);
		let people = Object.values(c.roles).filter( x => x.person ).map( x => x.person ).concat(c.pointers), minded = s.minds.map( x => x.person );
		people.filter( x => !minded.includes(x) ).forEach( x => errors.push(at+'.minds: nothing on the mind of '+x) );
		minded.filter( (x,j) => !people.includes(x) || minded.indexOf(x) !== j ).forEach( x => errors.push(at+'.minds: '+x+' '+(people.includes(x) ? 'twice' : 'is neither cast nor points the way')) );
		let want = c.things.map( t => t.is ), got = s.things.map( t => t.is );
		want.filter( x => !got.includes(x) ).forEach( x => errors.push(at+'.things: "'+x+'" is not named') );
		got.filter( x => !want.includes(x) ).forEach( x => errors.push(at+'.things: "'+x+'" is no thing of the card\'s') );
		let areas = c.away.filter( a => a.kind === null ).map( a => a.area ), named = s.areas.map( a => a.area );
		areas.filter( x => !named.includes(x) ).forEach( x => errors.push(at+'.areas: the new Area '+x+' is not named') );
		named.filter( x => !areas.includes(x) ).forEach( x => errors.push(at+'.areas: '+x+' is no new Area of the card\'s') );
		let held = s.settlements.map( x => x.area );
		areas.filter( x => !held.includes(x) ).forEach( x => errors.push(at+'.settlements: who lives in '+x+', or "none"') );
		held.filter( (x,j) => !areas.includes(x) || held.indexOf(x) !== j ).forEach( x => errors.push(at+'.settlements: '+x+' '+(areas.includes(x) ? 'twice' : 'is no new Area of the card\'s')) );
		s.settlements.forEach( (x,j) => errors.push( ...Canon.checkSettlement( x, at+'.settlements['+j+']' ) ) );
		let fought = c.foes.map( f => f.role );
		fought.filter( r => !s.foes.some( f => f.role === r ) ).forEach( r => errors.push(at+'.foes: who the '+r+' is, whom the card fights') );
		s.foes.forEach( (f,j) => {
			let here = at+'.foes['+j+']', mind = f.culture !== 'none';
			if( !fought.includes(f.role) ) errors.push(here+'.role: the card fights no "'+f.role+'"'+(fought.length ? ' (it fights: '+fought.join(', ')+')' : ''));
			if( mind && Canon.World && !Canon.isCulture(f.culture) ) errors.push(here+'.culture: no culture or faction "'+f.culture+'" in the world, nor "none"');
			if( mind !== (f.job !== 'none') ) errors.push(here+': culture and job are both "none" (no mind) or neither');
			if( f.job !== 'none' && !(JobTypeHash[f.job] && JobTypeHash[f.job].isJobType && !JobTypeHash[f.job].isChild) ) errors.push(here+'.job: no job "'+f.job+'"');
		});
	});
	return errors;
};
// Each foe's kind against vox's entities (natures: tools/natures.js read(), so only in Node: tools/canon.js as it writes,
// tools/visitors.js --check): one vox has, of the people its culture is, or of none for one with no mind.
// One new to the world (newKind; plan-new-creatures.md) is a text of the game's own form, which reads(text), vox's own
// reader (tools/voxText.js), says what it brings: that one creature, by the name the foe's kind is, like one vox has, whose
// people it is of.
// And a people who live somewhere away from the town's own place, for that is where one made comes from (Visitors.origins).
// A faction lives at its places (Canon.factionShape), a culture where a place's who names it.
Canon.livesAt = (place,culture) => culture.places ? culture.places.includes( place.id ) : place.who.includes( culture.name.replace(/^the /i,'') );
// The cultures living away from the town's place, and every faction (sketched or whole: { id, name, people, places... }),
// which is never the town's own, wherever it holds (the Deep Hulls' island in the town's own lake).
Canon.culturesAway = town => Canon.World.cultures.filter( c => Canon.World.places.some( p => p.name !== town.place && p.who && Canon.livesAt(p,c) ) ).concat( Canon.World.factions );
function newKindProblem(kind,brings) {
	if( brings.wrong ) return brings.wrong;
	if( !Array.isArray(brings.creatures) || !brings.like ) throw new Error( 'Canon.checkFoeKinds: vox\'s reader took '+kind+'\'s text, and doesn\'t say which creatures it makes, or what each is like ("vox needs.md", 28 Dec 2026)' );
	if( brings.creatures.join() !== kind ) return 'it makes '+(brings.creatures.join(', ') || 'no creature')+', and the foe\'s kind is "'+kind+'": it makes one creature, by that name';
	let more = brings.things.concat( brings.gives.map( g => g.name ) );
	return more.length ? 'it brings '+more.join(', ')+' too: only the creature, and conditions its own lines name' : null;
}
Canon.checkFoeKinds = function(stories,natures,town,reads) {
	let away = Canon.culturesAway(town).map( c => c.id );
	return stories.flatMap( (s,i) => s.foes.flatMap( (f,j) => {
		let at = 'quests.stories['+i+'].foes['+j+']', brings = f.newKind ? reads(f.newKind) : null;
		let wrong = brings && newKindProblem(f.kind,brings);
		if( wrong ) return [at+'.newKind: '+wrong];
		let like = brings ? brings.like[f.kind] : f.kind, n = natures[like];
		if( !n ) return [at+'.kind: the game has no creature "'+like+'"'+(brings ? ', which '+f.kind+' is like' : '')];
		if( f.culture !== 'none' && !away.includes(f.culture) ) return [at+'.culture: the '+f.culture+' live nowhere in the world but the town\'s own place, and a foe comes from elsewhere: one of '+away.join(', ')];
		let people = f.culture === 'none' ? null : Canon.peopleOf(f.culture);
		return n.people === people ? [] : [at+': a '+f.kind+' is of '+(n.people ? 'the '+n.people : 'no people: it has no mind')+', so its culture is '+(n.people ? 'one of theirs' : '"none"')+', not "'+f.culture+'"'];
	}));
};

// One new Area's settlement: all "none" and 0, or a culture of the world, a kind, people, a fortune.
Canon.checkSettlement = function(x,at) {
	let none = ['culture','kind','fortune'].filter( k => x[k] === 'none' );
	if( none.length === 3 ) return x.population === 0 ? [] : [at+': no one lives there: population 0'];
	if( none.length ) return [at+': '+none.join(' and ')+' "none", but not all of culture, kind and fortune: either people live there or no one does'];
	let errors = [];
	if( Canon.World && !Canon.World.cultures.some( c => c.id === x.culture ) ) errors.push(at+'.culture: no culture "'+x.culture+'" in the world ('+Canon.World.cultures.map( c => c.id ).join(', ')+')');
	if( !SettlementKindHash[x.kind] ) errors.push(at+'.kind: one of '+Object.keys(SettlementKindHash).join(', ')+', or "none"');
	if( !Canon.fortunes.some( f => f.id === x.fortune ) ) errors.push(at+'.fortune: one of '+Canon.fortunes.map( f => f.id ).join(', ')+', or "none"');
	if( x.population < 4 ) errors.push(at+'.population: 4 or more, where people live');
	return errors;
};

// Largo kinds (Ken, 12 Dec 2026: "a region IS a type of area (a navigable map of blocks). but any area can
// contain whatever content; it just happens to be a hub"; "an appropriate region lets onto matching areas").
// Called regions until 22 Dec 2026, then largos (Ken: "instead of hub use largo. a valley is a largo. a broad plains is a largo").
// vox builds Areas; asked for largos, the subterranean valley first (12 Dec 2026). vox: whether vox builds this
// kind yet. letsOnto: the kinds of Area that suit opening off it, in words, for whoever names a new Area there.
Canon.largoKinds = {
	subterraneanValley:	{ vox: true, text: 'a valley under a cavern roof: open floor, walls rising to a roof out of a lamp\'s reach, water through it', letsOnto: ['town','village','cave','mines','crypt','cistern','ruin','grotto','camp','deep halls','vault','lair'] },
	surfaceValley:		{ vox: false, text: 'a valley under the open, dark sky, frozen or nearly', letsOnto: ['town','village','cave','ruin','buried city','camp','tomb','lair'] },
	frozenPlain:		{ vox: false, text: 'open ice or glass under the sky, with no shelter', letsOnto: ['buried city','ruin','cave','camp','tunnel','lair'] },
	shaft:				{ vox: false, text: 'a vast natural shaft between the layers, its ledges and stairs a hub', letsOnto: ['camp','village','cave','tunnel','tower','lair'] },
	deepWay:			{ vox: false, text: 'a great road of the deep, a tall Ilargian tunnel, with side ways and halls off it', letsOnto: ['toll hall','town','vault','deep halls','camp','side way','ruin','lair'] }
};

// A largo's kind, as a row of Canon.largoKinds: its own, or for a new kind (vc1) the place's words and its letsOnto.
Canon.largoKind = function(place) {
	if( place.areaKind !== 'largo' ) throw new Error( 'Canon.largoKind: '+place.id+' is no largo' );
	return Canon.largoKinds[place.largoKind] || { vox: false, text: place.largoKind, letsOnto: place.letsOnto.split(/\s*,\s*/).filter( Boolean ) };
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

// An Outland (Ken, 16 Dec 2026): a far land and its one people, a culture never visited. Kept apart from the world's
// cultures, and kept to two sentences and its names: no traveller of this game will ever go there, so none of what a
// culture carries (faith, norms, Ways, regard, a kit to build towns from) is needed, and readers of the cultures stay
// uniform (Ken, d1: "keep them apart"). Known only from its people who turn up in the world's towns, a hireling passing
// through, a newcomer settled, who may tell anything of home that fits the two sentences, since no one can check.
// Canon.origin is the one place a person's people is told to be a culture's or an Outland's.
Canon.outlandShape = {
	id:		['id', 'a short id, lower camelCase, unique in the world'],
	name:		['text', 'its name as the world\'s people say it, short, with no "of" in it ("the Ember Isles", "Rimewell", "the Kalvasti Pipelands"): its people are known as "<a name> of <it>" (Ken, 16 Dec 2026: "Eero of Kalvasti, or Eero of the Kalvasti Pipelands", never "of Kalvasti of the Pipes")'],
	people:		['text', 'its people, one of: '+Canon.peoples.join(', ')+'. They keep that people\'s fixed body (Core Canon.md, Peoples)'],
	land:		['text', 'the place, one sentence'],
	folk:		['text', 'its people and how they live, one sentence'],
	names:		['words', 12, 'twelve or more given names of its people, for anyone, one word each, each different']
};
// A culture's Mix (Ken, 16 Dec 2026): how many of its settlements' people are newcomers of another culture, and from
// where. Each settlement rolls its own within the band (Canon.mixBands): all from one source, or from several.
Canon.mixBands = { few: [0,5], some: [10,25], many: [25,50] };	// newcomers of every hundred: Japan or Korea; a few households; New York
Canon.mixShape = {
	culture:	['text', 'the culture\'s id'],
	share:		['oneOf', 'how many newcomers live among them: few (a closed or proud people, '+Canon.mixBands.few.join(' to ')+' in a hundred), some ('+Canon.mixBands.some.join(' to ')+'), many (a crossroads, '+Canon.mixBands.many.join(' to ')+')', Object.keys(Canon.mixBands)],
	from:		['list', 'the ids of the one to three other cultures or Outlands whose people most often settle among them', 1, 3]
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
	factions:	['objects', Canon.factionShape, 2, 15, 'the factions of the peoples with no culture in the world: the hostile peoples ('+Canon.hostilePeoples.join(', ')+') and any of the peoples the cultures leave out, one to three each'],
	outlands:	['objects', Canon.outlandShape, 4, 4, 'four Outlands, far lands no traveller of this game will reach'],
	mixes:		['objects', Canon.mixShape, 5, 8, 'each culture\'s Mix, one each'],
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
	{ id: 'thriving',   w: 1,   derelict: 0,    makeshift: 0.05, mix: { empty: 1 },                       beggars: 0.3, children: 1.2, orphans: 0.03, leaving: 0.02, trouble: 0.6, takesIn: 0,   text: 'thriving: more come than it can take; few beggars, no empty houses, it turns people away' },
	{ id: 'steady',     w: 3,   derelict: 0.08, makeshift: 0.1,  mix: { empty: 3, ruined: 1 },            beggars: 1,   children: 1,   orphans: 0.1,  leaving: 0.05, trouble: 1,   takesIn: 0.3, text: 'steady: it gets by; a few beggars, an orphan or two, a house or two empty' },
	{ id: 'struggling', w: 3,   derelict: 0.25, makeshift: 0.2,  mix: { empty: 3, burned: 1, ruined: 1 }, beggars: 2,   children: 0.9, orphans: 0.2,  leaving: 0.15, trouble: 1.4, takesIn: 0.5, text: 'struggling: something it lives by is failing; more beggars, orphans, houses left empty, quarrels over what is left' },
	{ id: 'failing',    w: 1.5, derelict: 0.6,  makeshift: 0.25, mix: { empty: 2, burned: 1, ruined: 2 }, beggars: 3,   children: 0.6, orphans: 0.3,  leaving: 0.4,  trouble: 1.8, takesIn: 0.7, text: 'failing: people are leaving; many houses empty or fallen in, the poor many and the rich few' },
	{ id: 'dying',      w: 0.5, derelict: 1.4,  makeshift: 0.15, mix: { empty: 1, burned: 1, ruined: 3 }, beggars: 2,   children: 0.25, orphans: 0.4, leaving: 0.2,  trouble: 2.2, takesIn: 0.9, text: 'dying: a handful hold on among ruins; more empty houses than lived in, and few children' }
];
// trouble: how often hard things happen to the town and its people (happenings.js), against good ones. takesIn: the chance
// that refugees, their stay over, are taken in for good (visitors.js): a thriving town turns people away.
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
		if( type === 'prose' && (typeof v !== 'string' || !v.trim() || v.length > Canon.proseMax) ) errors.push(at+': a text of at most '+Canon.proseMax+' characters'+(typeof v === 'string' ? ', not '+v.length : ''));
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
		// A field only some entries have (which ones, the shape's own check says): absent, or a text.
		// Cards that code drew and cast (cards.js): only their outline here; Cards.check checks them against the town.
		if( type === 'cards' && (!Array.isArray(v) || !v.length || !v.every( c => c && typeof c.type === 'string' && c.roles && typeof c.roles === 'object' )) ) errors.push(at+': the cards, as cards.js drew and cast them');
		if( type === 'maybe' && v !== undefined && (typeof v !== 'string' || !v.trim()) ) errors.push(at+': a text, or left out');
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
		// Written later, when first needed (a faction's culture): absent until then, then whole.
		if( type === 'whole' && v !== undefined ) errors.push( ...(v && typeof v === 'object' && !Array.isArray(v) ? Canon.check(v,rest[1],at) : [at+': an object, or absent until written']) );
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
		type === 'pairs' ? 'a list of '+a+' or more two-string lists' :
		type === 'maybe' ? 'a string, or leave the field out' :
		type === 'prose' ? 'a string of at most '+Canon.proseMax+' characters, three sentences or so' : 'a string';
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
	if( !errors.length ) errors.push( ...Canon.checkQuestStories(data.quests.stories,data.quests.cards) );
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
	let lists = ['cultures','places','civilizations','guilds','arcs','conflicts','powers','gifts','relics','transformations','humanWays','factions'];
	lists.forEach( list => { if( !world[list] && !partial ) throw new Error( 'Canon.refIndex: the world has no '+list ); } );
	lists.filter( list => list !== 'humanWays' && world[list] ).forEach( list => world[list].forEach( x => put(list,x) ) );
	(world.factions || []).forEach( f => f.traces.forEach( t => put( 'traces', t ) ) );	// a faction's culture, once whole, has the faction's id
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

// The world's canon: its shape, and Core Canon.md's bounds that a machine can check. later: the fields not yet written,
// for tools/world.js's checks before its last layer (optional: a world as loaded has them all).
Canon.validateWorld = function(data,later = []) {
	let shape = Object.fromEntries( Object.entries(Canon.worldShape).filter( ([k]) => !later.includes(k) ) );
	let errors = Canon.check(data,shape,'world');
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
	errors.push( ...Canon.checkAreas(data.places) );
	errors.push( ...Canon.checkRefs(data) );
	if( !later.includes('factions') ) errors.push( ...Canon.checkFactions(data) );
	if( !later.includes('outlands') ) errors.push( ...Canon.checkOutlands(data) );
	return errors;
};

// The peoples who have factions in this world: the hostile ones, and those of the peoples no culture of it is of.
Canon.factionPeoples = world => Canon.hostilePeoples.concat( Canon.peoples.filter( p => !world.cultures.some( c => c.people === p ) ) );
// The factions against the rest of the world (Generation.md, "Factions and their traces"): every people with no culture
// in one to three; each of a people that has none; its places the world's; its regard naming another faction or a
// culture; a trace of each in the inhabited deep; and its culture, once whole, keeping its sketch and naming its traces.
// world.cultures may be only sketched, or not yet written (tools/world.js, the layers).
Canon.checkFactions = function(world) {
	let errors = [], factions = world.factions;
	// Before the cultures are sketched (tools/world.js, the layers), only the hostile peoples must have factions, and any people may.
	let peoples = world.cultures ? Canon.factionPeoples(world) : Canon.hostilePeoples;
	let allowed = world.cultures ? peoples : Canon.hostilePeoples.concat( Canon.peoples );
	let names = [ ...(world.cultures || []).map( c => c.name ), ...factions.map( f => f.name ) ];
	peoples.forEach( p => {
		let n = factions.filter( f => f.people === p ).length;
		if( n < 1 || n > 3 ) errors.push('world.factions: one to three of the '+p+', who have no culture in the world, not '+n);
	});
	factions.forEach( (f,i) => {
		let at = 'world.factions['+i+'] ('+f.id+')';
		if( !allowed.includes(f.people) ) errors.push(at+'.people: one of '+allowed.join(', ')+' (the peoples with no culture in the world), not "'+f.people+'"');
		f.places.forEach( id => { if( !world.places.some( p => p.id === id ) ) errors.push(at+'.places: "'+id+'" is no place of the world'); } );
		f.regard.forEach( (r,j) => { if( !names.some( n => n !== f.name && r.toLowerCase().includes( n.replace( /^the /i, '' ).toLowerCase() ) ) ) errors.push(at+'.regard['+j+']: names none of the world\'s other factions or cultures'); } );
		let shallow = world.places.filter( p => p.layer === 'the inhabited deep' ).map( p => p.id );
		if( !f.traces.some( t => t.refs.some( r => shallow.includes(r) ) ) ) errors.push(at+'.traces: none in a place of the inhabited deep ('+shallow.join(', ')+'), where the towns are: the early game must touch it');
		if( f.culture ) errors.push( ...Canon.checkFactionCulture( f, names.filter( n => n !== f.name ), at+'.culture', world ) );
	});
	return errors;
};
// A faction's culture, whole, against its sketch: the sketch's id, name and people; every trace in its refs; and a
// culture's bounds (Canon.checkCulture), regarding other factions or cultures by name.
// world: the world it is of (Canon.World, or one being written).
Canon.checkFactionCulture = function(f,others,at,world) {
	let c = f.culture, errors = [];
	['id','name','people'].forEach( k => { if( c[k] !== f[k] ) errors.push(at+'.'+k+': "'+f[k]+'", as the faction\'s sketch gave it, not "'+c[k]+'"'); } );
	f.traces.filter( t => !c.refs.includes(t.id) ).forEach( t => errors.push(at+'.refs: its trace '+t.id+' ("'+t.name+'") is missing: the culture keeps every trace of its faction') );
	return errors.concat( Canon.checkCulture( c, others, at, Canon.factionPeoples(world) ) );
};

// The Outlands and the Mixes against the rest of the world: an Outland's id unique and its people one of the peoples;
// one Mix for each culture, naming only other cultures and Outlands.
Canon.checkOutlands = function(world) {
	let errors = [];
	let taken = new Set([ ...world.cultures.map( c => c.id ), ...world.places.map( p => p.id ) ]);
	world.outlands.forEach( (o,i) => {
		let at = 'world.outlands['+i+'] ('+o.id+')';
		if( taken.has(o.id) ) errors.push(at+'.id: "'+o.id+'" is already the id of a culture, a place or another Outland');
		taken.add(o.id);
		if( !Canon.peoples.includes(o.people) ) errors.push(at+'.people: one of '+Canon.peoples.join(', ')+', not "'+o.people+'"');
		if( /\bof\b/i.test(o.name) ) errors.push(at+'.name: no "of" in it, since its people are "<a name> of '+o.name+'": not "'+o.name+'"');
	});
	let sources = [ ...world.cultures.map( c => c.id ), ...world.outlands.map( o => o.id ) ];
	world.cultures.forEach( c => { if( world.mixes.filter( m => m.culture === c.id ).length !== 1 ) errors.push('world.mixes: one for '+c.id+', not '+world.mixes.filter( m => m.culture === c.id ).length); } );
	world.mixes.forEach( (m,i) => {
		let at = 'world.mixes['+i+'] ('+m.culture+')';
		if( !world.cultures.some( c => c.id === m.culture ) ) errors.push(at+'.culture: no culture "'+m.culture+'"');
		m.from.forEach( id => { if( id === m.culture || !sources.includes(id) ) errors.push(at+'.from: "'+id+'" is no other culture or Outland ('+sources.filter( x => x !== m.culture ).join(', ')+')'); } );
		if( new Set(m.from).size !== m.from.length ) errors.push(at+'.from: a source named twice');
	});
	return errors;
};

// Each place is an Area: a largo has a kind of largo and opens off nothing; any other names the largo it
// opens off, a largo of the world, or nothing when none suits yet.
Canon.checkAreas = function(places) {
	let errors = [];
	places.forEach( (p,i) => {
		let at = 'world.places['+i+'] ('+p.id+')';
		if( p.areaKind === 'largo' ) {
			if( typeof p.largoKind !== 'string' || !p.largoKind.trim() ) errors.push(at+'.largoKind: a largo has one, of '+Object.keys(Canon.largoKinds).join(', ')+', or a new kind in a few words');
			else if( Canon.largoKinds[p.largoKind] ? p.letsOnto !== undefined : !p.letsOnto ) errors.push(at+'.letsOnto: '+(Canon.largoKinds[p.largoKind] ? 'only a largo of a new kind says it; a '+p.largoKind+' lets onto what Canon.largoKinds says' : 'a largo of a new kind ("'+p.largoKind+'") says the kinds of Area that open off it'));
			if( p.largo !== undefined ) errors.push(at+'.largo: a largo opens off nothing');
		} else {
			if( p.largoKind !== undefined ) errors.push(at+'.largoKind: only a largo has one');
			if( p.letsOnto !== undefined ) errors.push(at+'.letsOnto: only a largo has one');
			if( p.largo !== undefined && !places.some( r => r.id === p.largo && r.areaKind === 'largo' ) ) errors.push(at+'.largo: "'+p.largo+'" is no largo of the world');
		}
	});
	return errors;
};
// The Areas that open off a largo, for vox to set at its gates (vox, 12 Dec 2026: "which areas open off a given
// place"): the world's places off it, the home settlement if its place is this largo (it opens off its place), and its quests' new Areas off it, named
// by their stories. Each { id, name, kind, from: 'world' | 'home' | 'quest' }; kind is free words (vox maps it).
Canon.areasOff = function(largoId) {
	let largo = Canon.World.places.find( p => p.id === largoId );
	if( !largo || largo.areaKind !== 'largo' ) throw new Error( 'Canon.areasOff: "'+largoId+'" is no largo of the world' );
	let out = Canon.World.places.filter( p => p.largo === largoId ).map( p => ({ id: p.id, name: p.name, kind: p.areaKind, from: 'world' }) );
	if( !Canon.Data ) return out;	// the world alone, before any town is written (tools/canon.js, kit.js)
	let home = Canon.World.places.find( p => p.name === Canon.Data.town.place );
	if( home === largo ) out.push({ id: Sim.homeAreaId(Canon.Data.settlement.name), name: Canon.Data.settlement.name, kind: 'town', from: 'home' });
	if( Canon.Data.quests ) Canon.Data.quests.cards.forEach( (c,i) => c.away.filter( a => a.kind === null && a.largo === largoId ).forEach( a => {
		let st = Canon.Data.quests.stories[i].areas.find( x => x.area === a.area );
		if( !st ) throw new Error( 'Canon.areasOff: card '+(i+1)+'\'s story doesn\'t name its new Area '+a.area );
		out.push({ id: a.area, name: st.name, kind: st.kind, from: 'quest' });
	}) );
	return out;
};

// The largo a place is in or is: itself for a largo, its largo for an Area, else null (none suits yet).
Canon.largoOf = function(place) {
	return place.areaKind === 'largo' ? place : place.largo ? Canon.World.places.find( r => r.id === place.largo ) : null;
};

Canon.placeShape.largoKind[1] = 'for a largo only: its kind of largo, one of: '+Object.entries(Canon.largoKinds).map( ([id,k]) => id+' ('+k.text+')' ).join('; ');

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

// One culture's bounds that a machine can check, past its shape: its people; each norm and opinion on one of
// their dimensions or topics, none twice; its regard of other cultures, by name; its address to Canon.addressees; no elves.
// peoples: those it may be of (a faction's culture: its own; optional, Canon.peoples by default).
Canon.checkCulture = function(c,others,at,peoples = Canon.peoples) {
	let errors = [];
	if( !peoples.includes(c.people) ) errors.push(at+'.people: one of '+peoples.join(', ')+', not "'+c.people+'"');
	let keyed = (list,keys,field,what) => {
		let seen = [];
		list.forEach( (n,j) => {
			let k = keys.find( k => n.toLowerCase().startsWith(k.toLowerCase()+':') );
			if( !k ) errors.push(at+'.'+field+'['+j+']: begins with one of the '+what+' and a colon ('+keys.join('; ')+')');
			else if( seen.includes(k) ) errors.push(at+'.'+field+'['+j+']: "'+k+'" twice');
			else seen.push(k);
		});
	};
	keyed(c.norms,Canon.normDimensions,'norms','dimensions');
	keyed(c.opinions,Canon.opinionTopics,'opinions','topics');
	keyed(c.address,Canon.addressees,'address','addressees');
	c.regard.forEach( (r,j) => { if( !others.some( name => r.toLowerCase().includes( name.replace( /^the /i, '' ).toLowerCase() ) ) ) errors.push(at+'.regard['+j+']: names none of the world\'s other cultures ('+others.join(', ')+')'); } );
	// Elves live only on the moon (Core Canon.md): no culture of the world is theirs, and none lives among them.
	if( /\belf\b/i.test(c.people) ) errors.push(at+'.people: no elves in the world\'s towns (Core Canon.md)');
	return errors;
};

// One part as text, for a prompt (c3 world and largo, c4 culture, c5 settlement).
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
		.concat( town && town.settlement.ways ? own( town.settlement.ways, 'town' ) : [] );	// a town's frame, its cards drawn before its story (tools/canon.js), has no Ways of its own yet
};

// A culture of the world, by id: one of its cultures, or a faction's culture, once written whole; loud for a faction
// with only its sketch (its people: Canon.peopleOf).
Canon.culture = function(id) {
	console.assert( Canon.World, 'Canon.culture: no world loaded (canonWorld.js; node tools/world.js writes it)' );
	let c = Canon.World.cultures.find( c => c.id === id );
	if( c ) return c;
	let f = Canon.faction(id);
	if( f && !f.culture ) throw new Error( 'Canon.culture: the faction '+f.name+' ('+id+') has only its sketch: node tools/faction.js '+id+' writes its culture (tools/faction.js needFaction)' );
	if( f ) return f.culture;
	throw new Error( 'Canon.culture: the world has no culture or faction "'+id+'" (it has '+[ ...Canon.World.cultures, ...Canon.World.factions ].map( c => c.id ).join(', ')+')' );
};
// A faction of the world, by id; null when it is none (a culture's id).
Canon.faction = id => Canon.World.factions.find( f => f.id === id ) || null;
// A faction no one knows exists (its known: "nothing"): no townsperson speaks of it.
Canon.unknown = f => /^nothing\.?$/i.test( f.known.trim() );
// Whether the id is a culture's or a faction's (sketched or whole): what a foe may be of.
Canon.isCulture = id => Canon.World.cultures.some( c => c.id === id ) || !!Canon.faction(id);
// The people of a culture or a faction, sketched or whole.
Canon.peopleOf = id => { let f = Canon.faction(id); return f ? f.people : Canon.culture(id).people; };

// An Outland of the world, by id; null when it is none (a culture's id).
Canon.outland = id => Canon.World.outlands.find( o => o.id === id ) || null;
// A person's people, by id (their CultureBase's id): one of the world's cultures, or one of its Outlands, a far people
// never visited (Ken, 16 Dec 2026). The one place that tells the two apart: { id, name, culture (Canon.culture's) | null, outland | null }. Loud
// when it is neither.
// A faction's people have its faction too: { ..., faction } (null for any other), its culture being the faction's, whole.
Canon.origin = function(id) {
	let o = Canon.outland(id);
	if( o ) return { id, name: o.name, culture: null, outland: o, faction: null };
	let f = Canon.faction(id);
	if( f ) return { id, name: f.name, culture: Canon.culture(id), outland: null, faction: f };	// loud while it has only its sketch
	let c = Canon.World.cultures.find( x => x.id === id );
	if( !c ) throw new Error( 'Canon.origin: "'+id+'" is no culture, faction or Outland of the world ('+[ ...Canon.World.cultures, ...Canon.World.factions, ...Canon.World.outlands ].map( x => x.id ).join(', ')+')' );
	return { id, name: c.name, culture: c, outland: null, faction: null };
};
// A culture's Mix, by its id.
Canon.mix = function(cultureId) {
	let m = Canon.World.mixes.find( x => x.culture === cultureId );
	if( !m ) throw new Error( 'Canon.mix: the culture "'+cultureId+'" has no Mix (canonWorld.js, mixes: node tools/world.js --outlands writes them)' );
	return m;
};
// How many in a hundred of a settlement of the culture are newcomers: rolled within its Mix's band. rand: 0 to 1.
Canon.rollShare = function(cultureId,rand) {
	let [lo,hi] = Canon.mixBands[Canon.mix(cultureId).share];
	return Math.round( lo + rand()*(hi-lo) );
};

// The town's culture, and the newcomers', from the world (canonWorld.js).
Canon.townCulture = () => Canon.culture( Canon.Data.town.culture );
Canon.newcomerCulture = () => Canon.culture( Canon.Data.town.newcomers );

// An amount of salt: "1 salt", "10 salt". Salt is money (Core Canon.md); the sim counts it whole (verbs: salt,
// pay, measure).
Canon.salt = function(n) {
	console.assert( Number.isInteger(n), 'Canon.salt: a whole amount, not '+n );
	return n+' salt';	// not the culture's measure (Ken, 12 Dec 2026: "40 salt, because 40 fistfuls sounds weird")
};

// A culture's kit (Canon.kitShape), by its id: loud when it hasn't been written.
Canon.kit = function(cultureId) {
	console.assert( Canon.World, 'Canon.kit: no world loaded (canonWorld.js)' );
	let k = Canon.World.kits[cultureId];
	if( !k ) throw new Error( 'Canon.kit: the culture "'+cultureId+'" has no kit yet: node tools/kit.js '+cultureId+' writes it (canonWorld.js, kits)' );
	return k;
};
Canon.townKit = () => Canon.kit( Canon.Data.town.culture );

// What a job and a kind of place are in this town, from its culture's kit (the sim keeps its own ids; models are given these);
// cultureId: a settlement's of another culture (a community's cultureId: the Areas plan, step 5), the town's when not given.
Canon.trade = function(jobId,cultureId = Canon.Data.town.culture) {
	let t = Canon.kit(cultureId).trades[jobId];
	console.assert( t, 'Canon.trade: the culture '+cultureId+' has no trade for the job "'+jobId+'" (canonWorld.js, its kit)' );
	return t;
};
Canon.place = function(venueTypeId,cultureId = Canon.Data.town.culture) {
	let t = Canon.kit(cultureId).places[venueTypeId];
	console.assert( t, 'Canon.place: the culture '+cultureId+' has no place for "'+venueTypeId+'" (canonWorld.js, its kit)' );
	return t;
};

Canon.Data = null;	// canonData.js sets it: the town
Canon.World = null;	// canonWorld.js sets it: the world of this game

return {
	Canon: Canon
}

});
