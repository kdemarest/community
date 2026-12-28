Module.add( 'happenings', ()=>{

// Happenings (Plan.md, "Happenings and leads"; Ken, 5 Dec 2026): each day something may happen to a settlement, a place or a person,
// rolled from data/happeningKinds.js. It is told as an event fact (knowledge.js) at its urgency, from those who saw it, so people
// know of it only as it spreads. It changes nothing else in the sim yet: a fire doesn't burn the house. Rolls use a generator of
// their own (Pick.generatorFor, seeded by the town and the day), so the sim's days run as they did without it.
//
//   Happen.update(world, seed)     each step: a new day's happenings
//   Happen.newDay(world, seed)     one day's, in every settlement that runs
//   Happen.render(world, kindId, target, settlement)  one's words, whom it is about and who saw it, or null

let Happen = {};

// ---- Rolling a day's happenings -----------------------------------------------------------------

Happen.fresh = () => ({ list: [], day: null, next: 1 });	// list is also the nudge's history of kinds (nudge.js)
// The settlements whose days have happenings (tw4, Ken 22 Dec 2026): the home settlement's, and every one that ticks.
Happen.running = world => [...new Set([ world.home, ...world.ticking ])];
// A settlement's people a happening may befall, and its places (each of a settlement: Where).
let residents = (world,c) => c.personList.list.filter( p => p.isAlive && p.mind && p !== world.player && !p.area );	// not one away with the player (the verb follow)
let places = (world,c) => c.venueList.list.filter( x => x.workerArray.some( w => w.isAlive ) ).concat( c.derelictList.list );
// A place in a sentence: the town's words for it (canonData.js), up to the first comma; a house no one lives in by its title.
let placeName = (world,x) => x.isVenue ? Canon.place(x.type.id).split(', ')[0] : x.text.title;

// The words for one happening in settlement c, and who saw it first. Returns { text, about, holders } (holders as
// Knowledge takes them), or null if the kind doesn't fit this target.
Happen.render = function(world,kindId,target,settlement) {
	if( !settlement || !settlement.isSettlement ) throw new Error( 'Happen.render: the settlement it befalls (a Settlement)' );
	let k = HappeningKinds[kindId];
	if( !k ) throw new Error( 'Happen: no kind "'+kindId+'" (HappeningKinds)' );
	let at = { from: 'saw it', day: world.clock.day, sure: 1 };
	let c = { world, settlement: world.area(settlement.areaId).name };
	let holders = {}, about = [];
	if( k.scope === 'person' ) {
		let fit = k.fit ? k.fit(target) : true;
		if( !fit ) return null;
		if( typeof fit === 'object' ) Object.assign( c, fit );
		c.name = target.text.called;
		about.push(target.id);
		holders[target.id] = at;
		(target.household ? target.household.memberList : []).filter( o => o.isAlive && o.mind && o !== target ).forEach( o => holders[o.id] = at );
		if( c.other ) {
			let other = world.find(c.other);
			if( !other.isAlive ) return null;
			c.otherName = other.text.called;
			about.push(c.other);
			holders[c.other] = at;
		}
	}
	if( k.scope === 'place' ) {
		if( k.fit && !k.fit(target) ) return null;
		c.place = placeName(world,target);
		about.push(target.id);
		// A workplace's: those who work there. A house no one lives in: two households lived in (there is no map to
		// say which are its neighbours: Ken, 22 Dec 2026, tw), the first two.
		let first = target.isVenue ? target.workerArray : settlement.householdList.list.filter( x => x.memberList.some( o => o.isAlive && o.mind && o !== world.player ) ).slice(0,2).flatMap( x => x.memberList );
		first.filter( o => o.isAlive && o.mind && o !== world.player ).forEach( o => holders[o.id] = at );
	}
	if( k.scope === 'settlement' ) target.forEach( o => holders[o.id] = at );	// a settlement's: the few who saw it first
	return { text: k.text(c), about, holders };
};

Happen.newDay = function(world,seed) {
	Happen.running(world).forEach( c => newDayIn(world,seed,c) );
	world.happenings.day = world.clock.day;
};
function newDayIn(world,seed,settlement) {
	let h = world.happenings;
	let today = world.clock.day;
	let rng = Pick.generatorFor( seed+':happenings:'+settlement.areaId+':'+today );
	let trouble = Canon.fortune().trouble;
	let people = residents(world,settlement);
	// A kind isn't rolled again there while one of it is still live: no three accusations in a fortnight.
	let mine = h.list.filter( x => x.settlement === settlement.areaId );
	let live = new Set( mine.filter( x => x.until >= today ).map( x => x.kind ) );
	['settlement','place','person'].forEach( scope => {
		let table = {};
		// One who arrives (a trader) comes by their own roll (visitors.js), not this one, unless their kind comes by happening.
		let rolled = k => !k.arrives || VisitorKinds.groups[VisitorKinds.kinds[k.arrives].group].by === 'happening';
		Object.entries(HappeningKinds).filter( ([id,k]) => k.scope === scope && !live.has(id) && rolled(k) ).forEach( ([id,k]) => table[id] = k.good ? k.w / trouble : k.w * trouble );
		if( !Object.keys(table).length ) return;	// every kind of this scope is happening already: nothing new today
		let history = mine.filter( x => x.scope === scope ).map( x => x.kind );
		if( !rng.chance( HappeningsPerDay[scope] * trouble ) ) return;
		// Choose a kind by the nudge (its weight, leaning toward kinds the history is short of; nudge.js),
		// then a target it fits (a few tries: not every kind fits everyone).
		for( let tries = 0 ; tries < 8 ; tries++ ) {
			let id = Nudge.pick( rng, table, history );
			let pick = [id, HappeningKinds[id]];
			if( pick[1].arrives ) {	// a real one comes, and their coming is the happening (Visitors.told); or none can
				let p = Visitors.arrive( world, settlement, pick[1].arrives, seed );
				if( p ) Visitors.told( world, p );
				return;
			}
			if( scope !== 'place' && !people.length ) return;	// no one there for it to befall
			let target = scope === 'person' ? rng.one(people) : scope === 'place' ? rng.one(places(world,settlement)) : [0,1,2].map( () => rng.one(people) );
			let out = Happen.render(world,pick[0],target,settlement);
			if( !out ) continue;
			let k = pick[1];
			let fact = Knowledge.add( world, { text: out.text, about: out.about, kind: 'event', scope: 'holders', holders: out.holders, juice: k.juice, urgency: k.urgency, by: 'sim' } );
			h.list.push({ id: 'h'+(h.next++), kind: pick[0], scope, settlement: settlement.areaId, day: today, until: today + k.lasts, text: out.text, about: out.about, fact: fact.id });
			return;
		}
	});
}

// Called each step (world.js), before knowledge spreads.
Happen.update = function(world,seed) {
	console.assert( world.happenings, 'Happen: world.happenings is made with the town (world.js)' );
	if( world.happenings.day !== world.clock.day ) Happen.newDay(world,seed);
};

return { Happen };

});
