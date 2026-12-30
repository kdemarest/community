Module.add( 'canon', ()=>{

// Looking things up in the canon (data/canonShapes.js says what it is): a culture, a faction or an Outland by its id, a place's
// hub, a town's words for a trade or a workplace, its fortune, its people's Mix, and the index of every id.

// Three Legacies or professions, drawn at random from both (Ken, 11 Dec 2026: "pick a random three and
// make sure that they are informing World generation"). rand() gives 0 to 1.
Canon.drawGuilds = function(rand) {
	let pool = Object.keys(Legacies).concat(Canon.professions), out = [];
	while( out.length < 3 ) { let x = pool[Math.floor( rand()*pool.length )]; if( !out.includes(x) ) out.push(x); }
	return out;
};

// Each foe's kind against vox's entities (natures: tools/vox.js natures, so only in Node: tools/canon.js as it writes,
// tests/checks/placed.js): one vox has, of the people its culture is, or of none for one with no mind.
// One new to the world (newKind; plan-new-creatures.md) is a text of the game's own form, which reads(text), vox's own
// reader (tools/vox.js abilities), says what it brings: that one creature, by the name the foe's kind is, like one vox has, whose
// people it is of.
// And a people who live somewhere away from the town's own place, for that is where one made comes from (VisitorKinds.origins).
// A faction lives at its places (Canon.factionShape), a culture where a place's who names it.
Canon.livesAt = (place,culture) => culture.places ? culture.places.includes( place.id ) : place.who.includes( culture.name.replace(/^the /i,'') );

// The cultures living away from the town's place, and every faction (sketched or whole: { id, name, people, places... }),
// which is never the town's own, wherever it holds (the Deep Hulls' island in the town's own lake).
Canon.culturesAway = town => Canon.World.cultures.filter( c => Canon.World.places.some( p => p.name !== town.place && p.who && Canon.livesAt(p,c) ) ).concat( Canon.World.factions );

// A hub's kind, as a row of Canon.hubKinds: its own, or for a new kind (vc1) the place's words and its letsOnto.
Canon.hubKind = function(place) {
	if( place.areaKind !== 'hub' ) throw new Error( 'Canon.hubKind: '+place.id+' is no hub' );
	return Canon.hubKinds[place.hubKind] || { vox: false, text: place.hubKind, letsOnto: place.letsOnto.split(/\s*,\s*/).filter( Boolean ) };
};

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

// An office as words: its name, what it does, who holds it and how one comes to (name: the holder's name; null: no one holds it now).
Canon.officeText = function(o,name) {
	let ended = text => /[.!?]$/.test(text) ? text : text+'.';	// some are written as sentences, some as phrases
	return o.office+': '+ended(o.what)+' '+(name ? name+' holds it.' : 'No one holds it now.')+' How one comes to it: '+ended(o.how);
};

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
	Object.entries(Legacies).forEach( ([id,gist]) => put( 'legacies', { id, name: id, text: gist.text, refs: [] } ) );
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
	out.legacies = Object.keys(Legacies);
	out.professions = Canon.professions.slice();
	return out;
};

Canon.fixedIdsText = () => Object.entries(Canon.fixedIds()).map( ([list,ids]) => list+': '+ids.join(', ') ).join('\n');

// The peoples who have factions in this world: the hostile ones, and those of the peoples no culture of it is of.
Canon.factionPeoples = world => Canon.hostilePeoples.concat( Canon.peoples.filter( p => !world.cultures.some( c => c.people === p ) ) );

// The Areas that open off a hub, for vox to set at its gates (vox, 12 Dec 2026: "which areas open off a given
// place"): the world's places off it, the home settlement if its place is this hub (it opens off its place), and its quests' new Areas off it, named
// by their stories. Each { id, name, kind, from: 'world' | 'home' | 'quest' }; kind is free words (vox maps it).
Canon.areasOff = function(hubId) {
	let hub = Canon.World.places.find( p => p.id === hubId );
	if( !hub || hub.areaKind !== 'hub' ) throw new Error( 'Canon.areasOff: "'+hubId+'" is no hub of the world' );
	let out = Canon.World.places.filter( p => p.hub === hubId ).map( p => ({ id: p.id, name: p.name, kind: p.areaKind, from: 'world' }) );
	if( !Canon.Data ) return out;	// the world alone, before any town is written (tools/canon.js, kit.js)
	let home = Canon.World.places.find( p => p.name === Canon.Data.town.place );
	if( home === hub ) out.push({ id: Canon.homeAreaId(Canon.Data.settlement.name), name: Canon.Data.settlement.name, kind: 'town', from: 'home' });
	if( Canon.Data.quests ) Canon.Data.quests.cards.forEach( (c,i) => c.away.filter( a => a.kind === null && a.hub === hubId ).forEach( a => {
		let st = Canon.Data.quests.stories[i].areas.find( x => x.area === a.area );
		if( !st ) throw new Error( 'Canon.areasOff: card '+(i+1)+'\'s story doesn\'t name its new Area '+a.area );
		out.push({ id: a.area, name: st.name, kind: st.kind, from: 'quest' });
	}) );
	return out;
};

// The hub a place is in or is: itself for a hub, its hub for an Area, else null (none suits yet).
Canon.hubOf = function(place) {
	return place.areaKind === 'hub' ? place : place.hub ? Canon.World.places.find( r => r.id === place.hub ) : null;
};

// One part as text, for a prompt (c3 world and hub, c4 culture, c5 settlement).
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
// cultureId: a settlement's of another culture (its cultureId: the Areas plan, step 5), the town's when not given.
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

// The home settlement's Area id, from its name (Ken, 22 Dec 2026, tw3): "the Ebbing Mere" is ebbingMereSettlement. Its
// name may be a world place's too (the hub it lies in, here), so the id says it is the settlement.
Canon.homeAreaId = function(name) {
	let words = name.replace(/^(the|an?) /i,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^A-Za-z0-9]+/).filter( w => w );
	if( !words.length ) throw new Error( 'Canon.homeAreaId: no words in the settlement\'s name "'+name+'"' );
	return words.map( (w,i) => i ? w[0].toUpperCase()+w.slice(1) : w[0].toLowerCase()+w.slice(1) ).join('')+'Settlement';
};

return {};

});
