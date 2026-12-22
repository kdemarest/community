Module.add( 'happenings', ()=>{

// Happenings, and the leads that become quests (Plan.md, "Happenings and leads"; Ken, 5 Dec 2026).
//
// What the player does that is fun comes first (Happen.activities): it decides what happens and so what
// the player is asked to do. Quests are fed from many sources (Happen.sources), each giving leads:
//   happening: something that happened to the town, a place or a person (Happen.kinds), rolled daily;
//   secret, conflict, goal: from the minds (generate.js), what people hide, quarrel over and want;
//   trouble: the canon's troubles and rumors (canonData.js);
//   place: the world's places and lost peoples' ruins, to explore (canonWorld.js);
//   need: the reverse driver: the player needs something (lodging, salt, a teacher), and getting it is
//     the quest (Happen.needs).
// A lead: { id, source, text, about: [ids], giver (who'd ask the player, or null), activities, ways
// ([{ text, activities }]: the ways it might be solved, the adventurous among them: a sprained knee is
// mended, or a lost automaton is found to do the farmer's work), urgency, day }. A quest template (the
// next step) turns a lead into a quest; until then leads are what the director and the author read.
//
// A happening is told as an event fact (knowledge.js) at its urgency, from those who saw it, so people
// know of it only as it spreads. It changes nothing else in the sim yet: a fire doesn't burn the house
// (phase 11's director decides what follows). Rolls use a generator of their own (Generate.generatorFor,
// seeded by the town and the day), so the sim's days run as they did without it.

let Happen = {};

// What the player does that is fun. verbs: community's verbs that carry it out today ([] when none
// does yet: vox's game will).
Happen.activities = {
	explore:	{ text: 'go somewhere unknown, and see what is there', verbs: ['goTo'] },
	find:		{ text: 'find something or someone lost', verbs: ['whereIs','goTo','take'] },
	fight:		{ text: 'overcome a beast or a foe by force', verbs: [] },
	sneak:		{ text: 'get in, or take something, unseen', verbs: ['take','open'] },
	solve:		{ text: 'work out a puzzle, a mystery or who did it', verbs: [] },
	persuade:	{ text: 'talk someone round', verbs: ['persuade'] },
	trade:		{ text: 'buy, sell and bargain', verbs: ['pay','give'] },
	carry:		{ text: 'bring a thing, a message or a person from one place to another', verbs: ['give','take','goTo'] },
	protect:	{ text: 'guard, escort or defend someone or something', verbs: [] },
	heal:		{ text: 'tend the sick and the hurt', verbs: [] },
	make:		{ text: 'build, mend or craft', verbs: [] },
	gather:		{ text: 'hunt, forage, mine or fish for what is needed', verbs: [] },
	learn:		{ text: 'learn a trade, a skill or old lore', verbs: [] },
	standing:	{ text: 'change your standing: win favor, a place, an office, or lose it', verbs: [] },
	choose:		{ text: 'take a side, or decide someone\'s fate', verbs: ['setStage'] }
};
Happen.sources = ['happening','secret','conflict','goal','trouble','place','need'];

// ---- What happens -------------------------------------------------------------------------------
// A kind: scope (town, place or person); w (weight); good (a welcome thing: rarer in a troubled town);
// fit(ctx) (optional: whether it can happen to this target, and the extra it needs); urgency and juice
// (knowledge.js); lasts (days it stays a live lead); text(ctx); activities; ways. ctx: { world, v, name
// (the person's), place (in words), town, other (a second person, from fit), thing (from fit) }.

let laborer = p => MindTables.jobGroups.laborers.includes(p.jobType.id);
let grown = p => !p.isMinor;
let owesTo = p => Object.entries(p.mind.relationships).filter( ([,r]) => r.reasons.some( x => /I owe them/.test(x) ) ).map( ([id]) => id );
let enemyOf = p => Object.entries(p.mind.relationships).filter( ([,r]) => r.value <= -20 ).map( ([id]) => id );
let belonging = p => p.mind.belongings[0];
// Places by what can befall them (the sim's venue types). A house no one lives in is a building.
Happen.outdoors = ['well','river','lake','farm','pasture','hunting','fishing','garden','caravan','foodCaravan','peddlerWagon'];
let building = x => !x.isVenue || !Happen.outdoors.includes(x.type.id);
let hasStores = x => x.isVenue && !['well','river','lake','hunting','caravan','peddlerWagon'].includes(x.type.id);
let dug = x => x.isVenue && ['mine','builder','farm','well','bloomery','smithy'].includes(x.type.id);
let food = x => x.isVenue && ['farm','garden','pasture','grocery','brewery','foodCaravan','fishing','hunting'].includes(x.type.id);

Happen.kinds = {
	// ---- To a person
	sprain:		{ scope: 'person', w: 3, fit: p => grown(p) && laborer(p), urgency: 'stir', juice: 0.5, lasts: 14,
		text: c => c.name+' turned a knee at work and can\'t do it for weeks',
		activities: ['make','gather','persuade','explore','heal'],
		ways: [ { text: 'do their work for them a while', activities: ['make','gather'] }, { text: 'talk someone into taking it on', activities: ['persuade'] },
			{ text: 'find a working automaton in an old ruin to do it', activities: ['explore','find','carry'] }, { text: 'fetch what heals a knee fast', activities: ['heal','gather','explore'] } ] },
	fever:		{ scope: 'person', w: 2, urgency: 'stir', juice: 0.6, lasts: 10,
		text: c => c.name+' is down with a fever the healers can\'t name',
		activities: ['heal','solve','gather','carry'],
		ways: [ { text: 'find what made them sick', activities: ['solve'] }, { text: 'gather the herb that breaks it', activities: ['gather','explore'] }, { text: 'bring a healer from another town', activities: ['carry','persuade','protect'] } ] },
	missing:	{ scope: 'person', w: 1, urgency: 'alarm', juice: 0.9, lasts: 5,
		text: c => c.name+' didn\'t come home last night',
		activities: ['find','explore','solve','protect'],
		ways: [ { text: 'ask who saw them last, and work out where they went', activities: ['solve'] }, { text: 'search the passages beyond the gate', activities: ['explore','find'] }, { text: 'bring them home safe from whatever holds them', activities: ['protect','fight','persuade'] } ] },
	debtDue:	{ scope: 'person', w: 2, fit: p => owesTo(p).length ? { other: owesTo(p)[0] } : null, urgency: 'news', juice: 0.4, lasts: 14,
		text: c => c.otherName+' wants back what '+c.name+' owes, and won\'t wait any longer',
		activities: ['trade','persuade','find','choose'],
		ways: [ { text: 'earn or lend what is owed', activities: ['trade','carry'] }, { text: 'talk the lender into waiting', activities: ['persuade'] }, { text: 'find out whether the debt was honest', activities: ['solve'] }, { text: 'take one side', activities: ['choose','standing'] } ] },
	theft:		{ scope: 'person', w: 2, fit: p => grown(p) && belonging(p) ? { thing: belonging(p) } : null, urgency: 'stir', juice: 0.6, lasts: 10,
		text: c => 'someone took '+c.thing+' from '+c.name+'\'s home',
		activities: ['solve','find','sneak','persuade'],
		ways: [ { text: 'work out who took it', activities: ['solve'] }, { text: 'take it back unseen', activities: ['sneak'] }, { text: 'talk the thief into returning it', activities: ['persuade'] } ] },
	lostThing:	{ scope: 'person', w: 1.5, fit: p => grown(p) && belonging(p) ? { thing: belonging(p) } : null, urgency: 'news', juice: 0.3, lasts: 20,
		text: c => c.name+' lost '+c.thing+' on the road and grieves it',
		activities: ['explore','find','carry'],
		ways: [ { text: 'retrace their road and find it', activities: ['explore','find'] }, { text: 'have a new one made', activities: ['make','trade'] } ] },
	brawl:		{ scope: 'person', w: 2, fit: p => grown(p) && enemyOf(p).length ? { other: enemyOf(p)[0] } : null, urgency: 'stir', juice: 0.8, lasts: 7,
		text: c => c.name+' and '+c.otherName+' came to blows in the street',
		activities: ['persuade','choose','standing','solve'],
		ways: [ { text: 'make peace between them', activities: ['persuade'] }, { text: 'find out what it is really about', activities: ['solve'] }, { text: 'take a side', activities: ['choose','standing'] } ] },
	accused:	{ scope: 'person', w: 1, fit: grown, urgency: 'stir', juice: 0.8, lasts: 10,
		text: c => c.name+' is accused of stealing from the common store',
		activities: ['solve','persuade','choose','standing'],
		ways: [ { text: 'find who really did it', activities: ['solve','sneak'] }, { text: 'speak for them before the council', activities: ['persuade','standing'] }, { text: 'see they get what they deserve', activities: ['choose'] } ] },
	courting:	{ scope: 'person', w: 1.5, good: true, fit: p => p.age >= 16 && p.age < 40 && !p.isMarried, urgency: 'news', juice: 0.6, lasts: 20,
		text: c => c.name+' is sweet on someone and too shy to say so',
		activities: ['persuade','carry','solve'],
		ways: [ { text: 'find out who', activities: ['solve'] }, { text: 'carry a gift or a word between them', activities: ['carry','persuade'] } ] },
	strangeSight: { scope: 'person', w: 1, fit: grown, urgency: 'stir', juice: 0.7, lasts: 14,
		text: c => c.name+' swears they saw lights moving in the dark beyond the gate',
		activities: ['explore','solve','fight'],
		ways: [ { text: 'go and see', activities: ['explore'] }, { text: 'work out what it was', activities: ['solve'] } ] },
	wantsHelp:	{ scope: 'person', w: 1.5, fit: p => grown(p) && p.venue ? true : null, urgency: 'news', juice: 0.2, lasts: 20,
		text: c => c.name+' needs a pair of hands at work, and would teach the trade to whoever helps',
		activities: ['learn','make','gather','standing'],
		ways: [ { text: 'work alongside them and learn the trade', activities: ['learn','make'] } ] },
	escort:		{ scope: 'person', w: 1, fit: p => grown(p) && p.mind.goals.some( g => /leave|pilgrimage|see the world|someone bold|out in the dark|good companion/.test(g) ), urgency: 'news', juice: 0.4, lasts: 20,
		text: c => c.name+' means to set out on the road, and fears to go alone',
		activities: ['protect','explore','carry'],
		ways: [ { text: 'go with them', activities: ['protect','explore'] }, { text: 'talk them out of it', activities: ['persuade'] } ] },
	// ---- To a place (a workplace, or a house no one lives in)
	fire:		{ scope: 'place', w: 1, fit: building, urgency: 'alarm', juice: 1, lasts: 7,
		text: c => 'fire broke out at '+c.place,
		activities: ['protect','carry','heal','make','solve'],
		ways: [ { text: 'help put it out and get people clear', activities: ['protect','carry'] }, { text: 'tend the burned', activities: ['heal'] }, { text: 'find out whether it was set', activities: ['solve'] }, { text: 'help rebuild', activities: ['make'] } ] },
	collapse:	{ scope: 'place', w: 1, fit: dug, urgency: 'alarm', juice: 1, lasts: 5,
		text: c => 'part of '+c.place+' fell in, with people inside',
		activities: ['protect','gather','heal','make'],
		ways: [ { text: 'dig them out', activities: ['gather','protect'] }, { text: 'shore it up', activities: ['make'] } ] },
	vermin:		{ scope: 'place', w: 2, fit: hasStores, urgency: 'news', juice: 0.4, lasts: 14,
		text: c => 'something is getting into the stores at '+c.place+' at night',
		activities: ['fight','solve','sneak','make'],
		ways: [ { text: 'lie in wait for it', activities: ['sneak','fight'] }, { text: 'find how it gets in, and seal it', activities: ['solve','make'] } ] },
	oldPassage:	{ scope: 'place', w: 1, fit: dug, urgency: 'stir', juice: 0.8, lasts: 30,
		text: c => 'digging at '+c.place+' broke into an old passage no one knew of',
		activities: ['explore','solve','choose','fight'],
		ways: [ { text: 'go in first', activities: ['explore','fight'] }, { text: 'read what the old builders left', activities: ['solve','learn'] }, { text: 'decide whether to seal it', activities: ['choose','persuade'] } ] },
	haunted:	{ scope: 'place', w: 1, fit: building, urgency: 'news', juice: 0.7, lasts: 30,
		text: c => 'people say '+c.place+' is haunted: noises at night, a cold spot',
		activities: ['solve','explore','fight','persuade'],
		ways: [ { text: 'spend a night there', activities: ['explore','protect'] }, { text: 'find what is behind it', activities: ['solve'] } ] },
	squatters:	{ scope: 'place', w: 2, fit: v => !v.isVenue, urgency: 'news', juice: 0.5, lasts: 30,
		text: c => 'someone has been living in '+c.place,
		activities: ['solve','persuade','choose','protect'],
		ways: [ { text: 'find out who', activities: ['solve','sneak'] }, { text: 'help them stay, or move them on', activities: ['choose','persuade'] } ] },
	spoiled:	{ scope: 'place', w: 1.5, fit: food, urgency: 'stir', juice: 0.5, lasts: 10,
		text: c => 'a blight or a rot spoiled what '+c.place+' had laid up',
		activities: ['solve','gather','trade','carry'],
		ways: [ { text: 'find the cause', activities: ['solve'] }, { text: 'bring in what was lost', activities: ['trade','carry','gather'] } ] },
	// ---- To the town
	trader:		{ scope: 'settlement', w: 2, good: true, urgency: 'stir', juice: 0.7, lasts: 4, arrives: 'trader',	// a real one comes, by the visitors' own roll (visitors.js), and is named
		text: c => 'a trader with goods from far off has come to '+c.settlement,
		activities: ['trade','persuade','learn'],
		ways: [ { text: 'buy what no one here makes', activities: ['trade'] }, { text: 'hear news of the roads', activities: ['learn','persuade'] } ] },
	// Other visitors, each coming by the visitors' own roll (visitors.js), and named; their news says who and why.
	wayfarer:	{ scope: 'settlement', w: 2, good: true, urgency: 'news', juice: 0.4, lasts: 2, arrives: 'wayfarer',
		text: c => 'a wayfarer has stopped in '+c.settlement+' on the way somewhere else',
		activities: ['learn','persuade','protect'],
		ways: [ { text: 'hear news of the road they came by', activities: ['learn','persuade'] }, { text: 'go along with them', activities: ['protect','explore'] } ] },
	kinHome:	{ scope: 'settlement', w: 2, good: true, urgency: 'news', juice: 0.4, lasts: 5, arrives: 'kin',
		text: c => 'one of '+c.settlement+'\'s own who lives away has come home to visit',
		activities: ['learn','persuade'],
		ways: [ { text: 'hear how it is where they live now', activities: ['learn','persuade'] } ] },
	messenger:	{ scope: 'settlement', w: 2, good: true, urgency: 'stir', juice: 0.6, lasts: 2, arrives: 'messenger',
		text: c => 'a messenger has come to '+c.settlement+' with word for someone here',
		activities: ['carry','solve','sneak'],
		ways: [ { text: 'learn what the word was', activities: ['solve','sneak'] }, { text: 'carry the answer back', activities: ['carry'] } ] },
	journeyman:	{ scope: 'settlement', w: 2, good: true, urgency: 'news', juice: 0.4, lasts: 5, arrives: 'journeyman',
		text: c => 'a journeyman has come to '+c.settlement+' to work for a while',
		activities: ['learn','make','trade'],
		ways: [ { text: 'learn their craft from them', activities: ['learn'] }, { text: 'have them make something', activities: ['trade','make'] } ] },
	hireling:	{ scope: 'settlement', w: 1, good: true, urgency: 'news', juice: 0.5, lasts: 3, arrives: 'hireling',
		text: c => 'an adventurer from far off has come to '+c.settlement+' looking to be hired',
		activities: ['protect','explore'],
		ways: [ { text: 'hire them for the road', activities: ['protect','explore'] } ] },
	troupe:		{ scope: 'settlement', w: 1, good: true, urgency: 'stir', juice: 0.7, lasts: 4, arrives: 'entertainer',
		text: c => 'entertainers have come to '+c.settlement+' to perform',
		activities: ['standing','persuade','learn'],
		ways: [ { text: 'watch them perform', activities: ['learn'] }, { text: 'perform with them', activities: ['standing','persuade'] } ] },
	// Step 8 (visitors.js; Ken, 17 Dec 2026): these come when this roll picks them, as real people (Visitors.arrive), and
	// their news names them. The official replaces "a visitor of rank", who came as words only.
	official:	{ scope: 'settlement', w: 2, urgency: 'stir', juice: 0.8, lasts: 3, arrives: 'official',
		text: c => 'an official has come to '+c.settlement+' with a demand',
		activities: ['persuade','trade','standing','solve','sneak'],
		ways: [ { text: 'meet the demand', activities: ['trade'] }, { text: 'talk them down', activities: ['persuade','standing'] }, { text: 'find out what they are really after', activities: ['solve','sneak'] } ] },
	refugees:	{ scope: 'settlement', w: 1.5, urgency: 'stir', juice: 0.7, lasts: 7, arrives: 'refugee',
		text: c => 'refugees are camped at the edge of '+c.settlement,
		activities: ['persuade','standing','gather','trade','heal','learn'],
		ways: [ { text: 'help them be taken in', activities: ['persuade','standing'] }, { text: 'feed them', activities: ['gather','trade'] }, { text: 'tend the worn and hurt among them', activities: ['heal'] }, { text: 'learn what they fled', activities: ['learn'] } ] },
	seeker:		{ scope: 'settlement', w: 1.5, good: true, urgency: 'news', juice: 0.6, lasts: 4, arrives: 'seeker',
		text: c => 'a stranger has come to '+c.settlement+' looking for something',
		activities: ['explore','solve','learn'],
		ways: [ { text: 'help them find it', activities: ['explore','solve'] }, { text: 'learn what they know of it', activities: ['learn'] } ] },
	festival:	{ scope: 'settlement', w: 1, good: true, urgency: 'news', juice: 0.5, lasts: 3,
		text: c => c.settlement+' is getting ready for a feast day',
		activities: ['standing','trade','make','persuade'],
		ways: [ { text: 'help prepare it', activities: ['make','carry'] }, { text: 'win a contest at it', activities: ['standing'] } ] },
	shortage:	{ scope: 'settlement', w: 1.5, urgency: 'stir', juice: 0.7, lasts: 14,
		text: c => c.settlement+' is running short of lamp-oil',
		activities: ['trade','carry','explore','gather','protect'],
		ways: [ { text: 'bring a load from another town', activities: ['trade','carry','protect'] }, { text: 'find a new source', activities: ['explore','gather'] } ] },
	overdue:	{ scope: 'settlement', w: 1, urgency: 'stir', juice: 0.8, lasts: 10,
		text: c => 'the supply train is days overdue at '+c.settlement,
		activities: ['explore','find','protect','fight'],
		ways: [ { text: 'go down the road and find it', activities: ['explore','find'] }, { text: 'bring it in safe', activities: ['protect','fight'] } ] },
	beast:		{ scope: 'settlement', w: 1, urgency: 'alarm', juice: 1, lasts: 10,
		text: c => 'a beast has been seen near the gate of '+c.settlement+' at the hooding',
		activities: ['fight','explore','solve','protect'],
		ways: [ { text: 'hunt it', activities: ['fight','explore'] }, { text: 'find what drove it here', activities: ['solve','explore'] }, { text: 'keep watch at the gate', activities: ['protect'] } ] },
	raiders:	{ scope: 'settlement', w: 0.6, urgency: 'alarm', juice: 1, lasts: 10,
		text: c => 'raiders hit a party on the road to '+c.settlement,
		activities: ['fight','protect','persuade','solve'],
		ways: [ { text: 'track them down', activities: ['explore','fight'] }, { text: 'buy peace', activities: ['trade','persuade'] }, { text: 'find who tipped them off', activities: ['solve'] } ] },
	sickness:	{ scope: 'settlement', w: 0.6, urgency: 'stir', juice: 0.9, lasts: 14,
		text: c => 'a coughing sickness is going round '+c.settlement,
		activities: ['heal','solve','gather','carry'],
		ways: [ { text: 'find where it started', activities: ['solve'] }, { text: 'gather what eases it', activities: ['gather','explore'] }, { text: 'nurse the sick', activities: ['heal'] } ] },
	sunFlicker:	{ scope: 'settlement', w: 0.5, urgency: 'alarm', juice: 1, lasts: 20,
		text: c => 'the sun of '+c.settlement+' guttered for a moment at midday',
		activities: ['solve','explore','learn','standing'],
		ways: [ { text: 'find out why', activities: ['solve','learn'] }, { text: 'seek what could restore it', activities: ['explore','find'] } ] },
	quarrelInCouncil: { scope: 'settlement', w: 0.8, urgency: 'stir', juice: 0.7, lasts: 14,
		text: c => 'the town\'s leaders are split over a choice that can\'t wait',
		activities: ['persuade','standing','choose','solve'],
		ways: [ { text: 'sway a vote', activities: ['persuade','standing'] }, { text: 'dig up what one side hides', activities: ['solve','sneak'] } ] }
};

// How often, a day, a happening of each scope comes, in a steady town (Canon.fortunes' trouble scales the hard ones).
Happen.perDay = { settlement: 0.12, place: 0.2, person: 0.5 };

// ---- What the player might need (the reverse driver) --------------------------------------------
// who: the job groups that can supply it; activities: what getting it asks of the player.
Happen.needs = {
	lodging:	{ text: 'a bed for the night', who: ['tavern','gentry'], activities: ['trade','persuade','make'] },
	salt:		{ text: 'salt to live on', who: ['laborers','makers','sellers'], activities: ['make','gather','carry','trade'] },
	gear:		{ text: 'gear for the deep: a lamp, rope, boots', who: ['makers','sellers'], activities: ['trade','make','persuade'] },
	healing:	{ text: 'a wound tended', who: ['healers','clergy'], activities: ['trade','persuade','gather'] },
	teacher:	{ text: 'someone to teach a trade', who: ['makers','laborers','healers','learned'], activities: ['learn','make','standing'] },
	guide:		{ text: 'someone who knows the road onward', who: ['sellers','laborers','soldiers'], activities: ['persuade','trade','protect'] },
	passage:	{ text: 'a way past the gate or the guard', who: ['soldiers','gentry'], activities: ['persuade','sneak','standing','trade'] },
	lore:		{ text: 'what is known of an old place or thing', who: ['learned','clergy'], activities: ['persuade','solve','learn','trade'] }
};

// The goals people roll (MindTables.goals) as activities a player could help with. Every goal must be
// here (checked).
Happen.goalActivities = [
	{ test: /^save /, activities: ['trade','carry','gather'] },
	{ test: /children settled/, activities: ['persuade','standing'] },
	{ test: /^marry/, activities: ['persuade','carry'] },
	{ test: /best .* in /, activities: ['gather','find','make'] },
	{ test: /pilgrimage|see the world|leave /, activities: ['protect','explore'] },
	{ test: /say in how /, activities: ['standing','persuade'] },
	{ test: /library/, activities: ['find','learn','explore'] },
	{ test: /pay off a debt/, activities: ['trade','persuade'] },
	{ test: /old wrong/, activities: ['solve','persuade','choose'] },
	{ test: /quietly and safely/, activities: ['protect'] },
	{ test: /life they have left/, activities: ['carry','find'] },
	{ test: /old ways/, activities: ['learn','standing','persuade'] },
	{ test: /^join /, activities: ['standing','persuade','learn'] },
	{ test: /give up drink/, activities: ['persuade','protect'] },
	{ test: /take up work as/, activities: ['persuade','learn','standing'] },
	{ test: /someone bold|worth out in the dark|good companion/, activities: ['explore','protect'] },
	// a child's (MindTables.childGoals)
	{ test: /grow up to be|never have to beg/, activities: ['learn','standing'] },
	{ test: /keep hens/, activities: ['trade','carry'] },
	{ test: /fastest runner/, activities: ['standing'] },
	{ test: /see the Underlake/, activities: ['explore','protect'] }
];
Happen.activitiesForGoal = function(goal) {
	let g = Happen.goalActivities.find( x => x.test.test(goal) );
	if( !g ) throw new Error( 'Happen: no activities for the goal "'+goal+'" (Happen.goalActivities)' );
	return g.activities;
};

// ---- Checking the tables, once ------------------------------------------------------------------
Happen.checkTables = function() {
	let errors = [];
	Object.entries(Happen.kinds).forEach( ([id,k]) => {
		if( !['settlement','place','person'].includes(k.scope) ) errors.push(id+': scope');
		if( !Knowledge.urgencies[k.urgency] ) errors.push(id+': urgency');
		if( !(k.juice >= 0 && k.juice <= 1) || !(k.lasts > 0) || !(k.w > 0) ) errors.push(id+': juice, lasts, w');
		if( typeof k.text !== 'function' ) errors.push(id+': text');
		[...k.activities, ...k.ways.flatMap( w => w.activities )].forEach( a => { if( !Happen.activities[a] ) errors.push(id+': no activity "'+a+'"'); } );
		if( !k.ways.length ) errors.push(id+': ways');
	});
	Object.entries(Happen.needs).forEach( ([id,n]) => {
		n.who.forEach( g => { if( !MindTables.jobGroups[g] ) errors.push('needs.'+id+': no job group "'+g+'"'); } );
		n.activities.forEach( a => { if( !Happen.activities[a] ) errors.push('needs.'+id+': no activity "'+a+'"'); } );
	});
	MindTables.goals.map( g => g.text ).concat( MindTables.childGoals, MindTables.followerGoals, ['never have to beg'] ).forEach( g => { if( !Happen.goalActivities.some( x => x.test.test(g) ) ) errors.push('no activities for the goal "'+g+'"'); } );
	return errors;
};

// ---- Rolling a day's happenings -----------------------------------------------------------------

Happen.fresh = () => ({ list: [], day: null, next: 1 });	// list is also the nudge's history of kinds (nudge.js)
// The settlements whose days have happenings (tw4, Ken 22 Dec 2026): the home settlement's, and every one that ticks.
Happen.running = world => [...new Set([ world.home, ...world.ticking ])];
// A settlement's people a happening may befall, and its places (each of a settlement: Where).
let residents = (world,c) => c.personList.list.filter( p => p.isAlive && p.mind && p !== world.player && !p.area );	// not one away with the traveller (the verb follow)
let places = (world,c) => c.venueList.list.filter( x => x.workerArray.some( w => w.isAlive ) ).concat( c.derelictList.list );
let settlementOf = (world,areaId) => { let c = world.communityHash[areaId]; if( !c ) throw new Error( 'Happen: no settlement built in '+areaId ); return c; };
// A place in a sentence: the town's words for it (canonData.js), up to the first comma; a house no one lives in by its title.
let placeName = (world,x) => x.isVenue ? Canon.place(x.type.id).split(', ')[0] : x.text.title;

// The words for one happening in settlement c, and who saw it first. Returns { text, about, holders } (holders as
// Knowledge takes them), or null if the kind doesn't fit this target.
Happen.render = function(world,kindId,target,community) {
	if( !community || !community.isCommunity ) throw new Error( 'Happen.render: the settlement it befalls (a Community)' );
	let k = Happen.kinds[kindId];
	if( !k ) throw new Error( 'Happen: no kind "'+kindId+'" (Happen.kinds)' );
	let v = world.verbs;
	let at = { from: 'saw it', day: v.time().day, sure: 1 };
	let c = { world, v, settlement: world.area(community.areaId).name };
	let holders = {}, about = [];
	if( k.scope === 'person' ) {
		let fit = k.fit ? k.fit(target) : true;
		if( !fit ) return null;
		if( typeof fit === 'object' ) Object.assign( c, fit );
		c.name = v.name(target.id);
		about.push(target.id);
		holders[target.id] = at;
		(target.household ? target.household.memberList : []).filter( o => o.isAlive && o.mind && o !== target ).forEach( o => holders[o.id] = at );
		if( c.other ) {
			if( !v.isAlive(c.other) ) return null;
			c.otherName = v.name(c.other);
			about.push(c.other);
			holders[c.other] = at;
		}
	}
	if( k.scope === 'place' ) {
		if( k.fit && !k.fit(target) ) return null;
		c.place = placeName(world,target);
		about.push(target.id);
		// A workplace's: those who work there. A house no one lives in: two households lived in (there is no map to
		// say which are its neighbours: Ken, 22 Dec 2026, tw), the first two.
		let first = target.isVenue ? target.workerArray : community.householdList.list.filter( x => x.memberList.some( o => o.isAlive && o.mind && o !== world.player ) ).slice(0,2).flatMap( x => x.memberList );
		first.filter( o => o.isAlive && o.mind && o !== world.player ).forEach( o => holders[o.id] = at );
	}
	if( k.scope === 'settlement' ) target.forEach( o => holders[o.id] = at );	// a settlement's: the few who saw it first
	return { text: k.text(c), about, holders };
};

Happen.newDay = function(world,seed) {
	Happen.running(world).forEach( c => newDayIn(world,seed,c) );
	world.happenings.day = world.verbs.time().day;
};
function newDayIn(world,seed,community) {
	let h = world.happenings;
	let today = world.verbs.time().day;
	let rng = Generate.generatorFor( seed+':happenings:'+community.areaId+':'+today );
	let trouble = Canon.fortune().trouble;
	let people = residents(world,community);
	// A kind isn't rolled again there while one of it is still live: no three accusations in a fortnight.
	let mine = h.list.filter( x => x.settlement === community.areaId );
	let live = new Set( mine.filter( x => x.until >= today ).map( x => x.kind ) );
	['settlement','place','person'].forEach( scope => {
		let table = {};
		// One who arrives (a trader) comes by their own roll (visitors.js), not this one, unless their kind comes by happening.
		let rolled = k => !k.arrives || Visitors.groups[Visitors.kinds[k.arrives].group].by === 'happening';
		Object.entries(Happen.kinds).filter( ([id,k]) => k.scope === scope && !live.has(id) && rolled(k) ).forEach( ([id,k]) => table[id] = k.good ? k.w / trouble : k.w * trouble );
		if( !Object.keys(table).length ) return;	// every kind of this scope is happening already: nothing new today
		let history = mine.filter( x => x.scope === scope ).map( x => x.kind );
		if( !rng.chance( Happen.perDay[scope] * trouble ) ) return;
		// Choose a kind by the nudge (its weight, leaning toward kinds the history is short of; nudge.js),
		// then a target it fits (a few tries: not every kind fits everyone).
		for( let tries = 0 ; tries < 8 ; tries++ ) {
			let id = Nudge.pick( rng, table, history );
			let pick = [id, Happen.kinds[id]];
			if( pick[1].arrives ) {	// a real one comes, and their coming is the happening (Visitors.told); or none can
				let p = Visitors.arrive( world, community, pick[1].arrives, seed );
				if( p ) Visitors.told( world, p );
				return;
			}
			if( scope !== 'place' && !people.length ) return;	// no one there for it to befall
			let target = scope === 'person' ? rng.one(people) : scope === 'place' ? rng.one(places(world,community)) : [0,1,2].map( () => rng.one(people) );
			let out = Happen.render(world,pick[0],target,community);
			if( !out ) continue;
			let k = pick[1];
			let fact = Knowledge.add( world, { text: out.text, about: out.about, kind: 'event', scope: 'holders', holders: out.holders, juice: k.juice, urgency: k.urgency, by: 'sim' } );
			h.list.push({ id: 'h'+(h.next++), kind: pick[0], scope, settlement: community.areaId, day: today, until: today + k.lasts, text: out.text, about: out.about, fact: fact.id });
			return;
		}
	});
}

// Called each step (world.js), before knowledge spreads.
Happen.update = function(world,seed) {
	console.assert( world.happenings, 'Happen: world.happenings is made with the town (world.js)' );
	if( world.happenings.day !== world.verbs.time().day ) Happen.newDay(world,seed);
};

// ---- Leads, from every source --------------------------------------------------------------------

// Who would bring a happening to the player: the person it befell, the boss of a place it befell (or
// one who works there), or, for the town, the holder of the first office who knows of it; null if no
// one who knows of it is there to ask.
function giverFor(world,h) {
	let knows = id => Knowledge.holding( world, id, world.knowledge.facts[h.fact] );
	if( h.scope === 'person' ) return h.about[0];
	if( h.scope === 'place' ) {
		let venue = settlementOf(world,h.settlement).venueList.find( x => x.id === h.about[0] );
		let workers = venue ? venue.workerArray.filter( w => w.isAlive && w.mind && knows(w.id) ) : [];
		let boss = workers.find( w => w.isBoss ) || workers[0];	// optional: a derelict has no one
		return boss ? boss.id : null;
	}
	let ranked = residents(world,settlementOf(world,h.settlement)).filter( p => knows(p.id) ).sort( (a,b) => (MindTables.jobGroups.gentry.includes(b.jobType.id) ? 1 : 0) - (MindTables.jobGroups.gentry.includes(a.jobType.id) ? 1 : 0) );
	return ranked.length ? ranked[0].id : null;
}

// Every lead now. opts (optional): { need: an id of Happen.needs, for the reverse driver }.
Happen.leads = function(world,opts = {}) {
	let v = world.verbs;
	let today = v.time().day;
	let out = [];
	let add = l => out.push( Object.assign( { id: 'l'+(out.length+1), about: [], giver: null, ways: [], urgency: 'news', day: today }, l ) );
	world.happenings.list.filter( h => h.until >= today ).forEach( h => {
		let k = Happen.kinds[h.kind];
		add({ source: 'happening', text: h.text, about: h.about, giver: giverFor(world,h), activities: k.activities, ways: k.ways, urgency: k.urgency, day: h.day });
	});
	let people = residents(world,world.home);	// the home settlement's, whose people quests are drawn from (gq1)
	let shared = new Set();
	people.forEach( p => {
		let name = v.name(p.id);
		// A secret two share (an affair) is one lead, not one from each side.
		p.mind.secrets.filter( s => { let key = [p.id, s.about || ''].sort().join('|')+'|'+s.text.split(' ')[0]+s.text.split(' ')[2]; if( shared.has(key) ) return false; shared.add(key); return true; } ).forEach( s => add({ source: 'secret', text: name+' '+s.text+', and would give much to keep it hidden', about: [p.id].concat( s.about ? [s.about] : [] ),
			activities: ['solve','persuade','choose','sneak'], ways: [ { text: 'find it out, and keep it or use it', activities: ['solve','choose'] }, { text: 'help them keep it hidden', activities: ['protect','persuade'] } ] }) );
		Object.entries(p.mind.relationships).filter( ([id,r]) => r.value <= -20 && r.reasons.length && v.isAlive(id) && id > p.id ).forEach( ([id,r]) => add({ source: 'conflict', text: name+' and '+v.name(id)+': '+r.reasons.join('; '), about: [p.id,id], giver: p.id,
			activities: ['persuade','choose','standing'], ways: [ { text: 'make peace', activities: ['persuade'] }, { text: 'take a side', activities: ['choose','standing'] } ] }) );
		p.mind.goals.forEach( g => add({ source: 'goal', text: name+' wants to '+g, about: [p.id], giver: p.id, activities: Happen.activitiesForGoal(g) }) );
	});
	let s = Canon.Data.settlement;
	// The town's story (only in the town it was written for: world.story): its opening (Ken, 10 Dec 2026:
	// a town makes its first happening when it is made), what is happening as the player arrives; its
	// troubles and rumors.
	if( world.story ) {
		s.opening.forEach( o => add({ source: 'happening', text: o.text, about: o.about.slice(), activities: ['solve','explore','persuade'], urgency: 'news' }) );
		s.troubles.forEach( t => add({ source: 'trouble', text: t.text, about: t.about.slice(), activities: ['solve','explore','persuade','standing'], urgency: 'news' }) );
		s.rumors.forEach( r => add({ source: 'trouble', text: 'Rumor: '+r.text, about: r.about.slice(), activities: ['solve','explore','find'] }) );
	}
	Canon.World.places.filter( pl => pl.name !== s.name ).forEach( pl => add({ source: 'place', text: pl.name+': '+pl.summary, activities: ['explore','trade','learn'] }) );
	Canon.World.civilizations.filter( c => c.state !== 'living' ).forEach( c => add({ source: 'place', text: 'Ruins of '+c.name+' ('+c.state+'): '+c.marks, activities: ['explore','find','solve','fight'] }) );
	if( opts.need ) {
		let n = Happen.needs[opts.need];
		if( !n ) throw new Error( 'Happen.leads: no need "'+opts.need+'" (they are '+Object.keys(Happen.needs).join(', ')+')' );
		let groups = n.who.flatMap( g => MindTables.jobGroups[g] );
		people.filter( p => groups.includes(p.jobType.id) && !p.isMinor ).forEach( p => {
			let wants = p.mind.goals.map( g => 'help them '+g );
			let moves = p.mind.values.map( val => Influence.valueText[val].replace('{t}',v.name(p.id)) );
			add({ source: 'need', need: opts.need, text: 'You need '+n.text+': '+v.name(p.id)+' ('+v.job(p.id)+') can give it. '+moves.join(' ')+(wants.length ? ' They would want: '+wants.join(', or ')+'.' : ''), about: [p.id], giver: p.id, activities: n.activities });
		});
	}
	return out;
};

// How often each activity is asked for, across the leads: what the town gives a player to do.
Happen.activityCounts = function(leads) {
	let counts = {};
	Object.keys(Happen.activities).forEach( a => counts[a] = 0 );
	leads.forEach( l => [...new Set( l.activities.concat( l.ways.flatMap( w => w.activities ) ) )].forEach( a => counts[a]++ ) );
	return counts;
};

let tableErrors = Happen.checkTables();
console.assert( !tableErrors.length, 'Happen: '+tableErrors.join('; ') );

return { Happen };

});
