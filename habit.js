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
	get clock() {
		return this.person.community.clock;
	}

	// The package they follow now, and its place, picked once when the package begins.
	follow() {
		let clock = this.clock;
		let now = Routine.at( this.person, clock.day, clock.hour );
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

	// Where they are now (Ken, 22 Dec 2026, tw: no map, no walking): on an errand (goTo), where it sends them, or
	// where a break from it takes them; else their routine's place for this hour.
	get place() {
		let p = this.person;
		if( p.destination ) return this.onBreak ? this.onBreak.place : Where.target(p.destination);
		return this.follow().place;
	}

	// Whether they are where they should be now: not while talk holds them, or away.
	get atDestination() {
		return this.person.at === this.place;
	}

	tick() {
		// The player and whoever they talk with stay where they are until the talk ends, so they stay within
		// reach (a topic may hand things over, and that needs reach: verbs.js, inReach).
		let talk = this.person.world.talk;
		if( talk && (talk.person === this.person.id || this.person === this.person.world.player) ) return;
		// Away from their own settlement (following the traveller: the verb follow), their round waits until they
		// come home (travel back, or resume).
		if( this.person.area ) return;
		this.checkBreak();
		// The player has no routine: they stay where they are, or go where they goTo.
		if( this.person.noHabits && !this.person.destination ) return;
		this.person.at = this.place;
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