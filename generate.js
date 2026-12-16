Module.add('generate',function() {

// Rolls every mind in a town from the tables (mindTables.js): Plan.md, phase 6, "roll, then write".
// The tables give the structure, cheap, seeded and repeatable; the author model writes the prose once
// afterwards (tools/prose.js), held to what was rolled.
//
// Each person rolls from a generator of their own, seeded by the town's seed and their id, never from
// the sim's random numbers: so rolling minds leaves the town and its days as they were, and one mind
// can be rolled again alone.
//
// Two passes over the town. The first rolls traits, values, body and the life events; an event with
// someone else makes the relationship on both sides (m10), as Dwarf Fortress does. The second rolls
// what depends on the others: secrets, goals, quirks, speech, perception, limits and belongings.
// Then every mind is checked, loudly.

let Generate = {};

// mulberry32, from a string: the town's seed and the person's id.
function generatorFor(text) {
	let h = 1779033703 ^ text.length;
	for( let i = 0 ; i < text.length ; i++ ) {
		h = Math.imul( h ^ text.charCodeAt(i), 3432918353 );
		h = (h << 13) | (h >>> 19);
	}
	let a = h >>> 0;
	let rand = () => {
		a = (a + 0x6D2B79F5) >>> 0;
		let t = a;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
	return {
		next: rand,
		int: (lo,hi) => lo + Math.floor( rand()*(hi-lo+1) ),	// lo to hi, both included
		chance: p => rand() < p,
		one: list => list[ Math.floor( rand()*list.length ) ]
	};
}

// The job and the groups it is in (MindTables.jobGroups), for weights.
function groupsOf(person) {
	let job = person.jobType.id;
	let groups = [job];
	Object.entries(MindTables.jobGroups).forEach( ([g,jobs]) => { if( jobs.includes(job) ) groups.push(g); } );
	return groups;
}

// An entry's weight for a person: its w, times its job, trait and value multipliers that apply.
function weightOf(entry,ctx) {
	let w = entry.w === undefined ? 1 : entry.w;	// a table may leave w out: 1
	if( entry.jobs ) ctx.groups.forEach( g => { if( entry.jobs[g] !== undefined ) w *= entry.jobs[g]; } );
	if( entry.traits ) ctx.traits.forEach( t => { if( entry.traits[t] !== undefined ) w *= entry.traits[t]; } );
	if( entry.values ) {
		let m = 0;	// a goal or limit keyed by values needs one of them
		ctx.values.forEach( v => { if( entry.values[v] !== undefined ) m = Math.max( m, entry.values[v] ); } );
		w *= m;
	}
	return w;
}

// One of the entries, by weight; null when none has any.
function pick(rng,entries,weightFn) {
	let weights = entries.map( weightFn );
	let total = weights.reduce( (a,b) => a+b, 0 );
	if( total <= 0 ) return null;
	let r = rng.next()*total;
	for( let i = 0 ; i < entries.length ; i++ ) {
		r -= weights[i];
		if( r < 0 ) return entries[i];
	}
	return entries[entries.length-1];
}

// Several distinct entries, by weight.
function pickSome(rng,entries,n,weightFn) {
	let chosen = [];
	let left = entries.slice();
	while( chosen.length < n ) {
		let e = pick( rng, left, weightFn );
		if( !e ) break;
		chosen.push(e);
		left = left.filter( x => x !== e );
	}
	return chosen;
}

// A name without "The late": the event happened in their life.
let nameOf = (world,id) => world.verbs.name(id).replace( /^the late /i, '' );
// Where they live, as their own place elsewhere ({ name }: a visitor's home, visit.from; their kin's, household.away),
// or null for one who lives where they stand.
let elsewhere = person => person.visit && person.visit.fromName ? { name: person.visit.fromName } :	// one of the town's own come home has none: they live here
	 person.household && person.household.away ? person.household.away : null;
// Their settlement in words: "the town", or a settlement beyond it by its kind ("the camp", Sim.makeSettlement), or
// the place a visitor and their kin live, by its name ("the Stair Camps").
let homeOf = ctx => {
	let away = elsewhere(ctx.person);
	if( away ) return away.name;
	if( ctx.community === ctx.world.town ) return 'the town';
	if( !ctx.community.kind ) throw new Error( 'Generate: the settlement at '+ctx.community.areaId+' has no kind (Sim.makeSettlement)' );
	return 'the '+ctx.community.kind;
};
let fill = (text,ctx,withId) => text
	.replace( /\{with\}/g, withId ? nameOf(ctx.world,withId) : '' )
	.replace( /\{job\}/g, ctx.person.text.job )
	.replace( /\{home\}/g, homeOf(ctx) )
	.replace( /\{salt:(\d+)\}/g, (m,n) => Canon.salt(Number(n)) )
	.replace( /\{guild\}/g, () => ctx.rng.one(Canon.World.guilds).name )
	.replace( /\{otherJob\}/g, () => otherJob(ctx) )
	.replace( /\{fear\}/g, () => { if( !ctx.fear ) throw new Error( 'Generate: "'+text+'" names a fear, and '+ctx.person.id+' has none rolled (ctx.fear)' ); return ctx.fear; } );

// A job the person might take up instead of theirs: one their settlement has a workplace for, held by grown-ups.
function otherJob(ctx) {
	let p = ctx.person;
	let jobs = [...new Set( ctx.community.venueList.list.flatMap( v => Object.keys(v.type.jobTypeHash || {}) ) )]
		.filter( j => j !== p.jobType.id && !JobTypeHash[j].isChild && !MindTables.jobGroups.poor.includes(j) );
	if( !jobs.length ) throw new Error( 'Generate: '+p.id+'\'s settlement has no other work to want (take up work as a {otherJob}): the goal\'s filter should have left it out' );
	return JobTypeHash[ ctx.rng.one(jobs) ].name;
}
let hasOtherWork = ctx => ctx.community.venueList.list.some( v => Object.keys(v.type.jobTypeHash || {}).some( j => j !== ctx.person.jobType.id && !JobTypeHash[j].isChild && !MindTables.jobGroups.poor.includes(j) ) );
let drinks = person => Routine.Data[Routine.idFor(person)].some( pkg => pkg.do === 'drink' );

// The goals a grown person may roll now (MindTables.goals), as a person is now.
function goalFitsFor(ctx,owes) {
	let person = ctx.person;
	if( person.isMinor ) return [];
	return MindTables.goals.filter( g =>
		(!g.hasChildren || person.childList.some( c => c.isAlive )) &&
		(!g.single || !person.spouse || person.spouse.isDead) &&
		(!g.debt || owes) &&
		(!g.drinks || drinks(person)) &&
		(!g.text.includes('{otherJob}') || hasOtherWork(ctx)) &&
		(!g.text.includes('{guild}') || Canon.World.guilds.length) &&
		(!g.met || g.text.includes('{') || !g.met(person,ctx.world,g.text)) &&	// not come true already (one whose words are filled in later may be: Generate.goalsMet draws again)
		(!g.from || person.age >= g.from) );
}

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

// ---- The first pass: traits, values, body, life ---------------------------------------------------------

// An event between two can't pull against what earlier events made of them by accident: a bully is
// the oldest friend only through a knot (knotFor). Either side's rolled reasons count; a delta of 0 (a
// secret wrong) fits anything.
function agrees(person,other,delta) {
	let sign = r => r && r.reasons.length ? Math.sign(r.value) : 0;
	let mine = sign( person.mind.relationships[other.id] ), theirs = sign( other.mind.relationships[person.id] );
	let d = Math.sign(delta);
	return d === 0 || ((mine === 0 || mine === d) && (theirs === 0 || theirs === d));
}

// event: { id, subject, delta } when a rolled event made it (subject: this side did the event, the
// other was its {with}), so a knot can tell the sides apart, and the checks can find contradictions.
function relate(mind,otherId,delta,reason,event) {
	let r = mind.relationships[otherId] || (mind.relationships[otherId] = { value: 0, reasons: [] });
	r.value = Math.max( -100, Math.min( 100, r.value + delta ) );
	if( reason ) r.reasons.push(reason);
	if( event ) (r.events || (r.events = [])).push(event);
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
		if( e.reason || e.delta ) relate( person.mind, withId, e.delta, e.reason || null, { id: e.id, subject: true, delta: e.delta } );
		if( e.otherReason ) relate( other.mind, person.id, e.delta, e.otherReason, { id: e.id, subject: false, delta: e.delta } );	// null: they never knew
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

function rollFirst(ctx) {
	let { person, rng } = ctx;
	let mind = person.mind;

	// m5 traits: two to four, none excluding another
	let traitIds = Object.keys(MindTables.traits);
	let count = rng.int(2,4);
	let traits = [];
	// A quest role leans the mind (Ken, 12 Dec 2026: "their generated temperament can be tweaked for the quest
	// they must carry"): the first trait is one of the leans, if any can be had together.
	let leaned = ctx.leans.filter( t => MindTables.traits[t] );
	if( leaned.length !== ctx.leans.length ) throw new Error( 'Generate: '+person.id+' leans to traits MindTables lacks: '+ctx.leans.join(', ') );
	if( leaned.length ) traits.push( rng.one(leaned) );	// the role's lean outweighs the tables' odds
	while( traits.length < count ) {
		let left = traitIds.filter( t => !traits.includes(t) && !traits.some( u => MindTables.traits[u].excludes.includes(t) ) );
		let t = pick( rng, left, id => weightOf( MindTables.traits[id], ctx ) );
		if( !t ) break;
		traits.push(t);
	}
	ctx.traits = traits;
	mind.write( 'traits', traits, 'author' );

	// m6 values: two or three, drawn toward by the traits
	let valueIds = Object.keys(MindTables.values);
	let values = pickSome( rng, valueIds, rng.int(2,3), id => {
		let e = MindTables.values[id];
		return weightOf( { w: e.w, jobs: e.jobs, traits: e.traits }, ctx );
	});
	ctx.values = values;
	mind.write( 'values', values, 'author' );

	// m2 body
	let build = pick( rng, Object.keys(MindTables.builds), id => weightOf( MindTables.builds[id], ctx ) );
	let marks = [];
	ctx.groups.forEach( g => { if( MindTables.jobMarks[g] && !person.isMinor ) marks.push( rng.one(MindTables.jobMarks[g]) ); } );
	if( rng.chance(0.6) ) marks.push( rng.one(MindTables.marks) );
	let ailments = pickSome( rng, MindTables.ailments.filter( a => person.age >= a.from ), rng.int(0,2), a => weightOf( a, ctx ) ).map( a => a.text );
	mind.write( 'body', { build, marks: [...new Set(marks)], ailments }, 'author' );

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
		if( ctx.pool.length < Generate.fewPeople ) fits = fits.filter( e => !e.with || candidates( ctx, e.with, Math.max(from,e.from) ).length );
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
	mind.write( 'backstory', { events, prose: null }, 'author' );

	// m10 the family and the workplace, before and alongside the events
	let base = (id,v,reason) => relate( mind, id, v + rng.int(-15,15), reason );
	if( person.spouse && person.spouse.isAlive ) base( person.spouse.id, 40, null );
	person.childList.filter( c => c.isAlive ).forEach( c => base( c.id, 50, null ) );
	[person.mother, person.father].filter( p => p && p.isAlive ).forEach( p => base( p.id, 35, null ) );
	if( person.mother ) person.mother.childList.filter( s => s !== person && s.isAlive ).forEach( s => base( s.id, 20, null ) );
	if( person.venue ) person.venue.workerArray.filter( w => w !== person && w.isAlive ).forEach( w => base( w.id, 10, null ) );
}

// ---- The second pass: what depends on the others ----------------------------------------------------

function rollSecond(ctx) {
	let { person, rng, traits, values } = ctx;
	let mind = person.mind;
	let isLearned = ctx.groups.some( g => g === 'learned' || g === 'clergy' );

	// m26 fear: one at most, held by about one in six (MindTables.fearRate): an event's (nearly drowned), if it left one,
	// or one drawn; the rest came through what befell them unafraid.
	ctx.fear = rng.chance(MindTables.fearRate) ? ctx.fear || rng.one(MindTables.fears) : null;
	mind.write( 'fear', ctx.fear, 'author' );

	// m14 secrets: the events', and maybe one more; a child under 13 gets none from the grown-ups' table
	let secrets = ctx.eventSecrets.slice();
	if( person.age >= 13 && rng.chance(0.5) ) {
		let s = pick( rng, MindTables.secrets.filter( x => !(x.learned === false && isLearned) && (ctx.fear || !x.text.includes('{fear}')) ), x => weightOf( x, ctx ) );
		if( s ) {
			let about = null;
			if( s.text.includes('{with}') ) {
				let list = candidates( ctx, s.with, person.age );
				if( list.length ) about = rng.one(list).id;
			}
			if( !s.text.includes('{with}') || about ) {
				secrets.push({ text: fill(s.text,ctx,about), about });
				if( about && s.text.startsWith('is in love') ) relate( mind, about, 30, null );
			}
		}
	}
	mind.write( 'secrets', secrets, 'author' );

	// m11 opinions: two to four topics they have a stance on
	let holds = stance => stance.by.some( k => traits.includes(k) || values.includes(k) || ctx.groups.includes(k) );
	let topics = Object.keys(MindTables.opinions).filter( t => MindTables.opinions[t].some(holds) );
	let opinions = {};
	pickSome( rng, topics, Math.min( topics.length, rng.int(2,4) ), () => 1 ).forEach( t => {
		opinions[t] = fill( rng.one( MindTables.opinions[t].filter(holds) ).text, ctx, null );
	});
	if( !person.isMinor ) mind.write( 'opinions', opinions, 'author' );

	// m15 goals: one or two
	let owes = ctx.owing.has(person.id) || secrets.some( s => /owes/.test(s.text) );
	let goals = pickSome( rng, goalFitsFor(ctx,owes), rng.int(1,2), g => g.debt ? 3 : weightOf( g, ctx ) ).map( g => fill(g.text,ctx,null) );
	if( !person.isMinor && rng.chance(MindTables.followerRate) ) goals.unshift( fill( rng.one(MindTables.followerGoals), ctx, null ) );	// what they want most
	if( person.isMinor ) {
		let motherJob = !person.mother ? 'trader' : MindTables.jobGroups.poor.includes(person.mother.jobType.id) ? null : person.mother.text.job;	// optional: a foundling has no mother to follow
		goals = [ fill( rng.one(MindTables.childGoals).replace( 'grow up to be a {motherJob}', motherJob ? 'grow up to be a '+motherJob : 'never have to beg' ), ctx, null ) ];
	}
	// A hard town's people mean to leave it (Canon.fortunes, leaving).
	if( !person.isMinor && rng.chance( ctx.fortune.leaving ) ) goals.push( 'leave '+(ctx.community === ctx.world.town && !elsewhere(person) ? Canon.Data.settlement.name : homeOf(ctx))+' for somewhere still worth living' );
	mind.write( 'goals', goals, 'author' );

	// m19 quirks: one or two
	let quirks = [];
	let qn = rng.int(1,2);
	while( quirks.length < qn ) { let q = rng.one(MindTables.quirks); if( !quirks.includes(q) ) quirks.push(q); }
	mind.write( 'quirks', quirks, 'author' );

	// m20 speech: tics now; the region's way of speaking is canon (phase 6, canon); samples come with the prose
	let tics = pickSome( rng, MindTables.speechTics.filter( t => !t.from || person.age >= t.from ), rng.int(1,2), t => weightOf( Object.assign( { w: 0.3 }, t ), ctx ) ).map( t => t.text );	// the traits' tics, mostly
	mind.write( 'speech', { style: tics, samples: [] }, 'author' );

	// m21 perception
	let notices = [];
	ctx.groups.forEach( g => (MindTables.notices[g] || []).forEach( n => { if( !notices.includes(n) ) notices.push(n); } ) );
	traits.forEach( t => { if( MindTables.traitNotices[t] ) notices.push( MindTables.traitNotices[t] ); } );
	let misses = traits.filter( t => MindTables.traitMisses[t] ).map( t => MindTables.traitMisses[t] ).filter( m => !notices.includes(m) );
	mind.write( 'perception', { notices: notices.slice(0,4), misses }, 'author' );

	// m23 limits: from values and traits; a fear makes one
	let limits = MindTables.limits.filter( l =>
		(l.values && values.some( v => l.values[v] )) || (l.traits && traits.some( t => l.traits[t] )) )
		.filter( l => !(l.notJobs && l.notJobs.some( g => ctx.groups.includes(g) )) )
		.filter( l => {
			let x = l.exception && MindTables.exceptions[l.exception];
			if( !x || !x.jobs.some( g => ctx.groups.includes(g) ) ) return true;
			if( !rng.chance(x.chance) ) return false;	// the job wins: they never held it
			ctx.exceptions.push(l.exception);			// the limit stays; rollExceptions says how it's lived with
			return true;
		})
		.map( l => l.text );
	if( ctx.fear ) limits.push( 'won\'t go near '+ctx.fear+' if they can help it' );
	mind.write( 'limits', limits.slice(0,4), 'author' );

	// m24 belongings at home
	let own = [];
	ctx.groups.forEach( g => (MindTables.belongings[g] || []).forEach( b => own.push(b) ) );
	let belongings = pickSome( rng, own, Math.min(2,own.length), () => 1 ).concat( pickSome( rng, MindTables.belongings.any, rng.int(0,2), () => 1 ) );
	mind.belongings = belongings;
}

// ---- The third pass: exceptions, which write into others' minds ------------------------------------

function rollExceptions(ctx) {
	let { person, rng } = ctx;
	ctx.exceptions.forEach( xid => {
		let x = MindTables.exceptions[xid];
		let coworkers = person.venue ? person.venue.workerArray.filter( w => w !== person && w.isAlive && !w.noHabits ) : [];
		let way = pick( rng, x.ways.filter( w => !w.by || coworkers.length ), w => w.w );
		let entry = { id: xid, how: way.how, by: null };
		if( way.by ) {
			let by = rng.one(coworkers);
			entry.by = by.id;
			let say = text => text.replace( /\{by\}/g, nameOf(ctx.world,by.id) ).replace( /\{self\}/g, nameOf(ctx.world,person.id) );
			if( way.mine ) relate( person.mind, by.id, way.delta, say(way.mine) );
			if( way.theirs ) relate( by.mind, person.id, Math.round(way.delta/3), say(way.theirs) );
			if( way.secret ) {
				person.mind.write( 'secrets', [ ...person.mind.secrets, { text: say(way.secret), about: by.id } ], 'author' );
				by.mind.write( 'secrets', [ ...by.mind.secrets, { text: say(way.otherSecret), about: person.id } ], 'author' );
				relate( person.mind, by.id, way.delta, null );
			}
		}
		person.mind.exceptions.push(entry);
	});
}

// ---- The checks ---------------------------------------------------------------------------------------

Generate.check = function(world,community,people = community.personList.list) {
	let errors = [];
	let exists = id => !!world.personAnywhere(id,true);
	people.filter( p => p.isAlive && !p.noHabits ).forEach( person => {
		let m = person.mind;
		let where = person.id+': ';
		m.traits.forEach( t => {
			if( !MindTables.traits[t] ) errors.push( where+'no trait "'+t+'"' );
			else m.traits.forEach( u => { if( MindTables.traits[t].excludes.includes(u) ) errors.push( where+t+' and '+u+' exclude each other' ); } );
		});
		m.values.forEach( v => { if( !MindTables.values[v] ) errors.push( where+'no value "'+v+'"' ); } );
		[ ...m.goals, ...Object.values(m.opinions || {}) /* a child has none */, ...m.backstory.events.map( e => e.text ) ].forEach( t => { if( /\{\w*\}/.test(t) ) errors.push( where+'"'+t+'" was never filled in (fill)' ); } );
		let last = -1;
		m.backstory.events.forEach( e => {
			if( e.age < last ) errors.push( where+'events out of age order at "'+e.text+'"' );
			if( e.age > person.age ) errors.push( where+'an event at '+e.age+', older than they are ('+person.age+'): "'+e.text+'"' );
			if( e.with && !exists(e.with) ) errors.push( where+'an event with '+e.with+', who doesn\'t exist' );
			last = e.age;
		});
		m.secrets.forEach( s => { if( s.about && !exists(s.about) ) errors.push( where+'a secret about '+s.about+', who doesn\'t exist' ); } );
		Object.entries(m.relationships).forEach( ([id,r]) => {
			if( !exists(id) ) errors.push( where+'a relationship with '+id+', who doesn\'t exist' );
			// Contradictions only when explained (Ken, 5 Dec 2026, d3): events that pull both ways need a knot.
			let signs = (r.events || []).map( e => Math.sign(e.delta) );
			if( signs.includes(1) && signs.includes(-1) && !r.knot ) errors.push( where+'events with '+id+' pull both ways ('+r.events.map( e => e.id ).join(', ')+') with no knot to explain it' );
			if( !(r.value >= -100 && r.value <= 100) ) errors.push( where+'relationship with '+id+' is '+r.value );
		});
		if( !m.traits.length || !m.values.length || !m.body.build ) errors.push( where+'missing traits, values or build' );
		m.exceptions.forEach( x => {
			if( !MindTables.exceptions[x.id] ) errors.push( where+'no exception "'+x.id+'"' );
			else if( !m.limits.includes( MindTables.exceptions[x.id].limit ) ) errors.push( where+'an exception to "'+MindTables.exceptions[x.id].limit+'", a limit they don\'t hold' );
			if( x.by && !exists(x.by) ) errors.push( where+'an exception covered by '+x.by+', who doesn\'t exist' );
		});
	});
	return errors;
};

// The tables, checked once when the module loads.
let tableErrors = [];
MindTables.events.forEach( (e,i) => { if( e.with && !('otherReason' in e) ) tableErrors.push('events['+i+'] ("'+e.text+'") has with but no otherReason (null if they never knew)'); } );
MindTables.events.forEach( (e,i) => { if( e.share !== undefined && !(e.share > 0 && e.share < 1 && e.w === undefined) ) tableErrors.push('events['+i+'] ("'+e.text+'"): a share is a fraction between 0 and 1, and an event with one has no w'); } );
MindTables.events.forEach( (e,i) => { if( e.with && !e.id ) tableErrors.push('events['+i+'] ("'+e.text+'") has with but no id (knots name events by id)'); } );
MindTables.knots.forEach( k => k.events.forEach( id => { if( !MindTables.events.some( e => e.id === id ) ) tableErrors.push('knot '+k.id+' names the event "'+id+'", which no event has'); } ) );
MindTables.limits.forEach( l => { if( l.exception && !MindTables.exceptions[l.exception] ) tableErrors.push('the limit "'+l.text+'" names the exception "'+l.exception+'", which doesn\'t exist'); } );
Object.entries(MindTables.exceptions).forEach( ([id,x]) => { if( !MindTables.limits.some( l => l.exception === id && l.text === x.limit ) ) tableErrors.push('exception '+id+'\'s limit "'+x.limit+'" is no limit\'s text'); } );
if( tableErrors.length ) throw new Error( 'The mind tables have errors:\n  '+tableErrors.join('\n  ') );

// Every living person's mind in a settlement (community), the player's aside (the player is the player).
// leans: person id -> the traits their quest roles lean to (Cards.leans); their first trait is drawn from them.
// fortune: the settlement's (Canon.fortunes).
Generate.fewPeople = 10;	// a pool smaller than this is a party, not a settlement (rollFirst)
// The minds of a whole settlement, rolled together: everyone in it may share events with anyone else in it.
Generate.town = function(world,community,seed,leans,fortune) {
	if( !community || !community.isCommunity ) throw new Error( 'Generate.town: the settlement whose minds to roll' );
	let people = community.personList.list.filter( p => p.isAlive && !p.noHabits );
	Generate.people( world, community, people, people, seed, leans, fortune );
};
// The minds of anyone, from the same tables (Ken, 15 Dec 2026: "we need to be able to generate minds all over the
// place"): people, those to roll, all living; pool, everyone their lives' events may involve (a settlement's people;
// a visitor and their kin); seed, leans (a Map of person id to traits, Cards.leans: empty for none) and fortune (the
// fortune of where they live, Canon.fortunes). Where they live comes from each person (homeOf).
Generate.people = function(world,community,people,pool,seed,leans,fortune) {
	if( !Number.isInteger(seed) && typeof seed !== 'string' ) throw new Error( 'Generate.people needs a seed' );
	if( !community || !community.isCommunity ) throw new Error( 'Generate.people: the settlement they belong to (Person.community)' );
	if( !(leans instanceof Map) ) throw new Error( 'Generate.people: leans is a Map of person id to traits (Cards.leans), empty for people without quests' );
	if( !fortune ) throw new Error( 'Generate.people: the fortune of where they live (Canon.fortunes)' );
	people.forEach( p => { if( !p.isAlive ) throw new Error( 'Generate.people: '+p.id+' is dead: the dead have no minds rolled' ); } );
	let ctxs = people.map( person => ({
		world, community, person, fortune, pool, rng: generatorFor( seed+':'+person.id ), groups: groupsOf(person),
		leans: leans.get(person.id) || [], traits: [], values: [], fear: null, eventSecrets: [], owing: null, byId: null, usedEvents: [], exceptions: [], shares: null
	}));
	let owing = new Set();
	// Each shared event's holders, and the grown-ups considered for it so far, across the town (the nudge's history).
	let shares = {};
	MindTables.events.filter( e => e.share ).forEach( e => shares[e.id] = { holders: new Set(), considered: [] } );
	let byId = {};
	ctxs.forEach( ctx => { byId[ctx.person.id] = ctx; } );
	ctxs.forEach( ctx => { ctx.owing = owing; ctx.byId = byId; ctx.shares = shares; } );
	ctxs.forEach( rollFirst );
	ctxs.forEach( rollSecond );
	ctxs.forEach( rollExceptions );
	let errors = Generate.check(world,community,people);
	if( errors.length ) throw new Error( 'The rolled minds have errors:\n  '+errors.join('\n  ') );
};

// A goal of the table that has come true (MindTables.goals, met), or null: the entry whose words, filled, are these.
Generate.goalEntry = function(text) {
	return MindTables.goals.find( g => new RegExp( '^'+g.text.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{[^}]+\}/g,'.+')+'$' ).test(text) ) || null;
};
// After an act of the sim's: each goal of this person's that has come true is remembered, and another drawn in its
// place, as they are now (Ken, 15 Dec 2026, d1). The draw is seeded by the person and the goal, so it repeats.
Generate.goalsMet = function(world,person) {
	let m = person.mind;
	if( !m || person.isMinor || !person.isAlive ) return;	// a mind: the traveller and the dead have no goals to meet
	let met = m.goals.filter( t => { let g = Generate.goalEntry(t); return g && g.met && g.met(person,world,t); } );
	if( !met.length ) return;
	let day = world.verbs.time().day;
	met.forEach( t => {
		let ctx = { world, community: person.community, person, pool: [], rng: generatorFor( person.id+':'+t ), groups: groupsOf(person),
			traits: m.traits.slice(), values: m.values.slice(), fear: m.fear };
		let fits = goalFitsFor(ctx,false).filter( g => !m.goals.some( x => Generate.goalEntry(x) === g ) );
		let next = pick( ctx.rng, fits, g => weightOf(g,ctx) );
		m.write( 'memory', [ ...m.memory, { with: null, day, text: 'What you wanted came true: to '+t+'.' } ], 'verb' );
		m.write( 'goals', m.goals.map( x => x !== t ? x : next ? fill(next.text,ctx,null) : null ).filter( x => x !== null ), 'verb' );
	});
};

Generate.generatorFor = generatorFor;	// a seeded generator of its own, for other rolls that mustn't move the sim's (knowledge.js)

return {
	Generate: Generate
}

});
