Module.add( 'hirelings', ()=>{

// Hirelings (Ken, 16 Dec 2026; Plan.md 9e, step 7): adventurers for hire, each with one Legacy (person.hireling
// { legacy, hired }). The town's regulars live in it, lodging at its tavern, one for every 10 of its people (at least
// one). One rare comes at a time, an outlander, for three days, and when they go the next comes: a visitor of the kind
// hireling (visitors.js), never drawn again once gone, so they pile up nowhere a story could need them ("no
// persistence"). One the traveller hires becomes one of the town's regulars. Its price hires one until dismissed (the
// verbs hire and dismiss).
//
//   Hirelings.regulars(world, community, seed)   a town just made gets its regulars (Sim)
//   Hirelings.hired(world, person)                the traveller hires one (verb hire): a visiting one stays, a regular
//   Hirelings.words(person)                       a hireling as their talk tells it (context.js)

let Hirelings = {};

Hirelings.price = 1;	// salt, for as long as they're wanted (Ken, 16 Dec 2026: "1 salt for an infinite number of days until killed or dismissed")
Hirelings.legacy = rng => rng.one( Object.keys(Canon.legacies) );
// A Legacy as talk says it, with its article: "an earth mage" (its id is "earthMage").
Hirelings.legacyWords = id => { let w = id.replace(/([A-Z])/g,' $1').toLowerCase(); return (/^[aeiou]/.test(w) ? 'an ' : 'a ')+w; };
Hirelings.words = p => 'an adventurer for hire, '+Hirelings.legacyWords(p.hireling.legacy)+' ('+Canon.legacies[p.hireling.legacy]+'): '+(p.hireling.hired ? 'hired by the traveller, going where they go until they dismiss you' : 'anyone may hire you for '+Canon.salt(Hirelings.price)+', and you go with them until they dismiss you');

// A town just made gets its regulars: one for every 10 of its people, at least one, each of the town's culture or, as
// its Mix has it, of its newcomers'; alone, lodging at its tavern (or its field, without one), with a Legacy and a mind
// rolled as anyone's. Made, not taken from its people, as the backstage are: its story names everyone. Returns them.
Hirelings.regulars = function(world,community,seed) {
	let rng = Generate.generatorFor( seed+':hirelings:'+community.areaId );
	let count = Math.max( 1, Math.floor( Visitors.residents(community).length / 10 ) );
	let lodging = Folk.lodging( community, ['tavern','field'] );
	let made = Folk.seeded( rng, () => {
		let out = [];
		for( let i = 0 ; i < count ; i++ ) {
			let p = Folk.alone( community.communityBuilder.cultureFor(JobTypeHash.adventurer), community, JobTypeHash.adventurer );
			p.hireling = { legacy: Hirelings.legacy(rng), hired: false };
			Folk.lodge( community, p, lodging );
			community.personList.add(p);
			out.push(p);
		}
		return out;
	});
	Generate.people( world, community, made, made, seed+':hirelings:'+community.areaId, new Map(), community.fortune );
	return made;
};

// The traveller hires a hireling (the verb hire): hired, until dismissed. A visiting one becomes one of the town's
// regulars (Ken, 16 Dec 2026: "if the player found them worthwhile enough to hire, then they return to the town as a
// regular instead of a rare"): no longer visiting, of the town, lodging where they lodge.
Hirelings.hired = function(world,p) {
	if( !p.hireling ) throw new Error( 'Hirelings.hired: '+p.id+' is no hireling' );
	p.hireling.hired = true;
	if( !p.visit ) return;
	if( p.community !== world.home ) throw new Error( 'Hirelings.hired: '+p.id+' visits '+p.community.areaId+', and only the home settlement keeps hirelings' );
	p.visit = null;
};

return { Hirelings };

});
