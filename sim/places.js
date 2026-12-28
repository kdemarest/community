Module.add( 'places', ()=>{

// Places and holdings: where anyone or anything is, and who holds what. The one home of both.
//   Site    a spot that matters, in a building, in another spot, or out in the open of an Area
//   Item    a thing
//   Where   asks: where someone or something is, what is within what
//   Move    changes it: the only code that moves a thing, a person or salt. A person's inventory and a thing's holder say
//           the same from two sides, and a thing is with someone, or in an Area, or gone; Move alone writes them.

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
//   Where.inReach(world, a, b)  whether two are close enough to hand something over, open it, or talk
//   Where.areaOfAny(world, x)   the Area of a place, a person or a thing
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
// Within reach: close enough to hand something over, open it, or talk: in the same Area and the same building, or both
// out in the open of it. Within one place, all are in reach (tw2): no distances.
Where.inReach = (world,a,b) => Where.areaOf(world,a) === Where.areaOf(world,b) && Where.building(Where.placeOf(a)) === Where.building(Where.placeOf(b));
// The Area a place, a person or a thing is in: a place's is its settlement's.
Where.areaOfAny = function(world,x) {
	if( x.isPerson || x instanceof Item ) return Where.areaOf(world,x);
	let b = Where.building(x);
	if( !b ) return Where.openArea(x);	// a spot in the open of an Area
	let c = world.settlements.find( c => c.venueList.list.includes(b) || c.householdList.list.includes(b) || c.field === b );
	if( !c ) throw new Error( 'Where.areaOfAny: the place '+x.id+' is in no settlement\'s buildings' );
	return c.areaId;
};
Where.target = t => t.isPerson || t instanceof Item ? Where.placeOf(t) : t;
// The places of an Area: its settlement's buildings (none where no settlement is built), its spots in the open, and the
// sites in either.
Where.placesOf = function(world,areaId) {
	let c = world.settlementHash[areaId];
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
// routines and by goTo), as the player stepping up to someone to talk.
Where.standBy = function(world,p,e) {
	if( Where.areaOf(world,e) !== Where.areaOf(world,p) ) throw new Error( 'Where.standBy: '+p.id+' is in '+Where.areaOf(world,p)+', and '+e.id+' in '+Where.areaOf(world,e)+': only travel goes between Areas' );
	p.at = Where.placeOf(e);
	p.on = null;
};

// A thing gone for good, said to whoever asks after it.
Where.goneWords = t => (t.name ? t.name+' ('+t.id+')' : t.id)+' is gone for good: '+t.gone.why+', day '+t.gone.day;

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

// ---- Moving ------------------------------------------------------------------------------------------
//   Move.toHands(thing, person)            they hold it now, whoever or wherever it was with
//   Move.toGround(thing, { area, at, by, on })   it lies there: the Area's id; at a place of it, beside something, on something (each optional)
//   Move.toNowhere(thing)                  out of everyone's hands and every Area: gone (World.destroy)
//   Move.person(person, { area, at, on })  they are there: the Area's id; at a place of it, or none: out in the open
//   Move.salt(from, to, amount)            salt changes hands
let Move = {};
// Out of wherever it is. A tome no longer stands on its plinth, however it went (tomes.js).
function lift(t) {
	if( t.holder ) t.holder.inventory.remove( x => x === t );
	Object.assign( t, { holder: null, area: null, at: null, by: null, on: null, plinth: null, plinthVenue: null } );
}
Move.toHands = function(t,person) {
	if( !(t instanceof Item) || !person || !person.isPerson ) throw new Error( 'Move.toHands: a thing, and the person who has it now' );
	lift(t);
	person.inventory.add(t);
	t.holder = person;
};
Move.toGround = function(t,{ area, at = null, by = null, on = null }) {
	if( !(t instanceof Item) || typeof area !== 'string' || !area ) throw new Error( 'Move.toGround: a thing, and the Area it lies in (its id)' );
	lift(t);
	Object.assign( t, { area, at, by, on } );
};
Move.toNowhere = lift;
Move.person = function(p,{ area, at = null, on = null }) {
	if( !p || !p.isPerson || typeof area !== 'string' || !area ) throw new Error( 'Move.person: a person, and the Area they are in now (its id)' );
	p.area = p.settlement.areaId === area ? null : area;	// null: in their own settlement's (World.areaOf)
	p.at = at;
	p.on = on;
};
Move.salt = function(from,to,amount) {
	if( !Number.isInteger(amount) || amount < 0 || from.salt < amount ) throw new Error( 'Move.salt: '+from.id+' carries '+from.salt+', and can\'t part with '+amount );
	from.salt -= amount;
	to.salt += amount;
};

return { Site, Where, Item, Move };

});
