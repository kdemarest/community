Module.add( 'mindRead', ()=>{

// ---- Reading a whole mind ---------------------------------------------------------------------------

// Every part, as { id, key, title, writers, derived, phase, value }: the derived ones read from the sim
// now . For the sheet, and tools/mind.js.
Mind.read = function(person) {
	let world = person.world;
	let m = person.mind;
	let id = person.id;
	let alive = person.isAlive;
	let derived = {
		identity: () => ({ id, name: person.text.called, age: person.age, gender: person.text.gender, alive }),
		role: () => alive ? {
			job: person.text.job,
			skill: person.isMinor ? null : person.text.skillLevel,
			workplace: person.venue ? person.venue.id : null,
			coworkers: person.venue ? person.venue.workerArray.filter( w => w !== person && w.isAlive ).map( w => w.id ) : [],
			salt: person.salt
		} : null,
		mood: () => ({ mood: m.mood, word: m.moodWord }),
		habits: () => alive && !person.noHabits ? { routine: Routine.idFor(person), doing: world.verbs.doing(id) } : null,
		possessions: () => ({ salt: person.salt, carries: person.inventory.list.map( t => t.id ), atHome: m.belongings.slice() }),
		home: () => person.household ? {
			id: person.household.id,
			with: person.household.memberList.filter( o => o !== person && o.isAlive && !o.offStage ).map( o => ({ id: o.id, relation: person.relationTo(o) }) )	// one away is family's, with where they are
		} : null
	};
	let family = () => {
		let list = [ ...person.settlement.personList.list, ...person.settlement.ancestorList.list, ...person.world.awayList.list ];	// their own settlement's, and anyone away (a visitor's kin at home, a son off travelling)
		return list.filter( o => o !== person ).map( o => ({ id: o.id, relation: person.relationTo(o), alive: o.isAlive, away: o.isAlive && o.offStage ? o.text.whereAway : undefined }) )
			.filter( r => r.relation && !['household','coworker'].includes(r.relation) );
	};
	return Mind.partList.map( part => {
		let value = part.derived ? derived[part.key]() : m[part.key];
		if( part.key === 'needs' ) value = Object.assign( {}, m.needs );
		if( part.key === 'thoughts' ) value = m.thoughtsNow;
		if( part.key === 'backstory' ) value = Object.assign( { lineage: family() }, m.backstory );
		return Object.assign( {}, part, { value } );
	});
};

// A mind as a sheet for a model to read (the prose writer, talk): names instead of ids, words instead
// of numbers where a model reads words better. keep: the parts to give; the default leaves out what
// changes by the hour (needs, mood, thoughts, habits), which the prose must not depend on.
Mind.sheetParts = ['identity','body','backstory','role','traits','values','relationships','opinions','secrets','goals','quirks','speech','perception','limits','possessions','home'];
Mind.sheet = function(person,keep = Mind.sheetParts) {
	let world = person.world, named = id => world.find(id).text.called;
	let out = {};
	Mind.read(person).filter( p => keep.includes(p.key) ).forEach( p => {
		let value = p.value;
		if( p.key === 'backstory' ) value = { lineage: value.lineage.map( r => r.relation+': '+named(r.id)+(r.alive ? '' : ' (dead)')+(r.away ? ' ('+r.away+')' : '') ), events: value.events.map( e => 'age '+e.age+': '+e.text ), prose: value.prose || undefined };
		if( p.key === 'relationships' ) value = Object.entries(value).map( ([id,r]) => named(id)+' ('+(id === 'player' ? 'the player' : world.find(id).isAlive ? world.find(id).text.job : 'dead')+'): '+(r.value > 0 ? '+' : '')+r.value+(r.reasons.length ? ', '+r.reasons.join('; ') : '')+(r.knot ? '. A knot: '+r.knot.text : '') );
		if( p.key === 'speech' ) value = { tics: value.style, samples: value.samples.length ? value.samples : undefined };
		// The town's words for the job and the place (canonData.js); the sim's own two (child, adventurer) it doesn't name.
		if( p.key === 'role' && value ) value = Object.assign( {}, value, { trade: ['child','adventurer'].includes(person.jobType.id) ? undefined : Canon.trade(person.jobType.id,person.settlement.cultureId), salt: Canon.salt(value.salt), workplace: person.venue ? person.venue.text.name+': '+Canon.place(person.venue.type.id,person.settlement.cultureId) : null, coworkers: value.coworkers.map( id => named(id) ) } );
		if( p.key === 'possessions' ) value = Object.assign( {}, value, { salt: Canon.salt(value.salt) } );
		if( p.key === 'limits' ) value = [ ...value, ...person.mind.exceptions.map( x => 'an exception: '+x.how+(x.by ? ', with '+named(x.by) : '')+' (they hold the limit, though their job asks otherwise)' ) ];
		if( p.key === 'goals' && value.length ) value = { 'most of all': value[0], also: value.length > 1 ? value.slice(1) : undefined };	// the first is what they want most (MindTables.goals)
		if( p.key === 'home' ) value = value ? value.with.map( w => w.relation+': '+named(w.id) ) : null;
		if( p.key === 'mood' ) value = value.mood+', '+value.word;
		if( p.key === 'thoughts' ) value = value.map( t => t.text+' ('+(t.mood > 0 ? '+' : '')+t.mood+')' );
		if( p.key === 'habits' ) value = value ? value.doing.activity+(value.doing.at ? ' at '+value.doing.at : '') : null;
		out[p.title.toLowerCase()] = value;
	});
	return out;
};

return {};

});
