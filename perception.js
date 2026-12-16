Module.add( 'perception', ()=>{

// Perception and situation (Plan.md, phase 7). What a person senses passes through who they are.
//
// Two layers, the first Flogue's:
// 1. The senses: can it be sensed at all? Flogue's model and names (flogue/src/dataMonsters.js, SENSES;
//    entity.js, canTargetEntity and isHiddenEntity): sight by distance, and only where there is light,
//    except within dark vision (Sun Children, humans, have none); anything adjacent; smell of what stinks;
//    a thing's own light shows it from farther (Rules.noticeableLightRatio); sneaking shortens the
//    watcher's sight; the invisible is seen only by those who see invisible. In vox this layer is
//    vox's, before it sends a percept; here it is applied to the test scenes and the 2D town alike.
// 2. Attention: of what reaches the senses, what this person notices. Their perception (m21: notices,
//    misses) picks the cues they see; the rest only colours the feel of the place.
//
// A percept is one thing sensed, in the shape vox will send. Community makes them for its 2D town
// (Perception.sceneOf), and the test scenes (tests/perception/scenes.js) are written in the same shape:
//   {
//     id:        a person's or thing's id, when it is one (optional: a sound or a smell has none)
//     what:      'person' | 'creature' | 'thing' | 'sound' | 'smell' | 'air' | 'place'
//     text:      the plain words anyone would use: "a woman, at work", "a growl"
//     vague:     the words for a poor glimpse: "a shape" (optional: "something" when not given)
//     sense:     'sight' | 'hearing' | 'smell' | 'touch'
//     metres, direction ("ahead", "to the north", "below")
//     certainty: 0 to 1, how plain it is to the senses (1 in plain view, 0.3 half heard)
//     hidden:    true for what is seen only by someone who looks for it (a trap, a hand in a pocket)
//     cues:      [{ tag, text, weight }]: details that only those who notice the tag see
//                (Perception.tags; weight 2 is glaring, 1 ordinary)
//     gist:      { danger: 2 }: what it adds to the feel of the place for those who don't see its cues
//     sneak, light, stink, invisible: Flogue's (optional, for the few that have them): metres off the
//                watcher's sight; metres of its own light; true when it can be smelled adjacent; true
//   }
// A scene: { where, light: 'bright' | 'dim' | 'dark', percepts: [...] }.
//
// A person's perception (m21: notices, misses) picks what they see (Perception.perceive): the rogue
// counts the traps; the farmer sees none, and only feels that the place is wrong.

let Perception = {};

// The senses, by Flogue's names, in metres. Flogue's are in tiles (sight 6, dark vision 6, MaxVis 8 for
// the player) on a dungeon map; these are a town's. A unit of community's map (its unit circle, a small
// home) is taken as six metres: the map has no metres of its own.
Perception.senseDefaults = { sight: 60, darkVision: 0, hearing: 40, smell: 15, touch: 1.5, blind: false, invisible: false, xray: 0 };
Perception.adjacent = 1.5;			// Flogue: anything adjacent can be targeted, seen or not
Perception.lightRatio = 0.5;		// Flogue's Rules.noticeableLightRatio: a lit thing shows from half its light's reach
Perception.dimSight = 1/3;			// lamplight: Flogue's light is per tile, lit or not; a town scene is lit dimly all over
// A people's senses are fixed (Core Canon, "A people's body and senses are fixed"). Humans are Sun
// Children, with no dark vision (Flogue: isSunChild). Core Canon says dwarves see in very low light; the
// other Earth Children have dark vision because Flogue gives every non-Sun Child Rules.MONSTER_DARK_VISION,
// as far as its sight (6 tiles each); here half of daylight sight, since "very low light" is not daylight.
Perception.peopleSenses = { humans: {}, dwarves: { darkVision: 30 }, gnomes: { darkVision: 30 }, goblins: { darkVision: 30 }, kobolds: { darkVision: 30 }, ogres: { darkVision: 30 }, trolls: { darkVision: 30 } };
Perception.metresPerUnit = 6;

// The tags a notice (MindTables.notices, traitNotices) sees. Every notice the tables can roll must be
// here: checked when this loads.
Perception.noticeTags = {
	'weapons': ['weapon'], 'who is armed': ['armed','weapon'], 'nervous hands': ['nerves'],
	'tracks': ['track'], 'animals': ['beast'], 'the wind': ['wind'], 'the winds': ['wind'],
	'the soil and the sun\'s hours': ['soil','light'], 'loose rock': ['rock'], 'bad air': ['air'],
	'purses': ['purse'], 'what things are worth': ['worth','valuable'], 'who is buying': ['trade'],
	'workmanship': ['craft'], 'materials': ['material'],
	'illness': ['sickness'], 'wounds': ['wound'], 'how someone is breathing': ['breath','sickness'],
	'grief': ['grief'], 'guilt': ['guilt'], 'writing': ['writing'], 'what doesn\'t add up': ['oddity','lie'],
	'rank': ['rank'], 'manners': ['manners'], 'fine clothes': ['dress'],
	'moods': ['mood'], 'who is drinking too much': ['drink'], 'who gives': ['charity'], 'scraps': ['food'], 'the guard': ['guard'],
	'exits': ['exit'], 'threats': ['threat','trap'],
	'anything new': ['new'], 'who is with whom': ['company'], 'lies': ['lie'], 'danger': ['danger','threat'],
	'valuables': ['valuable'], 'glances between people': ['glance','company'], 'who is hurting': ['hurt','grief','wound']
};
// The tags a miss (MindTables.traitMisses) blinds them to. Two are special: 'details' lets through only
// the glaring cues (weight 2); 'faces' means they don't know people by sight, only their kin.
Perception.missTags = {
	'anything new': ['new'], 'details': '*details', 'danger': ['danger','threat','trap'],
	'their own mistakes': [],	// about themselves: no scene holds it
	'trouble brewing': ['threat','nerves','mood'], 'faces': '*faces',
	'good news': []				// news, not something sensed: knowledge's (phase 8)
};
Perception.tags = [...new Set( Object.values(Perception.noticeTags).flat() )];

// The feel of a place, from what someone sensed but didn't see the cues of. Two or more of a gist.
Perception.feel = {
	danger:	'something here is wrong: the skin prickles',
	wealth:	'there is money here, somewhere',
	misery:	'an unhappy place',
	death:	'death has been here',
	watched:'the feeling of being watched'
};
// Counted aloud when three or more are seen: "seven traps".
Perception.countable = { trap: 'traps', weapon: 'weapons', track: 'tracks', armed: 'armed people' };
Perception.numberWords = ['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];

// Loud: every notice and miss the tables can roll is known here, and every tag a scene may use.
Perception.checkTables = function() {
	let notices = [ ...Object.values(MindTables.notices).flat(), ...Object.values(MindTables.traitNotices) ];
	let missing = notices.filter( n => !Perception.noticeTags[n] );
	let missesMissing = Object.values(MindTables.traitMisses).filter( m => !Perception.missTags[m] && !Perception.noticeTags[m] );
	if( missing.length || missesMissing.length ) throw new Error( 'Perception: no tags for the notices '+JSON.stringify(missing)+' or the misses '+JSON.stringify(missesMissing)+' (MindTables, m21): add them to Perception.noticeTags or missTags' );
};
Perception.checkTables();

// Loud: a percept or scene in the shape above. Returns the errors.
Perception.checkScene = function(scene,where) {
	let errors = [];
	if( !scene || !Array.isArray(scene.percepts) ) return [where+': a scene has percepts'];
	if( !['bright','dim','dark'].includes(scene.light) ) errors.push(where+'.light: bright, dim or dark');
	scene.percepts.forEach( (p,i) => {
		let at = where+'.percepts['+i+']';
		if( !['person','creature','thing','sound','smell','air','place'].includes(p.what) ) errors.push(at+'.what: '+p.what);
		if( typeof p.text !== 'string' || !p.text ) errors.push(at+'.text');
		if( !['sight','hearing','smell','touch'].includes(p.sense) ) errors.push(at+'.sense: '+p.sense);
		if( !(p.metres >= 0) ) errors.push(at+'.metres');
		if( !(p.certainty > 0 && p.certainty <= 1) ) errors.push(at+'.certainty: above 0, up to 1');
		(p.cues || []).forEach( (c,j) => {
			if( !Perception.tags.includes(c.tag) ) errors.push(at+'.cues['+j+'].tag: no tag "'+c.tag+'" (Perception.tags)');
			if( typeof c.text !== 'string' || !c.text ) errors.push(at+'.cues['+j+'].text');
		});
		Object.keys(p.gist || {}).forEach( g => { if( !Perception.feel[g] ) errors.push(at+'.gist: no feel "'+g+'" (Perception.feel)'); } );
	});
	return errors;
};

// What a person looks for and is blind to, as tags; and their senses' reach, by their body.
Perception.lens = function(person) {
	let { notices, misses } = person.mind.perception;
	let see = new Set( notices.flatMap( n => Perception.noticeTags[n] ) );
	let blind = new Set(), details = false, faces = false;
	misses.forEach( m => {
		let tags = Perception.missTags[m] || Perception.noticeTags[m];
		if( tags === '*details' ) details = true;
		else if( tags === '*faces' ) faces = true;
		else tags.forEach( t => { if( !see.has(t) ) blind.add(t); } );	// what they look for by trade, they see whatever their temper
	});
	return { see, blind, missesDetails: details, missesFaces: faces, senses: Perception.senses(person) };
};

// A person's senses: their people's, then their body's (failing eyes halve sight; hard of hearing halves
// hearing). Everyone community makes is human for now: the sim has no people but the town's culture's.
Perception.senses = function(person) {
	let people = person.people || 'humans';	// optional: only humans live in community's towns yet
	if( !Perception.peopleSenses[people] ) throw new Error( 'Perception.senses: no senses for the people "'+people+'" (Perception.peopleSenses)' );
	let senses = Object.assign( {}, Perception.senseDefaults, Perception.peopleSenses[people] );
	let ailments = person.mind.body.ailments;
	if( ailments.includes('failing eyes') ) senses.sight *= 0.5;
	if( ailments.includes('hard of hearing') ) senses.hearing *= 0.5;
	return senses;
};

// Layer 1, Flogue's: how far off this percept can be sensed by these senses in this light (0: not at all).
// Anything adjacent is sensed (Flogue's d <= 1), so is anything that stinks within smell's reach.
Perception.reachFor = function(senses,p,light) {
	if( p.metres <= Perception.adjacent ) return Perception.adjacent;
	if( p.sense !== 'sight' ) return p.sense === 'smell' && p.stink ? Math.max( senses.smell, Perception.adjacent ) : senses[p.sense];
	if( senses.blind || (p.invisible && !senses.invisible) ) return 0;
	let sight = Math.max( 0, senses.sight - (p.sneak || 0) );	// sneak and light are optional: few percepts have them
	let lit = light === 'bright' ? sight : light === 'dim' ? sight*Perception.dimSight : 0;
	return Math.max( lit, Math.min( sight, senses.darkVision ), (p.light || 0)*Perception.lightRatio );
};

// Whether they know this person by sight: anyone they have a relationship with, and their household.
// Someone who misses faces knows only their own household.
function knows(person,lens,id) {
	if( !id || id === person.id ) return false;
	let other = person.community.personList.list.find( p => p.id === id );
	if( other && other.household && other.household === person.household ) return true;
	return !lens.missesFaces && !!person.mind.relationships[id];
}

// One person's view of a scene: what they see (with the details they notice), their impressions,
// and how much passed them by. Writes nothing: the context builder (phase 9) reads it.
Perception.perceive = function(person,scene) {
	let errors = Perception.checkScene(scene,'scene');
	if( errors.length ) throw new Error( 'Perception.perceive: '+errors.join('; ') );
	let lens = Perception.lens(person);
	let seen = [], unnoticed = 0, beyond = 0, gist = {}, counts = {};
	scene.percepts.forEach( p => {
		let far = Perception.reachFor(lens.senses,p,scene.light);
		if( !far || p.metres > far ) { beyond++; return; }
		let clarity = p.certainty * (1 - 0.5*p.metres/far);
		let looked = (p.cues || []).filter( c => lens.see.has(c.tag) && !lens.blind.has(c.tag) && (!lens.missesDetails || c.weight >= 2) );
		let felt = (p.cues || []).filter( c => !looked.includes(c) );
		if( p.hidden && !looked.length ) {
			unnoticed++;
			Object.entries(p.gist || {}).forEach( ([g,n]) => gist[g] = (gist[g] || 0) + n );
			return;
		}
		if( !p.hidden && clarity < 0.2 ) { unnoticed++; return; }
		let name = p.what === 'person' && knows(person,lens,p.id) ? person.community.world.verbs.name(p.id) : null;
		let text = clarity < 0.5 ? (p.vague || 'something') : name ? name+' ('+p.text+')' : p.text;	// vague is optional: most percepts are never glimpsed
		seen.push({ id: p.id || null, text, details: clarity < 0.5 ? looked.filter( c => c.weight >= 2 ).map( c => c.text ) : looked.map( c => c.text ), metres: p.metres, direction: p.direction, sense: p.sense });
		looked.forEach( c => counts[c.tag] = (counts[c.tag] || 0) + 1 );
		if( felt.length ) Object.entries(p.gist || {}).forEach( ([g,n]) => gist[g] = (gist[g] || 0) + n );
	});
	let impressions = [];
	Object.entries(counts).forEach( ([tag,n]) => { if( n >= 3 && Perception.countable[tag] ) impressions.push( (Perception.numberWords[n] || n)+' '+Perception.countable[tag] ); } );
	Object.entries(gist).forEach( ([g,n]) => {
		if( n < 2 ) return;
		if( g === 'danger' && ['danger','threat','trap'].every( t => lens.blind.has(t) ) ) return;	// the reckless feel no danger
		impressions.push( Perception.feel[g] );
	});
	return { seen, impressions, unnoticed, beyond };
};

// The view in words, as the context will carry it.
Perception.describe = function(view) {
	let lines = view.seen.map( s => '- '+s.text+', '+s.direction+(s.sense === 'sight' ? '' : ' ('+s.sense+')')+', '+Math.round(s.metres)+' m'+(s.details.length ? ': '+s.details.join('; ') : '') );
	if( view.impressions.length ) lines.push( 'Impressions: '+view.impressions.join('; ')+'.' );
	if( view.beyond ) lines.push( '('+view.beyond+' beyond their senses.)' );
	if( view.unnoticed ) lines.push( '('+view.unnoticed+' thing'+(view.unnoticed > 1 ? 's' : '')+' here passed them by.)' );
	return lines.join('\n');
};

// ---- Community's own scenes: percepts from the 2D town -------------------------------------------

Perception.compass = function(dx,dy) {
	let a = Math.atan2(-dy,dx) * 180/Math.PI;	// the map's y runs south
	return 'to the '+['east','north-east','north','north-west','west','south-west','south','south-east'][ (Math.round(a/45)+8) % 8 ];
};

// The venue or home around a position (the largest place holding it), or null outdoors.
function around(world,circle) {
	let inside = place => !place.isAtField && place.circle && Distance.within( circle.x-place.circle.x, circle.y-place.circle.y, place.circle.radius );	// the field is outdoors
	return world.town.householdList.find(inside) || world.town.venueList.find(inside) || null;	// the town's: a scene is in town, until vox's Areas
}

// The light where someone is. In town it is by the hour (the sun is hoisted at the dawn wind, about 6, and lowered at
// dusk, about 20); in a home it is lamplight, dim at any hour; venues lie under the sun, as the town does. Anywhere
// else it is the Area's own (world.areaHash, light), whoever stands there: the town's people following the traveller
// see by the place they are in.
Perception.lightAt = function(world,personId) {
	let hour = world.verbs.time().hour;
	let me = world.find(personId);
	let areaId = me.area || me.community.areaId;	// where they are: an Area they followed the traveller to, or their own settlement's
	if( areaId !== 'town' ) {
		let a = world.area(areaId);
		if( !a.light ) throw new Error( 'Perception.lightAt: '+a.name+'\'s light isn\'t known yet: its settlement\'s background gives it (tools/chat.js, background)' );
		return a.light;
	}
	if( world.town.householdList.list.includes( around(world,me.holder ? me.holder.circle : me.circle) ) ) return 'dim';
	return hour >= 7 && hour < 19 ? 'bright' : hour >= 6 && hour < 21 ? 'dim' : 'dark';
};

// What someone doing each activity (the verb doing's) looks like. Every activity must be here.
Perception.looksLike = { sleep: 'asleep', rise: 'getting up', eat: 'eating', work: 'at work', shop: 'shopping', visit: 'visiting', drink: 'drinking', rest: 'resting', play: 'playing', school: 'at lessons', pray: 'praying', beg: 'begging', perform: 'performing', errand: 'on an errand', idle: null };
// Marks seen on the body, by the tag that notices them: work's marks (MindTables.jobMarks) tell a maker
// the trade; scars and burns tell a healer of wounds. Other marks (a deep voice, a missing tooth) are
// for talk and the prose, not a glance.
Perception.markTag = m => /scar|cut|burn/.test(m) ? 'wound' : Object.values(MindTables.jobMarks).flat().includes(m) ? 'craft' : null;

// A person as others see them: plain words, and the cues on them.
function personPercept(world,p,metres,direction) {
	let v = world.verbs;
	let age = p.age, male = p.gender === 'M';
	let text = age < 3 ? 'a small child' : age < 13 ? (male ? 'a boy' : 'a girl') : age < 20 ? (male ? 'a young man' : 'a young woman') : age < 55 ? (male ? 'a man' : 'a woman') : (male ? 'an old man' : 'an old woman');
	let doing = v.doing(p.id).activity;
	if( !(doing in Perception.looksLike) ) throw new Error( 'Perception: no words for the activity "'+doing+'" (Perception.looksLike)' );
	if( Perception.looksLike[doing] ) text += ', '+Perception.looksLike[doing];
	let cues = [], gist = {};
	let groups = MindTables.jobGroups;
	let job = p.jobType.id;
	if( groups.soldiers.includes(job) ) cues.push( { tag: 'armed', text: 'armed', weight: 2 }, { tag: 'guard', text: 'of the watch', weight: 1 } );
	if( groups.gentry.includes(job) || groups.clergy.includes(job) || job === 'captain' ) cues.push( { tag: 'rank', text: 'carries themself as someone who matters', weight: 1 } );
	if( p.salt >= 100 ) { cues.push( { tag: 'purse', text: 'a heavy purse', weight: 1 }, { tag: 'valuable', text: 'carries salt worth taking', weight: 1 } ); gist.wealth = 1; }
	if( p.salt >= 300 ) cues.push( { tag: 'dress', text: 'good cloth, well kept', weight: 1 } );
	let mood = p.mind.mood;
	if( mood < 35 ) { cues.push( { tag: 'mood', text: 'miserable', weight: mood < 20 ? 2 : 1 }, { tag: 'hurt', text: 'something is hurting them', weight: 1 } ); gist.misery = 1; }
	else if( mood >= 75 ) cues.push( { tag: 'mood', text: 'in good spirits', weight: 1 } );
	p.mind.body.ailments.forEach( a => cues.push( { tag: /chest|eyes|hearing|sleeps/.test(a) ? 'sickness' : 'wound', text: a, weight: 1 } ) );
	p.mind.body.marks.forEach( m => { let tag = Perception.markTag(m); if( tag ) cues.push( { tag, text: m, weight: 1 } ); } );
	if( doing === 'drink' && v.time().hour >= 20 ) cues.push( { tag: 'drink', text: 'has had a few', weight: 1 } );
	return { id: p.id, what: 'person', text, sense: 'sight', metres, direction, certainty: 1, cues, gist };
}

// The scene around a person now: everyone and everything within sight, the place's sounds and smells.
Perception.sceneOf = function(world,personId) {
	let v = world.verbs;
	let me = world.find(personId);
	if( !me ) throw new Error( 'Perception.sceneOf: no one "'+personId+'"' );
	let light = Perception.lightAt(world,personId);
	let here = v.whereIs(personId);
	let unit = world.community.unitCircle.radius;
	let at = me.circle;
	let percepts = [];
	let far = Perception.reachFor( Perception.senses(me), { sense: 'sight', metres: Infinity }, light );
	let mine = around(world,at);
	// In sight: within sight's reach, and in the same room, the same venue or home, or both outdoors.
	// place: a building, which no verb places (whereIs knows people and things), so only where it stands counts.
	let near = (other,c,place = false) => {
		let metres = Math.hypot(c.x-at.x, c.y-at.y) / unit * Perception.metresPerUnit;
		let theirs = around(world,c);
		let together = (here && !place && v.whereIs(other) === here) || mine === theirs;
		return { metres, direction: metres < 0.5 ? 'right here' : Perception.compass(c.x-at.x, c.y-at.y), inSight: together && metres <= far };
	};
	world.community.personList.list.concat( world.player && world.player !== me ? [world.player] : [] ).forEach( p => {
		if( p === me || !p.isAlive || !p.circle || (p.community && !p.mind) ) return;
		let n = near(p.id,p.circle);
		if( !n.inSight ) return;
		if( p === world.player ) percepts.push( { id: 'player', what: 'person', text: 'a stranger', sense: 'sight', metres: n.metres, direction: n.direction, certainty: 1, cues: [ { tag: 'new', text: 'not from here', weight: 2 }, { tag: 'armed', text: 'armed', weight: 1 } ], gist: {} } );
		else percepts.push( personPercept(world,p,n.metres,n.direction) );
	});
	world.itemList.list.forEach( item => {
		if( item.holder || item.area ) return;	// a carried thing is on its holder: phase 8 says who knows of it; one beyond town isn't here
		// A thing is called by its name, or by its id (dobromirRing: "a dobromir ring") when it has none.
		let n = near(item.id,item.circle);
		if( n.inSight ) percepts.push( { id: item.id, what: 'thing', text: item.name || 'a '+item.id.replace(/([A-Z])/g,' $1').toLowerCase(), sense: 'sight', metres: n.metres, direction: n.direction, certainty: 0.8, cues: [ { tag: 'new', text: 'it wasn\'t here before', weight: 1 } ], gist: {} } );
	});
	// Buildings no one lives in, seen from outdoors or the same venue: why they stand empty is the
	// town's knowledge (phase 8), not something seen.
	world.community.derelictList.list.forEach( d => {
		let n = near(d.id,d.circle,true);
		if( n.inSight ) percepts.push( { id: d.id, what: 'place', text: d.text.title, sense: 'sight', metres: n.metres, direction: n.direction, certainty: 1, cues: [], gist: d.structure.state === 'empty' ? {} : { misery: 1 } } );
	});
	let hour = v.time().hour;
	if( hour >= 21 || hour < 6 ) percepts.push( { what: 'sound', text: 'the Squall, moaning down the old shaft', sense: 'hearing', metres: 30, direction: 'above', certainty: 1, cues: [ { tag: 'wind', text: 'it is stronger than last night; the lamps will gutter', weight: 1 } ], gist: {} } );
	else if( hour >= 6 && hour < 7 ) percepts.push( { what: 'air', text: 'the dawn wind, cold on the face', sense: 'touch', metres: 0, direction: 'around', certainty: 1, cues: [ { tag: 'wind', text: 'the winch will be hoisting the sun soon', weight: 1 } ], gist: {} } );
	return { where: here ? Perception.placeWords(world,here) : 'outdoors', light, percepts };
};

// A place in words: a venue by its name and what it is in this town (canonData.js), a home by its
// household's title, a quest's room (a site) by its words.
// community: where the place is (a settlement beyond town); the town's when not given.
Perception.placeWords = function(world,id,community = world.town) {
	let venue = community.venueList.find( x => x.id === id );	// the town's places: a scene is in town, until vox's Areas
	if( venue ) return venue.text.name+', '+Canon.place(venue.type.id,community.cultureId);
	let home = community.householdList.find( x => x.id === id );
	if( home ) return home.text.title+' home'+(home.structure.state === 'kept' ? '' : ', '+Household.buildingStates[home.structure.state].words);
	let site = world.siteList.find( x => x.id === id );
	if( site ) return site.words;
	throw new Error( 'Perception.placeWords: no venue, home or site "'+id+'"' );
};

return { Perception };

});
