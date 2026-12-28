Module.add( 'perception', ()=>{

// What anyone can see of a moment: how light it is where someone is, what someone looks to be doing, and a place in words.

let Perception = {};

// The light where someone is: in a home, lamplight, dim at any hour (a home is dim because it is a home); else the
// Area's own (world.areaHash, light). An Area whose light is null and has no settlement of its story is lit by the hour:
// the home settlement's sun is hoisted at the dawn wind, about 6, and lowered at dusk, about 20.
Perception.lightAt = function(world,personId) {
	let me = world.find(personId);
	let a = world.area(world.areaOf(me));
	let building = Where.building(Where.placeOf(me));
	if( building && building.isHousehold && !building.isParasite ) return 'dim';
	if( a.light ) return a.light;
	if( a.settlement ) throw new Error( 'Perception.lightAt: '+a.name+'\'s light isn\'t known yet: its settlement\'s background gives it (talk/kept.js, background)' );
	let hour = world.clock.hour;
	return hour >= 7 && hour < 19 ? 'bright' : hour >= 6 && hour < 21 ? 'dim' : 'dark';
};

// What someone doing each activity (the verb doing's) looks like. Every activity must be here.
Perception.looksLike = { sleep: 'asleep', rise: 'getting up', eat: 'eating', work: 'at work', shop: 'shopping', visit: 'visiting', drink: 'drinking', rest: 'resting', play: 'playing', school: 'at lessons', pray: 'praying', beg: 'begging', perform: 'performing', errand: 'on an errand', idle: null };
// A place in words: a venue by its name and what it is in its settlement (canonData.js), a home by its household's
// title, the field by its name, a spot (a site) by its words, an Area (one in the open of it) as its open ground.
Perception.placeWords = function(world,id) {
	for( let settlement of world.settlements ) {
		let venue = settlement.venueList.find( x => x.id === id );
		if( venue ) return venue.text.name+', '+Canon.place(venue.type.id,settlement.cultureId);
		let home = settlement.householdList.find( x => x.id === id );
		if( home ) return home.text.title+' home'+(home.structure.state === 'kept' ? '' : ', '+Household.buildingStates[home.structure.state].words);
		if( settlement.field && settlement.field.id === id ) return settlement.field.text.name;
	}
	let site = world.siteList.find( x => x.id === id );
	if( site ) return site.words;
	if( world.areaHash[id] ) return 'out in the open of '+world.area(id).name;
	throw new Error( 'Perception.placeWords: no venue, home, field, site or Area "'+id+'"' );
};

return { Perception };

});
