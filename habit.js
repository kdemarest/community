Module.add( 'habit', ()=>{

let Habit = {};

Habit.Manager = class {
	constructor(person) {
		this.person = person;
		// What they are doing by their routine (routine.js): the package, and the place picked for it
		// when it began. null until their first step. --follow prints it.
		this.doing = null;
		// A break from an errand (goTo) to eat or sleep: { need, do, place }, or null (checkBreak).
		this.onBreak = null;
	}
	get venue() {
		return this.person.venue || this.person.household;
	}
	get household() {
		return this.person.household;
	}
	get x() {
		return this.person.circle.x;
	}

	get y() {
		return this.person.circle.y;
	}

	get radius() {
		return this.person.circle.radius;
	}

	get unitDistance() {
		return this.person.community.unitCircle.radius;
	}

	moveTo(x,y) {
		console.assert( Number.isFinite(x) && Number.isFinite(y) );
		this.person.circle.x = x;
		this.person.circle.y = y;
	}

	moveToPos(pos) {
		return this.moveTo(pos.x,pos.y);
	}

	moveDelta(dx,dy) {
		this.moveTo( this.person.circle.x+dx, this.person.circle.y+dy );
	}

	// Moves up to a distance toward pos, never past it (code review, B13).
	moveToward(pos,distance) {
		let dx = pos.x-this.x;
		let dy = pos.y-this.y;
		let len = Distance.get(dx,dy);
		if( len <= distance ) {
			this.moveTo(pos.x,pos.y);
			return;
		}
		this.moveDelta( dx/len*distance, dy/len*distance );
	}

	get clock() {
		return this.person.community.clock;
	}

	// The package they follow 15 minutes from now (so they set off in time), and its place, picked
	// once when the package begins.
	follow() {
		let ahead = this.clock.aheadMinutes(15);
		let now = Routine.at( this.person, ahead.day, ahead.hour );
		let d = this.doing;
		if( !d || d.routineId !== now.routineId || d.index !== now.index || d.startDay !== now.startDay ) {
			this.doing = {
				routineId: now.routineId,
				index: now.index,
				startDay: now.startDay,
				pkg: now.pkg,
				place: Routine.placeFor( this.person, now.pkg )
			};
		}
		return this.doing;
	}

	// Needs come before errands (Ken, 4 Dec 2026): someone a quest or a mind sent somewhere with goTo
	// breaks off when a need runs low, to eat or to sleep, and goes back once it is well filled. On
	// their routine they need no break: it has meals and sleep in it.
	checkBreak() {
		let person = this.person;
		if( !person.destination || person.noHabits ) {
			this.onBreak = null;
			return;
		}
		let needs = person.mind.needs;
		if( this.onBreak ) {
			if( needs[this.onBreak.need] < Habit.breakHash[this.onBreak.need].until ) return;
			this.onBreak = null;
		}
		for( let need in Habit.breakHash ) {
			let b = Habit.breakHash[need];
			if( needs[need] < b.below ) {
				this.onBreak = { need: need, do: b.do, place: Routine.placeFor( person, { do: b.do } ) };
				return;
			}
		}
	}

	get destination() {
		if( this.person.destination ) {
			return this.onBreak ? this.onBreak.place.circle : this.person.destination;
		}
		return this.follow().place.circle;
	}

	get atDestination() {
		let d = this.destination;
		// Close enough, and inside it: a place smaller than a person (a hidden room) counted them there
		// while they stood outside it, so whereIs said they hadn't come.
		return Distance.within( d.x-this.x, d.y-this.y, Math.min( (d.radius+this.radius) * 0.4, d.radius * 0.9 ) );
	}

	tick(dt) {
		// The player and whoever they talk with stand still until the talk ends, so they stay within
		// reach (a topic may hand things over, and that needs reach: verbs.js, inReach).
		let talk = this.person.world.talk;
		if( talk && (talk.person === this.person.id || this.person === this.person.world.player) ) return;
		// Away from town (following the traveller: the verb follow), they aren't walking its streets; their round
		// waits where they left it, until they come home (travel back, or resume).
		if( this.person.area ) return;
		this.checkBreak();
		if( this.person.noHabits ) {
			// The player has no routine: they stand where they are, or walk where they goTo.
			if( !this.person.destination ) return;
			this.everRun = true;
		}
		if( !this.everRun ) {
			let d = this.destination;
			let pos = {x:0,y:0};
			[pos.x,pos.y] = Distance.clockPick(d.x,d.y,d.radius);
			this.moveToPos(pos);
			this.everRun = true;
			return;
		}
		if( !this.atDestination ) {
			// Walking pace is in game time, so a faster clock moves people faster (code review, B13):
			// three home-widths a game minute.
			let gameMinutes = dt * this.clock.rate / (60*1000);
			let walkPerGameMinute = 3 * this.unitDistance;
			this.moveToward( this.destination, gameMinutes * walkPerGameMinute );
			return;
		}
	}
};

// When a need breaks an errand (below), and when the break ends (until), and what they do.
Habit.breakHash = {
	food: { below: 20, until: 80, do: 'eat' },
	rest: { below: 20, until: 80, do: 'sleep' }
};

return {
	Habit: Habit
}

});