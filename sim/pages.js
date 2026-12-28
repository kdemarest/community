Module.add( 'pages', ()=>{

// Everything a fact can be about, each a page: the entries of the canon (but the Legacies and professions, which are kinds, not
// things), the people, the town's homes, and what talk has made (world.knowledge.pages). A page: { id, name, kind, text }.
//
//   Pages.all(world)         every page there is now
//   Pages.of(world, id)      one, by its id; undefined for none
//   Pages.name(world, id)    its name; loud for none
//   Pages.make(world, { name, kind, text, area, by, ... })   one that talk makes, with an id from its name; returns it

let Pages = {};

let canonPages = null;	// the canon's, worked out once: { canon, list }
function ofCanon() {
	if( !canonPages || canonPages.canon !== Canon.Data ) canonPages = { canon: Canon.Data, list: Object.values( Canon.refIndex(Canon.World,Canon.Data) ).filter( x => !['legacies','professions'].includes(x.list) )
		.map( x => ({ id: x.entry.id, name: x.entry.name, kind: x.list, text: x.entry.text || x.entry.seed || x.entry.summary || x.entry.what || '' }) ) };	// a few have no words of their own
	return canonPages.list;
}
// The people anyone could speak of: every settlement's, those set down beyond them, and those who died in play.
function people(world) {
	let living = world.settlements.flatMap( c => c.personList.list ).concat( world.awayList.list.filter( p => Visitors.isPlaced(p) ) );
	let dead = world.settlements.flatMap( c => c.ancestorList.list.filter( p => p.diedAt ) );
	return [ ...living.filter( p => p.isAlive && p !== world.player && p.age >= 4 ), ...dead ].filter( p => p.mind )
		.map( p => ({ id: p.id, name: p.text.called, kind: 'person', text: p.text.called+', '+p.age+', '+p.text.job }) );
}
// The town's homes, as it says them (Ken, 11 Dec 2026: "everyone will call the Jones house the Jones house"): the family's house;
// where two homes share a family, the eldest's. A home that is one of the town's own places already is that place.
function homes(world) {
	let placed = new Set( world.story ? Canon.Data.settlement.places.flatMap( p => p.is ) : [] );
	let living = h => h.memberList.filter( p => p.isAlive );
	let lived = world.home.householdList.list.filter( h => !placed.has(h.id) && living(h).length );
	let family = h => living(h)[0].text.nameLast;
	return lived.map( h => {
		let eldest = living(h).sort( (a,b) => b.age - a.age )[0], shared = lived.filter( x => family(x) === family(h) ).length > 1;
		return { id: h.id, name: shared ? eldest.text.called+'\'s house' : 'the '+family(h)+' house', kind: 'home', text: 'home of '+living(h).map( p => p.text.called ).join(', ') };
	});
}
Pages.all = world => [ ...ofCanon(), ...people(world), ...homes(world), ...Object.values(world.knowledge.pages) ];
Pages.of = (world,id) => world.knowledge.pages[id] || Pages.all(world).find( p => p.id === id );
Pages.name = function(world,id) {
	let p = Pages.of(world,id), gone = !p && world.find(id);	// someone no longer to be spoken with (gone home) keeps their name
	if( !p && !gone ) throw new Error( 'Pages: no page "'+id+'"' );
	return p ? p.name : gone.isPerson ? gone.text.called : gone.text.title;
};
Pages.make = function(world,page) {
	let base = page.id || page.name.replace(/^(the|a|an) /i,'').normalize('NFD').replace(/[^\p{L}\p{N} ]/gu,'').replace(/\p{M}/gu,'')
		.split(/ +/).filter( w => w ).map( (w,i) => i ? w[0].toUpperCase()+w.slice(1).toLowerCase() : w.toLowerCase() ).join('');
	if( !/^[a-z][a-zA-Z0-9]*$/.test(base) ) throw new Error( 'Pages.make: no id can be made from the name "'+page.name+'"' );
	let id = base, n = 2;
	while( Pages.of(world,id) ) id = base+n++;
	return world.knowledge.pages[id] = Object.assign( { text: '' }, page, { id } );
};

return { Pages };

});
