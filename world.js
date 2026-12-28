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

// The world holds Areas (Ken, 13 Dec 2026: "in vox, areas tick - your current, and the last you were in"): each
// settlement is a Community of its own, keyed by its Area's id; the home settlement (the one the stories are drawn in) is
// in world.homeArea, an id from its name (Sim.homeAreaId). world.community is the current
// Area's, so code that works on "the settlement here" needs no change; the current and the last Area tick
// (Sim.step). People are found in every Area, and each knows its own community (person.community).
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
		// Whom the traveller is with (the verb meet): the last they talked with, in the Area they are in, { with: person id,
		// since: { day, hour, minute } }; null before any talk, and after a journey (Sim.travel). Environs build on it.
		this.presence = null;
		this.rares = {};	// the visitors who rotate through every settlement, by role: role -> [person id] (visitors.js)
		this.communityHash = {};	// Area id -> its settlement (a Community); an Area with none (the wilds) isn't here
		this.homeArea = null;		// the home settlement's Area (Sim sets it first)
		this.currentArea = null;	// the traveller's Area (Sim: the home settlement's, at first)
		this.lastArea = null;		// the one they were in before, which still ticks
		this.player = null;
		this.verbLog = [];	// every action and refusal through the verbs (verbs.js)
		this.questList = [];	// each quest's run: where it stands (quest.js)
		this.talk = null;		// the player's conversation, while one is open (quest.js)
		// The Areas the traveller may go (Sim.addStoryAreas, from the story: the town, the world's places, the cards' new
		// Areas): id -> { id, name, kind, from, shows, card, settlement: { culture, kind, population, fortune } | null, light }.
		// light (Ken, 15 Dec 2026: "a light level per location, just as a temporary value to help our sim until we
		// integrate" with vox): bright, dim or dark. Where no one lives it is dark: Delkus has no sun, and no one lights it.
		// A settlement's is its background's (tools/chat.js, lightArea), null until that is written; the town's is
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
		this.questsDone = [];	// the cards whose quests are done (tools/live.js; the verb markQuestDone, for tests)
		// What talk made true (tools/chat.js, its keeper; Ken, 11 Dec 2026, one truth): the pages it made ({ id, name,
		// kind, text, ... }, a settlement's background among them) and the facts kept ({ page, fact, by, mistaken }), and
		// the talk's turns counted (/undo's marks), and the game's id (when it began; the talk simulator's, null in a
		// sim without it). The sim's, saved with it, so a game resumed tells what was said in it, and a new game nothing
		// (Ken, 18 Dec 2026, s2).
		this.said = { pages: [], facts: [], turns: 0, game: null };
		// The live quests (tools/live.js), card -> { steps: [{ step, why, cost, turn }], cast: { role: person id },
		// made: [thing id], plan, planDir, error, errorTurn, turn }: the Author's steps, saved with the sim (s3).
		this.liveQuests = {};
		// The quests written in the quest language (tools/questHost.js, the only one to write it; plan-bori.md): { name (the
		// quest's file), saved (the engine's own save), things: id -> why it can't be lost now, payers: person id -> why they
		// pay the traveller nothing in talk, texts: a quest's name -> the abilities it brings { text, things, gives }, or null for
		// none, as it began and for good (plan-abilities.md) } (verbs.js); null in a game without them.
		this.qdl = null;
	}
	// A save from before 28 Dec 2026 has no goneList: nothing could be gone for good then, so it is empty. Nor could a quest of
	// the quest language bring abilities, so each one in it has none.
	afterLoad() {
		if( !this.goneList ) this.goneList = new ListManager([]);
		if( this.qdl && !this.qdl.texts ) this.qdl.texts = Object.fromEntries( Object.keys(this.qdl.saved.quests).map( name => [name,null] ) );
	}
	// A person takes up a job (the verb takeUpJob, Cards.apply): at the workplace of its kind in their settlement with
	// the fewest workers. Their routine follows the job (Routine.forJob).
	changeJob(p,job) {
		let venue = p.community.venueList.list.filter( v => v.type === job.venueType ).sort( (a,b) => a.workerCount - b.workerCount )[0];
		if( !venue ) throw new Error( 'World.changeJob: '+p.id+' becomes a '+job.id+', and their settlement has no '+job.venueType.id );
		if( p.venue ) delete p.venue.workerHash.hash[p.id];
		p.jobType = job;
		p.jobFocus = job;
		p.venue = venue;
		venue.workerAdd(p);
	}
	// Who holds an office of the town (officeHash), or null when no one does.
	officeHolder(office) {
		if( !(office in this.officeHash) ) throw new Error( 'World: the town has no office "'+office+'" (its offices: '+Object.keys(this.officeHash).join(', ')+')' );
		return this.officeHash[office];
	}
	// An Area's light, from a settlement's background (tools/chat.js): bright, dim or dark.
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
	// traveller beyond their settlement in the traveller's (p.area); anyone else in their settlement's.
	areaOf(p) {
		if( p.isDead ) return 'hades';
		if( p.area ) return p.area;
		if( p.offStage ) throw new Error( 'World.areaOf: '+p.id+' is off stage in no Area (p.area): a save from before Limbo (18 Dec 2026); start a new game (/newgame)' );
		return p.community.areaId;
	}
	// A journey's hours (Ken, 12 Dec 2026, d3: stated numbers until the world has distances): within a largo, and to
	// another largo, or to or from an Area off no largo yet.
	journey(from,to) {
		let a = this.area(from), b = this.area(to);
		let ra = this.largoOf(a.id), rb = this.largoOf(b.id);
		return ra && ra === rb ? World.NEAR : World.FAR;
	}
	// The largo an Area lies in, by the Areas it opens off (from; Staging.md, "Where: one tree"): a largo's is its own;
	// null for an Area off no largo yet. Kept once, as from, never as a largo of its own.
	largoOf(id) {
		let seen = [];
		for( let a = this.area(id); ; a = this.area(a.from) ) {	// area() throws, naming the Areas, for a from that is none
			if( a.kind === 'largo' ) return a.id;
			if( !a.from ) return null;
			if( seen.includes(a.id) ) throw new Error( 'World.largoOf: the Areas open off one another in a loop: '+seen.concat(a.id).join(' -> ') );
			seen.push(a.id);
		}
	}
	// Plot armour (Ken, 12 Dec 2026: "flagged plot and unkillable if their quest is important and has not been done"):
	// everyone cast in the Town Concern and the world arc, every card's giver, while the card isn't done; and everyone
	// a running quest of the sim's own names (questData.js). id -> why.
	plot() {
		let out = new Map();
		(this.cards || []).forEach( (c,i) => {	// a town without cards (a test town) has no quests to armour anyone
			if( this.questsDone.includes(i) ) return;
			let t = QuestTypes.find(c.type), important = c.slot === 'concern' || c.slot === 'arc';
			let title = Canon.Data.quests.stories[i].title;
			Object.entries(c.roles).forEach( ([role,x]) => {
				if( x.person && (important || t.roles[role].giver) && !out.has(x.person) ) out.set( x.person, title+' ('+(c.slot === 'concern' ? 'the Town Concern' : c.slot === 'arc' ? 'the world arc' : 'its giver')+') is not done' );
			});
		});
		Object.entries(Quest.Data).forEach( ([qid,q]) => {
			let run = this.questList.find( r => r.id === qid );
			if( run && run.isEnded ) return;
			Object.values(q.aliases || {}).forEach( id => { if( this.home.personList.find( p => p.id === id ) && !out.has(id) ) out.set( id, q.title+' is not done' ); } );
		});
		return out;
	}
	// The stories of the town's AI-written quests, one a card; none in a game without those quests (Sim, aiQuests).
	get stories() {
		return this.cards && this.cards.length ? Canon.Data.quests.stories : [];
	}
	// The verbs as the sim calls them; verbsFor(caller) as an author or an actor does (verbs.js).
	get verbs() {
		return new VerbHandle(this,{ role: 'sim' });
	}
	verbsFor(caller) {
		return new VerbHandle(this,caller);
	}
	// The settlement of the current Area: loud in an Area that has none, where nothing should ask for one.
	get community() {
		let c = this.communityHash[this.currentArea];
		if( !c ) throw new Error( 'World: the current Area, '+this.currentArea+', has no settlement' );
		return c;
	}
	// A settlement made for an Area (Sim's constructor for the town). Ids are unique across Areas: find searches all.
	addSettlement(areaId,community) {
		if( this.communityHash[areaId] ) throw new Error( 'World.addSettlement: '+areaId+' has a settlement already' );
		community.areaId = areaId;
		this.communityHash[areaId] = community;
		return community;
	}
	// The home settlement, wherever the traveller is: the one its quests are drawn in (their people its people, until
	// quests are drawn from anyone: Parked.md, gq1).
	get home() {
		let c = this.communityHash[this.homeArea];
		if( !c ) throw new Error( 'World: no home settlement yet (Sim builds it first, in world.homeArea)' );
		return c;
	}
	get communities() {
		return Object.values(this.communityHash);
	}
	// The communities that tick: the current Area's and the last's (either may be wilds, with none).
	get ticking() {
		return [ this.currentArea, this.lastArea ].filter( (id,i,all) => id && this.communityHash[id] && all.indexOf(id) === i ).map( id => this.communityHash[id] );
	}
	// Someone in any Area, living, or dead when dead is true; undefined when there's none.
	personAnywhere(id,dead) {
		if( !this.awayList ) throw new Error( 'World: no awayList: a save from before the backstage (16 Dec 2026); build the town anew' );
		let away = this.awayList.find( x => x.id === id );
		if( away ) return away;
		for( let c of this.communities ) {
			let p = c.personList.find( x => x.id === id ) || (dead ? c.ancestorList.find( x => x.id === id ) : null);
			if( p ) return p;
		}
		return undefined;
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
	// Death is a flag, never a deletion (Ken, 12 Dec 2026: "we might raise them at any moment!"): the dead keep
	// their household, workplace, kin and mind, and move to the ancestors (who the verbs still find), out of the
	// living the sim steps. why: how they died, in words. area: the Area they fell in, as the game saw it (a report's; staging.js, fell),
	// which may not be where the sim had them; null: where they are. raise undoes it.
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
		Staging.died(this,p);	// the things promised that they carried lie where they fell
		(p.diedAbroad ? this.awayList : p.community.personList).remove( x => x === p );
		p.community.ancestorList.add(p);	// in Hades (World.areaOf); kept with their settlement's dead, kin and mind and all
		if( p.venue && !p.diedAbroad ) delete p.venue.workerHash.hash[p.id];	// works there no more; raise puts them back (one off stage works nowhere now)
		return p;
	}
	raise(id) {
		let p = this.personAnywhere(id,true);
		if( !p || !p.dead ) throw new Error( 'World.raise: no one dead "'+id+'"' );
		p.dead = false;
		delete p.death;
		p.community.ancestorList.remove( x => x === p );
		let abroad = p.diedAbroad;
		(abroad ? this.awayList : p.community.personList).add(p);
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
		if( t.holder ) t.holder.inventory.remove( x => x === t );
		Tomes.lifted(t);
		Object.assign( t, { holder: null, area: null, at: null, by: null, on: null, gone: { why, day: this.clock.day, hour: this.clock.hour } } );
		this.itemList.remove( x => x === t );
		this.goneList.push(t);
		// Whoever was on their way to it goes back to their day (goTo).
		this.communities.flatMap( c => c.personList.list ).concat( this.awayList.list ).filter( p => p.destination === t ).forEach( p => { p.destination = null; } );
		return t;
	}
	// Returns the entity with this id, or undefined when there is none: callers that need one assert it.
	find(id) {
		console.assert( id, 'World.find needs an id' );
		return (
			this.personAnywhere(id,true) ||	// in any Area; the dead are found too: a flag, not gone (World.kill)
			this.siteList.find( site=>site.id==id ) ||
			this.itemList.find( item=>item.id==id ) ||
			this.goneList.find( item=>item.id==id ) ||	// and what is gone for good (World.destroy): Item.gone says so
			this.communities.reduce( (found,c) => found || c.venueList.find( venue=>venue.id==id ) || c.householdList.find( household=>household.id==id ), undefined )
		);
	}
}

World.NEAR = 2;	// hours, to an Area off the same largo
World.FAR = 8;	// to another largo, or to or from one off no largo yet
// The Areas nothing reaches (Staging.md, Decided 4 and 5): Limbo, where the living off stage are when where they are
// matters to no one (a traveller between visits), and Hades, where the dead are. Neither runs, and neither is one the
// traveller may go to, so they are not among the story's (world.areaHash); world.area finds them.
World.beyond = {
	limbo: { id: 'limbo', name: 'Limbo', kind: 'limbo', from: null, shows: null, card: null, settlement: null, light: 'dark' },
	hades: { id: 'hades', name: 'Hades', kind: 'hades', from: null, shows: null, card: null, settlement: null, light: 'dark' }
};

// A spot in a building, or in another spot (a hidden room in a room): an object or a corner one can be beside or in, by
// its words ("Jagna's own room", "Dobromir's stall", "a stone plinth"). in: the building or spot it is in.
// A spot: an object or part of a place that matters (the font, a plinth, Jagna's room), in a building or in another spot;
// or, given an Area's id, a spot out in the open of it (a plaza, the landing, a ledge; Ken, 22 Dec 2026, sp1), in no
// building. by (optional): the id of the building or spot it lies beside, for words and for vox to set it near.
class Site {
	constructor(id,inPlace,words,by = null) {
		console.assert( typeof words === 'string' && words, 'Site '+id+': needs words, what the place is (the context builder says them, never the id)' );
		let open = typeof inPlace === 'string';
		if( !open && !(inPlace && (inPlace.isVenue || inPlace.isHousehold || inPlace.isField || inPlace instanceof Site)) ) throw new Error( 'Site '+id+': is in a building (a workplace, a home, the field), in another site, or in the open of an Area (its id), not '+(inPlace && inPlace.id) );
		this.id = id;
		this.in = open ? null : inPlace;
		this.area = open ? inPlace : null;	// an open spot's Area; null for one in a place (it is where that place is)
		this.words = words;
		this.by = by;
	}
}

// Where someone or something is (Ken, 22 Dec 2026, tw: "a town lives in an area and is an abstraction"; the map is
// gone): an Area, and a place in it (at: a building of its settlement, or a site in one), or none: out in the open of
// that Area. A carried thing is where its holder is. No distances: within one place, all are within reach (tw2).
//   Where.placeOf(e)            the place someone or something is at, or null in the open (a carried thing: its holder's)
//   Where.areaOf(world, e)      the Area they are in (a carried thing: its holder's)
//   Where.building(place)       the building a place is (a site's, a home within a workplace's, a camp's field), or null
//   Where.outer(place)          the place around one, or null
//   Where.within(e, place)      whether e is at place, or at a place inside it
//   Where.target(t)             the place an errand goes to: a place, or where a person or thing is
//   Where.placeIn(world, a, id) the place of that id in Area a (a building of its settlement, or a site in one); loud
//   Where.surfaces              what something may be on there (on: Ken, 22 Dec 2026, sp2)
//   Where.byRefusal(world,a,by) why by can't say what something lies beside in Area a, or null (sp3)
let Where = {};
// What something is on, in the place it is at. In the open the floor is the ground and the ceiling the cavern's roof;
// wallOutdoors is any outward wall, tried in order (Ken, via vox, 22 Dec 2026: "a series of fallbacks and best effort
// placements"): the face of the building its spot is beside or it is by, then the nearest building's outer face, then the
// cavern's nearest wall. Exactly where is vox's, and vox fails loudly when none fits.
Where.surfaces = { floor: 'on the floor', wallIndoors: 'on a wall indoors', wallOutdoors: 'on an outside wall', ceiling: 'on the ceiling', roof: 'on the roof' };
Where.onRefusal = on => Where.surfaces[on] ? null : 'on: one of '+Object.keys(Where.surfaces).join(', ')+', not '+JSON.stringify(on);
// A fixture: a thing of an item kind no one carries (carried false: a warning board, a set slate). It stands where it
// is, never held (Ken, 21 Dec 2026, at3). kindId null: a thing from before item kinds, which may be carried.
Where.fixture = function(world,kindId) {
	if( kindId === null || kindId === undefined ) return false;
	let k = world.itemKinds[kindId];
	if( !k ) throw new Error( 'Where.fixture: no item kind "'+kindId+'" (world.itemKinds; tools/things.js fills it)' );
	return k.carried === false;
};
Where.placeOf = e => e.holder ? e.holder.at : e.at;
Where.areaOf = function(world,e) {
	let x = e.holder || e;
	if( x.isPerson ) return world.areaOf(x);
	if( !x.area ) throw new Error( 'Where.areaOf: '+x.id+' lies in no Area (Item.area)' );
	return x.area;
};
Where.outer = place => place instanceof Site ? place.in : place.venueHome || place.fieldHome || null;
let outermost = place => { while( Where.outer(place) ) place = Where.outer(place); return place; };
// The Area of a spot in the open, or of a site in one (Site.area); loud for a place in a building.
Where.openArea = function(place) {
	let o = outermost(place);
	if( !(o instanceof Site) ) throw new Error( 'Where.openArea: '+place.id+' is in a building, '+o.id+', not in the open' );
	return o.area;
};
Where.building = function(place) {
	let b = place ? outermost(place) : null;
	return b instanceof Site ? null : b;	// a spot in the open (Site.area) is in no building: within reach of all in the open
};
Where.within = function(e,place) {
	for( let p = Where.placeOf(e); p; p = Where.outer(p) ) if( p === place ) return true;
	return false;
};
Where.target = t => t.isPerson || t instanceof Item ? Where.placeOf(t) : t;
// The places of an Area: its settlement's buildings (none where no settlement is built), its spots in the open, and the
// sites in either.
Where.placesOf = function(world,areaId) {
	let c = world.communityHash[areaId];
	let buildings = c ? [ ...c.venueList.list, ...c.householdList.list, ...(c.field ? [c.field] : []) ] : [];
	return buildings.concat( world.siteList.filter( s => { let o = outermost(s); return o instanceof Site ? o.area === areaId : buildings.includes(o); } ) );
};
Where.placeIn = function(world,areaId,id) {
	let all = Where.placesOf(world,areaId);
	if( !all.length ) throw new Error( 'Where.placeIn: '+world.area(areaId).name+' ('+areaId+') has no places, so none "'+id+'": no settlement is built there, and no spot made (the verb makeSpot)' );
	let p = all.find( x => x.id === id );
	if( !p ) throw new Error( 'Where.placeIn: '+world.area(areaId).name+' has no place "'+id+'" (its places: '+all.map( x => x.id ).join(', ')+')' );
	return p;
};
// What something lies beside (by): the id of a spot, or of a thing lying there, real or promised; or words ("beside the
// smelter"). A single word is taken for an id, and must be one there.
Where.byRefusal = function(world,areaId,by) {
	if( typeof by !== 'string' || !by.trim() ) return 'by: the id of a spot or a thing there, or words';
	if( /\s/.test(by.trim()) ) return null;
	let site = world.siteList.find( s => s.id === by );
	if( site ) return Where.placesOf(world,areaId).includes(site) ? null : 'by: the spot '+by+' isn\'t in '+world.area(areaId).name;
	let t = world.itemList.find( x => x.id === by ), r = world.register[by];
	if( t ) return !t.holder && t.area === areaId ? null : 'by: '+by+(t.holder ? ' is carried' : ' lies in '+t.area)+', not in '+world.area(areaId).name;
	if( r && r.type === 'thing' && !r.real ) return r.where.area === areaId ? null : 'by: '+by+' is promised elsewhere, not lying in '+world.area(areaId).name;
	return 'by: no spot or thing "'+by+'" in '+world.area(areaId).name+'; words for what it lies beside need more than one word';
};
// Puts p where e is, in the same place of the same Area: a test's or a tool's setup (the sim moves people by their
// routines and by goTo), as the traveller stepping up to someone to talk.
Where.standBy = function(world,p,e) {
	if( Where.areaOf(world,e) !== Where.areaOf(world,p) ) throw new Error( 'Where.standBy: '+p.id+' is in '+Where.areaOf(world,p)+', and '+e.id+' in '+Where.areaOf(world,e)+': only travel goes between Areas' );
	p.at = Where.placeOf(e);
	p.on = null;
};

class Item {
	constructor(id) {
		this.id = id;
		this.area = null;		// the Area it lies in; null while someone carries it (it is where they are: Where)
		this.at = null;			// the place in that Area it lies at, or null in the open
		this.by = null;			// what it lies by there: the id of a spot or thing there, or words ("the shut room's door frame"); or null
		this.on = null;			// what it is on there (Where.surfaces: roof, wallIndoors...), or null
		this.holder = null;		// the person carrying it (verbs.js: give, take, drop)
		this.isOpen = null;		// a door, chest or the like: true or false; null for things that don't open
		this.name = null;		// what it is called ("Sambor's mare's brass bit"); null for things known by their id
		this.kind = null;		// its item kind's id (world.itemKinds; tools/things.js): null for things from before item kinds
		this.tome = null;		// a tome (tomes.js): { job, level }; null for anything else
		this.gone = null;		// gone for good (World.destroy): { why, day, hour }; null while it is in the world
		this.plinth = null;		// a tome standing on a plinth: the plinth's Site id, and the workplace's id (plinthVenue); null otherwise
		this.plinthVenue = null;
	}
}

// The town's places (canonData.js) on the sim (Ken, 11 Dec 2026: places become pages, tied to the sim): a
// workplace a place is takes its name; a place beside one becomes a spot of its own there, a Site with the
// place's id, so it can be found (verbs.find) and gone to. Homes keep the sim's names.
function placeTown(world) {
	Canon.Data.settlement.places.forEach( p => {
		p.is.map( id => world.venueList.find( v => v.id === id ) ).filter( v => v ).forEach( v => v.text.name = p.name );	// a home in is: a household, named by its family
		if( !p.by.length ) return;
		let near = world.find(p.by[0]);
		if( !near || !(near.isVenue || near.isHousehold) ) throw new Error( 'placeTown: '+p.id+' lies by "'+p.by[0]+'", which is no workplace or home of the town' );
		world.siteList.push( new Site( p.id, world.homeArea, p.name+': '+p.text, near.id ) );	// a spot of its own, in the open beside the building it lies by (sp1)
	});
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

	function makeSite(id,inPlace,words) {
		let site = new Site( id, inPlace, words );
		world.siteList.push( site );
		return site;
	}

	function makeItem(id,place) {
		let item = new Item( id );
		item.area = world.community.areaId;
		item.at = place;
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
	// Jagna got to the lamp first (The Keeper's Secret): it starts in her hands.
	let lamp = makeItem( 'foundersLamp', sambor.venue );
	jagna.inventory.add( lamp );
	lamp.holder = jagna;
	lamp.area = null;
	lamp.at = null;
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
	// playerLegacies (optional): the player's Legacies (Rubric.classes); none until session zero gives them one.
	// story: whether the town's story (canonData.js: its offices, troubles, rumors, opening, which name its
	// residents) is laid over the town. It is written for one town, the canon's seed and size (Sim.ofTown), so
	// any other town must say story: false: a test town of another seed or size, the people the story names
	// not in it. Code first, then the story (Ken, 11 Dec 2026; Generation.md).
	// cards: the town's quest cards (cards.js; Quests.md, "Cards before people"), drawn but not yet cast, or cast
	// already (the story's, canonData.js quests). The town builds the workplaces they need, casts them onto its
	// people if they aren't yet, then rolls minds leaning to the roles they carry. With the story, the story's
	// cards; without, none unless given.
	// aiQuests: false for a game without the AI-written quests (plan-bori.md, m2): the same town and people, built from the
	// cards as ever, and then no cards: none of their Areas, foes, things, topics, or lines on anyone's mind.
	constructor({ population, clockRate, seed, testCast = true, playerLegacies = [], story = true, cards = null, aiQuests = true }) {
		console.assert( Number.isInteger(population) && population > 0 && population <= Canon.maxResidents, 'Sim needs a population from 1 to '+Canon.maxResidents+' (Generation.md, rule 11)' );
		if( testCast && population < Sim.castNeeds ) throw new Error( 'Sim: the quest test cast needs a town of '+Sim.castNeeds+' or more, not '+population+'; pass testCast: false for a smaller one' );
		console.assert( clockRate > 0, 'Sim needs a clockRate' );
		console.assert( Number.isInteger(seed), 'Sim needs a seed: a whole number (Math.freshSeed() for a new town)' );
		this.seed = seed;	// the town's seed, kept for reports; a loaded sim continues from where its save stood
		if( story && (seed !== Canon.Data.town.seed || population !== Sim.populationFor(Canon.Data.settlement.residents)) )
			throw new Error( 'Sim: the town\'s story (canonData.js) is written for seed '+Canon.Data.town.seed+' and population '+Sim.populationFor(Canon.Data.settlement.residents)+', not seed '+seed+' and population '+population+': build the town with Sim.ofTown(), or pass story: false for another town without its story' );
		Math.seedRandom( seed );
		Date.makeUid.reset();

		this.events = new EventSink();
		this.clock = new Time.Clock(clockRate);

		let world = new World();
		this.world = world;
		world.clock = this.clock;	// one clock and one sink for every settlement (makeSettlement), and for the wilds
		world.events = this.events;
		world.sim = this;	// for the verbs that pass time or build (wait, travel)
		world.story = story;	// whether the town's story is laid over it (knowledge.js, happenings.js, context.js read it)

		if( story ) {
			if( cards ) throw new Error( 'Sim: the town\'s story has its own cards (canonData.js quests); pass cards only with story: false' );
			if( !Canon.Data.quests ) throw new Error( 'Sim: the town\'s story (canonData.js) has no quests: it was written before cards; node tools/canon.js writes it anew' );
			cards = Canon.Data.quests.cards;
		}
		// The town is a settlement like any other, of its culture (its kit, canonWorld.js; Ken, 5 Dec 2026).
		// Its newcomers are the canon's, as many as it says (canonData.js town: newcomers, newcomerShare).
		let mix = { share: Canon.Data.town.newcomerShare, from: [ Canon.Data.town.newcomers ] };
		// Its Area, as any settlement's: the story names it and says the largo it is off (addStoryAreas); a town without
		// its story has no name, and is off nothing.
		let name = story ? Canon.Data.settlement.name : 'an unnamed settlement';
		world.homeArea = world.currentArea = Sim.homeAreaId(name);
		world.areaHash[world.homeArea] = { id: world.homeArea, name, kind: 'town', from: null, shows: null, card: null, settlement: null, light: null };
		let community = this.makeSettlement( world.homeArea, { culture: Canon.Data.town.culture, kind: 'town', population, fortune: Canon.fortune(), venues: cards ? Cards.venues(cards) : [], mix } );
		// The builder fills out families, so a few more may live in town than it aimed at (Ken, 5 Dec 2026:
		// that is fine, and must cause no trouble); Sim.populationFor allows for it.

		if( testCast ) placeQuestTestCast(world);

		this.player = this.makePlayer();
		world.player = this.player;

		world.influence = Influence.fresh();	// what the player is after, and what they've been told (influence.js)
		world.cards = cards;	// the town's quest cards, cast, or null for a town without
		if( cards ) {
			if( cards.every( c => !Object.keys(c.roles).length ) ) Cards.cast( Generate.generatorFor(seed+':cards'), world, cards );	// drawn, not cast yet
			Cards.check( world, cards );
		}
		Generate.town(world,community,seed,cards ? Cards.leans(cards) : new Map(),Canon.fortune());
		if( story ) Canon.Data.settlement.offices.forEach( o => { world.officeHash[o.office] = o.holder; } );
		if( cards ) Cards.apply( world, cards );	// everyone's mind, rolled from the tables (generate.js), not from the sim's random numbers
		if( story ) {
			let sims = {
				all: [ ...world.venueList.list, ...world.householdList.list ].map( x => x.id ),
				worked: world.venueList.list.filter( x => x.workerArray.some( w => w.isAlive ) ).map( x => x.id )
			};
			let errors = Canon.checkResidents( Canon.Data, community.personList.list.map( p => p.id ), sims );
			if( errors.length ) throw new Error( 'Sim: the town\'s story names people or places the town as built doesn\'t have (canonData.js; the sim\'s building has changed since it was written? node tools/canon.js writes it anew):\n  '+errors.join('\n  ') );
			placeTown(world);
		}
		// Its share of its own people away, backstage (visitors.js): grown children, made now, of no family of the quest test cast.
		Visitors.backstage( world, community, seed, new Set( community.personList.list.filter( p => p.hardcoded ).map( p => p.id ) ) );
		Hirelings.regulars( world, community, seed );	// its regular hirelings, lodging at its tavern (hirelings.js)
		Knowledge.seed(world,seed);	// who knows what (knowledge.js): the canon, lives, ailments, secrets
		world.happenings = Happen.fresh();	// what befalls the town, its places and people (happenings.js), rolled each day
		world.playerRecord = Rubric.freshRecord(playerLegacies);	// what the player has done and where they've been (rubric.js)
		if( !aiQuests ) world.cards = [];
		if( story ) this.addStoryAreas();

		Quest.setup(world,testCast);	// checks every quest, and readies a run for each (quest.js)
	}

	// A settlement for an Area, built by code from its culture's kit (Ken, 13 Dec 2026: "settlements, of whatever
	// type, drawn by code from" the kit): culture (a culture's id, with a kit), kind (SettlementKindHash), population,
	// fortune (Canon.fortunes), venues (the workplaces quests need, [] if none). Its people have no minds yet: the
	// town rolls them once its quests are cast; another settlement with settle().
	// mix: its newcomers, { share: of every hundred, from: the ids of the cultures or Outlands they are of }.
	makeSettlement(areaId,{ culture, kind, population, fortune, venues, mix }) {
		let k = SettlementKindHash[kind];
		if( !k ) throw new Error( 'Sim.makeSettlement: no kind of settlement "'+kind+'" (SettlementKindHash: '+Object.keys(SettlementKindHash).join(', ')+')' );
		if( !Number.isInteger(population) || population < 1 ) throw new Error( 'Sim.makeSettlement: '+areaId+' needs a population, not '+population );
		if( !fortune || !Canon.fortunes.includes(fortune) ) throw new Error( 'Sim.makeSettlement: '+areaId+' needs a fortune from Canon.fortunes' );
		if( !mix || !Number.isInteger(mix.share) || !Array.isArray(mix.from) ) throw new Error( 'Sim.makeSettlement: '+areaId+' needs a mix, { share, from } (Sim.rollMix)' );
		let community = new Community( Sim.cultureBase(culture), this.events );
		community.clock = this.clock;
		community.world = this.world;
		community.cultureId = culture;
		community.kind = kind;
		community.fortune = fortune;
		community.mix = mix;
		this.world.addSettlement(areaId,community);
		community.communityBuilder.build(population,fortune,venues,k);
		return community;
	}
	// A settlement other than the town, made whole: built (makeSettlement), then its people's minds rolled. Its seed
	// seeds the builder too, so the same kit and seed build the same settlement, whenever the traveller first comes.
	settle(areaId,spec) {
		if( !Number.isInteger(spec.seed) ) throw new Error( 'Sim.settle: '+areaId+' needs a seed, a whole number' );
		Math.seedRandom( spec.seed );
		let community = this.makeSettlement( areaId, Object.assign( { venues: [], mix: Sim.rollMix( spec.culture, spec.seed ) }, spec ) );
		Generate.town( this.world, community, spec.seed, new Map(), spec.fortune );
		Visitors.backstage( this.world, community, spec.seed, new Set() );	// nothing names its people yet
		return community;
	}

	// The Areas of the town's story (world.areaHash): the town, the world's places (each a largo, or an Area off one:
	// Canon.largoOf), and its cards' new Areas (off the card's largo, or off the town for a kind that lies under a
	// settlement: Cards.underSettlement), with who lives in each (the stories' settlements); and whom the cards fight, each
	// promised in its card's Area, whoever else is there (Staging.md, s8; Ken, 20 Dec 2026): one with a mind a person, many
	// or a mindless one a group.
	addStoryAreas() {
		let world = this.world, cards = world.cards, stories = world.stories;
		let homePlace = Canon.World.places.find( p => p.name === Canon.Data.town.place );
		if( !homePlace ) throw new Error( 'Sim: the town\'s place "'+Canon.Data.town.place+'" is no place of the world' );
		// The home settlement opens off its place: the Ebbing Mere's, a giant cave off the Long Salt Road (Ken, 22 Dec
		// 2026, hb2 and mh2), or a largo itself; either way its place lies off a largo.
		if( !Canon.largoOf(homePlace) ) throw new Error( 'Sim: the town\'s place, '+homePlace.name+', is off no largo (its largo, canonWorld.js)' );
		world.area(world.homeArea).from = homePlace.id;
		Canon.World.places.forEach( p => { let r = p.areaKind === 'largo' ? null : Canon.largoOf(p); world.areaHash[p.id] = { id: p.id, name: p.name, kind: p.areaKind, from: r ? r.id : null, shows: null, card: null, settlement: null, light: 'dark' }; } );
		cards.forEach( (c,i) => c.away.forEach( a => {
			if( world.areaHash[a.area] ) return;
			let story = stories[i].areas.find( x => x.area === a.area );
			if( !story ) throw new Error( 'Sim: the story of card '+(i+1)+' ('+c.type+') doesn\'t name its new Area '+a.area );
			let held = stories[i].settlements.find( x => x.area === a.area );
			if( !held ) throw new Error( 'Sim: the story of card '+(i+1)+' ('+c.type+') doesn\'t say who lives in '+a.area+' (settlements: node tools/canon.js --fill)' );
			world.areaHash[a.area] = { id: a.area, name: story.name, kind: story.kind, from: Cards.underSettlement.includes(story.kind) ? world.homeArea : a.largo, shows: story.shows, card: i, settlement: held.kind === 'none' ? null : held, light: held.kind === 'none' ? 'dark' : null };
		}));
		stories.forEach( (st,i) => st.foes.forEach( (f,j) => {
			let at = cards[i].foes.find( x => x.role === f.role ).at || world.homeArea;	// Canon.checkQuestStories: every foe's role is one the card fights; at null: the home settlement
			let mind = f.culture !== 'none', person = mind && f.many === 'one';
			let id = Sim.foeId(i,j,f.role), kind = f.newKind ? f.kind+'@'+id : f.kind;	// a creature new to the world is this foe's own (staging.js, newKind)
			let what = { who: f.who, name: f.name, wants: f.wants, role: f.role, difficulty: f.difficulty, job: mind ? f.job : null, culture: mind ? f.culture : null, newKind: f.newKind || null };
			Object.assign( what, person ? { entity: kind, people: Canon.culture(f.culture).people, secret: null, hold: null } : { kind, many: f.many === 'many' } );
			Staging.stage( world, { id, type: person ? 'person' : 'group', what, where: { area: at }, why: { card: i } } );
		}));
	}
	// The id of a story's foe: its card's, its place among the story's foes, and its role ("f4apower").
	static foeId(card,nth,role) { return 'f'+(card+1)+String.fromCharCode(97+nth)+role; }
	// Time passing, an hour at a time (the verbs wait and travel); a step of 60000 is an hour of game time.
	advance(hours) {
		for( let i = 0; i < hours; i++ ) this.step(60*1000);
	}
	// A settlement's seed: its Area's, from the town's, so it is the same each time it is built.
	seedOf(areaId) {
		return [...areaId].reduce( (h,ch) => (h*31 + ch.codePointAt(0)) | 0, this.seed ) >>> 0;
	}
	// The traveller goes to an Area (the verb travel), and those following them come too (follow): the settlement there
	// is built first if its story has one and it isn't yet (its culture's kit must be written: tools/kit.js needKit),
	// the journey's hours pass, and it becomes the current Area, the one left the last (both tick). walked: the game (vox)
	// walked it, and its clock says the hours, so none pass here (Ken, 26 Dec 2026, jd2: the game's clock is the clock).
	travel(areaId,walked=false) {
		let world = this.world, from = world.currentArea, a = world.area(areaId);
		if( a.settlement && !world.communityHash[areaId] ) {
			let s = a.settlement, fortune = Canon.fortunes.find( f => f.id === s.fortune );
			this.settle( areaId, { culture: s.culture, kind: s.kind, population: s.population, fortune, seed: this.seedOf(areaId) } );
		}
		let going = [ world.player, ...world.communities.flatMap( c => c.personList.list ).filter( p => p.isAlive && p !== world.player && p.following === world.player.id ) ];
		if( !walked ) this.advance( world.journey(from,areaId) );
		world.lastArea = from;
		world.currentArea = areaId;
		going.forEach( p => {
			p.area = p.community.areaId === areaId ? null : areaId;	// p.area: an Area away from their own settlement's
			p.at = null;	// together, in the open where they come in; a routine takes one home from there
			p.on = null;
		});
		world.presence = null;	// with no one, till they talk with someone there (the verb meet)
		Staging.enter( world, areaId );	// what was promised there is made real, now the traveller is there (Staging.md)
	}

	// The home settlement's Area id, from its name (Ken, 22 Dec 2026, tw3): "the Ebbing Mere" is ebbingMereSettlement. Its
	// name may be a world place's too (the largo it lies in, here), so the id says it is the settlement.
	static homeAreaId(name) {
		let words = name.replace(/^(the|an?) /i,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^A-Za-z0-9]+/).filter( w => w );
		if( !words.length ) throw new Error( 'Sim.homeAreaId: no words in the settlement\'s name "'+name+'"' );
		return words.map( (w,i) => i ? w[0].toUpperCase()+w.slice(1) : w[0].toLowerCase()+w.slice(1) ).join('')+'Settlement';
	}

	// The canon's town, with its story: its seed, and the population for its residents.
	static ofTown(opts = {}) {
		return new Sim( Object.assign( { population: Sim.populationFor(Canon.Data.settlement.residents), seed: Canon.Data.town.seed, clockRate: 1.0 }, opts ) );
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
			journal: new Journal(),
			noHabits: true,	// the player stands still, until they goTo somewhere (habit.js)
			dialog: null
		});
		let lodging = new Household();
		lodging.add(player);
		lodging.isLodging = true;
		player.area = null;	// the Area beyond town the traveller is in (tools/play.js); null in town
		player.salt = 40;	// a traveler's purse, until session zero says otherwise (Ken, 12 Dec 2026: "40 salt")
		community.personList.add( player );
		return player;
	}

	step(dt) {
		console.assert( Number.isFinite(dt) && dt >= 0, 'Sim.step needs a time in milliseconds' );
		this.clock.tick(dt);
		this.world.ticking.forEach( c => c.tick(dt) );	// the current Area and the last (World)
		Quest.update(this.world);
		Visitors.update(this.world,this.seed);	// visitors whose stay is over go home, and some come
		Happen.update(this.world,this.seed);	// a new day's happenings, told by those who saw them (a trader may come)
		Knowledge.update(this.world,this.seed);	// and what people know spreads
		Rubric.update(this.world);	// what the player did and where they went
	}
}
// A people as the builder makes them (CultureBase: a person's culture, their names, ages and the rest, which is less
// than a world culture holds): a world culture's from its kit (canonWorld.js), loud when it has no kit yet; an
// Outland's, a far people never visited, from its names.
Sim.cultureBase = function(cultureId) {
	let o = Canon.origin(cultureId).outland;
	if( o ) {
		// An Outland's people (canonWorld.js, outlands): its names for anyone, and known here by where they're from ("Eero of the Kalvasti Pipelands").
		let c = new CultureBase({ male: o.names, female: o.names }, [ 'of '+o.name ]);
		c.id = o.id;
		return c;
	}
	let names = Canon.faction(cultureId) ? Canon.culture(cultureId) : Canon.kit(cultureId);	// a faction's culture, whole, holds its names (no kit: no settlement of theirs is built)
	let c = new CultureBase({ male: names.men, female: names.women }, names.families.map( f => f[0] ), names.families);
	c.id = cultureId;	// which of the world's cultures (Canon.culture): a visitor's own, though they stand in another's town
	return c;
};
// A settlement's newcomers, rolled from its culture's Mix (Canon.mix; Ken, 16 Dec 2026): how many of every hundred, within
// its band, and from where: half the time all from one of its sources, else from all of them. seed: the settlement's.
Sim.rollMix = function(cultureId,seed) {
	let rng = Generate.generatorFor( seed+':mix' );
	let from = Canon.mix(cultureId).from;
	return { share: Canon.rollShare( cultureId, () => rng.next() ), from: from.length > 1 && rng.chance(0.5) ? [ rng.one(from) ] : from.slice() };
};
// The smallest town the quest test cast fits in: below it, some of their jobs may never come up (measured,
// seeds 1, 2, 3 and 42: every town of 20 fits them, and one of 15 lacked one).
Sim.castNeeds = 20;

return {
	EventSink: EventSink,
	World: World,
	Site: Site,
	Item: Item,
	Where: Where,
	Sim: Sim
}

});
