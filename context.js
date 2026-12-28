Module.add( 'context', ()=>{

// The context builder (Plan.md, phase 9; NPC Minds.md, 3; "Sample mind and context.md", part 2):
// everything a model playing one person is sent for one turn, built fresh from the sim, from that
// person's point of view. Context.build(world, personId, opts) returns its parts, c1 to c22, in the
// order they are sent: what is the same for everyone first (cached for the whole town), then what is
// the same for every turn with this person (cached for them), then what is fresh each turn. Prompt
// caching reuses the longest unchanged beginning, so nothing that names the person may come before
// their own parts: c1 is written for anyone, and c22, the same for everyone, is sent with c1 to c6.
//
// A part: { id, title, writer (sim, vox, author, actor), cache ('everyone', 'person', 'fresh'), text }.
// A part with nothing in it says so in words the person would think ("You have never met them."),
// because to the model an empty part means the same as a missing one: those words are the truth of
// the sim, not stand-ins. A part the sim can't fill yet (phase 10's memories) says which.

let Context = {};

Context.caches = ['everyone','person','fresh'];
Context.newsDays = 7;		// c6 carries the town's happenings of the last week
Context.talkLines = 30;		// c20 carries at most the last 30 lines of today's talk

// c1: the rules of play, for anyone (so it caches for the whole town).
Context.rules = `You play one person who lives in a town, talking with the player, a traveller. Who you are follows under Self; speak as that person would, in their voice, about what they know, wanting what they want. Keep replies short, the way people talk: one to four sentences.

You never change a fact by saying it. Anything you do to the world (give, pay, go somewhere, set a quest stage) is a tool call. The world checks it and either carries it out or refuses with the reason. Read a refusal and carry on in character.

Say only what your person knows. Before stating a fact you weren't given, call recall(). If they don't know, they don't know; they may guess, saying it is a guess. Nobody in town knows everything: what you were given about the world is what your people tell each other, and other peoples are mostly strangers to you.

You may write notes to the builders with note(), which is never refused. Use it when you wanted to do something the game couldn't let you, or when the world had no answer.

Answer with: what you say, any tool calls, three short replies the player might pick next, and, if anything changed in you, a thought or a change of opinion with its reason.`;

// c22: how to ask for more (cached with c1 to c6). recall() is the actor's tool from phase 10's bridge
// on; until then, Knowledge.recall (knowledge.js) is what it will call.
Context.asking = `recall(about) returns what you know of a person, place, thing or topic: what you saw, what you were told and by whom, and how sure you are. Use it before stating anything you weren't given. When it says you know nothing, you know nothing: say so, or guess and say it's a guess.

note(text, kind) leaves a note for the builders: kind is idea, missing (the world had no answer) or refused (you wanted to do something the game couldn't let you).`;

// A value as indented lines: strings and numbers as they are, lists as dashes, objects as key: value.
// Empty lists, nulls and empty strings are left out (a part says in words when all of it is empty).
Context.lines = function(value,indent = '') {
	let empty = v => v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length) || (v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).some( k => !empty(v[k]) ));
	if( empty(value) ) return '';
	if( typeof value !== 'object' ) return indent+value;
	if( Array.isArray(value) ) return value.filter( v => !empty(v) ).map( v => typeof v === 'object' ? indent+'-\n'+Context.lines(v,indent+'  ') : indent+'- '+v ).join('\n');
	return Object.entries(value).filter( ([,v]) => !empty(v) ).map( ([k,v]) => typeof v === 'object' ? indent+k+':\n'+Context.lines(v,indent+'  ') : indent+k+': '+v ).join('\n');
};

// What a fact looks like in a context: its text, how they came to know it, how sure they are.
Context.factLine = function(world,x) {
	let v = world.verbs;
	let from = world.find(x.h.from) ? 'told by '+v.name(x.h.from) : x.h.from.replace(/^their /,'your ');	// 'their household' (knowledge.js) is the person's own: 'your household'
	return x.f.text+' ('+from+(x.h.sure < 1 ? ', '+Math.round(x.h.sure*100)+'% sure' : '')+')';
};

// ---- The parts -------------------------------------------------------------------------------------

let part = (id,title,writer,cache,text) => {
	console.assert( Context.caches.includes(cache), 'Context: '+id+' has no cache "'+cache+'"' );
	console.assert( typeof text === 'string' && text.trim(), 'Context: '+id+' ('+title+') came out empty; a part says in words when it has nothing' );
	return { id, title, writer, cache, text };
};

// The world as this town's people tell it (c3): no other people's culture, only how theirs regards them.
function worldText() {
	let W = Canon.World;
	return Context.lines({
		'the world': W.summary,
		'the ceiling': W.ceiling,
		history: W.history,
		// The arcs, guilds, gifts and relics are left out: they are for generation and quests, and
		// reach a town's people as knowledge (rumors, news, what a traveller says), not as common lore.
		civilizations: W.civilizations.map( c => c.name+' ('+c.people+', '+c.state+'): '+c.seed ),
		conflicts: W.conflicts.map( x => x.name+': '+x.text ),
		powers: W.powers.map( x => x.name+': '+x.text ),
		places: W.places.map( p => p.name+' ('+p.layer+'): '+p.summary )
	});
}
// The town's culture (c4), without its stock of names (the town's people are already named).
function cultureText() {
	let c = Object.assign( {}, Canon.townCulture() );
	delete c.names;
	delete c.id;
	return Context.lines(c);
}
// The settlement (c5): the canon's words, and the sim's counts, workplaces and empty houses.
function settlementText(world) {
	let s = Object.assign( {}, Canon.Data.settlement );
	// The story's parts name residents: as words, in the town it was written for; elsewhere (a test town
	// of another seed, world.story false) they aren't this town's, so they are left out.
	if( world.story ) {
		s.offices = s.offices.map( o => officeWords( world, o ) );
		['troubles','rumors','opening'].forEach( k => s[k] = s[k].map( x => x.text ) );
		s.places = s.places.map( p => p.name+': '+p.text );
	} else ['offices','troubles','rumors','opening','arc','places'].forEach( k => delete s[k] );
	s.ways = s.ways.map( w => w.name+': '+w.what );
	let people = world.home.personList.list.filter( p => p.isAlive && p.mind && p !== world.player );
	let fortune = Canon.fortune();
	let sim = {
		'living here now': people.length+' people in '+world.home.householdList.list.length+' homes',
		fortune: fortune.id+': '+fortune.text,
		workplaces: world.home.venueList.list.filter( x => x.workerArray.some( w => w.isAlive ) ).map( x => x.text.name+' ('+Canon.place(x.type.id)+')' ),
		'empty and fallen houses': world.home.derelictList.list.map( d => d.text.title+': '+d.why )
	};
	delete s.fortune;
	delete s.residents;
	return Context.lines( Object.assign( s, { newcomers: Canon.Data.newcomers }, sim ) );
}

// The happenings of the last week that everyone in town knows of: the same for everyone, so c6 (cached
// for the whole town) carries them, and c9 leaves them out.
Context.commonNews = function(world) {
	let today = world.verbs.time().day;
	let people = world.home.personList.list.filter( p => p.isAlive && p.mind && p !== world.player );
	return Object.values(world.knowledge.facts).filter( f => f.kind === 'event' && today - f.day < Context.newsDays && ((f.scope === 'settlement' && f.settlement === world.homeArea) || people.every( p => Knowledge.holding(world,p.id,f) )) );
};
// c6: what everyone in town has heard lately.
function newsText(world) {
	let today = world.verbs.time().day;
	let news = Context.commonNews(world);
	return news.length ? news.map( f => '- '+f.text+(f.day === today ? ' (today)' : f.day === today-1 ? ' (yesterday)' : ' ('+(today-f.day)+' days ago)') ).join('\n') : 'Nothing out of the ordinary has happened in town this week.';
}

// c7: who they are, from the mind (Mind.sheet), in words.
function selfText(person) {
	let sheet = Mind.sheet( person, ['identity','body','backstory','role','traits','values','opinions','secrets','goals','plans','quirks','speech','perception','limits','fear','possessions'] );
	sheet.identity = Object.assign( {}, sheet.identity, { id: undefined, alive: undefined } );
	sheet.backstory = Object.assign( {}, sheet.backstory, { lineage: undefined } );	// family is c8's
	if( sheet.secrets ) sheet.secrets = sheet.secrets.map( s => s.text );
	// A minor has no job, and talks their age (Ken, 13 Dec 2026: a five-year-old "talks like a grown up").
	if( person.isMinor ) sheet.role = Object.assign( {}, sheet.role, { job: undefined } );
	let young = !person.isMinor ? '' : person.age < 13 ? ', a child of '+person.age+', and you talk like one: short words, and only what a child of '+person.age+' knows'
		: ', '+person.age+' years old, and you talk as someone of '+person.age+' does';
	let hired = person.hireling ? 'You are '+Hirelings.words(person)+'.\n' : '';	// a hireling (hirelings.js)
	return 'You are '+person.text.nameFull+young+'.\n'+hired+Context.lines(sheet);
}

// c8: their household, family, workmates and feelings about people, by name.
function socialText(person) {
	let v = person.world.verbs;
	let sheet = Mind.sheet( person, ['backstory','home','role','relationships'] );
	return Context.lines({
		household: sheet.home && sheet.home.length ? sheet.home : 'you live alone',
		family: sheet.backstory.lineage.filter( r => !(sheet.home || []).includes(r) ),	// beyond the household
		workmates: sheet.role ? sheet.role.coworkers : null,
		'how you feel about people': sheet.relationships.filter( r => !r.startsWith(v.name('player')+' ') )
	});
}

// c9: what they know beyond what the whole town knows: gossip heard, what their household and trade
// tell them, secrets they're in on; leaving out their own life, ailments and secrets, which are c7's.
function gossipText(world,person) {
	// Their own life, ailments and secrets are c7's; so is a secret they share with its keeper (an affair).
	let own = x => (x.f.about[0] === person.id && ['life','illness','secret'].includes(x.f.kind)) || (x.f.kind === 'secret' && x.f.about.includes(person.id) && x.h.from === 'was there');
	let common = new Set( Context.commonNews(world).map( f => f.id ) );
	let known = Knowledge.known(world,person.id).filter( x => x.f.scope !== 'settlement' && x.f.scope !== 'world' && !own(x) && !common.has(x.f.id) );
	if( !known.length ) return 'You know nothing about anyone beyond what '+(Context.homeOf(world,person) ? 'all your people know' : 'the whole town knows')+'.';
	let byKind = {};
	known.forEach( x => (byKind[x.f.kind] = byKind[x.f.kind] || []).push( Context.factLine(world,x) ) );
	return Context.lines(byKind);
}

// c10: the player, as this person knows them (their feeling, and anything they've heard).
function playerText(world,person) {
	let r = person.mind.relationships.player;
	let heard = Knowledge.known(world,person.id).filter( x => x.f.about.includes('player') ).map( x => Context.factLine(world,x) );
	let met = person.mind.memory.filter( x => x.with === 'player' ).map( x => 'day '+x.day+': '+x.text );	// what each talk left behind (tools/chat.js leave)
	if( !r && !heard.length && !met.length ) return 'You have never met them, and have heard nothing of them: to you they are a stranger passing through.';
	return Context.lines({
		'how you feel about them': r ? (r.value > 0 ? '+' : '')+r.value+(r.reasons.length ? ', '+r.reasons.join('; ') : '') : 'no feeling yet',
		'what you have heard': heard,
		'what you remember of your talks with them': met
	});
}

// How they stand toward the traveller now, in talk (Ken, 20 Dec 2026): the attitude meter (influence.js), for anyone; beaten
// by them, if so (Staging.foughtTo); and a foe's part (one promised with wants, Staging.md s8): what they are there for, and
// how close to a fight any word brings them.
function stanceText(world,person) {
	let n = Influence.attitude(person), lines = [ 'Your attitude to them now: '+(n > 0 ? '+' : '')+n+', '+Influence.attitudeWord(n)+' (0 is neutral, 5 warm friendship, '+Influence.fightAt+' or worse ready to fight). Your act feel, about "traveller", moves it: a change of 10 is one step.' ];
	if( person.subdued ) lines.push( 'The traveller has beaten you in a fight: you are at their mercy, hurt and unable to fight or flee, and you both know it. Talk as someone in that state would.' );
	let r = world.register[person.id];
	if( !r || !r.what.wants ) return lines.join('\n');
	lines.push( 'Why you are here, yours alone to tell or keep: '+r.what.wants );
	if( !person.subdued ) lines.push( 'You did not ask for this stranger, and you assume the worst of why they came. The talk is precarious: a wrong word, a threat, a lie you see through or a step too close, and you may attack after anything they say (your act fight). Each time they speak, judge what it does to you, and if it moves you, add your act feel about "traveller", from -20 to 20: at '+Influence.fightAt+' the fight starts.',
		'A thing they show you or hand you, if it means something to you (a token of your people, what you came for, proof of what they say), can win you round faster than words. They can show only what they are listed as carrying: a thing they only claim to have, they haven\'t.' );
	return lines.join('\n');
}

// c11: what they remember of earlier talks with the player (m22, memory: written after each talk, from
// phase 10 on).
function historyText(person) {
	let m = person.mind.memory.filter( x => x.with === 'player' );
	return m.length ? m.map( x => '- '+x.text ).join('\n') : 'You remember no earlier talk with them.';
}

// An office as words, held by whoever holds it now (World.officeHolder; the verb appoint).
function officeWords(world,o) {
	let holder = world.officeHolder(o.office);
	return holder ? Canon.officeText( o, world.verbs.name(holder) ) : o.office+': '+o.what+'. No one holds it now; '+o.how;
}
// c12 to c17: where they are and what their senses bring them (Perception, phase 7).
function placeText(world,person) {
	let v = world.verbs;
	let here = v.whereIs(person.id);
	let t = v.time();
	let light = Perception.lightAt(world,person.id);
	let away = person.area ? world.area(person.area) : null;	// beyond their settlement, following the traveller (the verb follow)
	let home = Context.homeOf(world,person);	// of a settlement beyond the home settlement: where they live, in its Area
	let homeName = world.area(world.homeArea).name;
	let where = away ? 'at '+away.name+', away from '+homeName+', having come with the traveller'
		: home ? (here !== home.area.id ? Perception.placeWords(world,here)+', in your '+home.settlement.kind+' at '+home.area.name : 'about your '+home.settlement.kind+', at '+home.area.name)
		: here !== world.areaOf(person) ? Perception.placeWords(world,here) : 'outdoors, in the open of '+homeName;
	let fear = Context.fearNow(world,person);
	if( world.presence === undefined ) throw new Error( 'Context: the world has no presence: a save from before it (18 Dec 2026); start a new game (/newgame)' );
	let p = world.presence, hm = x => x.hour+':'+String(x.minute).padStart(2,'0');
	let met = p && p.with === person.id ? '\nThe traveller is here with you, since '+hm(p.since)+(p.since.day !== t.day ? ' on day '+p.since.day : '')+', when they came to talk with you.' : '';
	return where+'.\nThe hour: '+hm(t)+', day '+t.day+'. The light: '+light+'.'+met+(fear ? '\n'+fear : '');
}
// A fear met where they are now (MindTables.fears), as the actor is told it, or null. Only the dark can be met yet: in
// it, one who fears it is too frightened to talk as they would (Ken, 15 Dec 2026: simpler than barring them from travel).
Context.fearNow = function(world,person) {
	if( person.mind.fear !== 'the dark' || Perception.lightAt(world,person.id) !== 'dark' ) return null;
	return 'You fear the dark, and you are in it now. You are too frightened to talk as you would: you answer short and shaken, start at sounds, and want only to be out of it.';
};
// What is seen is in the same place, with no distance (Perception.togetherMetres); a sound or a smell says how far.
function seenLine(s) {
	return '- '+s.text+', '+s.direction+(s.sense === 'sight' ? '' : ', '+Math.round(s.metres)+' m')+(s.details.length ? ': '+s.details.join('; ') : '');
}

// c18: each quest they have a part in: their role, where it stands, what they may do.
function questText(world,person) {
	let runs = world.questList.filter( r => r.status === 'running' && r.alias && Object.values(r.alias).includes(person.id) && !r.data.endless );
	if( !runs.length ) return 'You have no part in anything the player is caught up in.';
	return runs.map( run => {
		let roles = Object.entries(run.alias).filter( ([,id]) => id === person.id ).map( ([name]) => name );
		let s = run.stageData(run.stage);
		let mayset = run.stageList.filter( n => n > run.stage && (run.data.stages[n].setBy || []).some( a => roles.includes(a) ) );
		return Context.lines({
			[run.data.title]: {
				'what it is about': run.data.summary,
				'you are': roles.join(' and '),
				'where it stands': 'stage '+run.stage+(s.objective ? ': the player\'s task is "'+world.player.journal.objectiveText(run.id)+'"' : ''),
				'stages you may set, when the player has done what they ask': mayset.map( n => n+(run.data.stages[n].objective ? ': '+run.data.stages[n].objective : '') )
			}
		});
	}).join('\n');
}

// c19: what they're doing.
function activityText(world,person) {
	if( person.area ) return 'Travelling with the traveller, away from your daily round.';	// following them beyond town (the verb follow)
	let d = world.verbs.doing(person.id);
	let words = Perception.looksLike[d.activity];
	let at = !d.at ? '' : world.find(d.at) && world.find(d.at).mind ? ', going to '+world.verbs.name(d.at) : world.itemList.find( x => x.id === d.at ) ? ', going to '+d.at : ', at '+Perception.placeWords(world,d.at);	// a person or thing they go to, or a place
	return (words || d.activity)+at+(d.until !== null ? ', until '+d.until+':00' : d.activity === 'errand' ? ' (sent on it; until it is done)' : '')+'.'+(person.following ? ' You go with the traveller when they next travel on.' : '');
}

// c20: today's talk between them and the player, as said (the verbs' log).
function talkText(world,person) {
	let v = world.verbs;
	let day = v.time().day;
	let dayOf = time => Math.floor( time / (24*60*60*1000) );
	let lines = world.verbLog.filter( e => e.verb === 'say' && !e.refused && dayOf(e.time) === day && ((e.args.who === person.id && e.args.to === 'player') || (e.args.who === 'player' && e.args.to === person.id)) );
	if( !lines.length ) return 'You haven\'t spoken with them today.';
	return lines.slice(-Context.talkLines).map( e => '- '+(e.args.who === 'player' ? 'The player' : 'You')+': "'+e.args.text+'"' ).join('\n');
}

// opts (all optional): say, the player's words this turn (left out: they have just walked up).
Context.build = function(world,personId,opts = {}) {
	let person = world.find(personId);
	if( !person || !person.mind || person === world.player ) throw new Error( 'Context.build: no person "'+personId+'" with a mind' );
	if( !person.isAlive ) throw new Error( 'Context.build: '+personId+' is dead; the dead have no context' );
	let view = Perception.perceive( person, Perception.sceneOf(world,personId) );
	let sights = view.seen.filter( s => s.sense === 'sight' && s.id !== 'player' );
	let sounds = view.seen.filter( s => s.sense !== 'sight' );
	let thePlayer = view.seen.find( s => s.id === 'player' );
	let m = person.mind;
	let state = {
		mood: m.mood+' ('+m.moodWord+')',
		needs: Object.entries(m.needs).map( ([need,n]) => need+' '+n+' of 100' ).join(', '),
		thoughts: m.thoughtsNow.map( t => t.text+' ('+(t.mood > 0 ? '+' : '')+t.mood+')' ),
		ailments: m.body.ailments
	};
	return [
		part('c1','Rules of play','author','everyone',Context.rules),
		part('c2','Verbs','author','everyone',JSON.stringify( Verbs.toolSchemas('actor') )),
		part('c3','The world','author','everyone',worldText()),
		part('c4','Culture: '+Canon.townCulture().name,'author','everyone',cultureText()),
		part('c5','Settlement: '+Canon.Data.settlement.name,'author','everyone',settlementText(world)),
		part('c6','Common news','sim','everyone',newsText(world)),
		part('c22','Asking for more','author','everyone',Context.asking),
		part('c7','Self','author','person',selfText(person)),
		part('c8','Social circle','sim','person',socialText(person)),
		part('c9','What you know beyond the common talk','sim','person',gossipText(world,person)),
		part('c10','The player, as you know them','actor','person',playerText(world,person)),
		part('c11','Shared history','actor','person',historyText(person)),
		part('c12','Place','vox','fresh',placeText(world,person)),
		part('c12b','Around you','vox','fresh',Context.around(world,person).text),
		part('c13','Surroundings','vox','fresh',sights.length ? sights.map(seenLine).join('\n') : 'No one and nothing else in sight.'),
		part('c14','Senses','vox','fresh',sounds.length ? sounds.map( s => seenLine(s)+' ('+s.sense+')' ).join('\n') : 'Nothing heard or smelled beyond the ordinary.'),
		part('c15','Impressions','sim','fresh',view.impressions.length ? view.impressions.join('; ')+'.' : 'Nothing about this place strikes you.'),
		part('c16','Own state','sim','fresh',Context.lines(state)),
		part('c17','The player\'s state','vox','fresh',thePlayer ? 'The player: '+seenLine(thePlayer).slice(2) : 'The player is beyond your senses.'),
		part('c18','Quests','author','fresh',questText(world,person)),
		part('c19','Current activity','sim','fresh',activityText(world,person)),
		part('c20','The conversation so far','sim','fresh',talkText(world,person)),
		part('c21','The moment','sim','fresh',opts.say ? 'The player says: "'+opts.say+'"' : 'The player has just walked up to you.')
	];
};

// ---- A chat with one person (tools/talk.js; Ken, 11 Dec 2026: "I'd like to be able to hold a conversation
// with one of them") ----------------------------------------------------------------------------------------
// The context trimmed to what the person would have in mind, so a reply is quick and cheap: the world in
// brief and what of it touches their town (by refs), the parts of their culture that shape how they talk
// and what they hold to, their town's people and troubles, and their own life, feelings, knowledge and
// moment. No verbs yet: they only talk. The parts cached for everyone (t1 to t4) are the same for the whole town:
// tools/chat.js gives them as the system prompt of one running actor, and the person's own as a conversation's
// first message, clearing the conversation for the next person.
Context.chatRules = `You are one person who lives in a town of a fantasy world, talking with a traveller who has just come to town. The world, your people and your town follow here; who you are comes in the conversation's first message. Speak as that person: their voice, their manners, what they care about today. Talk the way people talk: one to four sentences, never a speech. You may show a small action in square brackets, [wipes her hands].

Say only what your person knows. You don't know everything about the world; what you were given is what your people tell each other, and of far places and other peoples you know little. If you don't know, say so, and don't guess; if someone you know would know, you may say who. You may tell small things about your own life, work and town that you weren't given, if they fit everything you were given and everything said lately: whatever you say becomes true. Never mention games, players or anything outside the world.

The traveller is a stranger here, and knows nothing of your people's ways (Ken, 18 Dec 2026). Say things plainly, as you would to a stranger: "at dawn", not your people's name for that hour. When a custom, a belief, a god or a word of your people's matters to what you say, name it and say in the same breath what it is or means, the first time you speak of it.

Put {curly braces} around the two to five things in your reply the traveller might most want to ask about next, in the words you use for them: a person, a place, a god, a thing, and any Way, custom, belief, superstition, saying, oath or trouble of your people or your town that you touch on, even in passing: {Orsi Pálfalvi}, {the Landing}, {the first cup}, {count my hens aloud}. Not around ordinary words, and none at all if nothing is worth asking about.

Answer in two parts. First, what you say and do, nothing else. Then a line with only --- on it, and after it a JSON object with your answer to each name you put in braces, as if the traveller then said just that name: {"<the name, exactly as in the braces>": "<what you would say>"}. Write each answer just as a reply: short, in your voice, with an action in brackets if you like, and its own names in braces. When you are asked only for the answers, give only that JSON object.

When you have just asked the traveller something whose answer matters, a yes or no to a request, or a choice between people or ways, add "replies" to that JSON object: the two to four answers they would most likely give, short, in their voice: "replies": [{"say": "I'll do it.", "does": null}, {"say": "Not me.", "does": null}]. They can always say something else. A reply that does something as it is said names it in does: {"verb": "give", "thing": "<the thing's id>"} hands you a thing they carry; {"verb": "pay", "amount": <salt>} pays you; {"verb": "take", "thing": "<id>"} picks up a thing no one carries; {"verb": "drop", "thing": "<id>"} puts one down. A thing's id is shown in square brackets, as in "a brass bit [t1a]"; write the id in does without them. Anywhere else, an id is always written in its square brackets, [t1a], never bare, even in what you say. Leave replies out of small talk.

What is done in the world as you speak happens only if you list it (Ken, 13 Dec 2026: "every verb that the talk enacts needs to in fact happen"). After the --- line, in the JSON object with your answers, add "acts": what you, or the traveller, do in the world this turn, in the order it happens; leave it out if nothing is done. By you: {"by": "you", "verb": "craft", "thing": "<a short new id, one word>", "name": "<what it is>"} makes a thing of your own work, at once, into your hands; {"by": "you", "verb": "give", "thing": "<id>"} hands the traveller a thing you carry; {"by": "you", "verb": "pay", "amount": <salt>} pays them; {"by": "you", "verb": "fight"} attacks them. What your mind or life changes this turn, by your own choice, is an act too: {"by": "you", "verb": "feel", "about": "<a person's id>", "change": <-100 to 100>, "why": "<why>"} changes how you feel about someone (forgiving, making peace, taking a side, falling out); {"by": "you", "verb": "changeMind", "part": "opinions" | "goals" | "limits" | "fear", "add": "<words; an opinion as topic: stance>", "remove": "<one of yours, as it stands>"} changes your mind (overcoming your fear is removing it); {"by": "you", "verb": "takeUpJob", "job": "<a job's id>"} takes up other work; {"by": "you", "verb": "appoint", "who": "<a person's id, or traveller>", "office": "<one of the town's offices>"} names someone to an office, if it is yours to give; {"by": "you", "verb": "marry", "to": "<a person's id>"}; {"by": "you", "verb": "separate"} ends your marriage; {"by": "you", "verb": "moveIn", "home": "<a home's id>", "job": "<a job's id, when the home is in another settlement and your work isn't there>"} moves you into another home; {"by": "you", "verb": "takeUpHabit" | "giveUpHabit", "habit": "drink" | "pray" | "visit" | "shop" | "play" | "beg"}; {"by": "you", "verb": "joinGuild" | "leaveGuild", "guild": "<a guild's id>"}. When you bring someone who isn't in the world yet, here and now (a cousin you send for, a guide you fetch, a friend who walks in), list them: {"by": "you", "verb": "makePerson", "person": "<a short new id, one word>", "who": "<what they are, as people would know them>", "job": "<a job's id, if it matters>"}; never for someone you only speak of. By the traveller, what their words say they do now ("Here's 4 salt", "I hand you the bit"), never what they only offer or promise: {"by": "traveller", "verb": "pay", "amount": <salt>}, {"by": "traveller", "verb": "give", "thing": "<id>"}, {"by": "traveller", "verb": "fight"}. A price is whatever the two of you agree. An act the conversation says is done already is not listed again; a promise to do something later is no act. The world checks each act, and may refuse one: then you are told why, and set it right.

Going along with the traveller, and going home again, are no acts of yours: the traveller has a button for each, and you turn it on (Ken, 27 Dec 2026). When what has passed between you has brought you to where you would go with them if they asked, add "button": "follow" to that JSON object; when you are going with them and the time is right for you to go home, "button": "home". Both are rare. One turned on stays until they press it, or until you take it back with "button": "none". Nothing happens until they press it, and then you are told: so say only that you would come, or would go, never that you are doing it, and never speak of a button. If you are for hire, they can hire you whenever they like, and pay your price as they do: never list the pay, and never turn on "follow".`;

// The world in brief, and the entries that touch this town: its place and cultures, what they name, and what names them.
// home: a settlement beyond town (Context.homeOf): its largo's place and its culture, in place of the town's.
function chatTouch(home) {
	let W = Canon.World, town = Canon.Data.town;
	let index = Canon.refIndex(W);
	let place = home ? W.places.find( p => p.id === home.largo ) : W.places.find( p => p.name === town.place );
	if( !place ) throw new Error( 'Context: no place of the world for '+(home ? home.area.name+'\'s largo "'+home.largo+'"' : 'the town ("'+town.place+'")') );
	let near = home ? [ place.id, ...(home.culture ? [home.culture.id] : []) ] : [ place.id, town.culture, town.newcomers ];	// an outlander's people are of no place here
	// and a faction's traces and the faction, as the free know them (Context.face; Generation.md, rule 24), unless no one knows it exists
	let lists = ['places','civilizations','conflicts','powers','arcs','guilds','factions','traces'];
	return { place, near, touch: Object.values(index).filter( x => lists.includes(x.list) && x.entry.id !== place.id && !(x.list === 'factions' && Canon.unknown(x.entry)) &&
		(near.some( id => index[id].entry.refs.includes(x.entry.id) ) || x.entry.refs.some( r => near.includes(r) )) ) };
}
// The pages within a townsperson's reach: what their chat context gives them (the town's place, cultures and what
// touches them, and what those name; the town's places, Ways and people). A fact said of one of these reaches everyone in town; a fact
// about anything else stays with whoever said it (tools/chat.js). One reach for the whole town, for now: it is small.
Context.chatReach = function(world) {
	let { near, touch } = chatTouch();
	let culture = Canon.townCulture(), s = Canon.Data.settlement;
	let index = Canon.refIndex(Canon.World);
	// and what those name: the culture's gods, the Ways of a camp up the road (Ken, 12 Dec 2026: Viviu is theirs)
	let named = [ ...near.map( id => index[id].entry ), ...touch.map( x => x.entry ) ].flatMap( e => e.refs );
	return new Set([ ...near, ...touch.map( x => x.entry.id ), ...named, ...culture.ways.map( w => w.id ),
		...(world.story ? s.places.map( p => p.id ) : []), ...s.ways.map( w => w.id ),
		...world.home.personList.list.filter( p => p.isAlive && p.mind && p !== world.player ).map( p => p.id ) ]);
};
// What the free know of an entry of the world (index: Canon.refIndex's { list, entry }): a trace's face, never its truth, and
// what is known of a faction, never its secret; of any other, its words.
Context.face = x => x.list === 'traces' ? x.entry.seen : x.list === 'factions' ? x.entry.known : x.entry.text || x.entry.seed || x.entry.summary;
// The world in brief (also tools/things.js, judging whether a thing could exist in it).
Context.chatWorldText = () => chatWorldText(null);
function chatWorldText(home) {
	let W = Canon.World;
	let { touch } = chatTouch(home);
	let first = text => text.split(/(?<=\.) /)[0];
	return Context.lines({
		'the world': W.summary,
		'near you': touch.map( x => x.entry.name+': '+first( Context.face(x) ) )
	});
}
// Their own people, for one who isn't of the settlement's culture: a newcomer settled there (its Mix), or a visitor. An
// Outland's (canonWorld.js, outlands) are its two sentences, and leave to tell of it freely: no one will ever check
// (Ken, 16 Dec 2026: "people from those lands can make up any background they want"). Returns [heading, text].
function chatPeopleText(cultureId,among) {
	let { culture: c, outland: o, faction: f } = Canon.origin(cultureId);
	let living = among ? { 'where you live': 'among '+among.name+', a newcomer: their ways are not yours, though you know them' } : {};
	if( f ) return [ 'Your people: '+c.name, chatFactionText(f) ];
	if( c ) return [ 'Your people: '+c.name, (among ? Context.lines(living)+'\n' : '')+chatCultureText(c) ];
	return [ 'Your people: of '+o.name, Context.lines( Object.assign( { 'your land': o.name+': '+o.land, 'your folk': o.people+'. '+o.folk,
		'telling of home': 'No one here has been to '+o.name+' or ever will. Tell of it as you like, so long as it fits the two lines above, and keep to what you have said.' }, living ) ) ];
}
// Their culture: how they talk, what they hold to, what they believe.
function chatCultureText(c) {
	let keep = ['name','people','gods','family','food','norms','superstitions','sayings','oaths','address','words','speech'];
	let out = Object.fromEntries( keep.map( k => [k, c[k]] ) );
	out.ways = c.ways.map( w => w.name+': '+w.what );
	return Context.lines(out);
}
// A faction's own (Generation.md, rule 24): its culture, what the free know of it, and its secret and its traces' truth,
// which are theirs to keep: a faction's culture has no food, words or Ways (Canon.factionCultureShape).
function chatFactionText(f) {
	let c = f.culture;
	let out = Object.fromEntries( ['name','people','gods','government','family','norms','superstitions','sayings','oaths','address','speech'].map( k => [k, c[k]] ) );
	Object.assign( out, {
		'what the free know of you': f.known,
		'what your people keep from the world (never told lightly)': f.secret,
		'what you know of your people\'s traces in the world': f.traces.map( t => t.name+': '+t.truth )
	});
	return Context.lines(out);
}
// Their town: what it is, who holds its offices, what worries it, its places.
function chatTownText(world) {
	let s = Canon.Data.settlement;
	let out = { name: s.name, summary: s.summary };
	if( world.story ) Object.assign( out, {
		offices: s.offices.map( o => officeWords( world, o ) ),
		troubles: s.troubles.map( x => x.text ),
		places: s.places.map( p => p.name+': '+p.text )
	});
	out.newcomers = Canon.Data.newcomers.who;
	return Context.lines(out);
}

// What people have told the traveller that the world didn't say, kept as true from then on (tools/chat.js; Ken,
// 11 Dec 2026: one truth, so the next person agrees). A claim the world contradicts is kept as the speaker's
// mistake, with where they got it: only they believe it.
// said: the facts this person has (tools/chat.js chooses them: those on pages in their reach, their own, their
// mistakes), each { page: its page's name, fact, by: who said it ('seen': a deed of the traveller's many saw,
// tools/play.js), mistaken: null | { truth, source } }.
function saidText(world,person,said) {
	let v = world.verbs, pages = {};
	said.filter( x => !x.mistaken ).forEach( x => (pages[x.page] = pages[x.page] || []).push( x.fact+(x.by === 'seen' ? ' (seen by many)' : ' ('+v.name(x.by)+' said so)') ) );
	let mine = said.filter( x => x.mistaken && x.by === person.id ).map( x => x.fact+' ('+x.mistaken.source+')' );
	return Context.lines({ 'true': pages, 'you believe': mine }) || 'Nothing yet.';
}

// What is on this person's mind: their part in the town's quests (canonData.js quests, each story's minds), and
// how to bring it up (Ken, 12 Dec 2026: "most should probably open with what is on their mind. only if [the]
// player is not taking the bait is that needed ... a short wording for the quest should appear as something the
// player can tap"). Nothing for someone in no quest, or a town without its story.
function onMindText(world,person) {
	if( !world.story ) return 'Nothing in particular.';
	// A live quest's current step (tools/live.js, world.liveQuests: card -> its steps) says what is on their mind
	// now, over the story's first word; a town with no live quests, outside the talk simulator, has none.
	let now = i => { let l = world.liveQuests[i]; return l && l.steps.length ? l.steps[l.steps.length-1].step : null; };
	let mine = world.stories.flatMap( (st,i) => {
		let m = (now(i) && now(i).minds.find( x => x.person === person.id )) || st.minds.find( x => x.person === person.id );
		return m ? [{ st, m }] : [];
	});
	if( !mine.length ) return 'Nothing in particular.';
	return mine.map( ({ st, m }) => m.opens === 'yes'
		? '- '+st.topic+': '+m.line+'\n  Open with it when the traveller first comes up to you, in your own words, unless they come with a purpose of their own: then follow theirs, and let this go unless they come back to it. Whenever you touch on it, put its short name in braces, {'+st.topic+'}, so they can ask after it.'
		: '- '+st.topic+' (yours alone): '+m.line+'\n  Never bring it up yourself. If the traveller asks you straight, or presses you well, you may let some of it slip, as you would; then put its short name in braces, {'+st.topic+'}.' ).join('\n');
}

// Someone of a settlement beyond town (Quests.md, the Areas plan, step 5; Ken, 14 Dec 2026): { community, area, largo
// (its place of the world), culture (Canon.culture), settlement (its story's: kind, population, fortune) }, or
// null for the town's own (and those following the traveller from it).
// ---- What is around them (Ken, 18 Dec 2026: environs) ---------------------------------------------------------
// vox's furnishing of the space they are in, assumed, never counted or tracked here: vox's tables (vox/tools/purposes.js,
// read through tools/environs.js as VoxPurposes), and who else the world promised there (the register). In a
// settlement: the workplace or home their routine has them at now, its place vox's (venues: a purpose, the gate to a
// dungeon, or none, and why); a home's purpose by its household (vox's homes rule), bunk beds for a big one (sleeps).
// In an Area that is one of vox's dungeons: its rooms, what stands in them, creatures, master and traps. Elsewhere vox
// describes nothing yet, and the text says so. Returns { text, space } (space: what it was drawn from).
let wordsOf = id => id.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase();	// a purpose's or kind's id as words: peddlerWagon
let plural = w => /(s|sh|ch|x)$/.test(w) ? w+'es' : w+'s';
let aroundIn = (V,world,person,area,c) => {
	let said = name => { if( !V.names[name] ) throw new Error( 'Context.around: vox names no "'+name+'" (vox/tools/purposes.js, names)' ); return V.names[name]; };
	let counted = names => {
		let n = {};
		names.map(said).forEach( w => { n[w] = (n[w] || 0) + 1; } );
		let num = ['','a','two','three','four','five','six','seven','eight','nine','ten'];
		return Object.entries(n).map( ([w,k]) => k === 1 ? (/^[aeiou]/.test(w) ? 'an ' : 'a ')+w : (num[k] || k)+' '+plural(w) ).join(', ');
	};
	let furnished = (pur,label,sleepers) => {
		let out = [], must = (pur.must || []).slice();
		if( pur.sleeps && sleepers > pur.sleeps.n ) for( let k = pur.sleeps.n; k < sleepers; k += pur.sleeps.each ) must.push(pur.sleeps.more);	// a big household's bunk beds
		if( pur.what ) out.push( 'Here: '+pur.what+'.' );
		if( must.length ) out.push( 'What '+label+' holds: '+counted(must)+'.' );
		let props = Object.keys(pur.props || {});
		if( props.length ) out.push( 'Along its walls, some of: '+props.map(said).join(', ')+'.' );
		if( pur.rows ) out.push( 'Planted in rows of '+said(pur.rows)+'.' );
		if( pur.lives ) out.push( 'Living here: '+[].concat(pur.lives).map( l => wordsOf(l.kind) ).join(', ')+'.' );
		return out;
	};
	let dungeon = (d,name) => {
		let roles = { entry: 'where one comes in', E: 'along the way', M: 'deeper in', H: 'the hard rooms', R: 'a resting place', key: 'at the ends of side ways', treasure: 'where its treasure lies', climax: 'at its heart' };
		let rooms = Object.entries(roles).filter( ([r]) => d.purposes[r] ).map( ([r,w]) => w+': '+Object.keys(d.purposes[r]).map(wordsOf).join(', ') );
		let out = [ name+' is '+d.called+'. Its rooms: '+rooms.join('; ')+'.' ];
		let all = [ ...new Set( Object.values(d.purposes).flatMap( x => Object.keys(x) ) ) ].filter( id => V.purposes[id] && Object.keys(V.purposes[id].props || {}).length );
		out.push( 'What stands in them: '+all.map( id => wordsOf(id)+' ('+Object.keys(V.purposes[id].props).map(said).join(', ')+(V.purposes[id].kinds ? '; kept by: '+V.purposes[id].kinds.join(', ') : '')+')' ).join('; ')+'.' );
		if( d.kinds ) out.push( 'Its creatures: '+d.kinds.join(', ')+(d.boss ? '; its master: '+d.boss : '')+'.' );
		if( d.states ) out.push( 'Who is in it depends on its state: '+Object.entries(d.states).map( ([k,x]) => k+' ('+x.dwellers+': '+x.kinds.join(', ')+')' ).join('; ')+'.' );
		if( d.traps && d.traps !== 'none' ) out.push( 'Traps: '+V.traps.where.split(':')[0]+'.' );
		return out;
	};
	if( c && c.areaId === area.id ) {	// in their own settlement: where their routine has them now
		let placeId = world.verbs.doing(person.id).at;	// assumed by the hour (Ken: workplace at some hours, home at others)
		let venue = placeId && c.venueList.find( x => x.id === placeId );
		let home = placeId && c.householdList.find( x => x.id === placeId );
		if( venue && !venue.type.isFakeVenue ) {	// a fake venue (a child's family, a beggar's around, the adventurers') is no place: out in the open
			let at = V.venues[venue.type.id];
			if( !at ) throw new Error( 'Context.around: vox has no word on the venue "'+venue.type.id+'" (vox/tools/purposes.js, venues: every venue has one)' );
			if( at.purpose ) return { space: { purpose: at.purpose }, lines: furnished( V.purposes[at.purpose], 'a '+wordsOf(venue.type.id)+' like this' ) };
			if( at.dungeon ) return { space: { dungeon: at.dungeon }, lines: [ 'You work out through the town\'s gate.', ...dungeon( V.dungeons[at.dungeon], 'Where you work' ) ] };
			return { space: null, lines: [ 'vox has no place for a '+wordsOf(venue.type.id)+': '+at.none+'.' ] };	// said, so the gap shows (talk.html's What's around)
		}
		if( home ) {
			let living = home.memberList.filter( x => x.isAlive );
			let kind = living.some( x => x.jobType.id === 'ruler' ) ? 'ruler' : living.length <= V.homes.holds.shack ? 'shack' : 'house';
			let purpose = V.homes.byHousehold[kind];
			return { space: { purpose }, lines: furnished( V.purposes[purpose], 'a home like yours', living.length ) };
		}
		return { space: null, lines: [ 'You are out in the open, at no workplace or home: vox describes nothing more of it yet.' ] };
	}
	if( V.dungeons[area.kind] ) return { space: { dungeon: area.kind }, lines: dungeon( V.dungeons[area.kind], area.name ) };
	return { space: null, lines: [ 'vox describes nothing of '+area.name+' ('+area.kind+') yet, beyond the place above.' ] };
};
Context.around = function(world,person) {
	if( typeof window.VoxPurposes !== 'function' ) throw new Error( 'Context: vox\'s purposes are read only in Node: tools/model.js gives the sim VoxPurposes (tools/environs.js)' );
	let V = window.VoxPurposes();
	let at = world.areaOf(person), c = person.community;
	let area = c && c.areaId === at ? { id: at } : world.area(at);	// their own settlement's needs no Area record (a test town has none)
	let { space, lines } = aroundIn(V,world,person,area,c);
	let promised = Object.values(world.register).filter( r => !r.real && (r.type === 'group' || r.type === 'person') && r.fate !== 'killed' && r.where.area === at );
	if( promised.length ) lines.push( 'Also here: '+promised.map( r => r.type === 'group' ? r.what.name+(r.fate === 'subdued' ? ' (beaten by the traveller, and at their mercy)' : '')+(r.left ? ' ('+r.left+' of them left alive)' : '')+': '+r.what.who : r.what.who ).join(' ') );
	if( space && space.purpose ) lines.push( 'These are assumed, not counted: speak of them as they would be. Anything taken, given or used becomes a real thing.' );
	return { text: lines.join('\n'), space };
};

Context.homeOf = function(world,person) {
	let c = person.community;
	if( !c ) throw new Error( 'Context.homeOf: '+person.id+' belongs to no community' );
	if( c === world.home ) return null;
	let area = world.area(c.areaId);
	let settlement = area.settlement;
	if( !settlement ) throw new Error( 'Context.homeOf: '+person.id+' lives in '+area.name+', which no story says anyone holds' );
	return { community: c, area, largo: world.largoOf(area.id), culture: Canon.culture(c.cultureId), settlement };
};
// Their settlement beyond town: its name and what it is (told: the background written on first talk, tools/chat.js),
// the Area it holds, and its people.
let bare = Context.bare = name => name.replace(/^the /i,'');	// "the Dröfnung": "9 Dröfnung"
function chatSettlementText(world,home,told) {
	let s = home.settlement;
	return Context.lines({
		name: told.name, summary: told.summary, 'what all of you want now': told.aspiration,
		'what it is': 'a '+s.kind+' of '+s.population+' '+bare(home.culture.name)+', '+s.fortune+', at '+home.area.name,
		'the town nearby': Canon.Data.settlement.name+', of '+Canon.townCulture().name+': you know it as outsiders do'
	});
}
// The rules, for a settlement beyond town: its word where the town's was.
function chatRulesFor(kind) {
	let townWords = 'lives in a town of a fantasy world, talking with a traveller who has just come to town. The world, your people and your town follow here';
	if( !Context.chatRules.includes(townWords) ) throw new Error( 'Context: chatRules no longer opens as chatRulesFor expects: change both' );
	return Context.chatRules.replace( townWords, 'lives in a '+kind+' of a fantasy world, talking with a traveller who has just come there. The world, your people and your '+kind+' follow here' );
}

// said: the kept facts this person has, as saidText takes them ([] before anyone has spoken).
// told: for someone of a settlement beyond town, its background ({ name, summary }, tools/chat.js; its light is its Area's); null for the town's.
Context.chat = function(world,personId,said,told = null) {
	if( !Array.isArray(said) ) throw new Error( 'Context.chat: said is the list of kept facts ([] if none yet)' );
	let person = world.find(personId);
	if( !person || !person.mind || person === world.player ) throw new Error( 'Context.chat: no person "'+personId+'" with a mind' );
	if( !person.isAlive ) throw new Error( 'Context.chat: '+personId+' is dead' );
	if( Visitors.isVisitor(person) || Visitors.isPlaced(person) ) return visitorChat(world,person,said,told);	// one of the town's own come home talks as its people do
	let home = Context.homeOf(world,person);
	if( home && !(told && told.name && told.summary && told.aspiration) ) throw new Error( 'Context.chat: '+personId+' lives in '+home.area.name+', and its background ({ name, summary, aspiration }) wasn\'t given' );
	if( !home && told ) throw new Error( 'Context.chat: '+personId+' is of the town; told is only for a settlement beyond it' );
	let m = person.mind;
	let carried = person.inventory.list.map( t => (t.name || t.id)+' ['+t.id+']' );
	let state = { mood: m.mood+' ('+m.moodWord+')', thoughts: m.thoughtsNow.map( t => t.text ), ailments: m.body.ailments,
		carries: carried.length ? carried.join('; ') : 'nothing of note', salt: person.salt,	// what talk's acts may give or pay (chatRules)
		...Tomes.chatLines(world,person) };	// a tome at their workplace, or one the traveller carries of their trade
	let theirs = home ? home.culture : Canon.townCulture();
	let [peopleHeading,peopleText] = person.culture.id === theirs.id ? [ 'Your people: '+theirs.name, chatCultureText(theirs) ] : chatPeopleText(person.culture.id,theirs);	// a newcomer (the settlement's Mix)
	return [
		part('t1','How to play','author','everyone',home ? chatRulesFor(home.settlement.kind) : Context.chatRules),
		part('t2','The world','author','everyone',chatWorldText(home)),
		part('t3',peopleHeading,'author',person.culture.id === theirs.id ? 'everyone' : 'person',peopleText),
		home ? part('t4','Your '+home.settlement.kind,'author','everyone',chatSettlementText(world,home,told)) : part('t4','Your town','author','everyone',chatTownText(world)),
		part('t5','Self','author','person',selfText(person)),
		part('t6','Your people around you','sim','person',socialText(person)),
		part('t7','What you know','sim','person',gossipText(world,person)),
		part('t8','The traveller, as you know them','actor','person',playerText(world,person)+'\n'+stanceText(world,person)),
		part('t9','Where you are, and what you are doing','sim','fresh',placeText(world,person)+'\n'+activityText(world,person)),
		part('t9b','Around you','vox','fresh',Context.around(world,person).text),
		part('t10','How you are','sim','fresh',Context.lines(state)),
		part('t11','Said lately: true '+(home ? 'among your people' : 'in this town')+', whether or not you had heard it','actor','fresh',saidText(world,person,said)),
		part('t12','On your mind','author','person',onMindText(world,person))
	];
};

// A visitor (visitors.js): the world near their home, their own people, where they come from and why they are here,
// and the settlement they visit as outsiders know it; the rest as anyone's. One a quest made beyond town (Visitors.place)
// is where the quest needs them, an Area, in place of the town.
function visitorChat(world,person,said,told) {
	if( told ) throw new Error( 'Context.chat: '+person.id+' is visiting; told is only for a settlement\'s own people' );
	let visit = person.visit;
	let place = Visitors.homeOf(world,person);	// a place of the world, or a settlement made
	// An outlander's home is far off: near them is only what is near the town they visit.
	let townLargo = Canon.largoOf( Canon.World.places.find( p => p.name === Canon.Data.town.place ) );
	let home = place.outland ? { largo: townLargo.id, culture: null, area: { name: place.name } } : { largo: place.largo.id, culture: Canon.culture(visit.cultureId), area: { name: place.name } };
	let [peopleHeading,peopleText] = chatPeopleText(visit.cultureId,null);
	let kind = Visitors.kinds[visit.kind];
	let days = visit.until - world.verbs.time().day;
	let townWords = 'lives in a town of a fantasy world, talking with a traveller who has just come to town. The world, your people and your town follow here';
	if( !Context.chatRules.includes(townWords) ) throw new Error( 'Context: chatRules no longer opens as visitorChat expects: change both' );
	let s = Canon.Data.settlement;
	let at = visit.at ? world.area(visit.at) : null;	// beyond town, where a quest made them
	let m = person.mind;
	let carried = person.inventory.list.map( t => (t.name || t.id)+' ['+t.id+']' );
	let state = { mood: m.mood+' ('+m.moodWord+')', thoughts: m.thoughtsNow.map( t => t.text ), ailments: m.body.ailments,
		carries: carried.length ? carried.join('; ') : 'nothing of note', salt: person.salt,
		...Tomes.sellerLines(person) };	// a tome a trader carries to sell
	return [
		part('t1','How to play','author','everyone',Context.chatRules.replace( townWords, at
			? 'is at '+at.name+', far from home ('+place.name+'), talking with a traveller who has just come there. The world, your people and your home follow here'
			: 'is visiting '+s.name+' from '+place.name+', talking with a traveller who has just come to town. The world, your people, your home and the town you visit follow here' )),
		part('t2','The world','author','everyone',chatWorldText(home)),
		part('t3',peopleHeading,'author','everyone',peopleText),
		part('t4','Your home, and why you are here','author','person',Context.lines({
			'your home': place.name+': '+place.summary,
			'who lives there': place.who,
			'why you are here': kind.why(world,person),
			'what you trade in': person.wares ? person.wares.join(', ') : undefined,
			'how long you stay': at ? undefined : Visitors.questHolds(world,person) ? 'until what you came for is done' : days > 0 ? days+' more days' : 'you leave tomorrow',
			'where you are': at ? at.name+(at.shows ? ': '+at.shows : '') : undefined,
			'the town you are visiting': at ? undefined : s.name+', of '+Canon.townCulture().name+': '+s.summary+' You know it as a visitor does: what anyone passing through sees and hears.'
		})),
		part('t5','Self','author','person',selfText(person)),
		part('t6','Your people','sim','person',socialText(person)),
		part('t7','What you know','sim','person',gossipText(world,person)),
		part('t8','The traveller, as you know them','actor','person',playerText(world,person)+'\n'+stanceText(world,person)),
		part('t9','Where you are, and what you are doing','sim','fresh',placeText(world,person)+'\n'+activityText(world,person)),
		part('t9b','Around you','vox','fresh',Context.around(world,person).text),
		part('t10','How you are','sim','fresh',Context.lines(state)),
		part('t11','Said lately: true '+(at ? 'in the town nearby, '+s.name : 'in this town')+', whether or not you had heard it','actor','fresh',saidText(world,person,said)),
		part('t12','On your mind','author','person',onMindText(world,person))
	];
}

// The parts as one text, each under its heading, as a model receives them.
Context.text = function(parts) {
	return parts.map( p => '## '+p.id+' '+p.title+'\n\n'+p.text ).join('\n\n');
};

return { Context };

});
