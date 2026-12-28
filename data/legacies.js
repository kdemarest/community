Module.add( 'legacies', ()=>{

// The Legacies: ways of adventuring, many of which never fight (Ken, 11 Dec 2026). The one table of them in community. A player has
// about three by mid-game (Axes.md). The 26 of flogue/src/dataLegacy.js, and four more from the Flogue Feature And Issue List
// (vox/guidance/Sources.md, "Legacies, professions and guilds"). A world's guilds grow from three Legacies or professions drawn at
// random (Canon.drawGuilds).
//
// Each: text, what it is, in a line; strong and weak, what it is good and bad at (LegacyActivities' ids); kit, what it carries from
// the start: a thing, and the activities it serves.

let LegacyActivities = {
	explore: 'go somewhere unknown, and see what is there',
	find: 'find something or someone lost',
	fight: 'overcome a beast or a foe by force',
	sneak: 'get in, or take something, unseen',
	solve: 'work out a puzzle, a mystery or who did it',
	persuade: 'talk someone round',
	trade: 'buy, sell and bargain',
	carry: 'bring a thing, a message or a person from one place to another',
	protect: 'guard, escort or defend someone or something',
	heal: 'tend the sick and the hurt',
	make: 'build, mend or craft',
	gather: 'hunt, forage, mine or fish for what is needed',
	learn: 'learn a trade, a skill or old lore',
	standing: 'change your standing: win favor, a place, an office, or lose it',
	choose: 'take a side, or decide someone\'s fate'
};

let Legacies = {
	airMage: { text: 'commands wind and air',
		strong: ['fight','explore','protect'], weak: ['make','trade'], kit: [] },
	alchemist: { text: 'learns potions fast, brews more and stronger, even in the field',
		strong: ['make','heal','gather'], weak: ['fight','sneak'], kit: [ { thing: 'a field kit of vials', activities: ['make','heal'] } ] },
	archer: { text: 'aims at a creature\'s weak points: eye, mouth, ankle, hand',
		strong: ['fight','gather','explore'], weak: ['persuade','make'], kit: [ { thing: 'a bow', activities: ['fight','gather'] }, { thing: 'snares', activities: ['gather'] } ] },
	assassin: { text: 'disguise in a dead creature\'s skin, hidden nests, poisons that disable, the kill unseen',
		strong: ['sneak','fight','make'], weak: ['persuade','standing'], kit: [ { thing: 'a dagger', activities: ['fight','sneak'] }, { thing: 'poisons', activities: ['fight','make'] } ] },
	blaster: { text: 'blasting powder and its machines',
		strong: ['fight','make'], weak: ['sneak','persuade'], kit: [ { thing: 'a satchel of blasting powder', activities: ['fight','make','explore'] } ] },
	brawler: { text: 'fists, throws and shoves',
		strong: ['fight','protect'], weak: ['sneak','learn'], kit: [ { thing: 'a club', activities: ['fight'] } ] },
	brewer: { text: 'brews with pearls won by experience; every potion needs one',
		strong: ['make','trade','heal'], weak: ['fight','sneak'], kit: [ { thing: 'a brewer\'s pearls', activities: ['make'] } ] },
	caveman: { text: 'club and rock, eats anything he kills, afraid of the uncanny',
		strong: ['fight','gather'], weak: ['learn','persuade'], kit: [ { thing: 'a club', activities: ['fight'] }, { thing: 'throwing rocks', activities: ['fight','gather'] } ] },
	cleric: { text: 'a healer who stands in front and smites with light',
		strong: ['heal','protect','fight'], weak: ['sneak','trade'], kit: [ { thing: 'a holy symbol', activities: ['heal','protect'] } ] },
	decimage: { text: 'untamed magic that shatters weapons and armor and dissolves doors and walls',
		strong: ['fight','explore'], weak: ['persuade','make'], kit: [] },
	druid: { text: 'a private garden; plants that fight; greening the dark; travel through roots',
		strong: ['gather','heal','explore','make'], weak: ['trade','fight'], kit: [ { thing: 'a pouch of seeds', activities: ['gather','heal'] } ] },
	earthMage: { text: 'walks through stone, raises walls, opens pits, feels tremors',
		strong: ['explore','protect','find'], weak: ['persuade','trade'], kit: [] },
	enchanter: { text: 'empowers items, moves and strips their magic, unmakes constructs',
		strong: ['make','learn','trade'], weak: ['fight','sneak'], kit: [ { thing: 'an enchanter\'s chalk', activities: ['make'] } ] },
	hoplite: { text: 'shield and spear, bracing against the charge',
		strong: ['fight','protect','standing'], weak: ['sneak','explore'], kit: [ { thing: 'a shield and spear', activities: ['fight','protect'] } ] },
	illusionist: { text: 'confuses, lures, frightens, persuades, learns what others know, is forgotten',
		strong: ['persuade','sneak','trade'], weak: ['fight','make'], kit: [ { thing: 'a hand mirror', activities: ['sneak','persuade'] } ] },
	macgyver: { text: 'picks up anything and uses it, breaking it soon, even spells',
		strong: ['make','solve','fight'], weak: ['trade','standing'], kit: [] },
	monk: { text: 'self-discipline makes the body a weapon',
		strong: ['fight','protect','heal'], weak: ['trade','make'], kit: [] },
	neuromancer: { text: 'bends and rules minds',
		strong: ['persuade','solve','standing'], weak: ['fight','make'], kit: [] },
	ninja: { text: 'unseen, scentless, catches missiles, throws foes into traps',
		strong: ['sneak','find','explore'], weak: ['persuade','standing'], kit: [ { thing: 'a dark cloak', activities: ['sneak'] } ] },
	planarMage: { text: 'a base on another plane, and the planes unlocked one by one',
		strong: ['explore','learn','carry'], weak: ['trade','persuade'], kit: [] },
	possessor: { text: 'leaves the body to take another\'s; hides in coffins and chests',
		strong: ['sneak','find','persuade'], weak: ['protect','make'], kit: [] },
	priest: { text: 'prays for power, sacrifices, serves a god\'s demands, gathers followers',
		strong: ['heal','persuade','standing','learn'], weak: ['sneak','fight'], kit: [ { thing: 'a holy book', activities: ['learn','persuade'] } ] },
	ranger: { text: 'tracks, detects, knows every creature\'s ways',
		strong: ['find','explore','gather'], weak: ['trade','standing'], kit: [ { thing: 'a tracker\'s kit', activities: ['find','gather'] } ] },
	soldier: { text: 'swordsmanship, armor, the shower of blows',
		strong: ['fight','protect','standing'], weak: ['sneak','solve'], kit: [ { thing: 'a sword', activities: ['fight','protect'] }, { thing: 'armor', activities: ['protect'] } ] },
	stitcher: { text: 'builds creatures from monsters\' parts, each part bearing its power',
		strong: ['make','learn','fight'], weak: ['persuade','standing'], kit: [ { thing: 'needles and gut', activities: ['make'] } ] },
	tamer: { text: 'tames by patient feeding, learns a creature\'s senses',
		strong: ['gather','protect','explore'], weak: ['trade','make'], kit: [ { thing: 'a bag of feed', activities: ['gather'] } ] },
	temporalist: { text: 'stops others\' time, gains extra moves, rewinds their own',
		strong: ['fight','solve','protect'], weak: ['trade','make'], kit: [] },
	thermaturge: { text: 'fire and ice beyond all resistance; ice walls, boiling water',
		strong: ['fight','explore','make'], weak: ['persuade','sneak'], kit: [] },
	tinker: { text: 'builds constructs that fight, and rides in them',
		strong: ['make','solve','find'], weak: ['persuade','heal'], kit: [ { thing: 'a tinker\'s tools', activities: ['make','solve'] } ] },
	trapper: { text: 'traps that kill, better hidden and better triggered with time',
		strong: ['make','find','protect'], weak: ['persuade','standing'], kit: [ { thing: 'a trap kit', activities: ['make','protect'] } ] }
};

Object.entries(Legacies).forEach( ([id,x]) => [ ...x.strong, ...x.weak, ...x.kit.flatMap( k => k.activities ) ].forEach( a => {
	if( !LegacyActivities[a] ) throw new Error( 'Legacies: '+id+' names the activity "'+a+'", which is none of LegacyActivities' );
} ) );

return { Legacies, LegacyActivities };

});
