Module.add( 'verbTypes', ()=>{

// What a verb's arguments may be, and the checks verbs share. A type: { ts, doc, resolve(world,value) -> { value } | { refused } }:
// ts its name, doc what it is, resolve the value a caller gave made into what the verb works on, or the reason it can't be.

let ok = value => ({ value: value });
let no = refused => ({ refused: refused });
// A thing by its id, for an act on it: one gone for good is refused, saying how it ended (World.destroy).
let goneById = (world,id) => world.goneList.find( t => t.id === id );
function thingHere(world,id) {
	let t = world.itemList.find( item => item.id === id ), gone = !t && goneById(world,id);
	return t ? ok(t) : no( gone ? Where.goneWords(gone) : 'no thing has the id "'+id+'"' );
}

let VerbTypes = {
	person: {
		ts: 'PersonId',
		doc: 'A person\'s id, such as "jagna", "player" or "Dawson.child.Q". The dead keep theirs.',
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a person is named by their id (a string), not '+JSON.stringify(v) );
			let p = world.personAnywhere(v,true);
			if( p ) return ok(p);
			let r = world.register[v];	// promised, not met yet (Staging.md, s7): only make and move reach them till then (u4)
			return r && r.type === 'person' && !r.real ? no( v+' ('+r.what.who+') is promised in '+r.where.area+', and isn\'t met yet: no verb reaches them till PLAYER comes there but make (a thing for them to hold) and move' ) : no( 'no person has the id "'+v+'"' );
		}
	},
	// A thing, or one gone for good, for a question about it.
	thingEver: {
		ts: 'ThingId',
		doc: 'A thing\'s id, one gone for good too.',
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a thing is named by its id (a string), not '+JSON.stringify(v) );
			let gone = goneById(world,v);
			return gone ? ok(gone) : thingHere(world,v);
		}
	},
	thing: {
		ts: 'ThingId',
		doc: 'A thing\'s id, such as "foundersLamp": anything that can be carried, given or dropped.',
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a thing is named by its id (a string), not '+JSON.stringify(v) );
			return thingHere(world,v);
		}
	},
	// Who gives by words: someone, or no one (a well drunk from).
	giver: {
		ts: 'PersonId | null',
		doc: 'A person\'s id, or null when no one gives it: a well drunk from.',
		resolve: (world,v) => v === null ? ok(null) : VerbTypes.person.resolve(world,v)
	},
	// Whose abilities (plan-abilities.md): resolved to { id, has }, has null for one with none. has: { text, gives }: a quest's
	// (World.qdl, texts), or that of one promised who is a creature new to the world (what.newKind; plan-new-creatures.md).
	owner: {
		ts: 'QuestName | PersonId | PromisedId',
		doc: 'The name of a quest of the quest language, such as "BlackWell", under way or over; the id of someone, or a group, promised; or a person\'s id.',
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'an owner is a quest\'s name or a person\'s id (a string), not '+JSON.stringify(v) );
			let texts = world.qdl ? world.qdl.texts : {};	// a game with no quest of the quest language
			if( Object.hasOwn(texts,v) ) return ok({ id: v, has: texts[v] });
			let promised = world.register[v];
			if( promised && promised.what.newKind ) return ok({ id: v, has: { text: promised.what.newKind, gives: [] } });
			return world.personAnywhere(v,true) || promised && promised.type === 'person' ? ok({ id: v, has: null }) : no( 'no quest of the quest language is called "'+v+'" ('+(Object.keys(texts).join(', ') || 'none has begun')+'), and no person, nor anyone promised who is a creature new to the world, has that id' );	// no person has any to give of their own yet (g4)
		}
	},
	place: {
		ts: 'PlaceId',
		doc: 'A place\'s id: a venue ("garden.4"), a home ("Waller-21") or a spot within one ("innBedroom").',
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a place is named by its id (a string), not '+JSON.stringify(v) );
			let place = world.place(v);
			return place ? ok(place) : no( 'no place has the id "'+v+'"' );
		}
	},
	placeOrArea: {
		ts: 'PlaceId | AreaId',
		doc: 'A place\'s id (a venue, a home, a spot within one), or an Area\'s, such as "area8a".',
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a place or an Area is named by its id (a string), not '+JSON.stringify(v) );
			let place = world.place(v);
			if( place ) return ok(place);
			return world.areaHash[v] ? ok( Object.assign( { isArea: true }, world.areaHash[v] ) ) : no( 'no place or Area has the id "'+v+'"' );
		}
	},
	located: {	// a thing gone for good too: each verb says what that means to it
		ts: 'PersonId | ThingId',
		doc: 'A person\'s or a thing\'s id.',
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a person or thing is named by its id (a string), not '+JSON.stringify(v) );
			let e = world.personAnywhere(v,true) || world.itemList.find( item => item.id === v ) || goneById(world,v);
			return e ? ok(e) : no( 'no person or thing has the id "'+v+'"' );
		}
	},
	// Where someone can walk: a place, a person (followed as they move), or a thing (where it lies, or
	// its holder, followed).
	destination: {
		ts: 'PlaceId | PersonId | ThingId',
		doc: 'Where to walk: a place\'s id, or a person\'s or a thing\'s id, to walk to them.',
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'where to go is an id (a string), not '+JSON.stringify(v) );
			let e = world.place(v) || world.personAnywhere(v,true) || world.itemList.find( item => item.id === v );
			return e ? ok(e) : goneById(world,v) ? thingHere(world,v) : no( 'no place, person or thing has the id "'+v+'"' );
		}
	},
	amount: {
		ts: 'number',
		doc: 'A whole number of measures of salt, 1 or more. Salt is money; the town\'s culture names its measure (Canon.salt: "10 brzany").',
		resolve: (world,v) => Number.isInteger(v) && v >= 1 ? ok(v) : no( 'an amount is a whole number of measures of salt, 1 or more, not '+JSON.stringify(v) )
	},
	text: {
		ts: 'string',
		doc: 'Words, up to 1000 characters.',
		resolve: (world,v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 1000 ? ok(v) : no( 'text is a string of 1 to 1000 characters' )
	},
	newThing: {
		ts: 'ThingId',
		doc: 'An id no thing has yet: letters and digits, starting with a letter.',
		resolve: (world,v) => {
			if( typeof v !== 'string' || !/^[A-Za-z][A-Za-z0-9]*$/.test(v) ) return no( 'a new thing\'s id is letters and digits, starting with a letter, not '+JSON.stringify(v) );
			return world.find(v) || world.register[v] ? no( 'something already has the id "'+v+'"'+(world.register[v] ? ', promised' : '') ) : ok(v);
		}
	},
	newSpot: {
		ts: 'PlaceId',
		doc: 'An id nothing has yet, for a new spot: letters and digits, starting with a letter.',
		resolve: (world,v) => {
			if( typeof v !== 'string' || !/^[A-Za-z][A-Za-z0-9]*$/.test(v) ) return no( 'a new spot\'s id is letters and digits, starting with a letter, not '+JSON.stringify(v) );
			return world.find(v) || world.register[v] || world.place(v) ? no( 'something already has the id "'+v+'"' ) : ok(v);
		}
	},
	surface: {
		ts: "'floor' | 'wallIndoors' | 'wallOutdoors' | 'ceiling' | 'roof'",
		doc: 'What something is on, where it is (Where.surfaces): floor, wallIndoors, wallOutdoors, ceiling or roof. In the open, the floor is the ground and the ceiling the cavern\'s roof; wallOutdoors is any outward wall: the building it is beside, else the nearest building, else the cavern\'s wall.',
		resolve: (world,v) => Where.onRefusal(v) ? no( Where.onRefusal(v) ) : ok(v)
	},
	newPerson: {
		ts: 'PersonId',
		doc: 'An id no one has yet, for someone a quest brings into the world: letters and digits, starting with a small letter ("ambrus").',
		resolve: (world,v) => {
			if( typeof v !== 'string' || !/^[a-z][A-Za-z0-9]*$/.test(v) ) return no( 'a new person\'s id is letters and digits, starting with a small letter, not '+JSON.stringify(v) );
			return world.find(v) || world.register[v] ? no( 'something already has the id "'+v+'"'+(world.register[v] ? ', promised' : '') ) : ok(v);
		}
	},
	// Someone to carry a thing made (the verb make): a person, or one promised and not met yet (Staging.md, s7).
	bearer: {
		ts: 'PersonId',
		doc: 'A person\'s id, or the id of someone promised and not met yet (made by makePerson where the player isn\'t).',
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'a person is named by their id (a string), not '+JSON.stringify(v) );
			let p = world.personAnywhere(v,true), r = world.register[v];
			if( p ) return ok(p);
			return r && r.type === 'person' && !r.real ? ok(r) : no( 'no person, real or promised, has the id "'+v+'"' );
		}
	},
	culture: {
		ts: 'CultureId',
		doc: 'A culture of the world\'s id, such as "saltmeadow", or a faction\'s whose culture is written (canonWorld.js, cultures and factions).',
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
		resolve: (world,v) => {
			if( typeof window.VoxNatures !== 'function' ) throw new Error( 'Verbs: vox\'s entity kinds are read only in Node: tools/model.js gives the sim VoxNatures (tools/vox.js)' );
			let n = window.VoxNatures();
			return typeof v === 'string' && n[v] ? ok( Object.assign( { id: v }, n[v] ) ) : no( 'vox has no entity kind '+JSON.stringify(v)+' (its kinds with a mind: '+Object.keys(n).filter( k => n[k].people ).join(', ')+')' );
		}
	},
	difficulty: {
		ts: 'number',
		doc: 'How hard, from 0 (sure to work) to 100 (can\'t work).',
		resolve: (world,v) => Number.isInteger(v) && v >= 0 && v <= 100 ? ok(v) : no( 'a difficulty is a whole number from 0 to 100, not '+JSON.stringify(v) )
	},
	area: {
		ts: 'AreaId',
		doc: 'An Area\'s id: a settlement\'s ("ebbingMereSettlement"), one of the world\'s places ("ebbingMere"), or a quest\'s new Area ("area8a").',
		resolve: (world,v) => typeof v === 'string' && world.areaHash[v] ? ok(world.areaHash[v]) : no( 'no Area has the id '+JSON.stringify(v)+' (the Areas: '+Object.keys(world.areaHash).join(', ')+')' )
	},
	// What the world has promised (world.register, staging.js; Staging.md): a quest's thing, person or group, staged or made real.
	promised: {
		ts: 'PromisedId',
		doc: 'The id of something the world has promised (its register, Staging.md): a quest\'s thing, person or group, such as "t2a", staged or made real.',
		resolve: (world,v) => typeof v === 'string' && world.register[v] ? ok(world.register[v]) : no( 'nothing was promised by the id '+JSON.stringify(v)+' (the register holds only what was promised)' )
	},
	// Whom a fight is with: a person, or a group the world promised (its record); the one who speaks for a group is the group.
	opponent: {
		ts: 'PersonId | PromisedId',
		doc: 'A person\'s id, or a group\'s, such as "f8ausurper": creatures or people promised in an Area (Staging.md).',
		resolve: (world,v) => {
			if( typeof v !== 'string' ) return no( 'whom to fight is an id (a string), not '+JSON.stringify(v) );
			let r = world.register[v];
			if( r && r.type === 'group' ) return ok(r);
			let p = VerbTypes.person.resolve(world,v);
			let group = p.refused ? null : Staging.groupOf(world,p.value);
			return group && group.fate !== 'killed' ? ok(group) : p;	// the group killed, one raised is their own
		}
	},
	// Whatever has a fate: anyone who may be fought, or a thing, met or only promised yet: its id.
	fated: {
		ts: 'PersonId | ThingId | PromisedId',
		doc: 'A person\'s, a group\'s or a thing\'s id, met or only promised yet ("f3aevil").',
		resolve: (world,v) => {
			let r = typeof v === 'string' && world.register[v];
			let real = typeof v === 'string' && (world.personAnywhere(v,true) || world.itemList.find( t => t.id === v ) || goneById(world,v));
			return r && ['group','person','thing'].includes(r.type) || real ? ok(v) : no( 'no person, group or thing, real or promised, has the id '+JSON.stringify(v) );
		}
	},
	// What the game says happened (reports.js), whole and well made.
	report: {
		ts: 'Report',
		doc: 'What happened, as one sentence: word is kill, make or destroy; by, on and with are who did it, whom or what it befell (never null), and what with; uid is the sim\'s own id for one of its own, id the game\'s; how, a word for the cause; n, how many; area, the sim\'s Area it happened in, or null; time, never after the clock; left, for one of a group killed, how many of it still live, else null.',
		resolve: (world,v) => { let bad = Reports.shape(world,v); return bad ? no(bad) : ok(v); }
	},
	outcome: {
		ts: '\'kill\' | \'subdue\' | \'flee\' | \'lose\'',
		doc: 'How a fight ends, for who: kill, subdue (beat them), flee, or lose. Chosen, until the game has combat (Ken, 12 Dec 2026, d1).',
		resolve: (world,v) => ['kill','subdue','flee','lose'].includes(v) ? ok(v) : no( 'a fight ends kill, subdue, flee or lose, not '+JSON.stringify(v) )
	},
	hours: {
		ts: 'number',
		doc: 'Whole hours, 1 to 24.',
		resolve: (world,v) => Number.isInteger(v) && v >= 1 && v <= 24 ? ok(v) : no( 'hours are a whole number from 1 to 24, not '+JSON.stringify(v) )
	},
	legacy: {
		ts: 'LegacyId',
		doc: 'A Legacy\'s id, such as "airMage" (Legacies).',
		resolve: (world,v) => typeof v === 'string' && Legacies[v] ? ok(v) : no( 'no Legacy "'+v+'" (they are '+Object.keys(Legacies).join(', ')+')' )
	},
	level: {
		ts: 'number',
		doc: 'A Legacy\'s level, a whole number from 0 (none) up.',
		resolve: (world,v) => Number.isInteger(v) && v >= 0 ? ok(v) : no( 'a level is a whole number, 0 or more, not '+JSON.stringify(v) )
	},
	tomeLevel: {
		ts: 'number',
		doc: 'A tome\'s level: 1, 2 or 3 ("Fisher I" to "Fisher III"; tomes.js).',
		resolve: (world,v) => Number.isInteger(v) && v >= 1 && v <= Tomes.numerals.length ? ok(v) : no( 'a tome\'s level is 1, 2 or 3, not '+JSON.stringify(v) )
	},
	// A way to get a thing someone has, done rather than said (QuestTypes.routes; Ken, 12 Dec 2026).
	way: {
		ts: 'string',
		doc: 'A way to get a thing someone has, done: buy, bribe, intimidate, service, gift, steal, force, legacy (QuestTypes.routes).',
		resolve: (world,v) => {
			let ways = Object.keys(QuestTypes.routes).filter( id => QuestTypes.routes[id].item && ['deed','both','legacy'].includes(QuestTypes.routes[id].by) );
			return ways.includes(v) ? ok(v) : no( 'a way is one of '+ways.join(', ')+', not '+JSON.stringify(v) );
		}
	},
	itemKind: {
		ts: 'ItemKindId',
		doc: 'An item kind\'s id, such as "crowbar": the specific thing, whose use is its broad class (itemKinds.json; vox holds the master table).',
		resolve: (world,v) => typeof v === 'string' && world.itemKinds[v] ? ok(world.itemKinds[v]) : no( 'no item kind "'+v+'" (the sim knows '+(Object.keys(world.itemKinds).join(', ') || 'none yet')+')' )
	},
	price: {
		ts: 'number',
		doc: 'A whole number of measures of salt, 0 or more: what was agreed.',
		resolve: (world,v) => Number.isInteger(v) && v >= 0 ? ok(v) : no( 'a price is a whole number of measures of salt, 0 or more, not '+JSON.stringify(v) )
	},
	delta: {
		ts: 'number',
		doc: 'A change, a whole number from '+Mind.feelings.least+' to '+Mind.feelings.most+', not 0: up warms, down cools.',
		resolve: (world,v) => Number.isInteger(v) && v !== 0 && v >= Mind.feelings.least && v <= Mind.feelings.most ? ok(v) : no( 'a change is a whole number from '+Mind.feelings.least+' to '+Mind.feelings.most+', not 0, not '+JSON.stringify(v) )
	},
	mindPart: {
		ts: '\'opinions\' | \'goals\' | \'limits\' | \'fear\'',
		get doc() { return 'A part of a mind that is only what they think: opinions (topic: stance), goals, limits (what they won\'t do), their one fear (one of: '+MindTables.fears.join(', ')+').'; },	// mindTables.js loads after this
		resolve: (world,v) => ['opinions','goals','limits','fear'].includes(v) ? ok(v) : no( 'a part of the mind is opinions, goals, limits or fear, not '+JSON.stringify(v) )
	},
	job: {
		ts: 'JobId',
		doc: 'A job\'s id, as the sim knows jobs (dataAspect.js), such as "fisher" or "miner".',
		resolve: (world,v) => typeof v === 'string' && JobTypeHash[v] && JobTypeHash[v].isJobType ? ok(JobTypeHash[v]) : no( 'no job "'+v+'" (the jobs: '+Object.keys(JobTypeHash).filter( id => JobTypeHash[id].isJobType && !JobTypeHash[id].isChild ).join(', ')+')' )
	},
	office: {
		ts: 'string',
		doc: 'An office of the town, by its name, such as "headman" (the town\'s offices: World.officeHash).',
		resolve: (world,v) => typeof v === 'string' && v in world.officeHash ? ok(v) : no( 'the town has no office "'+v+'" (its offices: '+(Object.keys(world.officeHash).join(', ') || 'none')+')' )
	},
	habit: {
		ts: '\'drink\' | \'pray\' | \'visit\' | \'shop\' | \'play\' | \'beg\'',
		doc: 'A habit, as an activity of the day: drink (at the tavern), pray (at the temple), visit (kin), shop, play, beg.',
		resolve: (world,v) => Routine.habits.includes(v) ? ok(v) : no( 'a habit is one of '+Routine.habits.join(', ')+', not '+JSON.stringify(v) )
	},
	guild: {
		ts: 'GuildId',
		doc: 'A guild\'s id, from the world\'s canon (its guilds).',
		resolve: (world,v) => typeof v === 'string' && Canon.World.guilds.some( g => g.id === v ) ? ok( Canon.World.guilds.find( g => g.id === v ) ) : no( 'no guild "'+v+'" (the world\'s: '+Canon.World.guilds.map( g => g.id ).join(', ')+')' )
	},
	household: {
		ts: 'PlaceId',
		doc: 'A home\'s id, such as "Waller-21".',
		resolve: (world,v) => {
			let h = typeof v === 'string' && world.settlements.reduce( (found,c) => found || c.householdList.find( x => x.id === v ), undefined );
			return h ? ok(h) : no( 'no home has the id '+JSON.stringify(v) );
		}
	}
};

// ---- The checks verbs share: each a reason to refuse, or null ---------------------------------

let VerbChecks = {};
VerbChecks.alive = (p,what) => p.isAlive ? null : p.id+' is dead'+(what ? ', and can\'t '+what : '');
// Why a thing can't change hands: a quest of the quest language still needs it (a plot thing: world.qdl, game/questHost.js),
// and only that quest's own act moves it; or null. What the game reports is a fact, never refused.
VerbChecks.neededBy = (world,thing,caller) => world.qdl && !caller.quest && caller.role !== 'game' ? world.qdl.things[thing.id] || null : null;
// The refusal when b is out of a's reach, saying where each is; null when within reach.
VerbChecks.reach = function(world,a,b) {
	if( Where.inReach(world,a,b) ) return null;
	let where = e => { let p = Where.placeOf(e); return (p ? 'at '+p.id+' in ' : 'in the open of ')+Where.areaOf(world,e); };
	return b.id+' is out of '+a.id+'\'s reach ('+a.id+' is '+where(a)+', '+b.id+' '+where(b)+'): go to them first';
};
// The game (vox) reports what happened in its own world, where it judged reach itself.
VerbChecks.gameReach = (world,a,b,caller) => caller && caller.role === 'game' ? null : VerbChecks.reach(world,a,b);

return { VerbTypes, VerbChecks };

});
