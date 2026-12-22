Module.add( 'knowledge', ()=>{

// Knowledge (Plan.md, phase 8; NPC Minds.md, 12): who knows what, how they came to know it, and how
// it spreads. The canon and the sim are the Author's truth; a person knows only their share of it.
//
// A fact: { id, text, about: [ids], kind, scope, settlement, circle, holders, juice, urgency, secret, sure, supersedes, by, day, at }
//   scope: who knows it without being told (Knowledge.scopes):
//     world:   everyone, the player too (the lexicon, the Spearing);
//     settlement: everyone who lives in one settlement (settlement: its Area's id): a marriage, an office, a house that burned;
//     circle:  one person's circle (circle: { kind, of }), a household, kin, workmates or friends;
//     holders: only those named in holders (an affair, a debt between two);
//     self:    one person (holders has only them).
//   holders: personId -> { from, day, at, sure }: those who know it besides the scope: from is how
//     ('was there', 'treated them', 'their own', or the id of who told them); at is the game minute;
//     sure is 0 to 1.
//   juice: how readily it is passed on (0 never, 1 always), before traits and trust.
//   urgency: how fast it travels (Knowledge.urgencies): news (days), stir (hours), alarm (minutes).
//   sure: how true it is, as the town has it (a rumor is 0.5); supersedes: the fact it corrects.
//   by: who made it: 'sim' (from the town as built or as it runs), 'author', 'actor'.
// Everything is plain data on world.knowledge, so a save holds it; spreading rolls on a generator of
// its own (seeded by the town and the day), so the sim's days run as they did without it.

let Knowledge = {};
Knowledge.scopes = ['world','settlement','circle','holders','self'];
Knowledge.circleKinds = ['household','kin','work','friends'];
Knowledge.kinds = ['canon','rumor','life','illness','secret','place','event','established'];
Knowledge.friendAt = 40;			// a relationship this warm or warmer makes them friends (a circle)
Knowledge.fadePerDay = 0.97;		// what a told rumor keeps of its sureness each day
Knowledge.forgetBelow = 0.2;		// a told rumor this unsure is forgotten

Knowledge.fresh = () => ({ facts: {}, next: 1, day: null, rounds: null, gaps: [], told: 0 });

function state(world) {
	console.assert( world.knowledge && world.knowledge.facts, 'Knowledge: world.knowledge is made with the town (Knowledge.seed)' );
	return world.knowledge;
}
let alive = (world,id) => { let p = world.find(id); return !!(p && p.isAlive && p.mind); };
// Those who know and tell (tw4, Ken 22 Dec 2026: news runs in every running settlement): the people of the home
// settlement and of every settlement that ticks (World.ticking), with minds, the player not among them.
let residents = world => [...new Set([ world.home, ...world.ticking ])].flatMap( c => c.personList.list ).filter( p => p.isAlive && p.mind && p !== world.player );
// Whether someone lives in the settlement of that Area: of its people, and no visitor (a visitor knows only what they're
// told, visitors.js; one of its own come home knows as its people do).
let livesIn = (world,personId,areaId) => { let p = personId !== 'player' && world.find(personId); return !!(p && p.isAlive && p.community && p.community.areaId === areaId && p.community.personList.list.includes(p) && !Visitors.isVisitor(p)); };

// Loud: a fact in the shape above. Returns the errors.
Knowledge.check = function(world,f) {
	let errors = [];
	if( typeof f.text !== 'string' || !f.text ) errors.push('text');
	if( !Array.isArray(f.about) ) errors.push('about: a list of ids (may be empty)');
	if( !Knowledge.kinds.includes(f.kind) ) errors.push('kind: one of '+Knowledge.kinds.join(', '));
	if( !Knowledge.scopes.includes(f.scope) ) errors.push('scope: one of '+Knowledge.scopes.join(', '));
	if( f.scope === 'settlement' && !(world.communityHash[f.settlement]) ) errors.push('settlement: the Area id of a settlement built');
	if( f.scope === 'circle' && !(f.circle && Knowledge.circleKinds.includes(f.circle.kind) && alive(world,f.circle.of)) ) errors.push('circle: { kind: one of '+Knowledge.circleKinds.join(', ')+', of: a living person }');
	if( !f.holders || typeof f.holders !== 'object' ) errors.push('holders: an object');
	else Object.keys(f.holders).forEach( id => { if( !alive(world,id) && id !== 'player' ) errors.push('holders: no living person "'+id+'"'); } );
	if( f.scope === 'self' && Object.keys(f.holders || {}).length !== 1 ) errors.push('self: exactly one holder');
	if( !(f.juice >= 0 && f.juice <= 1) ) errors.push('juice: 0 to 1');
	if( !Knowledge.urgencies[f.urgency] ) errors.push('urgency: one of '+Object.keys(Knowledge.urgencies).join(', '));
	if( !(f.sure > 0 && f.sure <= 1) ) errors.push('sure: above 0, up to 1');
	return errors;
};

// Adds a fact (checked loudly) and returns it.
Knowledge.add = function(world,fact) {
	let k = state(world);
	let f = Object.assign( { about: [], holders: {}, juice: 0, urgency: 'news', secret: false, sure: 1, supersedes: null, circle: null, settlement: null, day: world.verbs.time().day, at: minuteNow(world) }, fact );
	Object.values(f.holders).forEach( h => { if( h.at === undefined ) h.at = h.day === f.day ? f.at : h.day*24*60; } );	// given by day only: from that day's start
	let errors = Knowledge.check(world,f);
	if( errors.length ) throw new Error( 'Knowledge.add: "'+f.text+'": '+errors.join('; ') );
	f.id = 'k'+(k.next++);
	k.facts[f.id] = f;
	return f;
};

// The author or the actor makes a fact canon from then on (NPC Minds.md: establish). An actor's fact
// is held by the person it plays, and no one else until it spreads.
Knowledge.establish = function(world,fact,by,personId) {
	if( !['author','actor'].includes(by) ) throw new Error( 'Knowledge.establish: by the author or the actor, not '+by );
	if( by === 'actor' && !alive(world,personId) ) throw new Error( 'Knowledge.establish: the actor establishes as the person it plays; no one "'+personId+'"' );
	let f = Object.assign( { kind: 'established', scope: 'holders', juice: 0.3 }, fact, { by } );
	if( by === 'actor' ) f.holders = Object.assign( {}, f.holders, { [personId]: { from: 'their own', day: world.verbs.time().day, at: minuteNow(world), sure: 1 } } );
	return Knowledge.add(world,f);
};

// A correction ("the miners got out"): a new fact that supersedes the old, held at first by whoever
// learned the truth; it spreads like any other, and recall shows the newest a person holds.
Knowledge.correct = function(world,factId,text,holders,by) {
	let old = state(world).facts[factId];
	if( !old ) throw new Error( 'Knowledge.correct: no fact "'+factId+'"' );
	return Knowledge.add( world, { text, about: old.about.slice(), kind: old.kind, scope: 'holders', holders, juice: Math.max(old.juice,0.3), secret: old.secret, supersedes: factId, by } );
};

// ---- Circles and who knows -----------------------------------------------------------------------

// The ids in one person's circle of a kind.
Knowledge.circle = function(world,kind,ofId) {
	let p = world.find(ofId);
	console.assert( p && p.mind, 'Knowledge.circle: no person "'+ofId+'"' );
	let live = list => list.filter( x => x && x.isAlive && x.mind && x !== p ).map( x => x.id );
	if( kind === 'household' ) return p.household ? live(p.household.memberList) : [];
	if( kind === 'kin' ) return live( [p.spouse, p.mother, p.father].concat( p.childList, p.mother ? p.siblingList : [] ) );
	if( kind === 'work' ) return p.venue ? live(p.venue.workerArray) : [];
	if( kind === 'friends' ) return Object.entries(p.mind.relationships).filter( ([id,r]) => r.value >= Knowledge.friendAt && alive(world,id) ).map( ([id]) => id );
	throw new Error( 'Knowledge.circle: no circle "'+kind+'" (Knowledge.circleKinds)' );
};
// Everyone someone shares a circle with: whom they talk with day to day, and so whom they tell.
Knowledge.contacts = function(world,id) {
	let all = new Set();
	Knowledge.circleKinds.forEach( kind => Knowledge.circle(world,kind,id).forEach( x => all.add(x) ) );
	return [...all];
};

// How this person holds the fact: { from, sure }, or null when they don't know it.
Knowledge.holding = function(world,personId,f) {
	if( f.holders[personId] ) return f.holders[personId];
	if( f.scope === 'world' ) return { from: 'everyone knows', sure: f.sure };
	if( f.scope === 'settlement' && livesIn(world,personId,f.settlement) ) return { from: 'everyone here knows', sure: f.sure };
	let p = personId !== 'player' && world.find(personId);
	if( f.scope === 'circle' && p && p.community && livesIn(world,personId,p.community.areaId) && (f.circle.of === personId || Knowledge.circle(world,f.circle.kind,f.circle.of).includes(personId)) ) return { from: 'their '+f.circle.kind, sure: f.sure };
	return null;
};

// Every fact this person knows, newest correction only.
Knowledge.known = function(world,personId) {
	let facts = Object.values(state(world).facts);
	let mine = facts.map( f => ({ f, h: Knowledge.holding(world,personId,f) }) ).filter( x => x.h );
	let superseded = new Set( mine.filter( x => x.f.supersedes ).map( x => x.f.supersedes ) );
	return mine.filter( x => !superseded.has(x.f.id) );
};

// What this person knows of someone, somewhere, something or a topic. about: an id, or words. Every
// resident knows every other's name, trade and home (a town of fewer than 99). Says plainly when they
// know nothing; a topic the whole world knows nothing of is a gap in the world, logged for Ken
// (world.knowledge.gaps), never invented.
Knowledge.recall = function(world,personId,about) {
	console.assert( typeof about === 'string' && about, 'Knowledge.recall: about is an id or words' );
	let subject = world.find(about);
	let words = subject ? null : about.toLowerCase();
	let matches = f => subject ? f.about.includes(about) : f.text.toLowerCase().includes(words);
	let facts = Knowledge.known(world,personId).filter( x => matches(x.f) ).map( x => ({ id: x.f.id, text: x.f.text, kind: x.f.kind, from: x.h.from, sure: x.h.sure, secret: x.f.secret }) );
	let seen = [];
	let me = personId !== 'player' && world.find(personId);
	let resident = !!(me && me.community && livesIn(world,personId,me.community.areaId));	// one of its people, no visitor
	if( subject && subject.mind && subject.isAlive && resident && subject.community === me.community ) {
		let v = world.verbs;
		seen.push( v.name(about)+', '+v.job(about)+', '+v.age(about)+(subject.household ? ', of the '+subject.household.text.title+' home' : '') );
	}
	if( !facts.length && !seen.length && !subject && !Object.values(state(world).facts).some(matches) ) {
		let k = state(world);
		if( !k.gaps.includes(about) ) k.gaps.push(about);
	}
	return { about, facts, seen, none: !facts.length && !seen.length };
};

// ---- Seeding: what the built town knows ----------------------------------------------------------

// Whether a patient would have seen this healer (and so the healer knows their ailments), or why not.
Knowledge.seesHealer = function(world,patient,healer) {
	if( patient === healer ) return 'their own';
	let trust = (patient.mind.relationships[healer.id] || { value: 0 }).value;
	if( trust < -30 ) return 'distrusts '+world.verbs.name(healer.id);
	if( patient.jobType.id === 'bum' && !healer.mind.traits.some( t => t === 'kind' || t === 'generous' ) ) return 'can\'t pay, and '+world.verbs.name(healer.id)+' doesn\'t treat for nothing';
	if( patient.mind.traits.includes('proud') && patient.mind.body.ailments.every( a => !/injury|chest|eyes/.test(a) ) ) return 'too proud to go for '+patient.mind.body.ailments.join(' or ');
	return true;
};
// Ailments few take to a healer: only the careful or the worried go for them.
Knowledge.minorAilments = ['bad teeth','sleeps badly','a bad knee in the wet','aching hands'];
// Whether the healer knows this one ailment of a patient who'd see them, or why not.
Knowledge.toldHealer = function(world,patient,healer,ailment) {
	let sees = Knowledge.seesHealer(world,patient,healer);
	if( sees !== true ) return sees;
	if( Knowledge.minorAilments.includes(ailment) && !patient.mind.traits.some( t => t === 'cautious' || t === 'gloomy' ) ) return 'never thought '+ailment+' worth a healer\'s time';
	return true;
};

Knowledge.healerJobs = ['medic','doctor','nurse'];

// The town as built: its canon (offices, places, rumors), each person's life events, ailments and
// secrets, and its empty buildings. Run once when the town is made (world.js).
Knowledge.seed = function(world,seed) {
	world.knowledge = Knowledge.fresh();
	let v = world.verbs;
	let today = v.time().day;
	let people = residents(world);
	let rng = Generate.generatorFor( seed+':knowledge' );
	let s = Canon.Data.settlement;
	// The town's story names its residents and its workplaces (canonData.js), so it is known only in the
	// town it was written for (world.story; Sim): a test town of another seed has none of it.
	if( world.story ) {
		s.places.forEach( p => Knowledge.add( world, { text: p.name+': '+p.text, kind: 'canon', scope: 'settlement', settlement: world.homeArea, by: 'sim' } ) );
		s.offices.forEach( o => Knowledge.add( world, { text: Canon.officeText( o, v.name(o.holder) ), about: [o.holder], kind: 'canon', scope: 'settlement', settlement: world.homeArea, by: 'sim' } ) );
		s.troubles.forEach( t => Knowledge.add( world, { text: t.text, about: t.about.slice(), kind: 'canon', scope: 'settlement', settlement: world.homeArea, by: 'sim' } ) );
		s.opening.forEach( o => Knowledge.add( world, { text: o.text, about: o.about.slice(), kind: 'event', scope: 'settlement', settlement: world.homeArea, by: 'sim' } ) );	// the town's opening: everyone knows what is happening as the player arrives
		// A rumor is whispered: a third of the town has heard it, unsure, and it spreads.
		s.rumors.forEach( r => {
			let holders = {};
			people.forEach( p => { if( rng.chance(1/3) ) holders[p.id] = { from: 'heard it', day: today, sure: 0.5 }; } );
			Knowledge.add( world, { text: r.text, about: r.about.slice(), kind: 'rumor', scope: 'holders', holders, juice: 0.6, sure: 0.5, by: 'sim' } );
		});
	}
	let healers = people.filter( p => Knowledge.healerJobs.includes(p.jobType.id) );
	people.forEach( p => {
		let name = v.name(p.id);
		p.mind.backstory.events.forEach( e => {
			if( e.by === 'sim' ) {
				// Births, marriages, deaths: the town's to know.
				if( e.age > 0 || e.with ) Knowledge.add( world, { text: name+' '+e.text+' (when '+p.text.nameFirst+' was '+e.age+')', about: [p.id].concat( e.with && e.with !== p.id ? [e.with] : [] ), kind: 'life', scope: 'settlement', settlement: p.community.areaId, by: 'sim' } );
				return;
			}
			// A rolled event: theirs and their household's; with someone, theirs too. One that is also a
			// secret of theirs (an affair) is only the secret, below: their household doesn't know it.
			if( p.mind.secrets.some( sec => sec.text === e.text ) ) return;
			let holders = {};
			if( e.with && alive(world,e.with) ) holders[e.with] = { from: 'was there', day: today, sure: 1 };
			Knowledge.add( world, { text: name+' '+e.text+' (when '+p.text.nameFirst+' was '+e.age+')', about: [p.id].concat( e.with ? [e.with] : [] ), kind: 'life', scope: 'circle', circle: { kind: 'household', of: p.id }, holders, juice: 0.2, by: 'sim' } );
		});
		p.mind.body.ailments.forEach( a => {
			let holders = {};
			healers.forEach( h => { if( Knowledge.toldHealer(world,p,h,a) === true ) holders[h.id] = { from: 'treated them', day: today, sure: 1 }; } );
			Knowledge.add( world, { text: name+': '+a, about: [p.id], kind: 'illness', scope: 'circle', circle: { kind: 'household', of: p.id }, holders, juice: 0.15, by: 'sim' } );
		});
		p.mind.secrets.forEach( sec => {
			let holders = { [p.id]: { from: 'their own', day: today, sure: 1 } };
			// The other in it knows it too, unless it's kept from them (a cheat, a theft never found out).
			if( sec.about && alive(world,sec.about) && /affair|strayed|with \S+ (on|when)/.test(sec.text) ) holders[sec.about] = { from: 'was there', day: today, sure: 1 };
			Knowledge.add( world, { text: name+' '+sec.text, about: [p.id].concat( sec.about ? [sec.about] : [] ), kind: 'secret', scope: 'holders', holders, juice: 0.9, secret: true, by: 'sim' } );
		});
	});
	world.home.derelictList.list.forEach( d => Knowledge.add( world, { text: d.text.title+' ('+d.id+'): '+d.why, about: [d.id], kind: 'place', scope: 'settlement', settlement: world.homeArea, by: 'sim' } ) );
	world.knowledge.day = today;
	world.knowledge.rounds = {};
	Object.keys(Knowledge.urgencies).forEach( id => world.knowledge.rounds[id] = minuteNow(world) );
};

// ---- Spreading -----------------------------------------------------------------------

// How readily this person passes things on, and keeps a secret.
function tongue(p) {
	let t = p.mind.traits;
	return (t.includes('gossip') ? 2 : 1) * (t.includes('discreet') ? 0.3 : 1) * (t.includes('gregarious') ? 1.3 : 1) * (t.includes('shy') ? 0.6 : 1);
}
function keepsSecrets(p) {
	return p.mind.limits.some( l => /promise/.test(l) ) || p.mind.traits.includes('discreet');
}

// How fast a fact travels (Ken, 5 Dec 2026: "the mill burned down" is all over town in minutes, while
// who owes whom creeps along for weeks). every: game minutes between rounds of telling; base: a round's
// chance a juice-1 fact passes between two who share a circle; stale: game minutes after which a teller
// passes it on half as readily (old news goes unsaid).
Knowledge.urgencies = {
	news:	{ every: 24*60,	base: 0.08,	stale: 7*24*60,	text: 'travels in days and weeks' },	// a debt, an ailment, who's courting
	stir:	{ every: 60,	base: 0.12,	stale: 24*60,	text: 'travels in hours' },				// a quarrel in the market, a stranger at the gate
	alarm:	{ every: 5,		base: 0.35,	stale: 3*60,	text: 'travels in minutes' }			// the mill burned down, a child is missing
};
let minuteNow = world => Math.floor( world.clock.time / 60000 );

// One round of telling, for the facts given: each passes from those who hold it to those they share a
// circle with, by its juice, the teller's tongue, how they feel about the listener and how fresh it is
// to them; a secret slowly, and never from one who keeps secrets. People retell what they heard lately,
// so what the town knew when it was built stays roughly where it was, and a new happening travels.
function tellRound(world,facts,rng,now) {
	let k = state(world);
	let byId = {};
	residents(world).forEach( p => byId[p.id] = p );
	let day = world.verbs.time().day;
	facts.forEach( f => {
		let u = Knowledge.urgencies[f.urgency];
		// Who holds it now: the named holders and, for a circle's fact, the circle.
		let holders = Object.keys(f.holders).filter( id => byId[id] );
		if( f.scope === 'circle' ) holders = [...new Set( holders.concat( [f.circle.of], Knowledge.circle(world,f.circle.kind,f.circle.of) ).filter( id => byId[id] ) )];
		holders.forEach( id => {
			let teller = byId[id];
			if( f.secret && keepsSecrets(teller) ) return;
			let mine = f.holders[id] || { sure: f.sure, at: f.at };	// a circle's member holds it from when it was made
			let fresh = Math.pow( 0.5, (now - mine.at) / u.stale );
			Knowledge.contacts(world,id).forEach( to => {
				let them = world.find(to);
				if( them.offStage ) return;	// not here to be told: off stage (Staging.md)
				if( Knowledge.holding(world,to,f) ) return;
				let feel = (teller.mind.relationships[to] || { value: 0 }).value;
				let chance = u.base * fresh * f.juice * tongue(teller) * (feel >= 30 ? 1.5 : feel < 0 ? 0.3 : 1) * (f.secret ? 0.15 : 1);
				if( rng.chance(chance) ) {
					f.holders[to] = { from: id, day, at: now, sure: mine.sure * 0.9 };
					k.told++;
				}
			});
		});
	});
}
let spreads = f => f.scope !== 'world' && f.scope !== 'settlement' && f.juice > 0;

// Once a game day: the news round, and told rumors fade; the faintest are forgotten.
Knowledge.newDay = function(world,seed) {
	let k = state(world);
	let today = world.verbs.time().day;
	let facts = Object.values(k.facts).filter( f => spreads(f) && f.urgency === 'news' );
	tellRound( world, facts, Generate.generatorFor( seed+':knowledge:'+today ), minuteNow(world) );
	let byId = {};
	residents(world).forEach( p => byId[p.id] = p );
	Object.values(k.facts).filter( f => f.kind === 'rumor' ).forEach( f => Object.entries(f.holders).forEach( ([id,h]) => {
		if( typeof h.from !== 'string' || !byId[h.from] ) return;	// fades only what was told by someone
		h.sure *= Knowledge.fadePerDay;
		if( h.sure < Knowledge.forgetBelow ) delete f.holders[id];
	}));
	k.day = today;
};

// Called each step (world.js): the rounds of the faster urgencies that came due since the last step,
// each for its facts still fresh enough to tell (within four stale spans); then a new day's round.
Knowledge.update = function(world,seed) {
	let k = state(world);
	let now = minuteNow(world);
	Object.entries(Knowledge.urgencies).filter( ([id]) => id !== 'news' ).forEach( ([id,u]) => {
		let live = Object.values(k.facts).filter( f => spreads(f) && f.urgency === id && now - f.at < 4*u.stale );
		let next = k.rounds[id] + u.every;
		for( ; next <= now ; next += u.every ) {
			if( live.length ) tellRound( world, live, Generate.generatorFor( seed+':knowledge:'+id+':'+next ), next );
		}
		k.rounds[id] = next - u.every;
	});
	if( k.day !== world.verbs.time().day ) Knowledge.newDay(world,seed);
};

// ---- Queries, as a person ------------------------------------------------------------------------

// A read-only view of what one person knows, for a query written in JS (Plan.md: queries run "as" a
// person). Everything it returns is a copy; each call checks the deadline, and the query fails loudly
// when it runs past it.
Knowledge.as = function(world,personId,deadline) {
	let p = world.find(personId);
	if( !p || !p.mind || !p.isAlive ) throw new Error( 'Knowledge.as: no living person "'+personId+'"' );
	let v = world.verbs;
	let check = () => { if( Date.now() > deadline ) throw new Error( 'Knowledge query: ran past its time, as '+personId ); };
	let copy = x => JSON.parse( JSON.stringify(x) );
	return Object.freeze({
		me: Object.freeze({ id: p.id, name: v.name(p.id), job: v.job(p.id), age: p.age }),
		people: () => { check(); return residents(world).filter( o => o.community === p.community ).map( o => ({ id: o.id, name: v.name(o.id), job: v.job(o.id), age: o.age }) ); },
		facts: (filter = {}) => {	// filter is optional: { kind, about } narrow it
			check();
			return Knowledge.known(world,personId).filter( x => (!filter.kind || x.f.kind === filter.kind) && (!filter.about || x.f.about.includes(filter.about)) ).map( x => copy({ id: x.f.id, text: x.f.text, kind: x.f.kind, about: x.f.about, from: x.h.from, sure: x.h.sure }) );
		},
		recall: about => { check(); return copy( Knowledge.recall(world,personId,about) ); }
	});
};

// Runs fn(view) as the person, within ms milliseconds; returns a copy of its answer.
Knowledge.query = function(world,personId,fn,ms = 200) {	// ms is optional: a query of a few hundred facts takes a few
	console.assert( typeof fn === 'function', 'Knowledge.query: fn(view) is a function' );
	let deadline = Date.now() + ms;
	let answer = fn( Knowledge.as(world,personId,deadline) );
	if( Date.now() > deadline ) throw new Error( 'Knowledge query: ran past its time ('+ms+' ms), as '+personId );
	return answer === undefined ? undefined : JSON.parse( JSON.stringify(answer) );
};

return { Knowledge };

});
