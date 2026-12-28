Module.add( 'context', ()=>{

// What the AI playing someone is told about them and their world, built fresh from the sim, from that person's point of view (Plan.md,
// phase 9). How to play and how to answer is talk/instructions.js's; this is only what is so. Whoever plays the game is called PLAYER
// in all of it (Ken, 28 Dec 2026).
//
//   Context.of(world, personId)    its parts, in the order they are sent: what is the same for everyone of their settlement first (one
//                                  running AI holds it), then what is theirs, then what is fresh. A part: { id, title, cache ('everyone',
//                                  'person' or 'fresh'), text }; one with nothing in it says so in words
//   Context.text(parts)            the parts as one text, each under its heading
//   Context.remember(person)       what they are, in a line, to end with: "Remember, you are kind, blunt and curious."
//   Context.worldText()            the world in brief, as the town knows it (also for tools/things.js, judging what could exist in it)
//   Context.lines(value)           a value as indented lines

let Context = {};

Context.caches = ['everyone','person','fresh'];
Context.newsDays = 7;	// an event everyone knows of is common news for a week

// A value as indented lines: strings and numbers as they are, lists as dashes, objects as key: value.
// Empty lists, nulls and empty strings are left out (a part says in words when all of it is empty).
Context.lines = function(value,indent = '') {
	let empty = v => v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length) || (v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).some( k => !empty(v[k]) ));
	if( empty(value) ) return '';
	if( typeof value !== 'object' ) return indent+value;
	if( Array.isArray(value) ) return value.filter( v => !empty(v) ).map( v => typeof v === 'object' ? indent+'-\n'+Context.lines(v,indent+'  ') : indent+'- '+v ).join('\n');
	return Object.entries(value).filter( ([,v]) => !empty(v) ).map( ([k,v]) => typeof v === 'object' ? indent+k+':\n'+Context.lines(v,indent+'  ') : indent+k+': '+v ).join('\n');
};
Context.text = parts => parts.map( p => '## '+p.title+'\n\n'+p.text ).join('\n\n');

let part = (id,title,cache,text) => {
	if( !Context.caches.includes(cache) ) throw new Error( 'Context: '+id+' has no cache "'+cache+'"' );
	if( typeof text !== 'string' || !text.trim() ) throw new Error( 'Context: '+id+' ('+title+') came out empty; a part says in words when it has nothing' );
	return { id, title, cache, text };
};
let named = (world,id) => world.find(id).text.called;
let bare = name => name.replace(/^the /i,'');	// "the Dröfnung": "9 Dröfnung"

// ---- The world, their people, their settlement ---------------------------------------------------

// What the free know of an entry of the world (Canon.refIndex's { list, entry }): a trace's face, never its truth, and
// what is known of a faction, never its secret; of any other, its words.
let face = x => x.list === 'traces' ? x.entry.seen : x.list === 'factions' ? x.entry.known : x.entry.text || x.entry.seed || x.entry.summary;
function worldText(home) {
	let first = text => text.split(/(?<=\.) /)[0];
	return Context.lines({ 'the world': Canon.World.summary, 'near you': Reach.touching(home).touch.map( x => x.entry.name+': '+first( face(x) ) ) });
}
Context.worldText = () => worldText(null);

// A culture: how they talk, what they hold to, what they believe.
function cultureText(c) {
	let keep = ['name','people','gods','family','food','norms','superstitions','sayings','oaths','address','words','speech'];
	return Context.lines( Object.assign( Object.fromEntries( keep.map( k => [k, c[k]] ) ), { ways: c.ways.map( w => w.name+': '+w.what ) } ) );
}
// A faction's own (Generation.md, rule 24): its culture, what the free know of it, and its secret and its traces' truth, which are
// theirs to keep. Its culture has no food, words or Ways (Canon.factionCultureShape).
function factionText(f) {
	let c = f.culture;
	return Context.lines( Object.assign( Object.fromEntries( ['name','people','gods','government','family','norms','superstitions','sayings','oaths','address','speech'].map( k => [k, c[k]] ) ), {
		'what the free know of you': f.known,
		'what your people keep from the world (never told lightly)': f.secret,
		'what you know of your people\'s traces in the world': f.traces.map( t => t.name+': '+t.truth )
	}) );
}
// Someone's own people: { title, text }. among: the culture they live among, when it isn't theirs (a newcomer: the settlement's Mix),
// or null. An Outland's are its two sentences, and leave to tell of it freely: no one will ever check (Ken, 16 Dec 2026).
function peopleText(cultureId,among) {
	let { culture: c, outland: o, faction: f } = Canon.origin(cultureId);
	let living = among ? 'where you live: among '+among.name+', a newcomer: their ways are not yours, though you know them' : '';
	if( f ) return { title: 'Your people: '+c.name, text: factionText(f) };
	if( c ) return { title: 'Your people: '+c.name, text: (living ? living+'\n' : '')+cultureText(c) };
	return { title: 'Your people: of '+o.name, text: Context.lines({ 'your land': o.name+': '+o.land, 'your folk': o.people+'. '+o.folk,
		'telling of home': 'No one here has been to '+o.name+' or ever will. Tell of it as you like, so long as it fits the two lines above, and keep to what you have said.' })+(living ? '\n'+living : '') };
}
// An office as words, held by whoever holds it now (World.officeHolder; the verb appoint).
function officeWords(world,o) {
	let holder = world.officeHolder(o.office);
	return Canon.officeText( o, holder && named(world,holder) );
}
// The town: what it is, who holds its offices, what worries it, its places.
function townText(world) {
	let s = Canon.Data.settlement;
	return Context.lines( Object.assign( { name: s.name, summary: s.summary }, world.story ? {
		offices: s.offices.map( o => officeWords(world,o) ), troubles: s.troubles.map( x => x.text ), places: s.places.map( p => p.name+': '+p.text )
	} : {}, { newcomers: Canon.Data.newcomers.who } ) );
}
// A settlement beyond the town: its background (its page, written on first talk there: talk/kept.js), and what it is.
function beyondText(world,home) {
	let told = Object.values(world.knowledge.pages).find( p => p.kind === 'settlement' && p.area === home.area.id ), s = home.held;
	if( !told ) throw new Error( 'Context: '+home.area.name+'\'s background isn\'t written yet (talk/kept.js, background)' );
	return Context.lines({
		name: told.name, summary: told.text, 'what all of you want now': told.aspiration,
		'what it is': 'a '+s.kind+' of '+s.population+' '+bare(home.culture.name)+', '+s.fortune+', at '+home.area.name,
		'the town nearby': Canon.Data.settlement.name+', of '+Canon.townCulture().name+': you know it as outsiders do'
	});
}
// A visitor's home and errand (visitors.js), and the settlement they visit as outsiders know it. One a quest made beyond town
// (Visitors.place) is where the quest needs them, an Area, in place of the town.
function visitText(world,person,from) {
	let visit = person.visit, s = Canon.Data.settlement, at = visit.at ? world.area(visit.at) : null;
	let days = visit.until - world.clock.day;
	return Context.lines({
		'your home': from.name+': '+from.summary,
		'who lives there': from.who,
		'why you are here': VisitorKinds.kinds[visit.kind].why(world,person),
		'what you trade in': person.wares ? person.wares.join(', ') : undefined,
		'how long you stay': at ? undefined : Visitors.held(world,person) ? 'until what you came for is done' : days > 0 ? days+' more days' : 'you leave tomorrow',
		'where you are': at ? at.name+(at.shows ? ': '+at.shows : '') : undefined,
		'the town you are visiting': at ? undefined : s.name+', of '+Canon.townCulture().name+': '+s.summary+' You know it as a visitor does: what anyone passing through sees and hears.'
	});
}

// ---- Who they are --------------------------------------------------------------------------------

let andList = list => list.length < 2 ? list.join('') : list.slice(0,-1).join(', ')+' and '+list[list.length-1];
let aWord = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ')+w;
// Who they are and what they're like, in two sentences: what drives all they say and do (Ken, 28 Dec 2026, of RimWorld's traits).
function whoText(person) {
	let who = 'You are '+person.text.called+', '+person.age+', '+(person.isMinor ? 'a child' : aWord(person.text.job))+'.';
	// A minor talks their age (Ken, 13 Dec 2026: a five-year-old "talks like a grown up").
	if( person.isMinor ) who += person.age < 13 ? ' You talk like a child of '+person.age+': short words, and only what a child of '+person.age+' knows.' : ' You talk as someone of '+person.age+' does.';
	if( person.hireling ) who += ' You are '+Hirelings.words(person)+'.';
	return who+' You are '+natureOf(person)+': it shows in everything you say and do.';
}
let natureOf = person => andList( person.mind.traits.map(MindTables.adjective) );
// Said again at the very end of what they are sent, by PLAYER's words (talk/conversation.js).
Context.remember = person => 'Remember, you are '+natureOf(person)+'.';
// The rest of who they are, from the mind (Mind.sheet), in words.
function selfText(person) {
	let sheet = Mind.sheet( person, ['identity','body','backstory','role','values','opinions','secrets','goals','plans','quirks','speech','perception','limits','fear','possessions'] );
	sheet.identity = Object.assign( {}, sheet.identity, { id: undefined, alive: undefined, name: undefined, age: undefined } );
	sheet.backstory = Object.assign( {}, sheet.backstory, { lineage: undefined } );	// their family is told apart
	if( sheet.secrets ) sheet.secrets = sheet.secrets.map( s => s.text );
	if( sheet.role ) sheet.role = Object.assign( {}, sheet.role, { salt: undefined }, person.isMinor ? { job: undefined } : {} );	// what they have on them is told once (stateText)
	if( sheet.possessions ) sheet.possessions = Object.assign( {}, sheet.possessions, { salt: undefined, carries: undefined } );
	return whoText(person)+'\n'+Context.lines(sheet);
}
// Their household, family, workmates and feelings about people, by name.
function socialText(person) {
	let sheet = Mind.sheet( person, ['backstory','home','role','relationships'] );
	let me = person.world.player.text.called;
	return Context.lines({
		household: sheet.home && sheet.home.length ? sheet.home : 'you live alone',
		family: sheet.backstory.lineage.filter( r => !(sheet.home || []).includes(r) ),	// beyond the household
		workmates: sheet.role ? sheet.role.coworkers : null,
		['how you feel about people, from '+Mind.feelings.least+' (hatred) to '+Mind.feelings.most+' (love)']: sheet.relationships.filter( r => !r.startsWith(me+' ') )
	});
}

// ---- What they know ------------------------------------------------------------------------------

// What a fact looks like: its text, how they came to know it, how sure they are.
let factLine = (world,x) => {
	let from = world.find(x.h.from) ? 'told by '+named(world,x.h.from) : x.h.from.replace(/^their /,'your ');	// 'their household' (knowledge.js) is the person's own
	return x.f.text+' ('+from+(x.h.sure < 1 ? ', '+Math.round(x.h.sure*100)+'% sure' : '')+')';
};
// The events of the last week that everyone in town knows of.
function commonNews(world) {
	let today = world.clock.day;
	let people = world.home.personList.list.filter( p => p.isAlive && p.mind && p !== world.player );
	return Object.values(world.knowledge.facts).filter( f => f.kind === 'event' && today - f.day < Context.newsDays && ((f.scope === 'settlement' && f.settlement === world.homeArea) || people.every( p => Knowledge.holding(world,p.id,f) )) );
}
// What they know beyond what all their people know: gossip heard, what their household and trade tell them, secrets they're in on;
// leaving out their own life, ailments and secrets, and a secret they share with its keeper (an affair), which are told as theirs.
function gossipText(world,person) {
	let own = x => (x.f.about[0] === person.id && ['life','illness','secret'].includes(x.f.kind)) || (x.f.kind === 'secret' && x.f.about.includes(person.id) && x.h.from === 'was there');
	let common = new Set( commonNews(world).map( f => f.id ) );
	let known = Knowledge.known(world,person.id).filter( x => !['settlement','world'].includes(x.f.scope) && x.f.kind !== 'said' && !own(x) && !common.has(x.f.id) );
	if( !known.length ) return 'You know nothing about anyone beyond what '+(Reach.homeOf(world,person) ? 'all your people know' : 'the whole town knows')+'.';
	let byKind = {};
	known.forEach( x => (byKind[x.f.kind] = byKind[x.f.kind] || []).push( factLine(world,x) ) );
	return Context.lines(byKind);
}
// What talk made true, that they have (Ken, 11 Dec 2026: one truth, so the next person agrees), by the page it is on; and their own
// mistakes, which only they believe.
function saidText(world,person) {
	let known = Knowledge.known(world,person.id).map( x => x.f ).filter( f => f.kind === 'said' ), pages = {};
	known.filter( f => !f.mistaken ).forEach( f => { let name = Pages.name(world,f.about[0]); (pages[name] = pages[name] || []).push( f.text+(f.by === 'seen' ? ' (seen by many)' : ' ('+named(world,f.by)+' said so)') ); } );
	let mine = known.filter( f => f.mistaken ).map( f => f.text+' ('+f.mistaken.source+')' );
	return Context.lines({ 'true': pages, 'you believe': mine }) || 'Nothing yet.';
}

// ---- PLAYER, as they know them -------------------------------------------------------------------

// How often they have spoken, what they remember and have heard, how they feel, and what they'd say: everyone tells PLAYER their
// trouble; one with something to hide is coy, never reluctant (Ken, 28 Dec 2026).
function playerText(world,person) {
	let id = world.player.id, n = PlayerRecord.talksBefore(world,person.id), feeling = Influence.attitude(person);
	let r = person.mind.relationships[id];
	let heard = Knowledge.known(world,person.id).filter( x => x.f.about.includes(id) ).map( x => factLine(world,x) );
	let remembered = person.mind.memory.filter( x => x.with === id ).map( x => 'day '+x.day+': '+x.text );	// what each talk left behind (talk/leaving.js)
	let lines = [ 'You have spoken with PLAYER '+n+' time'+(n === 1 ? '' : 's')+'.' ];
	let more = Context.lines({ 'what you remember of your talks': remembered, 'what you have heard of them': heard, 'why you feel as you do about them': r && r.reasons });
	if( more ) lines.push(more);
	lines.push( 'You feel '+feeling+' about PLAYER, from '+Mind.feelings.least+' (hatred) to '+Mind.feelings.most+' (love). At '+Influence.fightAt+' or lower you\'re ready to fight. If this talk changes that, add a "feel" act with the change, such as 1 or -2.' );
	if( person.subdued ) lines.push( 'PLAYER has beaten you in a fight: you are at their mercy, hurt and unable to fight or flee, and you both know it. Talk as someone in that state would.' );
	let promised = world.register[person.id], foe = promised && promised.what.wants;
	if( !foe ) lines.push( 'If something troubles you, tell PLAYER: they may be able to help. If you have something to hide, be coy, but never reluctant: hint, and draw them in.' );
	else {
		lines.push( 'Why you are here, yours alone to tell or keep: '+foe );
		if( !person.subdued ) lines.push( 'You assume the worst of why PLAYER came here. The talk is precarious: a wrong word, a threat, a lie you see through or a step too close, and you may attack (your act fight). Each time they speak, judge what it does to you, and if it moves you, add your "feel" act: at '+Influence.fightAt+' the fight starts.',
			'A thing they show you or hand you, if it means something to you (a token of your people, what you came for, proof of what they say), can win you round faster than words. They can show only what they are listed as carrying: a thing they only claim to have, they haven\'t.' );
	}
	return lines.join('\n');
}
// PLAYER, as anyone sees them now: what they carry, and their Legacies.
function playerNowText(world) {
	let carried = world.player.inventory.list, held = Object.entries(world.playerRecord.legacies);
	return Context.lines({
		'what they carry': carried.map( t => (t.name || t.id)+' ['+t.id+']' ).join('; '),
		'their Legacies, to those who can tell': held.map( ([id,level]) => id.replace(/([A-Z])/g,' $1').toLowerCase()+', level '+level+' ('+Legacies[id].text+')' ).join('; ')
	}) || 'Nothing of note about them.';
}

// ---- The moment ----------------------------------------------------------------------------------

function placeText(world,person) {
	let here = world.verbs.whereIs(person.id), t = world.clock.now, homeName = world.area(world.homeArea).name;
	let away = person.area ? world.area(person.area) : null;	// beyond their settlement, following PLAYER (the verb follow) or placed there
	let home = Reach.homeOf(world,person);
	let where = away ? 'at '+away.name+(person.visit ? '' : ', away from '+homeName+', having come with PLAYER')
		: home ? (here !== home.area.id ? Perception.placeWords(world,here)+', in your '+home.held.kind+' at '+home.area.name : 'about your '+home.held.kind+', at '+home.area.name)
		: here !== world.areaOf(person) ? Perception.placeWords(world,here) : 'outdoors, in the open of '+homeName;
	let hm = x => x.hour+':'+String(x.minute).padStart(2,'0'), p = world.presence, fear = Context.fearNow(world,person);
	return where+'.\nThe hour: '+hm(t)+', day '+t.day+'. The light: '+Perception.lightAt(world,person.id)+'.'
		+(p && p.with === person.id ? '\nPLAYER is here with you, since '+hm(p.since)+(p.since.day !== t.day ? ' on day '+p.since.day : '')+'.' : '')+(fear ? '\n'+fear : '');
}
// A fear met where they are now (MindTables.fears), as they are told it, or null. Only the dark can be met yet: in it, one who
// fears it is too frightened to talk as they would (Ken, 15 Dec 2026: simpler than barring them from travel).
Context.fearNow = function(world,person) {
	if( person.mind.fear !== 'the dark' || Perception.lightAt(world,person.id) !== 'dark' ) return null;
	return 'You fear the dark, and you are in it now. You are too frightened to talk as you would: you answer short and shaken, start at sounds, and want only to be out of it.';
};
function activityText(world,person) {
	if( person.area ) return person.visit ? 'You are where you mean to be, about your own business.' : 'Travelling with PLAYER, away from your daily round.';
	let d = world.verbs.doing(person.id), to = d.at && world.find(d.at);
	let at = !d.at ? '' : to && to.mind ? ', going to '+to.text.called : world.itemList.find( x => x.id === d.at ) ? ', going to '+d.at : ', at '+Perception.placeWords(world,d.at);	// a person or thing they go to, or a place
	return (Perception.looksLike[d.activity] || d.activity)+at+(d.until !== null ? ', until '+d.until+':00' : d.activity === 'errand' ? ' (sent on it; until it is done)' : '')+'.'+(person.following ? ' You go with PLAYER when they next travel on.' : '');
}
function stateText(world,person) {
	let m = person.mind, carried = person.inventory.list.map( t => (t.name || t.id)+' ['+t.id+']' );
	return Context.lines( Object.assign( { mood: m.mood+' ('+m.moodWord+')', thoughts: m.thoughtsNow.map( t => t.text ), ailments: m.body.ailments,
		carries: carried.length ? carried.join('; ') : 'nothing of note', salt: person.salt },	// what their acts may give or pay (talk/acts.js)
		Tomes.chatLines(world,person), person.isVisitor ? Tomes.sellerLines(person) : {} ) );	// a tome at their workplace, or that PLAYER carries of their trade; one a trader sells
}
// What is on this person's mind: their part in the town's stories (canonData.js quests, each story's minds), and how to bring it up
// (Ken, 12 Dec 2026: "most should probably open with what is on their mind"). Nothing for someone in none, or a town without its story.
function onMindText(world,person) {
	let mine = !world.story ? [] : world.stories.flatMap( st => st.minds.filter( x => x.person === person.id ).map( m => ({ st, m }) ) );
	return mine.map( ({ st, m }) => m.opens === 'yes'
		? '- '+st.topic+': '+m.line+'\n  Open with it when PLAYER first comes up to you, in your own words, unless they come with a purpose of their own: then follow theirs. Whenever you touch on it, put its short name in braces, {'+st.topic+'}, so they can ask after it.'
		: '- '+st.topic+' (yours alone): '+m.line+'\n  Don\'t bring it up yourself. If PLAYER asks you straight, or presses you well, let some of it slip, as you would; then put its short name in braces, {'+st.topic+'}.' ).join('\n') || 'Nothing in particular.';
}

// ---- All of it -----------------------------------------------------------------------------------

Context.of = function(world,personId) {
	let person = world.find(personId);
	if( !person || !person.mind || person === world.player ) throw new Error( 'Context.of: no person "'+personId+'" with a mind' );
	if( !person.isAlive ) throw new Error( 'Context.of: '+personId+' is dead' );
	let visiting = person.isVisitor || Visitors.isPlaced(person);	// one of the town's own come home talks as its people do
	let front;
	if( visiting ) {
		let from = Visitors.homeOf(world,person);	// a place of the world, an Outland, or a settlement made
		// An outlander's home is far off: near them is only what is near the town they visit.
		let town = Canon.hubOf( Canon.World.places.find( p => p.name === Canon.Data.town.place ) );
		let near = from.outland ? { hub: town.id, culture: null, area: { name: from.name } } : { hub: from.hub.id, culture: Canon.culture(person.visit.cultureId), area: { name: from.name } };
		let theirs = peopleText(person.visit.cultureId,null);
		front = [ part('world','The world','everyone',worldText(near)), part('people',theirs.title,'everyone',theirs.text), part('home','Your home, and why you are here','person',visitText(world,person,from)) ];
	}
	else {
		let home = Reach.homeOf(world,person), here = home ? home.culture : Canon.townCulture(), native = person.culture.id === here.id;
		let theirs = native ? { title: 'Your people: '+here.name, text: cultureText(here) } : peopleText(person.culture.id,here);	// a newcomer (the settlement's Mix)
		front = [ part('world','The world','everyone',worldText(home)), part('people',theirs.title,native ? 'everyone' : 'person',theirs.text),
			home ? part('home','Your '+home.held.kind,'everyone',beyondText(world,home)) : part('home','Your town','everyone',townText(world)) ];
	}
	return [ ...front,
		part('self','Who you are','person',selfText(person)),
		part('family','Your people around you','person',socialText(person)),
		part('know','What you know','person',gossipText(world,person)),
		part('player','PLAYER, as you know them','person',playerText(world,person)),
		part('playerNow','PLAYER, as you see them now','person',playerNowText(world)),
		part('place','Where you are, and what you are doing','fresh',placeText(world,person)+'\n'+activityText(world,person)),
		part('around','Around you','fresh',Around.of(world,person).text),
		part('state','How you are','fresh',stateText(world,person)),
		part('said','Said lately: true, whether or not you had heard it','fresh',saidText(world,person)),
		part('mind','On your mind','person',onMindText(world,person))
	];
};

return { Context };

});
