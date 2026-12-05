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

// Each field: its type, and what it is, for the author model and for anyone reading. Types:
// 'text'; 'list' of texts; 'pair' of words; 'map' of the keys Canon.mapKeys gives to texts;
// ['objects', shape, min, max]: a list of objects, each of the shape given.
// ['number', doc, min, max]: a whole number from min to max.
Canon.shape = {
	town: {
		culture:	['ref', 'culture', 'the world\'s culture the town belongs to (an id in canonWorld.js)'],
		newcomers:	['ref', 'culture', 'the culture of the newest arrivals living in town (an id in canonWorld.js)'],
		place:		['ref', 'place', 'the world\'s place the town is (a name in canonWorld.js\'s places)']
	},
	settlement: {
		name:		['text', 'the town\'s name, as the place gives it'],
		fortune:	['fortune', 'how the town is faring (Canon.fortunes; Generation.md, rule 15): thriving, steady, struggling, failing or dying'],
		residents:	['number', 'how many people live in the town: every one is a person in the game, named and with a mind, so from 1 (a single house) to 99 (Generation.md, rule 11); the summary, offices and newcomers are of this size', 1, 99],
		summary:	['text', 'the town in a paragraph: its cavern, what it lives by, how it looks and sounds and smells'],
		light:		['text', 'its light: its sun and who keeps it, its lamps, gas and fungus, what is dark, what light costs'],
		water:		['text', 'its fresh water: where it comes from, who holds it, what it costs, what is brine'],
		units:		['text', 'how the town measures distance, weight and time, with no sky: the winds, the sun\'s hoisting, the lamps'],
		calendar:	['text', 'the days of the week (seven; the seventh a rest day, most don\'t work, many go to the temple in the morning, guards and the tavern work it), how days and Darks are reckoned, the feast days kept here'],
		history:	['list', 'its founding and what has happened since, oldest first, in Darks'],
		landmarks:	['list', 'places everyone knows: "name: what it is", including the tavern, the market, the temple, the sun, the gate, the spring'],
		offices:	['list', 'its offices: "office: what it does; how one comes to hold it; who holds it now (a name of the town\'s culture)"'],
		troubles:	['list', 'what worries the town now'],
		rumors:		['list', 'what people whisper']
	},
	newcomers: {
		who:		['text', 'the newcomers living in town: how many, since when, why they came, where they live and what work they do'],
		standing:	['text', 'how the town treats them, what they owe, what they bring, what they may and may not do'],
		quarrels:	['list', 'where the two cultures\' ways rub: norms, faith, food, speech; each a quest waiting']
	},
	trades:		['map', 'for each of the sim\'s jobs (the keys), what that work is in this town, a few words: who does it and with what (a farmer works a sun-plot or the fungus beds; a carpenter works stalk)'],
	places:		['map', 'for each of the sim\'s kinds of place (the keys), what it is in this town, a few words (a farm is a sun-plot or a fungus cavern; a lake is the town\'s cistern or a brine pool)'],
	names: {
		men:		['words', 80, 'eighty or more men\'s given names of the town\'s culture, one word each, each different'],
		women:		['words', 80, 'eighty or more women\'s given names of the town\'s culture, one word each, each different'],
		families:	['pairs', 60, 'sixty or more family names of the town\'s culture, each a pair: [the man\'s form, the woman\'s form], the same twice where it doesn\'t change']
	}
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
	norms:		['list', 'exactly one norm per dimension, in this order: '+Canon.normDimensions.join('; ')+'. Each: "dimension: the stance; how strongly held; how enforced; what befalls one who breaks it"'],
	opinions:	['list', 'their opinion on each standing topic, in this order: '+Canon.opinionTopics.join('; ')+'. Each: "topic: the stance, a sentence"'],
	superstitions:	['list', 'eight or more superstitions everyone of them knows'],
	customs:	['list', 'customs: birth, coming of age, marriage, death and burial, hospitality, the rest day'],
	holidays:	['list', 'their feast and fast days, and what each marks'],
	sayings:	['list', 'eight or more proverbs and sayings'],
	oaths:		['list', 'oaths and curses'],
	address:	['list', 'forms of address: to a stranger, an elder, an office-holder, a priest, kin, a child'],
	language:	['text', 'their tongue: the real language it takes as its model for sounds and names (as the Flogue Story\'s dwarves take Romanian), and how it sounds to others'],
	names:		['list', 'twelve or more personal names, men\'s and women\'s, and how family names work'],
	lexicon:	['list', 'twelve or more of their own words, exact spellings: "word: what it means". Their measure, titles, foods, places, their god\'s name in their mouth'],
	speech:		['text', 'how they speak the common tongue: rhythm, favored words, what marks one of them; for writing their lines'],
	heroes:		['list', 'heroes they honor, and outcasts they shun'],
	mysteries:	['list', 'one or two mysteries the culture holds: a question a player could chase'],
	regard:		['list', 'how they regard each of the world\'s other cultures, by name, a sentence each']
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
	name:		['text', 'its name'],
	layer:		['text', 'its layer: the frozen surface, the inhabited deep, the wild and abandoned deep, the far deep'],
	summary:	['text', 'what it is, a sentence or two'],
	yields:		['text', 'what it gives, and what it lacks'],
	who:		['text', 'who lives there or goes there, and why'],
	dangers:	['text', 'what threatens there']
};

// The world of this game (canonWorld.js), generated inside Core Canon.md's bounds (Generation.md).
Canon.worldShape = {
	summary:	['text', 'Delkus in this game, a paragraph: what this game\'s world is like, now, in the Going-Under, and what makes it this game\'s'],
	ceiling:	['text', 'the tech ceiling of this game: the most any culture has reached (Generation.md), and who reached it'],
	history:	['list', 'eight to fourteen events, oldest first, each beginning with its age and a colon ("the Age of the Sun: ..."): the civilizations that rose and fell within the fixed ages, the Spearing as it struck here, the waves of refugees since'],
	lost:		['list', 'three to five lost civilizations known now only by their ruins: "name: who they were (people), in which age, what they left, how a ruin of theirs looks"'],
	powers:		['list', 'the deep powers that prey on the free: slavers, priesthoods, demon cults; "name: who, where, what they take"'],
	places:		['objects', Canon.placeShape, 8, 14],
	cultures:	['objects', Canon.cultureShape, 5, 8]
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
		if( type === 'fortune' && !Canon.fortunes.some( f => f.id === v ) ) errors.push(at+': one of '+Canon.fortunes.map( f => f.id ).join(', '));
		if( type === 'number' && (!Number.isInteger(v) || v < rest[1] || v > rest[2]) ) errors.push(at+': a whole number from '+rest[1]+' to '+rest[2]);
		if( type === 'pair' && (!Array.isArray(v) || v.length !== 2 || !v.every( x => typeof x === 'string' && /^[a-z'-]+$/i.test(x) )) ) errors.push(at+': two words, singular and plural');
		if( type === 'list' && (!Array.isArray(v) || !v.length || !v.every( x => typeof x === 'string' && x.trim() )) ) errors.push(at+': a list of texts');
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

// The town's canon: every part present and of its shape. Returns the errors.
Canon.validate = function(data) {
	if( !data || typeof data !== 'object' ) return ['the canon is an object'];
	let errors = Canon.check(data,Object.fromEntries( Object.entries(Canon.shape).filter( ([,v]) => Array.isArray(v) ) ),'town')
		.filter( e => !/: not a field$/.test(e) );
	Object.entries(Canon.shape).filter( ([,v]) => !Array.isArray(v) ).forEach( ([part,fields]) => errors.push( ...(data[part] ? Canon.check(data[part],fields,part) : [part+': missing']) ) );
	Object.keys(data).forEach( part => { if( !Canon.shape[part] ) errors.push(part+': not a part of the canon'); } );
	if( !errors.length && data.town.culture === data.town.newcomers ) errors.push('town.newcomers: a culture other than the town\'s own');
	return errors;
};

// The world's canon: its shape, and Core Canon.md's bounds that a machine can check.
Canon.validateWorld = function(data) {
	let errors = Canon.check(data,Canon.worldShape,'world');
	if( errors.length ) return errors;
	data.history.forEach( (h,i) => { if( !Canon.ages.some( a => h.toLowerCase().startsWith(a.toLowerCase()+':') ) ) errors.push('world.history['+i+']: begins with one of the fixed ages and a colon ('+Canon.ages.join(', ')+'), not "'+h.slice(0,40)+'"'); } );
	let ids = data.cultures.map( c => c.id );
	data.cultures.forEach( (c,i) => {
		if( ids.indexOf(c.id) !== i ) errors.push('world.cultures['+i+'].id: "'+c.id+'" used twice');
		errors.push( ...Canon.checkCulture( c, data.cultures.filter( o => o !== c ).map( o => o.name ), 'world.cultures['+i+'] ('+c.id+')' ) );
	});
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

// What a job and a kind of place are in this town (the sim keeps its own ids; models are given these).
Canon.trade = function(jobId) {
	let t = Canon.Data.trades[jobId];
	console.assert( t, 'Canon.trade: the town has no trade for the job "'+jobId+'" (canonData.js, trades)' );
	return t;
};
Canon.place = function(venueTypeId) {
	let t = Canon.Data.places[venueTypeId];
	console.assert( t, 'Canon.place: the town has no place for "'+venueTypeId+'" (canonData.js, places)' );
	return t;
};

Canon.Data = null;	// canonData.js sets it: the town
Canon.World = null;	// canonWorld.js sets it: the world of this game

return {
	Canon: Canon
}

});
