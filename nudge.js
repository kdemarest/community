Module.add( 'nudge', ()=>{

// The nudge (Quests.md, "Balance"; Ken, 6 Dec 2026): how the game chooses a kind of something (a secret,
// a happening, a lead, a quest type) so that what exists comes out near the shares we seek, without a
// dealt deck. Each kind has a target share; a history says what was chosen lately; a kind's chance this
// time leans toward the kinds that are short of their target. Perfect balance isn't required: a kind
// far ahead is rarely chosen but never impossible, one far behind is chosen often but not certainly.

let Nudge = {};

Nudge.k = 2;			// how hard the lean pulls toward the target
Nudge.floor = 0.1;		// the least lean: a kind well over its share still has a tenth of its chance
Nudge.keep = 100;		// the history kept: the last hundred choices (Ken)

// How much more (or less) likely a kind is than its share: 1 when it is on target, up to 1+k when none of
// it has been seen, down to the floor when it is far over.
Nudge.lean = function(target,seen) {
	if( !(target > 0) ) throw new Error( 'Nudge.lean: a target share above 0, not '+target );
	return Math.max( Nudge.floor, 1 + Nudge.k * (target - seen) / target );
};

// A yes or no for one kind with a share of a population (an affair: 5% of adults): the chance for the
// next person, given how many of those considered so far have it. perEach is how many each yes makes
// (an affair makes two who hold it), so the base chance is target/perEach.
Nudge.chance = function(target,haveIt,considered,perEach) {
	console.assert( perEach >= 1, 'Nudge.chance needs how many holders each yes makes' );
	let seen = considered ? haveIt / considered : target;	// nothing considered yet: on target, a lean of 1
	return Math.min( 1, (target / perEach) * Nudge.lean(target,seen) );
};

// Chooses one id from table ({ id: weight }, the weights proportional to the target shares) given the
// history (an array of ids chosen before, newest last; only the last Nudge.keep count). rng gives next().
Nudge.pick = function(rng,table,history) {
	let ids = Object.keys(table);
	if( !ids.length ) throw new Error( 'Nudge.pick: an empty table' );
	let total = ids.reduce( (s,id) => s + table[id], 0 );
	if( !(total > 0) ) throw new Error( 'Nudge.pick: the table\'s weights sum to '+total );
	let recent = history.slice(-Nudge.keep);
	let count = {};
	recent.forEach( id => count[id] = (count[id] || 0) + 1 );
	let w = ids.map( id => {
		let target = table[id] / total;
		let seen = recent.length ? (count[id] || 0) / recent.length : target;	// no history yet: no lean
		return target * Nudge.lean(target,seen);
	});
	let sum = w.reduce( (a,b) => a+b, 0 );
	let r = rng.next() * sum;
	for( let i = 0 ; i < ids.length ; i++ ) {
		r -= w[i];
		if( r < 0 ) return ids[i];
	}
	return ids[ids.length-1];	// r landed on the total exactly (floating point)
};

// Each kind's target share beside its share of the history, for the tools.
Nudge.report = function(table,history) {
	let total = Object.values(table).reduce( (a,b) => a+b, 0 );
	let recent = history.slice(-Nudge.keep);
	return Object.keys(table).map( id => ({ id, target: table[id]/total, seen: recent.length ? recent.filter( x => x === id ).length / recent.length : 0 }) );
};

return { Nudge };

});
