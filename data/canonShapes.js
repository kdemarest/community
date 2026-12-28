Module.add( 'canonShapes', ()=>{

// The canon (Plan.md, phase 6; the c-list's c3 world, c4 culture, c5 settlement): what every mind
// shares, written once by the author model and checked here when it loads. It has two layers:
//
// - The world of this game (Canon.World, canonWorld.js, written by node tools/world.js; Generation.md):
//   Delkus as this game has it, generated inside vox's fixed bedrock (/sdcard/dev/vox/guidance/Core Canon.md:
//   the Spearing of the Sun, the gods, the ages, the lineages, mana, the winds, the scarcities). Its
//   cultures, its history within the fixed ages, its lost civilizations, its places.
// - The town (Canon.Data, canonData.js, written by node tools/canon.js): one town, its hub, its
//   culture, its settlement. Lanternfall, of the Ostrel, with Vesari newcomers (written 5 Dec 2026; Ken had said
//   "wait on the town itself", then "d3 your call").

// This file: what each part of a world and a town must be (shapes, read by canonCheck.js, and told to the AI that writes one:
// Canon.describe), and the fixed lists they draw from. canon.js looks things up in what was written; canonCheck.js checks it.

let Canon = {};

// The layers of the world, from the top down: where every place lies.
Canon.layers = ['the frozen surface', 'the inhabited deep', 'the wild and abandoned deep', 'the far deep'];

// How hard a fight is, relative to the player as they are when they come (Staging.md, Decided 1).
Canon.difficulties = ['easy','fair','hard','deadly'];

// A Way (Axes.md, "Ways"; Quests.md, "Culture: asks"): one unit of culture a player must learn, owned by a
// people, a town, a guild or a faction. Each makes exactly one ask: a new way of being, under a plain name
// anyone understands ("the Spirit Hat", never a word of their tongue). A new word for a familiar thing is
// the other kind of ask, and lives in a culture's words, not here. A player learns a Way only by doing a
// quest that involves it, and learning it gives them something (Ken, 11 Dec 2026).
// Every entry the world names (a Way, a civilization, an arc...) has an id, unique among every id the canon
// has, and refs: the ids of what it touches, checked to exist (Canon.refIndex). Code reads what goes with what
// from them (axes.js, cards.js): Ken, 11 Dec 2026, the world as data.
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

// Professions: trades that make things or serve (alchemy is the profession, alchemist the Legacy). The
// ones a guild could grow from; the sim's jobs (dataAspect.js) are their people.
Canon.professions = ['smithing', 'armoring', 'bowmaking', 'brewing', 'jewelcraft', 'glassblowing', 'mining', 'hunting', 'fishing', 'farming', 'masonry', 'carpentry', 'tailoring', 'scribing', 'healing', 'trading', 'alchemy', 'enchanting', 'music', 'theater'];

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
// and the sim's thing it is, so it can be asked about, gone to, and have facts said of it (talk/kept.js).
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
	layer:		['text', 'its layer: '+Canon.layers.join(', ')],
	summary:	['text', 'what it is, a sentence or two'],
	yields:		['text', 'what it gives, and what it lacks'],
	who:		['text', 'who lives there or goes there, and why'],
	dangers:	['text', 'what threatens there'],
	areaKind:	['text', 'what kind of Area it is (an Area: a whole place one enters, a navigable map of blocks): "hub" for one with many attachment points, many Areas opening off it (a valley, a broad plain, a road of many branches; a road only from one place to another is no hub), which lets onto those that suit it; otherwise what it is for, in a few words: a buried city, a toll hall, a hive, a cave maze'],
	hubKind:	['maybe', 'for a hub only: its kind of hub, one of the ids of Canon.hubKinds (set below), or a new kind of hub in a few words (Ken, 21 Dec 2026, vc1: the game builds one it lacks as a big empty plain with doors)'],
	letsOnto:	['maybe', 'for a hub of a new kind only: the kinds of Area that suit opening off it, in words, separated by commas ("camp, ruin, lair")'],
	hub:		['maybe', 'for any Area but a hub: the id of the hub (a place here) it opens off; left out when no hub of the world suits it yet'],
	refs:		Canon.refsDoc
};

// A quest card's story (canon.js writes it over each card, tools/canon.js): what the town sees and what is so,
// in its own names; Cards.checkStories checks it against its card.
Canon.thingStoryShape = {
	is:		['text', 'the thing as the card gives it, word for word ("the stolen thing")'],
	name:	['text', 'what it really is, as people would name it: a few words'],
	kind:	['maybe', 'never yours to write: its item kind, which code gives after (tools/canon.js, tools/things.js), as the game builds it']
};

Canon.areaStoryShape = {
	area:	['text', 'the new Area\'s id, as the card gives it (area3a)'],
	name:	['text', 'its name, as people say it'],
	kind:	['text', 'what kind of Area it is, a few words: one its hub lets onto (listed with the card), or a new kind in their spirit'],
	shows:	['text', 'what one finds on arriving, a sentence or two: what shows the trouble']
};

// Who lives in a card's new Area (Quests.md, the Areas plan, step 4; Ken, 13 Dec 2026: the entities "actually exist
// so that when the player walks into an area they can see the entities walking around"): a settlement the sim builds
// from the culture's kit when the player first comes (game/game.js), or no one. Checked by Cards.checkStories.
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
	difficulty:	['oneOf', 'how hard a fight it is, or they are together, for PLAYER as they are when they come', Canon.difficulties],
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

// Hub kinds (Ken, 12 Dec 2026: "a region IS a type of area (a navigable map of blocks). but any area can
// contain whatever content; it just happens to be a hub"; "an appropriate region lets onto matching areas").
// Ken, 28 Dec 2026: "Let's use the word hub." A valley is one, and a broad plain.
// vox builds Areas; asked for hubs, the subterranean valley first (12 Dec 2026). vox: whether vox builds this
// kind yet. letsOnto: the kinds of Area that suit opening off it, in words, for whoever names a new Area there.
Canon.hubKinds = {
	subterraneanValley:	{ vox: true, text: 'a valley under a cavern roof: open floor, walls rising to a roof out of a lamp\'s reach, water through it', letsOnto: ['town','village','cave','mines','crypt','cistern','ruin','grotto','camp','deep halls','vault','lair'] },
	surfaceValley:		{ vox: false, text: 'a valley under the open, dark sky, frozen or nearly', letsOnto: ['town','village','cave','ruin','buried city','camp','tomb','lair'] },
	frozenPlain:		{ vox: false, text: 'open ice or glass under the sky, with no shelter', letsOnto: ['buried city','ruin','cave','camp','tunnel','lair'] },
	shaft:				{ vox: false, text: 'a vast natural shaft between the layers, its ledges and stairs crossing it', letsOnto: ['camp','village','cave','tunnel','tower','lair'] },
	deepWay:			{ vox: false, text: 'a great road of the deep, a tall Ilargian tunnel, with side ways and halls off it', letsOnto: ['toll hall','town','vault','deep halls','camp','side way','ruin','lair'] }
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
// cultures, and kept to two sentences and its names: no player of this game will ever go there, so none of what a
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
	outlands:	['objects', Canon.outlandShape, 4, 4, 'four Outlands, far lands no player of this game will reach'],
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

Canon.placeShape.hubKind[1] = 'for a hub only: its kind of hub, one of: '+Object.entries(Canon.hubKinds).map( ([id,k]) => id+' ('+k.text+')' ).join('; ');

Canon.Data = null;	// canonData.js sets it: the town

Canon.World = null;	// canonWorld.js sets it: the world of this game

return { Canon };

});
