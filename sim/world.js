Module.add( 'world', ()=>{

// The world: its settlements, Areas, things and people, and what is kept of each. Plain state, with nothing of the page in
// it, so it runs the same in the browser and in Node. sim.js builds one and runs its days.

// The world holds Areas (Ken, 13 Dec 2026: "in vox, areas tick - your current, and the last you were in"): each
// settlement is a Settlement (settlement.js) of its own, keyed by its Area's id; the home settlement (the one the stories are drawn in) is
// in world.homeArea, an id from its name (Sim.homeAreaId). world.settlement is the current
// Area's, so code that works on "the settlement here" needs no change; the current and the last Area tick
// (Sim.step). People are found in every Area, and each knows its own settlement (person.settlement).
class World {
	constructor() {
		this.itemList = new ListManager([]);
		this.siteList = new ListManager([]);
		// The things gone for good (World.destroy): kept whole, as the dead are, so what asks after one is told, and its id is
		// never used again; but among the world's things (itemList) no longer.
		this.goneList = new ListManager([]);
		// The living off stage (Staging.md): real, in an Area not running (p.area: Limbo, or a place of the world), keeping
		// no day: those of a settlement who are away (backstage), a visitor's kin at their home elsewhere, visitors gone home.
		this.awayList = new PersonList().setValidator( 'isAlive' );
		// What the world has promised (Staging.md, the register): uid -> { id, type, what, where, why, real } (staging.js).
		this.register = {};
		// Whom the player is with (the verb meet): the last they talked with, in the Area they are in, { with: person id,
		// since: { day, hour, minute } }; null before any talk, and after a journey (Sim.travel). Environs build on it.
		this.presence = null;
		this.rares = {};	// the visitors who rotate through every settlement, by role: role -> [person id] (visitors.js)
		this.settlementHash = {};	// Area id -> its settlement (a Settlement); an Area with none (the wilds) isn't here
		this.homeArea = null;		// the home settlement's Area (Sim sets it first)
		this.lastArea = null;		// the one they were in before, which still ticks
		this.player = null;
		this.giftDays = {};	// person id -> the day of the player's last gift to them that won some liking (influence.js)
		this.verbLog = [];	// every action and refusal through the verbs (verbs.js)
		// The Areas the player may go (Sim.addStoryAreas, from the story: the town, the world's places, the cards' new
		// Areas): id -> { id, name, kind, from, shows, card, settlement: { culture, kind, population, fortune } | null, light }.
		// light (Ken, 15 Dec 2026: "a light level per location, just as a temporary value to help our sim until we
		// integrate" with vox): bright, dim or dark. Where no one lives it is dark: Delkus has no sun, and no one lights it.
		// A settlement's is its background's (talk/kept.js, lightArea), null until that is written; the town's is
		// null, since its sun is hoisted by the hour (Perception.lightAt).
		this.areaHash = {};
		// Who holds each of the town's offices (the verb appoint): office name -> person id. Filled from the town's canon
		// (Canon.Data.settlement.offices) when its story is laid over it; empty without one.
		this.officeHash = {};
		// Who belongs to each of the world's guilds (the verbs joinGuild and leaveGuild): guild id -> [person id].
		this.guildHash = {};
		// Item kinds known to the sim, id -> { id, name, brief, carried, use, ... } (tools/things.js fills it from itemKinds.json
		// as the talk simulator judges things made; vox holds the master table). Empty in a sim without the talk simulator.
		this.itemKinds = {};
		// The game this sim is of, when it is played (game/game.js): { id (when it began), turns (of talk) }; null for a sim alone.
		this.game = null;
		// The quests written in the quest language (tools/questHost.js, the only one to write it; plan-bori.md): { name (the
		// quest's file), saved (the engine's own save), things: id -> why it can't be lost now, payers: person id -> why they
		// pay the player nothing in talk, texts: a quest's name -> the abilities it brings { text, things, gives }, or null for
		// none, as it began and for good (plan-abilities.md) } (verbs.js); null in a game without them.
		this.qdl = null;
	}
	// The player has said goodbye to whoever they were with: the next time they meet is another talk (the verb meet).
	parted() {
		this.presence = null;
	}
	// A person takes up a job (the verb takeUpJob, Cards.apply): at the workplace of its kind in their settlement with
	// the fewest workers. Their routine follows the job (Routine.forJob).
	changeJob(p,job) {
		let venue = p.settlement.venueList.list.filter( v => v.type === job.venueType ).sort( (a,b) => a.workerCount - b.workerCount )[0];
		if( !venue ) throw new Error( 'World.changeJob: '+p.id+' becomes a '+job.id+', and their settlement has no '+job.venueType.id );
		p.setJob(job);
		p.workAt(venue);
	}
	// Who holds an office of the town (officeHash), or null when no one does.
	officeHolder(office) {
		if( !(office in this.officeHash) ) throw new Error( 'World: the town has no office "'+office+'" (its offices: '+Object.keys(this.officeHash).join(', ')+')' );
		return this.officeHash[office];
	}
	// An Area's light, from a settlement's background (talk/kept.js): bright, dim or dark.
	lightArea(id,light) {
		if( !['bright','dim','dark'].includes(light) ) throw new Error( 'World.lightArea: '+id+'\'s light is bright, dim or dark, not '+light );
		let a = this.area(id);
		if( !a.settlement ) throw new Error( 'World.lightArea: no one lives in '+a.name+' to light it' );
		a.light = light;
	}
	area(id) {
		let a = this.areaHash[id] || World.beyond[id];
		if( !a ) throw new Error( 'World: no Area "'+id+'" (the Areas: '+Object.keys(this.areaHash).join(', ')+', and '+Object.keys(World.beyond).join(', ')+')' );
		return a;
	}
	// Where a person is, as an Area's id (Staging.md, "Everyone real is in an Area"): the dead in Hades; one off stage in
	// theirs (p.area: Limbo, a place of the world where their home is, or where a quest placed them); one with the
	// player beyond their settlement in the player's (p.area); anyone else in their settlement's.
	areaOf(p) {
		if( p.isDead ) return 'hades';
		if( p.area ) return p.area;
		if( p.offStage ) throw new Error( 'World.areaOf: '+p.id+' is off stage in no Area (p.area)' );
		return p.settlement.areaId;
	}
	// A journey's hours (Ken, 12 Dec 2026, d3: stated numbers until the world has distances): within a hub, and to
	// another hub, or to or from an Area off no hub yet.
	journey(from,to) {
		let a = this.area(from), b = this.area(to);
		let ra = this.hubOf(a.id), rb = this.hubOf(b.id);
		return ra && ra === rb ? World.NEAR : World.FAR;
	}
	// The hub an Area lies in, by the Areas it opens off (from; Staging.md, "Where: one tree"): a hub's is its own;
	// null for an Area off no hub yet. Kept once, as from, never as a hub of its own.
	hubOf(id) {
		let seen = [];
		for( let a = this.area(id); ; a = this.area(a.from) ) {	// area() throws, naming the Areas, for a from that is none
			if( a.kind === 'hub' ) return a.id;
			if( !a.from ) return null;
			if( seen.includes(a.id) ) throw new Error( 'World.hubOf: the Areas open off one another in a loop: '+seen.concat(a.id).join(' -> ') );
			seen.push(a.id);
		}
	}
	// The stories of the town's quest cards, one a card (canonData.js); none in a game without them (Sim, withCards).
	get stories() {
		return this.cards && this.cards.length ? Canon.Data.quests.stories : [];
	}
	// The Area the player is in: theirs, kept once, with them; the home settlement's till there is a player (Sim builds it first).
	get currentArea() {
		return this.player ? this.areaOf(this.player) : this.homeArea;
	}
	// The settlement of the current Area: loud in an Area that has none, where nothing should ask for one.
	get settlement() {
		let c = this.settlementHash[this.currentArea];
		if( !c ) throw new Error( 'World: the current Area, '+this.currentArea+', has no settlement' );
		return c;
	}
	// A settlement made for an Area (Sim's constructor for the town). Ids are unique across Areas: find searches all.
	addSettlement(areaId,settlement) {
		if( this.settlementHash[areaId] ) throw new Error( 'World.addSettlement: '+areaId+' has a settlement already' );
		settlement.areaId = areaId;
		this.settlementHash[areaId] = settlement;
		return settlement;
	}
	// The home settlement, wherever the player is: the one its quests are drawn in (their people its people).
	get home() {
		let c = this.settlementHash[this.homeArea];
		if( !c ) throw new Error( 'World: no home settlement yet (Sim builds it first, in world.homeArea)' );
		return c;
	}
	get settlements() {
		return Object.values(this.settlementHash);
	}
	// The settlements that tick: the current Area's and the last's (either may be wilds, with none).
	get ticking() {
		return [ this.currentArea, this.lastArea ].filter( (id,i,all) => id && this.settlementHash[id] && all.indexOf(id) === i ).map( id => this.settlementHash[id] );
	}
	// Someone in any Area, living, or dead when dead is true; undefined when there's none.
	personAnywhere(id,dead) {
		let away = this.awayList.find( x => x.id === id );
		if( away ) return away;
		for( let c of this.settlements ) {
			let p = c.personList.find( x => x.id === id ) || (dead ? c.ancestorList.find( x => x.id === id ) : null);
			if( p ) return p;
		}
		return undefined;
	}
	get personList() {
		return this.settlement.personList;
	}
	get venueList() {
		return this.settlement.venueList;
	}
	get householdList() {
		return this.settlement.householdList;
	}
	// Death is a flag, never a deletion (Ken, 12 Dec 2026: "we might raise them at any moment!"): the dead keep
	// their household, workplace, kin and mind, and move to the ancestors (who the verbs still find), out of the
	// living the sim steps. why: how they died, in words. area: the Area they fell in, as the game saw it (a report's; staging.js, fell),
	// which may not be where the sim had them; null: where they are. What they carried is the caller's (Staging.fell). raise undoes it.
	kill(id,why,area = null) {
		let p = this.personAnywhere(id);
		if( !p ) throw new Error( 'World.kill: no one living "'+id+'"' );
		if( typeof why !== 'string' || !why ) throw new Error( 'World.kill: say how '+id+' died' );
		p.diedAbroad = p.offStage;	// off stage (Staging.md): raised, they are off stage again, where they were (p.area)
		let were = this.areaOf(p);
		if( area && area !== were ) p.at = p.on = null;	// fallen elsewhere: at no place the sim knows
		p.diedAt = area || were;	// the Area they died in: vox leaves a memorial there for one who mattered (vox's HANDOFF-environs.md, memorials); they are in Hades
		p.dead = true;
		p.death = why;
		(p.diedAbroad ? this.awayList : p.settlement.personList).remove( x => x === p );
		p.settlement.ancestorList.add(p);	// in Hades (World.areaOf); kept with their settlement's dead, kin and mind and all
		if( p.venue && !p.diedAbroad ) p.venue.workerRemove(p);	// works there no more; raise puts them back (one off stage works nowhere now)
		return p;
	}
	raise(id) {
		let p = this.personAnywhere(id,true);
		if( !p || !p.dead ) throw new Error( 'World.raise: no one dead "'+id+'"' );
		p.dead = false;
		delete p.death;
		p.settlement.ancestorList.remove( x => x === p );
		let abroad = p.diedAbroad;
		(abroad ? this.awayList : p.settlement.personList).add(p);
		delete p.diedAbroad;
		delete p.diedAt;
		if( p.venue && !abroad ) p.venue.workerAdd(p);
		return p;
	}
	// A thing gone for good, burned, eaten or broken (the verb happened): out of whoever's hands, off its plinth, and in no Area.
	// why: how it ended, in words. Nothing brings it back.
	destroy(id,why) {
		let t = this.itemList.find( x => x.id === id );
		if( !t ) throw new Error( 'World.destroy: no thing "'+id+'" in the world' );
		if( typeof why !== 'string' || !why ) throw new Error( 'World.destroy: say how '+id+' ended' );
		Move.toNowhere(t);
		t.gone = { why, day: this.clock.day, hour: this.clock.hour };
		this.itemList.remove( x => x === t );
		this.goneList.push(t);
		// Whoever was on their way to it goes back to their day (goTo).
		this.settlements.flatMap( c => c.personList.list ).concat( this.awayList.list ).filter( p => p.destination === t ).forEach( p => { p.destination = null; } );
		return t;
	}
	// A place by its id, in any settlement or Area: a spot, a workplace, a home or a field; undefined when there's none.
	place(id) {
		return this.siteList.find( s => s.id === id ) || this.settlements.reduce( (found,c) => found || c.venueList.find( v => v.id === id ) || c.householdList.find( h => h.id === id ) || (c.field && c.field.id === id ? c.field : undefined), undefined );
	}
	// Returns the entity with this id, or undefined when there is none: callers that need one assert it.
	find(id) {
		console.assert( id, 'World.find needs an id' );
		return (
			this.personAnywhere(id,true) ||	// in any Area; the dead are found too: a flag, not gone (World.kill)
			this.siteList.find( site=>site.id==id ) ||
			this.itemList.find( item=>item.id==id ) ||
			this.goneList.find( item=>item.id==id ) ||	// and what is gone for good (World.destroy): Item.gone says so
			this.settlements.reduce( (found,c) => found || c.venueList.find( venue=>venue.id==id ) || c.householdList.find( household=>household.id==id ), undefined )
		);
	}
}

World.NEAR = 2;	// hours, to an Area off the same hub
World.FAR = 8;	// to another hub, or to or from one off no hub yet
// The Areas nothing reaches (Staging.md, Decided 4 and 5): Limbo, where the living off stage are when where they are
// matters to no one (a visitor between visits), and Hades, where the dead are. Neither runs, and neither is one the
// player may go to, so they are not among the story's (world.areaHash); world.area finds them.
World.beyond = {
	limbo: { id: 'limbo', name: 'Limbo', kind: 'limbo', from: null, shows: null, card: null, settlement: null, light: 'dark' },
	hades: { id: 'hades', name: 'Hades', kind: 'hades', from: null, shows: null, card: null, settlement: null, light: 'dark' }
};

return { World };

});
