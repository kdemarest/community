Module.add('generate',function() {

// Rolls every mind in a town from the tables (mindTables.js): Plan.md, phase 6, "roll, then write".
// The tables give the structure, cheap, seeded and repeatable; the author model writes the prose once
// afterwards (tools/prose.js), held to what was rolled.
//
// Each person rolls from a generator of their own, seeded by the town's seed and their id, never from
// the sim's random numbers: so rolling minds leaves the town and its days as they were, and one mind
// can be rolled again alone.
//
// Two passes over the town. The first rolls traits, values, body and the life (sim/life.js). The second rolls
// what depends on the others: secrets, goals, quirks, speech, perception, limits and belongings.
// Then every mind is checked, loudly.

let Generate = {};
Generate.traitCount = 3;	// how many traits everyone has: what they are, first and last (talk/context.js)

let { groupsOf, weightOf, pick, pickSome, nameOf, elsewhere, homeOf, hasOtherWork, fill } = Roll, { candidates } = Life;

let drinks = person => Routine.Data[Routine.idFor(person)].some( stint => stint.do === 'drink' );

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

// ---- The first pass: traits, values, body, life ---------------------------------------------------------

function rollFirst(ctx) {
	let { person, rng } = ctx;
	let mind = person.mind;

	// m5 traits: three for everyone (Ken, 28 Dec 2026), none excluding another
	let traitIds = Object.keys(MindTables.traits);
	let traits = [];
	// A quest role leans the mind (Ken, 12 Dec 2026: "their generated temperament can be tweaked for the quest
	// they must carry"): the first trait is one of the leans, if any can be had together.
	let leaned = ctx.leans.filter( t => MindTables.traits[t] );
	if( leaned.length !== ctx.leans.length ) throw new Error( 'Generate: '+person.id+' leans to traits MindTables lacks: '+ctx.leans.join(', ') );
	if( leaned.length ) traits.push( rng.one(leaned) );	// the role's lean outweighs the tables' odds
	while( traits.length < Generate.traitCount ) {
		let left = traitIds.filter( t => !traits.includes(t) && !traits.some( u => MindTables.traits[u].excludes.includes(t) ) );
		let t = pick( rng, left, id => weightOf( MindTables.traits[id], ctx ) );
		if( !t ) throw new Error( 'Generate: '+person.id+' can be given no '+(traits.length+1)+'th trait beside '+traits.join(', ') );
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

	// m3 the life (sim/life.js)
	mind.write( 'backstory', { events: Life.roll(ctx), prose: null }, 'author' );

	// m10 the family and the workplace, before and alongside the events
	let base = (id,v,reason) => mind.feel( id, v + Math.round( rng.int(-15,15)/10 ), reason );
	if( person.spouse && person.spouse.isAlive ) base( person.spouse.id, 4, null );
	person.childList.filter( c => c.isAlive ).forEach( c => base( c.id, 5, null ) );
	[person.mother, person.father].filter( p => p && p.isAlive ).forEach( p => base( p.id, 4, null ) );
	if( person.mother ) person.mother.childList.filter( s => s !== person && s.isAlive ).forEach( s => base( s.id, 2, null ) );
	if( person.venue ) person.venue.workerArray.filter( w => w !== person && w.isAlive ).forEach( w => base( w.id, 1, null ) );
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
				if( about && s.text.startsWith('is in love') ) mind.feel( about, 3, null );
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
	if( !person.isMinor && rng.chance( ctx.fortune.leaving ) ) goals.push( 'leave '+(ctx.settlement === ctx.world.home && !elsewhere(person) ? Canon.Data.settlement.name : homeOf(ctx))+' for somewhere still worth living' );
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
			if( way.mine ) person.mind.feel( by.id, way.delta, say(way.mine) );
			if( way.theirs ) by.mind.feel( person.id, Math.round(way.delta/3), say(way.theirs) );
			if( way.secret ) {
				person.mind.write( 'secrets', [ ...person.mind.secrets, { text: say(way.secret), about: by.id } ], 'author' );
				by.mind.write( 'secrets', [ ...by.mind.secrets, { text: say(way.otherSecret), about: person.id } ], 'author' );
				person.mind.feel( by.id, way.delta, null );
			}
		}
		person.mind.exceptions.push(entry);
	});
}

// ---- The checks ---------------------------------------------------------------------------------------

Generate.check = function(world,settlement,people = settlement.personList.list) {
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
			if( !(r.value >= Mind.feelings.least && r.value <= Mind.feelings.most) ) errors.push( where+'relationship with '+id+' is '+r.value );
		});
		if( m.traits.length !== Generate.traitCount || !m.values.length || !m.body.build ) errors.push( where+'not three traits, or missing values or build' );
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
MindTables.limits.forEach( l => { if( l.exception && !MindTables.exceptions[l.exception] ) tableErrors.push('the limit "'+l.text+'" names the exception "'+l.exception+'", which doesn\'t exist'); } );
Object.entries(MindTables.exceptions).forEach( ([id,x]) => { if( !MindTables.limits.some( l => l.exception === id && l.text === x.limit ) ) tableErrors.push('exception '+id+'\'s limit "'+x.limit+'" is no limit\'s text'); } );
if( tableErrors.length ) throw new Error( 'The mind tables have errors:\n  '+tableErrors.join('\n  ') );

// Every living person's mind in a settlement (settlement), the player's aside (the player is the player).
// leans: person id -> the traits their quest roles lean to (Cards.leans); their first trait is drawn from them.
// fortune: the settlement's (Canon.fortunes).
// The minds of a whole settlement, rolled together: everyone in it may share events with anyone else in it.
Generate.town = function(world,settlement,seed,leans,fortune) {
	if( !settlement || !settlement.isSettlement ) throw new Error( 'Generate.town: the settlement whose minds to roll' );
	let people = settlement.personList.list.filter( p => p.isAlive && !p.noHabits );
	Generate.people( world, settlement, people, people, seed, leans, fortune );
};
// The minds of anyone, from the same tables (Ken, 15 Dec 2026: "we need to be able to generate minds all over the
// place"): people, those to roll, all living; pool, everyone their lives' events may involve (a settlement's people;
// a visitor and their kin); seed, leans (a Map of person id to traits, Cards.leans: empty for none) and fortune (the
// fortune of where they live, Canon.fortunes). Where they live comes from each person (homeOf).
Generate.people = function(world,settlement,people,pool,seed,leans,fortune) {
	if( !Number.isInteger(seed) && typeof seed !== 'string' ) throw new Error( 'Generate.people needs a seed' );
	if( !settlement || !settlement.isSettlement ) throw new Error( 'Generate.people: the settlement they belong to (Person.settlement)' );
	if( !(leans instanceof Map) ) throw new Error( 'Generate.people: leans is a Map of person id to traits (Cards.leans), empty for people without quests' );
	if( !fortune ) throw new Error( 'Generate.people: the fortune of where they live (Canon.fortunes)' );
	people.forEach( p => { if( !p.isAlive ) throw new Error( 'Generate.people: '+p.id+' is dead: the dead have no minds rolled' ); } );
	let ctxs = people.map( person => ({
		world, settlement, person, fortune, pool, rng: Pick.generatorFor( seed+':'+person.id ), groups: groupsOf(person),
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
	let errors = Generate.check(world,settlement,people);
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
	if( !m || person.isMinor || !person.isAlive ) return;	// a mind: the player and the dead have no goals to meet
	let met = m.goals.filter( t => { let g = Generate.goalEntry(t); return g && g.met && g.met(person,world,t); } );
	if( !met.length ) return;
	let day = world.clock.day;
	met.forEach( t => {
		let ctx = { world, settlement: person.settlement, person, pool: [], rng: Pick.generatorFor( person.id+':'+t ), groups: groupsOf(person),
			traits: m.traits.slice(), values: m.values.slice(), fear: m.fear };
		let fits = goalFitsFor(ctx,false).filter( g => !m.goals.some( x => Generate.goalEntry(x) === g ) );
		let next = pick( ctx.rng, fits, g => weightOf(g,ctx) );
		m.write( 'memory', [ ...m.memory, { with: null, day, text: 'What you wanted came true: to '+t+'.' } ], 'verb' );
		m.write( 'goals', m.goals.map( x => x !== t ? x : next ? fill(next.text,ctx,null) : null ).filter( x => x !== null ), 'verb' );
	});
};

return {
	Generate: Generate
}

});
