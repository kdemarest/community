Module.add( 'verbs', ()=>{

// One registry of verbs (NPC Minds.md, section 7; Plan.md, phase 1, step 3). Every way to read or
// change the world from outside the sim's own tick is a verb here: its arguments, who may call it,
// its check and its effect. Everything else is made from this one table, so a verb can't exist in
// one place and not another (how the old quest.js broke):
//   - JS callers (quests, the sim, tests) use a handle: world.verbs.give('jagna','player','horn').
//     A refusal throws VerbRefused with the reason.
//   - An actor (an NPC's live mind) calls them as tools: Verbs.call(world,'give',{to,thing},caller),
//     and a refusal comes back as { ok:false, refused } for the mind to read, in the same turn.
//   - verbs.d.ts, the typed file the models read, and the actor's tool schemas, are written from it
//     (node tools/verbs.js). So is help(topic), the manual a mind reads when it needs to.
//
// A verb is a query (reads the world, changes nothing) or an action (changes it). Each action, and
// every refusal, is recorded in world.verbLog, which is saved with the sim: the notes, /undo and the
// tests read it (Plan.md, phase 10).
//
// Callers (NPC Minds.md, the writer tags): 'sim' (the sim's own code and tests), 'author' (quests
// and the author model, offline), 'actor' (an NPC's mind, in the moment, or the traveller, as the player plays) and
// 'test': a test makes any verb happen unilaterally (Ken, 13 Dec 2026: "every verb should probably have a mode [where] a
// test can cause the verb to fire unilaterally"): every verb is a test's, and its check is skipped; a few verbs are only a
// test's (setLegacyLevel, markQuestDone). Every act on the talk simulator's menu is a verb (Ken: "nothing on the menu
// seems like it is not a verb"): travel, wait, take, drop, acquire, fight, raise, trade, gainLegacy; and so is
// every act talk enacts (tools/play.js enact). An actor acts only as
// its own person: the argument a verb names in actorAs is filled with the actor, and can't be anyone
// else. Knowledge (knowledge.js, phase 8) holds who knows what; until the context builder (phase 9)
// gives the actor recall in their place, an actor's queries here see the whole world.
//
// Handing over, paying, taking and talking need reach (inReach): the same Area, and in town, near enough. The player
// doesn't walk the 2D town, so the talk simulator (tools/play.js before) stands them before whoever they deal with,
// until vox's positions say where they are.

let Verbs = {};

class VerbRefused extends Error {
	constructor(verbId,reason) {
		super(reason);
		this.name = 'VerbRefused';
		this.verbId = verbId;
		this.reason = reason;
	}
}

Verbs.callerRoleList = ['sim','author','actor','test'];

// Who is calling: { role:'sim' }, { role:'author' }, or { role:'actor', person:<PersonId> }. A quest's
// functions call as { role:'author', quest:<QuestId> }, so the record says which quest acted.
function assertCaller(caller) {
	console.assert( caller && Verbs.callerRoleList.includes(caller.role), 'Verbs: a caller is { role: '+Verbs.callerRoleList.join('|')+' }, not '+JSON.stringify(caller) );
	console.assert( caller.role !== 'actor' || typeof caller.person === 'string', 'Verbs: an actor caller names its person: { role:\'actor\', person:<id> }' );
}

// ---- Where things are ------------------------------------------------------------------------

function personById(world,id) {
	return world.personAnywhere(id,true);	// in any Area (World), living or dead
}
function placeById(world,id) {
	return world.siteList.find( s => s.id === id ) || world.communities.reduce( (found,c) => found || c.venueList.find( v => v.id === id ) || c.householdList.find( h => h.id === id ), undefined );	// in any settlement
}
// The circle a person or thing is at: a carried thing is where its holder is.
// The Area beyond town a person or thing is in (Item.area, the player's area; tools/play.js), or null in town. A
// person of another settlement is in its Area (World.addSettlement: community.areaId). The sim has no map of those
// Areas yet: everyone and everything there is in reach of whoever is in the same Area.
function areaOf(entity) {
	let e = entity.holder || entity;
	return e.area || (e.community && e.community.areaId !== 'town' ? e.community.areaId : null);
}
// The settlement a person, or what they carry, is in; null for a thing no one carries (it lies in the town's map,
// until things lying in other settlements' Areas are placed: step 4 of the Areas plan).
function communityOf(entity) {
	return (entity.holder || entity).community || null;
}
function positionOf(entity) {
	let circle = entity.holder ? entity.holder.circle : entity.circle;
	console.assert( circle, 'Verbs: '+entity.id+' has no position' );
	return circle;
}
function isWithin(entity,place) {
	let at = positionOf(entity);
	let c = place.circle;
	console.assert( c, 'Verbs: the place '+place.id+' has no circle' );
	return Distance.within( at.x-c.x, at.y-c.y, c.radius );
}
// Within reach: close enough to hand something over, open it, or talk. Two are within reach when one
// place holds both and is no bigger than a building (a site, a home, a venue up to BUILDING_UNITS
// units across: every place but the lake), or when they stand within one unit of each other (outdoors,
// or in a big place). A unit is the town's unit circle, a small home's size.
const BUILDING_UNITS = 2.5;
function inReach(world,a,b) {
	if( areaOf(a) || areaOf(b) ) return areaOf(a) === areaOf(b);
	if( communityOf(a) && communityOf(b) && communityOf(a) !== communityOf(b) ) return false;	// in different settlements' Areas
	let unit = communityOf(a) ? communityOf(a).unitCircle.radius : world.town.unitCircle.radius;	// a thing lying loose: the town's map
	let pa = positionOf(a);
	let pb = positionOf(b);
	if( Distance.within( pa.x-pb.x, pa.y-pb.y, unit ) ) return true;
	let most = BUILDING_UNITS*unit;
	// Plain loops that stop at the first shared place: the automatic playthrough asks this thousands of times.
	for( let list of [world.siteList.list, world.town.householdList.list, world.town.venueList.list] ) {	// both in town (areaOf, above)
		for( let place of list ) {
			let c = place.circle;
			if( c && c.radius <= most && Distance.within( pa.x-c.x, pa.y-c.y, c.radius ) && Distance.within( pb.x-c.x, pb.y-c.y, c.radius ) ) return true;
		}
	}
	return false;
}
Verbs.inReach = inReach;	// for the quest runtime: talking needs reach too
// The refusal when b is out of a's reach, saying where each is; null when within reach.
function reach(world,a,b) {
	if( inReach(world,a,b) ) return null;
	let where = e => { let p = placeOf(world,e); return areaOf(e) ? 'in '+areaOf(e) : p ? 'at '+p.id : 'outdoors'; };
	return b.id+' is out of '+a.id+'\'s reach ('+a.id+' is '+where(a)+', '+b.id+' '+where(b)+'): go to them first';
}
// The smallest place around the entity (a site in a venue before the venue), or null when outside.
function placeOf(world,entity) {
	if( areaOf(entity) ) return null;	// beyond town: whereIs says its Area
	let best = null;
	let consider = place => {
		if( place.circle && isWithin(entity,place) && (!best || place.circle.radius < best.circle.radius) ) best = place;
	};
	world.siteList.traverse( consider );
	world.town.venueList.traverse( consider );	// in town (areaOf, above)
	world.town.householdList.traverse( consider );
	return best;
}

// ---- Argument types --------------------------------------------------------------------------
// Each resolves the value a caller gave into what the verb works on, or refuses with the reason.

let ok = value => ({ value: value });
let no = refused => ({ refused: refused });

Verbs.typeHash = {
	person: {
		ts: 'PersonId',
		doc: 'A person\'s id, such as "jagna", "player" or "Dawson.child.Q". The dead keep theirs.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a person is named by their id (a string), not '+JSON.stringify(v) );
			let p = personById(world,v);
			return p ? ok(p) : no( 'no person has the id "'+v+'"' );
		}
	},
	thing: {
		ts: 'ThingId',
		doc: 'A thing\'s id, such as "foundersLamp": anything that can be carried, given or dropped.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a thing is named by its id (a string), not '+JSON.stringify(v) );
			let t = world.itemList.find( item => item.id === v );
			return t ? ok(t) : no( 'no thing has the id "'+v+'"' );
		}
	},
	place: {
		ts: 'PlaceId',
		doc: 'A place\'s id: a venue ("garden.4"), a home ("Waller-21") or a spot within one ("innBedroom").',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a place is named by its id (a string), not '+JSON.stringify(v) );
			let place = placeById(world,v);
			return place ? ok(place) : no( 'no place has the id "'+v+'"' );
		}
	},
	located: {
		ts: 'PersonId | ThingId',
		doc: 'A person\'s or a thing\'s id.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a person or thing is named by its id (a string), not '+JSON.stringify(v) );
			let e = personById(world,v) || world.itemList.find( item => item.id === v );
			return e ? ok(e) : no( 'no person or thing has the id "'+v+'"' );
		}
	},
	// Where someone can walk: a place, a person (followed as they move), or a thing (where it lies, or
	// its holder, followed).
	destination: {
		ts: 'PlaceId | PersonId | ThingId',
		doc: 'Where to walk: a place\'s id, or a person\'s or a thing\'s id, to walk to them.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'where to go is an id (a string), not '+JSON.stringify(v) );
			let e = placeById(world,v) || personById(world,v) || world.itemList.find( item => item.id === v );
			return e ? ok(e) : no( 'no place, person or thing has the id "'+v+'"' );
		}
	},
	amount: {
		ts: 'number',
		doc: 'A whole number of measures of salt, 1 or more. Salt is money; the town\'s culture names its measure (Canon.salt: "10 brzany").',
		schema: { type: 'integer', minimum: 1 },
		resolve: (world,v) => Number.isInteger(v) && v >= 1 ? ok(v) : no( 'an amount is a whole number of measures of salt, 1 or more, not '+JSON.stringify(v) )
	},
	text: {
		ts: 'string',
		doc: 'Words, up to 1000 characters.',
		schema: { type: 'string', minLength: 1, maxLength: 1000 },
		resolve: (world,v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 1000 ? ok(v) : no( 'text is a string of 1 to 1000 characters' )
	},
	// A thing, or one a quest makes (its makes lists it) that isn't made yet: has() asks about either,
	// so a quest can wait for the player to hold what it will make. Anything else is refused, typos too.
	thingOrMade: {
		ts: 'ThingId',
		doc: 'A thing\'s id, or the id of one a quest makes (listed in its makes) and hasn\'t made yet.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a thing is named by its id (a string), not '+JSON.stringify(v) );
			let t = world.itemList.find( item => item.id === v );
			if( t ) return ok(t);
			let maker = Object.keys(Quest.Data).find( id => (Quest.Data[id].makes || []).includes(v) );
			return maker ? ok({ notYetMade: v, maker: maker }) : no( 'no thing has the id "'+v+'", and no quest makes it (a quest lists what it makes in makes)' );
		}
	},
	newThing: {
		ts: 'ThingId',
		doc: 'An id no thing has yet: letters and digits, starting with a letter.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' || !/^[A-Za-z][A-Za-z0-9]*$/.test(v) ) return no( 'a new thing\'s id is letters and digits, starting with a letter, not '+JSON.stringify(v) );
			return world.find(v) ? no( 'something already has the id "'+v+'"' ) : ok(v);
		}
	},
	quest: {
		ts: 'QuestId',
		doc: 'A quest\'s id, such as "theKeepersSecret".',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a quest is named by its id (a string), not '+JSON.stringify(v) );
			let run = world.questList.find( r => r.id === v );
			return run ? ok(run) : no( 'no quest has the id "'+v+'"' );
		}
	},
	stage: {
		ts: 'number',
		doc: 'A quest stage\'s number.',
		schema: { type: 'integer', minimum: 0 },
		resolve: (world,v) => Number.isInteger(v) && v >= 0 ? ok(v) : no( 'a stage is a whole number, 0 or more, not '+JSON.stringify(v) )
	},
	difficulty: {
		ts: 'number',
		doc: 'How hard, from 0 (sure to work) to 100 (can\'t work).',
		schema: { type: 'integer', minimum: 0, maximum: 100 },
		resolve: (world,v) => Number.isInteger(v) && v >= 0 && v <= 100 ? ok(v) : no( 'a difficulty is a whole number from 0 to 100, not '+JSON.stringify(v) )
	},
	area: {
		ts: 'AreaId',
		doc: 'An Area\'s id: "town", one of the world\'s places ("ebbingMere"), or a quest\'s new Area ("area8a").',
		schema: { type: 'string' },
		resolve: (world,v) => typeof v === 'string' && world.areaHash[v] ? ok(world.areaHash[v]) : no( 'no Area has the id '+JSON.stringify(v)+' (the Areas: '+Object.keys(world.areaHash).join(', ')+')' )
	},
	// A foe a card put where no one lives yet (world.standInHash), until everyone met there is someone.
	foe: {
		ts: 'FoeId',
		doc: 'A stand-in foe\'s id, such as "f3-evil": one a quest put in an Area where no one lives yet.',
		schema: { type: 'string' },
		resolve: (world,v) => typeof v === 'string' && world.standInHash[v] ? ok(world.standInHash[v]) : no( 'no stand-in foe has the id '+JSON.stringify(v) )
	},
	// Whom a fight is with: a person, or a stand-in foe.
	opponent: {
		ts: 'PersonId | FoeId',
		doc: 'A person\'s id, or a stand-in foe\'s ("f3-evil"): one a quest put where no one lives yet.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'whom to fight is an id (a string), not '+JSON.stringify(v) );
			let e = personById(world,v) || world.standInHash[v];
			return e ? ok(e) : no( 'no person or stand-in foe has the id "'+v+'"' );
		}
	},
	outcome: {
		ts: '\'kill\' | \'subdue\' | \'flee\' | \'lose\'',
		doc: 'How a fight ends, for who: kill, subdue (beat them), flee, or lose. Chosen, until the game has combat (Ken, 12 Dec 2026, d1).',
		schema: { type: 'string', enum: ['kill','subdue','flee','lose'] },
		resolve: (world,v) => ['kill','subdue','flee','lose'].includes(v) ? ok(v) : no( 'a fight ends kill, subdue, flee or lose, not '+JSON.stringify(v) )
	},
	hours: {
		ts: 'number',
		doc: 'Whole hours, 1 to 24.',
		schema: { type: 'integer', minimum: 1, maximum: 24 },
		resolve: (world,v) => Number.isInteger(v) && v >= 1 && v <= 24 ? ok(v) : no( 'hours are a whole number from 1 to 24, not '+JSON.stringify(v) )
	},
	legacy: {
		ts: 'LegacyId',
		doc: 'A Legacy\'s id, such as "airMage" (Canon.legacies).',
		schema: { type: 'string' },
		resolve: (world,v) => typeof v === 'string' && Canon.legacies[v] ? ok(v) : no( 'no Legacy "'+v+'" (they are '+Object.keys(Canon.legacies).join(', ')+')' )
	},
	level: {
		ts: 'number',
		doc: 'A Legacy\'s level, a whole number from 0 (none) up.',
		schema: { type: 'integer', minimum: 0 },
		resolve: (world,v) => Number.isInteger(v) && v >= 0 ? ok(v) : no( 'a level is a whole number, 0 or more, not '+JSON.stringify(v) )
	},
	// A way to get a thing someone has, done rather than said (QuestTypes.routes; Ken, 12 Dec 2026).
	way: {
		ts: 'string',
		doc: 'A way to get a thing someone has, done: buy, bribe, intimidate, service, gift, steal, force, legacy (QuestTypes.routes).',
		schema: { type: 'string' },
		resolve: (world,v) => {
			let ways = Object.keys(QuestTypes.routes).filter( id => QuestTypes.routes[id].item && ['deed','both','legacy'].includes(QuestTypes.routes[id].by) );
			return ways.includes(v) ? ok(v) : no( 'a way is one of '+ways.join(', ')+', not '+JSON.stringify(v) );
		}
	},
	card: {
		ts: 'number',
		doc: 'A quest card\'s number, from 0, in the town\'s cards.',
		schema: { type: 'integer', minimum: 0 },
		resolve: (world,v) => Number.isInteger(v) && world.cards && world.cards[v] ? ok(v) : no( 'no quest card '+JSON.stringify(v) )
	},
	price: {
		ts: 'number',
		doc: 'A whole number of measures of salt, 0 or more: what was agreed.',
		schema: { type: 'integer', minimum: 0 },
		resolve: (world,v) => Number.isInteger(v) && v >= 0 ? ok(v) : no( 'a price is a whole number of measures of salt, 0 or more, not '+JSON.stringify(v) )
	},
	topic: {
		ts: 'string',
		doc: 'A help topic: a verb\'s name, or one of the topics help() lists.',
		schema: { type: 'string' },
		resolve: (world,v) => typeof v === 'string' ? ok(v) : no( 'a topic is a string' )
	}
};

// Types the verbs return, as the typed file spells them.
Verbs.returnTypeHash = {
	Relation: '\'self\' | \'spouse\' | \'mother\' | \'father\' | \'child\' | \'twin\' | \'sibling\' | \'household\' | \'coworker\'',
	GameTime: '{ day: number, hour: number, minute: number }',
	QuestState: '{ stage: number | null, status: \'waiting\' | \'running\' | \'complete\' | \'failed\' }',
	Gender: '\'male\' | \'female\'',
	Skill: '\'unskilled\' | \'skilled\' | \'excellent\' | \'epic\'',
	Mood: '{ mood: number, word: \'miserable\' | \'unhappy\' | \'uneasy\' | \'content\' | \'happy\' | \'cheerful\', needs: { food: number, rest: number, joy: number } }',
	// The activities are routine.js's (it checks this list against its own), plus errand (sent by goTo)
	// and idle (the player, standing).
	Doing: '{ activity: \'sleep\' | \'rise\' | \'eat\' | \'work\' | \'shop\' | \'visit\' | \'drink\' | \'rest\' | \'play\' | \'school\' | \'pray\' | \'beg\' | \'errand\' | \'idle\', at: string | null, until: number | null }'
};

// ---- The verbs -------------------------------------------------------------------------------
// id: { kind, summary, args: [{ id, type, doc, optional }], returns: { ts, doc } (queries),
//       callers, actorAs (the argument an actor fills with itself; false when none is), refuses (the
//       checks, in words, for the typed file), example, check(world,a,caller) -> a refusal or null, run(world,a,caller),
//       rolls (an action that rolls the dice returns what it rolled, which is recorded with it) }

let alive = (p,what) => p.isAlive ? null : p.id+' is dead'+(what ? ', and can\'t '+what : '');
// A new thing, named, carried by holder: its id the stem and the first number free (bought1, bought2...).
function newItem(world,stem,name,holder) {
	let n = 1;
	while( world.find(stem+n) ) n++;
	let item = new Item( stem+n, new Circle( stem+n, holder.circle.x, holder.circle.y, holder.circle.radius ) );
	item.name = name;
	world.itemList.push( item );
	holder.inventory.add( item );
	item.holder = holder;
	return item;
}

Verbs.hash = {

	// -- queries --

	has: {
		kind: 'query',
		summary: 'Whether a person carries a thing. A thing a quest makes (its makes) and hasn\'t made yet is carried by no one.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thingOrMade' } ],
		returns: { ts: 'boolean' },
		callers: ['sim','author','actor'],
		example: 'w.has(\'player\', \'foundersLamp\')',
		run: (world,a) => !a.thing.notYetMade && a.thing.holder === a.who
	},
	salt: {
		kind: 'query',
		summary: 'How much salt a person carries, in whole measures (salt is money; the town names its measure: measure).',
		args: [ { id: 'who', type: 'person' } ],
		returns: { ts: 'number' },
		callers: ['sim','author','actor'],
		example: 'w.salt(\'player\') >= 10',
		run: (world,a) => a.who.salt
	},
	isAt: {
		kind: 'query',
		summary: 'Whether a person or thing is in a place (a carried thing is where its holder is).',
		args: [ { id: 'who', type: 'located' }, { id: 'place', type: 'place' } ],
		returns: { ts: 'boolean' },
		callers: ['sim','author','actor'],
		example: 'w.isAt(\'jagna\', \'innBedroom\')',
		run: (world,a) => isWithin(a.who,a.place)
	},
	whereIs: {
		kind: 'query',
		summary: 'The place a person or thing is in: the smallest one around them, or null when outdoors; for one in an Area beyond town, the Area\'s id.',
		args: [ { id: 'who', type: 'located' } ],
		returns: { ts: 'PlaceId | null' },
		callers: ['sim','author','actor'],
		example: 'w.whereIs(\'jarosz\')',
		run: (world,a) => {
			if( areaOf(a.who) ) return areaOf(a.who);
			let place = placeOf(world,a.who);
			return place ? place.id : null;
		}
	},
	inReach: {
		kind: 'query',
		summary: 'Whether two are close enough to hand something over, open it, or talk: in one place no bigger than a building, or a step apart. Giving, paying, taking, opening, closing, persuading and talking all need it.',
		args: [ { id: 'who', type: 'located' }, { id: 'other', type: 'located' } ],
		returns: { ts: 'boolean' },
		callers: ['sim','author','actor'],
		example: 'w.inReach(\'player\', \'jagna\')',
		run: (world,a) => inReach(world,a.who,a.other)
	},
	isAlive: {
		kind: 'query',
		summary: 'Whether a person is alive.',
		args: [ { id: 'who', type: 'person' } ],
		returns: { ts: 'boolean' },
		callers: ['sim','author','actor'],
		example: 'w.isAlive(\'lutobor\')',
		run: (world,a) => a.who.isAlive
	},
	doing: {
		kind: 'query',
		summary: 'What a person is doing now, and where: by their daily routine (until is the hour it ends), or an errand they were sent on with goTo (until is null: until resume()). On an errand, someone breaks off to eat or sleep when a need runs low (activity eat or sleep, until null), then goes back. at is a place\'s id, or the person or thing they walk to; null when not yet known.',
		args: [ { id: 'who', type: 'person' } ],
		returns: { ts: 'Doing' },
		callers: ['sim','author','actor'],
		refuses: [ 'who is dead' ],
		example: 'w.doing(\'jarosz\')',
		check: (world,a) => alive(a.who,'do anything'),
		run: (world,a) => {
			let p = a.who;
			if( p.destination && p.habit.onBreak ) return { activity: p.habit.onBreak.do, at: p.habit.onBreak.place.id, until: null };	// a break from the errand
			if( p.destination ) return { activity: 'errand', at: p.destination.id, until: null };
			if( p.noHabits ) {
				let place = placeOf(world,p);
				return { activity: 'idle', at: place ? place.id : null, until: null };
			}
			let d = p.habit.doing;	// null before their first step
			if( !d ) {
				let clock = world.clock;
				let now = Routine.at( p, clock.day, clock.hour );
				return { activity: now.pkg.do, at: null, until: now.pkg.to };
			}
			return { activity: d.pkg.do, at: d.place.id, until: d.pkg.to };
		}
	},
	mood: {
		kind: 'query',
		summary: 'How a person feels: their mood (0 to 100, 50 is even) in a word, and their needs (each 0, empty, to 100, full). Thoughts move the mood; low needs bring bad ones.',
		args: [ { id: 'who', type: 'person' } ],
		returns: { ts: 'Mood' },
		callers: ['sim','author','actor'],
		refuses: [ 'who is dead' ],
		example: 'w.mood(\'jarosz\').word === \'miserable\'',
		check: (world,a) => alive(a.who,'feel anything'),
		run: (world,a) => ({ mood: a.who.mind.mood, word: a.who.mind.moodWord, needs: Object.assign( {}, a.who.mind.needs ) })
	},
	job: {
		kind: 'query',
		summary: 'A person\'s job, in words: "farmer", "farm hand", "priest"; a minor\'s is "baby" (under 2), "toddler" (2 and 3), "child" (to 12) or "teen".',
		args: [ { id: 'who', type: 'person' } ],
		returns: { ts: 'string' },
		callers: ['sim','author','actor'],
		example: 'w.job(\'jagna\') === \'farm hand\'',
		run: (world,a) => a.who.text.job
	},
	measure: {
		kind: 'query',
		summary: 'An amount of salt, as it is said: "1 salt", "10 salt". Use it in any line that names a price.',
		args: [ { id: 'amount', type: 'amount' } ],
		returns: { ts: 'string' },
		callers: ['sim','author','actor'],
		example: 'w.measure(10)',
		run: (world,a) => Canon.salt(a.amount)
	},
	name: {
		kind: 'query',
		summary: 'A person\'s full name, as people say it: "Jagna Waller".',
		args: [ { id: 'who', type: 'person' } ],
		returns: { ts: 'string' },
		callers: ['sim','author','actor'],
		example: 'w.name(\'jagna\')',
		run: (world,a) => String.capitalize(a.who.text.nameFull)
	},
	age: {
		kind: 'query',
		summary: 'A person\'s age in years.',
		args: [ { id: 'who', type: 'person' } ],
		returns: { ts: 'number' },
		callers: ['sim','author','actor'],
		example: 'w.age(\'jagna\') >= 18',
		run: (world,a) => a.who.age
	},
	gender: {
		kind: 'query',
		summary: 'A person\'s gender.',
		args: [ { id: 'who', type: 'person' } ],
		returns: { ts: 'Gender' },
		callers: ['sim','author','actor'],
		example: 'w.gender(\'jagna\') === \'female\'',
		run: (world,a) => a.who.text.gender
	},
	skill: {
		kind: 'query',
		summary: 'How good a person is at their job.',
		args: [ { id: 'who', type: 'person' } ],
		returns: { ts: 'Skill' },
		callers: ['sim','author','actor'],
		refuses: [ 'who is a child, or has no trade' ],
		example: 'w.skill(\'dobromir\') === \'excellent\'',
		check: (world,a) => a.who.isMinor || !a.who.jobType || a.who.jobType.isChild ? a.who.id+' has no trade' : null,
		run: (world,a) => a.who.text.skillLevel
	},
	isOpen: {
		kind: 'query',
		summary: 'Whether a door, chest or the like is open.',
		args: [ { id: 'thing', type: 'thing' } ],
		returns: { ts: 'boolean' },
		callers: ['sim','author','actor'],
		refuses: [ 'the thing doesn\'t open' ],
		example: 'w.isOpen(\'jagnasRoomDoor\')',
		check: (world,a) => a.thing.isOpen === null ? a.thing.id+' doesn\'t open or close' : null,
		run: (world,a) => a.thing.isOpen
	},
	quest: {
		kind: 'query',
		summary: 'Where a quest stands: its stage (null until it starts) and whether it is waiting to start, running, complete or failed.',
		args: [ { id: 'quest', type: 'quest' } ],
		returns: { ts: 'QuestState' },
		callers: ['sim','author','actor'],
		example: 'w.quest(\'aRingInTheWrongPocket\').status === \'complete\'',
		run: (world,a) => ({ stage: a.quest.stage, status: a.quest.status })
	},
	relation: {
		kind: 'query',
		summary: 'What `other` is to `who`: "mother" means other is who\'s mother. Family first, then the home and the workplace they share; null for none.',
		args: [ { id: 'who', type: 'person' }, { id: 'other', type: 'person' } ],
		returns: { ts: 'Relation | null' },
		callers: ['sim','author','actor'],
		example: 'w.relation(\'player\', \'jagna\')',
		run: (world,a) => {
			let p = a.who;
			let o = a.other;
			if( p === o ) return 'self';
			if( p.spouse === o ) return 'spouse';
			if( p.mother === o ) return 'mother';
			if( p.father === o ) return 'father';
			if( o.mother === p || o.father === p ) return 'child';
			if( p.isTwin && p.twinList.includes(o) ) return 'twin';
			if( p.isSiblingOf(o) ) return 'sibling';
			if( p.household && p.household === o.household ) return 'household';
			if( p.venue && p.venue === o.venue ) return 'coworker';
			return null;
		}
	},
	time: {
		kind: 'query',
		summary: 'The game\'s day (from 0) and time of day.',
		args: [],
		returns: { ts: 'GameTime' },
		callers: ['sim','author','actor'],
		example: 'w.time().hour >= 20',
		run: (world) => {
			let clock = world.clock;
			return { day: clock.day, hour: clock.hour, minute: clock.minute };
		}
	},
	help: {
		kind: 'query',
		summary: 'The manual: help() lists its topics, help(\'verbs\') every verb, help(\'give\') one verb in full.',
		args: [ { id: 'topic', type: 'topic', optional: true } ],
		returns: { ts: 'string' },
		callers: ['sim','author','actor'],
		refuses: [ 'there is no such topic' ],
		example: 'w.help(\'give\')',
		check: (world,a,caller) => a.topic === undefined || Verbs.helpText(a.topic,caller.role) !== null ? null : 'there is no help topic "'+a.topic+'"; help() lists them',
		run: (world,a,caller) => Verbs.helpText(a.topic === undefined ? 'topics' : a.topic, caller.role)
	},

	legacyLevel: {
		kind: 'query',
		summary: 'The level of one of the traveller\'s Legacies: 0 when they haven\'t it, else 1 and up.',
		args: [ { id: 'who', type: 'person' }, { id: 'legacy', type: 'legacy' } ],
		returns: { ts: 'number' },
		callers: ['sim','author','actor'],
		example: 'w.legacyLevel(\'player\', \'airMage\') >= 1',
		run: (world,a) => a.who === world.player ? (world.playerRecord.legacies[a.legacy] || 0) : 0	// only the traveller has Legacies, for now
	},

	// -- actions --

	give: {
		kind: 'action',
		summary: 'Hand a thing you carry to someone.',
		args: [ { id: 'from', type: 'person' }, { id: 'to', type: 'person' }, { id: 'thing', type: 'thing' } ],
		callers: ['sim','author','actor'],
		actorAs: 'from',
		refuses: [ 'either is dead', 'from and to are the same person', 'from doesn\'t carry the thing', 'to is out of from\'s reach (inReach)' ],
		example: 'w.give(\'jagna\', \'player\', \'foundersLamp\')',
		check: (world,a) => alive(a.from,'give') || alive(a.to,'take anything') ||
			(a.from === a.to ? a.from.id+' already has it' : null) ||
			(a.thing.holder !== a.from ? a.from.id+' doesn\'t carry '+a.thing.id+(a.thing.holder ? ' ('+a.thing.holder.id+' does)' : '') : null) ||
			reach(world,a.from,a.to),
		run: (world,a,caller) => {
			a.from.inventory.remove( t => t === a.thing );
			a.to.inventory.add( a.thing );
			a.thing.holder = a.to;
			if( a.from === world.player && !caller.quest && !caller.trade ) Influence.gift(world,a.to.id,a.thing.id);	// outside a quest or a trade (tools/play.js), a gift (influence.js)
		}
	},
	pay: {
		kind: 'action',
		summary: 'Give someone salt (money).',
		args: [ { id: 'from', type: 'person' }, { id: 'to', type: 'person' }, { id: 'amount', type: 'amount' } ],
		callers: ['sim','author','actor'],
		actorAs: 'from',
		refuses: [ 'either is dead', 'from and to are the same person', 'from carries less salt than the amount', 'to is out of from\'s reach (inReach)' ],
		example: 'w.pay(\'player\', \'jagna\', 10)',
		check: (world,a) => alive(a.from,'pay') || alive(a.to,'be paid') ||
			(a.from === a.to ? 'paying oneself does nothing' : null) ||
			(a.from.salt < a.amount ? a.from.id+' carries '+Canon.salt(a.from.salt)+', not '+Canon.salt(a.amount) : null) ||
			reach(world,a.from,a.to),
		run: (world,a,caller) => {
			a.from.salt -= a.amount;
			a.to.salt += a.amount;
			if( a.from === world.player && !caller.quest && !caller.trade ) Influence.gift(world,a.to.id,Canon.salt(a.amount));	// outside a quest or a trade (tools/play.js), a gift (influence.js)
		}
	},
	take: {
		kind: 'action',
		summary: 'Pick up a thing no one carries.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thing' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'someone carries the thing (to get it from them, they give it)', 'the thing is out of reach (inReach)' ],
		example: 'w.take(\'player\', \'dobromirRing\')',
		check: (world,a) => alive(a.who,'take anything') ||
			(a.thing.holder ? a.thing.holder.id+' carries '+a.thing.id+': only they can give it' : null) ||
			reach(world,a.who,a.thing),
		run: (world,a) => {
			a.who.inventory.add( a.thing );
			a.thing.holder = a.who;
		}
	},
	drop: {
		kind: 'action',
		summary: 'Put down a thing you carry, where you stand.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thing' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who doesn\'t carry the thing' ],
		example: 'w.drop(\'player\', \'foundersLamp\')',
		check: (world,a) => alive(a.who,'drop anything') ||
			(a.thing.holder !== a.who ? a.who.id+' doesn\'t carry '+a.thing.id : null),
		run: (world,a) => {
			let at = a.who.circle;
			a.who.inventory.remove( t => t === a.thing );
			a.thing.holder = null;
			a.thing.area = a.who.area || null;	// in an Area beyond town, it lies there (tools/play.js)
			a.thing.circle = a.thing.area ? null : new Circle( a.thing.id, at.x, at.y, at.radius );
		}
	},
	goTo: {
		kind: 'action',
		summary: 'Walk to a place, a person or a thing, and stay there, instead of the daily routine, until resume(). A person is followed as they walk; so is a carried thing\'s holder.',
		args: [ { id: 'who', type: 'person' }, { id: 'to', type: 'destination' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who is the player, and the caller isn\'t (the player moves themselves)', 'to is who', 'to is dead' ],
		example: 'w.goTo(\'jagna\', \'innBedroom\')',
		check: (world,a,caller) => alive(a.who,'walk') ||
			(a.who === world.player && !(caller.role === 'actor' && caller.person === world.player.id) ? 'the player moves themselves' : null) ||
			(a.to === a.who ? a.who.id+' is already with themselves' : null) ||
			(a.to.isAlive === false ? a.to.id+' is dead; go to where they lie by place' : null),
		run: (world,a) => {
			// The same circle object as the person's, or the holder's: so the walk follows them.
			a.who.destination = a.to.holder ? a.to.holder.circle : a.to.circle;
		}
	},
	resume: {
		kind: 'action',
		summary: 'Go back to the daily routine after goTo() or follow(); one following the traveller beyond town goes home.',
		args: [ { id: 'who', type: 'person' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who is already following their routine' ],
		example: 'w.resume(\'jagna\')',
		check: (world,a) => alive(a.who) || (a.who.destination || a.who.following ? null : a.who.id+' is already following their routine'),
		run: (world,a) => {
			a.who.destination = null;
			a.who.following = null;
			a.who.area = null;	// home at once, for now: the sim has no journeys but the traveller's
		}
	},
	open: {
		kind: 'action',
		summary: 'Open a door, chest or the like.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thing' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'the thing doesn\'t open', 'it is open already', 'the thing is out of reach (inReach)' ],
		example: 'w.open(\'player\', \'jagnasRoomDoor\')',
		check: (world,a) => alive(a.who,'open anything') ||
			(a.thing.isOpen === null ? a.thing.id+' doesn\'t open or close' : a.thing.isOpen ? a.thing.id+' is open already' : null) ||
			reach(world,a.who,a.thing),
		run: (world,a) => {
			a.thing.isOpen = true;
		}
	},
	close: {
		kind: 'action',
		summary: 'Close a door, chest or the like.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thing' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'the thing doesn\'t close', 'it is closed already', 'the thing is out of reach (inReach)' ],
		example: 'w.close(\'player\', \'jagnasRoomDoor\')',
		check: (world,a) => alive(a.who,'close anything') ||
			(a.thing.isOpen === null ? a.thing.id+' doesn\'t open or close' : !a.thing.isOpen ? a.thing.id+' is closed already' : null) ||
			reach(world,a.who,a.thing),
		run: (world,a) => {
			a.thing.isOpen = false;
		}
	},
	persuade: {
		kind: 'action',
		summary: 'Try to talk someone round: the sim rolls, and returns whether it worked. It works (100 - difficulty + standing) times in 100, where standing is how the target stands toward the player (influence.js: their feeling, and a word from those they trust); others persuade at (100 - difficulty). A player who fails is after the target from then on (an aim).',
		args: [ { id: 'who', type: 'person' }, { id: 'target', type: 'person' }, { id: 'difficulty', type: 'difficulty' } ],
		returns: { ts: 'boolean' },
		rolls: true,
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'either is dead', 'who and target are the same person', 'target is out of who\'s reach (inReach)' ],
		example: 'w.persuade(\'player\', \'jarosz\', 50)',
		check: (world,a) => alive(a.who,'persuade anyone') || alive(a.target,'be persuaded') ||
			(a.who === a.target ? 'persuading oneself does nothing' : null) ||
			reach(world,a.who,a.target),
		run: (world,a) => {
			let isPlayer = a.who === world.player;
			let standing = isPlayer ? Influence.standing(world,a.target.id).total : 0;
			let ok = Math.rng()*100 >= a.difficulty - standing;
			if( !ok && isPlayer ) Influence.failedPersuade(world,a.target.id);
			return ok;
		}
	},
	follow: {
		kind: 'action',
		summary: 'Go along with the traveller: where they travel, who goes too, until resume().',
		args: [ { id: 'who', type: 'person' }, { id: 'leader', type: 'person' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'either is dead', 'leader isn\'t the traveller (only the traveller is followed, for now)', 'who is the traveller', 'who isn\'t of the town (for now)', 'who already follows them', 'leader is out of who\'s reach (inReach)' ],
		example: 'w.follow(\'jagna\', \'player\')',
		check: (world,a) => alive(a.who,'go anywhere') || alive(a.leader,'lead') ||
			(a.leader !== world.player ? 'only the traveller is followed, for now' : null) ||
			(a.who === world.player ? 'the traveller leads' : null) ||
			(a.who.community !== world.town ? a.who.id+' isn\'t of the town: only townsfolk follow, for now' : null) ||
			(a.who.following === a.leader.id ? a.who.id+' already follows '+a.leader.id : null) ||
			reach(world,a.who,a.leader),
		run: (world,a) => {
			a.who.following = a.leader.id;
		}
	},
	wait: {
		kind: 'action',
		summary: 'Let time pass, in hours: the traveller waits, and the world goes on.',
		args: [ { id: 'hours', type: 'hours' } ],
		callers: ['sim','author','actor'],
		actorAs: false,	// the check reads the caller: only the traveller waits
		refuses: [ 'an actor other than the traveller (only the traveller makes time pass)' ],
		example: 'w.wait(2)',
		check: (world,a,caller) => caller.role === 'actor' && caller.person !== world.player.id ? 'only the traveller makes time pass' : null,
		run: (world,a) => {
			world.sim.advance(a.hours);
		}
	},
	travel: {
		kind: 'action',
		summary: 'The traveller goes to an Area, and those following them go too; the journey takes hours (2 within a region, 8 to another). A settlement there is built when first come to.',
		args: [ { id: 'who', type: 'person' }, { id: 'to', type: 'area' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who isn\'t the traveller (others follow them)', 'who is there already', 'the settlement there isn\'t built and its culture has no kit yet (tools/kit.js needKit writes it)' ],
		example: 'w.travel(\'player\', \'area8a\')',
		check: (world,a) => alive(a.who,'travel') ||
			(a.who !== world.player ? 'only the traveller travels; others follow them (follow)' : null) ||
			(world.currentArea === a.to.id ? 'already at '+a.to.name : null) ||
			(a.to.settlement && !world.communityHash[a.to.id] && !Canon.World.kits[a.to.settlement.culture] ? a.to.name+' is held by '+a.to.settlement.culture+', who have no kit yet: tools/kit.js needKit writes it first' : null),
		run: (world,a) => {
			world.sim.travel(a.to.id);
		}
	},
	fight: {
		kind: 'action',
		summary: 'Fight someone, or a foe a quest put where no one lives yet; outcome says how it ends (chosen, until the game has combat). Killed, a person is dead (raise() brings them back); a foe killed or subdued is beaten.',
		args: [ { id: 'who', type: 'person' }, { id: 'target', type: 'opponent' }, { id: 'outcome', type: 'outcome' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'either is dead, or the foe is beaten', 'who is the target', 'the target is out of who\'s reach (inReach; a foe, in another Area)', 'kill, and the target is plot: a quest needs them (World.plot)' ],
		example: 'w.fight(\'player\', \'jarosz\', \'subdue\')',
		check: (world,a) => alive(a.who,'fight') || (a.target.role ? (a.target.beaten ? 'the '+a.target.role+' is beaten already' : null) : alive(a.target,'be fought')) ||
			(a.target === a.who ? 'fighting oneself' : null) ||
			(a.target.role ? (areaOf(a.who) !== a.target.at ? 'the '+a.target.role+' is in '+a.target.at+', not here' : null) : reach(world,a.who,a.target)) ||
			(a.outcome === 'kill' && !a.target.role && world.plot().get(a.target.id) ? a.target.id+' is plot, and can\'t be killed while '+world.plot().get(a.target.id) : null),
		run: (world,a) => {
			if( a.target.role ) { if( a.outcome === 'kill' || a.outcome === 'subdue' ) a.target.beaten = true; return; }
			if( a.outcome === 'kill' ) world.kill( a.target.id, 'killed by '+a.who.id );
		}
	},
	raise: {
		kind: 'action',
		summary: 'Bring someone dead back to life, with their household, work, kin and mind (Ken, 12 Dec 2026: "we might raise them at any moment!").',
		args: [ { id: 'who', type: 'person' } ],
		callers: ['sim','author'],
		refuses: [ 'who isn\'t dead' ],
		example: 'w.raise(\'jarosz\')',
		check: (world,a) => a.who.isAlive ? a.who.id+' isn\'t dead' : null,
		run: (world,a) => {
			world.raise(a.who.id);
		}
	},
	acquire: {
		kind: 'action',
		summary: 'Get a thing someone has, by a way done rather than said (buy, bribe, steal, force...): it works, as chosen (Ken, 12 Dec 2026, d1). Someone of the world hands it over; from the outsider it lies with beyond town, it is taken.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thing' }, { id: 'how', type: 'way' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who has it already', 'no one has it (take it)', 'its holder is dead', 'it is out of who\'s reach (inReach)' ],
		example: 'w.acquire(\'player\', \'t1a\', \'buy\')',
		check: (world,a) => alive(a.who,'get anything') ||
			(a.thing.holder === a.who ? a.who.id+' has '+a.thing.id+' already' : null) ||
			(!a.thing.holder && !a.thing.withRole ? 'no one has '+a.thing.id+': take it' : null) ||
			(a.thing.holder ? alive(a.thing.holder,'hand it over') || reach(world,a.who,a.thing.holder) : reach(world,a.who,a.thing)),
		run: (world,a) => {
			if( a.thing.holder ) a.thing.holder.inventory.remove( t => t === a.thing );
			else a.thing.withRole = null;
			a.who.inventory.add( a.thing );
			a.thing.holder = a.who;
			a.thing.area = null;
		}
	},
	trade: {
		kind: 'action',
		summary: 'A trade agreed: who buys something partner makes for the price (it is made), or sells with a thing they carry for it. No gift: salt and thing change hands.',
		args: [ { id: 'who', type: 'person' }, { id: 'partner', type: 'person' }, { id: 'price', type: 'price' }, { id: 'buy', type: 'text', optional: true }, { id: 'sell', type: 'thing', optional: true } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'either is dead', 'who trades with themselves', 'neither or both of buy and sell', 'the buyer carries less salt than the price', 'who doesn\'t carry what they sell', 'partner is out of who\'s reach (inReach)' ],
		example: 'w.trade(\'player\', \'Rudó.blacksmith.w\', 4, \'a crowbar\')',
		check: (world,a) => alive(a.who,'trade') || alive(a.partner,'trade') ||
			(a.who === a.partner ? 'trading with oneself' : null) ||
			(!a.buy === !a.sell ? 'a trade buys (buy: what) or sells (sell: a thing carried): one of them' : null) ||
			(a.buy && a.who.salt < a.price ? a.who.id+' carries '+Canon.salt(a.who.salt)+', not '+Canon.salt(a.price) : null) ||
			(a.sell && a.sell.holder !== a.who ? a.who.id+' doesn\'t carry '+a.sell.id : null) ||
			(a.sell && a.partner.salt < a.price ? a.partner.id+' carries '+Canon.salt(a.partner.salt)+', not '+Canon.salt(a.price) : null) ||
			reach(world,a.who,a.partner),
		run: (world,a) => {
			let [buyer,seller] = a.buy ? [a.who,a.partner] : [a.partner,a.who];
			buyer.salt -= a.price;
			seller.salt += a.price;
			let thing = a.sell || newItem(world,'bought',a.buy,seller);
			seller.inventory.remove( t => t === thing );
			buyer.inventory.add( thing );
			thing.holder = buyer;
		}
	},
	craft: {
		kind: 'action',
		summary: 'Make a thing of your own work, at once, into your hands (a stand-in until making takes time at a workplace: the Activities kit). thing is its new id; name, what it is called.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'newThing' }, { id: 'name', type: 'text' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'something already has the id' ],
		example: 'w.craft(\'Rudó.blacksmith.w\', \'crowbar\', \'an iron crowbar\')',
		check: (world,a) => alive(a.who,'make anything'),
		run: (world,a) => {
			let item = new Item( a.thing, new Circle( a.thing, a.who.circle.x, a.who.circle.y, a.who.circle.radius ) );
			item.name = a.name;
			world.itemList.push( item );
			a.who.inventory.add( item );
			item.holder = a.who;
		}
	},
	gainLegacy: {
		kind: 'action',
		summary: 'The traveller takes up a Legacy, at its first level.',
		args: [ { id: 'who', type: 'person' }, { id: 'legacy', type: 'legacy' } ],
		callers: ['sim','author'],
		refuses: [ 'who isn\'t the traveller (only the traveller has Legacies, for now)', 'they have it already' ],
		example: 'w.gainLegacy(\'player\', \'airMage\')',
		check: (world,a) => (a.who !== world.player ? 'only the traveller has Legacies, for now' : null) ||
			(world.playerRecord.legacies[a.legacy] ? 'the traveller is already '+a.legacy+' (level '+world.playerRecord.legacies[a.legacy]+')' : null),
		run: (world,a) => {
			world.playerRecord.legacies[a.legacy] = 1;
		}
	},
	setLegacyLevel: {
		kind: 'action',
		summary: 'For a test: set one of the traveller\'s Legacies to a level; 0 takes it away.',
		args: [ { id: 'who', type: 'person' }, { id: 'legacy', type: 'legacy' }, { id: 'level', type: 'level' } ],
		callers: ['test'],
		example: 'w.setLegacyLevel(\'player\', \'airMage\', 3)',
		run: (world,a) => {
			if( a.who !== world.player ) throw new Error( 'setLegacyLevel: only the traveller has Legacies, for now, not '+a.who.id );
			if( a.level ) world.playerRecord.legacies[a.legacy] = a.level;
			else delete world.playerRecord.legacies[a.legacy];
		}
	},
	markQuestDone: {
		kind: 'action',
		summary: 'For a test: mark a quest card done, or not done again (it lifts its plot armour).',
		args: [ { id: 'card', type: 'card' } ],
		callers: ['test'],
		example: 'w.markQuestDone(0)',
		run: (world,a) => {
			world.questsDone = world.questsDone.includes(a.card) ? world.questsDone.filter( x => x !== a.card ) : world.questsDone.concat([a.card]);
		}
	},
	make: {
		kind: 'action',
		summary: 'Make a new thing, carried by someone, or lying in an Area beyond town: what a quest needs that the world doesn\'t have. name is what it is called, when its id won\'t do.',
		args: [ { id: 'thing', type: 'newThing' }, { id: 'holder', type: 'person', optional: true }, { id: 'name', type: 'text', optional: true }, { id: 'area', type: 'text', optional: true } ],
		callers: ['sim','author'],
		refuses: [ 'something already has the id', 'neither or both of holder and area', 'the holder is dead', 'a quest makes a thing its makes doesn\'t list' ],
		example: 'w.make(\'smokedEel\', \'Dawson.child.Q\')',
		check: (world,a,caller) => (!a.holder === !a.area ? 'a new thing is carried by someone (holder) or lies in an Area beyond town (area): one of them' : null) ||
			(a.holder ? alive(a.holder,'carry it') : null) ||
			(caller.quest && !(Quest.Data[caller.quest].makes || []).includes(a.thing) ? 'quest '+caller.quest+' makes "'+a.thing+'" without listing it: add makes: [\''+a.thing+'\'] to the quest' : null),
		run: (world,a) => {
			let at = a.holder ? a.holder.circle : null;
			let item = new Item( a.thing, at ? new Circle( a.thing, at.x, at.y, at.radius ) : null );
			item.name = a.name || null;
			world.itemList.push( item );
			if( a.area ) { item.area = a.area; return; }
			a.holder.inventory.add( item );
			item.holder = a.holder;
		}
	},
	setStage: {
		kind: 'action',
		summary: 'Move a quest on to a stage. Stages stick: a quest never goes back.',
		args: [ { id: 'quest', type: 'quest' }, { id: 'stage', type: 'stage' } ],
		callers: ['sim','author','actor'],
		actorAs: false,	// no argument is the actor: the check reads the caller (setBy)
		refuses: [ 'the quest isn\'t running', 'it has no such stage', 'it is at or past that stage', 'the stage\'s when doesn\'t hold', 'an actor sets only the stages that list one of its aliases in setBy' ],
		example: 'w.setStage(\'theKeepersSecret\', 10)',
		check: (world,a,caller) => Quest.canSetStage(world,a.quest,a.stage,caller),
		run: (world,a,caller) => {
			Quest.setStage(world,a.quest,a.stage,caller);
		}
	},
	say: {
		kind: 'action',
		summary: 'Say something aloud, to someone or to whoever hears.',
		args: [ { id: 'who', type: 'person' }, { id: 'text', type: 'text' }, { id: 'to', type: 'person', optional: true } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who or to is dead', 'to is who' ],
		example: 'w.say(\'jagna\', \'Welcome to the Pod Stropnikiem.\', \'player\')',
		check: (world,a) => alive(a.who,'speak') || (a.to && alive(a.to,'hear')) || (a.to === a.who ? 'talking to oneself: leave out to' : null),
		run: (world,a) => {
			world.events.emit( 'said', { who: a.who.id, to: a.to ? a.to.id : null, text: a.text } );
		}
	}
};

// ---- Checking the table itself, once, as the module loads ------------------------------------

Object.entries(Verbs.hash).forEach( ([id,verb]) => {
	verb.id = id;
	let where = 'Verbs.hash.'+id;
	console.assert( ['query','action'].includes(verb.kind), where+': kind is query or action' );
	console.assert( typeof verb.summary === 'string' && verb.summary, where+' needs a summary' );
	console.assert( Array.isArray(verb.args), where+' needs args (an array)' );
	verb.args.forEach( arg => {
		console.assert( typeof arg.id === 'string' && Verbs.typeHash[arg.type], where+': argument '+JSON.stringify(arg)+' needs an id and a type from Verbs.typeHash' );
	});
	console.assert( verb.kind !== 'query' || verb.returns, where+': a query says what it returns' );
	console.assert( verb.kind !== 'action' || !verb.returns === !verb.rolls, where+': an action returns nothing (it is recorded instead), unless it rolls: then it returns the roll' );
	console.assert( Array.isArray(verb.callers) && verb.callers.every( r => Verbs.callerRoleList.includes(r) ), where+': callers come from '+Verbs.callerRoleList.join(', ') );
	console.assert( !verb.actorAs || verb.args.find( arg => arg.id === verb.actorAs && arg.type === 'person' ), where+': actorAs names a person argument' );
	console.assert( !verb.callers.includes('actor') || verb.kind === 'query' || verb.actorAs !== undefined, where+': an action an actor may call says which argument is the actor (actorAs), or false when none is and its check looks at the caller' );
	console.assert( !verb.check || typeof verb.check === 'function', where+': check is a function' );
	console.assert( !verb.check || Array.isArray(verb.refuses), where+': a verb with a check lists what it refuses, in words (refuses)' );
	console.assert( typeof verb.run === 'function', where+' needs run' );
	console.assert( typeof verb.example === 'string', where+' needs an example' );
});

// ---- Calling ---------------------------------------------------------------------------------

// The arguments a caller passes: an actor doesn't pass itself.
function argsFor(verb,role) {
	return role === 'actor' && verb.actorAs ? verb.args.filter( arg => arg.id !== verb.actorAs ) : verb.args;
}

function record(world,caller,verbId,args,refused,result) {
	let clock = world.clock;
	let by = caller.role === 'actor' ? caller.person : caller.quest ? 'quest:'+caller.quest : caller.role;
	let entry = { time: clock.time, by: by, verb: verbId, args: args && typeof args === 'object' ? Object.assign( Array.isArray(args) ? [] : {}, args ) : args };
	if( refused ) entry.refused = refused;
	if( result !== undefined ) entry.result = result;
	world.verbLog.push(entry);
}

// Everything but the effect: the verb, its arguments resolved, and its check. Returns
// { verb, a } or { refused }. args is an object of the verb's arguments by name.
function prepare(world,verbId,args,caller) {
	assertCaller(caller);
	console.assert( world && world.clock, 'Verbs: needs the world (a Sim\'s: world.clock)' );
	let verb = Verbs.hash[verbId];
	if( !verb ) return { refused: 'there is no verb "'+verbId+'"; help(\'verbs\') lists them' };
	if( !verb.callers.includes(caller.role) && caller.role !== 'test' ) return { verb, refused: verbId+' is not a verb for '+(caller.role === 'actor' ? 'an actor' : 'the '+caller.role) };
	if( args === null || typeof args !== 'object' || Array.isArray(args) ) return { verb, refused: verbId+' takes its arguments by name, as an object' };
	let given = Object.assign( {}, args );
	if( caller.role === 'actor' && verb.actorAs ) {
		if( given[verb.actorAs] !== undefined && given[verb.actorAs] !== caller.person ) {
			return { verb, refused: 'you can only '+verbId+' as yourself' };
		}
		given[verb.actorAs] = caller.person;
	}
	for( let key in given ) {
		if( !verb.args.find( arg => arg.id === key ) ) {
			return { verb, refused: verbId+' takes '+(argsFor(verb,caller.role).map( arg => arg.id ).join(', ') || 'nothing')+'; not "'+key+'"' };
		}
	}
	let a = {};
	for( let arg of verb.args ) {
		let value = given[arg.id];
		if( value === undefined ) {
			if( arg.optional ) continue;
			return { verb, refused: verbId+' needs '+arg.id+' ('+Verbs.typeHash[arg.type].ts+')' };
		}
		let r = Verbs.typeHash[arg.type].resolve(world,value);
		if( r.refused ) return { verb, refused: verbId+': '+arg.id+': '+r.refused };
		a[arg.id] = r.value;
	}
	let refused = verb.check && caller.role !== 'test' ? verb.check(world,a,caller) : null;	// a test's verb happens unilaterally
	if( refused ) return { verb, refused: verbId+': '+refused };
	return { verb, a };
}

// A call as a tool makes it: the result, or the refusal as data. Never throws for a refusal; a bug
// in a verb still throws.
Verbs.call = function(world,verbId,args,caller) {
	let p = prepare(world,verbId,args,caller);
	let isAction = p.verb && p.verb.kind === 'action';
	if( p.refused ) {
		record(world,caller,verbId,args,p.refused);
		return { ok: false, refused: p.refused };
	}
	let value = p.verb.run(world,p.a,caller);
	if( isAction ) {
		console.assert( (value === undefined) === !p.verb.rolls, 'Verbs: the action '+verbId+(p.verb.rolls ? ' rolls, and must return the roll' : ' returned a value; actions return nothing') );
		record(world,caller,verbId,args,null,value);
	}
	return { ok: true, value: value };
};

// Whether the call would be allowed, without doing it: null, or the refusal.
Verbs.can = function(world,verbId,args,caller) {
	return prepare(world,verbId,args,caller).refused || null;
};

// The JS handle: each verb a method taking its arguments in order (an actor's without itself).
// world.verbs is the sim's; world.verbsFor(caller) anyone's.
// queriesOnly: a handle for conditions (a quest's when and if), which may ask but not act.
class VerbHandle {
	constructor(world,caller,queriesOnly=false) {
		assertCaller(caller);
		this.world = world;
		this.caller = caller;
		this.queriesOnly = queriesOnly;
	}
}
Object.values(Verbs.hash).forEach( verb => {
	VerbHandle.prototype[verb.id] = function(...values) {
		if( this.queriesOnly && verb.kind === 'action' ) {
			throw new Error( verb.id+' is an action, and a condition only asks (has, isAt, quest...): act in a do instead' );
		}
		let names = argsFor(verb,this.caller.role);
		if( values.length > names.length ) {
			throw new VerbRefused( verb.id, verb.id+' takes '+names.length+' arguments ('+names.map( arg => arg.id ).join(', ')+'), not '+values.length );
		}
		let args = {};
		values.forEach( (v,i) => { if( v !== undefined ) args[names[i].id] = v; } );
		let r = Verbs.call(this.world,verb.id,args,this.caller);
		if( !r.ok ) throw new VerbRefused(verb.id,r.refused);
		return r.value;
	};
});

// ---- The typed file, the tool schemas and the manual -----------------------------------------

function signature(verb,role) {
	let params = argsFor(verb,role).map( arg => arg.id+(arg.optional ? '?' : '')+': '+Verbs.typeHash[arg.type].ts );
	return verb.id+'('+params.join(', ')+'): '+(verb.returns ? verb.returns.ts : 'void');
}
function verbsFor(role) {
	return Object.values(Verbs.hash).filter( verb => verb.callers.includes(role) );
}
function exampleFor(verb,role) {
	if( role !== 'actor' ) return verb.example;
	// An actor calls a tool, not w; and leaves itself out: the example's first argument is the actor's
	// (actorAs is first in every verb so far).
	let example = verb.example.replace( /^w\./, '' );
	if( !verb.actorAs ) return example;
	console.assert( verb.args[0].id === verb.actorAs, 'Verbs: '+verb.id+'\'s actor example assumes actorAs is its first argument' );
	return example.replace( /\(\s*'[^']*'\s*,?\s*/, '(' );
}

// The id types (PersonId...), each once: the first type that spells it says what it is.
function idTypes() {
	let seen = {};
	return Object.values(Verbs.typeHash).filter( t => {
		if( !/Id/.test(t.ts) || t.ts.includes('|') || seen[t.ts] ) return false;
		seen[t.ts] = true;
		return true;
	});
}

// verbs.d.ts for one kind of caller: what the models read.
Verbs.declarations = function(role) {
	console.assert( Verbs.callerRoleList.includes(role), 'Verbs.declarations: role is one of '+Verbs.callerRoleList.join(', ') );
	let lines = [];
	let push = (...s) => lines.push(...s);
	push(
		'// community\'s verbs, for the '+role+'. Generated from verbs.js by node tools/verbs.js: don\'t edit.',
		'// Every way to read or change the world is one of these. Queries read and change nothing; actions',
		'// change the world, and each is recorded.',
		role === 'actor'
			? '// You call them as tools, as yourself: you never name yourself. A refused call returns the reason,\n// and changes nothing.'
			: '// Call them on the world handle w: w.give(\'jagna\', \'player\', \'foundersLamp\'). A refused call throws\n// VerbRefused with the reason, and changes nothing.',
		''
	);
	idTypes().forEach( t => push( '/** '+t.doc+' */', 'type '+t.ts+' = string;' ) );
	Object.entries(Verbs.returnTypeHash).forEach( ([name,ts]) => push( 'type '+name+' = '+ts+';' ) );
	push( '', 'interface World {' );
	['query','action'].forEach( kind => {
		push( '', '    // ---- '+(kind === 'query' ? 'Queries: read the world, change nothing' : 'Actions: change the world, each one recorded')+' ----' );
		verbsFor(role).filter( verb => verb.kind === kind ).forEach( verb => {
			push( '', '    /**', '     * '+verb.summary );
			// Only arguments with something to say: the types and names say the rest, and every line costs tokens.
			argsFor(verb,role).filter( arg => arg.doc ).forEach( arg => push( '     * @param '+arg.id+' '+arg.doc ) );
			if( role === 'actor' && verb.actorAs ) push( '     * You are '+verb.actorAs+'.' );
			if( verb.refuses ) push( '     * Refused when: '+verb.refuses.join('; ')+'.' );
			push( '     * @example '+exampleFor(verb,role), '     */', '    '+signature(verb,role)+';' );
		});
	});
	push( '}', '' );
	if( role !== 'actor' ) push( 'declare const w: World;', '' );
	if( role === 'author' ) push( Quest.typeText.trim(), '' );	// the author writes quests (quest.js)
	if( role === 'author' ) push( Routine.typeText().trim(), '' );	// and routines (routine.js)
	return lines.join('\n');
};

// The actor's verbs as tool definitions (name, description, input_schema), for the model's API.
Verbs.toolSchemas = function(role) {
	return verbsFor(role).map( verb => {
		let properties = {};
		let required = [];
		argsFor(verb,role).forEach( arg => {
			let t = Verbs.typeHash[arg.type];
			properties[arg.id] = Object.assign( {}, t.schema, { description: arg.doc || t.doc } );
			if( !arg.optional ) required.push(arg.id);
		});
		let description = verb.summary + (verb.refuses ? ' Refused when: '+verb.refuses.join('; ')+'.' : '');
		return { name: verb.id, description: description, input_schema: { type: 'object', properties: properties, required: required } };
	});
};

// The manual's topics besides the verbs themselves.
Verbs.topicHash = {
	topics: role => 'Help topics: verbs, ids, refusals, or any verb\'s name ('+verbsFor(role).map( verb => verb.id ).join(', ')+').',
	verbs: role => verbsFor(role).map( verb => signature(verb,role)+'\n    '+verb.summary ).join('\n'),
	ids: () => Object.values(Verbs.typeHash).filter( t => /Id/.test(t.ts) && !t.ts.includes('|') ).map( t => t.ts+': '+t.doc ).join('\n'),
	refusals: role => 'A verb the world can\'t allow is refused, with the reason, and changes nothing: "give: jagna doesn\'t carry foundersLamp". '+
		(role === 'actor' ? 'The reason comes back to you as the call\'s result; act on it.' : 'From JS it throws VerbRefused (its reason in .reason).')+
		' Every action and every refusal is recorded.'
};

// One topic's text, or null when there is no such topic for this role.
Verbs.helpText = function(topic,role) {
	if( Verbs.topicHash[topic] ) return Verbs.topicHash[topic](role);
	let verb = Verbs.hash[topic];
	if( !verb || !verb.callers.includes(role) ) return null;
	let lines = [ signature(verb,role), verb.summary ];
	argsFor(verb,role).forEach( arg => lines.push( '  '+arg.id+': '+(arg.doc || Verbs.typeHash[arg.type].doc)+(arg.optional ? ' (optional)' : '') ) );
	if( role === 'actor' && verb.actorAs ) lines.push( '  You are '+verb.actorAs+'.' );
	if( verb.returns ) lines.push( 'Returns '+verb.returns.ts+'.' );
	if( verb.refuses ) lines.push( 'Refused when: '+verb.refuses.join('; ')+'.' );
	lines.push( 'Example: '+exampleFor(verb,role) );
	return lines.join('\n');
};

return {
	Verbs: Verbs,
	VerbRefused: VerbRefused,
	VerbHandle: VerbHandle
}

});
