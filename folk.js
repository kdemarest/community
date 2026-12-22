Module.add( 'folk', ()=>{

// Making people outside a settlement's builder (CommunityBuilder): the backstage, visitors and their kin, outlanders,
// hirelings (visitors.js, hirelings.js). Each is a real sim person: a Person of their culture, in a household, at a
// place on the map, with a mind rolled from the same tables as anyone's (Generate.people). The steps they share are
// here, once (Ken, 16 Dec 2026: the modularity review, p2 and p5).
//
//   Folk.seeded(rng, fn)                           fn, on the sim's random numbers seeded from rng; they are put back after
//   Folk.alone(culture, community, job)            one with no kin here: single, named as their culture names
//   Folk.homeAway(place, cultureId, people)        their household at a home in no settlement made (household.away)
//   Folk.sendAway(world, people)                   off stage: in their home's Area or Limbo (p.area), in world.awayList, keeping no day
//   Folk.lodging(community, lodge)                 where one may sleep there: the first of lodge it has, or null
//   Folk.lodge(community, p, lodging, shared)      into a lodging's household (a new one, or one shared), there now

let Folk = {};

// What is rolled for these people is rolled from rng (the caller's own generator, seeded by what they are), and the sim's
// own random numbers are put back after, so making them leaves the rest of the sim as it would have been.
Folk.seeded = function(rng,fn) {
	let kept = Math.rngState();
	Math.seedRandom( rng.int(0,2147483646) );
	try {
		return fn();
	} finally {
		Math.rngRestore(kept);
	}
};

// One with no kin here (an outlander, a hireling): single, of their culture's names.
Folk.alone = function(culture,community,job) {
	let p = new Person( culture, community, job, null, { single: true } );
	p.surname = culture.generateSurname(p.nameFirst);
	return p;
};

// A household at a home in no settlement made (a place of the world, an Outland): nothing ticks there. place: { id,
// name }; cultureId: its people's (a culture's or an Outland's). Its id stays when one of them, perhaps its head, sets out.
Folk.homeAway = function(place,cultureId,people) {
	let home = new Household();
	home.away = { place: place.id, name: place.name, cultureId };
	people.forEach( p => home.add(p) );
	home.freezeId();
	return home;
};

// Off stage (Staging.md, "Everyone real is in an Area"): at home in a place of the world, when their household's home
// is one (household.away), or else travelling, in Limbo; in world.awayList, keeping no day.
Folk.sendAway = function(world,people) {
	people.forEach( p => {
		if( !p.household ) throw new Error( 'Folk.sendAway: '+p.id+' has no household, so no home to be off stage from' );
		p.area = p.household.away ? p.household.away.place : 'limbo';
		p.at = null;	// no place of a settlement here
		p.habit.doing = null;	// a day off stage keeps no round: one come again starts it afresh
		world.awayList.add(p);
	});
};

// Where one may sleep in a settlement, the first of lodge it has: { at: 'tavern', venue }, { at: 'field' } (every
// settlement has one) or { at: 'home' } (their own); null when it has none of them.
Folk.lodging = function(community,lodge) {
	for( let at of lodge ) {
		if( at === 'tavern' ) {
			let venue = community.venueList.find( x => x.type.id === 'tavern' );
			if( venue ) return { at, venue };
		}
		else if( at === 'field' ) {
			if( !community.field ) throw new Error( 'Folk: '+community.areaId+' has no field: built before every settlement had one (16 Dec 2026); build it anew' );
			return { at };
		}
		else if( at === 'home' ) return { at };
		else throw new Error( 'Folk: no lodging "'+at+'" (tavern, field, home)' );
	}
	return null;
};

// p sleeps at a lodging (a tavern or the field): in a household of their own made there, or in shared (a troupe's one),
// and is there now. Returns the household.
Folk.lodge = function(community,p,lodging,shared = null) {
	let lodge = shared;
	if( lodge ) lodge.add(p);
	else {
		lodge = new Household();
		lodge.add(p);
		if( lodging.at === 'tavern' ) lodge.mergeIntoVenue(lodging.venue);
		else if( lodging.at === 'field' ) lodge.campAt(community.field);
		else throw new Error( 'Folk.lodge: "'+lodging.at+'" is no lodging with a household of its own (tavern, field)' );
		community.householdList.add(lodge);
		lodge.freezeId();
	}
	p.at = lodging.at === 'tavern' ? lodging.venue : community.field;
	return lodge;
};

return { Folk };

});
