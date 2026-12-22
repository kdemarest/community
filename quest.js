Module.add( 'quest', ()=>{

// The quest runtime (NPC Minds.md, d1; Plan.md, phase 3). A quest is a JS object shaped like
// Skyrim's: aliases (its cast, filled when it starts), numbered stages that stick, objectives for the
// journal, and topics (what people say about it, gated by stage and condition). The quests themselves
// are in questData.js; the shape, as the author model reads it, is Quest.typeText below, which
// verbs.d.ts carries after the verbs.
//
// Stages stick (Ken: "one can satisfy a quest condition right in the middle of what a casual observer
// might consider a pure sequence"). A stage is a fact about the world, not a place in a script: each
// step, a running quest jumps to the highest stage above its own whose `when` holds, so anyone (the
// sim, the player, a mind in conversation) can finish a stage at any moment. A quest never goes back.
//
// Every effect goes through the verbs (verbs.js): a quest's functions get w, a handle that calls as
// { role:'author', quest:<id> }, so what a quest did is in world.verbLog under its name. Conditions
// (when, if, start, an alias's test) get a handle that may only ask: an action there throws.
//
// Talk: Quest.talkStart(world,person) opens a conversation with the player, talkChoose picks one of
// the choices offered, talkEnd leaves. Each line is said through the verb say, so it is recorded and
// the page shows it. The dialog view (viewDialog.js) and tools/quests.js's automatic player both talk
// through these.

let Quest = {
	Data: {}	// the quests by id, in the order the greetings are tried (questData.js)
};

Quest.questFields	= ['title','summary','start','repeat','endless','makes','aliases','stages','topics','grateful','activities'];
Quest.stageFields	= ['when','do','log','objective','marker','complete','fail','setBy'];
Quest.topicFields	= ['who','at','player','greet','goodbye','if','say','do','stage','then','next','once','end'];
Quest.reservedList	= ['id','stage','speaker','reached','minutesSince','anyone','player'];	// names an alias can't take
Quest.aliasKindList	= ['person','thing','place'];
Quest.thenDepthMax	= 20;	// a topic's then leading to another's, so many deep, is a loop
Quest.jumpMax		= 100;	// stages entered in one step, so many, is a loop

let stageListCache = new WeakMap();

// One quest in one world: where it stands. Saved with the sim; its data is static (saved as its path).
class QuestRun {
	constructor(id) {
		console.assert( Quest.Data[id], 'QuestRun: no quest has the id '+id );
		this.id = id;
		this.data = Quest.Data[id];
		this.reset();
	}
	reset() {
		this.status		= 'waiting';	// waiting (to start), running, complete, failed
		this.stage		= null;
		this.alias		= {};			// alias name: the id that fills it
		this.reachedAt	= {};			// stage: the game time it was reached
		this.said		= {};			// topic id: true, for topics said once
		this.waitingFor	= null;			// why a waiting quest hasn't started, for tools/quests.js
	}
	get isEnded() {
		return this.status === 'complete' || this.status === 'failed';
	}
	stageData(stage) {
		let s = this.data.stages[stage];
		console.assert( s || stage === 0, 'Quest '+this.id+' has no stage '+stage );
		return s || {};	// stage 0 may be left out: it is only the start
	}
	// The stage numbers in order; made once per quest, since the quest's data doesn't change.
	get stageList() {
		if( !stageListCache.has(this.data) ) stageListCache.set( this.data, Object.keys(this.data.stages).map(Number).sort( (a,b) => a-b ) );
		return stageListCache.get(this.data);
	}
}

// ---- Checking a quest ------------------------------------------------------------------------
// Every error in one quest, as a list of strings (empty when it is good). The world is optional: with
// it, fixed alias ids are checked against what exists. Quest.setup refuses to run quests with errors,
// and the author's quests (Plan.md, phase 2) are judged by it, then by tools/quests.js.

let isFn = v => typeof v === 'function';
let isText = v => typeof v === 'string' && v.length > 0 || isFn(v);

Quest.validate = function(id,data,world) {
	let errors = [];
	let err = (where,msg) => errors.push( id+(where ? '.'+where : '')+': '+msg );
	if( !data || typeof data !== 'object' ) {
		err('','a quest is an object');
		return errors;
	}
	Object.keys(data).forEach( k => { if( !Quest.questFields.includes(k) ) err(k,'not a quest field (they are '+Quest.questFields.join(', ')+')'); } );
	if( typeof data.title !== 'string' || !data.title ) err('title','every quest has a title');
	if( data.activities !== undefined && !(Array.isArray(data.activities) && data.activities.length && data.activities.every( a => Happen.activities[a] )) ) err('activities','activities lists what the quest asks of the player, from '+Object.keys(Happen.activities).join(', '));
	if( data.start !== undefined && !isFn(data.start) ) err('start','start is a function (w) => boolean');
	if( data.makes !== undefined ) {
		if( !Array.isArray(data.makes) || !data.makes.every( t => typeof t === 'string' && /^[A-Za-z][A-Za-z0-9]*$/.test(t) ) ) err('makes','makes lists the ids of the things the quest makes (w.make): letters and digits');
		else data.makes.forEach( t => {
			// Already in the world, and not because this quest made it (a loaded save): a clash.
			let madeHere = world && world.verbLog.some( e => e.verb === 'make' && !e.refused && e.by === 'quest:'+id && e.args.thing === t );
			if( world && world.find(t) && !madeHere ) err('makes',t+' is already a thing in the world: make a new one, or use it as it is');
			let other = Object.keys(Quest.Data).find( q => q !== id && (Quest.Data[q].makes || []).includes(t) );
			if( other ) err('makes',t+' is made by quest '+other+' too: give it another id');
		});
	}

	let aliases = data.aliases || {};
	Object.entries(aliases).forEach( ([name,spec]) => {
		let where = 'aliases.'+name;
		if( Quest.reservedList.includes(name) ) err(where,'"'+name+'" is reserved (q.'+name+' means something else); name the alias otherwise');
		if( typeof spec === 'string' ) {
			if( world && !world.find(spec) && !world.home.personList.find( p => p.id === spec ) ) err(where,'nothing in the world has the id "'+spec+'"');
			return;
		}
		let kinds = spec && typeof spec === 'object' ? Object.keys(spec) : [];
		if( kinds.length !== 1 || !Quest.aliasKindList.includes(kinds[0]) ) {
			err(where,'an alias is an id, or one of { person: test }, { thing: test }, { place: test }');
			return;
		}
		let tests = Array.isArray(spec[kinds[0]]) ? spec[kinds[0]] : [spec[kinds[0]]];
		if( !tests.length || !tests.every(isFn) ) err(where,'a test is a function (w, id, q) => boolean, or a list of them, tried in order');
	});
	let isAlias = name => aliases[name] !== undefined;
	if( data.grateful !== undefined && (!Array.isArray(data.grateful) || !data.grateful.every( n => isAlias(n) && (aliases[n].person || typeof aliases[n] === 'string') )) ) err('grateful','grateful lists aliases of people, those the quest helps (influence.js)');

	let stages = data.stages;
	if( !stages || typeof stages !== 'object' ) {
		err('stages','every quest has stages: { 10: {...}, 20: {...} }');
		stages = {};
	}
	let stageNums = Object.keys(stages).map(Number);
	Object.entries(stages).forEach( ([key,s]) => {
		let where = 'stages.'+key;
		if( !/^\d+$/.test(key) ) err(where,'a stage is a whole number, 0 or more');
		if( !s || typeof s !== 'object' ) {
			err(where,'a stage is an object');
			return;
		}
		Object.keys(s).forEach( k => { if( !Quest.stageFields.includes(k) ) err(where+'.'+k,'not a stage field (they are '+Quest.stageFields.join(', ')+')'); } );
		if( s.when !== undefined && !isFn(s.when) ) err(where+'.when','when is a function (w, q) => boolean');
		if( s.when !== undefined && key === '0' ) err(where+'.when','stage 0 is where a quest starts: use the quest\'s start instead');
		if( s.do !== undefined && !isFn(s.do) ) err(where+'.do','do is a function (w, q) => void');
		if( s.log !== undefined && !isText(s.log) ) err(where+'.log','log is text, or a function (w, q) => text');
		if( s.objective !== undefined && !isText(s.objective) ) err(where+'.objective','objective is text, or a function (w, q) => text');
		if( s.marker !== undefined && !isAlias(s.marker) ) err(where+'.marker','a marker names an alias, not "'+s.marker+'"');
		if( s.complete !== undefined && s.complete !== true ) err(where+'.complete','complete is true or left out');
		if( s.fail !== undefined && s.fail !== true ) err(where+'.fail','fail is true or left out');
		if( s.complete && s.fail ) err(where,'a stage completes the quest or fails it, not both');
		if( s.setBy !== undefined && !(Array.isArray(s.setBy) && s.setBy.every(isAlias)) ) err(where+'.setBy','setBy lists aliases (the people whose minds may set this stage)');
	});
	if( data.endless ) {
		if( stageNums.some( n => stages[n].complete || stages[n].fail ) ) err('endless','an endless quest never completes or fails');
	}
	else if( !stageNums.some( n => stages[n].complete ) ) {
		err('stages','no stage has complete: true, so the quest can never end (or mark it endless)');
	}
	let isStage = n => n === 0 || stageNums.includes(n);

	let topics = data.topics || {};
	let nextSet = {};
	let thenSet = {};
	Object.values(topics).forEach( t => {
		if( t && Array.isArray(t.next) ) t.next.forEach( n => nextSet[n] = true );
		if( t && typeof t.then === 'string' ) thenSet[t.then] = true;
	});
	let hasDynamicThen = Object.values(topics).some( t => t && isFn(t.then) );
	Object.entries(topics).forEach( ([tid,t]) => {
		let where = 'topics.'+tid;
		if( !t || typeof t !== 'object' ) {
			err(where,'a topic is an object');
			return;
		}
		Object.keys(t).forEach( k => { if( !Quest.topicFields.includes(k) ) err(where+'.'+k,'not a topic field (they are '+Quest.topicFields.join(', ')+')'); } );
		if( t.who !== 'anyone' && !isAlias(t.who) ) err(where+'.who','who names an alias, or is \'anyone\'; not '+JSON.stringify(t.who));
		let kinds = ['player','greet','goodbye'].filter( k => t[k] !== undefined );
		if( kinds.length > 1 ) err(where,'a topic is a choice (player), a greet or a goodbye: one of them, not '+kinds.join(' and '));
		if( t.player !== undefined && !isText(t.player) ) err(where+'.player','player is what the player says: text, or a function (w, q) => text');
		if( t.greet !== undefined && t.greet !== true ) err(where+'.greet','greet is true or left out');
		if( t.goodbye !== undefined && t.goodbye !== true ) err(where+'.goodbye','goodbye is true or left out');
		if( !kinds.length && !thenSet[tid] && !hasDynamicThen ) err(where,'a topic with no player, greet or goodbye is a reply, reached by another topic\'s then; none leads here');
		let ats = t.at === undefined ? [] : Array.isArray(t.at) ? t.at : [t.at];
		ats.forEach( n => { if( !Number.isInteger(n) || !isStage(n) ) err(where+'.at','at names stages the quest has, not '+JSON.stringify(n)); } );
		if( data.endless && t.at !== undefined ) err(where+'.at','an endless quest has no stages to be at');
		if( t.if !== undefined && !isFn(t.if) ) err(where+'.if','if is a function (w, q) => boolean');
		let lineOk = l => typeof l === 'string' && l.length > 0 || (l && typeof l === 'object' && typeof l.text === 'string' && (l.who === 'player' || isAlias(l.who)) && Object.keys(l).every( k => k === 'who' || k === 'text' ));
		if( t.say !== undefined && !isFn(t.say) && !(Array.isArray(t.say) ? t.say.length && t.say.every(lineOk) : lineOk(t.say)) ) {
			err(where+'.say','say is a line or a list of lines; a line is text (said by who) or { who: \'player\' or an alias, text }; or a function (w, q) returning those');
		}
		if( t.do !== undefined && !isFn(t.do) ) err(where+'.do','do is a function (w, q) => void');
		if( t.stage !== undefined && !(Number.isInteger(t.stage) && isStage(t.stage) && t.stage !== 0) ) err(where+'.stage','stage names a stage the quest has (not 0), not '+JSON.stringify(t.stage));
		if( typeof t.then === 'string' && !topics[t.then] ) err(where+'.then','no topic "'+t.then+'"');
		if( typeof t.then === 'string' && topics[t.then] && ['player','greet','goodbye'].some( k => topics[t.then][k] !== undefined ) ) err(where+'.then','then leads to a reply (a topic with no player, greet or goodbye); "'+t.then+'" isn\'t one');
		if( t.then !== undefined && typeof t.then !== 'string' && !isFn(t.then) ) err(where+'.then','then is a topic id, or a function (w, q) => topic id');
		if( t.then !== undefined && (t.next !== undefined || t.end !== undefined) ) err(where,'a topic with then leaves next and end to the reply');
		if( t.next !== undefined ) {
			if( !Array.isArray(t.next) || !t.next.length ) err(where+'.next','next lists the topics offered right after this one');
			else t.next.forEach( n => {
				if( !topics[n] ) err(where+'.next','no topic "'+n+'"');
				else if( topics[n].player === undefined ) err(where+'.next','"'+n+'" is offered as a choice, so it needs player');
			});
		}
		if( t.goodbye && (t.next !== undefined || t.then !== undefined) ) err(where,'a goodbye ends the talk: no next or then');
		['once','end'].forEach( k => { if( t[k] !== undefined && t[k] !== true ) err(where+'.'+k,k+' is true or left out'); } );
	});
	return errors;
};

// ---- Running ---------------------------------------------------------------------------------

// The handles a quest's functions get: one that acts, one that only asks.
function actHandle(world,run) {
	return new VerbHandle(world,{ role: 'author', quest: run.id });
}
function askHandle(world,run) {
	return new VerbHandle(world,{ role: 'author', quest: run.id },true);
}

// q, the quest as its functions see it: each alias's id by name, and where the quest stands.
function view(world,run,speaker) {
	let q = Object.assign( {}, run.alias );
	q.id = run.id;
	q.stage = run.stage;
	q.speaker = speaker || null;
	q.reached = n => run.reachedAt[n] !== undefined;
	q.minutesSince = n => {
		if( run.reachedAt[n] === undefined ) throw new Error( 'q.minutesSince('+n+'): the quest hasn\'t reached stage '+n+' (check q.reached first)' );
		return (world.clock.time - run.reachedAt[n]) / (60*1000);
	};
	return q;
}

// A quest's function, called so that any error names the quest and the place in it.
function call(run,where,fn,...args) {
	try {
		return fn(...args);
	}
	catch( e ) {
		if( e.questWhere ) throw e;
		let err = new Error( 'quest '+run.id+', '+where+': '+e.message );
		err.questWhere = where;
		err.cause = e;
		throw err;
	}
}
function textOf(world,run,where,v,speaker) {
	if( !isFn(v) ) return v;
	let text = call(run,where,v,askHandle(world,run),view(world,run,speaker));
	console.assert( typeof text === 'string' && text, 'quest '+run.id+', '+where+': the function returned '+JSON.stringify(text)+', not text' );
	return text;
}

// A quest that names fixed people (an alias given as an id) needs the test cast (world.js).
Quest.needsCast = data => Object.values(data.aliases || {}).some( a => typeof a === 'string' );

// cast: whether the test cast is in town. Without it, the quests that need it aren't run (a town too
// small for them, or a game's own town); world.questsWithoutCast names them.
Quest.setup = function(world,cast) {
	console.assert( typeof cast === 'boolean', 'Quest.setup: say whether the test cast is in town' );
	let ids = Object.keys(Quest.Data).filter( id => cast || !Quest.needsCast(Quest.Data[id]) );
	world.questsWithoutCast = Object.keys(Quest.Data).filter( id => !ids.includes(id) );
	let errors = [];
	ids.forEach( id => errors.push( ...Quest.validate(id,Quest.Data[id],world) ) );
	if( errors.length ) throw new Error( 'The quests have errors:\n  '+errors.join('\n  ') );
	world.questList = ids.map( id => new QuestRun(id) );
	world.questMinute = null;
	world.talk = null;
};

// A loaded save: every quest it runs must still be valid, and a quest added since the save starts fresh.
// Quests left out for want of the test cast (world.questsWithoutCast) stay out.
Quest.afterLoad = function(world) {
	console.assert( Array.isArray(world.questsWithoutCast), 'Quest.afterLoad: a save from before questsWithoutCast (5 Dec 2026); make the town again' );
	let ids = Object.keys(Quest.Data).filter( id => !world.questsWithoutCast.includes(id) );
	let errors = [];
	ids.forEach( id => errors.push( ...Quest.validate(id,Quest.Data[id],world) ) );
	if( errors.length ) throw new Error( 'The quests have errors:\n  '+errors.join('\n  ') );
	ids.forEach( id => {
		if( !world.questList.find( run => run.id === id ) ) world.questList.push( new QuestRun(id) );
	});
};

function candidates(world,kind) {
	if( kind === 'person' ) return world.home.personList.list.filter( p => p.isAlive && p !== world.player );
	if( kind === 'thing' ) return world.itemList.list.slice();
	return [ ...world.home.venueList.list, ...world.siteList.list, ...world.home.householdList.list ];
}

// Fills the aliases and starts the quest, or says why it waits (run.waitingFor).
function tryStart(world,run) {
	let data = run.data;
	if( data.start && !call(run,'start',data.start,askHandle(world,run)) ) {
		run.waitingFor = 'its start doesn\'t hold yet';
		return;
	}
	let alias = {};
	let used = {};
	for( let [name,spec] of Object.entries(data.aliases || {}) ) {
		if( typeof spec === 'string' ) {
			console.assert( world.find(spec), 'quest '+run.id+', aliases.'+name+': nothing in the world has the id "'+spec+'"' );
			alias[name] = spec;
			used[spec] = true;
			continue;
		}
		let kind = Object.keys(spec)[0];
		let tests = Array.isArray(spec[kind]) ? spec[kind] : [spec[kind]];
		let partial = Object.assign( {}, run, { alias: alias } );
		let found = null;
		for( let i=0 ; i<tests.length && !found ; ++i ) {
			let fits = candidates(world,kind).filter( c => !used[c.id] && call(run,'aliases.'+name,tests[i],askHandle(world,run),c.id,view(world,partial)) );
			if( fits.length ) found = fits[Math.randInt(0,fits.length)];	// seeded (Plan.md, phase 1)
		}
		if( !found ) {
			run.waitingFor = 'no '+kind+' fits the alias '+name+' yet';
			return;
		}
		alias[name] = found.id;
		used[found.id] = true;
	}
	run.alias = alias;
	run.status = 'running';
	run.waitingFor = null;
	enter(world,run,0,'start');
}

// The journal: the quest's entry, its log lines and its current objective, on the player's journal.
function journal(world,run,s) {
	let j = world.player.journal;
	let q = view(world,run);
	if( (s.log || s.objective) && !j.get(run.id) ) j.add(run.id,run.data.title);
	if( !j.get(run.id) ) return;
	if( s.objective ) j.objectivesDone(run.id);
	if( s.log ) j.log(run.id,textOf(world,run,'stages.'+run.stage+'.log',s.log));
	if( s.objective ) j.objective(run.id,run.stage,textOf(world,run,'stages.'+run.stage+'.objective',s.objective));
	if( s.marker ) j.mark(run.id,world.find(q[s.marker]));
	if( s.complete || s.fail ) {
		j.objectivesDone(run.id);
		j.setStatus(run.id,s.complete ? 'complete' : 'failed');
	}
}

function enter(world,run,stage,why) {
	let s = run.stageData(stage);
	run.stage = stage;
	run.reachedAt[stage] = world.clock.time;
	journal(world,run,s);
	world.events.emit( 'questStage', { quest: run.id, stage: stage, why: why, objective: s.objective ? world.player.journal.objectiveText(run.id) : null } );
	if( s.do ) call(run,'stages.'+stage+'.do',s.do,actHandle(world,run),view(world,run));
	if( s.complete ) {
		run.status = 'complete';
		Influence.questDone(world,run);	// those it was for like the player better (influence.js)
	}
	if( s.fail ) run.status = 'failed';
}

// The highest stage above the quest's own whose when holds, or null.
function nextStage(world,run) {
	let list = run.stageList.filter( n => n > run.stage && run.data.stages[n].when ).reverse();
	let w = askHandle(world,run);
	for( let n of list ) {
		if( call(run,'stages.'+n+'.when',run.data.stages[n].when,w,view(world,run)) ) return n;
	}
	return null;
}

function advance(world,run) {
	for( let jumps=0 ; run.status === 'running' ; ++jumps ) {
		console.assert( jumps < Quest.jumpMax, 'quest '+run.id+': entered '+Quest.jumpMax+' stages in one step; its whens and dos loop' );
		let n = nextStage(world,run);
		if( n === null ) return;
		enter(world,run,n,'when');
	}
}
Quest.advanceAll = function(world) {
	world.questList.forEach( run => advance(world,run) );
};

// Each step of the sim (Sim.step): running quests jump ahead; once a game minute, waiting quests try
// to start, and an ended repeatable quest begins again.
Quest.update = function(world) {
	let minute = Math.floor( world.clock.time / (60*1000) );
	let newMinute = minute !== world.questMinute;
	world.questMinute = minute;
	world.questList.forEach( run => {
		if( newMinute && run.isEnded && run.data.repeat ) {
			world.player.journal.remove(run.id);
			run.reset();
		}
		if( newMinute && run.status === 'waiting' ) tryStart(world,run);
		advance(world,run);
	});
};

// The verb setStage's check and effect (verbs.js).
Quest.canSetStage = function(world,run,stage,caller) {
	if( run.status !== 'running' ) return run.id+' isn\'t running (it is '+run.status+')';
	if( stage !== 0 && !run.data.stages[stage] ) return run.id+' has no stage '+stage+' (its stages: '+run.stageList.join(', ')+')';
	if( stage <= run.stage ) return run.id+' is at stage '+run.stage+', and stages stick';
	let s = run.data.stages[stage];
	if( s.when && !call(run,'stages.'+stage+'.when',s.when,askHandle(world,run),view(world,run)) ) return 'stage '+stage+'\'s when doesn\'t hold yet';
	if( caller.role === 'actor' ) {
		let mine = (s.setBy || []).filter( name => run.alias[name] === caller.person );
		if( !mine.length ) return 'only '+((s.setBy || []).map( name => run.alias[name] ).join(' or ') || 'the quest itself')+' may set '+run.id+' to stage '+stage;
	}
	return null;
};
Quest.setStage = function(world,run,stage,caller) {
	enter(world,run,stage,caller.role === 'actor' ? caller.person : caller.quest ? 'quest:'+caller.quest : caller.role);
	advance(world,run);
};

// ---- Talk ------------------------------------------------------------------------------------

// Whether a topic of this quest is offered by this person now.
function offered(world,run,tid,personId) {
	let t = run.data.topics[tid];
	if( run.status === 'waiting' ) return false;
	if( t.who === 'anyone' ? personId === world.player.id : run.alias[t.who] !== personId ) return false;
	if( t.at === undefined ? run.status !== 'running' : !(Array.isArray(t.at) ? t.at : [t.at]).includes(run.stage) ) return false;
	if( t.once && run.said[tid] ) return false;
	return !t.if || call(run,'topics.'+tid+'.if',t.if,askHandle(world,run),view(world,run,personId));
}

// The quests in the order their topics are offered: those under way first, then the rest, each in
// Quest.Data's order.
function runsInOrder(world) {
	let list = world.questList.filter( run => run.status !== 'waiting' );
	return [ ...list.filter( run => run.stage > 0 ), ...list.filter( run => !(run.stage > 0) ) ];
}

function topLevel(world,personId) {
	let choices = [];
	runsInOrder(world).forEach( run => {
		let inNext = {};
		Object.values(run.data.topics || {}).forEach( t => (t.next || []).forEach( n => inNext[n] = true ) );
		Object.entries(run.data.topics || {}).forEach( ([tid,t]) => {
			if( t.player !== undefined && !inNext[tid] && offered(world,run,tid,personId) ) choices.push({ quest: run.id, topic: tid });
		});
	});
	return choices;
}

function firstOf(world,personId,kind) {
	for( let run of runsInOrder(world) ) {
		for( let tid in run.data.topics || {} ) {
			if( run.data.topics[tid][kind] && offered(world,run,tid,personId) ) return { run: run, tid: tid };
		}
	}
	return null;
}

function runFor(world,questId) {
	let run = world.questList.find( r => r.id === questId );
	console.assert( run, 'Quest: no quest '+questId );
	return run;
}

// Says the topic's lines, does its effects, and sets what comes next in the talk.
function runTopic(world,run,tid,personId,asChoice,depth=0) {
	console.assert( depth < Quest.thenDepthMax, 'quest '+run.id+', topics.'+tid+': then leads on '+Quest.thenDepthMax+' times; it loops' );
	let talk = world.talk;
	let t = run.data.topics[tid];
	let where = 'topics.'+tid;
	let w = actHandle(world,run);
	let player = world.player.id;
	let sayLine = (who,text) => {
		call(run,where,() => w.say(who,text,who === player ? personId : player));
		talk.lines.push({ who: who, text: text });
	};
	if( asChoice ) sayLine(player,textOf(world,run,where+'.player',t.player,personId));
	if( t.say !== undefined ) {
		let lines = isFn(t.say) ? call(run,where+'.say',t.say,askHandle(world,run),view(world,run,personId)) : t.say;
		lines = Array.isArray(lines) ? lines : [lines];
		lines.forEach( line => {
			if( typeof line === 'string' ) return sayLine(personId,line);
			console.assert( line && typeof line.text === 'string', 'quest '+run.id+', '+where+'.say: a line is text or { who, text }, not '+JSON.stringify(line) );
			sayLine(line.who === 'player' ? player : run.alias[line.who],line.text);
		});
	}
	if( t.once ) run.said[tid] = true;
	if( t.do ) call(run,where+'.do',t.do,w,view(world,run,personId));
	// A topic's stage is set only if the quest hasn't passed it: stages stick.
	if( t.stage !== undefined && run.status === 'running' && t.stage > run.stage ) call(run,where+'.stage',() => w.setStage(run.id,t.stage));
	Quest.advanceAll(world);
	if( t.then !== undefined ) {
		let next = isFn(t.then) ? call(run,where+'.then',t.then,w,view(world,run,personId)) : t.then;
		let reply = run.data.topics[next];
		console.assert( reply && ['player','greet','goodbye'].every( k => reply[k] === undefined ), 'quest '+run.id+', '+where+'.then: "'+next+'" is not a reply of this quest' );
		return runTopic(world,run,next,personId,false,depth+1);
	}
	if( t.end ) {
		talk.ended = true;
		talk.choices = [];
		return;
	}
	let next = (t.next || []).filter( n => offered(world,run,n,personId) ).map( n => ({ quest: run.id, topic: n }) );
	talk.choices = next.length ? next : topLevel(world,personId);
}

// What a person offers the player now, without saying anything: their greeting, their goodbye and
// their choices, as 'quest.topic'. For tools/quests.js's automatic player, and later the actor's context.
Quest.offers = function(world,personId) {
	let person = world.home.personList.find( p => p.id === personId );
	console.assert( person, 'Quest.offers: no person "'+personId+'"' );
	if( !person.isAlive ) return { greet: null, goodbye: null, choices: [] };
	let name = found => found ? found.run.id+'.'+found.tid : null;
	return {
		greet: name(firstOf(world,personId,'greet')),
		goodbye: name(firstOf(world,personId,'goodbye')),
		choices: topLevel(world,personId).map( c => c.quest+'.'+c.topic )
	};
};

// What the conversation shows: who, the lines just said, and the choices, numbered from 0.
Quest.talkState = function(world) {
	let talk = world.talk;
	console.assert( talk, 'Quest.talkState: no one is talking' );
	return {
		person: talk.person,
		lines: talk.lines.slice(),
		ended: talk.ended,
		choices: talk.choices.map( (c,n) => {
			let run = runFor(world,c.quest);
			return { n: n, quest: c.quest, topic: c.topic, text: textOf(world,run,'topics.'+c.topic+'.player',run.data.topics[c.topic].player,talk.person) };
		})
	};
};

// The player starts talking with a person: they greet the player, and the choices are offered.
// Whether the player can talk with the person now: null if so, or why not. Talking needs the person
// within reach (Verbs.inReach), as handing things over does: a quest topic often gives or pays.
// The dead can be "talked with" (the dialog shows their name and no choices).
Quest.canTalk = function(world,personId) {
	let person = world.home.personList.find( p => p.id === personId );
	console.assert( person && person !== world.player, 'Quest.canTalk: no one to talk with is "'+personId+'"' );
	if( !person.isAlive || Verbs.inReach(world,world.player,person) ) return null;
	let where = world.verbs.whereIs(personId);	// a place, or their Area when they are in the open of it
	return world.verbs.name(personId)+' is '+(world.areaHash[where] ? '' : 'at ')+Perception.placeWords(world,where)+', out of earshot';
};

Quest.talkStart = function(world,personId) {
	console.assert( !world.talk, 'Quest.talkStart: the player is already talking with '+(world.talk && world.talk.person)+' (talkEnd first)' );
	let person = world.home.personList.find( p => p.id === personId );
	console.assert( person && person !== world.player, 'Quest.talkStart: no one to talk with is "'+personId+'"' );
	let far = Quest.canTalk(world,personId);
	console.assert( !far, 'Quest.talkStart: '+far+' (check Quest.canTalk first)' );
	world.talk = { person: personId, lines: [], choices: [], ended: false };
	if( !person.isAlive ) {
		world.talk.ended = true;	// the dead say nothing; the dialog shows their name and no choices
		return Quest.talkState(world);
	}
	Influence.talked(world,personId);	// a little liking, once a day (influence.js)
	let greet = firstOf(world,personId,'greet');
	if( greet ) runTopic(world,greet.run,greet.tid,personId,false);
	else world.talk.choices = topLevel(world,personId);
	return Quest.talkState(world);
};

Quest.talkChoose = function(world,n) {
	let talk = world.talk;
	console.assert( talk && !talk.ended, 'Quest.talkChoose: no conversation is open' );
	let c = talk.choices[n];
	console.assert( c, 'Quest.talkChoose: there is no choice '+n+' (there are '+talk.choices.length+')' );
	talk.lines = [];
	runTopic(world,runFor(world,c.quest),c.topic,talk.person,true);
	return Quest.talkState(world);
};

// The player leaves. Unless the person ended the talk, they may say a goodbye. Returns its lines.
Quest.talkEnd = function(world) {
	let talk = world.talk;
	console.assert( talk, 'Quest.talkEnd: no one is talking' );
	talk.lines = [];
	if( !talk.ended ) {
		let goodbye = firstOf(world,talk.person,'goodbye');
		if( goodbye ) runTopic(world,goodbye.run,goodbye.tid,talk.person,false);
	}
	let lines = talk.lines;
	world.talk = null;
	return lines;
};

// ---- The shape, as the author reads it (in verbs.d.ts, after the verbs) ----------------------

Quest.typeText = `
// ---- Quests ----
// A quest is a JS object in Quest.Data, shaped like Skyrim's. Stages stick: each moment, a running
// quest jumps to the highest stage above its own whose when holds, and it never goes back. So a stage
// is a fact about the world ("the player has the ring"), and anyone may bring it about at any time.
// Write each when so that it holds only once the quest has truly got there: if it could hold earlier
// too, add q.stage >= n or q.reached(n). Functions get w (the verbs) and q (this quest).

/** Your quest, as its functions see it: each alias's id by name, and where the quest stands. */
interface QuestView {
    /** Each alias's id, by the alias's name: q.giver. */
    [alias: string]: any;
    id: QuestId;
    /** The current stage. */
    stage: number;
    /** Outside a topic, no one. */
    speaker: PersonId | null;
    /** Whether the quest has been at this stage. */
    reached(stage: number): boolean;
    /** Game minutes since the quest reached this stage (throws if it hasn't). */
    minutesSince(stage: number): number;
}
/** In a topic, q also says who the player is talking with. */
interface TopicView extends QuestView {
    speaker: PersonId;
}
/** A condition only asks (has, isAt, quest...); an action in one throws. */
type Condition = (w: World, q: QuestView) => boolean;
type Effect = (w: World, q: QuestView) => void;
type Text = string | ((w: World, q: QuestView) => string);
type TopicCondition = (w: World, q: TopicView) => boolean;
type TopicEffect = (w: World, q: TopicView) => void;
type TopicText = string | ((w: World, q: TopicView) => string);
/** A line: text, said by the topic's person; or said by the player or another alias. */
type Line = string | { who: 'player' | string; text: string };
/** Whether an id fits an alias: q holds the aliases filled before this one. */
type AliasTest = (w: World, id: string, q: QuestView) => boolean;

interface Stage {
    /** The stage is reached by itself as soon as this holds (and the quest is below it). */
    when?: Condition;
    /** What happens as the stage is reached. */
    do?: Effect;
    /** A line for the player's journal, kept. */
    log?: Text;
    /** What the player should do now; shown until the next stage with an objective. */
    objective?: Text;
    /** The alias the map marks for the objective. */
    marker?: string;
    /** Reaching this stage completes the quest. */
    complete?: true;
    /** Reaching this stage fails the quest. Give it a high number, so it wins the jump. */
    fail?: true;
    /** The aliases whose minds may set this stage in conversation (setStage), when its when holds. */
    setBy?: string[];
}

/**
 * Something a person says about the quest. A choice (player) is offered to the player; a greet is said
 * when the player starts talking; a goodbye when they leave; a topic with none of these is a reply,
 * reached by another topic's then. Its lines are said, then do runs, then stage is set (if the quest
 * hasn't passed it), then then, next or end decides what comes after: next's choices, or the
 * person's other choices again.
 */
interface Topic {
    /** The alias who says it, or 'anyone' (every person: small talk). */
    who: string;
    /** The stages at which it is offered. Left out: while the quest runs. */
    at?: number | number[];
    /** What the player says to choose it. */
    player?: TopicText;
    greet?: true;
    goodbye?: true;
    /** Offered only while this holds. */
    if?: TopicCondition;
    say?: Line | Line[] | ((w: World, q: TopicView) => Line | Line[]);
    do?: TopicEffect;
    /** The stage it moves the quest to. */
    stage?: number;
    /** The reply that follows at once: a topic id, or a function choosing one. */
    then?: string | ((w: World, q: TopicView) => string);
    /** The choices offered right after it, instead of the person's others. Topics named in a next are offered only there. */
    next?: string[];
    /** Said only once. */
    once?: true;
    /** The person ends the conversation after it. */
    end?: true;
}

/** What the player does that is fun (happenings.js, Happen.activities). */
type QuestActivity = 'explore' | 'find' | 'fight' | 'sneak' | 'solve' | 'persuade' | 'trade' | 'carry' | 'protect' | 'heal' | 'make' | 'gather' | 'learn' | 'standing' | 'choose';

interface Quest {
    title: string;
    /** For the people in it and for the author: what it is about, in a sentence or two. */
    summary?: string;
    /** What it asks of the player (scored by the rubric, rubric.js). Every quest that isn't endless names them. */
    activities?: QuestActivity[];
    /** It starts when this holds and its aliases fill. Left out: at once. */
    start?: (w: World) => boolean;
    /** It starts again after it ends. */
    repeat?: true;
    /** It never ends: talk that is always there (small talk). */
    endless?: true;
    /** The ids of the things it makes with w.make, which must be listed here. Until made, w.has says no one carries them. */
    makes?: ThingId[];
    /** The aliases of the people it helps: when it completes, they like the player better (influence.js). */
    grateful?: string[];
    /** The cast: a fixed id, or a test that picks one when the quest starts. A list of tests is tried in order. */
    aliases?: { [name: string]: string | { person: AliasTest | AliasTest[] } | { thing: AliasTest | AliasTest[] } | { place: AliasTest | AliasTest[] } };
    /** By number. Stage 0, the start, may be left out. */
    stages: { [stage: number]: Stage };
    topics?: { [id: string]: Topic };
}

declare const Quest: { Data: { [id: string]: Quest } };
`;

return {
	Quest: Quest,
	QuestRun: QuestRun
}

});
