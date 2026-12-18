Module.add('mind',function() {

// A person's mind (Plan.md, phase 5; NPC Minds.md, the m-list): 25 parts, each with the one who
// writes it.
//   sim: facts, which only the simulation changes (who they are, their job, what they carry).
//   author: canon and the starting mind, written once (phase 6 rolls them, then the author model writes
//     the prose).
//   verb: the verbs (verbs.js), the one way the world outside the sim's tick changes a mind (feel, changeMind).
//   actor: the mind's own subjective notes, written as the person lives (beliefs, thoughts' causes,
//     opinions, plans, memory). An actor never changes a fact: its writes go only to these parts.
// Some parts are read from the sim whenever asked (derived), so they can never disagree with it: the
// name, the job, the family, the purse, the home, the routine. The rest are stored here, and saved
// with the sim.
//
// Needs and mood are the sim's, as RimWorld's are: needs fall with time and the routine fills them
// (eating fills food, sleep fills rest, an evening out fills joy); thoughts each move the mood for a
// while; the mood is 50 plus every thought's effect.

let Mind = {};

// The parts, in the m-list's order. writers: who may write it (derived parts: none; the sim keeps
// them in its own data). phase: which phase of Plan.md fills a part that is empty today; the rest are
// rolled when the town is built (generate.js), so empty there means none.
Mind.partList = [
	{ id: 'm1',  key: 'identity',      title: 'Identity',      writers: [],                 derived: true },
	{ id: 'm2',  key: 'body',          title: 'Body',          writers: ['sim','author'] },
	{ id: 'm3',  key: 'backstory',     title: 'Backstory',     writers: ['author'] },
	{ id: 'm4',  key: 'role',          title: 'Role',          writers: [],                 derived: true },
	{ id: 'm5',  key: 'traits',        title: 'Traits',        writers: ['author'] },
	{ id: 'm6',  key: 'values',        title: 'Values',        writers: ['author'] },
	{ id: 'm7',  key: 'needs',         title: 'Needs',         writers: ['sim'] },
	{ id: 'm8',  key: 'mood',          title: 'Mood',          writers: [],                 derived: true },
	{ id: 'm9',  key: 'thoughts',      title: 'Thoughts',      writers: ['sim','actor'] },
	{ id: 'm10', key: 'relationships', title: 'Relationships', writers: ['sim','author','verb'] },
	{ id: 'm11', key: 'opinions',      title: 'Opinions',      writers: ['author','actor','verb'] },
	{ id: 'm12', key: 'knowledge',     title: 'Knowledge',     writers: ['sim'],            phase: 8 },
	{ id: 'm13', key: 'beliefs',       title: 'Beliefs',       writers: ['actor'],          phase: 10 },
	{ id: 'm14', key: 'secrets',       title: 'Secrets',       writers: ['author'] },
	{ id: 'm15', key: 'goals',         title: 'Goals',         writers: ['author','verb'] },
	{ id: 'm16', key: 'plans',         title: 'Plans',         writers: ['actor'],          phase: 11 },
	{ id: 'm17', key: 'habits',        title: 'Habits',        writers: [],                 derived: true },
	{ id: 'm18', key: 'behaviors',     title: 'Behaviors',     writers: ['author'],         phase: 12 },
	{ id: 'm19', key: 'quirks',        title: 'Quirks',        writers: ['author'] },
	{ id: 'm20', key: 'speech',        title: 'Speech',        writers: ['author'] },
	{ id: 'm21', key: 'perception',    title: 'Perception',    writers: ['author'],         phase: 7 },
	{ id: 'm22', key: 'memory',        title: 'Memory',        writers: ['actor','verb'],          phase: 10 },
	{ id: 'm23', key: 'limits',        title: 'Limits',        writers: ['author','verb'] },
	{ id: 'm24', key: 'possessions',   title: 'Possessions',   writers: [],                 derived: true },
	{ id: 'm25', key: 'home',          title: 'Home',          writers: [],                 derived: true },
	{ id: 'm26', key: 'fear',          title: 'Fear',          writers: ['author','verb'] }	// one the world can see them meet, or null (MindTables.fears)
];
Mind.partHash = {};
Mind.partList.forEach( part => { Mind.partHash[part.key] = part; Mind.partHash[part.id] = part; } );

// ---- Needs, thoughts and mood -------------------------------------------------------------------

// Each need runs from 0 (empty) to 100 (full). fall: what an hour takes; fill: what an hour of each
// activity gives back, once they are where the activity happens.
Mind.needHash = {
	food:	{ text: 'food', fall: 6, fill: { eat: 80, drink: 10 } },
	rest:	{ text: 'rest', fall: 4, fill: { sleep: 14 } },
	joy:	{ text: 'joy',  fall: 3, fill: { rest: 15, drink: 20, visit: 20, play: 20, pray: 8 } }
};

// The thoughts a low need brings, worst first, while it lasts.
Mind.needThoughtHash = {
	food:	[ { below: 10, id: 'starving', text: 'starving', mood: -15 }, { below: 30, id: 'hungry', text: 'hungry', mood: -6 } ],
	rest:	[ { below: 10, id: 'exhausted', text: 'exhausted', mood: -12 }, { below: 30, id: 'tired', text: 'tired', mood: -5 } ],
	joy:	[ { below: 15, id: 'bored', text: 'nothing but toil lately', mood: -5 } ]
};

// Thoughts an hour of an activity brings, for a while after (hours), as long as they are where it happens.
Mind.activityThoughtHash = {
	drink:	{ id: 'aDrink', text: 'a drink after work', mood: 3, hours: 6 },
	visit:	{ id: 'sawFamily', text: 'saw family', mood: 4, hours: 12 },
	pray:	{ id: 'prayed', text: 'prayed at the temple', mood: 2, hours: 12 }
};

Mind.moodWords = [ [20,'miserable'], [35,'unhappy'], [45,'uneasy'], [60,'content'], [75,'happy'], [101,'cheerful'] ];
Mind.moodWords.forEach( ([,word]) => console.assert( Verbs.returnTypeHash.Mood.includes('\''+word+'\''), 'Mind: the mood word '+word+' isn\'t in Mood (verbs.js, Verbs.returnTypeHash)' ) );
Object.keys(Mind.needHash).forEach( need => console.assert( Verbs.returnTypeHash.Mood.includes(need+':'), 'Mind: the need '+need+' isn\'t in Mood (verbs.js, Verbs.returnTypeHash)' ) );

const HOUR = 60*60*1000;

class MindData {
	constructor(person) {
		this.person = person;
		// The stored parts. Empty until the phase that fills them (Mind.partList, phase).
		this.body = { build: null, marks: [], ailments: [] };
		this.backstory = { events: [], prose: null };
		this.traits = [];
		this.values = [];
		this.needs = { food: 80, rest: 80, joy: 60 };
		this.thoughts = [];			// { id, text, mood, until (game time), by }: each lasts until its time
		this.relationships = {};	// personId: { value (-100 to 100), reasons: [text] }
		this.opinions = {};			// topic: text
		this.knowledge = [];
		this.beliefs = [];
		this.secrets = [];
		this.goals = [];
		this.plans = [];
		this.behaviors = [];
		this.quirks = [];
		this.speech = { style: null, samples: [] };
		this.perception = { notices: [], misses: [] };
		this.memory = [];
		this.limits = [];
		this.fear = null;			// m26: one of MindTables.fears, or none
		this.exceptions = [];		// limits that clash with their job, and how it's lived with (generate.js): { id, how, by }
		this.belongings = [];		// m24, besides what they carry: what they own at home (rolled; not world things yet)
		this.hourDone = null;		// the last whole game hour the needs were reckoned (tick)
	}

	// Writes a stored part, as its writer. A fact (a derived part) can't be written here, and no one
	// writes a part that isn't theirs: the actor can never change a fact.
	write(key,value,role) {
		let part = Mind.partHash[key];
		if( !part ) throw new Error( 'Mind: no part "'+key+'" (they are '+Mind.partList.map( p => p.key ).join(', ')+')' );
		if( part.derived ) throw new Error( 'Mind: '+part.title+' ('+part.id+') is read from the sim; change the sim (the verbs), not the mind' );
		if( !part.writers.includes(role) ) throw new Error( 'Mind: the '+role+' can\'t write '+part.title+' ('+part.id+'); its writers are '+part.writers.join(' and ') );
		this[key] = value;
	}

	// A thought, for hours of game time; one with the same id is replaced, not stacked.
	think(id,text,mood,hours,role) {
		console.assert( Mind.partHash.thoughts.writers.includes(role), 'Mind.think: the '+role+' doesn\'t write thoughts' );
		console.assert( typeof text === 'string' && text && Number.isFinite(mood) && hours > 0, 'Mind.think: needs text, a mood effect and hours' );
		let until = this.person.community.clock.time + hours*HOUR;
		this.thoughts = this.thoughts.filter( t => t.id !== id );
		this.thoughts.push({ id, text, mood, until, by: role });
	}

	// The thoughts now: those still in time, and those the needs bring.
	get thoughtsNow() {
		let now = this.person.community.clock.time;
		let list = this.thoughts.filter( t => t.until > now );
		Object.entries(Mind.needThoughtHash).forEach( ([need,steps]) => {
			let step = steps.find( s => this.needs[need] < s.below );
			if( step ) list.push({ id: step.id, text: step.text, mood: step.mood, until: null, by: 'sim' });
		});
		return list;
	}

	get mood() {
		let m = 50 + this.thoughtsNow.reduce( (sum,t) => sum + t.mood, 0 );
		return Math.max( 0, Math.min( 100, m ) );
	}
	get moodWord() {
		let m = this.mood;
		return Mind.moodWords.find( ([below]) => m < below )[1];
	}

	// Once a game hour: needs fall, the hour's activity fills them, old thoughts go. Only when they are
	// where the activity happens (the routine's place reached), and not on an errand (goTo).
	tick() {
		let clock = this.person.community.clock;
		let hourNow = Math.floor( clock.time/HOUR );
		if( this.hourDone === null ) this.hourDone = hourNow;
		while( this.hourDone < hourNow ) {
			this.hourDone++;
			let habit = this.person.habit;
			// The player has no routine: nothing they do fills their needs yet (the player's own business).
			let doing = this.person.noHabits || !habit.atDestination ? null
				: this.person.destination ? (habit.onBreak ? habit.onBreak.do : null)	// an errand fills nothing; a break from it does
				: habit.doing ? habit.doing.pkg.do : null;
			Object.entries(Mind.needHash).forEach( ([need,n]) => {
				let v = this.needs[need] - n.fall + (doing && n.fill[doing] ? n.fill[doing] : 0);
				this.needs[need] = Math.max( 0, Math.min( 100, v ) );
			});
			let thought = doing ? Mind.activityThoughtHash[doing] : null;
			if( thought ) this.think( thought.id, thought.text, thought.mood, thought.hours, 'sim' );
			// A limit they work against (a suffered exception, generate.js) weighs on them while they do.
			this.exceptions.filter( x => x.how === 'suffered' && doing === 'work' && Routine.conditionHash[x.id](this.person,Math.floor(this.hourDone/24)) ).forEach( x => {
				let t = MindTables.exceptions[x.id].ways.find( w => w.how === 'suffered' ).thought;
				this.think( t.id, t.text, t.mood, t.hours, 'sim' );
			});
			let now = this.hourDone*HOUR;
			this.thoughts = this.thoughts.filter( t => t.until > now );
		}
	}
}

// ---- Reading a whole mind ---------------------------------------------------------------------------

// Every part, as { id, key, title, writers, derived, phase, value }: the derived ones read from the sim
// now (through the verbs, as an author or an actor would see them). For tools/mind.js, and later the
// context builder (phase 9).
Mind.read = function(person) {
	let world = person.world;
	let v = world.verbs;
	let m = person.mind;
	let id = person.id;
	let alive = person.isAlive;
	let derived = {
		identity: () => ({ id, name: v.name(id), age: v.age(id), gender: v.gender(id), alive }),
		role: () => alive ? {
			job: v.job(id),
			skill: person.isMinor ? null : v.skill(id),
			workplace: person.venue ? person.venue.id : null,
			coworkers: person.venue ? person.venue.workerArray.filter( w => w !== person && w.isAlive ).map( w => w.id ) : [],
			salt: v.salt(id)
		} : null,
		mood: () => ({ mood: m.mood, word: m.moodWord }),
		habits: () => alive && !person.noHabits ? { routine: Routine.idFor(person), doing: v.doing(id) } : null,
		possessions: () => ({ salt: person.salt, carries: person.inventory.list.map( t => t.id ), atHome: m.belongings.slice() }),
		home: () => person.household ? {
			id: person.household.id,
			with: person.household.memberList.filter( o => o !== person && o.isAlive && !o.offStage ).map( o => ({ id: o.id, relation: v.relation(id,o.id) }) )	// one away is family's, with where they are
		} : null
	};
	let family = () => {
		let list = [ ...person.community.personList.list, ...person.community.ancestorList.list, ...person.world.awayList.list ];	// their own settlement's, and anyone away (a visitor's kin at home, a son off travelling)
		return list.filter( o => o !== person ).map( o => ({ id: o.id, relation: v.relation(id,o.id), alive: o.isAlive, away: o.isAlive && o.offStage ? Visitors.whereAway(o) : undefined }) )
			.filter( r => r.relation && !['household','coworker'].includes(r.relation) );
	};
	return Mind.partList.map( part => {
		let value = part.derived ? derived[part.key]() : m[part.key];
		if( part.key === 'needs' ) value = Object.assign( {}, m.needs );
		if( part.key === 'thoughts' ) value = m.thoughtsNow;
		if( part.key === 'backstory' ) value = Object.assign( { lineage: family() }, m.backstory );
		return Object.assign( {}, part, { value } );
	});
};

// A mind as a sheet for a model to read (the prose writer, Insight): names instead of ids, words instead
// of numbers where a model reads words better. keep: the parts to give; the default leaves out what
// changes by the hour (needs, mood, thoughts, habits), which the prose must not depend on.
Mind.sheetParts = ['identity','body','backstory','role','traits','values','relationships','opinions','secrets','goals','quirks','speech','perception','limits','possessions','home'];
Mind.sheet = function(person,keep = Mind.sheetParts) {
	let v = person.world.verbs;
	let out = {};
	Mind.read(person).filter( p => keep.includes(p.key) ).forEach( p => {
		let value = p.value;
		if( p.key === 'backstory' ) value = { lineage: value.lineage.map( r => r.relation+': '+v.name(r.id)+(r.alive ? '' : ' (dead)')+(r.away ? ' ('+r.away+')' : '') ), events: value.events.map( e => 'age '+e.age+': '+e.text ), prose: value.prose || undefined };
		if( p.key === 'relationships' ) value = Object.entries(value).map( ([id,r]) => v.name(id)+' ('+(id === 'player' ? 'the player' : v.isAlive(id) ? v.job(id) : 'dead')+'): '+(r.value > 0 ? '+' : '')+r.value+(r.reasons.length ? ', '+r.reasons.join('; ') : '')+(r.knot ? '. A knot: '+r.knot.text : '') );
		if( p.key === 'speech' ) value = { tics: value.style, samples: value.samples.length ? value.samples : undefined };
		// The town's words for the job and the place (canonData.js); the sim's own two (child, adventurer) it doesn't name.
		if( p.key === 'role' && value ) value = Object.assign( {}, value, { trade: ['child','adventurer'].includes(person.jobType.id) ? undefined : Canon.trade(person.jobType.id,person.community.cultureId), salt: Canon.salt(value.salt), workplace: person.venue ? person.venue.text.name+': '+Canon.place(person.venue.type.id,person.community.cultureId) : null, coworkers: value.coworkers.map( id => v.name(id) ) } );
		if( p.key === 'possessions' ) value = Object.assign( {}, value, { salt: Canon.salt(value.salt) } );
		if( p.key === 'limits' ) value = [ ...value, ...person.mind.exceptions.map( x => 'an exception: '+x.how+(x.by ? ', with '+v.name(x.by) : '')+' (they hold the limit, though their job asks otherwise)' ) ];
		if( p.key === 'goals' && value.length ) value = { 'most of all': value[0], also: value.length > 1 ? value.slice(1) : undefined };	// the first is what they want most (MindTables.goals)
		if( p.key === 'home' ) value = value ? value.with.map( w => w.relation+': '+v.name(w.id) ) : null;
		if( p.key === 'mood' ) value = value.mood+', '+value.word;
		if( p.key === 'thoughts' ) value = value.map( t => t.text+' ('+(t.mood > 0 ? '+' : '')+t.mood+')' );
		if( p.key === 'habits' ) value = value ? value.doing.activity+(value.doing.at ? ' at '+value.doing.at : '') : null;
		out[p.title.toLowerCase()] = value;
	});
	return out;
};

return {
	Mind: Mind,
	MindData: MindData
}

});
