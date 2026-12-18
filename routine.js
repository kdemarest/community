Module.add('routine',function() {

// Daily routines, as Skyrim's AI packages (Plan.md, phase 4; NPC Minds.md, d2). They replace the
// 24-letter schedule strings ('......mEwwwwEswwwvEssrr.'), whose hours a model counts badly.
//
// A routine is a list of packages, each a block of the day:
//   { from: 6, to: 12, do: 'work', at: 'work', if: 'restDay', unless: 'nightWatch' }
//   from, to: whole hours, 0 to 24. to before from runs past midnight (from 22 to 6).
//   do: the activity (Routine.activityHash): sleep, rise, eat, work, shop, visit, drink, rest, play,
//       school, pray, beg.
//   at: where (Routine.placeHash): a kind of place (home, work, eatery, tavern, shop, kin, temple,
//       school, entertainment), or several with weights ({ home: 2, tavern: 1 }), picked once each
//       time the package begins. Left out, the activity's own.
//   if, unless: a condition's name (Routine.conditionHash): the package counts only while it holds,
//       or doesn't.
// For each hour the first package that covers it, and whose conditions hold, wins: so the exceptions
// (a rest day, the night watch) go on top, as in Skyrim's package stack. Every routine covers every
// hour with packages that have no condition, so someone always has something to do (checked below).
// A quest's or a mind's goTo overrides the routine until resume(), as a Skyrim quest package does.

let Routine = {};

// What each activity is, in words for the log (--follow), and where it happens unless a package says.
Routine.activityHash = {
	sleep:	{ text: 'sleeping',				at: 'home' },
	rise:	{ text: 'getting up',			at: 'home' },
	eat:	{ text: 'eating',				at: { home: 2, eatery: 1 } },
	work:	{ text: 'working',				at: 'work' },
	shop:	{ text: 'shopping',				at: 'shop' },
	visit:	{ text: 'visiting family',		at: 'kin' },
	drink:	{ text: 'drinking',				at: 'tavern' },
	rest:	{ text: 'taking their ease',	at: { home: 3, entertainment: 1, tavern: 1 } },
	play:	{ text: 'playing',				at: { home: 3, kin: 1 } },
	school:	{ text: 'at school',			at: 'school' },
	pray:	{ text: 'at prayer',			at: 'temple' },
	beg:	{ text: 'begging',				at: { shop: 2, tavern: 1, temple: 1 } },
	perform: { text: 'performing',			at: 'tavern' },	// entertainers who visit (visitors.js)
	errand:	{ text: 'on an errand',			at: 'host' }	// a messenger who visits, at the home of the one they bring word to
};

// How near home a venue is, as a weight: the nearer, the likelier.
function nearHome(person,venue) {
	let home = person.household.circle;
	let unit = person.community.unitCircle.radius;
	return 1/(1+Distance.get(venue.circle.x-home.x,venue.circle.y-home.y)/unit);
}
function venueNearHome(person,test) {
	let picker = new Pick.Table().scanArray( person.community.venueList.list, venue => test(venue) ? nearHome(person,venue) : 0 );
	return picker.pickAllowEmpty();
}

// Where each kind of place is, for a person: a venue or a home. A town may lack a tavern, a shop, a
// temple, a school or a theater, or someone any kin with a home of their own: then they stay home,
// which is the honest answer, not a stand-in (every person has a home).
Routine.placeHash = {
	home:	person => person.household,
	work:	person => {
		if( !person.venue ) throw new Error( 'Routine: '+person.id+' ('+person.jobType.id+') has a work package but no workplace: give the job another routine (Routine.forJob)' );
		return person.venue;
	},
	eatery:	person => venueNearHome( person, venue => venue.type.id === 'tavern' ) || person.household,
	tavern:	person => venueNearHome( person, venue => venue.type.servesLiquor ) || person.household,
	shop:	person => venueNearHome( person, venue => venue.type.isShop && venue !== person.venue ) || person.household,
	temple:	person => venueNearHome( person, venue => venue.type.id === 'temple' ) || person.household,
	school:	person => venueNearHome( person, venue => venue.type.id === 'school' ) || person.household,
	entertainment: person => venueNearHome( person, venue => venue.produces.id === 'entertainment' ) || person.household,
	// The home a visitor has come to (visit.host: a messenger's recipient's; visitors.js).
	host:	person => {
		let h = person.visit && person.visit.host;
		if( !h ) throw new Error( 'Routine: '+person.id+' has a package at their host, and no host (visit.host; visitors.js)' );
		return h;
	},
	kin:	person => {
		let kin = [ person.mother, person.father, ...(person.mother ? person.siblingList : []), ...person.childList, ...(person.spouse ? [person.spouse.mother, person.spouse.father] : []) ];
		let homes = [];
		kin.forEach( k => {
			if( k && k.isAlive && k.household && !k.offStage && k.household !== person.household && !homes.includes(k.household) ) homes.push(k.household);	// one away is far off (visitors.js)
		});
		if( !homes.length ) return person.household;
		return homes[ Math.randInt(0,homes.length) ];
	}
};

// Conditions a package may name in if or unless.
Routine.conditionHash = {
	// Every seventh day the town rests: no work for most.
	restDay:	(person,day) => day % 7 === 6,
	// A rest day they keep though their job works it, tolerated or hidden (an exception, generate.js).
	restDayOff:	(person,day) => day % 7 === 6 && person.mind.exceptions.some( x => x.id === 'restDay' && x.how !== 'suffered' ),
	// Half of each barracks' guards keep the night watch: the second, fourth... by id, so it is the
	// same each day and needs no roll.
	nightWatch:	(person) => {
		if( !person.venue ) return false;
		let guards = person.venue.workerArray.filter( w => w.jobType.id === 'guard' ).map( w => w.id ).sort();
		return guards.indexOf(person.id) % 2 === 1;
	}
};

const restDay = [
	{ if: 'restDay', from: 9, to: 12, do: 'pray' },
	{ if: 'restDay', from: 12, to: 14, do: 'eat', at: { home: 1, kin: 1 } },
	{ if: 'restDay', from: 14, to: 20, do: 'rest', at: { home: 2, kin: 2, entertainment: 1, tavern: 1 } }
];

// The rest day, for those whose job works it but who keep it anyway (restDayOff, above).
const restDayOff = restDay.map( p => Object.assign( {}, p, { if: 'restDayOff' } ) );

Routine.Data = {
	// Shopkeepers and craftsfolk: the town's ordinary day.
	trade: [
		...restDay,
		{ from: 23, to: 6, do: 'sleep' },
		{ from: 6, to: 7, do: 'rise' },
		{ from: 7, to: 8, do: 'eat' },
		{ from: 8, to: 12, do: 'work' },
		{ from: 12, to: 13, do: 'eat', at: { eatery: 1, home: 1 } },
		{ from: 13, to: 17, do: 'work' },
		{ from: 17, to: 18, do: 'visit' },
		{ from: 18, to: 19, do: 'eat' },
		{ from: 19, to: 20, do: 'shop' },
		{ from: 20, to: 23, do: 'rest' }
	],
	// Farms, fields, pastures, mines: up early, to bed early, a drink after work.
	early: [
		...restDay,
		{ from: 21, to: 5, do: 'sleep' },
		{ from: 5, to: 6, do: 'rise' },
		{ from: 6, to: 12, do: 'work' },
		{ from: 12, to: 13, do: 'eat', at: 'work' },
		{ from: 13, to: 17, do: 'work' },
		{ from: 17, to: 18, do: 'eat', at: 'home' },
		{ from: 18, to: 20, do: 'drink' },
		{ from: 20, to: 21, do: 'rest', at: 'home' }
	],
	// The tavern's and the theater's people work the evening, and every day.
	evening: [
		...restDayOff,
		{ from: 3, to: 11, do: 'sleep' },
		{ from: 11, to: 12, do: 'rise' },
		{ from: 12, to: 13, do: 'eat', at: 'home' },
		{ from: 13, to: 14, do: 'shop' },
		{ from: 14, to: 3, do: 'work' }
	],
	// Guards stand a day watch, or, half of them, the night watch; the watch has no rest day.
	guard: [
		...restDayOff,
		{ if: 'nightWatch', from: 8, to: 16, do: 'sleep' },
		{ if: 'nightWatch', from: 16, to: 17, do: 'eat', at: 'home' },
		{ if: 'nightWatch', from: 17, to: 18, do: 'rest' },
		{ if: 'nightWatch', from: 18, to: 8, do: 'work' },
		{ from: 22, to: 5, do: 'sleep' },
		{ from: 5, to: 6, do: 'rise' },
		{ from: 6, to: 12, do: 'work' },
		{ from: 12, to: 13, do: 'eat', at: 'work' },
		{ from: 13, to: 18, do: 'work' },
		{ from: 18, to: 19, do: 'eat', at: 'home' },
		{ from: 19, to: 22, do: 'rest' }
	],
	// Priests: prayer from before dawn, and the rest day is their busiest.
	temple: [
		{ if: 'restDay', from: 5, to: 20, do: 'work' },
		{ from: 21, to: 5, do: 'sleep' },
		{ from: 5, to: 12, do: 'work' },
		{ from: 12, to: 13, do: 'eat', at: 'home' },
		{ from: 13, to: 19, do: 'work' },
		{ from: 19, to: 20, do: 'eat', at: 'home' },
		{ from: 20, to: 21, do: 'rest', at: 'home' }
	],
	// Nobles and rulers: late mornings, a little business, long evenings.
	leisure: [
		{ from: 0, to: 8, do: 'sleep' },
		{ from: 8, to: 9, do: 'rise' },
		{ from: 9, to: 10, do: 'eat', at: 'home' },
		{ from: 10, to: 13, do: 'work' },
		{ from: 13, to: 15, do: 'eat', at: { eatery: 1, home: 1 } },
		{ from: 15, to: 17, do: 'visit' },
		{ from: 17, to: 24, do: 'rest', at: { home: 2, entertainment: 1, tavern: 1 } }
	],
	// Children: school in the morning, play after.
	child: [
		...restDay,
		{ from: 21, to: 7, do: 'sleep' },
		{ from: 7, to: 8, do: 'rise' },
		{ from: 8, to: 9, do: 'eat', at: 'home' },
		{ from: 9, to: 14, do: 'school' },
		{ from: 14, to: 18, do: 'play' },
		{ from: 18, to: 19, do: 'eat', at: 'home' },
		{ from: 19, to: 21, do: 'rest', at: 'home' }
	],
	// Babies and toddlers stay home.
	little: [
		{ from: 19, to: 7, do: 'sleep' },
		{ from: 7, to: 19, do: 'play', at: 'home' }
	],
	// A domestic keeps the house.
	domestic: [
		{ from: 22, to: 6, do: 'sleep' },
		{ from: 6, to: 18, do: 'work', at: 'home' },
		{ from: 18, to: 19, do: 'shop' },
		{ from: 19, to: 22, do: 'rest', at: 'home' }
	],
	// The indigent beg where people pass.
	indigent: [
		{ from: 22, to: 7, do: 'sleep' },
		{ from: 7, to: 22, do: 'beg' }
	],
	// Visitors (visitors.js; Visitors.kinds, routine). A trader keeps the ordinary working day at their stall, but not the
	// town's rest day: they are visitors (Ken, 16 Dec 2026).
	trader: [
		{ from: 23, to: 6, do: 'sleep' },
		{ from: 6, to: 7, do: 'rise' },
		{ from: 7, to: 8, do: 'eat' },
		{ from: 8, to: 12, do: 'work' },
		{ from: 12, to: 13, do: 'eat', at: { eatery: 1, home: 1 } },
		{ from: 13, to: 17, do: 'work' },
		{ from: 17, to: 18, do: 'visit' },
		{ from: 18, to: 19, do: 'eat' },
		{ from: 19, to: 20, do: 'shop' },
		{ from: 20, to: 23, do: 'rest' }
	],
	// One home for a few days: family, ease, the tavern.
	guest: [
		{ from: 23, to: 7, do: 'sleep' },
		{ from: 7, to: 8, do: 'rise' },
		{ from: 8, to: 9, do: 'eat', at: 'home' },
		{ from: 9, to: 12, do: 'visit' },
		{ from: 12, to: 13, do: 'eat', at: { home: 1, eatery: 1 } },
		{ from: 13, to: 17, do: 'rest', at: { home: 2, tavern: 1, entertainment: 1 } },
		{ from: 17, to: 19, do: 'visit' },
		{ from: 19, to: 23, do: 'drink' }
	],
	// A messenger: the morning at the door of the one they bring word to, waiting on the answer; then the tavern.
	messenger: [
		{ from: 22, to: 6, do: 'sleep' },
		{ from: 6, to: 7, do: 'rise' },
		{ from: 7, to: 8, do: 'eat', at: 'eatery' },
		{ from: 8, to: 12, do: 'errand' },
		{ from: 12, to: 13, do: 'eat', at: 'eatery' },
		{ from: 13, to: 18, do: 'rest', at: { tavern: 2, entertainment: 1 } },
		{ from: 18, to: 22, do: 'drink' }
	],
	// A journeyman plies their craft from a table at the tavern, by day.
	journeyman: [
		{ from: 23, to: 6, do: 'sleep' },
		{ from: 6, to: 7, do: 'rise' },
		{ from: 7, to: 8, do: 'eat', at: 'eatery' },
		{ from: 8, to: 12, do: 'work', at: 'tavern' },
		{ from: 12, to: 13, do: 'eat', at: 'eatery' },
		{ from: 13, to: 18, do: 'work', at: 'tavern' },
		{ from: 18, to: 23, do: 'drink' }
	],
	// Entertainers perform at the tavern each evening, and sleep late.
	perform: [
		{ from: 3, to: 11, do: 'sleep' },
		{ from: 11, to: 12, do: 'rise' },
		{ from: 12, to: 13, do: 'eat', at: 'eatery' },
		{ from: 13, to: 18, do: 'rest', at: { tavern: 1, entertainment: 1, shop: 1 } },
		{ from: 18, to: 19, do: 'eat', at: 'eatery' },
		{ from: 19, to: 3, do: 'perform' }
	],
	// Adventurers between adventures: the shops by day, the tavern by night.
	idle: [
		{ from: 1, to: 9, do: 'sleep' },
		{ from: 9, to: 10, do: 'eat', at: 'eatery' },
		{ from: 10, to: 12, do: 'shop' },
		{ from: 12, to: 13, do: 'eat', at: 'eatery' },
		{ from: 13, to: 18, do: 'rest', at: { entertainment: 1, tavern: 1, home: 1 } },
		{ from: 18, to: 1, do: 'drink' }
	]
};

// Each job's routine; a job not listed keeps the town's ordinary day (trade).
Routine.forJob = {
	farmer: 'early', farmHand: 'early', shepherd: 'early', hunter: 'early', fisher: 'early',
	botanist: 'early', beeKeeper: 'early', mason: 'early', carpenter: 'early',
	mineForeman: 'early', miner: 'early', smelterForeman: 'early', smelter: 'early',
	bartender: 'evening', bard: 'evening', server: 'evening', director: 'evening', actor: 'evening',
	captain: 'guard', guard: 'guard',
	priest: 'temple', acolyte: 'temple',
	noble: 'leisure', ruler: 'leisure',
	domestic: 'domestic',
	bum: 'indigent',
	adventurer: 'idle'
};

// The routine a person follows now: children by age (they grow), a visitor by their kind (visitors.js), everyone
// else by job.
Routine.idFor = function(person) {
	if( person.isMinor ) return person.age < 5 ? 'little' : 'child';
	if( person.visit && !person.offStage ) return Visitors.kinds[person.visit.kind].routine;
	let id = Routine.forJob[person.jobType.id] || 'trade';	// most jobs keep the ordinary day
	console.assert( Routine.Data[id], 'Routine: the job '+person.jobType.id+' has the routine "'+id+'", which doesn\'t exist' );
	return id;
};

let covers = (pkg,hour) => pkg.from < pkg.to ? hour >= pkg.from && hour < pkg.to : hour >= pkg.from || hour < pkg.to;
let holds = (pkg,person,day) =>
	(!pkg.if || Routine.conditionHash[pkg.if](person,day)) &&
	(!pkg.unless || !Routine.conditionHash[pkg.unless](person,day));

// The package a person follows at an hour of a day: { routineId, index, pkg, startDay }. startDay is
// the day this package's block began (yesterday, for a block past midnight), so a block is one
// visit, wherever the hours fall.
Routine.at = function(person,day,hour) {
	let routineId = Routine.idFor(person);
	let list = Routine.Data[routineId];
	for( let i = 0 ; i < list.length ; i++ ) {
		let pkg = list[i];
		if( !covers(pkg,hour) ) continue;
		let startDay = pkg.from > pkg.to && hour < pkg.to ? day-1 : day;
		if( !holds(pkg,person,startDay) ) continue;
		return { routineId, index: i, pkg: Routine.habitual(person,pkg), startDay };
	}
	throw new Error( 'Routine: '+routineId+' has no package for '+hour+':00 that holds for '+person.id );
};

// A person's own habits over their routine's (the verbs takeUpHabit and giveUpHabit; person.habits): a habit given up
// is time taken at their ease at home; time at their ease goes to a habit taken up.
Routine.habits = ['drink','pray','visit','shop','play','beg'];
Routine.habitual = function(person,pkg) {
	let h = person.habits;
	if( !h.givenUp.length && !h.takenUp.length ) return pkg;
	if( h.givenUp.includes(pkg.do) ) return { from: pkg.from, to: pkg.to, do: 'rest', at: 'home' };
	if( pkg.do === 'rest' && h.takenUp.length ) return { from: pkg.from, to: pkg.to, do: h.takenUp[0] };
	return pkg;
};

// Where to go for a package: picks among weighted kinds of place, then the place.
Routine.placeFor = function(person,pkg) {
	let at = pkg.at || Routine.activityHash[pkg.do].at;
	let kind = typeof at === 'string' ? at : new Pick.Table().scanKeys(at).pick();
	return Routine.placeHash[kind](person);
};

// Each routine checked once, when the module loads: names that exist, hours that are whole, and
// every hour covered by a package with no condition.
Routine.validate = function() {
	let errors = [];
	Object.entries(Routine.Data).forEach( ([id,list]) => {
		list.forEach( (pkg,i) => {
			let where = id+'['+i+']';
			Object.keys(pkg).forEach( k => { if( !['from','to','do','at','if','unless'].includes(k) ) errors.push(where+': '+k+' is not a package field'); } );
			if( !Number.isInteger(pkg.from) || !Number.isInteger(pkg.to) || pkg.from < 0 || pkg.from > 23 || pkg.to < 1 || pkg.to > 24 || pkg.from === pkg.to ) errors.push(where+': from and to are whole hours, from 0 to 23 and to 1 to 24, not equal');
			if( !Routine.activityHash[pkg.do] ) errors.push(where+': no activity "'+pkg.do+'" (they are '+Object.keys(Routine.activityHash).join(', ')+')');
			let kinds = pkg.at === undefined ? [] : typeof pkg.at === 'string' ? [pkg.at] : Object.keys(pkg.at);
			kinds.forEach( k => { if( !Routine.placeHash[k] ) errors.push(where+': no kind of place "'+k+'" (they are '+Object.keys(Routine.placeHash).join(', ')+')'); } );
			['if','unless'].forEach( c => { if( pkg[c] !== undefined && !Routine.conditionHash[pkg[c]] ) errors.push(where+': no condition "'+pkg[c]+'"'); } );
		});
		for( let hour = 0 ; hour < 24 ; hour++ ) {
			if( !list.some( pkg => !pkg.if && !pkg.unless && covers(pkg,hour) ) ) errors.push(id+': nothing to do at '+hour+':00 when no condition holds');
		}
	});
	Object.keys(Routine.activityHash).forEach( act => {
		if( !Verbs.returnTypeHash.Doing.includes('\''+act+'\'') ) errors.push('activityHash.'+act+': add it to Doing in verbs.js (Verbs.returnTypeHash), which the typed file declares');
	});
	Object.entries(Routine.forJob).forEach( ([job,id]) => {
		if( !Routine.Data[id] ) errors.push('forJob.'+job+': no routine "'+id+'"');
		if( !JobTypeHash[job] ) errors.push('forJob.'+job+': no job "'+job+'"');
	});
	return errors;
};
// The shape, as the author model reads it (the end of verbs.d.ts): built from the tables above, so it
// never drifts from them.
Routine.typeText = () => {
	let union = list => list.map( k => '\''+k+'\'' ).join(' | ');
	return `
/** A daily routine is a list of packages, as Skyrim's AI packages. For each hour, the first package that covers it and whose conditions hold wins: exceptions go on top. Every hour needs a package with no condition. */
type Activity = ${union(Object.keys(Routine.activityHash))};
/** Where: a kind of place, found for each person (their home, their work, the tavern nearest home...). A town without one leaves them at home. */
type PlaceKind = ${union(Object.keys(Routine.placeHash))};
type RoutineCondition = ${union(Object.keys(Routine.conditionHash))};
interface Package {
    /** Whole hours, 0 to 24. to before from runs past midnight: from 22 to 6. */
    from: number;
    to: number;
    do: Activity;
    /** One kind, or several with weights ({ home: 2, tavern: 1 }), picked each time the package begins. Left out: the activity's own place. */
    at?: PlaceKind | { [kind in PlaceKind]?: number };
    /** The package counts only while the condition holds (if), or doesn't (unless). */
    if?: RoutineCondition;
    unless?: RoutineCondition;
}
declare const Routine: { Data: { [id: string]: Package[] }, forJob: { [job: string]: string } };
`;
};

let routineErrors = Routine.validate();
if( routineErrors.length ) throw new Error( 'The routines have errors:\n  '+routineErrors.join('\n  ') );

return {
	Routine: Routine
}

});
