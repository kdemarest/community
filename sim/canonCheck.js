Module.add( 'canonCheck', ()=>{

// Checks a world and a town against their shapes (data/canonShapes.js), as they load and as the AI writes them, and tells an AI a
// shape in words (Canon.describe). Each check returns what is wrong, a line each: [] for nothing.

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

// The town's canon: every part present and of its shape. Returns the errors. (Cards.checkTown checks its stories against its cards too.)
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
	data.guilds.forEach( (g,i) => { if( !Legacies[g.from] && !Canon.professions.includes(g.from) ) errors.push('world.guilds['+i+'].from: a Legacy or profession (canon.js), not "'+g.from+'"'); } );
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

// Each place is an Area: a hub has a kind of hub and opens off nothing; any other names the hub it
// opens off, a hub of the world, or nothing when none suits yet.
Canon.checkAreas = function(places) {
	let errors = [];
	places.forEach( (p,i) => {
		let at = 'world.places['+i+'] ('+p.id+')';
		if( p.areaKind === 'hub' ) {
			if( typeof p.hubKind !== 'string' || !p.hubKind.trim() ) errors.push(at+'.hubKind: a hub has one, of '+Object.keys(Canon.hubKinds).join(', ')+', or a new kind in a few words');
			else if( Canon.hubKinds[p.hubKind] ? p.letsOnto !== undefined : !p.letsOnto ) errors.push(at+'.letsOnto: '+(Canon.hubKinds[p.hubKind] ? 'only a hub of a new kind says it; a '+p.hubKind+' lets onto what Canon.hubKinds says' : 'a hub of a new kind ("'+p.hubKind+'") says the kinds of Area that open off it'));
			if( p.hub !== undefined ) errors.push(at+'.hub: a hub opens off nothing');
		} else {
			if( p.hubKind !== undefined ) errors.push(at+'.hubKind: only a hub has one');
			if( p.letsOnto !== undefined ) errors.push(at+'.letsOnto: only a hub has one');
			if( p.hub !== undefined && !places.some( r => r.id === p.hub && r.areaKind === 'hub' ) ) errors.push(at+'.hub: "'+p.hub+'" is no hub of the world');
		}
	});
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

return {};

});
