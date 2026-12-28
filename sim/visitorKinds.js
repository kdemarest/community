Module.add( 'visitorKinds', ()=>{

// Who visits a settlement, and why (visitors.js has them come and go): each kind a row, and what the rows draw from: how many of each
// group are about, their wares, acts and trades, what an official presses, a refugee flees and a seeker looks for, and the places of
// the world visitors come from. A new kind touches only this table.

let VisitorKinds = {};
let inWords = list => list.length < 2 ? list.join('') : list.slice(0,-1).join(', ')+' and '+list[list.length-1];
let nameOf = (world,p) => p.text.called;

// How many of each group are about at once, by a settlement's own people here: perTen, the average for every 10;
// cap, the most (Ken, 16 Dec 2026: traders "one trader per 10 people, with the variance of up to plus two"; the rest
// "never more than two per 10 people in the town, and generally trends to only one per 10").
// by: how they come: 'pace' (Visitors.update, each day by the chance that keeps the group's average), 'slot' (a group
// of one, kept filled: when one goes, the next comes) or 'happening' (when the day's happenings roll their kind:
// happenings.js; Ken, 16 Dec 2026, step 8: "as happenings").
VisitorKinds.groups = {
	trader:	{ by: 'pace', perTen: 1, cap: n => Math.floor(n/10) + 2 },
	other:	{ by: 'pace', perTen: 1, cap: n => Math.floor(n*2/10) },
	hireling: { by: 'slot', perTen: 0, cap: () => 1 },
	official: { by: 'happening', perTen: 0, cap: () => 1 },
	refugee: { by: 'happening', perTen: 0, cap: n => n },	// outside the others' bounds, but never more than the settlement's own people (Ken, 17 Dec 2026)
	seeker: { by: 'happening', perTen: 0, cap: () => 1 },
	called: { by: 'call', perTen: 0, cap: () => Infinity }	// those a quest calls for, counted apart, under no cap (step 9)
};

// The kinds built. group: VisitorKinds.groups. w: how often, within the group. from: 'lists' (regulars and rares),
// 'home' (the settlement's own people away, come home), 'outland' (an outlander, made new each time) or 'once' (made new
// from anywhere people live, on no list: they come once). job: the sim's
// job they take up as this kind (left out: they keep their own). role(world, settlement, p, rng): what else they take up
// as this kind, when they come (their wares, act, craft, errand), theirs from then on; rolled from rng. works: they
// work at the settlement's workplace for the job (a trader at its caravan).
// routine: their day (Routine.Data). stay: days, from and to, both included. lodge: where they may sleep, in order of
// choice (tavern, field, home). afterTrade: the days a trader stays at least after trading with the player.
// troupe: how many come together, from and to (their kin, at home with them), and troupeAge, the youngest of them.
// settles(settlement, p, seed): when their stay is over, whether they stay for good instead of going (Visitors.settle). atHome: they are of the settlement
// (they talk and know as its people do). happening: the one that tells of their coming (happenings.js, arrives).
// why: what brought them, to them as 'you'. news: the happening's words, once they've come.
VisitorKinds.kinds = {
	// Ken, 16 Dec 2026: "all traders always stay five days minimum", and "never leave less than 2 days after you've
	// traded with them".
	trader: { group: 'trader', w: 1, from: 'lists', job: 'trader', works: true, routine: 'trader', stay: [5,7], lodge: ['tavern','field'], afterTrade: 2, happening: 'trader',
		role: (world,settlement,p,rng) => {
			if( p.wares ) return;
			let left = VisitorKinds.wares.slice();
			p.wares = [];
			for( let n = rng.int(VisitorKinds.waresEach[0],VisitorKinds.waresEach[1]) ; n > 0 ; n-- ) p.wares.push( left.splice( rng.int(0,left.length-1), 1 )[0] );
		},
		why: () => 'to sell the goods you brought, and buy what will sell at home',
		news: (world,p,c) => nameOf(world,p)+', a trader from '+p.visit.fromName+', has come to '+c.settlement+' with '+inWords(p.wares)+' from far off' },
	wayfarer: { group: 'other', w: 4, from: 'lists', routine: 'idle', stay: [1,2], lodge: ['tavern','field'], happening: 'wayfarer',
		role: (world,settlement,p,rng) => {
			let bound = rng.one( VisitorKinds.origins(world,settlement).filter( o => o.place.name !== p.visit.fromName ) );
			p.visit.bound = bound.place.id;
			p.visit.boundName = bound.place.name;
		},
		why: (world,p) => 'passing through, on your way to '+p.visit.boundName+'; a night or two to rest',
		news: (world,p,c) => nameOf(world,p)+', a wayfarer from '+p.visit.fromName+' bound for '+p.visit.boundName+', has stopped in '+c.settlement },
	kin: { group: 'other', w: 2, from: 'home', routine: 'guest', stay: [3,7], lodge: ['home'], atHome: true, happening: 'kinHome',
		why: () => 'home for a few days from your travels, to see your family',
		news: (world,p,c) => nameOf(world,p)+' is home in '+c.settlement+' from their travels, for a few days' },
	messenger: { group: 'other', w: 2, from: 'lists', routine: 'messenger', stay: [1,2], lodge: ['tavern','field'], happening: 'messenger',
		role: (world,settlement,p,rng) => {
			let to = rng.one( settlement.residents.filter( x => x.mind && !x.isMinor && x.isAlive && x !== world.player ) );	// never the player: their home is no place in town
			p.visit.to = to.id;
			p.visit.host = to.household;
		},
		why: (world,p) => 'to bring word from '+p.visit.fromName+' to '+world.find(p.visit.to).text.called+', and carry back their answer',
		news: (world,p,c) => nameOf(world,p)+', a messenger from '+p.visit.fromName+', has come to '+c.settlement+' with word for '+world.find(p.visit.to).text.called },
	journeyman: { group: 'other', w: 2, from: 'lists', routine: 'journeyman', stay: [3,7], lodge: ['tavern','field'], happening: 'journeyman',
		role: (world,settlement,p,rng) => {
			if( VisitorKinds.crafts.includes(p.jobType.id) ) return;
			let lacking = VisitorKinds.crafts.filter( j => !settlement.venueList.find( v => v.type === JobTypeHash[j].venueType ) );
			p.setJob( JobTypeHash[ rng.one( lacking.length ? lacking : VisitorKinds.crafts ) ] );
		},
		why: (world,p) => 'to ply your craft ('+p.text.job+') where no one does it, from a table at the tavern',
		news: (world,p,c) => nameOf(world,p)+', a journeyman '+p.text.job+' from '+p.visit.fromName+', has come to '+c.settlement+' and takes work at the tavern' },
	entertainer: { group: 'other', w: 1, from: 'lists', job: 'bard', routine: 'perform', stay: [3,5], lodge: ['tavern','field'], troupe: [1,3], troupeAge: 14, happening: 'troupe',
		role: (world,settlement,p,rng) => { if( !p.act ) p.act = rng.one(VisitorKinds.acts); },
		why: (world,p) => 'to perform at the tavern each evening, as a '+p.act+', for what the crowd will give',
		news: (world,p,c) => inWords( [p, ...p.visit.troupe.map( id => world.find(id) )].map( x => nameOf(world,x)+' ('+x.act+')' ) )+', '+(p.visit.troupe.length ? 'a troupe' : 'a performer')+' from '+p.visit.fromName+', '+(p.visit.troupe.length ? 'have' : 'has')+' come to '+c.settlement+' to perform each evening' },
	hireling: { group: 'hireling', w: 1, from: 'outland', job: 'adventurer', routine: 'idle', stay: [3,3], lodge: ['tavern','field'], happening: 'hireling',
		role: (world,settlement,p,rng) => { if( !p.hireling ) p.hireling = { legacy: Hirelings.legacy(rng), hired: false }; },
		why: (world,p) => 'to find someone who will hire you, '+Hirelings.legacyWords(p.hireling.legacy)+', for the road: '+Canon.salt(Hirelings.price)+', and you go with them until they dismiss you',
		news: (world,p,c) => nameOf(world,p)+', '+Hirelings.legacyWords(p.hireling.legacy)+' from '+p.visit.fromName+', far off, has come to '+c.settlement+' looking to be hired' },
	// Step 8 (Ken, 17 Dec 2026): each comes when the happenings roll it, and only because a player can make something of
	// it ("we don't really need to simulate things the player will never perceive"): an official's demand, refugees to
	// take in or turn away, a seeker's search. None is kept on a list: each comes once.
	official: { group: 'official', w: 1, from: 'once', routine: 'idle', stay: [2,3], lodge: ['tavern','field'], happening: 'official',
		role: (world,settlement,p,rng) => { p.visit.on = rng.one( VisitorKinds.powersNear(world) ).id; },
		why: (world,p) => { let e = VisitorKinds.entry(p.visit.on); return 'on the business of '+e.name+', with a demand of the town that is yours to press: '+firstSentence(e.text); },
		news: (world,p,c) => nameOf(world,p)+', from '+p.visit.fromName+', has come to '+c.settlement+' on the business of '+VisitorKinds.entry(p.visit.on).name+', with a demand' },
	refugee: { group: 'refugee', w: 1, from: 'once', routine: 'idle', stay: [7,14], lodge: ['field'], troupe: [2,6], troupeAge: 0, happening: 'refugees',
		role: (world,settlement,p,rng) => {
			let fled = VisitorKinds.powersNear(world,p.visit.from).filter( e => e.refs.includes(p.visit.from) || e.refs.includes(p.visit.cultureId) );
			// The same for the whole household (drawn by their home), so a family tells one story; none of the world's
			// troubles naming their home: hard times of their own.
			p.visit.fled = fled.length ? Pick.generatorFor( 'fled:'+p.visit.home.id ).one(fled).id : null;
		},
		settles: (settlement,p,seed) => {
			// The household decides together, by how ready the settlement is to take people in (its fortune's takesIn).
			return Pick.generatorFor( seed+':settle:'+p.visit.home.id ).chance( settlement.fortune.takesIn );
		},
		why: (world,p) => 'fleeing '+(p.visit.fled ? VisitorKinds.entry(p.visit.fled).name : 'hard times')+' at '+p.visit.fromName+', with your family, looking for somewhere to live; you camp in the open, with nothing to pay for a roof',
		news: (world,p,c) => inWords( [p, ...p.visit.troupe.map( id => world.find(id) )].map( x => nameOf(world,x) ) )+', refugees from '+p.visit.fromName+(p.visit.fled ? ', fleeing '+VisitorKinds.entry(p.visit.fled).name : '')+', are camped at the edge of '+c.settlement },
	seeker: { group: 'seeker', w: 1, from: 'once', routine: 'idle', stay: [3,5], lodge: ['tavern','field'], happening: 'seeker',
		role: (world,settlement,p,rng) => { p.visit.seeks = rng.one( VisitorKinds.sought(world) ); },
		why: (world,p) => 'to find '+p.visit.seeks.name+' ('+p.visit.seeks.what+'), and you ask everyone you meet',
		news: (world,p,c) => nameOf(world,p)+', from '+p.visit.fromName+', has come to '+c.settlement+' looking for '+p.visit.seeks.name },
	// Step 9 (Ken, 16 Dec 2026: "the quests' own call for their visitors"): one a quest needs from outside the town (a
	// pursuer, a smuggler, a fugitive, a creature in disguise), made new by the verb makePerson, with what they are, their
	// trade and what they hide as the Author wrote them (visit.call); they stay two days at least, and a foe for good
	// (Visitors.held). Made beyond town (Visitors.place), they are where the quest needs them.
	called: { group: 'called', w: 0, from: 'once', routine: 'idle', stay: [2,2], lodge: ['tavern','field'],
		role: (world,settlement,p,rng) => {
			let c = p.visit.call;
			if( !c ) throw new Error( 'Visitors: '+p.id+' came as one a quest called for, and no quest called (Visitors.call)' );
			if( c.job ) p.setJob( JobTypeHash[c.job] );
			if( c.secret ) p.mind.secrets.push({ text: c.secret, about: [] });
		},
		why: (world,p) => 'you are: '+p.visit.call.who+' (what is on your mind says the rest)' }
};
let firstSentence = text => text.split(/(?<=\.) /)[0];
// An entry of the world's powers or conflicts, by id.
VisitorKinds.entry = id => {
	let e = [ ...Canon.World.powers, ...Canon.World.conflicts ].find( x => x.id === id );
	if( !e ) throw new Error( 'Visitors: no power or conflict "'+id+'" in the world (canonWorld.js)' );
	return e;
};
// The powers and conflicts that touch the town, by their refs: its place, its hub, its cultures (and, given, another
// place): those an official comes on the business of, and refugees flee. All the world's powers when none does.
VisitorKinds.powersNear = function(world,also = null) {
	let W = Canon.World, town = Canon.Data.town;
	let place = W.places.find( x => x.name === town.place );
	let near = [ place.id, Canon.hubOf(place).id, town.culture, town.newcomers, also ].filter( x => x );
	let touch = [ ...W.powers, ...W.conflicts ].filter( e => e.refs.some( r => near.includes(r) ) );
	return touch.length ? touch : W.powers;
};
// What a seeker may be looking for: the world's great objects (relics), its cultures' mysteries and its places (a
// tome, once there are tomes). Each { kind, name, what }.
VisitorKinds.sought = function(world) {
	let W = Canon.World, here = Canon.Data.town.place;
	return [
		...W.relics.map( r => ({ kind: 'relic', id: r.id, name: r.name, what: firstSentence(r.text) }) ),
		...W.cultures.flatMap( c => c.mysteries.map( m => ({ kind: 'mystery', id: c.id, name: 'the answer to a mystery of '+c.name, what: m }) ) ),
		...W.places.filter( x => x.name !== here ).map( x => ({ kind: 'place', id: x.id, name: x.name, what: firstSentence(x.summary) }) )
	];
};
// What a trader may carry, rolled for each when they first trade (Ken, 16 Dec 2026: "roll randomly for the moment
// because that will at least start to establish categories. don't worry if it overlaps the town or any other current
// trader"): the item kinds' uses (tools/things.js USES), without those that stand in a house (furniture, fixture,
// door) and other. A trader keeps theirs from visit to visit.
VisitorKinds.wares = ['food','drink','tool','weapon','armour','clothing','container','light','medicine','potion','trade good','treasure','book','toy','instrument','ritual'];
VisitorKinds.waresEach = [2,3];
// What an entertainer does (Ken, 16 Dec 2026: "singers, jugglers, actors, make a list"), one each, kept.
VisitorKinds.acts = ['singer','minstrel','juggler','acrobat','actor','puppeteer','storyteller','dancer','fire-eater','animal trainer','fortune-teller'];
// A journeyman's crafts: the sim's jobs a settlement may lack a workplace for. One the settlement lacks is chosen
// when they are first drawn, and kept.
VisitorKinds.crafts = ['doctor','alchemist','enchanter','jeweler','glassBlower','scribe','cobbler','tailor','armorer','bowyer','blacksmith','carpenter','mason','brewer'];
// The trades of a new visitor of a kind that keeps its own (a wayfarer, a messenger): ordinary work.
VisitorKinds.trades = ['farmer','shepherd','hunter','fisher','botanist','mason','carpenter','brewer','tailor','cobbler','blacksmith','miner','scribe','guard','servant'];
[...VisitorKinds.crafts, ...VisitorKinds.trades, ...Object.values(VisitorKinds.kinds).map( k => k.job ).filter( j => j )].forEach( j => { if( !JobTypeHash[j] ) throw new Error( 'Visitors: no job "'+j+'" (dataAspect.js)' ); } );

// Where visitors of a culture come from, when one is made: the world's places where people live, each with each culture
// it names in who, but not the place the settlement itself stands in. Every culture there must have its kit (Ken, 16
// Dec 2026: "we need to pull randomly from all cultures that exist. and if that culture's kit is not written, then
// we'll just have to write it"). Each: { place, culture }.
// call: { culture, people } of one a quest needs (optional). A faction's people come only when called (Generation.md, rule
// 24), never as a passing visitor: one called of a faction, or of a people only factions are of, comes from the faction's
// places, the settlement's own among them, its culture written whole (Canon.culture: loud while a faction called by id has
// only its sketch).
VisitorKinds.origins = function(world,settlement,call = null) {
	let W = Canon.World;
	let here = settlement === world.home ? W.places.find( p => p.name === Canon.Data.town.place ) : W.places.find( p => p.id === world.hubOf(settlement.areaId) );
	let factions = !call ? [] : call.culture ? W.factions.filter( f => f.id === call.culture ) : call.people && Canon.factionPeoples(W).includes(call.people) ? W.factions.filter( f => f.people === call.people && f.culture ) : [];	// of a people: its factions written whole (the verb makePerson refuses when none is)
	if( factions.length ) return factions.flatMap( f => W.places.filter( p => f.places.includes(p.id) ).map( place => ({ place, culture: Canon.culture(f.id) }) ) );	// the settlement's own place too: a faction is never its own
	let out = [];
	W.places.filter( p => p !== here && p.who ).forEach( place => {
		W.cultures.filter( c => Canon.livesAt(place,c) ).forEach( culture => {
			if( !W.kits[culture.id] ) throw new Error( 'Visitors: '+culture.name+' live in '+place.name+' and have no kit: node tools/kit.js '+culture.id+' writes one' );
			out.push({ place, culture });
		});
	});
	if( !out.length ) throw new Error( 'Visitors: no place of the world names, in who, a culture of the world (canonWorld.js)' );
	return out;
};

return { VisitorKinds };

});
