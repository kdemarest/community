Module.add( 'rubric', ()=>{

// Aims for a quest, or a lead that could become one (Quests.md, "The rubric's role now"; Ken, 5 and
// 6 Dec 2026). Eight criteria, all from data: four about the quest itself (r1 to r4: variety, choice,
// consequence, people), four about it and this player now (r5 to r8: stakes, class fit, novelty,
// relevance), so the same quest can rank high for a newcomer and low for a veteran. Each is scored 0 to 3,
// times its weight; the total is out of 100, over the criteria that could be scored (a player with no
// class yet leaves class fit out, and says so). With quests this dynamic it is more "try for this" than a
// pass mark: it ranks leads for the director and types for a lead. Gates (g1 to g3) are pass or fail,
// reported beside the score.
//
// Everything is scored from a candidate: { kind ('quest' or 'lead'), id, title, text, source, activities,
// ways ([{ text, activities }]), people, places, things (ids), giver, endings (ways it can end), choices
// (choices the player is offered that move it on), consequences ({ relationship, world, fate }), roots
// (people's goals, secrets, quarrels or debts it turns on), urgency, scope, gives (needs it meets) }.
// Rubric.fromQuest and Rubric.fromLead make one.

let Rubric = {};

// ---- The player's classes (Flogue's legacies, dataLegacy.js) ---------------------------------------
// The ten best defined there, as community needs them: what each is strong at and weak at (Happen's
// activities), and what they carry from the start (kit: a thing, and the activities it serves).
// Flogue has sixteen more, sketched only (Rubric.otherClasses); they can be added the same way.
Rubric.classes = {
	archer:		{ text: 'master of the bow; Flogue\'s note would make it a hunter: snares, animal calls, camouflage', strong: ['fight','gather','explore'], weak: ['persuade','make'], kit: [ { thing: 'a bow', activities: ['fight','gather'] }, { thing: 'snares', activities: ['gather'] } ] },
	blaster:	{ text: 'crafts bombs and mines, and blasts through what stands in the way', strong: ['fight','make'], weak: ['sneak','persuade'], kit: [ { thing: 'a satchel of blasting powder', activities: ['fight','make','explore'] } ] },
	brawler:	{ text: 'lifts, hurls and bashes; stuns with club and rock', strong: ['fight','protect'], weak: ['sneak','learn'], kit: [ { thing: 'a club', activities: ['fight'] } ] },
	druid:		{ text: 'brings life to the lifeless deep: grows plants to fight, hide and heal, and tends a private garden', strong: ['gather','heal','explore','make'], weak: ['trade','fight'], kit: [ { thing: 'a pouch of seeds', activities: ['gather','heal'] } ] },
	illusionist: { text: 'what is reality but what you claim? mimicry, mirror images, a borrowed face, better prices', strong: ['persuade','sneak','trade'], weak: ['fight','make'], kit: [ { thing: 'a hand mirror', activities: ['sneak','persuade'] } ] },
	monk:		{ text: 'self-discipline makes the body a weapon: open hand, jaguar speed, healing trance', strong: ['fight','protect','heal'], weak: ['trade','make'], kit: [] },
	ninja:		{ text: 'they can\'t hit what they never see: unseen, scentless, dark-sighted, catches what is thrown', strong: ['sneak','find','explore'], weak: ['persuade','standing'], kit: [ { thing: 'a dark cloak', activities: ['sneak'] } ] },
	soldier:	{ text: 'sword and armor are their meat and potatoes', strong: ['fight','protect','standing'], weak: ['sneak','solve'], kit: [ { thing: 'a sword', activities: ['fight','protect'] }, { thing: 'armor', activities: ['protect'] } ] },
	tinker:		{ text: 'lord of constructs, even ones they ride: builds, repairs and reprograms automatons', strong: ['make','solve','find'], weak: ['persuade','heal'], kit: [ { thing: 'a tinker\'s tools', activities: ['make','solve'] } ] },
	airMage:	{ text: 'the winds move enemies where they will: shove, pull, leap, steal breath', strong: ['fight','explore','protect'], weak: ['make','trade'], kit: [] }
};
Rubric.otherClasses = ['assassin','alchemist','cleric','decimage','earthMage','enchanter','hoplite','neuromancer','planarMage','possessor','priest','ranger','tamer','temporalist','thermaturge','trapper'];

// ---- The criteria ---------------------------------------------------------------------------------
// weight may be a function of the player's record (novelty counts for more to a newcomer).
Rubric.newcomerActs = 20;	// a player who has done fewer things than this is new
Rubric.criteria = {
	r1: { half: 'quest', title: 'Variety',		weight: 3, scale: 'one activity (pure fetch), to four or more kinds' },
	r2: { half: 'quest', title: 'Choice',		weight: 3, scale: 'one way through, to several ways and a decision that matters' },
	r3: { half: 'quest', title: 'Consequence',	weight: 3, scale: 'only a reward, to the world changes (a relationship, the town, a fate)' },
	r4: { half: 'quest', title: 'People',		weight: 2, scale: 'strangers, to it turns on named people\'s goals, secrets, quarrels or debts' },
	r5: { half: 'fit',   title: 'Stakes',		weight: 2, scale: 'old news about one person, to an alarm for the whole town' },
	r6: { half: 'fit',   title: 'Class fit',	weight: 2, scale: 'none of their class\'s strengths, to two or more and one stretch' },
	r7: { half: 'fit',   title: 'Novelty',		weight: rec => Rubric.actsDone(rec) < Rubric.newcomerActs ? 3 : 2, scale: 'what they did lately and where they have been, to a new activity, new ground, unlike their last quests' },
	r8: { half: 'fit',   title: 'Relevance',	weight: 2, scale: 'nothing of theirs in it, to a need met, something they carry, someone they know' }
};
Rubric.gates = {
	g1: 'Playable: every activity it needs has a verb in community today',
	g2: 'Honest giver: whoever offers it is alive',
	g3: 'Reachable: every person, place and thing in it exists'
};

// ---- The player's record --------------------------------------------------------------------------
// What the fit half reads: { class (an id of Rubric.classes, or null until session zero), did (activity
// -> times), visited (place id -> first day), recent (the last quests finished: { id, source, giver,
// activities }), companions (ids, at most three), logAt (how much of the verbs' log is counted) }.
Rubric.companionsMax = 3;	// Ken, 5 Dec 2026
Rubric.recentKept = 5;
Rubric.freshRecord = function(classId) {
	if( classId !== null && !Rubric.classes[classId] ) throw new Error( 'Rubric: no class "'+classId+'" (they are '+Object.keys(Rubric.classes).join(', ')+')' );
	let did = {};
	Object.keys(Happen.activities).forEach( a => did[a] = 0 );
	return { class: classId, did, visited: {}, recent: [], companions: [], logAt: 0, questsDone: [] };
};
Rubric.actsDone = rec => Object.values(rec.did).reduce( (s,n) => s+n, 0 );

// The verbs a player's action counts as (an activity), from Happen.activities' verbs; goTo counts as
// exploring only on the way to somewhere they have never been.
let verbActivity = { pay: 'trade', give: 'carry', take: 'carry', persuade: 'persuade' };

// Called each step (world.js): where the player is, what they did through the verbs since last time,
// and the quests they finished (each one's declared activities count as done).
Rubric.update = function(world) {
	let rec = world.playerRecord;
	console.assert( rec, 'Rubric: world.playerRecord is made with the town (world.js)' );
	let v = world.verbs;
	let day = v.time().day;
	let here = v.whereIs('player');
	if( here && rec.visited[here] === undefined ) rec.visited[here] = day;
	let log = world.verbLog;
	for( ; rec.logAt < log.length ; rec.logAt++ ) {
		let e = log[rec.logAt];
		if( e.by !== 'player' || e.refused ) continue;
		if( verbActivity[e.verb] ) rec.did[verbActivity[e.verb]]++;
		if( e.verb === 'goTo' && rec.visited[e.args.to] === undefined ) rec.did.explore++;
	}
	world.questList.filter( r => r.status === 'complete' && !rec.questsDone.includes(r.id) ).forEach( r => {
		rec.questsDone.push(r.id);
		let acts = r.data.activities || [];	// optional: a quest that names none adds none
		acts.forEach( a => rec.did[a]++ );
		rec.recent.unshift({ id: r.id, source: 'authored', giver: null, activities: acts.slice() });
		rec.recent = rec.recent.slice(0,Rubric.recentKept);
	});
};

// What the player lacks now, for r14: salt to live on, a bed (no home of their own), healing.
Rubric.playerNeeds = function(world) {
	let p = world.player;
	let needs = [];
	if( p.salt < 20 ) needs.push('salt');
	if( !p.household ) needs.push('lodging');
	if( p.mind && p.mind.body.ailments.length ) needs.push('healing');
	return needs;
};

// ---- Candidates -----------------------------------------------------------------------------------

let kindOf = (world,id) => {
	let x = world.find(id);
	if( !x ) return null;
	if( x.mind || x === world.player ) return 'person';
	if( world.itemList.find( t => t.id === id ) ) return 'thing';
	return 'place';
};

// An authored quest: its declared activities, its aliases (fixed ids, or those filled now), its endings,
// its choices that set a stage, whom it helps and what it makes.
Rubric.fromQuest = function(world,questId) {
	let q = Quest.Data[questId];
	if( !q ) throw new Error( 'Rubric.fromQuest: no quest "'+questId+'"' );
	if( q.endless ) throw new Error( 'Rubric.fromQuest: '+questId+' is endless (small talk): there is nothing to score' );
	if( !q.activities ) throw new Error( 'Rubric.fromQuest: '+questId+' names no activities (Quest.Data.'+questId+'.activities: what it asks of the player)' );
	let run = world.questList.find( r => r.id === questId );
	let ids = Object.values( run && run.alias ? run.alias : {} ).concat( Object.values(q.aliases || {}).filter( x => typeof x === 'string' ) );
	ids = [...new Set(ids)];
	let stages = Object.values(q.stages);
	let topics = Object.values(q.topics || {});
	return {
		kind: 'quest', id: questId, title: q.title, text: q.summary || q.title, source: 'authored',
		activities: q.activities.slice(), ways: [],
		people: ids.filter( id => kindOf(world,id) === 'person' && id !== 'player' ),
		places: ids.filter( id => kindOf(world,id) === 'place' ),
		things: ids.filter( id => kindOf(world,id) === 'thing' ).concat( q.makes || [] ),
		giver: null,
		endings: stages.filter( s => s.complete || s.fail ).length,
		choices: topics.filter( t => t.player !== undefined && t.stage !== undefined ).length,
		consequences: { relationship: !!(q.grateful && q.grateful.length), world: false, fate: q.activities.includes('choose') },	// world: an authored quest doesn't say what it changes yet (making a thing isn't changing the world)
		roots: [], urgency: null, scope: null, gives: []
	};
};

// A lead (happenings.js): its activities and ways; a person's happening, secret, quarrel or goal is rooted
// in them; a town's happening changes the world; a need's lead meets that need.
Rubric.fromLead = function(world,lead) {
	let acts = [...new Set( lead.activities.concat( lead.ways.flatMap( w => w.activities ) ) )];
	let h = lead.source === 'happening' ? world.happenings.list.find( x => x.text === lead.text ) : null;
	let roots = ['secret','conflict','goal'].includes(lead.source) || (h && ['debtDue','brawl','courting','escort'].includes(h.kind)) ? lead.about.slice() : [];
	return {
		kind: 'lead', id: lead.id, title: lead.text.slice(0,60), text: lead.text, source: lead.source,
		activities: acts, ways: lead.ways,
		people: lead.about.filter( id => kindOf(world,id) === 'person' ),
		places: lead.about.filter( id => kindOf(world,id) === 'place' ),
		things: [], giver: lead.giver,
		endings: Math.max( 1, lead.ways.length ),
		choices: lead.ways.length,
		consequences: { relationship: lead.about.some( id => kindOf(world,id) === 'person' ), world: !!(h && h.scope !== 'person'), fate: acts.includes('choose') },
		roots, urgency: lead.urgency, scope: h ? h.scope : null, gives: lead.source === 'need' ? [lead.need] : []
	};
};

// ---- Scoring --------------------------------------------------------------------------------------

let clamp = n => Math.max( 0, Math.min( 3, n ) );

let urgencyStakes = { news: 1, stir: 2, alarm: 3 };

Rubric.score = function(world,c) {
	let rec = world.playerRecord;
	let v = world.verbs;
	let cls = rec.class ? Rubric.classes[rec.class] : null;
	let out = {};
	let put = (id,score,why) => out[id] = { score: clamp(score), why };
	let n = c.activities.length;
	put('r1', n-1, n+' kind'+(n === 1 ? '' : 's')+' of activity: '+c.activities.join(', '));
	let ways = Math.max( c.endings, c.choices, c.ways.length );
	let decides = c.activities.includes('choose');
	put('r2', (ways >= 3 ? 2 : ways >= 2 ? 1 : 0) + (decides ? 1 : 0), ways+' way'+(ways === 1 ? '' : 's')+' through'+(decides ? ', and a choice that matters' : ''));
	let cons = Object.entries(c.consequences).filter( ([,x]) => x ).map( ([k]) => k );
	put('r3', cons.length + (cons.length ? 1 : 0), cons.length ? 'changes: '+cons.join(', ') : 'only a reward');
	put('r4', (c.people.length ? 1 : 0) + (c.roots.length ? 1 : 0) + (c.roots.length && c.people.length >= 2 ? 1 : 0), c.people.length ? c.people.length+' named '+(c.people.length === 1 ? 'person' : 'people')+(c.roots.length ? ', turning on what they want, hide or owe' : '') : 'no one named');
	// Stakes from data: a happening's urgency, and more when it befalls the town; an authored quest says
	// neither yet, so what it can change stands in (a fate, a relationship).
	let stakes = c.urgency ? urgencyStakes[c.urgency] + (c.scope === 'town' ? 1 : 0) : 1 + (c.consequences.fate ? 1 : 0) + (c.people.length >= 3 ? 1 : 0);
	put('r5', stakes, c.urgency ? c.urgency+(c.scope ? ', befalling '+(c.scope === 'town' ? 'the town' : 'a '+c.scope) : '') : 'what it can change: '+(cons.join(', ') || 'little'));
	if( !cls ) out.r6 = { score: null, why: 'the player has no class yet (session zero)' };
	else {
		let strong = c.activities.filter( a => cls.strong.includes(a) );
		let stretch = c.activities.filter( a => !cls.strong.includes(a) );
		put('r6', (strong.length >= 2 ? 2 : strong.length) + (strong.length && stretch.length ? 1 : 0), (strong.length ? rec.class+' is strong at '+strong.join(', ') : 'none of '+rec.class+'\'s strengths')+(stretch.length && strong.length ? '; a stretch: '+stretch.join(', ') : ''));
	}
	let fresh = c.activities.filter( a => !rec.did[a] );
	let newPlaces = c.places.filter( id => rec.visited[id] === undefined );
	let explores = c.activities.includes('explore') && (c.source === 'place' || !c.places.length);
	let last = rec.recent.slice(0,3);
	let alike = last.filter( r => r.source === c.source || (r.giver && r.giver === c.giver) || r.activities.filter( a => c.activities.includes(a) ).length*2 > Math.max(1,c.activities.length) );
	let novel = [ fresh.length ? 'never done: '+fresh.join(', ') : null, explores || newPlaces.length ? (explores ? 'somewhere unknown' : 'new ground: '+newPlaces.length+' of '+c.places.length+' places') : null, !alike.length ? (last.length ? 'unlike their last quests' : 'their first quest') : null ].filter( x => x );
	put('r7', novel.length, novel.length ? novel.join('; ') : 'all familiar');
	// A need's lead was made because the player needs it (the reverse driver); any other gives what they lack now.
	let needs = c.source === 'need' ? c.gives : Rubric.playerNeeds(world).filter( x => c.gives.includes(x) );
	let carried = world.player.inventory.list.map( t => t.id ).filter( id => c.things.includes(id) );
	let kit = cls ? cls.kit.filter( k => k.activities.some( a => c.activities.includes(a) ) ).map( k => k.thing ) : [];
	let comp = c.people.filter( id => rec.companions.includes(id) );
	let felt = c.people.filter( id => { let p = world.find(id); let r = p && p.mind && p.mind.relationships.player; return r && Math.abs(r.value) >= 10; } );
	let rel = [ needs.length ? 'gives what they need: '+needs.join(', ') : null, carried.length ? 'uses what they carry: '+carried.join(', ') : kit.length ? 'their kit serves: '+kit.join(', ') : null, comp.length ? 'a companion has a stake: '+comp.map( id => v.name(id) ).join(', ') : felt.length ? 'someone they feel strongly about: '+felt.map( id => v.name(id) ).join(', ') : null ].filter( x => x );
	put('r8', rel.length + (needs.length || comp.length ? 1 : 0), rel.length ? rel.join('; ') : 'nothing of theirs in it');
	let gates = {
		g1: (() => { let none = c.activities.filter( a => !Happen.activities[a].verbs.length ); return { pass: !none.length, why: none.length ? 'no verb yet for '+none.join(', ') : 'every activity has a verb' }; })(),
		g2: !c.giver ? { pass: true, why: 'no giver: the player comes on it' } : (() => { let alive = v.isAlive(c.giver); return { pass: alive, why: alive ? v.name(c.giver)+' offers it' : c.giver+' is dead' }; })(),
		g3: (() => { let missing = c.people.concat(c.places, c.things.filter( t => !(Quest.Data[c.id] && (Quest.Data[c.id].makes || []).includes(t)) )).filter( id => !world.find(id) ); return { pass: !missing.length, why: missing.length ? 'missing: '+missing.join(', ') : 'all there' }; })()
	};
	let weightOf = id => { let w = Rubric.criteria[id].weight; return typeof w === 'function' ? w(rec) : w; };
	let sum = h => { let g = 0, m = 0; Object.entries(out).filter( ([id,r]) => r.score !== null && (!h || Rubric.criteria[id].half === h) ).forEach( ([id,r]) => { g += r.score*weightOf(id); m += 3*weightOf(id); } ); return m ? Math.round(100*g/m) : null; };
	return { total: sum(null), quest: sum('quest'), fit: sum('fit'), criteria: out, gates, scored: Object.values(out).filter( r => r.score !== null ).length };
};

return { Rubric };

});
