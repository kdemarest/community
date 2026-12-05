Module.add('canon',function() {

// The canon (Plan.md, phase 6; the c-list's c3 world, c4 culture, c5 settlement): what every mind
// shares, written once by the author model and checked here when it loads. It has two layers:
//
// - The world of this game (Canon.World, canonWorld.js, written by node tools/world.js; Generation.md):
//   Delkus as this game has it, generated inside vox's fixed bedrock (/sdcard/dev/vox/guidance/World.md:
//   the Spearing of the Sun, the gods, the ages, the lineages, mana, the winds, the scarcities). Its
//   cultures, its history within the fixed ages, its lost civilizations, its places.
// - The town (Canon.Data, canonData.js, written by node tools/canon.js): one town, its region, its
//   culture, its settlement. Still Kettlewater, a surface town from before Delkus (Ken, 5 Dec 2026:
//   "wait on the town itself"); it will be regenerated from one of the world's cultures.

let Canon = {};

// Each field: its type, and what it is, for the author model and for anyone reading. Types:
// 'text'; 'list' of texts; 'pair' of words; 'map' of the keys Canon.mapKeys gives to texts;
// ['objects', shape, min, max]: a list of objects, each of the shape given.
Canon.shape = {
	world: {
		name:		['text', 'the world\'s name, as its people say it'],
		summary:	['text', 'the world in a paragraph: what kind of place it is'],
		history:	['list', 'four to six ages or great events, oldest first, a sentence each'],
		magic:		['text', 'what magic is, how rare, how people regard it'],
		faith:		['text', 'the faith most here keep: its gods or powers, its priests, what it asks']
	},
	region: {
		name:		['text', 'the region the town is in'],
		land:		['text', 'its land and climate, its seasons'],
		neighbors:	['list', 'the peoples and places around it, and how they get along'],
		dangers:	['list', 'what threatens travelers and towns here']
	},
	culture: {
		people:		['text', 'what the people of the town call themselves'],
		coin:		['pair', 'the one coin\'s name, singular and plural: ["tallet", "tallets"]. One coin, with a name of its own (Ken, 5 Dec 2026): the sim counts whole coins'],
		money:		['text', 'the coin and what things cost in it: a day\'s wage, a meal, a bed, a knife, a cow'],
		units:		['text', 'how they measure distance, weight and time'],
		calendar:	['text', 'the days of the week (seven, the seventh a rest day), the months or seasons, the feast days'],
		address:	['list', 'forms of address: to a stranger, an elder, a noble, a priest, kin, a child'],
		greetings:	['list', 'greetings and farewells'],
		oaths:		['list', 'oaths and curses'],
		sayings:	['list', 'proverbs and sayings, eight or more'],
		taboos:		['list', 'what is not done'],
		customs:	['list', 'customs: birth, marriage, death, hospitality, the rest day'],
		food:		['list', 'what they eat and drink'],
		speech:		['text', 'how people here talk: rhythm, words they favor, what marks a local; for writing their lines']
	},
	settlement: {
		name:		['text', 'the town\'s name'],
		summary:	['text', 'the town in a paragraph: what it lives by, how it looks'],
		history:	['list', 'its founding and what has happened since, oldest first'],
		landmarks:	['list', 'places everyone knows'],
		troubles:	['list', 'what worries the town now'],
		rumors:		['list', 'what people whisper']
	}
};

// The fixed ages (World.md, The ages): every history entry names one.
Canon.ages = ['the Making', 'the Age of the Moon', 'the Moonfall', 'the Age of the Sun', 'the Spearing', 'the Going-Under'];

// The peoples a culture may belong to (World.md, Peoples: the bodies are fixed). No Ilargians: elves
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
	people:		['text', 'their people, one of: '+Canon.peoples.join(', ')+'. They keep that people\'s fixed body (World.md, Peoples)'],
	home:		['text', 'where they live now, among the world\'s places, and where their forebears came from'],
	gods:		['text', 'their faith: their people\'s Elder God first (World.md, The gods), how they bend the rest of the pantheon (one god, a few, or a tinted many), their priests and rites, what it asks'],
	spearing:	['text', 'what they believe about the Spearing of the Sun, true or not, and what they think should be done'],
	government:	['text', 'who rules and how, and how one comes to hold an office'],
	family:		['text', 'households, marriage, children, the old'],
	tech:		['text', 'their tools and works, under the world\'s ceiling: what powers them (muscle, oil, gas, vents, water, steam), what they make, what they refuse'],
	light:		['text', 'their light, on the world\'s ladder of light (Generation.md), and what light means to them'],
	food:		['text', 'what they eat and grow: fish first where there is water; fungus; the rare lit crops; what they keep (chickens, cave beasts); what is rare'],
	measure:	['pair', 'their measure of salt, singular and plural, e.g. ["grain", "grains"]. Salt is money (World.md); the sim counts whole measures'],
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

// One place of the world (World.md, Places: the layers).
Canon.placeShape = {
	name:		['text', 'its name'],
	layer:		['text', 'its layer: the frozen surface, the inhabited deep, the wild and abandoned deep, the far deep'],
	summary:	['text', 'what it is, a sentence or two'],
	yields:		['text', 'what it gives, and what it lacks'],
	who:		['text', 'who lives there or goes there, and why'],
	dangers:	['text', 'what threatens there']
};

// The world of this game (canonWorld.js), generated inside World.md's bounds (Generation.md).
Canon.worldShape = {
	summary:	['text', 'Delkus in this game, a paragraph: what this game\'s world is like, now, in the Going-Under, and what makes it this game\'s'],
	ceiling:	['text', 'the tech ceiling of this game: the most any culture has reached (Generation.md), and who reached it'],
	history:	['list', 'eight to fourteen events, oldest first, each beginning with its age and a colon ("the Age of the Sun: ..."): the civilizations that rose and fell within the fixed ages, the Spearing as it struck here, the waves of refugees since'],
	lost:		['list', 'three to five lost civilizations known now only by their ruins: "name: who they were (people), in which age, what they left, how a ruin of theirs looks"'],
	powers:		['list', 'the deep powers that prey on the free: slavers, priesthoods, demon cults; "name: who, where, what they take"'],
	places:		['objects', Canon.placeShape, 8, 14],
	cultures:	['objects', Canon.cultureShape, 5, 8]
};

// The keys a 'map' field must have (none yet: the town's trades and places will).
Canon.mapKeys = {};

// Checks data against a shape; returns the errors, each naming where.
Canon.check = function(data,shape,where) {
	let errors = [];
	if( !data || typeof data !== 'object' || Array.isArray(data) ) return [where+': an object'];
	Object.entries(shape).forEach( ([key,[type,...rest]]) => {
		let v = data[key];
		let at = where+'.'+key;
		if( type === 'text' && (typeof v !== 'string' || !v.trim()) ) errors.push(at+': a text');
		if( type === 'pair' && (!Array.isArray(v) || v.length !== 2 || !v.every( x => typeof x === 'string' && /^[a-z'-]+$/i.test(x) )) ) errors.push(at+': two words, singular and plural');
		if( type === 'list' && (!Array.isArray(v) || !v.length || !v.every( x => typeof x === 'string' && x.trim() )) ) errors.push(at+': a list of texts');
		if( type === 'map' ) {
			if( !v || typeof v !== 'object' || Array.isArray(v) ) { errors.push(at+': an object of texts'); return; }
			let want = Canon.mapKeys[key]();
			want.forEach( k => { if( typeof v[k] !== 'string' || !v[k].trim() ) errors.push(at+'.'+k+': missing (the sim has it)'); } );
			Object.keys(v).forEach( k => { if( !want.includes(k) ) errors.push(at+'.'+k+': the sim has no such key'); } );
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
	let errors = [];
	Object.entries(Canon.shape).forEach( ([part,fields]) => errors.push( ...(data[part] ? Canon.check(data[part],fields,part) : [part+': missing']) ) );
	Object.keys(data).forEach( part => { if( !Canon.shape[part] ) errors.push(part+': not a part of the canon'); } );
	return errors;
};

// The world's canon: its shape, and World.md's bounds that a machine can check.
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
	// Elves live only on the moon (World.md): no culture of the world is theirs, and none lives among them.
	if( /\belf\b/i.test(c.people) ) errors.push(at+'.people: no elves in the world\'s towns (World.md)');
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

// An amount in the canon's coin: "1 tallet", "10 tallets". The sim counts whole coins (verbs: gold, pay).
// It becomes salt in the culture's measure when the town is regenerated (World.md: salt is money).
Canon.coins = function(n) {
	console.assert( Canon.Data, 'Canon.coins: no canon loaded (canonData.js)' );
	console.assert( Number.isInteger(n), 'Canon.coins: a whole number of coins, not '+n );
	let [one,many] = Canon.Data.culture.coin;
	return n+' '+(n === 1 ? one : many);
};

Canon.Data = null;	// canonData.js sets it: the town
Canon.World = null;	// canonWorld.js sets it: the world of this game

return {
	Canon: Canon
}

});
