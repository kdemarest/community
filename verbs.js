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
// Handing over, paying, taking and talking need reach (inReach): the same Area, and the same building, or both in the
// open (tw2, Ken 22 Dec 2026). Reach is an abstraction for testing quests: vox will say where a person physically is.

let Verbs = {};

class VerbRefused extends Error {
	constructor(verbId,reason) {
		super(reason);
		this.name = 'VerbRefused';
		this.verbId = verbId;
		this.reason = reason;
	}
}

// game: vox, the game (Staging.md, s11; Ken, 21 Dec 2026): it reads what it builds an Area from (area, staged, residents, places,
// and abilities, a quest's own kinds of thing)
// and reports what the traveller did there through the verbs that do it (travel, take, give, drop, fight), and every death, and
// thing made or gone for good, whoever did it, through one (happened; reports.js).
Verbs.callerRoleList = ['sim','author','actor','test','game'];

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
	return world.siteList.find( s => s.id === id ) || world.communities.reduce( (found,c) => found || c.venueList.find( v => v.id === id ) || c.householdList.find( h => h.id === id ) || (c.field && c.field.id === id ? c.field : undefined), undefined );	// in any settlement
}
// Where someone or something is (Where, world.js; Ken, 22 Dec 2026, tw): an Area, and a place in it or none. A carried
// thing is where its holder is.
let areaOf = (world,entity) => Where.areaOf(world,entity);
let placeOf = (world,entity) => Where.placeOf(entity);
let isWithin = (entity,place) => Where.within(entity,place);
// The Area a place, a person or a thing is in: a place's is its settlement's.
function placeArea(world,x) {
	if( x.isPerson || x instanceof Item ) return areaOf(world,x);
	let b = Where.building(x);
	if( !b ) return Where.openArea(x);	// a spot in the open of an Area
	let c = world.communities.find( c => c.venueList.list.includes(b) || c.householdList.list.includes(b) || c.field === b );
	if( !c ) throw new Error( 'Verbs: the place '+x.id+' is in no settlement\'s buildings' );
	return c.areaId;
}
// Within reach: close enough to hand something over, open it, or talk: in the same Area and the same building, or both
// out in the open of it. Within one place, all are in reach (tw2): no distances.
function inReach(world,a,b) {
	return areaOf(world,a) === areaOf(world,b) && Where.building(placeOf(world,a)) === Where.building(placeOf(world,b));
}
Verbs.inReach = inReach;	// for the quest runtime: talking needs reach too
// The refusal when b is out of a's reach, saying where each is; null when within reach. The game (vox) reports what
// happened in its own world, where it judged reach itself (gameReach).
// Why a thing can't change hands: a quest of the quest language still needs it (a plot thing: world.qdl, tools/questHost.js),
// and only that quest's own act moves it; or null. What the game reports is a fact, never refused.
let neededBy = (world,thing,caller) => world.qdl && !caller.quest && caller.role !== 'game' ? world.qdl.things[thing.id] || null : null;
let gameReach = (world,a,b,caller) => caller && caller.role === 'game' ? null : reach(world,a,b);
function reach(world,a,b) {
	if( inReach(world,a,b) ) return null;
	let where = e => { let p = placeOf(world,e); return (p ? 'at '+p.id+' in ' : 'in the open of ')+areaOf(world,e); };
	return b.id+' is out of '+a.id+'\'s reach ('+a.id+' is '+where(a)+', '+b.id+' '+where(b)+'): go to them first';
}

// ---- Argument types --------------------------------------------------------------------------
// Each resolves the value a caller gave into what the verb works on, or refuses with the reason.

let ok = value => ({ value: value });
let no = refused => ({ refused: refused });
// A thing by its id, for an act on it: one gone for good is refused, saying how it ended (World.destroy).
let goneById = (world,id) => world.goneList.find( t => t.id === id );
function thingHere(world,id) {
	let t = world.itemList.find( item => item.id === id ), gone = !t && goneById(world,id);
	return t ? ok(t) : no( gone ? Reports.goneWords(gone) : 'no thing has the id "'+id+'"' );
}

Verbs.typeHash = {
	person: {
		ts: 'PersonId',
		doc: 'A person\'s id, such as "jagna", "player" or "Dawson.child.Q". The dead keep theirs.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a person is named by their id (a string), not '+JSON.stringify(v) );
			let p = personById(world,v);
			if( p ) return ok(p);
			let r = world.register[v];	// promised, not met yet (Staging.md, s7): only make and move reach them till then (u4)
			return r && r.type === 'person' && !r.real ? no( v+' ('+r.what.who+') is promised in '+r.where.area+', and isn\'t met yet: no verb reaches them till the traveller comes there but make (a thing for them to hold) and move' ) : no( 'no person has the id "'+v+'"' );
		}
	},
	thing: {
		ts: 'ThingId',
		doc: 'A thing\'s id, such as "foundersLamp": anything that can be carried, given or dropped.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a thing is named by its id (a string), not '+JSON.stringify(v) );
			return thingHere(world,v);
		}
	},
	// Who gives by words: someone, or no one (a well drunk from).
	giver: {
		ts: 'PersonId | null',
		doc: 'A person\'s id, or null when no one gives it: a well drunk from.',
		schema: { type: ['string','null'] },
		resolve: (world,v) => v === null ? ok(null) : Verbs.typeHash.person.resolve(world,v)
	},
	// Whose abilities (plan-abilities.md): resolved to { id, has }, has null for one with none. has: { text, gives }: a quest's
	// (World.qdl, texts), or that of one promised who is a creature new to the world (what.newKind; plan-new-creatures.md).
	owner: {
		ts: 'QuestName | PersonId | PromisedId',
		doc: 'The name of a quest of the quest language, such as "BlackWell", under way or over; the id of someone, or a group, promised; or a person\'s id.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'an owner is a quest\'s name or a person\'s id (a string), not '+JSON.stringify(v) );
			let texts = world.qdl ? world.qdl.texts : {};	// a game with no quest of the quest language
			if( Object.hasOwn(texts,v) ) return ok({ id: v, has: texts[v] });
			let promised = world.register[v];
			if( promised && promised.what.newKind ) return ok({ id: v, has: { text: promised.what.newKind, gives: [] } });
			return personById(world,v) || promised && promised.type === 'person' ? ok({ id: v, has: null }) : no( 'no quest of the quest language is called "'+v+'" ('+(Object.keys(texts).join(', ') || 'none has begun')+'), and no person, nor anyone promised who is a creature new to the world, has that id' );	// no person has any to give of their own yet (g4)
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
	placeOrArea: {
		ts: 'PlaceId | AreaId',
		doc: 'A place\'s id (a venue, a home, a spot within one), or an Area\'s, such as "area8a".',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a place or an Area is named by its id (a string), not '+JSON.stringify(v) );
			let place = placeById(world,v);
			if( place ) return ok(place);
			return world.areaHash[v] ? ok( Object.assign( { isArea: true }, world.areaHash[v] ) ) : no( 'no place or Area has the id "'+v+'"' );
		}
	},
	located: {	// a thing gone for good too: each verb says what that means to it
		ts: 'PersonId | ThingId',
		doc: 'A person\'s or a thing\'s id.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a person or thing is named by its id (a string), not '+JSON.stringify(v) );
			let e = personById(world,v) || world.itemList.find( item => item.id === v ) || goneById(world,v);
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
			return e ? ok(e) : goneById(world,v) ? thingHere(world,v) : no( 'no place, person or thing has the id "'+v+'"' );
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
			let t = world.itemList.find( item => item.id === v ) || goneById(world,v);	// one gone for good: no one carries it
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
			return world.find(v) || world.register[v] ? no( 'something already has the id "'+v+'"'+(world.register[v] ? ', promised' : '') ) : ok(v);
		}
	},
	newSpot: {
		ts: 'PlaceId',
		doc: 'An id nothing has yet, for a new spot: letters and digits, starting with a letter.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' || !/^[A-Za-z][A-Za-z0-9]*$/.test(v) ) return no( 'a new spot\'s id is letters and digits, starting with a letter, not '+JSON.stringify(v) );
			return world.find(v) || world.register[v] || placeById(world,v) ? no( 'something already has the id "'+v+'"' ) : ok(v);
		}
	},
	surface: {
		ts: "'floor' | 'wallIndoors' | 'wallOutdoors' | 'ceiling' | 'roof'",
		doc: 'What something is on, where it is (Where.surfaces): floor, wallIndoors, wallOutdoors, ceiling or roof. In the open, the floor is the ground and the ceiling the cavern\'s roof; wallOutdoors is any outward wall: the building it is beside, else the nearest building, else the cavern\'s wall.',
		schema: { type: 'string', enum: ['floor','wallIndoors','wallOutdoors','ceiling','roof'] },	// Where.surfaces' ids; the verb test checks they agree
		resolve: (world,v) => Where.onRefusal(v) ? no( Where.onRefusal(v) ) : ok(v)
	},
	newPerson: {
		ts: 'PersonId',
		doc: 'An id no one has yet, for someone a quest brings into the world: letters and digits, starting with a small letter ("ambrus").',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' || !/^[a-z][A-Za-z0-9]*$/.test(v) ) return no( 'a new person\'s id is letters and digits, starting with a small letter, not '+JSON.stringify(v) );
			return world.find(v) || world.register[v] ? no( 'something already has the id "'+v+'"'+(world.register[v] ? ', promised' : '') ) : ok(v);
		}
	},
	// Someone to carry a thing made (the verb make): a person, or one promised and not met yet (Staging.md, s7).
	bearer: {
		ts: 'PersonId',
		doc: 'A person\'s id, or the id of someone promised and not met yet (made by makePerson where the traveller isn\'t).',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a person is named by their id (a string), not '+JSON.stringify(v) );
			let p = personById(world,v), r = world.register[v];
			if( p ) return ok(p);
			return r && r.type === 'person' && !r.real ? ok(r) : no( 'no person, real or promised, has the id "'+v+'"' );
		}
	},
	culture: {
		ts: 'CultureId',
		doc: 'A culture of the world\'s id, such as "saltmeadow", or a faction\'s whose culture is written (canonWorld.js, cultures and factions).',
		schema: { type: 'string' },
		resolve: (world,v) => {
			let c = typeof v === 'string' && Canon.World.cultures.find( x => x.id === v );
			if( c ) return ok(c);
			let f = typeof v === 'string' && Canon.faction(v);
			if( f && f.culture ) return ok(f.culture);
			if( f ) return no( 'the faction '+f.name+' ("'+v+'") has only its sketch: node tools/faction.js '+v+' writes its culture first' );
			return no( 'no culture or faction "'+v+'" (the world\'s: '+[ ...Canon.World.cultures, ...Canon.World.factions ].map( x => x.id ).join(', ')+')' );
		}
	},
	entity: {
		ts: 'EntityKind',
		doc: 'A kind of vox\'s entities, such as "goblin archer" or "man" (vox/js/entities.js, Natures): what someone is, body and all. Only a kind of one of the world\'s peoples has a mind yet.',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof window.VoxNatures !== 'function' ) throw new Error( 'Verbs: vox\'s entity kinds are read only in Node: tools/model.js gives the sim VoxNatures (tools/natures.js)' );
			let n = window.VoxNatures();
			return typeof v === 'string' && n[v] ? ok( Object.assign( { id: v }, n[v] ) ) : no( 'vox has no entity kind '+JSON.stringify(v)+' (its kinds with a mind: '+Object.keys(n).filter( k => n[k].people ).join(', ')+')' );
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
		doc: 'An Area\'s id: a settlement\'s ("ebbingMereSettlement"), one of the world\'s places ("ebbingMere"), or a quest\'s new Area ("area8a").',
		schema: { type: 'string' },
		resolve: (world,v) => typeof v === 'string' && world.areaHash[v] ? ok(world.areaHash[v]) : no( 'no Area has the id '+JSON.stringify(v)+' (the Areas: '+Object.keys(world.areaHash).join(', ')+')' )
	},
	// What the world has promised (world.register, staging.js; Staging.md): a quest's thing, person or group, staged or made real.
	promised: {
		ts: 'PromisedId',
		doc: 'The id of something the world has promised (its register, Staging.md): a quest\'s thing, person or group, such as "t2a", staged or made real.',
		schema: { type: 'string' },
		resolve: (world,v) => typeof v === 'string' && world.register[v] ? ok(world.register[v]) : no( 'nothing was promised by the id '+JSON.stringify(v)+' (the register holds only what was promised)' )
	},
	// Whom a fight is with: a person, or a group the world promised (its record); the one who speaks for a group is the group.
	opponent: {
		ts: 'PersonId | PromisedId',
		doc: 'A person\'s id, or a group\'s, such as "f8ausurper": creatures or people promised in an Area (Staging.md).',
		schema: { type: 'string' },
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'whom to fight is an id (a string), not '+JSON.stringify(v) );
			let r = world.register[v];
			if( r && r.type === 'group' ) return ok(r);
			let p = Verbs.typeHash.person.resolve(world,v);
			let group = p.refused ? null : Staging.groupOf(world,p.value);
			return group && group.fate !== 'killed' ? ok(group) : p;	// the group killed, one raised is their own
		}
	},
	// Whatever has a fate: anyone who may be fought, or a thing, met or only promised yet: its id.
	fated: {
		ts: 'PersonId | ThingId | PromisedId',
		doc: 'A person\'s, a group\'s or a thing\'s id, met or only promised yet ("f3aevil").',
		schema: { type: 'string' },
		resolve: (world,v) => {
			let r = typeof v === 'string' && world.register[v];
			let real = typeof v === 'string' && (personById(world,v) || world.itemList.find( t => t.id === v ) || goneById(world,v));
			return r && ['group','person','thing'].includes(r.type) || real ? ok(v) : no( 'no person, group or thing, real or promised, has the id '+JSON.stringify(v) );
		}
	},
	// What the game says happened (reports.js), whole and well made.
	report: {
		ts: 'Report',
		doc: 'What happened, as one sentence: word is kill, make or destroy; by, on and with are who did it, whom or what it befell (never null), and what with; uid is the sim\'s own id for one of its own, id the game\'s; how, a word for the cause; n, how many; area, the sim\'s Area it happened in, or null; time, never after the clock; left, for one of a group killed, how many of it still live, else null.',
		schema: { type: 'object' },
		resolve: (world,v) => { let bad = Reports.shape(world,v); return bad ? no(bad) : ok(v); }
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
	tomeLevel: {
		ts: 'number',
		doc: 'A tome\'s level: 1, 2 or 3 ("Fisher I" to "Fisher III"; tomes.js).',
		schema: { type: 'integer', minimum: 1, maximum: 3 },
		resolve: (world,v) => Number.isInteger(v) && v >= 1 && v <= Tomes.numerals.length ? ok(v) : no( 'a tome\'s level is 1, 2 or 3, not '+JSON.stringify(v) )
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
	itemKind: {
		ts: 'ItemKindId',
		doc: 'An item kind\'s id, such as "crowbar": the specific thing, whose use is its broad class (itemKinds.json; vox holds the master table).',
		schema: { type: 'string' },
		resolve: (world,v) => typeof v === 'string' && world.itemKinds[v] ? ok(world.itemKinds[v]) : no( 'no item kind "'+v+'" (the sim knows '+(Object.keys(world.itemKinds).join(', ') || 'none yet')+')' )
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
	delta: {
		ts: 'number',
		doc: 'A change, a whole number from -100 to 100, not 0: up warms, down cools.',
		schema: { type: 'integer', minimum: -100, maximum: 100 },
		resolve: (world,v) => Number.isInteger(v) && v !== 0 && v >= -100 && v <= 100 ? ok(v) : no( 'a change is a whole number from -100 to 100, not 0, not '+JSON.stringify(v) )
	},
	mindPart: {
		ts: '\'opinions\' | \'goals\' | \'limits\' | \'fear\'',
		get doc() { return 'A part of a mind that is only what they think: opinions (topic: stance), goals, limits (what they won\'t do), their one fear (one of: '+MindTables.fears.join(', ')+').'; },	// mindTables.js loads after this
		schema: { type: 'string', enum: ['opinions','goals','limits','fear'] },
		resolve: (world,v) => ['opinions','goals','limits','fear'].includes(v) ? ok(v) : no( 'a part of the mind is opinions, goals, limits or fear, not '+JSON.stringify(v) )
	},
	job: {
		ts: 'JobId',
		doc: 'A job\'s id, as the sim knows jobs (dataAspect.js), such as "fisher" or "miner".',
		schema: { type: 'string' },
		resolve: (world,v) => typeof v === 'string' && JobTypeHash[v] && JobTypeHash[v].isJobType ? ok(JobTypeHash[v]) : no( 'no job "'+v+'" (the jobs: '+Object.keys(JobTypeHash).filter( id => JobTypeHash[id].isJobType && !JobTypeHash[id].isChild ).join(', ')+')' )
	},
	office: {
		ts: 'string',
		doc: 'An office of the town, by its name, such as "headman" (the town\'s offices: World.officeHash).',
		schema: { type: 'string' },
		resolve: (world,v) => typeof v === 'string' && v in world.officeHash ? ok(v) : no( 'the town has no office "'+v+'" (its offices: '+(Object.keys(world.officeHash).join(', ') || 'none')+')' )
	},
	habit: {
		ts: '\'drink\' | \'pray\' | \'visit\' | \'shop\' | \'play\' | \'beg\'',
		doc: 'A habit, as an activity of the day: drink (at the tavern), pray (at the temple), visit (kin), shop, play, beg.',
		schema: { type: 'string', enum: ['drink','pray','visit','shop','play','beg'] },
		resolve: (world,v) => Routine.habits.includes(v) ? ok(v) : no( 'a habit is one of '+Routine.habits.join(', ')+', not '+JSON.stringify(v) )
	},
	guild: {
		ts: 'GuildId',
		doc: 'A guild\'s id, from the world\'s canon (its guilds).',
		schema: { type: 'string' },
		resolve: (world,v) => typeof v === 'string' && Canon.World.guilds.some( g => g.id === v ) ? ok( Canon.World.guilds.find( g => g.id === v ) ) : no( 'no guild "'+v+'" (the world\'s: '+Canon.World.guilds.map( g => g.id ).join(', ')+')' )
	},
	household: {
		ts: 'PlaceId',
		doc: 'A home\'s id, such as "Waller-21".',
		schema: { type: 'string' },
		resolve: (world,v) => {
			let h = typeof v === 'string' && world.communities.reduce( (found,c) => found || c.householdList.find( x => x.id === v ), undefined );
			return h ? ok(h) : no( 'no home has the id '+JSON.stringify(v) );
		}
	},
	topic: {
		ts: 'string',
		doc: 'A help topic: a verb\'s name, or one of the topics help() lists.',
		schema: { type: 'string' },
		resolve: (world,v) => typeof v === 'string' ? ok(v) : no( 'a topic is a string' )
	}
};

// Types the verbs return, or take, as the typed file spells them.
Verbs.returnTypeHash = {
	Relation: '\'self\' | \'spouse\' | \'mother\' | \'father\' | \'child\' | \'twin\' | \'sibling\' | \'household\' | \'coworker\'',
	GameTime: '{ day: number, hour: number, minute: number }',
	QuestState: '{ stage: number | null, status: \'waiting\' | \'running\' | \'complete\' | \'failed\' }',
	Gender: '\'male\' | \'female\'',
	Skill: '\'unskilled\' | \'skilled\' | \'excellent\' | \'epic\'',
	Mood: '{ mood: number, word: \'miserable\' | \'unhappy\' | \'uneasy\' | \'content\' | \'happy\' | \'cheerful\', needs: { food: number, rest: number, joy: number } }',
	// The activities are routine.js's (it checks this list against its own), plus errand (sent by goTo)
	// and idle (the player, standing).
	// What the game (vox) reads to build an Area (Staging.md, s11): the Area, what is promised in it, and who is there.
	Area: '{ id: AreaId, name: string, kind: string, from: AreaId | null, layer: string | null, shows: string | null, light: string | null, settlement: { culture: string, kind: string, population: number, fortune: string } | null, off: AreaId[], largo: { kind: string, words: string, letsOnto: string[] } | null }',
	Staged: '({ uid: PromisedId, type: \'person\', parent: AreaId, at: PlaceId | null, on: string | null, name: string | null, who: string, kind: string | null, newKind: null, people: string | null, difficulty: \'easy\' | \'fair\' | \'hard\' | \'deadly\' | null } | { uid: PromisedId, type: \'group\', parent: AreaId, name: string, who: string, kind: string, newKind: null, people: string | null, difficulty: \'easy\' | \'fair\' | \'hard\' | \'deadly\', many: boolean } | { uid: PromisedId, type: \'thing\', parent: AreaId | PromisedId, at: PlaceId | null, by: string | null, on: string | null, name: string, kind: string | null, words: string | null })[]',
	Resident: '{ id: PersonId, name: string, kind: string | null, people: string | null, job: string, works: string | null, household: string | null, at: PlaceId | null, on: string | null }[]',
	Place: '{ id: PlaceId, kind: string, household: string | null, in: PlaceId | null, by: PlaceId | null, words: string | null }[]',
	// What the game tells of what happened there (reports.js).
	Report: '{ word: \'kill\' | \'make\' | \'destroy\', by: Told | null, on: Told, with: Told | null, how: string | null, n: number, area: AreaId | null, time: { day: number, hour: number }, left: number | null }',
	Told: '{ id: string | number | null, uid: PersonId | ThingId | PromisedId | null, kind: string | null, name: string }',
	Doing: '{ activity: \'sleep\' | \'rise\' | \'eat\' | \'work\' | \'shop\' | \'visit\' | \'drink\' | \'rest\' | \'play\' | \'school\' | \'pray\' | \'beg\' | \'perform\' | \'errand\' | \'idle\', at: string | null, until: number | null }'
};

// ---- The verbs -------------------------------------------------------------------------------
// id: { kind, summary, args: [{ id, type, doc, optional }], returns: { ts, doc } (queries),
//       callers, actorAs (the argument an actor fills with itself; false when none is), refuses (the
//       checks, in words, for the typed file), example, check(world,a,caller) -> a refusal or null, run(world,a,caller),
//       rolls (an action that rolls the dice returns what it rolled, which is recorded with it) }

// Why something is promised (Staging.md, the record's why): the quest card of the step that made it, or its caller.
let whyOf = caller => Number.isInteger(caller.card) ? { card: caller.card } : { by: 'made by the '+caller.role+(caller.person ? ' '+caller.person : '')+(caller.quest ? ' of quest '+caller.quest : '') };
let alive = (p,what) => p.isAlive ? null : p.id+' is dead'+(what ? ', and can\'t '+what : '');
// What is wrong with changing a fear (changeMind), or null: one at most, of the fears the world knows (MindTables.fears).
function fearProblem(a) {
	let has = a.who.mind.fear;
	if( a.remove && a.remove !== has ) return a.who.id+(has ? ' fears '+has+', not '+a.remove : ' fears nothing');
	if( a.add && !MindTables.fears.includes(a.add) ) return 'a fear is one the world knows: '+MindTables.fears.join(', ')+'; not "'+a.add+'"';
	if( a.add && has && !a.remove ) return a.who.id+' fears '+has+' already (one fear at most): remove it too';
	return null;
}
// The topic of one of a person's opinions, named by its topic or as it is shown, "topic: stance" (changeMind); null for none.
function opinionTopic(p,named) {
	if( named in p.mind.opinions ) return named;
	let topic = named.split(': ')[0];
	return topic in p.mind.opinions && named === topic+': '+p.mind.opinions[topic] ? topic : null;
}
// The settlement a home is in.
function homeCommunity(world,home) {
	let c = world.communities.find( x => x.householdList.find( h => h === home ) );
	if( !c ) throw new Error( 'Verbs: the home '+home.id+' is in no settlement' );
	return c;
}
// A person leaves their settlement for another (moveIn): its people's list, its workplace for their job, its map.
function moveSettlement(world,p,there,job) {
	p.community.personList.remove( x => x === p );
	if( p.venue ) delete p.venue.workerHash.hash[p.id];
	p.venue = null;
	p.community = there;
	there.personList.add(p);
	p.following = null;
	p.area = null;
	p.destination = null;
	world.changeJob(p,job);
}
// A person moves from their home to another (the verbs marry and moveIn); both homes keep their ids.
function moveHome(p,home) {
	if( p.household ) p.household.remove(p);
	home.freezeId();
	home.add(p);
}
// A new thing, named, carried by holder: its id the stem and the first number free (bought1, bought2...).
function newItem(world,stem,name,holder) {
	let n = 1;
	while( world.find(stem+n) ) n++;
	let item = new Item( stem+n );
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
		summary: 'Whether a person or thing is in a place, or in an Area (a carried thing is where its holder is; one gone for good is nowhere).',
		args: [ { id: 'who', type: 'located' }, { id: 'place', type: 'placeOrArea' } ],
		returns: { ts: 'boolean' },
		callers: ['sim','author','actor'],
		example: 'w.isAt(\'jagna\', \'innBedroom\') || w.isAt(\'player\', \'area8a\')',
		run: (world,a) => a.who.gone ? false : a.place.isArea ? areaOf(world,a.who) === a.place.id : isWithin(a.who,a.place)
	},
	whereIs: {
		kind: 'query',
		summary: 'The place a person or thing is at: the smallest one around them (a spot, a room, a building); out in the open, the id of the Area they are in.',
		args: [ { id: 'who', type: 'located' } ],
		returns: { ts: 'PlaceId | AreaId' },
		callers: ['sim','author','actor','game'],
		refuses: [ 'the thing is gone for good' ],
		example: 'w.whereIs(\'jarosz\')',
		check: (world,a) => a.who.gone ? Reports.goneWords(a.who) : null,
		run: (world,a) => {
			let place = placeOf(world,a.who);
			return place ? place.id : areaOf(world,a.who);
		}
	},
	inReach: {
		kind: 'query',
		summary: 'Whether two are close enough to hand something over, open it, or talk: in the same building of the same Area, or both out in the open of it. Giving, paying, taking, opening, closing, persuading and talking all need it.',
		args: [ { id: 'who', type: 'located' }, { id: 'other', type: 'located' } ],
		returns: { ts: 'boolean' },
		callers: ['sim','author','actor'],
		example: 'w.inReach(\'player\', \'jagna\')',
		refuses: [ 'either is a thing gone for good' ],
		check: (world,a) => { let gone = [a.who,a.other].find( x => x.gone ); return gone ? Reports.goneWords(gone) : null; },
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
	feeling: {
		kind: 'query',
		summary: 'How who feels about other, from -100 (hatred) to 100 (love); 0 when they have no feelings about them.',
		args: [ { id: 'who', type: 'person' }, { id: 'other', type: 'person' } ],
		returns: { ts: 'number' },
		callers: ['sim','author','actor'],
		example: 'w.feeling(\'jagna\', \'jarosz\') < 0',
		run: (world,a) => (a.who.mind.relationships[a.other.id] || { value: 0 }).value	// no feelings yet: 0, as the summary says
	},
	fate: {
		kind: 'query',
		summary: 'How someone or something stands: a person or a group \'killed\' (dead, however they died), \'subdued\' (beaten, and at the traveller\'s mercy) or null (neither); a thing \'destroyed\' (gone for good) or null. Met, or only promised yet.',
		args: [ { id: 'who', type: 'fated' } ],
		returns: { ts: '\'killed\' | \'subdued\' | \'destroyed\' | null' },
		callers: ['sim','author','actor','game'],
		example: 'w.fate(\'f3aevil\') !== null',
		run: (world,a) => Staging.fate(world,a.who)
	},
	// -- what the game reads (Staging.md, s11): only it, and tests, for these say what the traveller hasn't met --
	area: {
		kind: 'query',
		summary: 'An Area, as the game builds it: its name, its kind (any words: one the game doesn\'t build yet it stands in for), the Area it opens off (from), its layer, what shows on arriving, its light, its settlement (null for none, and for the town, whose people residents gives), the Areas that open off it (off: a largo\'s doors, a town\'s sewer), and for a largo its kind of largo (largo: kind, one of the listed or new words; words, what it is; letsOnto, the kinds of Area that suit opening off it), null for any other Area.',
		args: [ { id: 'id', type: 'area' } ],
		returns: { ts: 'Area' },
		callers: ['game','test'],
		example: 'w.area(\'ebbingMere\').off',
		run: (world,a) => {
			let x = a.id, place = Canon.World.places.find( p => p.id === x.id );
			let s = x.settlement ? { culture: x.settlement.culture, kind: x.settlement.kind, population: x.settlement.population, fortune: x.settlement.fortune } : null;
			if( x.kind === 'largo' && !place ) throw new Error( 'Verbs.area: '+x.id+' is a largo, and no place of the world: a largo is one (Canon.World.places)' );
			let rk = x.kind === 'largo' ? Canon.largoKind(place) : null;
			return { id: x.id, name: x.name, kind: x.kind, from: x.from || null, layer: place ? place.layer : null, shows: x.shows || null, light: x.light || null, settlement: s, off: Object.values(world.areaHash).filter( b => b.from === x.id ).map( b => b.id ),
				largo: rk ? { kind: place.largoKind, words: rk.text, letsOnto: rk.letsOnto.slice() } : null };
		}
	},
	staged: {
		kind: 'query',
		summary: 'What was promised in an Area and is there now, met or not (Staging.md): the people and groups, none killed, and the things lying there or held by one of those people (one the traveller or anyone else has is not). parent is where each is: the Area, or the one holding it. A person\'s name is null until they are met; then they are among residents too, by the same id. kind is the game\'s creature for one, or a thing\'s item kind; one that is a quest\'s own, or a creature new to the world, is its name, @ and its owner, whose text abilities gives. newKind is always null, and will go. What they want and hide is never told.',
		args: [ { id: 'area', type: 'area' } ],
		returns: { ts: 'Staged' },
		callers: ['game','test'],
		example: 'w.staged(\'area3a\')',
		run: (world,a) => Staging.staged(world,a.area.id)
	},
	residents: {
		kind: 'query',
		summary: 'The real people in an Area now, the traveller aside: a settlement\'s, and those come or placed there. kind is the game\'s creature for one made as one (null: shown as their people\'s folk); job a job id; works the kind of venue they work at (a venue type id), null for none; household, their home\'s id; at, the place they are at now (a venue, a home, a field, or a spot), null out in the open; on, what they are on there (one a quest set down), or null.',
		args: [ { id: 'area', type: 'area' } ],
		returns: { ts: 'Resident' },
		callers: ['game','test'],
		example: 'w.residents(\'ebbingMereSettlement\').length',
		run: (world,a) => world.communities.flatMap( c => c.personList.list ).concat( world.awayList.list ).filter( p => p.isAlive && p !== world.player && world.areaOf(p) === a.area.id ).map( p => {
			return { id: p.id, name: Staging.nameOf(p), kind: p.entity || null, people: Staging.peopleOf(p), job: p.jobType.id, works: p.venue ? p.venue.type.id : null, household: p.household ? p.household.id : null, at: p.at ? p.at.id : null, on: p.on };
		})
	},
	places: {
		kind: 'query',
		summary: 'The places of an Area, which at, by and household name by id: a settlement\'s workplaces, homes and field, once the traveller has come there (it is built then), and the spots, in one of them or out in the open. kind is a workplace\'s venue type id, \'home\', \'field\' or \'spot\'; household, a home\'s household id, null for any other; in, the place around one (a spot\'s building or spot, a home\'s workplace), null for none; by, the place a spot lies beside, or null; words, what a spot is, null for any other.',
		args: [ { id: 'area', type: 'area' } ],
		returns: { ts: 'Place' },
		callers: ['game','test'],
		example: 'w.places(\'ebbingMereSettlement\').length',
		run: (world,a) => Where.placesOf(world,a.area.id).map( p => {
			let spot = p instanceof Site, outer = Where.outer(p);
			if( !spot && !p.isVenue && !p.isHousehold && !p.isField ) throw new Error( 'Verbs.places: '+p.id+' is no workplace, home, field or spot' );
			return { id: p.id, kind: spot ? 'spot' : p.isVenue ? p.type.id : p.isHousehold ? 'home' : 'field', household: p.isHousehold ? p.id : null, in: outer ? outer.id : null, by: spot ? p.by : null, words: spot ? p.words : null };
		})
	},
	abilities: {
		kind: 'query',
		summary: 'What an owner brings of its own, its text whole, in the game\'s own form. Of a quest: its abilities, things, creatures and conditions, and what it can give by words, with as many blank lines before it as put each line where it is in the quest\'s file. Of one promised who is a creature new to the world: that creature. Null for a quest that brings none, and for anyone else. It never changes, and stands when the quest is over, or they are dead. A thing or a creature of its own is told (staged, residents) with its name and its owner for a kind: "emberClub@BlackWell", "saltCrab@f4apower".',
		args: [ { id: 'owner', type: 'owner' } ],
		returns: { ts: 'string | null' },
		callers: ['game','test'],
		example: 'w.abilities(\'BlackWell\')',
		run: (world,a) => a.owner.has ? a.owner.has.text : null
	},
	members: {
		kind: 'query',
		summary: 'Who belongs to a guild.',
		args: [ { id: 'guild', type: 'guild' } ],
		returns: { ts: 'PersonId[]' },
		callers: ['sim','author','actor'],
		example: 'w.members(\'openHandsLodge\').includes(\'player\')',
		run: (world,a) => (world.guildHash[a.guild.id] || []).slice()	// none have joined yet: no one
	},
	officeHolder: {
		kind: 'query',
		summary: 'Who holds an office of the town now, or null when no one does.',
		args: [ { id: 'office', type: 'office' } ],
		returns: { ts: 'PersonId | null' },
		callers: ['sim','author','actor'],
		example: 'w.officeHolder(\'headman\') === \'player\'',
		run: (world,a) => world.officeHolder(a.office)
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
		callers: ['sim','author','actor','game'],
		actorAs: 'from',
		refuses: [ 'either is dead', 'from and to are the same person', 'from doesn\'t carry the thing', 'a quest still needs the thing (world.qdl)', 'to is out of from\'s reach (inReach)' ],
		example: 'w.give(\'jagna\', \'player\', \'foundersLamp\')',
		check: (world,a,caller) => alive(a.from,'give') || alive(a.to,'take anything') ||
			(a.from === a.to ? a.from.id+' already has it' : null) ||
			(a.thing.holder !== a.from ? a.from.id+' doesn\'t carry '+a.thing.id+(a.thing.holder ? ' ('+a.thing.holder.id+' does)' : '') : null) ||
			neededBy(world,a.thing,caller) ||
			gameReach(world,a.from,a.to,caller),
		run: (world,a,caller) => {
			a.from.inventory.remove( t => t === a.thing );
			a.to.inventory.add( a.thing );
			a.thing.holder = a.to;
			if( a.from === world.player && !caller.quest && !caller.trade ) Influence.gift(world,a.to.id,a.thing.id);	// outside a quest or a trade (tools/play.js), a gift (influence.js)
			if( Tomes.teaches(a.to,a.thing) ) Tomes.place(world,a.to,a.thing,a.from);	// a tome given to a worker of its trade goes on a plinth where they work (tomes.js)
		}
	},
	// What it does to one is the game's to do and to keep: here it is only recorded (the verb log), as everything done is (plan-abilities.md, g5).
	bestow: {
		kind: 'action',
		summary: 'Put on someone, by words, what a quest\'s abilities give (abilities), by its name there: a blessing, a curse, a cure, a lesson. who null: no one gives it, as when a well is drunk from.',
		args: [ { id: 'who', type: 'giver' }, { id: 'to', type: 'person' }, { id: 'what', type: 'text' }, { id: 'quest', type: 'owner', optional: true } ],
		callers: ['sim'],
		refuses: [ 'either is dead', 'who and to are the same person', 'who is null, and no quest is said', 'its owner (the quest, else who) gives nothing by that name', 'to is out of who\'s reach (inReach)' ],
		example: 'w.bestow(\'jagna\', \'player\', \'nightEyes\', \'BlackWell\')',
		check: (world,a) => {
			let owner = a.quest || (a.who ? { id: a.who.id, has: null } : null);	// said by someone, with no quest: their own, and no one has any yet
			if( !owner ) return 'no one gives it, so its quest must be said';
			let gives = owner.has ? owner.has.gives.map( g => g.name ) : [];
			return (a.who ? alive(a.who,'give') : null) || alive(a.to,'be given anything') ||
				(a.who === a.to ? a.to.id+' can\'t give it to themselves' : null) ||
				(gives.includes(a.what) ? null : owner.id+' has no "'+a.what+'" to give by words ('+(gives.length ? 'it gives '+gives.join(', ') : 'it has nothing')+')') ||
				(a.who ? reach(world,a.who,a.to) : null);
		},
		run: () => {}
	},
	pay: {
		kind: 'action',
		summary: 'Give someone salt (money).',
		args: [ { id: 'from', type: 'person' }, { id: 'to', type: 'person' }, { id: 'amount', type: 'amount' } ],
		callers: ['sim','author','actor'],
		actorAs: 'from',
		refuses: [ 'either is dead', 'from and to are the same person', 'from carries less salt than the amount', 'a quest is under way in which from pays the traveller, and this is talk, and no trade (world.qdl)', 'to is out of from\'s reach (inReach)' ],
		example: 'w.pay(\'player\', \'jagna\', 10)',
		check: (world,a,caller) => alive(a.from,'pay') || alive(a.to,'be paid') ||
			(a.from === a.to ? 'paying oneself does nothing' : null) ||
			(a.from.salt < a.amount ? a.from.id+' carries '+Canon.salt(a.from.salt)+', not '+Canon.salt(a.amount) : null) ||
			(world.qdl && caller.role === 'actor' && !caller.trade && a.to === world.player ? world.qdl.payers[a.from.id] || null : null) ||	// or they'd be paid twice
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
		callers: ['sim','author','actor','game'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'someone carries the thing (to get it from them, they give it)', 'the thing is a fixture (its item kind isn\'t carried)', 'the thing is out of reach (inReach)' ],
		example: 'w.take(\'player\', \'dobromirRing\')',
		check: (world,a,caller) => alive(a.who,'take anything') ||
			(a.thing.holder ? a.thing.holder.id+' carries '+a.thing.id+': only they can give it' : null) ||
			(Where.fixture(world,a.thing.kind) ? a.thing.id+' is a '+a.thing.kind+', a fixture: it stands where it is' : null) ||
			gameReach(world,a.who,a.thing,caller),
		run: (world,a) => {
			a.who.inventory.add( a.thing );
			a.thing.holder = a.who;
			Object.assign( a.thing, { area: null, at: null, by: null, on: null } );	// where its holder is now (Where)
			Tomes.lifted(a.thing);	// a tome taken from its plinth stands there no longer (tomes.js)
		}
	},
	drop: {
		kind: 'action',
		summary: 'Put down a thing you carry, where you stand.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thing' } ],
		callers: ['sim','author','actor','game'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who doesn\'t carry the thing', 'a quest still needs the thing (world.qdl)' ],
		example: 'w.drop(\'player\', \'foundersLamp\')',
		check: (world,a,caller) => alive(a.who,'drop anything') ||
			(a.thing.holder !== a.who ? a.who.id+' doesn\'t carry '+a.thing.id : null) ||
			neededBy(world,a.thing,caller),
		run: (world,a) => {
			a.who.inventory.remove( t => t === a.thing );
			a.thing.holder = null;
			a.thing.area = areaOf(world,a.who);
			a.thing.at = placeOf(world,a.who);
			a.thing.by = null;
			a.thing.on = null;
		}
	},
	goTo: {
		kind: 'action',
		summary: 'Walk to a place, a person or a thing, and stay there, instead of the daily routine, until resume(). A person is followed as they walk; so is a carried thing\'s holder.',
		args: [ { id: 'who', type: 'person' }, { id: 'to', type: 'destination' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who is the player, and the caller isn\'t (the player moves themselves)', 'to is who', 'to is dead', 'to is in another Area (only the traveller journeys)' ],
		example: 'w.goTo(\'jagna\', \'innBedroom\')',
		check: (world,a,caller) => alive(a.who,'walk') ||
			(a.who === world.player && !(caller.role === 'actor' && caller.person === world.player.id) ? 'the player moves themselves' : null) ||
			(a.to === a.who ? a.who.id+' is already with themselves' : null) ||
			(a.to.isAlive === false ? a.to.id+' is dead; go to where they lie by place' : null) ||
			(placeArea(world,a.to) !== areaOf(world,a.who) ? a.to.id+' is in '+placeArea(world,a.to)+', and '+a.who.id+' in '+areaOf(world,a.who)+': only the traveller journeys' : null),
		run: (world,a) => {
			a.who.destination = a.to;	// a person or thing is followed where they go (Where.target)
			a.who.at = Where.target(a.to);	// there at once: no walking (tw)
			a.who.on = null;
		}
	},
	resume: {
		kind: 'action',
		summary: 'Go back to the daily routine after goTo() or follow(); one following the traveller beyond their settlement goes home.',
		args: [ { id: 'who', type: 'person' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who is already following their routine' ],
		example: 'w.resume(\'jagna\')',
		check: (world,a) => alive(a.who) || (a.who.destination || a.who.following ? null : a.who.id+' is already following their routine'),
		run: (world,a) => {
			a.who.destination = null;
			a.who.following = null;
			if( a.who.area ) a.who.at = a.who.household;	// home at once, for now: the sim has no journeys but the traveller's
			a.who.area = null;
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
	meet: {
		kind: 'action',
		summary: 'The traveller is with someone now: the one they talk with (talk.html, or vox when the player talks to someone). The sim remembers whom, and since when, until they talk with another or travel (world.presence).',
		args: [ { id: 'who', type: 'person' } ],
		callers: ['sim'],
		refuses: [ 'who is the player', 'who is dead', 'who is in another Area than the traveller' ],
		example: 'w.meet(\'jagna\')',
		check: (world,a) => (a.who === world.player ? 'the traveller is always with themselves' : null) || alive(a.who,'be met') ||
			(world.areaOf(a.who) !== world.currentArea ? a.who.id+' is in '+world.area(world.areaOf(a.who)).name+', not where the traveller is ('+world.area(world.currentArea).name+')' : null),
		run: (world,a) => {
			if( world.presence === undefined ) throw new Error( 'meet: the world has no presence: a save from before it (18 Dec 2026); start a new game (/newgame)' );
			if( world.presence && world.presence.with === a.who.id ) return;	// with them already: since when they met
			let c = world.clock;
			world.presence = { with: a.who.id, since: { day: c.day, hour: c.hour, minute: c.minute } };
		}
	},
	follow: {
		kind: 'action',
		summary: 'Go along with the traveller: where they travel, who goes too, until resume().',
		args: [ { id: 'who', type: 'person' }, { id: 'leader', type: 'person' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'either is dead', 'leader isn\'t the traveller (only the traveller is followed, for now)', 'who is the traveller', 'who isn\'t of the home settlement (for now)', 'who already follows them', 'leader is out of who\'s reach (inReach)' ],
		example: 'w.follow(\'jagna\', \'player\')',
		check: (world,a) => alive(a.who,'go anywhere') || alive(a.leader,'lead') ||
			(a.leader !== world.player ? 'only the traveller is followed, for now' : null) ||
			(a.who === world.player ? 'the traveller leads' : null) ||
			(a.who.community !== world.home ? a.who.id+' isn\'t of the home settlement: only its people follow, for now' : null) ||
			(a.who.following === a.leader.id ? a.who.id+' already follows '+a.leader.id : null) ||
			reach(world,a.who,a.leader),
		run: (world,a) => {
			a.who.following = a.leader.id;
		}
	},
	// Hirelings (visitors.js; Ken, 16 Dec 2026): 1 salt, until dismissed. Followers are never killed: at no strength
	// left they can't fight for 30 seconds, then mend as anyone does (Plan.md 9e; for when fighting is the sim's).
	hire: {
		kind: 'action',
		summary: 'The traveller hires a hireling, an adventurer for hire with their Legacy: its price (Hirelings.price, 1 salt), and they follow the traveller until dismissed. A visiting one becomes one of the home settlement\'s own hirelings from then on.',
		args: [ { id: 'by', type: 'person' }, { id: 'who', type: 'person' } ],
		callers: ['sim','author','actor'],
		actorAs: 'by',
		refuses: [ 'either is dead', 'by isn\'t the traveller (only the traveller hires)', 'who is no hireling', 'who is hired already', 'by carries less than the price', 'who is out of by\'s reach (inReach)' ],
		example: 'w.hire(\'player\', \'jagna\')',
		check: (world,a) => alive(a.by,'hire anyone') || alive(a.who,'be hired') ||
			(a.by !== world.player ? 'only the traveller hires' : null) ||
			(!a.who.hireling ? a.who.id+' is no hireling' : null) ||
			(a.who.hireling.hired ? a.who.id+' is hired already' : null) ||
			(a.by.salt < Hirelings.price ? a.by.id+' carries '+Canon.salt(a.by.salt)+', and a hireling costs '+Canon.salt(Hirelings.price) : null) ||
			reach(world,a.by,a.who),
		run: (world,a) => {
			a.by.salt -= Hirelings.price;
			a.who.salt += Hirelings.price;
			Hirelings.hired(world,a.who);
			a.who.following = a.by.id;
		}
	},
	dismiss: {
		kind: 'action',
		summary: 'The traveller dismisses a hireling they hired: they stop following and go back to their settlement and their day, for hire again.',
		args: [ { id: 'by', type: 'person' }, { id: 'who', type: 'person' } ],
		callers: ['sim','author','actor'],
		actorAs: 'by',
		refuses: [ 'either is dead', 'by isn\'t the traveller', 'who isn\'t a hireling the traveller hired' ],
		example: 'w.dismiss(\'player\', \'jagna\')',
		check: (world,a) => alive(a.by,'dismiss anyone') || alive(a.who,'be dismissed') ||
			(a.by !== world.player ? 'only the traveller dismisses a hireling' : null) ||
			(!a.who.hireling || !a.who.hireling.hired ? a.who.id+' isn\'t a hireling the traveller hired' : null),
		run: (world,a) => {
			a.who.hireling.hired = false;
			a.who.following = null;
			a.who.destination = null;
			if( a.who.area ) a.who.at = a.who.household;	// back home at once: the sim has no journeys but the traveller's
			a.who.area = null;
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
		summary: 'The traveller goes to an Area, and those following them go too. The journey takes hours (2 within a largo, 8 to another), unless the game walked it (its clock says the hours). A settlement there is built when first come to.',
		args: [ { id: 'who', type: 'person' }, { id: 'to', type: 'area' } ],
		callers: ['sim','author','actor','game'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who isn\'t the traveller (others follow them)', 'who is there already', 'the settlement there isn\'t built and its culture has no kit yet (tools/kit.js needKit writes it)' ],
		example: 'w.travel(\'player\', \'area8a\')',
		check: (world,a) => alive(a.who,'travel') ||
			(a.who !== world.player ? 'only the traveller travels; others follow them (follow)' : null) ||
			(world.currentArea === a.to.id ? 'already at '+a.to.name : null) ||
			(a.to.settlement && !world.communityHash[a.to.id] && !Canon.World.kits[a.to.settlement.culture] ? a.to.name+' is held by '+a.to.settlement.culture+', who have no kit yet: tools/kit.js needKit writes it first' : null),
		run: (world,a,caller) => {
			world.sim.travel(a.to.id,caller.role === 'game');	// the game walked it: its clock says the hours (jd2)
		}
	},
	fight: {
		kind: 'action',
		summary: 'Fight a person or a group in your Area; outcome says how it ends (chosen, until the game has combat). Killed, a person is dead (raise() brings them back). Subdued, they are at your mercy from then on: to talk with, or kill (fate says which).',
		args: [ { id: 'who', type: 'person' }, { id: 'target', type: 'opponent' }, { id: 'outcome', type: 'outcome' } ],
		callers: ['sim','author','actor','game'],
		actorAs: 'who',
		refuses: [ 'either is dead', 'who is the target', 'the target is out of who\'s reach (inReach; a group, in another Area)', 'the target is subdued already, and the outcome isn\'t kill', 'who is subdued', 'kill, and the target is plot: a quest needs them (World.plot)' ],
		example: 'w.fight(\'player\', \'jarosz\', \'subdue\')',
		check: (world,a,caller) => {
			let group = a.target.type === 'group', t = a.target;	// a group: its record (Staging.md)
			let game = caller.role === 'game';	// vox reports a fight that happened: where each stood, and whether a quest needed them, were its world's
			return alive(a.who,'fight') || (a.who.subdued ? a.who.id+' is beaten, and can\'t fight' : null) ||
			(group ? (t.fate === 'killed' ? t.what.name+' ('+t.id+') is dead' : null) : alive(t,'be fought')) ||
			(t === a.who ? 'fighting oneself' : null) ||
			(group ? (t.real ? t.id+' is real, and vox\'s to fight' : !game && world.areaOf(a.who) !== t.where.area ? t.what.name+' ('+t.id+') is in '+t.where.area+', not here' : null) : gameReach(world,a.who,t,caller)) ||
			(a.outcome !== 'kill' && Staging.fate(world,t.id) === 'subdued' ? t.id+' is subdued already: at your mercy, to talk with or kill' : null) ||
			(a.outcome === 'kill' && !group && !game && world.plot().get(a.target.id) ? a.target.id+' is plot, and can\'t be killed while '+world.plot().get(a.target.id) : null);
		},
		run: (world,a) => Staging.foughtTo( world, a.target, a.outcome, a.who )
	},
	happened: {
		kind: 'action',
		summary: 'What the game says happened there: a death, or a thing made or gone for good, whoever did it, or no one. It is a fact: neither reach nor plot armour refuses it. What the dead carried of the sim\'s lies where they fell; a group is killed when none of it is left; a thing destroyed is out of the world, and its fate says so. Of what isn\'t the sim\'s own (no uid), nothing changes here.',
		args: [ { id: 'report', type: 'report' } ],
		callers: ['game'],
		refuses: [ 'a field missing, or one too many', 'a word that isn\'t kill, make or destroy', 'a uid the sim doesn\'t know, or one only promised yet', 'one dead or gone already', 'the traveller\'s own death', 'a thing killed, or a person or group destroyed', 'a thing made that has a uid', 'left for one of no group, or none for one of a group', 'a time after the clock' ],
		example: 'w.happened({ word: \'kill\', by: null, on: { id: 12, uid: \'jarosz\', kind: \'human\', name: \'Jarosz\' }, with: null, how: \'fall\', n: 1, area: \'ebbingMereSettlement\', time: { day: 0, hour: 11 }, left: null })',
		check: (world,a) => Reports.refusal( world, a.report ),
		run: (world,a) => Reports.happen( world, a.report )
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
		summary: 'Get a thing someone has, by a way done rather than said (buy, bribe, steal, force...): it works, as chosen (Ken, 12 Dec 2026, d1). Its holder hands it over.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thing' }, { id: 'how', type: 'way' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who has it already', 'no one has it (take it)', 'a quest still needs it (world.qdl)', 'its holder is dead', 'it is out of who\'s reach (inReach)' ],
		example: 'w.acquire(\'player\', \'t1a\', \'buy\')',
		check: (world,a,caller) => alive(a.who,'get anything') ||
			(a.thing.holder === a.who ? a.who.id+' has '+a.thing.id+' already' : null) ||
			(!a.thing.holder ? 'no one has '+a.thing.id+': take it' : null) ||
			neededBy(world,a.thing,caller) ||
			(a.thing.holder ? alive(a.thing.holder,'hand it over') || reach(world,a.who,a.thing.holder) : reach(world,a.who,a.thing)),
		run: (world,a) => {
			a.thing.holder.inventory.remove( t => t === a.thing );
			a.who.inventory.add( a.thing );
			a.thing.holder = a.who;
			a.thing.area = null;
			Tomes.lifted(a.thing);
		}
	},
	trade: {
		kind: 'action',
		summary: 'A trade agreed: who buys something partner makes for the price (it is made), or sells with a thing they carry for it. No gift: salt and thing change hands.',
		args: [ { id: 'who', type: 'person' }, { id: 'partner', type: 'person' }, { id: 'price', type: 'price' }, { id: 'buy', type: 'text', optional: true }, { id: 'sell', type: 'thing', optional: true } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'either is dead', 'who trades with themselves', 'neither or both of buy and sell', 'the buyer carries less salt than the price', 'who doesn\'t carry what they sell', 'a quest still needs what they sell (world.qdl)', 'partner is out of who\'s reach (inReach)' ],
		example: 'w.trade(\'player\', \'Rudó.blacksmith.w\', 4, \'a crowbar\')',
		check: (world,a,caller) => alive(a.who,'trade') || alive(a.partner,'trade') ||
			(a.who === a.partner ? 'trading with oneself' : null) ||
			(!a.buy === !a.sell ? 'a trade buys (buy: what) or sells (sell: a thing carried): one of them' : null) ||
			(a.buy && a.who.salt < a.price ? a.who.id+' carries '+Canon.salt(a.who.salt)+', not '+Canon.salt(a.price) : null) ||
			(a.sell && a.sell.holder !== a.who ? a.who.id+' doesn\'t carry '+a.sell.id : null) ||
			(a.sell ? neededBy(world,a.sell,caller) : null) ||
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
			if( a.who === world.player ) Visitors.traded(world,a.partner);	// a trader stays on a while after trading with the traveller (visitors.js)
			if( a.partner === world.player ) Visitors.traded(world,a.who);
		}
	},
	craft: {
		kind: 'action',
		summary: 'Make a thing of your own work, at once, into your hands (a stand-in until making takes time at a workplace: the Activities kit). thing is its new id; name, what it is called; kind, its item kind, once judged (tools/things.js).',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'newThing' }, { id: 'name', type: 'text' }, { id: 'kind', type: 'itemKind', optional: true } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'something already has the id' ],
		example: 'w.craft(\'Rudó.blacksmith.w\', \'crowbar\', \'an iron crowbar\')',
		check: (world,a) => alive(a.who,'make anything'),
		run: (world,a) => {
			let item = new Item( a.thing );
			item.name = a.name;
			item.kind = a.kind ? a.kind.id : null;	// optional: the sim's own tests make things with no kind
			world.itemList.push( item );
			a.who.inventory.add( item );
			item.holder = a.who;
		}
	},
	makeTome: {
		kind: 'action',
		summary: 'Make a tome, into someone\'s hands: a book of one trade at a level, such as "Fisher II", a fitting reward. Given to a worker of its trade, it stands on a glowing plinth where they work, and every worker of that trade in their settlement is that many steps more skilled while it stands there. thing is its new id.',
		args: [ { id: 'holder', type: 'person' }, { id: 'thing', type: 'newThing' }, { id: 'job', type: 'job' }, { id: 'level', type: 'tomeLevel' } ],
		callers: ['sim','author'],
		actorAs: false,
		refuses: [ 'holder is dead', 'something already has the id', 'no tome teaches the job (only trades that make food, gear, buildings or potions have tomes)' ],
		example: 'w.makeTome(\'player\', \'netBook\', \'fisher\', 2)',
		check: (world,a) => alive(a.holder,'be given anything') || (!Tomes.taught(a.job) ? 'no tome teaches the '+a.job.id+'\'s trade' : null),
		run: (world,a) => { Tomes.make( world, a.job.id, a.level, a.holder, a.thing ); }
	},
	// The deeds a quest may need someone brought round to do (QuestTypes.deeds; Ken, 15 Dec 2026: "fix so those verbs
	// are supported"): a change of feeling, of mind, of job, of office, of household and of home.
	feel: {
		kind: 'action',
		summary: 'Change how you feel about someone, with why: forgive (up), make peace (up), take a side (up for one, down for the other), fall out (down). by is the change, from -100 to 100.',
		args: [ { id: 'who', type: 'person' }, { id: 'about', type: 'person' }, { id: 'by', type: 'delta' }, { id: 'why', type: 'text' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'about is who', 'who is the traveller (the player\'s feelings are their own)' ],
		example: 'w.feel(\'jagna\', \'jarosz\', 30, \'he said sorry for the fence\')',
		check: (world,a) => alive(a.who,'feel anything') || (a.about === a.who ? 'feeling about oneself isn\'t a feeling about someone' : null) ||
			(a.who === world.player ? 'the traveller\'s feelings are the player\'s own' : null),
		run: (world,a) => {
			let rel = Object.assign( {}, a.who.mind.relationships );
			let was = rel[a.about.id];
			let r = was ? Object.assign( {}, was, { reasons: was.reasons.slice() } ) : { value: 0, reasons: [] };	// no feelings yet: from 0
			r.value = Math.max( -100, Math.min( 100, r.value+a.by ) );
			r.reasons.push( a.why );
			rel[a.about.id] = r;
			a.who.mind.write( 'relationships', rel, 'verb' );
		}
	},
	changeMind: {
		kind: 'action',
		summary: 'Change your own mind: add or drop an opinion (add "topic: stance"; remove the topic, or the opinion as it stands), a goal or a limit (what you won\'t do), its words as they are; or your fear: overcome it (remove it), or come to fear something (one of the fears the world knows; one at most).',
		args: [ { id: 'who', type: 'person' }, { id: 'part', type: 'mindPart' }, { id: 'add', type: 'text', optional: true }, { id: 'remove', type: 'text', optional: true } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead, or the traveller', 'neither add nor remove', 'an opinion added without "topic: stance"', 'removing what isn\'t there' ],
		example: 'w.changeMind(\'jagna\', \'goals\', \'see the Underlake\', \'marry\')',
		check: (world,a) => alive(a.who,'change their mind') || (a.who === world.player ? 'the traveller\'s mind is the player\'s own' : null) ||
			(!a.add && !a.remove ? 'say what to add, what to remove, or both' : null) ||
			(a.part === 'opinions' && a.add && !/^[^:]+: \S/.test(a.add) ? 'an opinion is added as "topic: stance", not "'+a.add+'"' : null) ||
			(a.part === 'fear' ? fearProblem(a) : null) ||
			(a.part !== 'fear' && a.remove && !(a.part === 'opinions' ? opinionTopic(a.who,a.remove) : a.who.mind[a.part].includes(a.remove)) ?
				a.who.id+' has no '+(a.part === 'opinions' ? 'opinion on' : a.part.slice(0,-1))+' "'+a.remove+'" (theirs: '+(a.part === 'opinions' ? Object.keys(a.who.mind.opinions) : a.who.mind[a.part]).join('; ')+')' : null),
		run: (world,a) => {
			let m = a.who.mind;
			if( a.part === 'fear' ) { m.write( 'fear', a.add || null, 'verb' ); return; }
			if( a.part === 'opinions' ) {
				let o = Object.assign( {}, m.opinions );
				if( a.remove ) delete o[opinionTopic(a.who,a.remove)];
				if( a.add ) { let i = a.add.indexOf(': '); o[a.add.slice(0,i)] = a.add.slice(i+2); }
				m.write( 'opinions', o, 'verb' );
				return;
			}
			let list = m[a.part].filter( x => x !== a.remove );
			if( a.add && !list.includes(a.add) ) list.push(a.add);
			m.write( a.part, list, 'verb' );
		}
	},
	takeUpJob: {
		kind: 'action',
		summary: 'Take up a job, giving up the one you had, at the workplace for it in your settlement; your day follows the new job.',
		args: [ { id: 'who', type: 'person' }, { id: 'job', type: 'job' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead, the traveller or a child', 'a child\'s job', 'it is their job already', 'their settlement has no workplace for it' ],
		example: 'w.takeUpJob(\'jagna\', \'fisher\')',
		check: (world,a) => alive(a.who,'work') || (a.who === world.player ? 'the traveller has no job in the sim' : null) ||
			(a.who.isMinor || a.job.isChild ? 'children don\'t take up jobs' : null) ||
			(a.who.jobType === a.job ? a.who.id+' is a '+a.job.id+' already' : null) ||
			(!a.who.community.venueList.find( v => v.type === a.job.venueType ) ? a.who.id+'\'s settlement has no '+a.job.venueType.id+' to be a '+a.job.id+' at' : null),
		run: (world,a) => {
			world.changeJob(a.who,a.job);
		}
	},
	appoint: {
		kind: 'action',
		summary: 'Name someone to an office of the town: they hold it from now on, in place of whoever held it. by is who names them; how one comes to the office is the town\'s (its offices\' how).',
		args: [ { id: 'by', type: 'person' }, { id: 'who', type: 'person' }, { id: 'office', type: 'office' } ],
		callers: ['sim','author','actor'],
		actorAs: 'by',
		refuses: [ 'by or who is dead', 'who holds it already', 'who is a child' ],
		example: 'w.appoint(\'jagna\', \'player\', \'headman\')',
		check: (world,a) => alive(a.by,'name anyone') || alive(a.who,'hold an office') ||
			(world.officeHolder(a.office) === a.who.id ? a.who.id+' holds '+a.office+' already' : null) ||
			(a.who.isMinor ? a.who.id+' is a child' : null),
		run: (world,a) => {
			world.officeHash[a.office] = a.who.id;
		}
	},
	marry: {
		kind: 'action',
		summary: 'Marry someone: to moves into who\'s home.',
		args: [ { id: 'who', type: 'person' }, { id: 'to', type: 'person' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'either is dead, or the traveller (who has no home in the sim yet)', 'either is under the marrying age', 'either is married (a widow or widower may marry again)', 'they are kin', 'they live in different settlements' ],
		example: 'w.marry(\'jagna\', \'jarosz\')',
		check: (world,a) => alive(a.who,'marry') || alive(a.to,'marry') ||
			(a.who === world.player || a.to === world.player ? 'the traveller has no home in the sim to marry into, yet' : null) ||
			(a.who === a.to ? 'marrying oneself isn\'t a marriage' : null) ||
			([a.who,a.to].find( p => p.age < p.culture.marryingAge ) ? [a.who,a.to].find( p => p.age < p.culture.marryingAge ).id+' is under the marrying age' : null) ||
			([a.who,a.to].find( p => p.spouse && p.spouse.isAlive ) ? [a.who,a.to].find( p => p.spouse && p.spouse.isAlive ).id+' is married' : null) ||
			(a.who.mother === a.to || a.to.mother === a.who || a.who.father === a.to || a.to.father === a.who || a.who.isSiblingOf(a.to) ? 'they are kin' : null) ||
			(a.who.community !== a.to.community ? 'they live in different settlements' : null),
		run: (world,a) => {
			[a.who,a.to].forEach( p => { if( p.spouse ) p.spouse._spouse = null; p._spouse = null; } );	// a widow's or widower's late spouse: a marriage ended by death (fathers are kept apart: Person.father)
			a.who.spouse = a.to;
			if( a.to.household !== a.who.household ) moveHome(a.to,a.who.household);
		}
	},
	separate: {
		kind: 'action',
		summary: 'End your marriage: you are no longer married. Where each lives is theirs to change (moveIn); children keep their parents.',
		args: [ { id: 'who', type: 'person' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who isn\'t married (a late spouse\'s death ended it already)' ],
		example: 'w.separate(\'jagna\')',
		check: (world,a) => alive(a.who,'end a marriage') || (!a.who.spouse || !a.who.spouse.isAlive ? a.who.id+' isn\'t married' : null),
		run: (world,a) => {
			a.who.spouse._spouse = null;
			a.who._spouse = null;
		}
	},
	takeUpHabit: {
		kind: 'action',
		summary: 'Take up a habit: drinking, praying, visiting kin, shopping, playing, begging. It fills the hours you took your ease.',
		args: [ { id: 'who', type: 'person' }, { id: 'habit', type: 'habit' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead, or the traveller', 'they have taken it up already' ],
		example: 'w.takeUpHabit(\'jagna\', \'pray\')',
		check: (world,a) => alive(a.who,'take up anything') || (a.who === world.player ? 'the traveller\'s days are the player\'s' : null) ||
			(a.who.habits.takenUp.includes(a.habit) ? a.who.id+' has taken up '+a.habit+' already' : null),
		run: (world,a) => {
			a.who.habits = { givenUp: a.who.habits.givenUp.filter( x => x !== a.habit ), takenUp: [ a.habit, ...a.who.habits.takenUp ] };
		}
	},
	giveUpHabit: {
		kind: 'action',
		summary: 'Give up a habit: drinking, praying, visiting kin, shopping, playing, begging. Those hours you take your ease at home instead.',
		args: [ { id: 'who', type: 'person' }, { id: 'habit', type: 'habit' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead, or the traveller', 'they have given it up already' ],
		example: 'w.giveUpHabit(\'jagna\', \'drink\')',
		check: (world,a) => alive(a.who,'give up anything') || (a.who === world.player ? 'the traveller\'s days are the player\'s' : null) ||
			(a.who.habits.givenUp.includes(a.habit) ? a.who.id+' has given up '+a.habit+' already' : null),
		run: (world,a) => {
			a.who.habits = { givenUp: [ a.habit, ...a.who.habits.givenUp ], takenUp: a.who.habits.takenUp.filter( x => x !== a.habit ) };
		}
	},
	joinGuild: {
		kind: 'action',
		summary: 'Join a guild of the world: you are its member from now on.',
		args: [ { id: 'who', type: 'person' }, { id: 'guild', type: 'guild' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'they belong to it already' ],
		example: 'w.joinGuild(\'player\', \'openHandsLodge\')',
		check: (world,a) => alive(a.who,'join anything') || ((world.guildHash[a.guild.id] || []).includes(a.who.id) ? a.who.id+' belongs to '+a.guild.name+' already' : null),
		run: (world,a) => {
			world.guildHash[a.guild.id] = [ ...(world.guildHash[a.guild.id] || []), a.who.id ];	// its first member: a list begun
		}
	},
	leaveGuild: {
		kind: 'action',
		summary: 'Leave a guild you belong to, or be put out of it.',
		args: [ { id: 'who', type: 'person' }, { id: 'guild', type: 'guild' } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'they don\'t belong to it' ],
		example: 'w.leaveGuild(\'player\', \'openHandsLodge\')',
		check: (world,a) => alive(a.who,'leave anything') || (!(world.guildHash[a.guild.id] || []).includes(a.who.id) ? a.who.id+' doesn\'t belong to '+a.guild.name : null),
		run: (world,a) => {
			world.guildHash[a.guild.id] = world.guildHash[a.guild.id].filter( id => id !== a.who.id );
		}
	},
	moveIn: {
		kind: 'action',
		summary: 'Move into another home: come home, move in with someone, leave your family\'s house; or leave for another settlement, to live in a home there. One who moves to another settlement works there: their job, if it has a workplace for it, or job.',
		args: [ { id: 'who', type: 'person' }, { id: 'home', type: 'household' }, { id: 'job', type: 'job', optional: true } ],
		callers: ['sim','author','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead, or the traveller', 'it is their home already', 'another settlement with no workplace for their job, and no job given that it has', 'a child moving alone to another settlement' ],
		example: 'w.moveIn(\'jagna\', \'Waller-21\')',
		check: (world,a) => {
			if( alive(a.who,'move') ) return alive(a.who,'move');
			if( a.who === world.player ) return 'the traveller has no home in the sim yet';
			if( a.who.household === a.home ) return a.home.id+' is '+a.who.id+'\'s home already';
			let there = homeCommunity(world,a.home);
			if( there === a.who.community ) return a.job ? 'a job is given only for a move to another settlement: takeUpJob changes it here' : null;
			if( a.who.isMinor ) return a.who.id+' is a child: a child moves with a grown-up, not alone';
			let job = a.job || a.who.jobType;
			return there.venueList.find( v => v.type === job.venueType ) ? null : a.home.id+'\'s settlement has no '+job.venueType.id+' for a '+job.id+': give a job it has work for';
		},
		run: (world,a) => {
			let there = homeCommunity(world,a.home);
			let away = there !== a.who.community;
			if( away ) moveSettlement(world,a.who,there,a.job || a.who.jobType);
			moveHome(a.who,a.home);
			if( away ) a.who.at = a.home;	// at their new home; their routine takes them from there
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
		summary: 'Make a new thing, carried by someone (real, or promised and not met yet), or lying in an Area, in the open of it or at a place there (at: a building of its settlement, or a spot), beside something (by: the id of a spot or a thing lying there, or words: "his smelter"), on something (on: the roof, a wall indoors...): what a quest needs that the world doesn\'t have. name is what it is called, when its id won\'t do; kind, its item kind, as the game builds it (judged: tools/things.js). It is promised, and real once the traveller is where it is (Staging.md): at once, where they are.',
		args: [ { id: 'thing', type: 'newThing' }, { id: 'holder', type: 'bearer', optional: true }, { id: 'name', type: 'text', optional: true }, { id: 'area', type: 'area', optional: true }, { id: 'kind', type: 'itemKind', optional: true }, { id: 'at', type: 'place', optional: true }, { id: 'by', type: 'text', optional: true }, { id: 'on', type: 'surface', optional: true } ],
		callers: ['sim','author'],
		refuses: [ 'something already has the id', 'neither or both of holder and area', 'at, by or on without an area', 'at a place not in the area', 'by a spot or thing not in the area, or one word that is no id there', 'the holder is dead', 'a quest makes a thing its makes doesn\'t list' ],
		example: 'w.make(\'smokedEel\', \'Dawson.child.Q\')',
		check: (world,a,caller) => (!a.holder === !a.area ? 'a new thing is carried by someone (holder) or lies in an Area (area): one of them' : null) ||
			((a.at || a.by || a.on) && !a.area ? 'at, by and on say where it lies in its Area: give the area too' : null) ||
			(a.at && !Where.placesOf(world,a.area.id).includes(a.at) ? a.at.id+' is no place of '+a.area.name+' (its places: '+(Where.placesOf(world,a.area.id).map( x => x.id ).join(', ') || 'none: make a spot, makeSpot')+')' : null) ||
			(a.by ? Where.byRefusal(world,a.area.id,a.by) : null) ||
			(a.holder && !a.holder.what ? alive(a.holder,'carry it') : null) ||	// one promised (a record: what) is alive to be met
			(caller.quest && !(Quest.Data[caller.quest].makes || []).includes(a.thing) ? 'quest '+caller.quest+' makes "'+a.thing+'" without listing it: add makes: [\''+a.thing+'\'] to the quest' : null),
		run: (world,a,caller) => {
			Staging.stage( world, { id: a.thing, type: 'thing', what: Object.assign( { name: a.name || a.thing }, a.kind ? { kind: a.kind.id } : {} ), where: a.holder ? { holder: a.holder.id } : Object.assign( { area: a.area.id }, a.at ? { at: a.at.id } : {}, a.by ? { by: a.by } : {}, a.on ? { on: a.on } : {} ), why: whyOf(caller) } );
		}
	},
	makeSpot: {
		kind: 'action',
		summary: 'Make a spot that matters, by its id, so a quest can say a thing or someone is at it: out in the open of an Area (a plaza, a landing, a ledge over the ford), or in a place there (in: a building or another spot: the font in the chapel). words say what it is, as people would; by, the id of the building or spot it lies beside. It is there at once: a spot is part of the place, never promised.',
		args: [ { id: 'spot', type: 'newSpot' }, { id: 'area', type: 'area' }, { id: 'words', type: 'text' }, { id: 'in', type: 'place', optional: true }, { id: 'by', type: 'place', optional: true } ],
		callers: ['sim','author'],
		refuses: [ 'something already has the id', 'in or by a place not in the Area' ],
		example: 'w.makeSpot(\'archersLedge\', \'area5a\', \'a ledge high over the ford, reached by a crack in the wall\')',
		check: (world,a) => [a.in, a.by].filter( x => x ).map( x => Where.placesOf(world,a.area.id).includes(x) ? null : x.id+' is no place of '+a.area.name ).find( x => x ) || null,
		run: (world,a) => { world.siteList.push( new Site( a.spot, a.in || a.area.id, a.words, a.by ? a.by.id : null ) ); }
	},
	move: {
		kind: 'action',
		summary: 'Move something promised to another holder, or to an Area: a change of its parent (Staging.md). A thing staged or real moves to someone or to an Area, and is made real if that is where the traveller is; a staged person or group moves to an Area.',
		args: [ { id: 'what', type: 'promised' }, { id: 'holder', type: 'person', optional: true }, { id: 'area', type: 'area', optional: true } ],
		callers: ['sim','author'],
		refuses: [ 'neither or both of holder and area', 'what is an Area', 'a holder for what isn\'t a thing', 'a holder for a fixture', 'the holder is dead', 'what is a real person (they go by their own life) or a real group (vox\'s)', 'a staged person into the traveller\'s Area (making a person real isn\'t built yet)' ],
		example: 'w.move(\'t2a\', \'player\')',
		check: (world,a) => Staging.moveRefusal( world, a.what, a.holder || null, a.area || null ),
		run: (world,a) => Staging.move( world, a.what, a.holder || null, a.area || null )
	},
	makePerson: {
		kind: 'action',
		summary: 'Bring someone new into the world, who isn\'t in it yet, of a culture of the world and from a place where it lives: in the home settlement, a visitor lodging at the tavern or the field; in another settlement, one come to stay; where no one lives, someone met there (a goblin archer at a ford). who is what they are, as people would know them; entity what they are as vox shows them (a goblin archer: of the goblins, so of a goblin culture); secret what they hide; hold the quest card whose quest keeps them there while it lasts. Where no one lives, place is the spot they wait at and on what they are on (a creature on the ceiling); in a settlement, where they are comes from their day.',
		args: [ { id: 'person', type: 'newPerson' }, { id: 'who', type: 'text' }, { id: 'at', type: 'area' }, { id: 'job', type: 'job', optional: true }, { id: 'entity', type: 'entity', optional: true }, { id: 'culture', type: 'culture', optional: true }, { id: 'secret', type: 'text', optional: true }, { id: 'hold', type: 'card', optional: true }, { id: 'place', type: 'place', optional: true }, { id: 'on', type: 'surface', optional: true } ],
		callers: ['sim','author','actor'],	// an actor too: someone a person sends for in talk (Ken, 18 Dec 2026, a3a)
		actorAs: false,
		refuses: [ 'someone already has the id', 'a child\'s is no job', 'an entity kind with no mind yet (not of a people)', 'a culture not of the entity\'s people', 'a people living only in factions, none with its culture written (tools/faction.js)', 'no place of the world is home to the culture or people', 'in a settlement, nowhere to sleep (no tavern, no field)', 'place or on in a settlement', 'a place not in the Area' ],
		example: 'w.makePerson(\'ambrus\', \'a grave-fence from the Stair Camps\', \'area5a\', \'trader\')',
		check: (world,a) => (a.job && a.job.isChild ? 'a child\'s is no job' : null) ||
			(a.entity && !a.entity.people ? 'the '+a.entity.id+' has no mind yet: only the kinds of the world\'s peoples have one (vox/js/entities.js, Natures)' : null) ||
			(a.entity && !a.culture && Canon.factionPeoples(Canon.World).includes(a.entity.people) && !Canon.World.factions.some( f => f.people === a.entity.people && f.culture ) ? 'the '+a.entity.people+' live only in factions, none with its culture written yet: node tools/faction.js <one of '+Canon.World.factions.filter( f => f.people === a.entity.people ).map( f => f.id ).join(', ')+'> writes one' : null) ||
			(a.entity && a.culture && a.culture.people !== a.entity.people ? 'the '+a.culture.name.replace(/^the /i,'')+' are '+a.culture.people+', and a '+a.entity.id+' is of the '+a.entity.people : null) ||
			(!Visitors.origins(world,world.home,{ culture: a.culture ? a.culture.id : null, people: a.entity ? a.entity.people : null }).some( o => (!a.culture || o.culture.id === a.culture.id) && (!a.entity || o.culture.people === a.entity.people) ) ? 'no place of the world is home to the '+(a.culture ? a.culture.name.replace(/^the /i,'') : a.entity.people) : null) ||
			(world.communityHash[a.at.id] && !Folk.lodging(world.communityHash[a.at.id],['tavern','field']) ? 'nowhere to sleep in '+a.at.name+': no tavern, no field' : null) ||
			((a.place || a.on) && (a.at.settlement || world.communityHash[a.at.id]) ? 'place and on are for one set down where no one lives: in '+a.at.name+', where someone is comes from their day' : null) ||
			(a.place && !Where.placesOf(world,a.at.id).includes(a.place) ? a.place.id+' is no place of '+a.at.name+' (its places: '+(Where.placesOf(world,a.at.id).map( x => x.id ).join(', ') || 'none: make a spot, makeSpot')+')' : null),
		run: (world,a,caller) => {
			let call = { id: a.person, who: a.who, job: a.job ? a.job.id : null, secret: a.secret || null, culture: a.culture ? a.culture.id : null, entity: a.entity ? a.entity.id : null, people: a.entity ? a.entity.people : null, hold: a.hold === undefined ? null : a.hold };
			Visitors.checkCall(call);
			let what = Object.assign( {}, call );
			delete what.id;
			Staging.stage( world, { id: a.person, type: 'person', what, where: Object.assign( { area: a.at.id }, a.place ? { at: a.place.id } : {}, a.on ? { on: a.on } : {} ), why: Number.isInteger(call.hold) ? { card: call.hold } : whyOf(caller) } );	// real at once where the traveller is (Staging.realize)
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
		Object.values(p.a).forEach( x => { if( x && x.isPerson ) Generate.goalsMet(world,x); } );	// a goal it made come true (MindTables.goals, met)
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
	// makeSpot's in is a word TypeScript keeps for itself: shown as in_, which no caller needs to know, since arguments go in order
	let params = argsFor(verb,role).map( arg => (arg.id === 'in' ? 'in_' : arg.id)+(arg.optional ? '?' : '')+': '+Verbs.typeHash[arg.type].ts );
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

// The types that are a name (PersonId, EntityKind...), each once: the first type that spells it says what it is.
function idTypes() {
	let seen = {};
	return Object.values(Verbs.typeHash).filter( t => {
		if( !/^[A-Z]\w*$/.test(t.ts) || Verbs.returnTypeHash[t.ts] || seen[t.ts] ) return false;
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
