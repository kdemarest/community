Module.add( 'world', ()=>{

// The model's whole, with nothing of the page in it, so it runs the same in the browser and
// in Node (tools/sim.js). It used to live in index.html's script (code review, D: the boundary).

// The model tells whoever is watching what happened through this sink, never by calling the GUI.
// The page forwards it to guiMessage; Node records it.
class EventSink {
	constructor() {
		this.listenerList = [];
	}
	listen(fn) {
		console.assert( typeof fn === 'function', 'EventSink.listen needs a function' );
		this.listenerList.push(fn);
	}
	emit(type,payload) {
		console.assert( typeof type === 'string', 'EventSink.emit needs a type' );
		this.listenerList.forEach( fn => fn(type,payload) );
	}
	// Listeners belong to whoever watches, not to the sim: after a load, they listen again.
	afterLoad() {
		this.listenerList = [];
	}
}
EventSink.saveTransient = ['listenerList'];

class World {
	constructor() {
		this.itemList = new ListManager([]);
		this.siteList = new ListManager([]);
		this.community = null;
		this.player = null;
		this.verbLog = [];	// every action and refusal through the verbs (verbs.js)
		this.questList = [];	// each quest's run: where it stands (quest.js)
		this.talk = null;		// the player's conversation, while one is open (quest.js)
	}
	// The verbs as the sim calls them; verbsFor(caller) as an author or an actor does (verbs.js).
	get verbs() {
		return new VerbHandle(this,{ role: 'sim' });
	}
	verbsFor(caller) {
		return new VerbHandle(this,caller);
	}
	get personList() {
		return this.community.personList;
	}
	get venueList() {
		return this.community.venueList;
	}
	get householdList() {
		return this.community.householdList;
	}
	// Returns the entity with this id, or undefined when there is none: callers that need one assert it.
	find(id) {
		console.assert( id, 'World.find needs an id' );
		return (
			this.personList.find( person=>person.id==id ) ||
			this.siteList.find( site=>site.id==id ) ||
			this.itemList.find( item=>item.id==id ) ||
			this.venueList.find( venue=>venue.id==id ) ||
			this.householdList.find( household=>household.id==id )
		);
	}
}

class Site {
	constructor(id,circle,words) {
		console.assert( typeof words === 'string' && words, 'Site '+id+': needs words, what the place is (the context builder says them, never the id)' );
		this.id = id;
		this.circle = circle;
		this.words = words;
	}
}

class Item {
	constructor(id,circle) {
		this.id = id;
		this.circle = circle;	// where it lies; while someone carries it, it is where they are
		this.holder = null;		// the person carrying it (verbs.js: give, take, drop)
		this.isOpen = null;		// a door, chest or the like: true or false; null for things that don't open
	}
}

// The cast of community's sample quests, placed on real people and venues.
function placeQuestTestCast(world) {
	function assignPerson(id,fillColor,criteriaFn) {
		let person = world.community.personList.find( person => {
			return !person.hardcoded && person.venue && person.isAlive && criteriaFn(person);
		});
		console.assert( person, 'placeQuestTestCast: nobody fits '+id );
		person.hardcoded = true;
		person.fillColor = fillColor || 'red';
		person.id = id;
		person.nameFirst = String.capitalize(id);
		return person;
	}

	function within(id,venue) {
		let d = venue.circle;
		let pos = {x:0,y:0};
		// Halfway out from the middle, so all of it (0.3 of the place's size around that) is inside: on
		// the edge, as it was, the place's middle lay just outside, and whereIs said "outdoors".
		[pos.x,pos.y] = Distance.clockPick(d.x,d.y,d.radius*0.5);
		return new Circle( id, pos.x, pos.y, d.radius*0.3 )
	}

	function makeSite(id,venue,words) {
		let site = new Site( id, within(id,venue), words );
		world.siteList.push( site );
		return site;
	}

	function makeItem(id,venue) {
		let item = new Item( id, within(id,venue) );
		world.itemList.push( item );
		return item;
	}

	assignPerson( 'jarosz',  'purple', person=>person.isMale && person.age>=18 );
	let dobromir    = assignPerson( 'dobromir',    null,	person=>person.isMale && person.age>=18 );
	let sambor = assignPerson( 'sambor', null,	person=>person.isMale && person.age>=18 );
	assignPerson( 'lutobor',    null,	person=>person.isMale && person.age>=18 );
	let jagna  = assignPerson( 'jagna',  'cyan',	person=>person.isFemale && person.age>=18 );

	let jagnasRoom = makeSite( 'jagnasRoom', jagna.venue, 'Jagna\'s own room, at the back of the Pod Stropnikiem' );
	makeSite( 'innBedroom', jagna.venue, 'the room under the roof-tree, the Pod Stropnikiem\'s room to let' );
	// Jagna got to the lamp first (The Keeper's Secret): it starts in her hands. Made where it lay,
	// at Sambor's, so the random numbers, and the town, stay as they were.
	let lamp = makeItem( 'foundersLamp', sambor.venue );
	jagna.inventory.add( lamp );
	lamp.holder = jagna;
	makeItem( 'jagnasRoomDoor', jagnasRoom ).isOpen = true;
	makeItem( 'jagnasWardrobe', jagnasRoom ).isOpen = false;
	makeSite( 'hiddenRoom', jagnasRoom, 'a hidden room behind the wardrobe in Jagna\'s room' );

	makeSite( 'jaroszStall', dobromir.venue, 'Jarosz\'s stall, in Dobromir\'s caravan' );
	makeSite( 'dobromirStall', dobromir.venue, 'Dobromir\'s own stall, in his caravan' );
	let mStall = makeSite( 'mStall', dobromir.venue, 'the back of Dobromir\'s stall, where he keeps his stock' );
	makeItem( 'dobromirRing', mStall );
}

// One running simulation: the clock, the world, its community, the player, and the quests.
class Sim {
	// seed: the same seed makes the same town and the same days (Plan.md, phase 1).
	// population: how many the builder aims at (Sim.populationFor gives it for the canon's residents).
	// testCast: whether to place the quest test cast (Jagna, Jarosz...; placeQuestTestCast), which needs a
	// town of 15 or more. Optional: the tests and the page want it, so it is on unless turned off.
	// playerClass (optional): the player's class (Rubric.classes); null until session zero gives them one.
	constructor({ population, clockRate, seed, testCast = true, playerClass = null }) {
		console.assert( Number.isInteger(population) && population > 0 && population <= Canon.maxResidents, 'Sim needs a population from 1 to '+Canon.maxResidents+' (Generation.md, rule 11)' );
		if( testCast && population < Sim.castNeeds ) throw new Error( 'Sim: the quest test cast needs a town of '+Sim.castNeeds+' or more, not '+population+'; pass testCast: false for a smaller one' );
		console.assert( clockRate > 0, 'Sim needs a clockRate' );
		console.assert( Number.isInteger(seed), 'Sim needs a seed: a whole number (Math.freshSeed() for a new town)' );
		this.seed = seed;	// the town's seed, kept for reports; a loaded sim continues from where its save stood
		Math.seedRandom( seed );
		Date.makeUid.reset();

		this.events = new EventSink();
		this.clock = new Time.Clock(clockRate);

		let world = new World();
		this.world = world;

		// The town's people are named by its culture (canonData.js, names; Ken, 5 Dec 2026).
		let names = Canon.Data.names;
		let community = new Community( new CultureBase({ male: names.men, female: names.women }, names.families.map( f => f[0] ), names.families), this.events );
		community.clock = this.clock;
		community.world = world;
		world.community = community;

		community.communityBuilder.build(population,Canon.fortune());
		// The builder fills out families, so a few more may live in town than it aimed at (Ken, 5 Dec 2026:
		// that is fine, and must cause no trouble); Sim.populationFor allows for it.

		if( testCast ) placeQuestTestCast(world);

		this.player = this.makePlayer();
		world.player = this.player;

		world.influence = Influence.fresh();	// what the player is after, and what they've been told (influence.js)
		Generate.town(world,seed);	// everyone's mind, rolled from the tables (generate.js), not from the sim's random numbers
		Knowledge.seed(world,seed);	// who knows what (knowledge.js): the canon, lives, ailments, secrets
		world.happenings = Happen.fresh();	// what befalls the town, its places and people (happenings.js), rolled each day
		world.playerRecord = Rubric.freshRecord(playerClass);	// what the player has done and where they've been (rubric.js)

		Quest.setup(world,testCast);	// checks every quest, and readies a run for each (quest.js)
	}

	// What to ask the builder for, for a town of this many residents (the canon's settlement.residents).
	// The builder overshoots as it fills out families: by measure (seeds 1, 2, 3, 42), asking 20 makes
	// 17 to 20, 40 makes 45 or 46, 60 makes 62 to 73, 75 makes 82 to 93. So above 20 it is asked for less.
	static populationFor(residents) {
		console.assert( Number.isInteger(residents) && residents >= 1 && residents <= Canon.maxResidents, 'Sim.populationFor: residents from 1 to '+Canon.maxResidents );
		return residents <= 20 ? residents : Math.round( 20 + (residents-20)/1.25 );
	}

	// The whole sim as JSON text, and back (save.js). Watchers listen again after a load.
	save() {
		return Save.write(this);
	}
	static load(text) {
		let sim = Save.read(text);
		console.assert( sim instanceof Sim, 'Sim.load: the save\'s root is not a Sim' );
		Quest.afterLoad(sim.world);
		return sim;
	}

	// The player is a person in the sim. Until session zero gives them an origin (NPC Minds.md, q1),
	// they are a traveler with a household of their own, so the daily needs treat them like anyone.
	makePlayer() {
		let community = this.world.community;
		let player = new Person( community.culture, community, JobTypeHash.adventurer, null, {
			id: 'player',
			circle: new Circle('player',0,0,community.personRadius),
			journal: new Journal(),
			noHabits: true,	// the player stands still, until they goTo somewhere (habit.js)
			dialog: null
		});
		let lodging = new Household();
		lodging.add(player);
		lodging.isLodging = true;
		player.salt = 50;	// a traveler's purse, until session zero says otherwise
		community.personList.add( player );
		return player;
	}

	step(dt) {
		console.assert( Number.isFinite(dt) && dt >= 0, 'Sim.step needs a time in milliseconds' );
		this.clock.tick(dt);
		this.world.community.tick(dt);
		Quest.update(this.world);
		Happen.update(this.world,this.seed);	// a new day's happenings, told by those who saw them
		Knowledge.update(this.world,this.seed);	// and what people know spreads
		Rubric.update(this.world);	// what the player did and where they went
	}
}
// The smallest town the quest test cast fits in: below it, some of their jobs may never come up (measured,
// seeds 1, 2, 3 and 42: every town of 20 fits them, and one of 15 lacked one).
Sim.castNeeds = 20;

return {
	EventSink: EventSink,
	World: World,
	Site: Site,
	Item: Item,
	Sim: Sim
}

});
