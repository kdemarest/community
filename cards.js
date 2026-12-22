Module.add( 'cards', ()=>{

// A town's quest cards, drawn before its story is written, and cast onto its people (Ken, 12 Dec 2026: "create
// or draw quests in the town BEFORE the town fiction is made ... then people can be designed for the quests,
// instead of the other way around"; Quests.md, "Cards before people"). All code: no model.
//
// The draw: one Town Concern (a town-scale type whose subject is the town itself), one world arc (axis 1), and
// six others, each from an axis none of the others used ("you can't roll Gods twice"), and no type twice.
// A card: { slot ('concern' | 'arc' | 'other'), type (QuestTypes id), subject { axis, id, name }, twist,
// complication (a QuestTypes.complications id, or null), hooks [QuestTypes.hooks ids, the first the usual one,
// at least one not by talk: Ken, d2], roles { roleId: { person } | { outside: true } }, pointers [person ids] }.
//
// The cast: each role onto a resident whom the role's needs fit (age, kin, household), one quest per giver,
// spread across people and households; a role that may be outside town is played by someone not in it, whom
// the story will make (Backstage). Then everyone left over, but the very young, points to one card: someone
// who knows of it and sends the player on (Whiterun: "most talk advertises other people"). The town as built
// by code (Sim.ofTown) is the skeleton cast onto; a mind's traits are rolled after, leaning to its roles.

let Cards = {};

// The kinds of a card's new Area (Canon.Core.dungeons) that lie under a settlement, and so open off the town, not off a
// largo (Ken, 18 Dec 2026: "a quest in a Town's sewer clearly originates in the town, well a quest in a nearby mine
// probably goes off of the region": its largo; Staging.md, "Where: one tree"; Sim.addStoryAreas).
Cards.underSettlement = ['sewer','cistern'];
Cards.others = 6;	// Ken's number, for now
Cards.pointerAge = 8;	// younger children point no one anywhere
Cards.roleAge = [10, 999];	// a role that names no ages: no one younger plays it (a baby knows no rites)
Cards.optionalChance = 0.6;	// how often an optional role is cast, when someone fits; a refuser always is, if anyone fits
const family = ['sibling', 'child', 'twin', 'spouse', 'mother', 'father'];

// Where a card goes away from town: a place the world has, where the card's subject names one (Ken, 12 Dec
// 2026: once a goblin city exists, a quest that needs one "the vast majority of the time should reuse that
// existing city"), else a new Area of any kind, which the story names and vox builds ("make new and
// interesting area types"). Cards.reuse: how often a place the subject names is used, when there is one.
Cards.reuse = 0.85;

// The canon's professions as the sim's jobs (Ken, 12 Dec 2026: "Kamilla's job is simply changed by the quest").
// A job the sim lacks (alchemist, enchanter) the rebuild adds (Quests.md, "Cards before people").
Cards.professionJobs = { smithing: 'blacksmith', armoring: 'armorer', bowmaking: 'bowyer', brewing: 'brewer', jewelcraft: 'jeweler',
	glassblowing: 'glassBlower', mining: 'miner', hunting: 'hunter', fishing: 'fisher', farming: 'farmer', masonry: 'mason',
	carpentry: 'carpenter', tailoring: 'tailor', scribing: 'scribe', healing: 'doctor', trading: 'trader', alchemy: 'alchemist',
	enchanting: 'enchanter', music: 'bard', theater: 'actor' };

// The axes the six others draw from: not the arc's (its own slot), not the theme's (the story, written after).
Cards.axes = () => Axes.list.filter( a => a.id !== 'arc' && a.id !== 'theme' );

function hooksFor(rng,type) {
	let n = rng.int(2, 3);
	let list = type.hooks.slice(0, n);
	if( list.every( h => QuestTypes.hooks[h].talk ) ) {
		let not = type.hooks.find( h => !QuestTypes.hooks[h].talk ) || rng.one(['note', 'place']);
		list = list.length < 3 ? list.concat([not]) : list.slice(0, 2).concat([not]);
	}
	return list;
}

function card(rng,slot,type,subject) {
	return { slot, type: type.id, subject, twist: rng.one(type.twists),
		complication: rng.chance(0.25) ? rng.one(QuestTypes.complications).id : null,
		hooks: hooksFor(rng, type), roles: {}, pointers: [], away: [], things: [], foes: [] };
}

// A type for an axis: not used yet, allowed by its only, of a scale the slot takes; its fits weighted up.
function typeFor(rng,used,axisId,scales) {
	let ok = QuestTypes.list.filter( t => !used.has(t.id) && scales.includes(t.scale) && (!t.only || t.only.includes(axisId)) );
	if( !ok.length ) throw new Error( 'Cards: no type left for the axis "'+axisId+'" at scale '+scales.join('/') );
	let weights = ok.map( t => (t.fits || []).includes(axisId) ? 4 : 1 );
	let r = rng.next() * weights.reduce( (a,b) => a+b, 0 );
	for( let i = 0 ; i < ok.length ; i++ ) { r -= weights[i]; if( r < 0 ) return ok[i]; }
	return ok[ok.length-1];
}

// The eight cards. rng: Generate.generatorFor(...).
Cards.draw = function(rng,world,town) {
	let used = new Set();
	let take = t => { used.add(t.id); return t; };
	let s = town.settlement;
	let cards = [];
	let concern = take( typeFor(rng, used, 'town', ['town']) );
	cards.push( card(rng, 'concern', concern, { axis: 'town', id: 'town', name: s.name }) );
	let arc = Axes.pick(rng, world, town, 'arc');
	let arcType = take( typeFor(rng, used, 'arc', ['world', 'any']) );
	cards.push( card(rng, 'arc', arcType, { axis: 'arc', id: arc.entry.id, name: arc.entry.name }) );
	let axes = Cards.axes().slice();
	if( axes.length < Cards.others ) throw new Error( 'Cards: '+Cards.others+' others need as many axes; there are '+axes.length );
	for( let i = 0 ; i < Cards.others ; i++ ) {
		let a = axes.splice( Math.floor(rng.next()*axes.length), 1 )[0];
		let { entry } = Axes.pick(rng, world, town, a.id);
		let t = take( typeFor(rng, used, a.id, ['town', 'world', 'any']) );
		cards.push( card(rng, 'other', t, { axis: a.id, id: entry.id, name: entry.name }) );
	}
	cards.forEach( (c,i) => place(rng, world, town, c, i) );
	return cards;
};

// A card's places away from town, and what it puts in the world. In vox's words (vox design.md, "Words" and
// "Areas"): each is an Area, a whole place with its kind (areaKind: crypt, mines, town...), style and condition.
// A largo is an Area of kind 'largo', one with many attachment points, many Areas opening off it, letting
// onto the kinds of Area that suit it (Ken, 22 Dec 2026: "largo means an area with many attachment points"; a valley, a broad plain,
// a road of many branches; Canon.largoKinds). Each place of the world says which
// it is (areaKind) and, if not a largo, the largo it opens off. An away place: { hint, area (its id), kind (the
// place's areaKind, or null: a new Area, its kind and name written by the story, one its largo lets onto),
// largo (the largo's id, or null: a place of the world off no largo yet), name }.
function place(rng,world,town,c,i) {
	let type = QuestTypes.find(c.type);
	let index = Canon.refIndex(world);
	let home = world.places.find( p => p.name === town.town.place );
	if( !home ) throw new Error( 'Cards: the town\'s place "'+town.town.place+'" (canonData.js, town.place) is no place of the world' );
	let homeLargo = Canon.largoOf(home);
	if( !homeLargo ) throw new Error( 'Cards: the town\'s place, '+home.name+', is off no largo (its largo, canonWorld.js): a town opens off one' );
	let entry = index[c.subject.id] ? index[c.subject.id].entry : null;	// the town, as a subject, names no place
	let named = entry ? (entry.refs || []).filter( r => index[r] && index[r].list === 'places' && r !== home.id ) : [];
	let used = new Set();
	c.away = type.away.map( (hint,n) => {
		let free = named.filter( r => !used.has(r) );
		if( free.length && rng.chance(Cards.reuse) ) {
			let id = rng.one(free);
			used.add(id);
			let p = index[id].entry, r = Canon.largoOf(p);
			return { hint, area: id, kind: p.areaKind, largo: r ? r.id : null, name: p.name };
		}
		// A new Area opens off a largo: the first the subject names, or that a place it names opens off, else the
		// town's own.
		let largos = named.map( r => Canon.largoOf(index[r].entry) ).filter( r => r );
		return { hint, area: 'area'+(i+1)+String.fromCharCode(97+n), kind: null, largo: (largos[0] || homeLargo).id, name: null };
	});
	c.things = (type.things || []).map( x => ({ is: x.is, at: Number.isInteger(x.at) ? n2(c, x.at) : null, with: x.with || null, town: !!x.town }) );
	// A hook by note: the note lies where the trouble shows; in town when the card goes nowhere.
	if( c.hooks.includes('note') ) c.things.push({ is: 'a note that leads to it', at: c.away.length ? n2(c, 0) : null, with: null, town: !c.away.length });
	c.foes = Object.entries(type.roles).filter( ([,r]) => r.foe ).map( ([role]) => ({ role, at: c.away.length ? n2(c, 0) : null }) );	// at null: in the home settlement
}
const n2 = (c,n) => c.away[n].area;	// an away place's id

// Roles in an order where each comes after the role its needs name.
function ordered(type) {
	let ids = Object.keys(type.roles), out = [];
	let visit = (id, path) => {
		if( out.includes(id) ) return;
		if( path.includes(id) ) throw new Error( 'Cards: '+type.id+'\'s roles name each other in a ring: '+path.concat(id).join(' > ') );
		let r = type.roles[id];
		['kinOf','notKinOf','householdOf'].forEach( k => { if( r[k] ) visit( r[k], path.concat(id) ); } );
		out.push(id);
	};
	ids.forEach( id => visit(id, []) );
	return out;
}

// Casts every card onto the town's residents; the cards are changed in place and returned. Loud when a card
// can't be cast, with why.
Cards.cast = function(rng,world,cards) {
	let v = world.verbs;
	let people = world.community.personList.list.filter( p => p.isAlive && p.mind && p !== world.player );
	let load = new Map( people.map( p => [p.id, 0] ) );	// roles each person carries
	let houseLoad = new Map();
	let givers = new Set();
	let kin = (a,b) => family.includes( v.relation(a,b) );
	let house = p => p._household ? p._household.id : p.id;
	cards.forEach( c => {
		let type = QuestTypes.find(c.type);
		let order = ordered(type);
		// A card about a profession: its giver practises it, by the job they have or one the quest gives them.
		let job = c.subject.axis === 'profession' ? Cards.professionJobs[c.subject.id] : undefined;
		if( job === undefined && c.subject.axis === 'profession' ) throw new Error( 'Cards: the profession "'+c.subject.id+'" is not in Cards.professionJobs' );
		let why = null;
		for( let attempt = 0 ; attempt < 60 ; attempt++ ) {
			let roles = {}, inCard = new Set(), failed = null;
			for( let id of order ) {
				let r = type.roles[id];
				let ref = k => r[k] && roles[r[k]] && roles[r[k]].person;
				if( r.outside && !r.giver ) { roles[id] = { outside: true }; continue; }
				let fits = people.filter( p => !inCard.has(p.id) && p.age >= (r.age || Cards.roleAge)[0] && p.age <= (r.age || Cards.roleAge)[1]
					&& !(r.giver && (givers.has(p.id) || p.age < QuestSeed.giverAge))
					&& (!ref('kinOf') || kin(p.id, ref('kinOf'))) && (!ref('notKinOf') || !kin(p.id, ref('notKinOf')))
					&& (!ref('householdOf') || house(p) === house(world.find(ref('householdOf')))) );
				if( r.optional && (!fits.length || (!r.refuses && !rng.chance(Cards.optionalChance))) ) continue;
				if( !fits.length ) { failed = id+' ('+r.is+'): no one fits'+(ref('kinOf') ? ', kin of '+v.name(ref('kinOf')) : ''); break; }
				// The least burdened, by roles carried and then by their household's; a random one among the least.
				let score = p => load.get(p.id) * 10 + (houseLoad.get(house(p)) || 0) - (r.giver && job && p.jobType.id === job ? 100 : 0);
				let best = Math.min( ...fits.map(score) );
				let p = rng.one( fits.filter( q => score(q) <= best + 1 ) );
				roles[id] = { person: p.id };
				if( r.giver && job && p.jobType.id !== job ) roles[id].becomes = job;	// the job the quest gives them; JobTypeHash may lack it yet
				inCard.add(p.id);
			}
			if( failed ) { why = failed; continue; }
			c.roles = roles;
			Object.entries(roles).forEach( ([id,x]) => {
				if( !x.person ) return;
				load.set( x.person, load.get(x.person) + 1 );
				let h = house(world.find(x.person));
				houseLoad.set( h, (houseLoad.get(h) || 0) + 1 );
				if( type.roles[id].giver ) givers.add(x.person);
			});
			why = null;
			break;
		}
		if( why ) throw new Error( 'Cards.cast: the card '+c.type+' ('+c.subject.name+') could not be cast in 60 tries; the last: '+why );
	});
	// Everyone left, old enough, points to a card: one where someone of their family, household or work is cast,
	// if any; else the card with fewest pointers.
	people.filter( p => load.get(p.id) === 0 && p.age >= Cards.pointerAge ).forEach( p => {
		let cast = c => Object.values(c.roles).filter( x => x.person ).map( x => x.person );
		let near = cards.filter( c => cast(c).some( q => v.relation(p.id, q) ) );
		let pool = near.length ? near : cards;
		let least = Math.min( ...pool.map( c => c.pointers.length ) );
		rng.one( pool.filter( c => c.pointers.length === least ) ).pointers.push(p.id);
		load.set( p.id, 1 );
	});
	return cards;
};

// The kinds of workplace the cards need: a card about a profession has its giver practise it, so the town
// builds a workplace of that job if it has none (CommunityBuilder.build).
Cards.venues = function(cards) {
	return [...new Set( cards.filter( c => c.subject.axis === 'profession' ).map( c => {
		let job = JobTypeHash[Cards.professionJobs[c.subject.id]];
		if( !job ) throw new Error( 'Cards.venues: the profession "'+c.subject.id+'" is the job "'+Cards.professionJobs[c.subject.id]+'", which the sim lacks (dataAspect.js)' );
		return job.venueType.id;
	}) )];
};

// person id -> the traits the roles they carry lean to (Generate.town draws their first trait from them).
Cards.leans = function(cards) {
	let out = new Map();
	cards.forEach( c => {
		let type = QuestTypes.find(c.type);
		Object.entries(c.roles).forEach( ([id,x]) => {
			if( !x.person || !type.roles[id].leans ) return;
			out.set( x.person, [ ...new Set( (out.get(x.person) || []).concat(type.roles[id].leans) ) ] );
		});
	});
	return out;
};

// What the cards change in the town as built: a giver who doesn't practise their card's profession takes it up
// (Ken, 12 Dec 2026: "Kamilla's job is simply changed by the quest"), at the workplace the town built for it.
Cards.apply = function(world,cards) {
	cards.forEach( c => Object.values(c.roles).forEach( x => {
		if( !x.becomes ) return;
		let p = world.personList.find( q => q.id === x.person );
		let job = JobTypeHash[x.becomes];
		if( !job ) throw new Error( 'Cards.apply: '+x.person+' becomes a '+x.becomes+', a job the sim lacks (dataAspect.js)' );
		if( !world.venueList.find( v => v.type === job.venueType ) ) throw new Error( 'Cards.apply: '+x.person+' becomes a '+x.becomes+', and the town has no '+job.venueType.id+' (Cards.venues should have built one)' );
		world.changeJob(p,job);
	}) );
};

// What must hold of a town's cards; loud. Returns the figures the tools print.
Cards.check = function(world,cards) {
	let problems = [];
	let people = world.community.personList.list.filter( p => p.isAlive && p.mind && p !== world.player );
	let types = cards.map( c => c.type ), axes = cards.filter( c => c.slot === 'other' ).map( c => c.subject.axis );
	let ids = new Set( people.map( p => p.id ) );
	cards.forEach( c => Object.values(c.roles).concat( c.pointers.map( id => ({ person: id }) ) ).forEach( x => { if( x.person && !ids.has(x.person) ) problems.push( c.type+': '+x.person+' is no one living in town' ); } ) );
	if( cards.filter( c => c.slot === 'concern' ).length !== 1 ) problems.push( 'not one Town Concern' );
	if( cards.filter( c => c.slot === 'arc' ).length !== 1 ) problems.push( 'not one world arc' );
	if( new Set(types).size !== types.length ) problems.push( 'a type twice: '+types.join(', ') );
	if( new Set(axes).size !== axes.length ) problems.push( 'an axis twice: '+axes.join(', ') );
	let givers = cards.map( c => { let t = QuestTypes.find(c.type); let id = Object.keys(t.roles).find( r => t.roles[r].giver ); return c.roles[id] && c.roles[id].person; } );
	if( givers.some( g => !g ) ) problems.push( 'a card without its giver' );
	if( new Set(givers).size !== givers.length ) problems.push( 'someone gives two quests' );
	cards.forEach( c => { if( c.hooks.every( h => QuestTypes.hooks[h].talk ) ) problems.push( c.type+': every hook is by talk' ); } );
	let touched = new Set( cards.flatMap( c => Object.values(c.roles).filter( x => x.person ).map( x => x.person ).concat(c.pointers) ) );
	let untouched = people.filter( p => p.age >= Cards.pointerAge && !touched.has(p.id) );
	if( untouched.length ) problems.push( 'touching no card: '+untouched.map( p => p.id ).join(', ') );
	if( problems.length ) throw new Error( 'Cards.check:\n  '+problems.join('\n  ') );
	let roles = new Map();
	cards.forEach( c => Object.values(c.roles).forEach( x => { if( x.person ) roles.set( x.person, (roles.get(x.person) || 0) + 1 ); } ) );
	return { people: people.length, cast: roles.size, pointers: cards.reduce( (n,c) => n + c.pointers.length, 0 ), mostRoles: Math.max( 0, ...roles.values() ) };
};

return {
	Cards: Cards
}

});
