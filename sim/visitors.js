Module.add( 'visitors', ()=>{

// Visitors (Ken, 15-16 Dec 2026; Plan.md 9e). A visitor is a real sim person from the moment they arrive: seen
// walking, dressed by their job, keeping a day of their kind (Routine.Data: a trader's at the caravan, a troupe's
// evenings at the tavern), with a mind from the same tables as anyone's (Generate.people), kin and a home where they
// come from, and the news of it.
//
// Where they live is kept apart from where they stand, as a follower's is: a visitor belongs to the settlement they
// visit while there (its people, its day, a workplace if their kind works at one), sleeps where their kind may (its
// tavern, its open field, their own home), and carries visit { kind, from, fromName, cultureId, since, until, home }.
// Everyone off stage is in world.awayList, in an Area not running (p.area: Limbo or their home's), and keeps no day: a visitor's kin at their home
// elsewhere (a household with away { place, name }), visitors gone home, and each settlement's own people who are
// away (the backstage: Ken, "for every 10 people generated, one and a half of them are not present in the town").
//
// The same people come again (Ken, 16 Dec 2026, d3): each settlement keeps its regulars of each kind
// (settlement.regulars), and the world its rares, who rotate through every settlement (world.rares). A new visitor
// is made only while a list is short of its size, so their number stays finite; one who comes again keeps their mind
// and memories. A new one may be someone away from a settlement made already, one chance in ten for each (fewer,
// when the world has more places where people live: Visitors.madeOdds); or else someone of any culture living
// anywhere, made now. Their role is the kind they come as, given when they are first drawn (Ken, d2).
//
//   Visitors.arrive(world, settlement, kindId, seed)   a visitor of a kind comes now (with their troupe), or null
//   Visitors.update(world, seed)                      each day: those whose stay is over go home, and some come
//   Visitors.here(settlement)                          the visitors in it now
//   Visitors.backstage(world, settlement, seed, held)  a settlement just made sends its share away (Sim)
//   Visitors.traded(world, person)                    a trade with the player keeps a trader a while (verb trade)
//   Visitors.talkedWith(world, person)                talk with the player keeps a visitor a day at least (talk/conversation.js)
//   Visitors.settle(world, settlement, person)         a visitor stays for good, one of its people (refugees)
//   Visitors.call(world, settlement, call, seed)       one a quest needs comes to town now (the verb makePerson)
//   Visitors.place(world, areaId, call, seed)          one a quest needs, made where it needs them: an Area beyond town
//   Visitors.isPlaced(person)                          one made where a quest needs them, beyond town (they keep no day)
//
// Each kind is a row of visitorKinds.js. Making the people is folk.js's; the rare hireling is a kind there, the regulars are
// hirelings.js's.

let Visitors = {};
Visitors.regularShare = 0.75;	// of those who come from lists, 3 of 4 are the settlement's regulars; the rest, rares
Visitors.rareBase = 5;	// the world's rares of each kind: 5, and one for each settlement of 10 or more made (Ken)
Visitors.awayShare = 0.15;	// a settlement's own people away when it is made, for each one there (Ken: "one and a half per 10")
// The chance, for each settlement made, that a new visitor is one of its people away: one in ten, or one in the number
// of the world's places where people live, if that is more (Ken, 16 Dec 2026, d3: "some assumption that there are
// going to be at least 10 towns so there's a 1 in 10 chance of a visitor being from each already generated town").
Visitors.madeOdds = () => 1 / Math.max( 10, Canon.World.places.filter( p => p.who && p.who.trim() ).length );

Visitors.isPlaced = p => !!p.visit && !!p.visit.at && p.offStage;	// made where a quest needs them, beyond town (Visitors.place)
Visitors.here = settlement => settlement.personList.list.filter( p => p.visit );
Visitors.groupHere = (settlement,group) => Visitors.here(settlement).filter( p => VisitorKinds.kinds[p.visit.kind].group === group );
Visitors.average = (settlement,group = 'trader') => settlement.residents.length / 10 * VisitorKinds.groups[group].perTen;
Visitors.cap = (settlement,group = 'trader') => VisitorKinds.groups[group].cap( settlement.residents.length );
Visitors.regularsSize = (settlement,k) => Visitors.cap(settlement,k.group);
Visitors.raresSize = world => Visitors.rareBase + world.settlements.filter( c => c.residents.length >= 10 ).length;
let listed = world => new Set( [ ...world.settlements.flatMap( c => Object.values(c.regulars).flat() ), ...Object.values(world.rares).flat() ] );
let ownerOf = (world,household) => world.settlements.find( c => c.householdList.list.includes(household) ) || null;
let settlementName = (world,c) => world.area(c.areaId).name;

// Where a visitor comes from, for their talk: { name, summary, who, hub (the world's place that is its hub) }.
Visitors.homeOf = function(world,p) {
	let place = Canon.World.places.find( x => x.id === p.visit.from );
	if( place ) {
		// A place the world sets off no hub (Canon.checkAreas allows it: none suits yet) is its own surroundings: what
		// is near them is what touches it (context.js chatTouch).
		let hub = Canon.hubOf(place) || place;
		return { name: place.name, summary: place.summary, who: place.who, hub };
	}
	let o = Canon.outland(p.visit.from);	// an Outland's id is also its people's (Canon.origin)
	if( o ) return { name: o.name, summary: o.land, who: o.folk, hub: null, outland: o };	// a far land: near them is only where they stand
	let c = world.settlementHash[p.visit.from];
	if( !c ) throw new Error( 'Visitors: '+p.id+' comes from "'+p.visit.from+'", no place of the world, no Outland and no settlement made' );
	let a = world.area(c.areaId);
	let rid = world.hubOf(a.id), hub = Canon.World.places.find( x => x.id === rid );
	if( !hub ) throw new Error( 'Visitors: '+a.name+', '+p.id+'\'s home, is in no hub of the world ('+rid+')' );
	return { name: settlementName(world,c), summary: c === world.home ? Canon.Data.settlement.summary : a.shows || 'a '+c.kind+' of the '+Canon.culture(c.cultureId).name, who: Canon.culture(c.cultureId).name, hub };
};

// A visitor of this kind comes to the settlement now, with their troupe if the kind has one, or null when none can:
// its group is at its cap, or it has no workplace for a kind that works, or nowhere they may sleep, or no one can
// come (the list drawn from is full and all on it are visiting elsewhere; for kin, none of its own is away). seed:
// the sim's; what is rolled is seeded by it, the settlement, the day and the kind, and the sim's own random numbers
// are put back after. Returns the visitor (the troupe's first).
// call: for the kind called only, what the quest calls them for (Visitors.call).
Visitors.arrive = function(world,settlement,kindId,seed,call = null) {
	let k = VisitorKinds.kinds[kindId];
	if( !call !== (kindId !== 'called') ) throw new Error( 'Visitors.arrive: '+(call ? 'only one a quest calls for comes with a call' : 'one a quest calls for comes by Visitors.call') );
	if( !k ) throw new Error( 'Visitors: no kind "'+kindId+'" (VisitorKinds.kinds: '+Object.keys(VisitorKinds.kinds).join(', ')+')' );
	let room = Visitors.cap(settlement,k.group) - Visitors.groupHere(settlement,k.group).length;
	if( room <= 0 ) return null;
	let market = k.works ? settlement.venueList.find( x => x.type === JobTypeHash[k.job].venueType ) : null;
	let lodging = Folk.lodging(settlement,k.lodge);
	if( (k.works && !market) || !lodging ) return null;	// nowhere for them to work or sleep: they pass it by

	let day = world.clock.day;
	let rng = Pick.generatorFor( seed+':visitor:'+settlement.id+':'+day+':'+kindId );
	let taken = listed(world);
	let p = null, ids = null, rare = false;
	if( k.from === 'home' ) {
		let free = world.awayList.list.filter( x => x.settlement === settlement && settlement.householdList.list.includes(x.household) && !taken.has(x.id) );
		if( !free.length ) return null;
		p = rng.one(free);
	}
	else if( k.from === 'lists' ) {
		let regular = rng.chance(Visitors.regularShare);
		rare = !regular;
		ids = regular ? (settlement.regulars[kindId] = settlement.regulars[kindId] || []) : (world.rares[kindId] = world.rares[kindId] || []);
		let size = regular ? Visitors.regularsSize(settlement,k) : Visitors.raresSize(world);
		let living = ids.map( id => world.personAnywhere(id) ).filter( x => x );	// the dead are no longer of it: one is made in their place
		let free = living.filter( x => x.offStage );
		if( !free.length && living.length >= size ) return null;	// all of them are visiting elsewhere
		if( free.length ) { p = rng.one(free); ids = null; }
	}
	return Folk.seeded( rng, () => {
		if( !p ) p = k.from === 'outland' ? outlander( world, settlement, rng, seed ) : k.from === 'once' ? make( world, settlement, k, rng, seed, call ) : fromMade( world, settlement, rng, taken ) || make( world, settlement, k, rng, seed );
		if( ids ) ids.push(p.id);
		let troupe = [];
		if( k.troupe ) {
			let want = Math.min( rng.int(k.troupe[0],k.troupe[1]), room ) - 1;
			let theirs = p.household.memberList.filter( x => x !== p && x.isAlive && x.offStage && x.age >= k.troupeAge && !taken.has(x.id) );
			while( troupe.length < want && theirs.length ) troupe.push( theirs.splice( rng.int(0,theirs.length-1), 1 )[0] );
		}
		let visit = come( world, settlement, p, k, lodging, market, day, rng, null, call );
		if( rare && kindId === 'trader' ) Tomes.stock( world, settlement, p, rng );	// a rare trader may bring a tome (tomes.js)
		visit.troupe = troupe.map( x => x.id );
		troupe.forEach( x => come( world, settlement, x, k, lodging, market, day, rng, visit ) );
		return p;
	});
};

// Someone away from another settlement made, to come as a visitor: each such settlement, with Visitors.madeOdds, may
// send one of its grown people away, free of every list; or null.
function fromMade(world,settlement,rng,taken) {
	for( let c of world.settlements ) {
		if( c === settlement || !rng.chance( Visitors.madeOdds() ) ) continue;
		let free = world.awayList.list.filter( x => x.settlement === c && c.householdList.list.includes(x.household) && !x.isMinor && !taken.has(x.id) );
		if( free.length ) return rng.one(free);
	}
	return null;
}

// Someone new to come as a visitor, at home with their kin (all of them in world.awayList), from one of the world's
// places where people live, of a culture living there; their minds rolled from the same tables as anyone's, and the
// news of home theirs to tell.
// call: for one a quest needs (the verb makePerson), their id, culture and people, if it names them.
function make(world,settlement,k,rng,seed,call = null) {
	let origins = VisitorKinds.origins(world,settlement,call).filter( o => !call || ((!call.culture || o.culture.id === call.culture) && (!call.people || o.culture.people === call.people)) );
	if( !origins.length ) throw new Error( 'Visitors: no place of the world is home to '+(call.culture || call.people)+' (the verb makePerson checks it first)' );
	let { place, culture: c } = rng.one(origins);
	let culture = CultureBase.of(c.id);
	// entity: what vox shows them as, only for one made as a kind of its entities (most are shown by their people).
	let p = new Person( culture, settlement, JobTypeHash[k.job || rng.one(VisitorKinds.trades)], null, Object.assign( { visit: { from: place.id, fromName: place.name, cultureId: c.id } }, call && call.id ? { id: call.id } : {}, call && call.entity ? { entity: call.entity } : {} ) );
	let party = kinOf( world, settlement, p, place );
	party.forEach( x => x.isAlive ? Folk.sendAway( world, [x] ) : settlement.ancestorList.add(x) );	// in the party's order
	let living = party.filter( x => x.isAlive );
	Generate.people( world, settlement, living, living, seed+':visitor:'+p.id, new Map(), Canon.fortunes.find( f => f.id === 'steady' ) );	// where they come from has no fortune of its own yet
	// The news of home: what they know of where they live, firsthand, to tell.
	let day = world.clock.day;
	let firsthand = { [p.id]: { from: 'their own', day, sure: 1 } };
	Knowledge.add( world, { text: place.name+', as '+p.text.called+' knows it from living there: '+place.summary+' Who is there: '+place.who, about: [place.id], kind: 'place', scope: 'holders', holders: firsthand, juice: 0.6, urgency: 'news', by: 'sim' } );
	if( place.dangers ) Knowledge.add( world, { text: 'The dangers of '+place.name+', from '+p.text.called+': '+place.dangers, about: [place.id], kind: 'place', scope: 'holders', holders: firsthand, juice: 0.7, urgency: 'news', by: 'sim' } );
	return p;
}

// An outlander, made now to come as a visitor: of an Outland drawn at random, alone (their kin are far off, and nothing
// here knows them), away until they come; their mind rolled from the same tables as anyone's.
function outlander(world,settlement,rng,seed) {
	let o = rng.one(Canon.World.outlands);
	let p = Folk.alone( CultureBase.of(o.id), settlement, JobTypeHash.adventurer );
	Folk.homeAway( o, o.id, [p] );
	Folk.sendAway( world, [p] );
	Generate.people( world, settlement, [p], [p], seed+':visitor:'+p.id, new Map(), Canon.fortunes.find( f => f.id === 'steady' ) );
	return p;
}

// One away comes to the settlement as a visitor of this kind: out of world.awayList, into its people, taking up the
// kind's role (a trader's job and wares, a journeyman's craft, an entertainer's act: theirs from then on), at work at
// its workplace if the kind works, sleeping where their kind may. With: the troupe's first one's visit, for one who
// comes with them. Returns the visit.
function come(world,settlement,p,k,lodging,market,day,rng,withVisit,call = null) {
	let home = p.household;
	if( !home ) throw new Error( 'Visitors: '+p.id+' has no home to come from' );
	let owner = ownerOf(world,home);	// the settlement made they live in, or none (a place not made: home.away)
	if( !home.away && !owner ) throw new Error( 'Visitors: '+p.id+'\'s home is in no settlement made, nor away' );
	let kindId = Object.keys(VisitorKinds.kinds).find( id => VisitorKinds.kinds[id] === k );
	let from = k.atHome ? {} : home.away ? { from: home.away.place, fromName: home.away.name, cultureId: home.away.cultureId } : { from: owner.areaId, fromName: settlementName(world,owner), cultureId: p.culture.id };	// their own culture: a settlement may hold newcomers (its Mix)
	if( !k.atHome && !from.cultureId ) throw new Error( 'Visitors: '+p.id+' comes from '+from.fromName+' and has no culture of theirs (visit.cultureId)' );
	world.awayList.remove( x => x === p );
	if( !k.atHome ) p.settlement = settlement;	// a rare visits many settlements: while here, they are of this one
	Move.person( p, { area: settlement.areaId, at: p.at } );	// on stage, in the settlement's Area
	p.visit = Object.assign( {}, from, { kind: kindId, atHome: !!k.atHome, routine: k.routine, since: day, until: withVisit ? withVisit.until : day + rng.int(k.stay[0],k.stay[1]), home }, call ? { call } : {} );
	// Their role, theirs from now on: the kind's job, and what else the kind takes up (its role).
	if( k.job && p.jobType.id !== k.job ) p.setJob( JobTypeHash[k.job] );
	if( k.role ) k.role(world,settlement,p,rng);
	if( k.works ) p.workAt(market);
	else p.venue = null;	// works nowhere here (one of a settlement's own come home may be on their workplace's list still)
	if( lodging.at === 'home' ) Move.person( p, { area: settlement.areaId, at: home } );
	else {
		home.remove(p);
		p.visit.troupeLodge = Folk.lodge( settlement, p, lodging, withVisit ? world.find(withVisit.troupeLodge) : null ).id;	// a troupe shares one
	}
	settlement.personList.add(p);
	return p.visit;
}

// A visitor's family, at home in place: parents, and a spouse and children for some, as the culture has them (its
// marrying age, how many marry); the old among the parents dead. Every one a real person, generated as anyone is,
// for consistency (Ken: "simply let it get generated"). Returns the visitor and their kin; all the living, the
// visitor too, are of their home's household there, which the visitor leaves while they visit.
function kinOf(world,settlement,p,place) {
	let culture = p.culture;
	let job = p.jobType;
	let child = JobTypeHash.child;
	let make = (gender,age,dead) => new Person( culture, settlement, age < culture.ageOfMajority ? child : job, null, { gender, age, dead } );
	let mother = make( 'F', p.age + Math.randInt( culture.marryingAge, culture.menopauseAge - 10 ), false );
	let father = make( 'M', Math.max( culture.marryingAge, mother.age + Math.randInt(-5,10) ), false );
	[mother,father].forEach( x => { if( x.age > culture.maxAge || Math.rng() < (x.age-40)/40 ) x.dead = true; } );
	mother.spouse = father;
	p.mother = mother;
	p._father = father;
	let party = [p,mother,father];
	let spouse = null;
	if( p.age >= culture.marryingAge && culture.chanceMarried(p) ) {
		spouse = make( p.isMale ? 'F' : 'M', Math.max( culture.marryingAge, p.age + Math.randInt(-6,6) ), false );
		p.spouse = spouse;
		party.push(spouse);
		let wife = p.isFemale ? p : spouse, husband = p.isMale ? p : spouse;
		let most = Math.min( wife.age, culture.menopauseAge ) - culture.marryingAge;
		for( let i = Math.randInt(0,4) ; i > 0 && most >= 0 ; i-- ) {
			let kid = make( Math.rng() < 0.5 ? 'M' : 'F', Math.randInt(0,most+1), false );
			kid.mother = wife;
			kid._father = husband;
			party.push(kid);
		}
	}
	// Surnames as the builder gives them (SettlementBuilder): a wife takes her husband's, children their father's.
	father.surname = culture.generateSurname(father.nameFirst);
	mother.surname = father.surname;
	let husband = spouse && (p.isMale ? p : spouse);
	if( !spouse || p.isMale ) p.surname = father.surname;
	if( spouse ) {
		if( p.isFemale ) husband.surname = culture.generateSurname(husband.nameFirst);
		(p.isMale ? spouse : p).surname = husband.surname;
	}
	party.filter( x => !x.surname ).forEach( x => { x.surname = x.father.surname; } );	// the children
	Folk.homeAway( place, p.visit.cultureId, party.filter( x => x.isAlive ) );	// not in a settlement made: its people of the visitor's culture
	return party;
}

// A settlement just made has its share of its own people away (Visitors.awayShare; Ken, 16 Dec 2026: "for every 10
// people generated, one and a half of them are not present"): grown sons and daughters of its homes, made now, who
// live there and are off travelling, in world.awayList, keeping no day, to be visitors elsewhere, or come home for a
// few days (kin). They are made, not taken from those there: a settlement's story names everyone in it
// (canonData.js), and the town keeps its size. Each has a trade of their own (VisitorKinds.trades) until they are drawn
// as a visitor and take up its role, and a mind rolled from the same tables as anyone's. held: the ids of those whose
// families stay as they are (the quest test cast, whose sample quests rest on them). Returns them.
Visitors.backstage = function(world,settlement,seed,held) {
	if( !(held instanceof Set) ) throw new Error( 'Visitors.backstage: held is a Set of the ids of those whose families stay as they are' );
	let culture = settlement.culture;
	let rng = Pick.generatorFor( seed+':backstage:'+settlement.areaId );
	let count = Math.round( settlement.personList.list.length * Visitors.awayShare );
	let oldest = 40;
	// A home's mother with a husband, old enough to have a grown child: the couple a son or daughter comes of.
	let mothers = settlement.householdList.list.filter( h => !h.memberList.some( o => held.has(o.id) ) )
		.flatMap( h => h.memberList.filter( o => o.isFemale && o.spouse && o.isAlive && o.age - culture.marryingAge >= culture.ageOfMajority ) );
	let gone = [];
	Folk.seeded( rng, () => {
		for( let i = 0 ; i < count && mothers.length ; i++ ) {
			let mother = rng.one(mothers);
			let father = mother.spouse;
			let age = rng.int( culture.ageOfMajority, Math.min( oldest, mother.age - culture.marryingAge ) );
			let p = new Person( mother.culture, settlement, JobTypeHash[rng.one(VisitorKinds.trades)], null, { gender: rng.chance(0.5) ? 'M' : 'F', age } );	// their mother's culture: she may be a newcomer (the settlement's Mix)
			p.mother = mother;
			p._father = father;
			p.surname = father.surname;
			mother.household.add(p);
			Folk.sendAway( world, [p] );
			gone.push(p);
		}
	});
	if( gone.length ) Generate.people( world, settlement, gone, gone, seed+':backstage:'+settlement.areaId, new Map(), settlement.fortune );
	return gone;
};

// Each new day, the visitors whose stay is over go home; then visitors may come to the town: for each group, each
// day with the chance that keeps its average (Visitors.average, over its kinds' mean stay), one of a kind drawn by
// weight, to at most its cap.
Visitors.update = function(world,seed) {
	let day = world.clock.day;
	if( world.visitorsDay === day ) return;
	world.visitorsDay = day;
	let hour = Visitors.hourNow(world);
	world.settlements.forEach( settlement => {
		Visitors.here(settlement).filter( p => p.visit.until < day && !(p.visit.heldTo > hour) && !Visitors.held(world,p) ).forEach( p => {
			let k = VisitorKinds.kinds[p.visit.kind];
			if( k.settles && k.settles(settlement,p,seed) ) Visitors.settle(world,settlement,p);
			else Visitors.leave(world,settlement,p);
		});
	});
	// Who comes to the town: its people are the ones who'd see it (happenings.js); a settlement beyond it, later.
	let rng = Pick.generatorFor( seed+':visitors:'+day );
	Object.keys(VisitorKinds.groups).filter( group => VisitorKinds.groups[group].by === 'pace' ).forEach( group => {
		let kinds = Object.entries(VisitorKinds.kinds).filter( ([,k]) => k.group === group );
		let total = kinds.reduce( (s,[,k]) => s + k.w, 0 );
		// The days each arrival keeps people here: its stay (they go the day after until: one more), times how many
		// come together (a troupe).
		let stay = kinds.reduce( (s,[,k]) => s + k.w * ((k.stay[0]+k.stay[1])/2 + 1) * (k.troupe ? (k.troupe[0]+k.troupe[1])/2 : 1), 0 ) / total;
		if( !rng.chance( Math.min( 0.9, Visitors.average(world.home,group) / stay ) ) ) return;
		let roll = rng.next() * total, kindId = kinds[kinds.length-1][0];
		for( let [id,k] of kinds ) { if( (roll -= k.w) < 0 ) { kindId = id; break; } }
		let p = Visitors.arrive( world, world.home, kindId, seed );
		if( p ) Visitors.told( world, p );
	});
	// A slot's group, kept filled: when one goes, the next comes (a rare hireling).
	Object.keys(VisitorKinds.groups).filter( group => VisitorKinds.groups[group].by === 'slot' && !Visitors.groupHere(world.home,group).length ).forEach( group => {
		Object.keys(VisitorKinds.kinds).filter( id => VisitorKinds.kinds[id].group === group ).forEach( kindId => {
			let p = Visitors.arrive( world, world.home, kindId, seed );
			if( p ) Visitors.told( world, p );
		});
	});
};

// A trade with the player: a trader stays at least afterTrade days more (Ken, 16 Dec 2026).
Visitors.traded = function(world,p) {
	if( !p.visit || p.offStage ) return;	// not a visitor here: nothing to keep
	let k = VisitorKinds.kinds[p.visit.kind];
	if( k.afterTrade ) p.visit.until = Math.max( p.visit.until, world.clock.day + k.afterTrade );
};
// One a quest needs comes to the settlement now (the verb makePerson): call is { id (theirs, or null for one made up),
// who (what they are, the Author's words), job (a job's id, or null for a trade of the world's), secret (or null),
// culture (a culture of the world's id, or null for any), entity (a kind of vox's entities, or null) and people (its
// people's lineage id, or null) }.
// Returns them, a visitor of the kind called, or null when they can't come (nowhere to sleep).
Visitors.checkCall = function(call) {
	if( !call || typeof call.who !== 'string' || !call.who.trim() || !['id','job','secret','culture','entity','people'].every( k => k in call ) ) throw new Error( 'Visitors: a call is { id, who, job, secret, culture, entity, people }, not '+JSON.stringify(call) );
	if( call.job && !(JobTypeHash[call.job] && JobTypeHash[call.job].isJobType && !JobTypeHash[call.job].isChild) ) throw new Error( 'Visitors: no job "'+call.job+'"' );
};
Visitors.call = function(world,settlement,call,seed) {
	Visitors.checkCall(call);
	return Visitors.arrive( world, settlement, 'called', seed+':called:'+(call.id || call.who), call );
};
// One a quest needs, made in an Area beyond town (the verb makePerson): from a place of their culture, as a visitor is,
// and standing in the Area from then on, keeping no day there (off stage, in world.awayList), found by whoever comes. Their
// visit says where (at) and never ends. Returns them.
Visitors.place = function(world,areaId,call,seed) {
	Visitors.checkCall(call);
	if( world.settlementHash[areaId] === world.home ) throw new Error( 'Visitors.place: in the home settlement, one a quest needs comes as a visitor (Visitors.call)' );
	let area = world.area(areaId), k = VisitorKinds.kinds.called, day = world.clock.day;
	let rng = Pick.generatorFor( seed+':placed:'+areaId+':'+(call.id || call.who) );
	return Folk.seeded( rng, () => {
		let p = make( world, world.home, k, rng, seed, call );
		let home = p.household;
		p.visit = Object.assign( p.visit, { kind: 'called', atHome: false, routine: k.routine, at: area.id, since: day, until: null, home, call } );
		k.role( world, world.home, p, rng );
		Move.person( p, { area: area.id } );	// in the open of it
		return p;
	});
};
// A foe stays where the story has them (Staging.md, s8), however long their stay was to be.
Visitors.held = (world,p) => { let r = world.register[p.id]; return !!r && !!r.what.wants; };

// Talk with the player keeps a visitor 24 hours at least (Ken, 17 Dec 2026: "no visitor should leave town sooner
// than 24 hours after you speak with them, unless they are follower or some kind of interaction requires it"): their
// going when their stay is over waits till then; going with a purpose (following the player) doesn't.
Visitors.heldHours = 24;
Visitors.hourNow = world => { let t = world.clock.now; return t.day*24 + t.hour; };
Visitors.talkedWith = function(world,p) {
	if( !p.visit || p.offStage ) return;	// not a visitor here: nothing to keep
	p.visit.heldTo = Visitors.hourNow(world) + Visitors.heldHours;
};
// A visitor stays for good (refugees taken in): one of the settlement's people, no longer visiting, at home where they
// lodge (refugees: their camp at the field). A grown one whose trade has no workplace here takes up one of its jobs
// that has (a refugee farmer in a fishing town fishes).
Visitors.settle = function(world,settlement,p) {
	if( !p.visit ) throw new Error( 'Visitors.settle: '+p.id+' isn\'t visiting' );
	let rng = Pick.generatorFor( 'settle:'+p.id );
	p.visit = null;
	if( p.isMinor || p.venue ) return;
	if( settlement.venueList.find( v => v.type === p.jobType.venueType ) ) world.changeJob(p,p.jobType);
	else {
		let jobs = [ ...new Set( settlement.venueList.list.flatMap( v => Object.values(v.jobTypeHash || {}).filter( j => !j.onePerVenue && !j.mustPickFirst && !j.isChild ) ) ) ];
		if( !jobs.length ) throw new Error( 'Visitors.settle: '+settlement.areaId+' has no work for '+p.id+' to take up' );
		world.changeJob(p,rng.one(jobs));
	}
};

// That a visitor has come, as the happening of their kind (happenings.js): told by those who saw them come (those at
// their workplace or their lodging, their household, the one they bring word to), and a lead like any happening's.
Visitors.told = function(world,p) {
	let kind = VisitorKinds.kinds[p.visit.kind];
	let k = HappeningKinds[kind.happening];
	if( !k || k.arrives !== p.visit.kind ) throw new Error( 'Visitors: the happening "'+kind.happening+'" isn\'t the arrival of a '+p.visit.kind+' (data/happeningKinds.js, arrives)' );
	let day = world.clock.day;
	let text = kind.news( world, p, { settlement: world.area(p.settlement.areaId).name } );
	let lodgedAt = p.settlement.venueList.find( v => v.householdList.includes(p.household) );
	let saw = [ ...(p.venue ? p.venue.workerArray : []), ...(lodgedAt ? lodgedAt.workerArray : []), ...p.household.memberList, ...(p.visit.host ? p.visit.host.memberList : []) ];
	let holders = { [p.id]: { from: 'their own', day, sure: 1 } };
	saw.filter( w => w !== p && w.isAlive && !w.offStage && w.mind && !holders[w.id] ).forEach( w => { holders[w.id] = { from: 'saw it', day, sure: 1 }; } );
	let fact = Knowledge.add( world, { text, about: [p.id], kind: 'event', scope: 'holders', holders, juice: k.juice, urgency: k.urgency, by: 'sim' } );
	let h = world.happenings;
	h.list.push({ id: 'h'+(h.next++), kind: kind.happening, scope: 'settlement', settlement: p.settlement.areaId, day, until: day + k.lasts, text, about: [p.id], fact: fact.id });
};
// A visitor goes home: out of the settlement's people, its workplace and their lodging, back into their home's
// household, away (world.awayList), mind and all, to come again.
Visitors.leave = function(world,settlement,p) {
	if( !p.visit ) throw new Error( 'Visitors.leave: '+p.id+' isn\'t visiting' );
	let home = p.visit.home;
	if( !home ) throw new Error( 'Visitors.leave: '+p.id+' has no home to go back to (visit.home)' );
	if( p.following ) p.following = null;
	settlement.personList.remove( x => x === p );
	if( p.venue && VisitorKinds.kinds[p.visit.kind].works ) p.workAt(null);
	let lodge = p.household;
	if( lodge !== home ) {
		lodge.remove(p);
		if( !lodge.memberList.length ) {
			settlement.householdList.remove( x => x === lodge );
			settlement.venueList.list.forEach( v => { let i = v.householdList.indexOf(lodge); if( i >= 0 ) v.householdList.splice(i,1); } );	// the tavern they lodged in
		}
		home.add(p);
	}
	let owner = ownerOf(world,home);
	if( owner ) p.settlement = owner;	// of their own settlement again
	p.visit.left = world.clock.day;
	Folk.sendAway( world, [p] );
};

return { Visitors };

});
