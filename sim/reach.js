Module.add( 'reach', ()=>{

// What the people of a settlement are taken to know of the world: the pages within their reach. A page is an entry of the canon (a
// place, a god, a Way...), a person, a home, or one talk has made (Knowledge.pages). A fact said of a page within reach is known to
// all of them; of any other, to whoever said it (knowledge.js, the scope 'page').
//
//   Reach.homeOf(world, person)         their settlement beyond the home settlement: { settlement, area, hub, culture, held }, or null
//   Reach.touching(home)                the world's place they live at, and the entries of the canon that touch it
//   Reach.has(world, person, pageId)    whether that page is within their people's reach

let Reach = {};

// Someone of a settlement beyond the home settlement: { settlement, area, hub (its place of the world), culture (Canon.culture),
// held (its story's: kind, population, fortune) }; null for the home settlement's own (and those of it following the player).
Reach.homeOf = function(world,person) {
	let c = person.settlement;
	if( !c ) throw new Error( 'Reach.homeOf: '+person.id+' belongs to no settlement' );
	if( c === world.home ) return null;
	let area = world.area(c.areaId);
	if( !area.settlement ) throw new Error( 'Reach.homeOf: '+person.id+' lives in '+area.name+', which no story says anyone holds' );
	return { settlement: c, area, hub: world.hubOf(area.id), culture: Canon.culture(c.cultureId), held: area.settlement };
};
// The entries that touch where they live: what its place and cultures name, and what names them. home: a settlement beyond the home
// settlement (homeOf), its hub's place and its culture; null for the town. A faction and its traces are among them, as the free
// know them (Canon.face; Generation.md, rule 24), unless no one knows it exists. Returns { place, near: [ids], touch: [{ list, entry }] }.
Reach.touching = function(home) {
	let W = Canon.World, town = Canon.Data.town;
	let index = Canon.refIndex(W);
	let place = home ? W.places.find( p => p.id === home.hub ) : W.places.find( p => p.name === town.place );
	if( !place ) throw new Error( 'Reach: no place of the world for '+(home ? home.area.name+'\'s hub "'+home.hub+'"' : 'the town ("'+town.place+'")') );
	let near = home ? [ place.id, ...(home.culture ? [home.culture.id] : []) ] : [ place.id, town.culture, town.newcomers ];	// an outlander's people are of no place here
	let lists = ['places','civilizations','conflicts','powers','arcs','guilds','factions','traces'];
	return { place, near, touch: Object.values(index).filter( x => lists.includes(x.list) && x.entry.id !== place.id && !(x.list === 'factions' && Canon.unknown(x.entry)) &&
		(near.some( id => index[id].entry.refs.includes(x.entry.id) ) || x.entry.refs.some( r => near.includes(r) )) ) };
};
// The canon's part of the town's reach, worked out once: its place, its cultures, what touches them and what those name (the
// culture's gods, the Ways of a camp up the road), its people's Ways, and its story's places. canon: the town it was worked out for.
let townReach = null;
function townCanon(story) {
	if( townReach && townReach.canon === Canon.Data && townReach.story === story ) return townReach.ids;
	let { near, touch } = Reach.touching(null);
	let s = Canon.Data.settlement, index = Canon.refIndex(Canon.World);
	let named = [ ...near.map( id => index[id].entry ), ...touch.map( x => x.entry ) ].flatMap( e => e.refs );
	townReach = { canon: Canon.Data, story, ids: new Set([ ...near, ...touch.map( x => x.entry.id ), ...named, ...Canon.townCulture().ways.map( w => w.id ), ...(story ? s.places.map( p => p.id ) : []), ...s.ways.map( w => w.id ) ]) };
	return townReach.ids;
}
Reach.has = function(world,person,pageId) {
	let page = world.knowledge.pages[pageId];
	if( page ) return page.area === person.settlement.areaId;	// what talk made there is theirs
	let home = Reach.homeOf(world,person), c = person.settlement;
	if( home ? pageId === home.culture.id || pageId === home.hub : townCanon(!!world.story).has(pageId) ) return true;
	let who = world.personAnywhere(pageId,true);
	if( who ) return who.settlement === c && (who.isAlive || !!who.diedAt);	// their own people, and those of them who died in play
	return c.householdList.list.some( h => h.id === pageId );
};

return { Reach };

});
