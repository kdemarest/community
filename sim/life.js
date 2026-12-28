Module.add('life',function() {

// A life, rolled (generate.js, the first pass; Plan.md, phase 6): the sim's facts first, then an event for each stage of it from the tables
// (mindTables.js). An event with someone else makes the relationship on both sides, as Dwarf Fortress does.
//   Life.roll(ctx)                       the events of a person's life, by age; what they leave (feelings, debts, secrets, ailments, a fear)
//                                        goes into both people and ctx
//   Life.candidates(ctx, kind, atAge)    who could have been in one, that many years old at the time

let { weightOf, pick, nameOf, fill } = Roll;
let fewPeople = 10;	// a pool smaller than this is a party, not a settlement

// ---- Who an event can involve ------------------------------------------------------------------------

function kinOf(person) {
	return [ person.mother, person.father, person.spouse, ...person.childList, ...(person.mother ? person.mother.childList : []) ].filter( Boolean );
}
// Those alive now who fit the event's kind, and were alive and old enough then (the person was atAge).
function candidates(ctx,kind,atAge) {
	let person = ctx.person;
	let yearsAgo = person.age - atAge;
	let kin = kinOf(person);
	let others = ctx.pool.filter( o => o.isAlive && o !== person && !o.noHabits && !kin.includes(o) );
	let thenAge = o => o.age - yearsAgo;
	let tests = {
		adult:		o => thenAge(o) >= 18,
		peer:		o => Math.abs(o.age-person.age) <= 5 && thenAge(o) >= 4,
		coworker:	o => person.venue && o.venue === person.venue && thenAge(o) >= 14,
		neighbor:	o => thenAge(o) >= 18 && o.household !== person.household,
		learned:	o => thenAge(o) >= 20 && (MindTables.jobGroups.learned.includes(o.jobType.id) || MindTables.jobGroups.clergy.includes(o.jobType.id)),
		married:	o => thenAge(o) >= 18 && o.spouse && o.spouse.isAlive,	// either gender (Ken, 5 Dec 2026, d4); the culture's norms will say how it's seen
		young:		o => person.age - o.age >= 12 && thenAge(o) >= 8
	};
	console.assert( tests[kind], 'Generate: no kind of person "'+kind+'" for an event (they are '+Object.keys(tests).join(', ')+')' );
	return others.filter( tests[kind] );
}

// ---- What an event does --------------------------------------------------------------------------------

// An event between two can't pull against what earlier events made of them by accident: a bully is
// the oldest friend only through a knot (knotFor). Either side's rolled reasons count; a delta of 0 (a
// secret wrong) fits anything.
function agrees(person,other,delta) {
	let sign = r => r && r.reasons.length ? Math.sign(r.value) : 0;
	let mine = sign( person.mind.relationships[other.id] ), theirs = sign( other.mind.relationships[person.id] );
	let d = Math.sign(delta);
	return d === 0 || ((mine === 0 || mine === d) && (theirs === 0 || theirs === d));
}

// The knot that lets event e join the one earlier event between person and other, or null. Only a pair
// with one rolled event between them, the same on both sides, can be knotted.
function knotFor(person,other,e) {
	let mine = person.mind.relationships[other.id], theirs = other.mind.relationships[person.id];
	if( !mine || !mine.events || mine.events.length !== 1 || mine.knot ) return null;
	if( theirs && theirs.events && theirs.events.length > 1 ) return null;
	let was = mine.events[0].id;
	return MindTables.knots.find( k => (k.events[0] === was && k.events[1] === e.id) || (k.events[0] === e.id && k.events[1] === was) ) || null;
}

// One rolled event in a person's life, with someone (withId) or not: the relationships it makes on both
// sides, its debts and secrets, and its mark on the body.
function happen(ctx,events,e,age,withId) {
	let { person } = ctx;
	if( withId ) {
		let other = ctx.world.find(withId);
		if( e.reason || e.delta ) person.mind.feel( withId, e.delta, e.reason || null, { id: e.id, subject: true, delta: e.delta } );
		if( e.otherReason ) other.mind.feel( person.id, e.delta, e.otherReason, { id: e.id, subject: false, delta: e.delta } );	// null: they never knew
		if( e.debt ) ctx.owing.add(withId);
		if( e.otherSecret ) ctx.byId[withId].eventSecrets.push({ text: e.otherSecret.replace( /\{self\}/g, nameOf(ctx.world,person.id) ), about: person.id });
	}
	ctx.usedEvents.push({ e, with: withId });
	if( e.share ) { ctx.shares[e.id].holders.add(person.id); if( withId ) ctx.shares[e.id].holders.add(withId); }
	events.push({ age, text: fill(e.text,ctx,withId), with: withId, by: 'author' });
	if( e.ailment && !person.mind.body.ailments.includes(e.ailment) ) person.mind.body.ailments.push( e.ailment );
	if( e.fear ) ctx.fear = e.fear;
	if( e.secret ) ctx.eventSecrets.push({ text: fill(e.secret,ctx,withId), about: withId });
}

// Ties the knot on both sides, each with its own sentence.
function tie(person,other,e,knot) {
	let mine = person.mind.relationships[other.id];
	// Is person the subject of the knot's first event? For the new event, yes (they rolled it).
	let personFirst = knot.events[0] === e.id ? true : mine.events[0].subject;
	mine.knot = { id: knot.id, text: personFirst ? knot.subject : knot.other };
	let theirs = other.mind.relationships[person.id] || (other.mind.relationships[person.id] = { value: 0, reasons: [] });
	theirs.knot = { id: knot.id, text: personFirst ? knot.other : knot.subject };
}

function roll(ctx) {
	let { person, rng } = ctx;
	// m3 the life: the sim's facts first, then rolled events
	let events = [];
	let fact = (age,text,withId) => events.push({ age, text, with: withId || null, by: 'sim' });
	if( person.mother || person.father ) fact( 0, 'born to '+[person.mother,person.father].filter(Boolean).map( p => nameOf(ctx.world,p.id) ).join(' and ') );
	// A baby who lost a parent lost them at birth (the roll stays, so every other mind rolls as before).
	[person.mother, person.father].filter( p => p && p.isDead ).forEach( p => fact( Math.min( person.age, rng.int(1,Math.max(1,person.age-1)) ), 'lost their '+(p.isFemale ? 'mother' : 'father')+', '+nameOf(ctx.world,p.id), p.id ) );
	let children = person.childList.slice().sort( (a,b) => b.age-a.age );
	if( person.spouse ) {
		let eldest = children.length ? children[0].age : 0;
		let married = Math.max( 18, Math.min( person.age, person.age - eldest - rng.int(1,3) ) );
		fact( married, 'married '+nameOf(ctx.world,person.spouse.id), person.spouse.id );
		if( person.spouse.isDead ) fact( rng.int(married, person.age), 'was widowed', person.spouse.id );
	}
	children.forEach( c => fact( person.age - c.age, (c.isMale ? 'a son' : 'a daughter')+', '+nameOf(ctx.world,c.id)+', was born', c.id ) );

	// Rolled: one for childhood, one for youth, about one a decade after.
	let stages = [ [5,12], [13,19] ];
	for( let a = 20 ; a <= person.age ; a += 10 ) stages.push( [a, Math.min(a+9,70)] );
	stages.filter( ([from]) => person.age >= from ).forEach( ([from,to]) => {
		let fits = MindTables.events.filter( e => !e.share && e.from <= Math.min(to,person.age) && e.to >= from && !(e.job && person.isMinor) && !(!e.with && ctx.usedEvents.some( u => u.e === e )) );
		// Few to share a life with (a visitor and their kin): an event with someone is drawn only if someone could have
		// been in it, or their life would be left nearly empty. A settlement's draws stay as they were.
		if( ctx.pool.length < fewPeople ) fits = fits.filter( e => !e.with || candidates( ctx, e.with, Math.max(from,e.from) ).length );
		let e = pick( rng, fits, x => weightOf( x, ctx ) );
		if( !e ) return;
		let age = rng.int( Math.max(from,e.from), Math.min(to,e.to,person.age) );
		let withId = null;
		let knots = {};
		if( e.with ) {
			let list = candidates( ctx, e.with, age ).filter( o => !ctx.usedEvents.some( u => u.e === e && u.with === o.id ) ).filter( o => {
				if( agrees( person, o, e.delta ) ) return true;
				let k = knotFor( person, o, e );
				if( k && rng.chance(MindTables.knotChance) ) { knots[o.id] = k; return true; }
				return false;
			});
			if( !list.length ) return;	// no one in this town fits (no coworker, no scholar): the event didn't happen
			withId = rng.one(list).id;
		}
		happen( ctx, events, e, age, withId );
		if( withId && knots[withId] ) tie( person, ctx.world.find(withId), e, knots[withId] );
	});

	// Events with a target share (an affair: 5% of grown-ups; Ken, 6 Dec 2026) aren't left to the weighted
	// picks above, where their rate would fall out of every other weight: the nudge sets them (nudge.js),
	// leaning each grown-up's chance by how many of those rolled so far hold one.
	MindTables.events.filter( e => e.share && !person.isMinor && person.age >= e.from ).forEach( e => {
		let s = ctx.shares[e.id];
		let had = s.holders.has(person.id);	// from the other side of someone rolled before
		let chance = Nudge.chance( e.share, s.considered.filter( id => s.holders.has(id) ).length, s.considered.length, e.with ? 2 : 1 );
		s.considered.push(person.id);
		if( had || !rng.chance(chance) ) return;
		let age = rng.int( e.from, Math.min( e.to, person.age ) );
		let list = e.with ? candidates( ctx, e.with, age ).filter( o => !s.holders.has(o.id) && agrees( person, o, e.delta ) ) : [null];
		if( !list.length ) return;	// no one fits (every married grown-up has one already): none this time
		let o = rng.one(list);
		happen( ctx, events, e, age, o && o.id );
	});

	// A knot on purpose, now and then (MindTables.knotRate): two events with one person, the second
	// pulling against the first, and the sentence on each side that explains it. A knot with a shared
	// event (the old flame's affair) is left out while that event is at or over its share.
	if( !person.isMinor && person.age >= 20 && rng.chance(MindTables.knotRate) ) {
		let short = id => { let e = MindTables.events.find( x => x.id === id ); if( !e.share ) return true; let s = ctx.shares[e.id]; return !s.considered.length || s.considered.filter( x => s.holders.has(x) ).length / s.considered.length < e.share; };
		let knot = rng.one( MindTables.knots.filter( k => k.events.every(short) ) );
		let [e1,e2] = knot.events.map( id => MindTables.events.find( e => e.id === id ) );
		let age1 = rng.int( e1.from, Math.min( e1.to, person.age - 1 ) );
		let age2 = rng.int( Math.max( age1 + 1, e2.from ), Math.max( age1 + 1, Math.min( e2.to, person.age ) ) );
		let list = age2 > person.age || age2 > e2.to ? [] : candidates( ctx, e1.with, age1 ).filter( o =>
			candidates( ctx, e2.with, age2 ).includes(o) && !person.mind.relationships[o.id]?.events && !o.mind.relationships[person.id]?.events );
		if( list.length ) {	// no one fits both (no coworker for a boundary-and-work knot): none this time
			let other = rng.one(list);
			happen( ctx, events, e1, age1, other.id );
			happen( ctx, events, e2, age2, other.id );
			tie( person, other, e2, knot );
		}
	}
	events.sort( (a,b) => a.age-b.age );
	return events;
}

// The tables of events and knots, checked once as this loads.
let tableErrors = [];
MindTables.events.forEach( (e,i) => { if( e.with && !('otherReason' in e) ) tableErrors.push('events['+i+'] ("'+e.text+'") has with but no otherReason (null if they never knew)'); } );
MindTables.events.forEach( (e,i) => { if( e.share !== undefined && !(e.share > 0 && e.share < 1 && e.w === undefined) ) tableErrors.push('events['+i+'] ("'+e.text+'"): a share is a fraction between 0 and 1, and an event with one has no w'); } );
MindTables.events.forEach( (e,i) => { if( e.with && !e.id ) tableErrors.push('events['+i+'] ("'+e.text+'") has with but no id (knots name events by id)'); } );
MindTables.knots.forEach( k => k.events.forEach( id => { if( !MindTables.events.some( e => e.id === id ) ) tableErrors.push('knot '+k.id+' names the event "'+id+'", which no event has'); } ) );
if( tableErrors.length ) throw new Error( 'mindTables.js: '+tableErrors.join('; ') );

return { Life: { roll, candidates } };

});
