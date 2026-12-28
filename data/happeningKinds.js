Module.add( 'happeningKinds', ()=>{

// What may happen to a town, a place or a person (happenings.js rolls and tells them), each a row.
//   scope       settlement, place or person; w, how often, within its scope; good: a happy one (rarer in hard times, not commoner)
//   fit         whom or what it may befall (a person or a place): true, more for its words ({ other }, { thing }), or null
//   urgency     how fast word of it travels, and juice, how readily (Knowledge.urgencies); lasts, days
//   text        its words
//   arrives     the kind of visitor whose coming it is (visitorKinds.js)
//   activities  what it asks of a player who takes it up (LegacyActivities' ids), and ways, how it might be settled: for whoever writes
//               a quest of it; nothing in the sim reads them
let laborer = p => MindTables.jobGroups.laborers.includes(p.jobType.id);
let grown = p => !p.isMinor;
let owesTo = p => Object.entries(p.mind.relationships).filter( ([,r]) => r.reasons.some( x => /I owe them/.test(x) ) ).map( ([id]) => id );
let enemyOf = p => Object.entries(p.mind.relationships).filter( ([,r]) => r.value <= -2 ).map( ([id]) => id );
let belonging = p => p.mind.belongings[0];
// Places by what can befall them (the sim's venue types). A house no one lives in is a building.
let outdoors = ['well','river','lake','farm','pasture','hunting','fishing','garden','caravan','foodCaravan','peddlerWagon'];
let building = x => !x.isVenue || !outdoors.includes(x.type.id);
let hasStores = x => x.isVenue && !['well','river','lake','hunting','caravan','peddlerWagon'].includes(x.type.id);
let dug = x => x.isVenue && ['mine','builder','farm','well','bloomery','smithy'].includes(x.type.id);
let food = x => x.isVenue && ['farm','garden','pasture','grocery','brewery','foodCaravan','fishing','hunting'].includes(x.type.id);

let HappeningKinds = {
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
let HappeningsPerDay = { settlement: 0.12, place: 0.2, person: 0.5 };

let errors = [];
Object.entries(HappeningKinds).forEach( ([id,k]) => {
	if( !['settlement','place','person'].includes(k.scope) ) errors.push(id+': scope');
	if( !['news','stir','alarm'].includes(k.urgency) ) errors.push(id+': urgency');
	if( !(k.juice >= 0 && k.juice <= 1) || !(k.lasts > 0) || !(k.w > 0) ) errors.push(id+': juice, lasts, w');
	if( typeof k.text !== 'function' ) errors.push(id+': text');
	[...k.activities, ...k.ways.flatMap( w => w.activities )].forEach( a => { if( !LegacyActivities[a] ) errors.push(id+': no activity "'+a+'"'); } );
	if( !k.ways.length ) errors.push(id+': ways');
});
if( errors.length ) throw new Error( 'HappeningKinds: '+errors.join('; ') );

return { HappeningKinds, HappeningsPerDay };

});
