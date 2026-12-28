Module.add( 'sim', ()=>{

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

// Five people the town's written story (canonData.js) names, by ids of their own: they came of the 2020 quests' cast. They go
// when a town is next written, by whoever fits, as the rest are.
function placeNamedCast(world) {
	let name = (id,fits) => {
		let person = world.settlement.personList.find( p => !p.hardcoded && p.venue && p.isAlive && p.age >= 18 && fits(p) );
		if( !person ) throw new Error( 'placeNamedCast: nobody fits '+id );
		person.hardcoded = true;
		person.id = id;
		person.nameFirst = String.capitalize(id);
	};
	['jarosz','dobromir','sambor','lutobor'].forEach( id => name( id, p => p.isMale ) );
	name( 'jagna', p => p.isFemale );
}

// One running simulation: the clock, the world, its settlements and the player.
class Sim {
	// seed: the same seed makes the same town and the same days (Plan.md, phase 1).
	// population: how many the builder aims at (Sim.populationFor gives it for the canon's residents).
	// namedCast: whether to name the five its story needs (placeNamedCast), in a town of Sim.castNeeds or more.
	// playerLegacies (optional): the player's Legacies (Legacies); none until session zero gives them one.
	// story: whether the town's story (canonData.js: its offices, troubles, rumors, opening, which name its
	// residents) is laid over the town. It is written for one town, the canon's seed and size (Sim.ofTown), so
	// any other town must say story: false: a test town of another seed or size, the people the story names
	// not in it. Code first, then the story (Ken, 11 Dec 2026; Generation.md).
	// cards: the town's quest cards (cards.js; Quests.md, "Cards before people"), drawn but not yet cast, or cast
	// already (the story's, canonData.js quests). The town builds the workplaces they need, casts them onto its
	// people if they aren't yet, then rolls minds leaning to the roles they carry. With the story, the story's
	// cards; without, none unless given.
	// withCards: false for a game without the town's quest cards (a quest of the quest language's own: plan-bori.md, m2): the
	// same town and people, built from the cards as ever, and then no cards: none of their Areas, foes, things, topics, or
	// lines on anyone's mind.
	constructor({ population, clockRate, seed, namedCast = true, playerLegacies = [], story = true, cards = null, withCards = true }) {
		console.assert( Number.isInteger(population) && population > 0 && population <= Canon.maxResidents, 'Sim needs a population from 1 to '+Canon.maxResidents+' (Generation.md, rule 11)' );
		if( namedCast && population < Sim.castNeeds ) throw new Error( 'Sim: its named cast needs a town of '+Sim.castNeeds+' or more, not '+population+'; pass namedCast: false for a smaller one' );
		console.assert( clockRate > 0, 'Sim needs a clockRate' );
		console.assert( Number.isInteger(seed), 'Sim needs a seed: a whole number (Math.freshSeed() for a new town)' );
		this.seed = seed;	// the town's seed, kept for reports; a loaded sim continues from where its save stood
		if( story && (seed !== Canon.Data.town.seed || population !== Sim.populationFor(Canon.Data.settlement.residents)) )
			throw new Error( 'Sim: the town\'s story (canonData.js) is written for seed '+Canon.Data.town.seed+' and population '+Sim.populationFor(Canon.Data.settlement.residents)+', not seed '+seed+' and population '+population+': build the town with Sim.ofTown(), or pass story: false for another town without its story' );
		Math.seedRandom( seed );
		Date.makeUid.reset();

		this.clock = new Time.Clock(clockRate);

		let world = new World();
		this.world = world;
		world.clock = this.clock;	// one clock for every settlement (makeSettlement), and for the wilds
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
		// Its Area, as any settlement's: the story names it and says the hub it is off (addStoryAreas); a town without
		// its story has no name, and is off nothing.
		let name = story ? Canon.Data.settlement.name : 'an unnamed settlement';
		world.homeArea = Canon.homeAreaId(name);
		world.areaHash[world.homeArea] = { id: world.homeArea, name, kind: 'town', from: null, shows: null, card: null, settlement: null, light: null };
		let settlement = this.makeSettlement( world.homeArea, { culture: Canon.Data.town.culture, kind: 'town', population, fortune: Canon.fortune(), venues: cards ? Cards.venues(cards) : [], mix } );
		// The builder fills out families, so a few more may live in town than it aimed at (Ken, 5 Dec 2026:
		// that is fine, and must cause no trouble); Sim.populationFor allows for it.

		if( namedCast ) placeNamedCast(world);

		this.player = this.makePlayer();
		world.player = this.player;

		world.cards = cards;	// the town's quest cards, cast, or null for a town without
		if( cards ) {
			if( cards.every( c => !Object.keys(c.roles).length ) ) Cards.cast( Pick.generatorFor(seed+':cards'), world, cards );	// drawn, not cast yet
			Cards.check( world, cards );
		}
		Generate.town(world,settlement,seed,cards ? Cards.leans(cards) : new Map(),Canon.fortune());
		if( story ) Canon.Data.settlement.offices.forEach( o => { world.officeHash[o.office] = o.holder; } );
		if( cards ) Cards.apply( world, cards );	// everyone's mind, rolled from the tables (generate.js), not from the sim's random numbers
		if( story ) {
			let sims = {
				all: [ ...world.venueList.list, ...world.householdList.list ].map( x => x.id ),
				worked: world.venueList.list.filter( x => x.workerArray.some( w => w.isAlive ) ).map( x => x.id )
			};
			let errors = Canon.checkResidents( Canon.Data, settlement.personList.list.map( p => p.id ), sims );
			if( errors.length ) throw new Error( 'Sim: the town\'s story names people or places the town as built doesn\'t have (canonData.js; the sim\'s building has changed since it was written? node tools/canon.js writes it anew):\n  '+errors.join('\n  ') );
			placeTown(world);
		}
		// Its share of its own people away, backstage (visitors.js): grown children, made now, of no family of the named cast.
		Visitors.backstage( world, settlement, seed, new Set( settlement.personList.list.filter( p => p.hardcoded ).map( p => p.id ) ) );
		Hirelings.regulars( world, settlement, seed );	// its regular hirelings, lodging at its tavern (hirelings.js)
		Knowledge.seed(world,seed);	// who knows what (knowledge.js): the canon, lives, ailments, secrets
		world.happenings = Happen.fresh();	// what befalls the town, its places and people (happenings.js), rolled each day
		world.playerRecord = PlayerRecord.fresh(world,playerLegacies);	// what the player has done, learned and where they've been (playerRecord.js)
		if( !withCards ) world.cards = [];
		if( story ) this.addStoryAreas();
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
		let settlement = new Settlement( CultureBase.of(culture) );
		settlement.clock = this.clock;
		settlement.world = this.world;
		settlement.cultureId = culture;
		settlement.kind = kind;
		settlement.fortune = fortune;
		settlement.mix = mix;
		this.world.addSettlement(areaId,settlement);
		settlement.settlementBuilder.build(population,fortune,venues,k);
		return settlement;
	}
	// A settlement other than the town, made whole: built (makeSettlement), then its people's minds rolled. Its seed
	// seeds the builder too, so the same kit and seed build the same settlement, whenever the player first comes.
	settle(areaId,spec) {
		if( !Number.isInteger(spec.seed) ) throw new Error( 'Sim.settle: '+areaId+' needs a seed, a whole number' );
		Math.seedRandom( spec.seed );
		let settlement = this.makeSettlement( areaId, Object.assign( { venues: [], mix: Sim.rollMix( spec.culture, spec.seed ) }, spec ) );
		Generate.town( this.world, settlement, spec.seed, new Map(), spec.fortune );
		Visitors.backstage( this.world, settlement, spec.seed, new Set() );	// nothing names its people yet
		return settlement;
	}

	// The Areas of the town's story (world.areaHash): the town, the world's places (each a hub, or an Area off one:
	// Canon.hubOf), and its cards' new Areas (off the card's hub, or off the town for a kind that lies under a
	// settlement: Cards.underSettlement), with who lives in each (the stories' settlements); and whom the cards fight, each
	// promised in its card's Area, whoever else is there (Staging.md, s8; Ken, 20 Dec 2026): one with a mind a person, many
	// or a mindless one a group.
	addStoryAreas() {
		let world = this.world, cards = world.cards, stories = world.stories;
		let homePlace = Canon.World.places.find( p => p.name === Canon.Data.town.place );
		if( !homePlace ) throw new Error( 'Sim: the town\'s place "'+Canon.Data.town.place+'" is no place of the world' );
		// The home settlement opens off its place: the Ebbing Mere's, a giant cave off the Long Salt Road (Ken, 22 Dec
		// 2026, hb2 and mh2), or a hub itself; either way its place lies off a hub.
		if( !Canon.hubOf(homePlace) ) throw new Error( 'Sim: the town\'s place, '+homePlace.name+', is off no hub (its hub, canonWorld.js)' );
		world.area(world.homeArea).from = homePlace.id;
		Canon.World.places.forEach( p => { let r = p.areaKind === 'hub' ? null : Canon.hubOf(p); world.areaHash[p.id] = { id: p.id, name: p.name, kind: p.areaKind, from: r ? r.id : null, shows: null, card: null, settlement: null, light: 'dark' }; } );
		cards.forEach( (c,i) => c.away.forEach( a => {
			if( world.areaHash[a.area] ) return;
			let story = stories[i].areas.find( x => x.area === a.area );
			if( !story ) throw new Error( 'Sim: the story of card '+(i+1)+' ('+c.type+') doesn\'t name its new Area '+a.area );
			let held = stories[i].settlements.find( x => x.area === a.area );
			if( !held ) throw new Error( 'Sim: the story of card '+(i+1)+' ('+c.type+') doesn\'t say who lives in '+a.area+' (settlements: node tools/canon.js --fill)' );
			world.areaHash[a.area] = { id: a.area, name: story.name, kind: story.kind, from: Cards.underSettlement.includes(story.kind) ? world.homeArea : a.hub, shows: story.shows, card: i, settlement: held.kind === 'none' ? null : held, light: held.kind === 'none' ? 'dark' : null };
		}));
		stories.forEach( (st,i) => st.foes.forEach( (f,j) => {
			let at = cards[i].foes.find( x => x.role === f.role ).at || world.homeArea;	// Cards.checkStories: every foe's role is one the card fights; at null: the home settlement
			let mind = f.culture !== 'none', person = mind && f.many === 'one';
			let id = Sim.foeId(i,j,f.role), kind = f.newKind ? f.kind+'@'+id : f.kind;	// a creature new to the world is this foe's own (staging.js, newKind)
			let what = { who: f.who, name: f.name, wants: f.wants, role: f.role, difficulty: f.difficulty, job: mind ? f.job : null, culture: mind ? f.culture : null, newKind: f.newKind || null };
			Object.assign( what, person ? { entity: kind, people: Canon.culture(f.culture).people, secret: null } : { kind, many: f.many === 'many' } );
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
	// The player goes to an Area (the verb travel), and those following them come too (follow): the settlement there
	// is built first if its story has one and it isn't yet (its culture's kit must be written: tools/kit.js needKit),
	// the journey's hours pass, and it becomes the current Area, the one left the last (both tick). walked: the game (vox)
	// walked it, and its clock says the hours, so none pass here (Ken, 26 Dec 2026, jd2: the game's clock is the clock).
	travel(areaId,walked=false) {
		let world = this.world, from = world.currentArea, a = world.area(areaId);
		if( a.settlement && !world.settlementHash[areaId] ) {
			let s = a.settlement, fortune = Canon.fortunes.find( f => f.id === s.fortune );
			this.settle( areaId, { culture: s.culture, kind: s.kind, population: s.population, fortune, seed: this.seedOf(areaId) } );
		}
		let going = [ world.player, ...world.settlements.flatMap( c => c.personList.list ).filter( p => p.isAlive && p !== world.player && p.following === world.player.id ) ];
		if( !walked ) this.advance( world.journey(from,areaId) );
		world.lastArea = from;
		going.forEach( p => Move.person( p, { area: areaId } ) );	// together, in the open where they come in; a routine takes one home from there
		PlayerRecord.visited(world,areaId);
		world.presence = null;	// with no one, till they talk with someone there (the verb meet)
		Staging.enter( world, areaId );	// what was promised there is made real, now the player is there (Staging.md)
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

	// The player is a person in the sim. Until session zero gives them an origin (NPC Minds.md, q1),
	// they are someone with a household of their own, so the daily needs treat them like anyone.
	makePlayer() {
		let settlement = this.world.settlement;
		let player = new Person( settlement.culture, settlement, JobTypeHash.adventurer, null, {
			id: 'player',
			noHabits: true	// the player stands still, until they goTo somewhere (habit.js)
		});
		let lodging = new Household();
		lodging.add(player);
		lodging.isLodging = true;
		player.salt = 40;	// someone's purse on the road, until session zero says otherwise (Ken, 12 Dec 2026: "40 salt")
		settlement.personList.add( player );
		return player;
	}

	step(dt) {
		console.assert( Number.isFinite(dt) && dt >= 0, 'Sim.step needs a time in milliseconds' );
		this.clock.tick(dt);
		this.world.ticking.forEach( c => c.tick(dt) );	// the current Area and the last (World)
		Visitors.update(this.world,this.seed);	// visitors whose stay is over go home, and some come
		Happen.update(this.world,this.seed);	// a new day's happenings, told by those who saw them (a trader may come)
		Knowledge.update(this.world,this.seed);	// and what people know spreads
	}
}
// A settlement's newcomers, rolled from its culture's Mix (Canon.mix; Ken, 16 Dec 2026): how many of every hundred, within
// its band, and from where: half the time all from one of its sources, else from all of them. seed: the settlement's.
Sim.rollMix = function(cultureId,seed) {
	let rng = Pick.generatorFor( seed+':mix' );
	let from = Canon.mix(cultureId).from;
	return { share: Canon.rollShare( cultureId, () => rng.next() ), from: from.length > 1 && rng.chance(0.5) ? [ rng.one(from) ] : from.slice() };
};
// The smallest town the named cast fits in: below it, some of their jobs may never come up (measured,
// seeds 1, 2, 3 and 42: every town of 20 fits them, and one of 15 lacked one).
Sim.castNeeds = 20;

return { Sim };

});
