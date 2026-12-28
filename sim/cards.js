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

// Who can give a quest: old enough to ask for something. 12 is a judgement (Ken may move it).
Cards.giverAge = 12;

// The kinds of a card's new Area (Canon.Core.dungeons) that lie under a settlement, and so open off the town, not off a
// hub (Ken, 18 Dec 2026: "a quest in a Town's sewer clearly originates in the town, well a quest in a nearby mine
// probably goes off of the region": its hub; Staging.md, "Where: one tree"; Sim.addStoryAreas).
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
// A hub is an Area of kind 'hub', one with many attachment points, many Areas opening off it, letting
// onto the kinds of Area that suit it (Ken, 22 Dec 2026: "an area with many attachment points"; a valley, a broad plain,
// a road of many branches; Canon.hubKinds). Each place of the world says which
// it is (areaKind) and, if not a hub, the hub it opens off. An away place: { hint, area (its id), kind (the
// place's areaKind, or null: a new Area, its kind and name written by the story, one its hub lets onto),
// hub (the hub's id, or null: a place of the world off no hub yet), name }.
function place(rng,world,town,c,i) {
	let type = QuestTypes.find(c.type);
	let index = Canon.refIndex(world);
	let home = world.places.find( p => p.name === town.town.place );
	if( !home ) throw new Error( 'Cards: the town\'s place "'+town.town.place+'" (canonData.js, town.place) is no place of the world' );
	let homeHub = Canon.hubOf(home);
	if( !homeHub ) throw new Error( 'Cards: the town\'s place, '+home.name+', is off no hub (its hub, canonWorld.js): a town opens off one' );
	let entry = index[c.subject.id] ? index[c.subject.id].entry : null;	// the town, as a subject, names no place
	let named = entry ? (entry.refs || []).filter( r => index[r] && index[r].list === 'places' && r !== home.id ) : [];
	let used = new Set();
	c.away = type.away.map( (hint,n) => {
		let free = named.filter( r => !used.has(r) );
		if( free.length && rng.chance(Cards.reuse) ) {
			let id = rng.one(free);
			used.add(id);
			let p = index[id].entry, r = Canon.hubOf(p);
			return { hint, area: id, kind: p.areaKind, hub: r ? r.id : null, name: p.name };
		}
		// A new Area opens off a hub: the first the subject names, or that a place it names opens off, else the
		// town's own.
		let hubs = named.map( r => Canon.hubOf(index[r].entry) ).filter( r => r );
		return { hint, area: 'area'+(i+1)+String.fromCharCode(97+n), kind: null, hub: (hubs[0] || homeHub).id, name: null };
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
	let people = world.settlement.personList.list.filter( p => p.isAlive && p.mind && p !== world.player );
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
					&& !(r.giver && (givers.has(p.id) || p.age < Cards.giverAge))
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
// builds a workplace of that job if it has none (SettlementBuilder.build).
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
	let people = world.settlement.personList.list.filter( p => p.isAlive && p.mind && p !== world.player );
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

// Each story against its card: one each, in order; a refusal where the card has one who refuses, a note where it
// has a note, a hook text for each hook, every thing named and every new Area named, none more.
Cards.checkStories = function(stories,cards) {
	let errors = [];
	if( stories.length !== cards.length ) return ['quests.stories: '+cards.length+' stories, one for each card, not '+stories.length];
	stories.forEach( (s,i) => {
		let c = cards[i], at = 'quests.stories['+i+'] ('+c.type+')';
		let refuser = Object.entries(c.roles).some( ([id,x]) => x.person && QuestTypes.find(c.type).roles[id].refuses );
		if( refuser !== (s.refusal !== undefined) ) errors.push(at+'.refusal: '+(refuser ? 'the card has one who refuses: say why' : 'no one refuses in this card: leave it out'));
		let note = c.things.some( t => /note/.test(t.is) );
		if( note !== (s.note !== undefined) ) errors.push(at+'.note: '+(note ? 'the card has a note: give its words' : 'the card has no note: leave it out'));
		if( s.hooks.length !== c.hooks.length ) errors.push(at+'.hooks: one for each of the card\'s '+c.hooks.length+' hooks ('+c.hooks.join(', ')+'), not '+s.hooks.length);
		let people = Object.values(c.roles).filter( x => x.person ).map( x => x.person ).concat(c.pointers), minded = s.minds.map( x => x.person );
		people.filter( x => !minded.includes(x) ).forEach( x => errors.push(at+'.minds: nothing on the mind of '+x) );
		minded.filter( (x,j) => !people.includes(x) || minded.indexOf(x) !== j ).forEach( x => errors.push(at+'.minds: '+x+' '+(people.includes(x) ? 'twice' : 'is neither cast nor points the way')) );
		let want = c.things.map( t => t.is ), got = s.things.map( t => t.is );
		want.filter( x => !got.includes(x) ).forEach( x => errors.push(at+'.things: "'+x+'" is not named') );
		got.filter( x => !want.includes(x) ).forEach( x => errors.push(at+'.things: "'+x+'" is no thing of the card\'s') );
		let areas = c.away.filter( a => a.kind === null ).map( a => a.area ), named = s.areas.map( a => a.area );
		areas.filter( x => !named.includes(x) ).forEach( x => errors.push(at+'.areas: the new Area '+x+' is not named') );
		named.filter( x => !areas.includes(x) ).forEach( x => errors.push(at+'.areas: '+x+' is no new Area of the card\'s') );
		let held = s.settlements.map( x => x.area );
		areas.filter( x => !held.includes(x) ).forEach( x => errors.push(at+'.settlements: who lives in '+x+', or "none"') );
		held.filter( (x,j) => !areas.includes(x) || held.indexOf(x) !== j ).forEach( x => errors.push(at+'.settlements: '+x+' '+(areas.includes(x) ? 'twice' : 'is no new Area of the card\'s')) );
		s.settlements.forEach( (x,j) => errors.push( ...Canon.checkSettlement( x, at+'.settlements['+j+']' ) ) );
		let fought = c.foes.map( f => f.role );
		fought.filter( r => !s.foes.some( f => f.role === r ) ).forEach( r => errors.push(at+'.foes: who the '+r+' is, whom the card fights') );
		s.foes.forEach( (f,j) => {
			let here = at+'.foes['+j+']', mind = f.culture !== 'none';
			if( !fought.includes(f.role) ) errors.push(here+'.role: the card fights no "'+f.role+'"'+(fought.length ? ' (it fights: '+fought.join(', ')+')' : ''));
			if( mind && Canon.World && !Canon.isCulture(f.culture) ) errors.push(here+'.culture: no culture or faction "'+f.culture+'" in the world, nor "none"');
			if( mind !== (f.job !== 'none') ) errors.push(here+': culture and job are both "none" (no mind) or neither');
			if( f.job !== 'none' && !(JobTypeHash[f.job] && JobTypeHash[f.job].isJobType && !JobTypeHash[f.job].isChild) ) errors.push(here+'.job: no job "'+f.job+'"');
		});
	});
	return errors;
};

// A town as written, whole: its shape (Canon.validate), and each story against its card. Returns the errors.
Cards.checkTown = function(data) {
	let errors = Canon.validate(data);
	return errors.length ? errors : Cards.checkStories( data.quests.stories, data.quests.cards );
};

// Every type of data/questTypes.js checked, as this loads: one giver, in town; roles named as they refer; hooks and axes known. Loud.
{
	let axes = Axes.list.map( a => a.id ).concat( ['town'] );
	let problems = [];
	QuestTypes.list.forEach( t => {
		let roles = Object.entries(t.roles);
		let givers = roles.filter( ([,r]) => r.giver );
		if( givers.length !== 1 ) problems.push( t.id+': '+givers.length+' givers, not one' );
		givers.forEach( ([id,r]) => { if( r.outside || r.optional ) problems.push( t.id+': its giver '+id+' must be in town and always cast' ); } );
		roles.forEach( ([id,r]) => ['kinOf','notKinOf','householdOf'].forEach( k => { if( r[k] && !t.roles[r[k]] ) problems.push( t.id+'.'+id+': '+k+' names no role "'+r[k]+'"' ); } ) );
		roles.forEach( ([id,r]) => (r.leans || []).forEach( l => { if( !MindTables.traits[l] ) problems.push( t.id+'.'+id+': leans to no trait "'+l+'"' ); } ) );
		t.hooks.forEach( h => { if( !QuestTypes.hooks[h] ) problems.push( t.id+': no hook "'+h+'"' ); } );
		(t.fits || []).concat( t.only || [] ).forEach( a => { if( !axes.includes(a) ) problems.push( t.id+': no axis "'+a+'"' ); } );
		(t.things || []).forEach( x => { if( !(x.town || (x.with && t.roles[x.with]) || (Number.isInteger(x.at) && x.at < t.away.length)) ) problems.push( t.id+': a thing ("'+x.is+'") is nowhere: at an away place, with a role, or in town' ); } );
		if( !Array.isArray(t.away) || !t.away.every( a => typeof a === 'string' && a ) ) problems.push( t.id+': away is a list of places in words' );
		if( !['town','world','any'].includes(t.scale) ) problems.push( t.id+': scale "'+t.scale+'"' );
		['acts','ends','twists','needs'].forEach( k => { if( !Array.isArray(t[k]) ) problems.push( t.id+': no '+k ); } );
	});
	if( problems.length ) throw new Error( 'QuestTypes:\n  '+problems.join('\n  ') );
}

return {
	Cards: Cards
}

});
