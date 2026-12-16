Module.add( 'visitors', ()=>{

// Visitors (Ken, 15-16 Dec 2026; Plan.md 9e). A visitor is a real sim person from the moment they arrive: seen
// walking, dressed by their job, keeping a day of their kind (Routine.Data: a trader's at the caravan, a troupe's
// evenings at the tavern), with a mind from the same tables as anyone's (Generate.people), kin and a home where they
// come from, and the news of it.
//
// Where they live is kept apart from where they stand, as a follower's is: a visitor belongs to the settlement they
// visit while there (its people, its day, a workplace if their kind works at one), sleeps where their kind may (its
// tavern, its open field, their own home), and carries visit { kind, from, fromName, cultureId, since, until, home }.
// Everyone in no settlement now is in world.awayList, with away set, and keeps no day: a visitor's kin at their home
// elsewhere (a household with away { place, name }), visitors gone home, and each settlement's own people who are
// away (the backstage: Ken, "for every 10 people generated, one and a half of them are not present in the town").
//
// The same people come again (Ken, 16 Dec 2026, d3): each settlement keeps its regulars of each kind
// (community.regulars), and the world its rares, who rotate through every settlement (world.rares). A new visitor
// is made only while a list is short of its size, so their number stays finite; one who comes again keeps their mind
// and memories. A new one may be someone away from a settlement made already, one chance in ten for each (fewer,
// when the world has more places where people live: Visitors.madeOdds); or else someone of any culture living
// anywhere, made now. Their role is the kind they come as, given when they are first drawn (Ken, d2).
//
//   Visitors.arrive(world, community, kindId, seed)   a visitor of a kind comes now (with their troupe), or null
//   Visitors.update(world, seed)                      each day: those whose stay is over go home, and some come
//   Visitors.here(community)                          the visitors in it now
//   Visitors.backstage(world, community, seed, held)  a settlement just made sends its share away (Sim)
//   Visitors.traded(world, person)                    a trade with the traveller keeps a trader a while (verb trade)
//   Visitors.hirelings(world, community, seed)        a town just made gets its regular hirelings (Sim)
//   Visitors.hired(world, person)                     a hireling the traveller hires (verb hire): a visiting one stays, a regular
//
// Hirelings (Ken, 16 Dec 2026; Plan.md 9e, step 7): adventurers for hire, each with one Legacy (person.hireling
// { legacy, hired }). The town's regulars live in it, lodging at its tavern, one for every 10 of its people (at least
// one). One rare comes at a time, an outlander (an Outland's: canonWorld.js), for three days, and when they go the next
// one comes; one who goes unhired is never drawn again, so they pile up nowhere a story could need them ("no
// persistence"). One the traveller hires becomes one of the town's regulars. 1 salt hires one until dismissed (the
// verbs hire and dismiss).

let Visitors = {};
let inWords = list => list.length < 2 ? list.join('') : list.slice(0,-1).join(', ')+' and '+list[list.length-1];
let nameOf = (world,p) => world.verbs.name(p.id);

// How many of each group are about at once, by a settlement's own people here: perTen, the average for every 10;
// cap, the most (Ken, 16 Dec 2026: traders "one trader per 10 people, with the variance of up to plus two"; the rest
// "never more than two per 10 people in the town, and generally trends to only one per 10").
// slot: a group of one, kept filled (Visitors.update), not paced.
Visitors.groups = {
	trader:	{ perTen: 1, cap: n => Math.floor(n/10) + 2 },
	other:	{ perTen: 1, cap: n => Math.floor(n*2/10) },
	hireling: { perTen: 0, cap: () => 1, slot: true }
};

// The kinds built. group: Visitors.groups. w: how often, within the group. from: 'lists' (regulars and rares),
// 'home' (the settlement's own people away, come home) or 'outland' (an outlander, made new each time). job: the sim's job they take up as this kind (left out:
// they keep their own). works: they work at the settlement's workplace for the job (a trader at its caravan).
// routine: their day (Routine.Data). stay: days, from and to, both included. lodge: where they may sleep, in order of
// choice (tavern, field, home). afterTrade: the days a trader stays at least after trading with the traveller.
// troupe: how many come together, from and to (their kin, at home with them). atHome: they are of the settlement
// (they talk and know as its people do). happening: the one that tells of their coming (happenings.js, arrives).
// why: what brought them, to them as 'you'. news: the happening's words, once they've come.
Visitors.kinds = {
	// Ken, 16 Dec 2026: "all traders always stay five days minimum", and "never leave less than 2 days after you've
	// traded with them".
	trader: { group: 'trader', w: 1, from: 'lists', job: 'trader', works: true, routine: 'trader', stay: [5,7], lodge: ['tavern','field'], afterTrade: 2, happening: 'trader',
		why: () => 'to sell the goods you brought, and buy what will sell at home',
		news: (world,p,c) => nameOf(world,p)+', a trader from '+p.visit.fromName+', has come to '+c.town+' with '+inWords(p.wares)+' from far off' },
	wayfarer: { group: 'other', w: 4, from: 'lists', routine: 'idle', stay: [1,2], lodge: ['tavern','field'], happening: 'wayfarer',
		why: (world,p) => 'passing through, on your way to '+p.visit.boundName+'; a night or two to rest',
		news: (world,p,c) => nameOf(world,p)+', a wayfarer from '+p.visit.fromName+' bound for '+p.visit.boundName+', has stopped in '+c.town },
	kin: { group: 'other', w: 2, from: 'home', routine: 'guest', stay: [3,7], lodge: ['home'], atHome: true, happening: 'kinHome',
		why: () => 'home for a few days from your travels, to see your family',
		news: (world,p,c) => nameOf(world,p)+' is home in '+c.town+' from their travels, for a few days' },
	messenger: { group: 'other', w: 2, from: 'lists', routine: 'messenger', stay: [1,2], lodge: ['tavern','field'], happening: 'messenger',
		why: (world,p) => 'to bring word from '+p.visit.fromName+' to '+world.verbs.name(p.visit.to)+', and carry back their answer',
		news: (world,p,c) => nameOf(world,p)+', a messenger from '+p.visit.fromName+', has come to '+c.town+' with word for '+world.verbs.name(p.visit.to) },
	journeyman: { group: 'other', w: 2, from: 'lists', routine: 'journeyman', stay: [3,7], lodge: ['tavern','field'], happening: 'journeyman',
		why: (world,p) => 'to ply your craft ('+world.verbs.job(p.id)+') where no one does it, from a table at the tavern',
		news: (world,p,c) => nameOf(world,p)+', a journeyman '+world.verbs.job(p.id)+' from '+p.visit.fromName+', has come to '+c.town+' and takes work at the tavern' },
	entertainer: { group: 'other', w: 1, from: 'lists', job: 'bard', routine: 'perform', stay: [3,5], lodge: ['tavern','field'], troupe: [1,3], happening: 'troupe',
		why: (world,p) => 'to perform at the tavern each evening, as a '+p.act+', for what the crowd will give',
		news: (world,p,c) => inWords( [p, ...p.visit.troupe.map( id => world.find(id) )].map( x => nameOf(world,x)+' ('+x.act+')' ) )+', '+(p.visit.troupe.length ? 'a troupe' : 'a performer')+' from '+p.visit.fromName+', '+(p.visit.troupe.length ? 'have' : 'has')+' come to '+c.town+' to perform each evening' },
	hireling: { group: 'hireling', w: 1, from: 'outland', job: 'adventurer', routine: 'idle', stay: [3,3], lodge: ['tavern','field'], happening: 'hireling',
		why: (world,p) => 'to find someone who will hire you, '+Visitors.legacyWords(p.hireling.legacy)+', for the road: '+Visitors.hirePrice+' salt, and you go with them until they dismiss you',
		news: (world,p,c) => nameOf(world,p)+', '+Visitors.legacyWords(p.hireling.legacy)+' from '+p.visit.fromName+', far off, has come to '+c.town+' looking to be hired' }
};
Visitors.hirePrice = 1;	// salt, for as long as they're wanted (Ken, 16 Dec 2026: "1 salt for an infinite number of days until killed or dismissed")
Visitors.legacy = rng => rng.one( Object.keys(Canon.legacies) );
// A Legacy as talk says it, with its article: "an earth mage" (its id is "earthMage").
Visitors.legacyWords = id => { let w = id.replace(/([A-Z])/g,' $1').toLowerCase(); return (/^[aeiou]/.test(w) ? 'an ' : 'a ')+w; };
// A hireling as their talk tells it (context.js selfText).
Visitors.hirelingWords = p => 'an adventurer for hire, '+Visitors.legacyWords(p.hireling.legacy)+' ('+Canon.legacies[p.hireling.legacy]+'): '+(p.hireling.hired ? 'hired by the traveller, going where they go until they dismiss you' : 'anyone may hire you for '+Visitors.hirePrice+' salt, and you go with them until they dismiss you');
// What a trader may carry, rolled for each when they first trade (Ken, 16 Dec 2026: "roll randomly for the moment
// because that will at least start to establish categories. don't worry if it overlaps the town or any other current
// trader"): the item kinds' uses (tools/things.js USES), without those that stand in a house (furniture, fixture,
// door) and other. A trader keeps theirs from visit to visit.
Visitors.wares = ['food','drink','tool','weapon','armour','clothing','container','light','medicine','potion','trade good','treasure','book','toy','instrument','ritual'];
Visitors.waresEach = [2,3];
// What an entertainer does (Ken, 16 Dec 2026: "singers, jugglers, actors, make a list"), one each, kept.
Visitors.acts = ['singer','minstrel','juggler','acrobat','actor','puppeteer','storyteller','dancer','fire-eater','animal trainer','fortune-teller'];
// A journeyman's crafts: the sim's jobs a settlement may lack a workplace for. One the settlement lacks is chosen
// when they are first drawn, and kept.
Visitors.crafts = ['doctor','alchemist','enchanter','jeweler','glassBlower','scribe','cobbler','tailor','armorer','bowyer','blacksmith','carpenter','mason','brewer'];
// The trades of a new visitor of a kind that keeps its own (a wayfarer, a messenger): ordinary work.
Visitors.trades = ['farmer','shepherd','hunter','fisher','botanist','mason','carpenter','brewer','tailor','cobbler','blacksmith','miner','scribe','guard','servant'];
[...Visitors.crafts, ...Visitors.trades, ...Object.values(Visitors.kinds).map( k => k.job ).filter( j => j )].forEach( j => { if( !JobTypeHash[j] ) throw new Error( 'Visitors: no job "'+j+'" (dataAspect.js)' ); } );

Visitors.regularShare = 0.75;	// of those who come from lists, 3 of 4 are the settlement's regulars; the rest, rares
Visitors.rareBase = 5;	// the world's rares of each kind: 5, and one for each settlement of 10 or more made (Ken)
Visitors.awayShare = 0.15;	// a settlement's own people away when it is made, for each one there (Ken: "one and a half per 10")
// The chance, for each settlement made, that a new visitor is one of its people away: one in ten, or one in the number
// of the world's places where people live, if that is more (Ken, 16 Dec 2026, d3: "some assumption that there are
// going to be at least 10 towns so there's a 1 in 10 chance of a visitor being from each already generated town").
Visitors.madeOdds = () => 1 / Math.max( 10, Canon.World.places.filter( p => p.who && p.who.trim() ).length );

Visitors.isVisitor = p => !!p.visit && !p.away && !Visitors.kinds[p.visit.kind].atHome;	// here from elsewhere, not one of the settlement's own come home
Visitors.here = community => community.personList.list.filter( p => p.visit );
Visitors.residents = community => community.personList.list.filter( p => !p.visit );	// its own people here now
Visitors.groupHere = (community,group) => Visitors.here(community).filter( p => Visitors.kinds[p.visit.kind].group === group );
Visitors.average = (community,group = 'trader') => Visitors.residents(community).length / 10 * Visitors.groups[group].perTen;
Visitors.cap = (community,group = 'trader') => Visitors.groups[group].cap( Visitors.residents(community).length );
Visitors.regularsSize = (community,k) => Visitors.cap(community,k.group);
Visitors.raresSize = world => Visitors.rareBase + world.communities.filter( c => Visitors.residents(c).length >= 10 ).length;
// Where someone away is, in their kin's words.
Visitors.whereAway = p => p.household && p.household.away ? 'at home in '+p.household.away.name : 'away, travelling';
let listed = world => new Set( [ ...world.communities.flatMap( c => Object.values(c.regulars).flat() ), ...Object.values(world.rares).flat() ] );
let ownerOf = (world,household) => world.communities.find( c => c.householdList.list.includes(household) ) || null;
let settlementName = (world,c) => c === world.town ? Canon.Data.settlement.name : world.area(c.areaId).name;

// Where a visitor comes from, for their talk: { name, summary, who, region (the world's place that is its region) }.
Visitors.homeOf = function(world,p) {
	let place = Canon.World.places.find( x => x.id === p.visit.from );
	if( place ) {
		let region = Canon.regionOf(place);
		if( !region ) throw new Error( 'Visitors: '+place.name+', '+p.id+'\'s home, is off no region (canonWorld.js)' );
		return { name: place.name, summary: place.summary, who: place.who, region };
	}
	let o = Canon.outland(p.visit.from);
	if( o ) return { name: o.name, summary: o.land, who: o.folk, region: null, outland: o };	// a far land: near them is only where they stand
	let c = world.communityHash[p.visit.from];
	if( !c ) throw new Error( 'Visitors: '+p.id+' comes from "'+p.visit.from+'", no place of the world, no Outland and no settlement made' );
	let a = c === world.town ? world.areaHash.town : world.area(c.areaId);
	let region = Canon.World.places.find( x => x.id === a.region );
	if( !region ) throw new Error( 'Visitors: '+a.name+', '+p.id+'\'s home, is in no region of the world ('+a.region+')' );
	return { name: settlementName(world,c), summary: c === world.town ? Canon.Data.settlement.summary : a.shows || 'a '+c.kind+' of the '+Canon.culture(c.cultureId).name, who: Canon.culture(c.cultureId).name, region };
};

// Where visitors of a culture come from, when one is made: the world's places where people live, each with each culture
// it names in who, but not the place the settlement itself stands in. Every culture there must have its kit (Ken, 16
// Dec 2026: "we need to pull randomly from all cultures that exist. and if that culture's kit is not written, then
// we'll just have to write it"). Each: { place, culture }.
Visitors.origins = function(world,community) {
	let W = Canon.World;
	let here = community === world.town ? W.places.find( p => p.name === Canon.Data.town.place ) : W.places.find( p => p.id === world.area(community.areaId).region );
	let bare = name => name.replace(/^the /i,'');
	let out = [];
	W.places.filter( p => p !== here && p.who ).forEach( place => {
		W.cultures.filter( c => place.who.includes( bare(c.name) ) ).forEach( culture => {
			if( !W.kits[culture.id] ) throw new Error( 'Visitors: '+culture.name+' live in '+place.name+' and have no kit: node tools/kit.js '+culture.id+' writes one' );
			out.push({ place, culture });
		});
	});
	if( !out.length ) throw new Error( 'Visitors: no place of the world names, in who, a culture of the world (canonWorld.js)' );
	return out;
};

// Where a visitor of this kind would sleep in the settlement, the first of the kind's lodge it has: { at: 'tavern',
// venue }, { at: 'field' } (every settlement has one) or { at: 'home' } (their own); null when it has none of them.
Visitors.lodging = function(community,k) {
	for( let at of k.lodge ) {
		if( at === 'tavern' ) {
			let venue = community.venueList.find( x => x.type.id === 'tavern' );
			if( venue ) return { at, venue };
		}
		else if( at === 'field' ) {
			if( !community.field ) throw new Error( 'Visitors: '+community.areaId+' has no field: built before every settlement had one (16 Dec 2026); build it anew' );
			return { at };
		}
		else if( at === 'home' ) return { at };
		else throw new Error( 'Visitors: no lodging "'+at+'" (tavern, field, home)' );
	}
	return null;
};

// A visitor of this kind comes to the settlement now, with their troupe if the kind has one, or null when none can:
// its group is at its cap, or it has no workplace for a kind that works, or nowhere they may sleep, or no one can
// come (the list drawn from is full and all on it are visiting elsewhere; for kin, none of its own is away). seed:
// the sim's; what is rolled is seeded by it, the settlement, the day and the kind, and the sim's own random numbers
// are put back after. Returns the visitor (the troupe's first).
Visitors.arrive = function(world,community,kindId,seed) {
	let k = Visitors.kinds[kindId];
	if( !k ) throw new Error( 'Visitors: no kind "'+kindId+'" (Visitors.kinds: '+Object.keys(Visitors.kinds).join(', ')+')' );
	let room = Visitors.cap(community,k.group) - Visitors.groupHere(community,k.group).length;
	if( room <= 0 ) return null;
	let market = k.works ? community.venueList.find( x => x.type === JobTypeHash[k.job].venueType ) : null;
	let lodging = Visitors.lodging(community,k);
	if( (k.works && !market) || !lodging ) return null;	// nowhere for them to work or sleep: they pass it by

	let day = world.verbs.time().day;
	let rng = Generate.generatorFor( seed+':visitor:'+community.id+':'+day+':'+kindId );
	let taken = listed(world);
	let p = null, ids = null;
	if( k.from === 'home' ) {
		let free = world.awayList.list.filter( x => x.community === community && community.householdList.list.includes(x.household) && !taken.has(x.id) );
		if( !free.length ) return null;
		p = rng.one(free);
	}
	else if( k.from === 'lists' ) {
		let regular = rng.chance(Visitors.regularShare);
		ids = regular ? (community.regulars[kindId] = community.regulars[kindId] || []) : (world.rares[kindId] = world.rares[kindId] || []);
		let size = regular ? Visitors.regularsSize(community,k) : Visitors.raresSize(world);
		let living = ids.map( id => world.personAnywhere(id) ).filter( x => x );	// the dead are no longer of it: one is made in their place
		let free = living.filter( x => x.away );
		if( !free.length && living.length >= size ) return null;	// all of them are visiting elsewhere
		if( free.length ) { p = rng.one(free); ids = null; }
	}
	let kept = Math.rngState();
	Math.seedRandom( rng.int(0,2147483646) );
	try {
		if( !p ) p = k.from === 'outland' ? outlander( world, community, rng, seed ) : fromMade( world, community, rng, taken ) || make( world, community, k, rng, seed );
		if( ids ) ids.push(p.id);
		let troupe = [];
		if( k.troupe ) {
			let want = Math.min( rng.int(k.troupe[0],k.troupe[1]), room ) - 1;
			let theirs = p.household.memberList.filter( x => x !== p && x.isAlive && x.away && x.age >= 14 && !taken.has(x.id) );
			while( troupe.length < want && theirs.length ) troupe.push( theirs.splice( rng.int(0,theirs.length-1), 1 )[0] );
		}
		let visit = come( world, community, p, k, lodging, market, day, rng, null );
		visit.troupe = troupe.map( x => x.id );
		troupe.forEach( x => come( world, community, x, k, lodging, market, day, rng, visit ) );
		return p;
	} finally {
		Math.rngRestore(kept);
	}
};

// Someone away from another settlement made, to come as a visitor: each such settlement, with Visitors.madeOdds, may
// send one of its grown people away, free of every list; or null.
function fromMade(world,community,rng,taken) {
	for( let c of world.communities ) {
		if( c === community || !rng.chance( Visitors.madeOdds() ) ) continue;
		let free = world.awayList.list.filter( x => x.community === c && c.householdList.list.includes(x.household) && !x.isMinor && !taken.has(x.id) );
		if( free.length ) return rng.one(free);
	}
	return null;
}

// Someone new to come as a visitor, at home with their kin (all of them in world.awayList), from one of the world's
// places where people live, of a culture living there; their minds rolled from the same tables as anyone's, and the
// news of home theirs to tell.
function make(world,community,k,rng,seed) {
	let { place, culture: c } = rng.one( Visitors.origins(world,community) );
	let culture = Sim.cultureBase(c.id);
	let p = new Person( culture, community, JobTypeHash[k.job || rng.one(Visitors.trades)], null, { visit: { from: place.id, fromName: place.name, cultureId: c.id } } );
	let party = kinOf( world, community, p, place );
	party.forEach( x => { x.circle = new Circle( x.id, 0, 0, community.personRadius ); } );
	party.forEach( x => {
		if( !x.isAlive ) return community.ancestorList.add(x);
		x.away = true;
		world.awayList.add(x);
	});
	let living = party.filter( x => x.isAlive );
	Generate.people( world, community, living, living, seed+':visitor:'+p.id, new Map(), Canon.fortunes.find( f => f.id === 'steady' ) );	// where they come from has no fortune of its own yet
	// The news of home: what they know of where they live, firsthand, to tell.
	let day = world.verbs.time().day;
	let firsthand = { [p.id]: { from: 'their own', day, sure: 1 } };
	Knowledge.add( world, { text: place.name+', as '+nameOf(world,p)+' knows it from living there: '+place.summary+' Who is there: '+place.who, about: [place.id], kind: 'place', scope: 'holders', holders: firsthand, juice: 0.6, urgency: 'news', by: 'sim' } );
	if( place.dangers ) Knowledge.add( world, { text: 'The dangers of '+place.name+', from '+nameOf(world,p)+': '+place.dangers, about: [place.id], kind: 'place', scope: 'holders', holders: firsthand, juice: 0.7, urgency: 'news', by: 'sim' } );
	return p;
}

// An outlander, made now to come as a visitor: of an Outland drawn at random, alone (their kin are far off, and nothing
// here knows them), away until they come; their mind rolled from the same tables as anyone's.
function outlander(world,community,rng,seed) {
	let o = rng.one(Canon.World.outlands);
	let culture = Sim.cultureBase(o.id);
	let p = new Person( culture, community, JobTypeHash.adventurer, null, { single: true } );
	p.surname = culture.generateSurname(p.nameFirst);
	let home = new Household();
	home.away = { place: o.id, name: o.name, cultureId: o.id };
	home.add(p);
	home.freezeId();
	p.circle = new Circle( p.id, 0, 0, community.personRadius );
	p.away = true;
	world.awayList.add(p);
	Generate.people( world, community, [p], [p], seed+':visitor:'+p.id, new Map(), Canon.fortunes.find( f => f.id === 'steady' ) );
	return p;
}

// One away comes to the settlement as a visitor of this kind: out of world.awayList, into its people, taking up the
// kind's role (a trader's job and wares, a journeyman's craft, an entertainer's act: theirs from then on), at work at
// its workplace if the kind works, sleeping where their kind may. With: the troupe's first one's visit, for one who
// comes with them. Returns the visit.
function come(world,community,p,k,lodging,market,day,rng,withVisit) {
	let home = p.household;
	if( !home ) throw new Error( 'Visitors: '+p.id+' has no home to come from' );
	let owner = ownerOf(world,home);	// the settlement made they live in, or none (a place not made: home.away)
	if( !home.away && !owner ) throw new Error( 'Visitors: '+p.id+'\'s home is in no settlement made, nor away' );
	let kindId = Object.keys(Visitors.kinds).find( id => Visitors.kinds[id] === k );
	let from = k.atHome ? {} : home.away ? { from: home.away.place, fromName: home.away.name, cultureId: home.away.cultureId } : { from: owner.areaId, fromName: settlementName(world,owner), cultureId: p.culture.id };	// their own culture: a settlement may hold newcomers (its Mix)
	if( !k.atHome && !from.cultureId ) throw new Error( 'Visitors: '+p.id+' comes from '+from.fromName+' and has no culture of theirs (visit.cultureId)' );
	world.awayList.remove( x => x === p );
	p.away = false;
	if( !k.atHome ) p.community = community;	// a rare visits many settlements: while here, they are of this one
	p.visit = Object.assign( {}, from, { kind: kindId, since: day, until: withVisit ? withVisit.until : day + rng.int(k.stay[0],k.stay[1]), home } );
	// Their role, theirs from now on.
	if( k.job && p.jobType.id !== k.job ) { p.jobType = JobTypeHash[k.job]; p.jobFocus = p.jobType; }
	if( kindId === 'journeyman' && !Visitors.crafts.includes(p.jobType.id) ) {
		let lacking = Visitors.crafts.filter( j => !community.venueList.find( v => v.type === JobTypeHash[j].venueType ) );
		p.jobType = JobTypeHash[ rng.one( lacking.length ? lacking : Visitors.crafts ) ];
		p.jobFocus = p.jobType;
	}
	if( kindId === 'trader' && !p.wares ) {
		let left = Visitors.wares.slice();
		p.wares = [];
		for( let n = rng.int(Visitors.waresEach[0],Visitors.waresEach[1]) ; n > 0 ; n-- ) p.wares.push( left.splice( rng.int(0,left.length-1), 1 )[0] );
	}
	if( kindId === 'entertainer' && !p.act ) p.act = rng.one(Visitors.acts);
	if( kindId === 'hireling' && !p.hireling ) p.hireling = { legacy: Visitors.legacy(rng), hired: false };
	if( kindId === 'messenger' ) {
		let to = rng.one( Visitors.residents(community).filter( x => x.mind && !x.isMinor && x.isAlive && x !== world.player ) );	// never the traveller: their home is no place in town
		p.visit.to = to.id;
		p.visit.host = to.household;
	}
	if( kindId === 'wayfarer' ) {
		let bound = rng.one( Visitors.origins(world,community).filter( o => o.place.name !== p.visit.fromName ) );
		p.visit.bound = bound.place.id;
		p.visit.boundName = bound.place.name;
	}
	if( k.works ) {
		p.venue = market;
		market.workerAdd(p);
	}
	else p.venue = null;	// works nowhere here
	let at;
	if( lodging.at === 'home' ) at = home.circle;
	else {
		home.remove(p);
		let lodge = withVisit ? world.find(withVisit.troupeLodge) : null;
		if( !lodge ) {
			lodge = new Household();
			lodge.add(p);
			if( lodging.at === 'tavern' ) lodge.mergeIntoVenue(lodging.venue);
			else lodge.campAt(community.field);
			community.householdList.add(lodge);
			lodge.freezeId();
		}
		else lodge.add(p);	// a troupe shares one
		p.visit.troupeLodge = lodge.id;
		at = lodging.at === 'tavern' ? lodging.venue.circle : community.field.circle;
	}
	p.circle = new Circle( p.id, at.x, at.y, community.personRadius );
	community.personList.add(p);
	return p.visit;
}

// A visitor's family, at home in place: parents, and a spouse and children for some, as the culture has them (its
// marrying age, how many marry); the old among the parents dead. Every one a real person, generated as anyone is,
// for consistency (Ken: "simply let it get generated"). Returns the visitor and their kin; all the living, the
// visitor too, are of their home's household there, which the visitor leaves while they visit.
function kinOf(world,community,p,place) {
	let culture = p.culture;
	let job = p.jobType;
	let child = JobTypeHash.child;
	let make = (gender,age,dead) => new Person( culture, community, age < culture.ageOfMajority ? child : job, null, { gender, age, dead } );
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
	// Surnames as the builder gives them (CommunityBuilder): a wife takes her husband's, children their father's.
	father.surname = culture.generateSurname(father.nameFirst);
	mother.surname = father.surname;
	let husband = spouse && (p.isMale ? p : spouse);
	if( !spouse || p.isMale ) p.surname = father.surname;
	if( spouse ) {
		if( p.isFemale ) husband.surname = culture.generateSurname(husband.nameFirst);
		(p.isMale ? spouse : p).surname = husband.surname;
	}
	party.filter( x => !x.surname ).forEach( x => { x.surname = x.father.surname; } );	// the children
	let home = new Household();
	home.away = { place: place.id, name: place.name, cultureId: p.visit.cultureId };	// not in a settlement made: no house of it, nothing ticks there; its people of the visitor's culture
	party.filter( x => x.isAlive ).forEach( x => home.add(x) );
	home.freezeId();	// its id stays when the visitor, perhaps its head, sets out
	return party;
}

// A settlement just made has its share of its own people away (Visitors.awayShare; Ken, 16 Dec 2026: "for every 10
// people generated, one and a half of them are not present"): grown sons and daughters of its homes, made now, who
// live there and are off travelling, in world.awayList, keeping no day, to be visitors elsewhere, or come home for a
// few days (kin). They are made, not taken from those there: a settlement's story names everyone in it
// (canonData.js), and the town keeps its size. Each has a trade of their own (Visitors.trades) until they are drawn
// as a visitor and take up its role, and a mind rolled from the same tables as anyone's. held: the ids of those whose
// families stay as they are (the quest test cast, whose sample quests rest on them). Returns them.
Visitors.backstage = function(world,community,seed,held) {
	if( !(held instanceof Set) ) throw new Error( 'Visitors.backstage: held is a Set of the ids of those whose families stay as they are' );
	let culture = community.culture;
	let rng = Generate.generatorFor( seed+':backstage:'+community.areaId );
	let count = Math.round( community.personList.list.length * Visitors.awayShare );
	let oldest = 40;
	// A home's mother with a husband, old enough to have a grown child: the couple a son or daughter comes of.
	let mothers = community.householdList.list.filter( h => !h.memberList.some( o => held.has(o.id) ) )
		.flatMap( h => h.memberList.filter( o => o.isFemale && o.spouse && o.isAlive && o.age - culture.marryingAge >= culture.ageOfMajority ) );
	let gone = [];
	let kept = Math.rngState();
	Math.seedRandom( rng.int(0,2147483646) );
	try {
		for( let i = 0 ; i < count && mothers.length ; i++ ) {
			let mother = rng.one(mothers);
			let father = mother.spouse;
			let age = rng.int( culture.ageOfMajority, Math.min( oldest, mother.age - culture.marryingAge ) );
			let p = new Person( mother.culture, community, JobTypeHash[rng.one(Visitors.trades)], null, { gender: rng.chance(0.5) ? 'M' : 'F', age } );	// their mother's culture: she may be a newcomer (the settlement's Mix)
			p.mother = mother;
			p._father = father;
			p.surname = father.surname;
			mother.household.add(p);
			p.circle = new Circle( p.id, mother.household.circle.x, mother.household.circle.y, community.personRadius );
			p.away = true;
			world.awayList.add(p);
			gone.push(p);
		}
	} finally {
		Math.rngRestore(kept);
	}
	if( gone.length ) Generate.people( world, community, gone, gone, seed+':backstage:'+community.areaId, new Map(), community.fortune );
	return gone;
};

// Each new day, the visitors whose stay is over go home; then visitors may come to the town: for each group, each
// day with the chance that keeps its average (Visitors.average, over its kinds' mean stay), one of a kind drawn by
// weight, to at most its cap.
Visitors.update = function(world,seed) {
	let day = world.verbs.time().day;
	if( world.visitorsDay === day ) return;
	world.visitorsDay = day;
	world.communities.forEach( community => {
		Visitors.here(community).filter( p => p.visit.until < day ).forEach( p => Visitors.leave(world,community,p) );
	});
	// Who comes to the town: its people are the ones who'd see it (happenings.js); a settlement beyond it, later.
	let rng = Generate.generatorFor( seed+':visitors:'+day );
	Object.keys(Visitors.groups).filter( group => !Visitors.groups[group].slot ).forEach( group => {
		let kinds = Object.entries(Visitors.kinds).filter( ([,k]) => k.group === group );
		let total = kinds.reduce( (s,[,k]) => s + k.w, 0 );
		// The days each arrival keeps people here: its stay (they go the day after until: one more), times how many
		// come together (a troupe).
		let stay = kinds.reduce( (s,[,k]) => s + k.w * ((k.stay[0]+k.stay[1])/2 + 1) * (k.troupe ? (k.troupe[0]+k.troupe[1])/2 : 1), 0 ) / total;
		if( !rng.chance( Math.min( 0.9, Visitors.average(world.town,group) / stay ) ) ) return;
		let roll = rng.next() * total, kindId = kinds[kinds.length-1][0];
		for( let [id,k] of kinds ) { if( (roll -= k.w) < 0 ) { kindId = id; break; } }
		let p = Visitors.arrive( world, world.town, kindId, seed );
		if( p ) Visitors.told( world, p );
	});
	// A slot's group, kept filled: when one goes, the next comes (a rare hireling).
	Object.keys(Visitors.groups).filter( group => Visitors.groups[group].slot && !Visitors.groupHere(world.town,group).length ).forEach( group => {
		Object.keys(Visitors.kinds).filter( id => Visitors.kinds[id].group === group ).forEach( kindId => {
			let p = Visitors.arrive( world, world.town, kindId, seed );
			if( p ) Visitors.told( world, p );
		});
	});
};

// A town just made gets its regular hirelings: one for every 10 of its people, at least one, each of the town's culture
// or, as its Mix has it, of its newcomers'; alone, lodging at its tavern (or its field, without one), with a Legacy and a
// mind rolled as anyone's. Made, not taken from its people, as the backstage are: its story names everyone. Returns them.
Visitors.hirelings = function(world,community,seed) {
	let rng = Generate.generatorFor( seed+':hirelings:'+community.areaId );
	let count = Math.max( 1, Math.floor( Visitors.residents(community).length / 10 ) );
	let lodging = Visitors.lodging( community, { lodge: ['tavern','field'] } );
	let made = [];
	let kept = Math.rngState();
	Math.seedRandom( rng.int(0,2147483646) );
	try {
		for( let i = 0 ; i < count ; i++ ) {
			let culture = community.communityBuilder.cultureFor(JobTypeHash.adventurer);
			let p = new Person( culture, community, JobTypeHash.adventurer, null, { single: true } );
			p.surname = culture.generateSurname(p.nameFirst);
			p.hireling = { legacy: Visitors.legacy(rng), hired: false };
			let lodge = new Household();
			lodge.add(p);
			if( lodging.at === 'tavern' ) lodge.mergeIntoVenue(lodging.venue);
			else lodge.campAt(community.field);
			community.householdList.add(lodge);
			lodge.freezeId();
			let at = lodging.at === 'tavern' ? lodging.venue.circle : community.field.circle;
			p.circle = new Circle( p.id, at.x, at.y, community.personRadius );
			community.personList.add(p);
			made.push(p);
		}
	} finally {
		Math.rngRestore(kept);
	}
	Generate.people( world, community, made, made, seed+':hirelings:'+community.areaId, new Map(), community.fortune );
	return made;
};
// The traveller hires a hireling (the verb hire): hired, until dismissed. A visiting one becomes one of the town's
// regulars (Ken, 16 Dec 2026: "if the player found them worthwhile enough to hire, then they return to the town as a
// regular instead of a rare"): no longer visiting, of the town, lodging where they lodge.
Visitors.hired = function(world,p) {
	if( !p.hireling ) throw new Error( 'Visitors.hired: '+p.id+' is no hireling' );
	p.hireling.hired = true;
	if( !p.visit ) return;
	if( p.community !== world.town ) throw new Error( 'Visitors.hired: '+p.id+' visits '+p.community.areaId+', and only the town keeps hirelings' );
	p.visit = null;
};
// A trade with the traveller: a trader stays at least afterTrade days more (Ken, 16 Dec 2026).
Visitors.traded = function(world,p) {
	if( !p.visit || p.away ) return;	// not a visitor here: nothing to keep
	let k = Visitors.kinds[p.visit.kind];
	if( k.afterTrade ) p.visit.until = Math.max( p.visit.until, world.verbs.time().day + k.afterTrade );
};
// That a visitor has come, as the happening of their kind (happenings.js): told by those who saw them come (those at
// their workplace or their lodging, their household, the one they bring word to), and a lead like any happening's.
Visitors.told = function(world,p) {
	let kind = Visitors.kinds[p.visit.kind];
	let k = Happen.kinds[kind.happening];
	if( !k || k.arrives !== p.visit.kind ) throw new Error( 'Visitors: the happening "'+kind.happening+'" isn\'t the arrival of a '+p.visit.kind+' (Happen.kinds, arrives)' );
	let day = world.verbs.time().day;
	let text = kind.news( world, p, { town: Canon.Data.settlement.name } );
	let lodgedAt = p.community.venueList.find( v => v.householdList.includes(p.household) );
	let saw = [ ...(p.venue ? p.venue.workerArray : []), ...(lodgedAt ? lodgedAt.workerArray : []), ...p.household.memberList, ...(p.visit.host ? p.visit.host.memberList : []) ];
	let holders = { [p.id]: { from: 'their own', day, sure: 1 } };
	saw.filter( w => w !== p && w.isAlive && !w.away && w.mind && !holders[w.id] ).forEach( w => { holders[w.id] = { from: 'saw it', day, sure: 1 }; } );
	let fact = Knowledge.add( world, { text, about: [p.id], kind: 'event', scope: 'holders', holders, juice: k.juice, urgency: k.urgency, by: 'sim' } );
	let h = world.happenings;
	h.list.push({ id: 'h'+(h.next++), kind: kind.happening, scope: 'town', day, until: day + k.lasts, text, about: [p.id], fact: fact.id });
};
// A visitor goes home: out of the settlement's people, its workplace and their lodging, back into their home's
// household, away (world.awayList), mind and all, to come again.
Visitors.leave = function(world,community,p) {
	if( !p.visit ) throw new Error( 'Visitors.leave: '+p.id+' isn\'t visiting' );
	let home = p.visit.home;
	if( !home ) throw new Error( 'Visitors.leave: '+p.id+' has no home to go back to (visit.home)' );
	if( p.following ) p.following = null;
	community.personList.remove( x => x === p );
	if( p.venue && Visitors.kinds[p.visit.kind].works ) { delete p.venue.workerHash.hash[p.id]; p.venue = null; }
	let lodge = p.household;
	if( lodge !== home ) {
		lodge.remove(p);
		if( !lodge.memberList.length ) {
			community.householdList.remove( x => x === lodge );
			community.venueList.list.forEach( v => { let i = v.householdList.indexOf(lodge); if( i >= 0 ) v.householdList.splice(i,1); } );	// the tavern they lodged in
		}
		home.add(p);
	}
	let owner = ownerOf(world,home);
	if( owner ) p.community = owner;	// of their own settlement again
	p.visit.left = world.verbs.time().day;
	p.away = true;
	world.awayList.add(p);
};

return { Visitors };

});
