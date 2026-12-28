Module.add('mindTables',function() {

// The tables a mind is rolled from (Plan.md, phase 6: roll, then write). generate.js rolls them;
// the author model then writes the prose once, held to what was rolled. Overbuilt on purpose (Ken,
// "going all Dwarf Fortress"): we trim after phase 9, with real token counts.
//
// Amounts are written {salt:N}, said in the town's measure of salt ("200 brzany").
//
// Weights: a table entry's w is its weight; job, trait and value weights multiply it (jobs: { miner: 3 }
// triples it for miners). Job ids are dataAspect.js's; a group name (below) stands for its jobs.

let MindTables = {};

// Groups of jobs, so a table can say "laborers" instead of listing fifteen jobs.
MindTables.jobGroups = {
	laborers:	['farmer','farmHand','shepherd','hunter','fisher','mason','carpenter','mineForeman','miner','smelterForeman','smelter','blacksmith','smithApprentice'],
	makers:		['brewer','clothier','tailor','haberdasher','cobbler','armorer','gaunter','bowyer','fletcher','jeweler','lapidary','glassBlower','artist','scribe','alchemist','enchanter'],
	sellers:	['foodTrader','grocer','trader','peddler','botanist','beeKeeper'],
	soldiers:	['captain','guard'],
	healers:	['medic','doctor','nurse'],
	clergy:		['priest','acolyte'],
	learned:	['librarian','principle','teacher','scribe','planner','functionary'],
	gentry:		['noble','ruler'],
	tavern:		['bartender','bard','server','director','actor'],
	poor:		['bum','servant','domestic']
};

// ---- m5 Traits: RimWorld-style, with pairs that exclude each other -----------------------------
// adj: the trait as an adjective, where its id isn't one (MindTables.adjective).
MindTables.traits = {
	kind:			{ w: 3, excludes: ['cruel'] },
	cruel:			{ w: 1, excludes: ['kind'] },
	honest:			{ w: 3, excludes: ['liar'] },
	liar:			{ adj: 'deceitful', w: 1, excludes: ['honest'], jobs: { sellers: 2 } },
	greedy:			{ w: 2, excludes: ['generous'], jobs: { sellers: 2, gentry: 2 } },
	generous:		{ w: 2, excludes: ['greedy'], jobs: { clergy: 2 } },
	brave:			{ w: 2, excludes: ['cowardly'], jobs: { soldiers: 3, hunter: 2 } },
	cowardly:		{ w: 1, excludes: ['brave'] },
	industrious:	{ w: 2, excludes: ['lazy'], jobs: { laborers: 2 } },
	lazy:			{ w: 1, excludes: ['industrious'], jobs: { poor: 2 } },
	gossip:			{ adj: 'gossipy', w: 2, excludes: ['discreet'], jobs: { tavern: 2, sellers: 1.5 } },
	discreet:		{ w: 2, excludes: ['gossip'], jobs: { healers: 2, clergy: 2 } },
	pious:			{ w: 2, excludes: ['skeptic'], jobs: { clergy: 6 } },
	skeptic:		{ adj: 'skeptical', w: 1, excludes: ['pious'], jobs: { learned: 2 } },
	hotTempered:	{ adj: 'hot-tempered', w: 1.5, excludes: ['calm'], jobs: { soldiers: 1.5 } },
	calm:			{ w: 2, excludes: ['hotTempered'], jobs: { healers: 2 } },
	cheerful:		{ w: 2, excludes: ['gloomy'], jobs: { tavern: 2 } },
	gloomy:			{ w: 1, excludes: ['cheerful'], jobs: { miner: 2 } },
	ambitious:		{ w: 1.5, excludes: ['content'], jobs: { gentry: 2, sellers: 1.5 } },
	content:		{ adj: 'contented', w: 1.5, excludes: ['ambitious'], jobs: { laborers: 1.5 } },
	proud:			{ w: 1.5, excludes: ['humble'], jobs: { gentry: 3, makers: 1.5 } },
	humble:			{ w: 1.5, excludes: ['proud'], jobs: { clergy: 2, poor: 2 } },
	loyal:			{ w: 2, excludes: ['fickle'], jobs: { soldiers: 2 } },
	fickle:			{ w: 1, excludes: ['loyal'] },
	shy:			{ w: 1.5, excludes: ['gregarious'], jobs: { learned: 2 } },
	gregarious:		{ w: 1.5, excludes: ['shy'], jobs: { tavern: 3, sellers: 1.5 } },
	silverTongued:	{ adj: 'silver-tongued', w: 1, excludes: ['blunt'], jobs: { sellers: 3, tavern: 2, gentry: 1.5 } },
	blunt:			{ w: 1.5, excludes: ['silverTongued'], jobs: { laborers: 1.5, soldiers: 1.5 } },
	curious:		{ w: 1.5, excludes: ['incurious'], jobs: { learned: 3 } },
	incurious:		{ w: 1, excludes: ['curious'] },
	romantic:		{ w: 1, excludes: ['cynical'], jobs: { tavern: 2, makers: 1.5 } },
	cynical:		{ w: 1, excludes: ['romantic'] },
	frugal:			{ w: 1.5, excludes: ['spendthrift'], jobs: { laborers: 1.5 } },
	spendthrift:	{ w: 1, excludes: ['frugal'] },
	cautious:		{ w: 1.5, excludes: ['reckless'], jobs: { healers: 1.5 } },
	reckless:		{ w: 1, excludes: ['cautious'], jobs: { adventurer: 4 } }
};

MindTables.adjective = id => { let t = MindTables.traits[id]; if( !t ) throw new Error( 'MindTables: no trait "'+id+'"' ); return t.adj || id; };

// ---- m6 Values: two or three, drawn toward by traits ---------------------------------------------
MindTables.values = {
	family:		{ w: 4, traits: { loyal: 2, kind: 1.5 } },
	wealth:		{ w: 2, traits: { greedy: 4, ambitious: 2, frugal: 1.5 } },
	faith:		{ w: 2, traits: { pious: 6, skeptic: 0 }, jobs: { clergy: 4 } },
	honor:		{ w: 2, traits: { honest: 2, proud: 2, loyal: 1.5, liar: 0.2 }, jobs: { soldiers: 2, gentry: 2 } },
	freedom:	{ w: 1.5, traits: { reckless: 2, fickle: 2 }, jobs: { adventurer: 3, poor: 1.5 } },
	knowledge:	{ w: 1, traits: { curious: 4, incurious: 0 }, jobs: { learned: 4, healers: 2 } },
	power:		{ w: 1, traits: { ambitious: 4, proud: 1.5, humble: 0.2 }, jobs: { gentry: 3 } },
	tradition:	{ w: 2, traits: { pious: 1.5, content: 1.5 } },
	craft:		{ w: 2, traits: { industrious: 2 }, jobs: { makers: 4, laborers: 1.5 } },
	love:		{ w: 1.5, traits: { romantic: 4, cynical: 0.2 } },
	safety:		{ w: 1.5, traits: { cautious: 3, cowardly: 3, reckless: 0 } },
	justice:	{ w: 1, traits: { honest: 2, hotTempered: 1.5 }, jobs: { soldiers: 2 } },
	pleasure:	{ w: 1, traits: { spendthrift: 3, cheerful: 1.5, lazy: 2 }, jobs: { tavern: 2 } }
};

// ---- m2 Body -------------------------------------------------------------------------------------
MindTables.builds = {
	slight:	{ w: 2, jobs: { learned: 2, makers: 1.5 } },
	wiry:	{ w: 2, jobs: { laborers: 1.5, hunter: 2 } },
	average:{ w: 4 },
	stocky:	{ w: 2, jobs: { miner: 3, blacksmith: 3, mason: 2 } },
	heavy:	{ w: 1, jobs: { gentry: 2, tavern: 1.5 } },
	tall:	{ w: 1.5, jobs: { soldiers: 1.5 } },
	broad:	{ w: 1.5, jobs: { laborers: 2, soldiers: 2 } }
};
// Marks the job leaves.
MindTables.jobMarks = {
	laborers:	['calloused hands', 'cracked skin', 'lamp-black under the nails'],
	miner:		['coal dust in the creases of the hands', 'a cough that never quite clears'],
	blacksmith:	['burn scars on the forearms'], smithApprentice: ['a fresh burn on one hand'],
	glassBlower:['burn scars on the fingers'],
	soldiers:	['an old sword cut on the forearm', 'a straight back'],
	makers:		['ink- or dye-stained fingers', 'a squint from close work'],
	healers:	['hands that smell of herbs'],
	sellers:	['a ready smile for strangers'],
	gentry:		['soft hands', 'a signet ring'],
	poor:		['patched clothes', 'a gaunt face']
};
MindTables.marks = [ 'a scar through one eyebrow', 'a birthmark on the neck', 'freckles', 'a missing tooth', 'a crooked nose, broken once',
	'a limp', 'grey eyes', 'very long hair', 'a shaved head', 'a deep voice', 'a quick laugh', 'ears that stick out', 'a burn scar on the back of one hand' ];
// Ailments by age.
MindTables.ailments = [
	{ text: 'a bad knee in the wet', from: 40, w: 2 },
	{ text: 'a stiff back', from: 35, w: 2, jobs: { laborers: 2 } },
	{ text: 'failing eyes', from: 50, w: 2, jobs: { makers: 2, learned: 2 } },
	{ text: 'hard of hearing', from: 60, w: 2 },
	{ text: 'aching hands', from: 50, w: 1.5, jobs: { makers: 2 } },
	{ text: 'a weak chest', from: 30, w: 1, jobs: { miner: 4, smelter: 2 } },
	{ text: 'bad teeth', from: 25, w: 1 },
	{ text: 'sleeps badly', from: 18, w: 1 }
];

// ---- m3 Backstory: lifepath events ------------------------------------------------------------------
// Rolled life events, by stage of life. with: someone in town the event involves, which makes a
// relationship (m10) on both sides. delta: what it does to it; reason, and otherReason (required with
// with: the other's side, in their words; null when they never knew), why. secret: what the person
// hides of it; otherSecret: what the other hides ({self} is the person). Text uses {with},
// {job} and {place}.
MindTables.events = [
	// childhood, 5 to 12
	{ id: 'foundLost', from: 5,  to: 12, w: 2, text: 'got lost for a night and was found by {with}', with: 'adult', delta: 3, reason: 'found me when I was lost, small', otherReason: 'I found them lost when they were small' },
	{ from: 5,  to: 12, w: 2, text: 'broke an arm falling from a roof', ailment: 'an arm that aches when the Squall blows' },
	{ id: 'bestFriends', from: 6,  to: 12, w: 2, text: 'was best friends with {with}', with: 'peer', delta: 3, reason: 'my oldest friend', otherReason: 'my oldest friend' },
	{ id: 'bully', from: 6,  to: 12, w: 1.5, text: 'was beaten by {with}, a bully', with: 'peer', delta: -3, reason: 'bullied me as a child', otherReason: 'we never got on, since we were children' },
	{ from: 6,  to: 12, w: 1, text: 'nearly drowned', fear: 'deep water' },
	{ from: 5,  to: 12, w: 1, text: 'was sick with fever for months', ailment: 'never quite strong since the fever' },
	// youth, 13 to 19
	{ from: 13, to: 19, w: 3, text: 'was apprenticed as a {job}', job: true },
	{ id: 'courted', from: 13, to: 19, w: 2, text: 'courted {with}, who turned them down', with: 'peer', delta: -1, reason: 'turned me down when we were young', otherReason: 'courted me once, and I turned them down' },
	{ from: 14, to: 19, w: 1.5, text: 'ran away from home for a summer and came back' },
	{ id: 'fight', from: 14, to: 19, w: 1.5, text: 'got into a fight with {with} over nothing', with: 'peer', delta: -2, reason: 'we fought when we were young, over nothing', otherReason: 'we fought when we were young, over nothing' },
	{ from: 14, to: 19, w: 1, text: 'was caught stealing at the market', traits: { liar: 3, greedy: 2, honest: 0.2 }, secret: 'was caught stealing as a youth' },
	{ id: 'taught', from: 13, to: 19, w: 1, text: 'learned their letters from {with}', with: 'learned', delta: 2, reason: 'taught me to read', otherReason: 'I taught them to read' },
	// adult, 20 and up
	{ id: 'coworkers', from: 20, to: 70, w: 2, text: 'worked alongside {with} for years', with: 'coworker', delta: 2, reason: 'we have worked together for years', otherReason: 'we have worked together for years' },
	{ id: 'lent', from: 20, to: 70, w: 1.5, text: 'lent {with} money that was never paid back', with: 'adult', delta: -2, reason: 'owes me money and never paid it back', otherReason: 'I owe them money', debt: true },
	{ id: 'savedFire', from: 20, to: 70, w: 1, text: 'saved {with} from a fire', with: 'adult', delta: 4, reason: 'I saved them from a fire', otherReason: 'saved my life in a fire' },
	{ id: 'boundary', from: 20, to: 70, w: 1.5, text: 'quarreled with {with} over a boundary', with: 'neighbor', delta: -3, reason: 'the boundary quarrel', otherReason: 'the boundary quarrel' },
	{ from: 20, to: 70, w: 1, text: 'lost their savings to a bad bargain', traits: { reckless: 2, spendthrift: 2 } },
	{ from: 20, to: 70, w: 1, text: 'won a sum at dice and spent it in a week', traits: { spendthrift: 3, reckless: 2 } },
	// share: set by the nudge, not weighted (generate.js): 5% of grown-ups hold one (Ken, 6 Dec 2026)
	{ id: 'affair', from: 25, to: 70, share: 0.05, text: 'had an affair with {with}', with: 'married', delta: 2, reason: 'our affair', otherReason: 'our affair', secret: 'had an affair with {with}', otherSecret: 'had an affair with {self}', traits: { romantic: 3, fickle: 3, loyal: 0.2 } },
	{ from: 20, to: 70, w: 1, text: 'was badly hurt at work', ailment: 'an old injury from work', jobs: { laborers: 3 } },
	{ from: 20, to: 70, w: 1, text: 'went on pilgrimage', traits: { pious: 4 } },
	{ id: 'nursed', from: 20, to: 70, w: 1, text: 'nursed {with} through a long illness', with: 'adult', delta: 3, reason: 'I nursed them through an illness', otherReason: 'nursed me through an illness', jobs: { healers: 4 } },
	{ id: 'cheated', from: 20, to: 70, w: 1, text: 'cheated {with} in a trade and was never found out', with: 'adult', delta: 0, otherReason: null, secret: 'cheated {with} in a trade', traits: { liar: 4, greedy: 3, honest: 0 }, jobs: { sellers: 2 } },
	{ id: 'mentor', from: 30, to: 70, w: 1, text: 'took {with} under their wing', with: 'young', delta: 3, reason: 'I took them under my wing', otherReason: 'took me under their wing' }
];

// ---- Knots: contradictions on purpose (Ken, 5 Dec 2026, d1) -----------------------------------------
// Two events between the same two people that pull opposite ways (a bully who is still the oldest
// friend) are allowed only through a knot: rolled now and then, never by accident, and always with the
// sentence that says how both are true, one for each side, since the two may see it differently. A
// smaller model is given that sentence, so it isn't confused. events: the two events' ids; subject: the
// sentence for whoever was the subject of the first event (for bully, the one beaten); other: for the
// other. breaks: what could undo it, seeds for quests.
MindTables.knots = [
	{ id: 'bullyFriend', events: ['bully','bestFriends'],
		subject: 'beat me when we were small, and is still my oldest friend. That is what friends are, I suppose.',
		other: 'I was cruel to them when we were children, and they stayed my friend anyway. I have never said I was sorry.',
		breaks: ['the one bullied sees it plainly one day, and confronts them', 'the bully\'s guilt finds a way to make amends', 'an old cruelty comes back, and one of them goes too far'] },
	{ id: 'debtAndFire', events: ['lent','savedFire'],
		subject: 'owes me money they never paid, and then there was the fire. Neither of us mentions either.',
		other: 'I owe them money I never paid, and then there was the fire. Neither of us mentions either.',
		breaks: ['the debt is called in', 'someone else learns of the debt', 'another fire'] },
	{ id: 'neighborsAtWork', events: ['boundary','coworkers'],
		subject: 'we fight over that boundary every spring, and work side by side the rest of the year.',
		other: 'we fight over that boundary every spring, and work side by side the rest of the year.',
		breaks: ['the ruler settles the boundary', 'an accident at work', 'one of them sells the land'] },
	{ id: 'oldFlame', events: ['courted','affair'],
		subject: 'turned me down when we were young. Years later, they didn\'t.',
		other: 'I turned them down once. I should have kept to that.',
		breaks: ['a spouse finds out', 'one of them wants more', 'the past comes out in a quarrel'] },
	{ id: 'foughtThenNursed', events: ['fight','nursed'],
		subject: 'we came to blows once over nothing, and later there was the long illness and the nursing. Pride keeps it awkward.',
		other: 'we came to blows once over nothing, and later there was the long illness and the nursing. Pride keeps it awkward.',
		breaks: ['one of them says thank you, at last', 'the old fight starts again'] },
	{ id: 'friendInDebt', events: ['bestFriends','lent'],
		subject: 'my oldest friend; there is money between us that was never paid back, and we don\'t speak of it.',
		other: 'my oldest friend; there is money between us that was never paid back, and we don\'t speak of it.',
		breaks: ['hard times make one of them ask for it', 'someone else tells the story wrong'] }
];
MindTables.knotChance = 0.5;	// when an event would pull against an earlier one and a knot covers the pair
MindTables.knotRate = 0.12;		// a grown-up's chance of a knot rolled on purpose: a few in every town

// ---- Tolerated exceptions (Ken, 5 Dec 2026, d2) ------------------------------------------------------
// A limit that clashes with a person's job (a pious guard who won't work the rest day) is rolled now and
// then, instead of left out. It resolves one way, real in the sim: tolerated (the routine gives them the
// day; someone covers, and both know why), suffered (they work it, and mind it each time), or hidden
// (they skip it, and a coworker lies for them: a secret on both sides).
MindTables.exceptions = {
	restDay: {
		limit: 'won\'t work on the rest day',
		jobs: ['soldiers','tavern'],
		chance: 0.6,
		ways: [
			{ how: 'tolerated', w: 2, by: 'coworker', mine: '{by} covers my rest-day work, and never complains', theirs: 'I cover {self}\'s rest-day work; it costs me little', delta: 2 },
			{ how: 'suffered', w: 2, thought: { id: 'restDayWork', text: 'working on the rest day, against what I hold to', mood: -10, hours: 6 } },
			{ how: 'hidden', w: 1, by: 'coworker', secret: 'skips the rest-day work; {by} lies for them', otherSecret: 'lies so that {self} can skip the rest-day work', delta: 1 }
		]
	}
};

// ---- m14 Secrets (besides those events make) -----------------------------------------------------
MindTables.secrets = [
	{ w: 2, text: 'hides savings under the floor', traits: { frugal: 3, greedy: 2 } },
	{ w: 1, text: 'has lost their faith, and keeps going to the temple', traits: { skeptic: 3, pious: 0.1 }, jobs: { clergy: 4 } },
	{ w: 1.5, text: 'is in love with {with}', with: 'peer', traits: { romantic: 3 } },
	{ w: 1, text: 'owes more at dice than they can pay', traits: { reckless: 3, spendthrift: 3 } },
	{ w: 1, text: 'fears {fear} more than they let on', traits: { cowardly: 3, proud: 1.5 } },
	{ w: 1, text: 'drinks alone, more than anyone knows', traits: { gloomy: 3 } },
	{ w: 1, text: 'can\'t read, and hides it', jobs: { laborers: 2, poor: 2 }, learned: false },
	{ w: 1, text: 'takes a little from their workplace now and then', traits: { greedy: 3, liar: 2, honest: 0 } }
];
// A fear is one the world can see them meet, so the game can show them react (Ken, 15 Dec 2026: "there's no point in
// having fears if the player never experiences" them; "maybe 1 in 6 has a fear"). One at most each. Of these, the
// dark is met now: in the dark, one who fears it is too frightened to talk as they would (Context.fearNow), and nothing
// stops the player (Ken, 15 Dec 2026: "we don't want real inconvenience"). The rest wait for the world to say where
// water, fire, heights, the dead and closed-in places are (vox).
MindTables.fears = [ 'the dark', 'deep water', 'fire', 'heights', 'the dead', 'closed-in places' ];
MindTables.fearRate = 1/6;	// the share of people with a fear (generate.js), an event's (nearly drowned) among them

// ---- m11 Opinions: where they stand on what their settlement talks about --------------------------------
// Topics in general words; the actor says them in the canon's (the faith is the Ostrel's Sołar and
// the Twelve in Lanternfall). A stance is held by those with one of its traits or values (by: either kind of id).
// {home}: their settlement, "the town" or "the camp" (generate.js, fill), here and in the goals.
MindTables.opinions = {
	'the faith':		[ { by: ['pious','faith'], text: 'the faith holds {home} together' }, { by: ['skeptic'], text: 'goes for appearances; doubts most of it' }, { by: ['tradition'], text: 'the rites matter more than what anyone believes' } ],
	'the ruler':		[ { by: ['loyal','tradition'], text: 'sound, and owed obedience' }, { by: ['ambitious','power'], text: 'could be doing far better, and someone should' }, { by: ['justice','hotTempered'], text: 'favors the rich over the rest' }, { by: ['cynical'], text: 'no worse than any other' } ],
	'taxes':			[ { by: ['greedy','frugal','wealth'], text: 'robbery, plain and simple' }, { by: ['loyal','safety'], text: 'the price of peace and mended roads' } ],
	'strangers':		[ { by: ['cautious','cowardly','safety'], text: 'not to be trusted till they\'ve proven themselves' }, { by: ['curious','gregarious','freedom'], text: 'welcome: they bring news' }, { by: ['greedy','sellers'], text: 'good for trade, if they pay' }, { by: ['kind','faith'], text: 'owed a light and a place by the fire' } ],
	'magic':			[ { by: ['pious'], text: 'a gift not to be sold' }, { by: ['curious','knowledge'], text: 'wants to understand it' }, { by: ['skeptic','cynical'], text: 'mostly fakery' }, { by: ['cowardly','cautious'], text: 'best left alone' } ],
	'the old ways':		[ { by: ['tradition','content'], text: 'worth keeping, every one' }, { by: ['freedom','ambitious','reckless'], text: 'a cage for the young' } ],
	'the young':		[ { by: ['gloomy','proud'], text: 'soft and idle, not like before' }, { by: ['kind','cheerful','family'], text: '{home}\'s best hope' } ],
	'drink':			[ { by: ['pious','cautious'], text: 'the ruin of good people' }, { by: ['pleasure','cheerful','gregarious'], text: 'one of life\'s few comforts' } ],
	'the rich':			[ { by: ['justice','humble','poor'], text: 'got there on others\' backs' }, { by: ['ambitious','wealth'], text: 'earned it, and so will I' } ],
	'work':				[ { by: ['industrious','craft'], text: 'what a person is for' }, { by: ['lazy','pleasure'], text: 'a thing to get through' } ]
};

// ---- m15 Goals: from values, traits and role --------------------------------------------------------
// A child's one goal ({motherJob}: their mother's trade; a beggar's child would rather never beg). generate.js.
// The guild a goal names (join {guild}), by its name in the words.
MindTables.guildIn = function(text) {
	let g = Canon.World.guilds.find( x => text.includes(x.name) );
	if( !g ) throw new Error( 'MindTables: the goal "'+text+'" names none of the world\'s guilds' );
	return g;
};

// One adult in eight wants to go adventuring, and would follow someone who seemed able (Ken, 15 Dec 2026, d3):
// the actor offers to come along. Their first goal, so it is what they want most.
MindTables.followerGoals = [ 'see what lies below, at the side of someone bold', 'prove their worth out in the dark', 'find a fortune beyond {home}, with a good companion' ];
MindTables.followerRate = 1/8;

MindTables.childGoals = [ 'grow up to be a {motherJob}', 'keep hens of their own', 'be the fastest runner in {home}', 'see the Underlake' ];

// The first of a person's goals is what they want most (Ken, 15 Dec 2026: "knowing one beforehand likely improves their
// dialog"). met, where the sim can tell: the goal has come true (person, world, the goal's words), checked after each act
// of the sim's (Verbs.call); then it is remembered, and another drawn in its place (Generate.nextGoal). A goal with no
// met is judged in talk, and changed there (changeMind).
MindTables.goals = [
	{ text: 'save {salt:200}', values: { wealth: 4 }, traits: { frugal: 2 } },
	{ text: 'see their children settled well', values: { family: 4 }, hasChildren: true },
	{ text: 'marry', values: { love: 4, family: 2 }, single: true, met: p => !!(p.spouse && p.spouse.isAlive) },
	{ text: 'become the best {job} in {home}', values: { craft: 4 }, traits: { proud: 2, ambitious: 2 } },
	{ text: 'make a pilgrimage', values: { faith: 4 } },
	{ text: 'gain a say in how {home} is run', values: { power: 4 }, traits: { ambitious: 3 }, met: (p,world) => Object.values(world.officeHash).includes(p.id) },
	{ text: 'leave {home} and see the world', values: { freedom: 4 }, traits: { reckless: 2 } },
	{ text: 'join {guild}', values: { craft: 2, power: 2, knowledge: 2, faith: 2 }, traits: { ambitious: 1.5 },
		met: (p,world,text) => (world.guildHash[MindTables.guildIn(text).id] || []).includes(p.id) },
	{ text: 'give up drink', values: { family: 2, faith: 2, safety: 2 }, drinks: true, met: p => p.habits.givenUp.includes('drink') },
	{ text: 'take up work as a {otherJob}', values: { freedom: 3, wealth: 2, craft: 2 }, traits: { ambitious: 1.5 },
		met: (p,world,text) => text.endsWith(' as a '+p.jobType.name) },
	{ text: 'learn everything the library holds', values: { knowledge: 4 } },
	{ text: 'pay off a debt', debt: true },
	{ text: 'set right an old wrong', values: { justice: 4, honor: 2 } },
	{ text: 'live quietly and safely', values: { safety: 4, tradition: 2 } },
	{ text: 'enjoy what life they have left', values: { pleasure: 4 }, from: 50 },
	{ text: 'keep the old ways alive', values: { tradition: 4 } }
];

// ---- m19 Quirks ---------------------------------------------------------------------------------------
MindTables.quirks = [
	'hums while working', 'counts things under their breath', 'always sits facing the door', 'rolls a salt tablet across their knuckles',
	'never finishes a meal', 'collects smooth stones', 'whistles badly', 'talks to animals', 'cracks their knuckles', 'repeats the last word said to them',
	'can\'t stand silence', 'keeps a lucky charm', 'tells the same three stories', 'is always early', 'is always late', 'chews on a stalk of grass',
	'touches the doorframe when leaving a room', 'names their tools', 'rises before the birds', 'keeps a diary'
];

// ---- m20 Speech: individual tics, by trait; from: the youngest who talks so (a child of 5 isn't formal) -----------
MindTables.speechTics = [
	{ text: 'short sentences, no wasted words', traits: { blunt: 4, shy: 2 } },
	{ text: 'flowery, with a compliment for everyone', traits: { silverTongued: 4, gregarious: 2 }, from: 13 },
	{ text: 'speaks in proverbs', traits: { pious: 2 }, from: 40 },
	{ text: 'asks a question back for every question', traits: { curious: 3, discreet: 2 } },
	{ text: 'swears often, cheerfully', traits: { cheerful: 2, hotTempered: 2 }, from: 13 },
	{ text: 'trails off mid-sentence', traits: { shy: 3, gloomy: 2 } },
	{ text: 'calls everyone "friend"', traits: { gregarious: 3, kind: 2 } },
	{ text: 'formal, even with family', traits: { proud: 3 }, jobs: { gentry: 3, clergy: 2 }, from: 16 },
	{ text: 'laughs at their own jokes', traits: { cheerful: 3 } },
	{ text: 'drops hints of what they know', traits: { gossip: 4 } },
	{ text: 'speaks slowly and weighs each word', traits: { calm: 3, cautious: 2 }, from: 16 },
	{ text: 'uses their trade\'s words for everything', jobs: { makers: 3, laborers: 2, sellers: 2 }, from: 16 }
];

// ---- m21 Perception: what they notice, by job and trait -------------------------------------------------
MindTables.notices = {
	soldiers: ['weapons', 'who is armed', 'nervous hands'], hunter: ['tracks', 'animals', 'the wind'],
	laborers: ['the winds', 'the soil and the sun\'s hours'], miner: ['loose rock', 'bad air'],
	sellers: ['purses', 'what things are worth', 'who is buying'], makers: ['workmanship', 'materials'],
	healers: ['illness', 'wounds', 'how someone is breathing'], clergy: ['grief', 'guilt'],
	learned: ['writing', 'what doesn\'t add up'], gentry: ['rank', 'manners', 'fine clothes'],
	tavern: ['moods', 'who is drinking too much'], poor: ['who gives', 'scraps', 'the guard'],
	adventurer: ['exits', 'threats']
};
MindTables.traitNotices = { curious: 'anything new', gossip: 'who is with whom', liar: 'lies', cautious: 'danger', greedy: 'valuables', romantic: 'glances between people', kind: 'who is hurting' };
MindTables.traitMisses = { incurious: 'anything new', lazy: 'details', reckless: 'danger', proud: 'their own mistakes', cheerful: 'trouble brewing', shy: 'faces', gloomy: 'good news' };

// ---- m23 Limits: from values and traits ------------------------------------------------------------------
MindTables.limits = [
	{ text: 'will never harm their kin', values: { family: 1 } },
	{ text: 'won\'t work on the rest day', values: { faith: 1 }, notJobs: ['clergy'], exception: 'restDay' },	// soldiers and the tavern work it: an exception (above)
	{ text: 'never breaks a promise', values: { honor: 1 } },
	{ text: 'won\'t steal', traits: { honest: 1 } },
	{ text: 'won\'t lie to a priest', values: { faith: 1 } },
	{ text: 'won\'t raise a hand to a child', traits: { kind: 1 } },
	{ text: 'won\'t go into the dark alone', traits: { cowardly: 1 } },
	{ text: 'won\'t betray a friend', traits: { loyal: 1 } },
	{ text: 'won\'t sell cheap', values: { craft: 1 } },
	{ text: 'won\'t leave a debt unpaid', values: { honor: 1, justice: 1 } }
];

// ---- m24 Belongings: what they own at home, by job and wealth --------------------------------------------
MindTables.belongings = {
	laborers:	['a good pair of boots', 'a well-worn tool of their trade', 'a thick coat'],
	makers:		['a set of fine tools', 'a pattern book', 'their best piece, kept back'],
	sellers:	['a strongbox', 'a ledger', 'a set of scales'],
	soldiers:	['a sword', 'a helm', 'a whetstone'],
	healers:	['a bag of herbs and needles', 'a book of remedies'],
	clergy:		['a holy book', 'a candle box'],
	learned:	['books', 'pens and ink'],
	gentry:		['jewelry', 'a glass lens', 'fine clothes', 'a family portrait'],
	tavern:		['an instrument', 'a costume', 'a good knife'],
	poor:		['a blanket', 'a bowl'],
	adventurer:	['a sword', 'a pack', 'a map'],
	any:		['a parent\'s keepsake', 'a chest of clothes', 'a lucky charm', 'a carved figure', 'a few books', 'a pipe']
};

return {
	MindTables: MindTables
}

});
