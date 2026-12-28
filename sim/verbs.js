Module.add( 'verbs', ()=>{

// One registry of verbs (NPC Minds.md, section 7; Plan.md, phase 1, step 3). Every way to read or
// change the world from outside the sim's own tick is a verb here: its arguments, who may call it,
// its check and its effect. Everything else is made from this one table, so a verb can't exist in
// one place and not another (how the old quest.js broke):
//   - JS callers (the sim, tests) use a handle: world.verbs.give('jagna','player','horn').
//     A refusal throws VerbRefused with the reason.
//   - Talk, quests and the game (vox) call them by name: Verbs.call(world,'give',{from,to,thing},caller),
//     and a refusal comes back as { ok:false, refused }.
//   - vox's contract is written from it (tools/contract.js).
// The rows are in verbsAsk.js (asks, and what the game reads), verbsAct.js, verbsLife.js and verbsMake.js; what their arguments may
// be, in verbTypes.js.
//
// A verb is a query (reads the world, changes nothing) or an action (changes it). Each action, and
// every refusal, is recorded in world.verbLog, which is saved with the sim: the notes, /undo and the
// tests read it (Plan.md, phase 10).
//
// Callers: 'sim' (the sim's own code, talk and quests), 'actor' (someone in the moment: a person who acts in talk, or the player),
// 'game' (vox: Staging.md, s11; it reads what it builds an Area from, and reports what happened there) and 'test': a test makes any
// verb happen unilaterally (Ken, 13 Dec 2026), its check skipped. An actor acts only as its own person: the argument a verb names in
// actorAs is filled with the actor, and can't be anyone else.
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

Verbs.callerRoleList = ['sim','actor','test','game'];

// Who is calling: { role:'sim' }, or { role:'actor', person:<PersonId> }; with quest: a quest's name, when it is a quest's act, so
// the record says which.
function assertCaller(caller) {
	console.assert( caller && Verbs.callerRoleList.includes(caller.role), 'Verbs: a caller is { role: '+Verbs.callerRoleList.join('|')+' }, not '+JSON.stringify(caller) );
	console.assert( caller.role !== 'actor' || typeof caller.person === 'string', 'Verbs: an actor caller names its person: { role:\'actor\', person:<id> }' );
}

// ---- The table ---------------------------------------------------------------------------------
// id: { kind, summary, args: [{ id, type, doc, optional }], returns (a query's: its shape, in words), callers,
//       actorAs (the argument an actor fills with itself; false when none is), refuses (the checks, in words),
//       check(world,a,caller) -> a refusal or null, run(world,a,caller),
//       rolls (an action that rolls the dice returns what it rolled, which is recorded with it) }
Verbs.hash = Object.assign( {}, VerbsAsk, VerbsGame, VerbsAct, VerbsLife, VerbsMake );

// ---- Checking the table itself, once, as the module loads ------------------------------------

Object.entries(Verbs.hash).forEach( ([id,verb]) => {
	verb.id = id;
	let where = 'Verbs.hash.'+id;
	console.assert( ['query','action'].includes(verb.kind), where+': kind is query or action' );
	console.assert( typeof verb.summary === 'string' && verb.summary, where+' needs a summary' );
	console.assert( Array.isArray(verb.args), where+' needs args (an array)' );
	verb.args.forEach( arg => {
		console.assert( typeof arg.id === 'string' && VerbTypes[arg.type], where+': argument '+JSON.stringify(arg)+' needs an id and a type from Verbs.typeHash' );
	});
	console.assert( verb.kind !== 'query' || verb.returns, where+': a query says what it returns' );
	console.assert( verb.kind !== 'action' || !verb.returns === !verb.rolls, where+': an action returns nothing (it is recorded instead), unless it rolls: then it returns the roll' );
	console.assert( Array.isArray(verb.callers) && verb.callers.every( r => Verbs.callerRoleList.includes(r) ), where+': callers come from '+Verbs.callerRoleList.join(', ') );
	console.assert( !verb.actorAs || verb.args.find( arg => arg.id === verb.actorAs && arg.type === 'person' ), where+': actorAs names a person argument' );
	console.assert( !verb.callers.includes('actor') || verb.kind === 'query' || verb.actorAs !== undefined, where+': an action an actor may call says which argument is the actor (actorAs), or false when none is and its check looks at the caller' );
	console.assert( !verb.check || typeof verb.check === 'function', where+': check is a function' );
	console.assert( !verb.check || Array.isArray(verb.refuses), where+': a verb with a check lists what it refuses, in words (refuses)' );
	console.assert( typeof verb.run === 'function', where+' needs run' );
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
	if( !verb ) return { refused: 'there is no verb "'+verbId+'"' };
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
			return { verb, refused: verbId+' needs '+arg.id+' ('+VerbTypes[arg.type].ts+')' };
		}
		let r = VerbTypes[arg.type].resolve(world,value);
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
class VerbHandle {
	constructor(world,caller) {
		assertCaller(caller);
		this.world = world;
		this.caller = caller;
	}
}
Object.values(Verbs.hash).forEach( verb => {
	VerbHandle.prototype[verb.id] = function(...values) {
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

// The sim's own handle, and anyone else's (sim.js, talk, tests).
Object.defineProperty( World.prototype, 'verbs', { get() { return new VerbHandle( this, { role: 'sim' } ); } } );
World.prototype.verbsFor = function(caller) { return new VerbHandle(this,caller); };

return { Verbs, VerbRefused, VerbHandle };

});
