Module.add('influence',function() {

// Influence (Ken, 5 Dec 2026): to get what you want from someone, you often have to help, impress or
// win over someone else first, and it should be knowable who. Two things, both read from the minds:
//
// - Standing: how a person stands toward the player, as a sum of reasons anyone can read, the way
//   Crusader Kings shows an opinion: their own feeling, plus a word from each person they trust who
//   likes the player. Persuasion rolls against it (verbs.js, persuade).
// - Levers: what would move a person: whom they trust, what they want, what they value, who owes them,
//   whom they can't stand. The Influence button asks the person you're talking with for one lever on
//   someone you're after, one they would know, and one no one has told you yet: so not everyone sends
//   you to the same boatwright.
//
// What the player is after (their aims) is remembered: a quest's current objective that points at a
// person, and anyone they tried and failed to talk round.

let Influence = {};

// Kept on the world, saved with it.
Influence.state = function(world) {
	console.assert( world.influence, 'Influence: the world has no influence state (a save from before 5 Dec 2026? start a new town)' );
	return world.influence;
};
Influence.fresh = () => ({ aims: [], told: {}, earned: {}, talked: {} });

// ---- Standing ------------------------------------------------------------------------------------

Influence.trustAt = 30;		// a relationship this warm or warmer is trust: their word counts
Influence.likeAt = 20;		// someone who likes the player this much will put in a word

// How person stands toward the player: { total, parts: [{ why, amount }] }.
Influence.standing = function(world,personId) {
	let person = world.find(personId);
	console.assert( person && person.mind, 'Influence.standing: no person "'+personId+'"' );
	let player = world.player.id;
	let v = world.verbs;
	let parts = [];
	let own = person.mind.relationships[player];
	if( own && own.value ) parts.push({ why: 'how '+v.name(personId)+' feels about you'+(own.reasons.length ? ' ('+own.reasons.join('; ')+')' : ''), amount: own.value });
	Object.entries(person.mind.relationships).forEach( ([id,r]) => {
		if( id === player || r.value < Influence.trustAt ) return;
		let other = world.find(id);
		if( !other || !other.isAlive || !other.mind ) return;	// the dead put in no word; ancestors have no say
		let likes = other.mind.relationships[player];
		if( !likes || likes.value < Influence.likeAt ) return;
		parts.push({ why: v.name(id)+', whom '+v.name(personId)+' trusts, speaks well of you', amount: Math.round( r.value*likes.value/200 ) });
	});
	return { total: parts.reduce( (s,p) => s+p.amount, 0 ), parts };
};

// ---- Attitude (Ken, 20 Dec 2026) -----------------------------------------------------------------

// "zero is neutral, 5 is warm friendship, -5 or worse prompts fighting": a person's own feeling about the traveller, a step
// for every ten, so from -10 to 10. talk.html shows it by their name; context.js tells them theirs.
Influence.fightAt = -5;
Influence.attitude = p => Math.trunc( (p.mind.relationships[p.world.player.id] || { value: 0 }).value / 10 ) + 0;	// no feeling yet: 0; + 0: never -0
Influence.attitudeWord = n => n <= Influence.fightAt ? 'ready to fight' : n <= -3 ? 'hostile' : n < 0 ? 'wary' : n === 0 ? 'neutral' : n < 3 ? 'friendly' : n < 5 ? 'warm' : 'a warm friend';

// ---- Earning standing (Ken, d2, 5 Dec 2026) ------------------------------------------------------

// What wins someone's liking, and how much (their relationship toward the player, -100 to 100).
Influence.earnFor = {
	quest:	25,	// finishing a quest that was for them (a quest's grateful aliases)
	gift:	10,	// a thing, or coins, given outside any quest: once a day each
	talk:	2,	// a talk: once a day each, up to talkMax in all
	talkMax: 10
};

// Changes how personId feels about the player, with the reason they would give. once: a key, so the
// same kind of thing counts at most once a game day with them (a gift a day, a talk a day).
// Returns the amount it changed by (0 when once has already counted today).
Influence.earn = function(world,personId,amount,reason,once) {
	let person = world.find(personId);
	console.assert( person && person.mind && person !== world.player, 'Influence.earn: no one to win over is "'+personId+'"' );
	let st = Influence.state(world);
	if( once ) {
		let key = personId+':'+once;
		let day = world.town.clock.day;
		if( st.earned[key] === day ) return 0;
		st.earned[key] = day;
	}
	let m = person.mind;
	let rel = Object.assign( {}, m.relationships );
	let r = rel[world.player.id] ? Object.assign( {}, rel[world.player.id], { reasons: rel[world.player.id].reasons.slice() } ) : { value: 0, reasons: [], events: [] };
	let before = r.value;
	r.value = Math.max( -100, Math.min( 100, r.value+amount ) );
	if( !r.reasons.includes(reason) ) r.reasons.push(reason);
	rel[world.player.id] = r;
	m.write('relationships',rel,'sim');
	return r.value - before;
};

// A quest completes: each alias it was for (its grateful list) likes the player better (quest.js).
Influence.questDone = function(world,run) {
	(run.data.grateful || []).forEach( alias => {
		let id = run.alias[alias];
		let person = world.find(id);
		if( person && person.isAlive ) Influence.earn( world, id, Influence.earnFor.quest, 'helped me ('+run.data.title+')' );
	});
};

// The player gives a thing or coins outside any quest: a gift (verbs.js, give and pay).
Influence.gift = function(world,toId,what) {
	return Influence.earn( world, toId, Influence.earnFor.gift, 'gave me '+what, 'gift' );
};

// The player talks with someone: a little liking, once a day, up to talkMax in all (quest.js, talkStart).
Influence.talked = function(world,personId) {
	let st = Influence.state(world);
	let had = st.talked[personId] || 0;
	if( had >= Influence.earnFor.talkMax ) return 0;
	let got = Influence.earn( world, personId, Influence.earnFor.talk, 'we talk now and then', 'talk' );
	st.talked[personId] = had + got;
	return got;
};

// ---- Aims ----------------------------------------------------------------------------------------

// Everyone the player is after, with why: [{ target, why }]. Quests' current markers that are people,
// then the people the player failed to talk round.
Influence.aims = function(world) {
	let aims = [];
	let add = (target,why) => { if( target !== world.player.id && !aims.some( a => a.target === target ) ) aims.push({ target, why }); };
	world.questList.forEach( run => {
		if( run.status !== 'running' || run.stage === null ) return;
		let s = run.stageData(run.stage);
		if( !s.marker ) return;
		let entity = world.find( run.alias[s.marker] );
		if( entity instanceof Person && entity.isAlive ) add( entity.id, world.player.journal.objectiveText(run.id) || run.data.title );
	});
	Influence.state(world).aims.forEach( a => add( a.target, a.why ) );
	return aims;
};

// The player tried to talk someone round and failed: remembered as an aim (verbs.js, persuade).
Influence.failedPersuade = function(world,targetId) {
	let st = Influence.state(world);
	if( !st.aims.some( a => a.target === targetId ) ) st.aims.push({ target: targetId, why: 'talk '+world.verbs.name(targetId)+' round' });
};

// ---- Levers --------------------------------------------------------------------------------------

// What each value responds to, in a sentence about the person ({t} is their name).
Influence.valueText = {
	family:		'{t} lives for their family. Be good to their kin.',
	wealth:		'{t} counts every coin. A fair price, or a bit more, opens doors.',
	faith:		'{t} is devout. They trust the people they see at the temple.',
	honor:		'Keep your word with {t}, and they\'ll keep theirs.',
	freedom:	'{t} hates being told what to do. Ask; don\'t push.',
	knowledge:	'{t} loves to learn. Bring them something new.',
	power:		'{t} wants a say in things. Make them feel important.',
	tradition:	'{t} likes the old ways. Mind your manners with them.',
	craft:		'{t} respects good work. Show them something well made.',
	love:		'{t} has a soft heart. A kind word goes a long way.',
	safety:		'{t} is careful. Show them it\'s safe.',
	justice:	'{t} cares what\'s fair. Don\'t ask a favor; ask for what\'s right.',
	pleasure:	'{t} likes a good time. Buy them a drink.'
};

// Does knower know person well enough to say what moves them? Themselves, family, household,
// coworkers, and anyone with feelings about them either way.
Influence.knowsWell = function(world,knower,person) {
	if( knower === person ) return true;
	let r = knower.mind.relationships[person.id];
	if( r && Math.abs(r.value) >= 20 ) return true;
	if( knower.household && knower.household === person.household ) return true;
	return !!(knower.venue && knower.venue === person.venue);
};

// Every lever on target: [{ key, kind, text, strength, about }], the kinds in turn (below). Keys are stable, so what
// the player was told is remembered (Influence.state(world).told).
Influence.levers = function(world,targetId) {
	let target = world.find(targetId);
	let v = world.verbs;
	let t = v.name(targetId);
	let m = target.mind;
	let levers = [];
	let alive = id => { let p = world.find(id); return p && p.isAlive && !p.noHabits; };
	Object.entries(m.relationships).forEach( ([id,r]) => {
		if( id === world.player.id || !alive(id) ) return;
		let x = v.name(id);
		if( r.value >= Influence.trustAt && !world.find(id).isMinor ) levers.push({ key: 'trust:'+id, kind: 'trust', strength: r.value, about: id,	// a child's word doesn't count
			text: t+' listens to '+x+'. Win '+x+' over, and they\'ll put in a word for you.' });
		if( r.reasons.some( s => /owes me money/.test(s) ) ) levers.push({ key: 'debt:'+id, kind: 'debt', strength: 30, about: id,
			text: x+' owes '+t+' money and never paid it back. Get it back for them, and they\'ll owe you.' });
		if( r.value <= -30 ) levers.push({ key: 'grudge:'+id, kind: 'grudge', strength: -r.value/2, about: id,
			text: t+' can\'t stand '+x+'. Whoever crosses '+x+' is half a friend of '+t+'\'s.' });
	});
	m.goals.forEach( g => levers.push({ key: 'goal:'+g, kind: 'goal', strength: 40,
		text: t+' wants to '+g+'. Help with that, and you\'ll have a friend.' }) );
	m.values.forEach( val => levers.push({ key: 'value:'+val, kind: 'value', strength: 20,
		text: Influence.valueText[val].replace( /\{t\}/g, t ) }) );
	// Strongest first within each kind, and the kinds taken in turn, so hints vary: whom they trust,
	// then what they want, then what they value...
	levers.sort( (a,b) => b.strength - a.strength );
	let kinds = [...new Set( levers.map( l => l.kind ) )];
	let byKind = kinds.map( k => levers.filter( l => l.kind === k ) );
	let mixed = [];
	for( let i = 0 ; mixed.length < levers.length ; i++ ) byKind.forEach( list => { if( list[i] ) mixed.push(list[i]); } );
	return mixed;
};

// What speaker can tell the player about moving target, that no one has told them yet: a lever they
// know, or else the name of someone who knows target well. null when they have nothing new.
Influence.hint = function(world,speakerId,targetId) {
	let speaker = world.find(speakerId), target = world.find(targetId);
	let told = Influence.state(world).told[targetId] || [];
	let v = world.verbs;
	if( Influence.knowsWell(world,speaker,target) ) {
		let lever = Influence.levers(world,targetId).find( l => !told.includes(l.key) );
		if( lever ) return lever;
	}
	// They don't know target well, or have told all they know: who does?
	let who = world.town.personList.list.filter( p => p.isAlive && !p.noHabits && p !== speaker && p !== target &&
		Influence.knowsWell(world,p,target) && Influence.knowsWell(world,speaker,p) && !told.includes('whoKnows:'+p.id) );
	if( !who.length ) return null;
	let best = who.sort( (a,b) => ((target.mind.relationships[b.id] || {value:0}).value) - ((target.mind.relationships[a.id] || {value:0}).value) )[0];
	return { key: 'whoKnows:'+best.id, kind: 'whoKnows', about: best.id, strength: 0,
		text: 'I don\'t know '+v.name(targetId)+' well enough to say. Ask '+v.name(best.id)+'; they know '+v.name(targetId)+' far better than I do.' };
};

// The Influence button: the speaker's one new hint on the first aim they can help with, remembered.
// Returns { target, why, text } or { text } when there is nothing to say.
Influence.ask = function(world,speakerId) {
	let aims = Influence.aims(world);
	if( !aims.length ) return { text: 'You aren\'t after anything from anyone yet.' };
	for( let aim of aims ) {
		let hint = Influence.hint(world,speakerId,aim.target);
		if( !hint ) continue;
		let st = Influence.state(world);
		(st.told[aim.target] || (st.told[aim.target] = [])).push(hint.key);
		let text = aim.target === speakerId && hint.kind !== 'whoKnows' ? Influence.selfText(world,hint)
			: hint.kind === 'trust' && hint.about === speakerId ? world.verbs.name(aim.target)+' listens to me. Do right by me, and I\'ll put in a word for you.'
			: hint.text;
		return { target: aim.target, why: aim.why, kind: hint.kind, text };
	}
	return { text: world.verbs.name(speakerId)+' has nothing to tell you that you haven\'t heard.' };
};

// Asked about themselves, a person says it plainly.
Influence.selfText = function(world,hint) {
	if( hint.kind === 'goal' ) return 'If you want my help, help me first. '+hint.text.replace( /^.*? wants to /, 'I want to ' ).replace( /Help with that.*$/, '' ).trim();
	if( hint.kind === 'trust' ) return 'I trust '+world.verbs.name(hint.about)+'. If they vouch for you, I\'ll listen.';
	return '(You gather it from how they talk.) '+hint.text;
};

return {
	Influence: Influence
}

});
