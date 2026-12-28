Module.add('roll',function() {

// What rolling a mind draws with (generate.js, life.js): a table's entries weighed for a person and drawn, and a table's words filled in for
// them. ctx is one person's rolling (Generate.people): { world, settlement, person, pool, rng, groups, traits, values, fear ... }.
//   Roll.pick(rng, entries, weightFn), Roll.pickSome(rng, entries, n, weightFn)    one, or several distinct
//   Roll.weightOf(entry, ctx), Roll.groupsOf(person)
//   Roll.fill(text, ctx, withId)            a table's words, its {with}, {job}, {home}... filled in
//   Roll.nameOf, Roll.elsewhere, Roll.homeOf, Roll.hasOtherWork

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
let nameOf = (world,id) => world.find(id).text.called.replace( /^the late /i, '' );
// Where they live, as their own place elsewhere ({ name }: a visitor's home, visit.from; their kin's, household.away),
// or null for one who lives where they stand.
let elsewhere = person => person.visit && person.visit.fromName ? { name: person.visit.fromName } :	// one of the town's own come home has none: they live here
	 person.household && person.household.away ? person.household.away : null;
// Their settlement in words, by its kind ("the town", "the camp": Sim.makeSettlement), or the place a visitor and their
// kin live, by its name ("the Stair Camps").
let homeOf = ctx => {
	let away = elsewhere(ctx.person);
	if( away ) return away.name;
	if( !ctx.settlement.kind ) throw new Error( 'Generate: the settlement at '+ctx.settlement.areaId+' has no kind (Sim.makeSettlement)' );
	return 'the '+ctx.settlement.kind;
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
	let jobs = [...new Set( ctx.settlement.venueList.list.flatMap( v => Object.keys(v.type.jobTypeHash || {}) ) )]
		.filter( j => j !== p.jobType.id && !JobTypeHash[j].isChild && !MindTables.jobGroups.poor.includes(j) );
	if( !jobs.length ) throw new Error( 'Generate: '+p.id+'\'s settlement has no other work to want (take up work as a {otherJob}): the goal\'s filter should have left it out' );
	return JobTypeHash[ ctx.rng.one(jobs) ].name;
}
let hasOtherWork = ctx => ctx.settlement.venueList.list.some( v => Object.keys(v.type.jobTypeHash || {}).some( j => j !== ctx.person.jobType.id && !JobTypeHash[j].isChild && !MindTables.jobGroups.poor.includes(j) ) );

return { Roll: { groupsOf, weightOf, pick, pickSome, nameOf, elsewhere, homeOf, hasOtherWork, fill } };

});
