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
	}
	// The verbs as the sim calls them; verbsFor(caller) as an author or an actor does (verbs.js).
	get verbs() {
		return new VerbHandle(this,{ role: 'sim' });
	}
	verbsFor(caller) {
		return new VerbHandle(this,caller);
	}
	static get saveTransient() { return ['scriptManager']; }	// rebuilt from the quest data on load (Sim.load)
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
	constructor(id,circle) {
		this.id = id;
		this.circle = circle;
	}
}

class Item {
	constructor(id,circle) {
		this.id = id;
		this.circle = circle;	// where it lies; while someone carries it, it is where they are
		this.holder = null;		// the person carrying it (verbs.js: give, take, drop)
		this.state = 'open';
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
		[pos.x,pos.y] = Distance.clockPick(d.x,d.y,d.radius);
		return new Circle( id, pos.x, pos.y, d.radius*0.3 )
	}

	function makeSite(id,venue) {
		let site = new Site( id, within(id,venue) );
		world.siteList.push( site );
		return site;
	}

	function makeItem(id,venue) {
		let item = new Item( id, within(id,venue) );
		world.itemList.push( item );
		return item;
	}

	assignPerson( 'brynjolf',  'purple', person=>person.isMale && person.age>=18 );
	let madesi    = assignPerson( 'madesi',    null,	person=>person.isMale && person.age>=18 );
	let brandShei = assignPerson( 'brandShei', null,	person=>person.isMale && person.age>=18 );
	assignPerson( 'esbern',    null,	person=>person.isMale && person.age>=18 );
	let delphine  = assignPerson( 'delphine',  'cyan',	person=>person.isFemale && person.age>=18 );

	let delphinesRoom = makeSite( 'delphinesRoom', delphine.venue );
	makeSite( 'bedroomSleepingGiantInn', delphine.venue );
	makeItem( 'hornOfJurgen', brandShei.venue );
	makeItem( 'delphinesRoomDoor', delphinesRoom );
	makeItem( 'delphineWardrobe', delphinesRoom );
	makeSite( 'bladesHiddenRoom', delphinesRoom );

	makeSite( 'brynjolfStall', madesi.venue );
	makeSite( 'madesiStall', madesi.venue );
	let mStall = makeSite( 'mStall', madesi.venue );
	makeItem( 'madesiRing', mStall );
}

// One running simulation: the clock, the world, its community, the player, and the scripts.
class Sim {
	static get saveTransient() { return ['scriptManager']; }
	// seed: the same seed makes the same town and the same days (Plan.md, phase 1).
	constructor({ population, clockRate, seed }) {
		console.assert( population > 0, 'Sim needs a population' );
		console.assert( clockRate > 0, 'Sim needs a clockRate' );
		console.assert( Number.isInteger(seed), 'Sim needs a seed: a whole number (Math.freshSeed() for a new town)' );
		this.seed = seed;	// the town's seed, kept for reports; a loaded sim continues from where its save stood
		Math.seedRandom( seed );
		Date.makeUid.reset();

		this.events = new EventSink();
		this.clock = new Time.Clock(clockRate);

		let world = new World();
		this.world = world;

		let community = new Community( new CultureBase(Name.humanFirst,Name.humanLast), this.events );
		community.clock = this.clock;
		community.world = world;
		world.community = community;

		community.communityBuilder.build(population);

		placeQuestTestCast(world);

		this.player = this.makePlayer();
		world.player = this.player;

		this.makeScriptManager();
	}

	makeScriptManager() {
		Object.assignIds( Quest.Data );
		Object.assignIds( Journal.Data );
		let scriptManager = new Script.Manager();
		scriptManager.setObserver(this.player);
		scriptManager.addDefinitionHash( Quest.Data );
		scriptManager.validateDefinitions(new Script.Validator(this.world,scriptManager));
		this.world.scriptManager = scriptManager;
		this.scriptManager = scriptManager;

		// The quest runtime never ran (code review, A1) and is being rewritten (NPC Minds.md, d1).
		// Until then quests are validated but not run, and the sim says so rather than freezing.
		this.questsRun = false;
		console.warn( 'Quests are validated but not run: the quest runtime is being rewritten (NPC Minds.md, d1).' );
	}

	// The whole sim as JSON text, and back (save.js). Watchers listen again after a load.
	save() {
		console.assert( !this.questsRun, 'Sim.save: running quests can\'t be saved until the quest runtime is rewritten (NPC Minds.md, d1)' );
		return Save.write(this);
	}
	static load(text) {
		let sim = Save.read(text);
		console.assert( sim instanceof Sim, 'Sim.load: the save\'s root is not a Sim' );
		sim.makeScriptManager();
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
			noHabits: true,
			dialog: null,
			scriptManager: null
		});
		let lodging = new Household();
		lodging.add(player);
		lodging.isLodging = true;
		player.gold = 50;	// a traveler's purse, until session zero says otherwise
		community.personList.add( player );
		return player;
	}

	step(dt) {
		console.assert( Number.isFinite(dt) && dt >= 0, 'Sim.step needs a time in milliseconds' );
		this.clock.tick(dt);
		if( this.questsRun ) {
			this.scriptManager.eventTick(dt);
		}
		this.world.community.tick(dt);
	}
}

return {
	EventSink: EventSink,
	World: World,
	Site: Site,
	Item: Item,
	Sim: Sim
}

});
