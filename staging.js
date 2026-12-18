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
//
// A record: { id, type, what, where: { area } | { holder } (staged only; null once real), why: { card } | { by },
// real: null | the object | true }. A thing's what may also say dropped (its holder sets it down when it is made
// real: a thing lying in town, by whoever is there) and withRole (carried by a role no one plays yet: tools/play.js,
// until s7 and s8).

let Staging = {};

// What a record of each type must say it is (Staging.md, "The register"); a thing alone may be with someone.
Staging.types = {
	area:      { what: ['name','kind'] },
	person:    { what: ['who'] },
	group:     { what: ['kind','difficulty'] },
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
	if( rec.type === 'group' && !Staging.difficulties.includes(rec.what.difficulty) ) fail( 'a group\'s difficulty is one of '+Staging.difficulties.join(', ') );
	if( rec.what.difficulty && !Staging.difficulties.includes(rec.what.difficulty) ) fail( 'a difficulty is one of '+Staging.difficulties.join(', ') );
	let w = rec.where;
	if( !w || !!w.area === !!w.holder ) fail( 'where it is: { area } or { holder }, one of them' );
	if( w.holder && !t.held ) fail( 'only a thing is with someone; a '+rec.type+' is in an Area' );
	if( w.holder && !world.find(w.holder) ) fail( 'no one "'+w.holder+'" to hold it' );
	if( w.area ) world.area(w.area);	// throws, naming the Areas, if there's none
	if( w.area === 'town' && rec.type === 'thing' ) fail( 'a thing lies in an Area beyond town; in town it is with someone, who sets it down (what.dropped)' );
	if( rec.what.dropped && !w.holder ) fail( 'dropped: set down by its holder, so it has one' );
	let y = rec.why;
	if( !y || (Number.isInteger(y.card) ? !world.cards || !world.cards[y.card] : typeof y.by !== 'string' || !y.by) ) fail( 'why it exists: { card } (a quest card\'s index) or { by } (the world activity that made it)' );
	let record = { id: rec.id, type: rec.type, what: Object.assign( {}, rec.what ), where: Object.assign( {}, w ), why: Object.assign( {}, y ), real: null };
	world.register[rec.id] = record;
	if( Staging.near(world,record) ) Staging.realize(world,record);
	return record;
};

// Whether it is where the traveller is now: staged into their Area, or with someone who is there (World.areaOf).
Staging.near = function(world,rec) {
	let w = rec.where;
	if( w.area ) return w.area === world.currentArea;
	let holder = world.find(w.holder);
	if( !holder ) throw new Error( 'Staging.near: '+rec.id+' is with "'+w.holder+'", who is no one' );
	return world.areaOf(holder) === world.currentArea;
};

// Made real now, as it was promised. A thing is made by the sim (the verb make): carried by its holder (and set down
// by them, if dropped), or lying in its Area. A group is vox's to make real, and a person's making isn't built yet
// (Staging.md, s7): both are loud here.
Staging.realize = function(world,rec) {
	if( rec.real ) throw new Error( 'Staging.realize: '+rec.id+' is real already' );
	if( rec.type !== 'thing' ) throw new Error( 'Staging.realize: '+rec.id+' is a '+rec.type+' where the traveller is, and making '+(rec.type === 'group' ? 'a group real is vox\'s' : 'one real isn\'t built yet (Staging.md, s7)') );
	let w = rec.where, v = world.verbs;
	v.make( rec.id, w.holder || undefined, rec.what.name, w.area || undefined );
	if( rec.what.dropped ) v.drop( w.holder, rec.id );
	let t = world.find(rec.id);
	if( rec.what.withRole ) t.withRole = rec.what.withRole;
	Staging.madeReal(world,rec.id,t);
};

// The traveller has come to an Area (Sim.travel; a new game, in the Area it begins in: tools/play.js): what is staged
// there is made real, the Area first (its settlement, built by Sim.travel before this), then what is in it. A group
// is left to vox, who makes it real when it carves the Area.
Staging.enter = function(world,areaId) {
	if( areaId !== world.currentArea ) throw new Error( 'Staging.enter: the traveller is in '+world.currentArea+', not '+areaId );
	Object.values(world.register).filter( r => !r.real && r.type !== 'group' && Staging.near(world,r) ).forEach( r => Staging.realize(world,r) );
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
	if( r.type === 'thing' ) return r.real.holder ? { holder: r.real.holder.id } : { area: r.real.area || 'town' };	// lying in town: no Area of its own (Item.area)
	if( r.type === 'person' ) return { area: world.areaOf(r.real) };
	throw new Error( 'Staging.where: a real '+r.type+' ('+id+') has no where kept here' );
};

// Why rec can't move to holder (a person) or area (an Area record of world.areaHash), or null.
Staging.moveRefusal = function(world,rec,holder,area) {
	if( !holder === !area ) return 'it moves to a holder or to an Area: one of them';
	if( rec.type === 'area' ) return 'an Area doesn\'t move: it opens off another (its from, not built yet: Staging.md, s6)';
	if( holder && rec.type !== 'thing' ) return 'only a thing is with someone; a '+rec.type+' moves to an Area';
	if( holder && !holder.isAlive ) return holder.id+' is dead, and can\'t hold it';
	if( rec.real && rec.type === 'group' ) return rec.id+' is real, and vox\'s: it moves only as vox moves it';
	if( rec.real && rec.type === 'person' ) return rec.id+' is real, and goes by their own life (travel, visits), not moved';
	if( area && area.id === 'town' && rec.type === 'thing' ) return 'a thing lies in an Area beyond town; in town it is with someone, who may drop it';
	if( area && !rec.real && rec.type === 'person' && area.id === world.currentArea ) return 'moved into the traveller\'s Area, they would be made real at once, and making a person real isn\'t built yet (Staging.md, s7)';
	return null;
};

// A move is a change of parent (Staging.md): a staged thing's record; a real thing's own holder or Area.
Staging.move = function(world,rec,holder,area) {
	let no = Staging.moveRefusal(world,rec,holder,area);
	if( no ) throw new Error( 'Staging.move: '+rec.id+': '+no );
	if( !rec.real ) {
		rec.where = holder ? { holder: holder.id } : { area: area.id };
		if( rec.type === 'thing' && Staging.near(world,rec) ) Staging.realize(world,rec);	// where the traveller is: real at once
		return;
	}
	let t = rec.real;
	if( t.holder ) t.holder.inventory.remove( x => x === t );
	t.withRole = null;
	Tomes.lifted(t);
	if( holder ) {
		holder.inventory.add(t);
		t.holder = holder;
		t.area = null;
		t.circle = new Circle( t.id, holder.circle.x, holder.circle.y, holder.circle.radius );	// carried, as the verb make has it
	}
	else {
		t.holder = null;
		t.area = area.id;
		t.circle = null;	// lying in an Area beyond town (Item.area)
	}
};

return { Staging };

});
