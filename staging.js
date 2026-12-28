Module.add( 'staging', ()=>{

// The register (Staging.md): what the world has promised, by uid: a quest's Areas, its people and groups, its things,
// a happening to come. Only what was promised has a record; the mundane live in the sim alone. A record is staged
// (a promise: what it is, where, and why) until it is made real, and then points at the sim's object, which keeps its
// own where from then on (where is kept once, by whichever holds the thing now).
//
//   Staging.stage(world, { id, type, what, where, why })   a new promise; returns its record, real already if it is
//                                                           where the traveller is (one code path: staged, then made real)
//   Staging.near(world, rec)                                whether it is where the traveller is now (world.currentArea)
//   Staging.enter(world, areaId)                            the traveller has come: what is staged there is made real
//   Staging.madeReal(world, id, real)                       it is real now: the sim's object (a group: true, vox's)
//   Staging.record(world, id)                               its record; throws if nothing was promised by that id
//   Staging.where(world, id)                                { area } or { holder }: where it is now
//   Staging.moveRefusal(world, rec, holder, area)           why it can't move there, or null (the verb move)
//   Staging.move(world, rec, holder, area)                  a change of parent: its record's, or the real thing's own
//   Staging.foesIn(world, areaId)                           the groups there to be met or fought, none killed
//   Staging.groupOf(world, p)                               the group a person steps forward for, or null
//   Staging.speaker(world, rec)                             one of a group with minds steps forward: a real person from then on
//   Staging.fate(world, id)                                 how a person or a group stands: 'killed', 'subdued' or null; a thing: 'destroyed' or null
//   Staging.foughtTo(world, e, outcome, by)                 a fight's outcome kept (the verb fight)
//   Staging.fell(world, e, { why, area, left, byTraveller }) a death kept: a person's, or one of a group's (a fight's, or a report's: reports.js)
//   Staging.died(world, p)                                  the things promised that p carried lie where p fell (World.kill)
//   Staging.staged(world, areaId)                           what the game reads of what was promised in an Area, met or not (the verb staged)
//   Staging.kindWords(kind)                                 a kind of creature as people read it: "salt crab", never "saltCrab@f4apower"
//
// A record: { id, type, what, where: { area, at?, by?, on? } | { holder } (staged only; null once real), why: { card } | { by },
// real: null | the object | true }; a group's also fate ('killed', 'subdued' or null), speaker (the id of the one
// who stepped forward, or null), left (how many of it still live, once the game has told a death of it: vox alone counts them;
// else null), felled (whether the traveller killed any of it) and death (how the last of it died, in words; null till then).
// A foe (s8), in any Area, whoever else is there (Sim.addStoryAreas): a person, or a group (many, or one with no mind)
// whose what also says its name, its role in its card, newKind (a creature new to the world, which this one is: its text, in the
// game's own form, or null; its kind is then the name it has there, @, and this record's id; plan-new-creatures.md), what they want (told to them alone; one with wants takes a stranger
// for trouble: Staging.foeAttitude) and a difficulty. A thing's what may also say dropped (its holder sets it down when it is made
// real: it lies where they stand); its holder may be a person promised, not met yet. A person's
// where may say, for a thing lying in an Area, the place it lies at (at: the id of a building of the Area's settlement, or
// of a site in one; Where.placeIn) and what it lies by, in words (by: "the shut room's door frame"; Ken, 22 Dec 2026: "at
// the work place of Bob, beside his smelter"), or the id of a spot or thing there (sp3); and what it is on (on: one of
// Where.surfaces: the roof, a wall indoors...; sp2). A person set down where no one lives may say at and on too (sp5). A person's
// what is the verb makePerson's call (visitors.js, Visitors.checkCall): who, job, culture, entity, people, secret
// (theirs, given by the step that made them, put in their mind when they are met) and hold (the card keeping them).

let Staging = {};

// What a record of each type must say it is (Staging.md, "The register"); a thing alone may be with someone.
Staging.types = {
	area:      { what: ['name','kind'] },
	person:    { what: ['who'] },
	group:     { what: ['name','who','kind','difficulty'] },	// what.culture: the people they are of, if they have minds
	thing:     { what: ['name'], held: true },
	happening: { what: ['text','trigger'] }
};
// How hard a fight is, relative to the traveller as they are when they come (Staging.md, Decided 1).
Staging.difficulties = ['easy','fair','hard','deadly'];

Staging.stage = function(world,rec) {
	let fail = why => { throw new Error( 'Staging.stage: '+(rec && rec.id ? rec.id+': ' : '')+why ); };
	if( !rec || typeof rec.id !== 'string' || !/^[a-zA-Z][A-Za-z0-9_.-]*$/.test(rec.id) ) fail( 'a promise has an id, a word' );
	if( world.register[rec.id] ) fail( 'something was promised by that id already' );
	if( world.find(rec.id) ) fail( 'something real has that id already (an id is never reused)' );
	let t = Staging.types[rec.type];
	if( !t ) fail( 'no type "'+rec.type+'" (the types: '+Object.keys(Staging.types).join(', ')+')' );
	if( !rec.what || t.what.some( k => !rec.what[k] ) ) fail( 'a '+rec.type+' says what it is: '+t.what.join(', ') );
	let kind = rec.type === 'person' ? rec.what.entity : rec.what.kind;
	if( rec.what.newKind && !(typeof kind === 'string' && kind.split('@')[1] === rec.id && /^[\w-]+$/.test(rec.id)) ) fail( 'a creature new to the world is its own: its kind is the name its text gives it, @ and '+rec.id+' (an id with no dot, which vox\'s owners may not have), not '+JSON.stringify(kind) );
	if( rec.type === 'group' && !Staging.difficulties.includes(rec.what.difficulty) ) fail( 'a group\'s difficulty is one of '+Staging.difficulties.join(', ') );
	if( rec.what.difficulty && !Staging.difficulties.includes(rec.what.difficulty) ) fail( 'a difficulty is one of '+Staging.difficulties.join(', ') );
	let w = rec.where;
	if( !w || !!w.area === !!w.holder ) fail( 'where it is: { area } or { holder }, one of them' );
	if( w.holder && !t.held ) fail( 'only a thing is with someone; a '+rec.type+' is in an Area' );
	if( w.holder && !world.find(w.holder) && !(world.register[w.holder] && world.register[w.holder].type === 'person') ) fail( 'no one "'+w.holder+'", real or promised, to hold it' );
	if( w.area ) world.area(w.area);	// throws, naming the Areas, if there's none
	if( (w.at || w.by || w.on) && !w.area ) fail( 'at, by and on say where in its Area: a thing with someone is where they are' );
	if( rec.type === 'group' && (w.at || w.by || w.on) ) fail( 'a group is in its Area, where vox sets it: at, by and on are for a thing or a person' );
	if( rec.type === 'person' && w.by ) fail( 'by is for a thing: a person is at a place, on something' );
	if( rec.type === 'person' && (w.at || w.on) && (world.area(w.area).settlement || world.communityHash[w.area]) ) fail( 'at and on are for one set down where no one lives: in a settlement, where someone is comes from their day' );
	if( w.at ) Where.placeIn( world, w.area, w.at );	// throws, naming the Area's places, if it has no such one
	if( w.by !== undefined && w.by !== null && Where.byRefusal(world,w.area,w.by) ) fail( Where.byRefusal(world,w.area,w.by) );
	if( w.on !== undefined && w.on !== null && Where.onRefusal(w.on) ) fail( Where.onRefusal(w.on) );
	if( rec.what.dropped && !w.holder ) fail( 'dropped: set down by its holder, so it has one' );
	if( rec.what.words !== undefined && (rec.type !== 'thing' || typeof rec.what.words !== 'string' || !rec.what.words.trim()) ) fail( 'words: what is written on a thing, in words' );
	if( w.holder && Where.fixture(world,rec.what.kind) ) fail( 'a '+rec.what.kind+' is a fixture: it stands in an Area, never with someone (at3)' );
	let y = rec.why;
	if( !y || (Number.isInteger(y.card) ? !world.cards || !world.cards[y.card] : typeof y.by !== 'string' || !y.by) ) fail( 'why it exists: { card } (a quest card\'s index) or { by } (the world activity that made it)' );
	let record = { id: rec.id, type: rec.type, what: Object.assign( {}, rec.what ), where: Object.assign( {}, w ), why: Object.assign( {}, y ), real: null };
	if( record.type === 'group' ) Object.assign( record, { fate: null, speaker: null, left: null, felled: false, death: null } );
	world.register[rec.id] = record;
	if( record.type !== 'group' && Staging.near(world,record) ) Staging.realize(world,record);	// a group, when vox makes it
	return record;
};

// Whether it is where the traveller is now: staged into their Area, or with someone who is there (World.areaOf).
Staging.near = function(world,rec) {
	let w = rec.where;
	if( w.area ) return w.area === world.currentArea;
	let promised = world.register[w.holder];
	if( promised && !promised.real ) return Staging.near(world,promised);	// with someone promised: near where they are
	let holder = world.find(w.holder);
	if( !holder ) throw new Error( 'Staging.near: '+rec.id+' is with "'+w.holder+'", who is no one' );
	return world.areaOf(holder) === world.currentArea;
};

// Made real now, as it was promised, seeded by its id so it comes out the same whenever it happens.
// A thing (Staging.makeThing): carried by its holder, made real first if promised (and set down by them, if
// dropped), or lying in its Area. A person (Staging.md, s7; visitors.js): in the home settlement, a visitor come for a
// quest; in another settlement, one come to stay, of its people from then on (Visitors.settle); where no one lives, placed
// there (Visitors.place). A group is vox's to make real: loud here.
Staging.realize = function(world,rec) {
	if( rec.real ) throw new Error( 'Staging.realize: '+rec.id+' is real already' );
	let w = rec.where;
	if( rec.type === 'thing' ) {
		let promised = w.holder && world.register[w.holder];
		if( promised && !promised.real ) Staging.realize(world,promised);	// parents first
		let t = Staging.makeThing( world, rec.id, rec.what.name, w.holder ? world.find(w.holder) : null, w.area || null, rec.what.kind || null );
		if( w.at ) t.at = Where.placeIn( world, w.area, w.at );
		t.by = w.by || null;
		t.on = w.on || null;
		if( rec.what.dropped ) world.verbs.drop( w.holder, rec.id );
		return Staging.madeReal(world,rec.id,world.find(rec.id));
	}
	if( rec.type !== 'person' ) throw new Error( 'Staging.realize: '+rec.id+' is a '+rec.type+' where the traveller is, and making '+(rec.type === 'group' ? 'a group real is vox\'s' : 'one real isn\'t built') );
	let x = rec.what, seed = world.sim.seed;
	let call = { id: rec.id, who: x.who, job: x.job || null, secret: x.secret || null, culture: x.culture || null, entity: x.entity || null, people: x.people || null, hold: Number.isInteger(x.hold) ? x.hold : null };
	let community = world.communityHash[w.area];
	if( !community && world.area(w.area).settlement ) throw new Error( 'Staging.realize: '+rec.id+' is promised in '+w.area+', whose settlement isn\'t built yet: the Area is made real first (Sim.travel)' );
	let p;
	// A foe (one with wants) is set down in the Area whoever lives there: never one of the settlement's, nor given its work.
	if( !community || x.wants && community !== world.home ) {
		p = Visitors.place( world, w.area, call, seed );
		if( w.at ) p.at = Where.placeIn( world, w.area, w.at );	// set down at a spot, on something (sp5): only where no one lives
		p.on = w.on || null;
	}
	else {
		p = Visitors.call( world, community, call, seed );
		if( !p ) throw new Error( 'Staging.realize: '+rec.id+' can\'t come to '+w.area+': nowhere to sleep there' );
		if( community !== world.home ) Visitors.settle( world, community, p );	// of its people, not a visitor dropped in (u2)
	}
	if( x.wants ) world.verbs.feel( p.id, world.player.id, Staging.foeAttitude, 'a stranger who comes here is likely trouble' );
	return Staging.madeReal(world,rec.id,p);
};

// What a foe feels about the traveller before a word is said (Ken, 20 Dec 2026, d1: "enemies likely make some assumptions
// about your intent"): -3 on the meter (Influence.attitude), two steps from fighting.
Staging.foeAttitude = -30;

// The groups in an Area, not killed: to fight, and to talk with (one with minds by its speaker, any once subdued).
Staging.foesIn = (world,areaId) => Object.values(world.register).filter( r => r.type === 'group' && !r.real && r.fate !== 'killed' && r.where.area === areaId );
Staging.groupOf = function(world,p) {
	let r = world.register[p.id];
	return r && r.what.of ? Staging.record(world,r.what.of) : null;
};
// One of a group with minds steps forward to talk (Ken, 20 Dec 2026): made once, a real person from then on, the group's
// still: fighting them is fighting it.
Staging.speaker = function(world,rec) {
	if( rec.type !== 'group' || !rec.what.culture ) throw new Error( 'Staging.speaker: '+rec.id+' is no group with minds' );
	if( rec.speaker ) return world.find(rec.speaker);
	if( rec.where.area !== world.currentArea ) throw new Error( 'Staging.speaker: '+rec.id+' is in '+rec.where.area+', not where the traveller is' );
	let x = rec.what, id = rec.id+'Speaker';
	let made = Staging.stage( world, { id, type: 'person', where: { area: rec.where.area }, why: rec.why, what: { who: 'one of '+x.name+', who speaks for them: '+x.who, wants: x.wants, of: rec.id,
		job: x.job, culture: x.culture, entity: x.kind, people: Canon.culture(x.culture).people, secret: null, hold: null } } );
	rec.speaker = id;
	made.real.subdued = rec.fate === 'subdued';
	return made.real;
};
// Someone or something promised and not met yet stands as it was: null.
Staging.fate = function(world,id) {
	let r = world.register[id];
	if( r && r.type === 'group' ) return r.fate;
	if( r && ['person','thing'].includes(r.type) && !r.real ) return null;
	let p = world.personAnywhere(id,true);
	if( !p && world.goneList.find( t => t.id === id ) ) return 'destroyed';
	if( !p && world.itemList.find( t => t.id === id ) ) return null;
	if( !p ) throw new Error( 'Staging.fate: no person, group or thing "'+id+'"' );
	return p.dead ? 'killed' : p.subdued ? 'subdued' : null;
};
// Subdued, they are at the traveller's mercy until killed: nothing here mends it yet. A group's speaker shares its fate.
Staging.foughtTo = function(world,e,outcome,by) {
	if( outcome !== 'kill' && outcome !== 'subdue' ) return;	// fled or lost: they stand as they did
	let group = e.type === 'group' ? e : null, p = group ? (group.speaker ? world.find(group.speaker) : null) : e;
	if( outcome === 'kill' ) {
		Staging.fell( world, e, { why: 'killed by '+(by === world.player ? 'the traveller' : world.verbs.name(by.id)), area: null, left: group ? 0 : null, byTraveller: by === world.player } );
		return;
	}
	if( group ) group.fate = 'subdued';
	if( p && p.isAlive ) p.subdued = true;
};
// A death kept. e: the person, or the group (its record) one of which died, or all (left 0). why: how, in words. area: where they
// fell, or null: where the sim has them. left: of a group, how many still live; null for one of none. byTraveller: the traveller's doing.
// The one who speaks for a group is one of it: they may fall while others live, and fall with the last of it.
Staging.fell = function(world,e,{ why, area, left, byTraveller }) {
	let group = e.type === 'group' ? e : left === null ? null : Staging.groupOf(world,e);
	if( !group === (left !== null) ) throw new Error( 'Staging.fell: '+e.id+': left says how many of a group still live, and is null for one of none' );
	let speaker = group && group.speaker ? world.find(group.speaker) : null;
	let dying = [ e.isPerson ? e : null, left === 0 && speaker !== e ? speaker : null ].filter( p => p && p.isAlive );
	dying.forEach( p => { p.subdued = false; world.kill( p.id, why, area ); } );
	if( !group ) return;
	group.left = left;
	if( byTraveller ) group.felled = true;
	if( left === 0 ) Object.assign( group, { fate: 'killed', death: why } );
};

// The things promised that someone carried lie where they fell (World.kill; vox's rule, Ken's j2, 21 Dec 2026: "a foe's
// carried quest thing will drop when it dies"). Only the promised: what else they carried stays with them until there is a
// treasure system (Ken, 21 Dec 2026, vc5).
Staging.died = function(world,p) {
	if( !p.diedAt ) throw new Error( 'Staging.died: '+p.id+' has no diedAt: World.kill sets it first' );
	p.inventory.list.filter( t => world.register[t.id] ).forEach( t => {
		p.inventory.remove( x => x === t );
		t.holder = null;
		t.area = p.diedAt;	// in the Area they fell in, at the place they fell (Where)
		t.at = p.at;
		t.by = null;
		t.on = null;	// fallen
	});
};

// Whom a real person's people are, by their culture's id (Canon.origin): one of the world's, or an Outland's.
Staging.peopleOf = function(p) {
	let o = Canon.origin(p.culture.id);
	return o.culture ? o.culture.people : o.outland.people;
};
Staging.nameOf = p => String.capitalize(p.text.nameFull);
Staging.kindWords = kind => kind.includes('@') ? kind.split('@')[0].replace( /[A-Z]/g, c => ' '+c.toLowerCase() ) : kind;	// one of vox's own is words already

// What the game reads of what was promised in an Area, met or not (the verb staged; Staging.md, s11; vox's jn2, 27 Dec 2026):
// its people and groups, none killed, and the things lying there or held by one of those people; each record's own fields and
// no others. Someone or something real is told as it is now: where they stand, their name, where it lies. A thing the traveller
// or anyone else has is none of the Area's. One who stepped forward for a group (what.of) is told as the group, never beside it.
// What they want, and any secret, are never in it: talk is community's. newKind, once a sentence about a creature new to the world,
// is always null, there only till vox says it has changed over ("vox needs.md", 28 Dec 2026): such a one's kind says whose it is.
Staging.staged = function(world,areaId) {
	let all = Object.values(world.register);
	let isIn = r => r.real ? r.real.isAlive && world.areaOf(r.real) === areaId : r.where.area === areaId;
	let people = all.filter( r => r.type === 'person' && !r.what.of && isIn(r) );
	let groups = all.filter( r => r.type === 'group' && !r.real && r.fate !== 'killed' && r.where.area === areaId );	// one made real is vox's: community keeps nothing of where it is (h4)
	let told = people.map( r => {
		let x = r.what, p = r.real;
		return { uid: r.id, type: 'person', parent: areaId, at: p ? (p.at ? p.at.id : null) : r.where.at || null, on: p ? p.on : r.where.on || null, name: p ? Staging.nameOf(p) : null, who: x.who, kind: (p ? p.entity : x.entity) || null, newKind: null, people: p ? Staging.peopleOf(p) : x.people || null, difficulty: x.difficulty || null };
	}).concat( groups.map( r => {
		let x = r.what;
		return { uid: r.id, type: 'group', parent: areaId, name: x.name, who: x.who, kind: x.kind, newKind: null, people: x.culture ? Canon.peopleOf(x.culture) : null, difficulty: x.difficulty, many: !!x.many };
	}) );
	return told.concat( all.filter( r => r.type === 'thing' ).map( r => {
		if( r.real && r.real.gone ) return null;	// gone for good
		let w = Staging.where(world,r.id);
		if( w.holder ? !people.some( h => h.id === w.holder ) : w.area !== areaId ) return null;
		// Beside a thing since taken elsewhere, it lies beside nothing now.
		let by = w.by && !Where.byRefusal(world,areaId,w.by) ? w.by : null;
		return { uid: r.id, type: 'thing', parent: w.holder || areaId, at: w.at || null, by, on: w.on || null, name: r.what.name, kind: r.what.kind || null, words: r.what.words || null };	// words: what is written on it, null for a thing bearing none
	}).filter( r => r ) );
};

// A thing made real (the verb make; Staging.realize): carried by holder, or lying in the open of areaId. kind: its item
// kind (tools/things.js judged it), or null for one the sim's own tests make.
Staging.makeThing = function(world,id,name,holder,areaId,kind) {
	if( !holder === !areaId ) throw new Error( 'Staging.makeThing: '+id+' is carried by someone or lies in an Area: one of them' );
	let item = new Item( id );
	item.name = name || null;
	item.kind = kind;
	world.itemList.push( item );
	if( areaId ) { item.area = areaId; return item; }
	holder.inventory.add( item );
	item.holder = holder;
	return item;
};

// The traveller has come to an Area (Sim.travel; a new game, in the Area it begins in: tools/play.js): what is staged
// there is made real, the Area first (its settlement, built by Sim.travel before this), then what is in it. A group
// is left to vox, who makes it real when it carves the Area.
Staging.enter = function(world,areaId) {
	if( areaId !== world.currentArea ) throw new Error( 'Staging.enter: the traveller is in '+world.currentArea+', not '+areaId );
	let here = Object.values(world.register).filter( r => !r.real && r.type !== 'group' && Staging.near(world,r) );
	here.filter( r => r.type === 'person' ).concat( here.filter( r => r.type !== 'person' ) ).forEach( r => { if( !r.real ) Staging.realize(world,r); } );	// people before what they hold
};

Staging.record = function(world,id) {
	let r = world.register[id];
	if( !r ) throw new Error( 'Staging: nothing was promised by the id "'+id+'" (the register holds only what was promised)' );
	return r;
};

// It is real now: its where is the object's from now on. A group made real is vox's, and community keeps nothing of it.
Staging.madeReal = function(world,id,real) {
	let r = Staging.record(world,id);
	if( r.real ) throw new Error( 'Staging.madeReal: '+id+' is real already' );
	if( r.type === 'group' ? real !== true : !real || real.id !== id ) throw new Error( 'Staging.madeReal: '+id+' is made real as '+(r.type === 'group' ? 'true (vox\'s)' : 'the sim\'s object of that id') );
	r.real = real;
	r.where = null;
	return r;
};

Staging.where = function(world,id) {
	let r = Staging.record(world,id);
	if( !r.real ) return Object.assign( {}, r.where );
	if( r.type === 'group' ) throw new Error( 'Staging.where: '+id+' is real, and vox\'s: community keeps nothing of where a group is once it is (Staging.md, h4)' );
	if( r.type === 'thing' && r.real.gone ) throw new Error( 'Staging.where: '+Reports.goneWords(r.real) );
	if( r.type === 'thing' ) return r.real.holder ? { holder: r.real.holder.id } : { area: r.real.area, at: r.real.at ? r.real.at.id : null, by: r.real.by, on: r.real.on };
	if( r.type === 'person' ) return { area: world.areaOf(r.real) };
	throw new Error( 'Staging.where: a real '+r.type+' ('+id+') has no where kept here' );
};

// Why rec can't move to holder (a person) or area (an Area record of world.areaHash), or null.
Staging.moveRefusal = function(world,rec,holder,area) {
	if( !holder === !area ) return 'it moves to a holder or to an Area: one of them';
	if( rec.type === 'area' ) return 'an Area doesn\'t move: it opens off another (its from, not built yet: Staging.md, s6)';
	if( holder && rec.type !== 'thing' ) return 'only a thing is with someone; a '+rec.type+' moves to an Area';
	if( rec.type === 'thing' && rec.real && rec.real.gone ) return Reports.goneWords(rec.real);
	if( holder && !holder.isAlive ) return holder.id+' is dead, and can\'t hold it';
	if( holder && Where.fixture(world,rec.what.kind) ) return 'a '+rec.what.kind+' is a fixture: it stands in an Area, never with someone (at3)';
	if( rec.real && rec.type === 'group' ) return rec.id+' is real, and vox\'s: it moves only as vox moves it';
	if( rec.real && rec.type === 'person' ) return rec.id+' is real, and goes by their own life (travel, visits), not moved';
	return null;
};

// A move is a change of parent (Staging.md): a staged thing's record; a real thing's own holder or Area.
Staging.move = function(world,rec,holder,area) {
	let no = Staging.moveRefusal(world,rec,holder,area);
	if( no ) throw new Error( 'Staging.move: '+rec.id+': '+no );
	if( !rec.real ) {
		rec.where = holder ? { holder: holder.id } : { area: area.id };
		if( Staging.near(world,rec) && rec.type !== 'group' ) Staging.realize(world,rec);	// where the traveller is: real at once (a group, when vox makes it)
		return;
	}
	let t = rec.real;
	if( t.holder ) t.holder.inventory.remove( x => x === t );
	Tomes.lifted(t);
	if( holder ) {
		holder.inventory.add(t);
		t.holder = holder;
		t.area = null;
	}
	else {
		t.holder = null;
		t.area = area.id;
	}
	t.at = null;	// carried, or in the open of the Area it moved to
	t.by = null;
	t.on = null;
};

return { Staging };

});
