Module.add( 'questTypes', ()=>{

// The quest types: the shape of a trouble, with no subject (Ken, 12 Dec 2026, d1/d2: built up from a survey of
// Skyrim's 81 side and Daedric quests, Quests.md "The Skyrim survey"; the impostor kept though Skyrim never uses
// it). A card (cards.js) is a type, a subject (one axis entry, axes.js), the people cast in its roles, and its
// hooks; the town's story is written over the cards after (Quests.md, "Cards before people").
//
// A type is { id, name, shape, scale, roles, acts, ends, twists, hooks, needs, fits, only, skyrim }:
//   shape:  the trouble in one line, no subject.
//   scale:  'town' (can be a Town Concern), 'world' (can carry a world arc), or 'any' (either).
//   roles:  { id: role }. A role is { is (in words), giver (exactly one per type), age [min,max], kinOf (a role
//           id: family of whoever plays it), notKinOf, householdOf, outside (may be someone not in town: they go
//           Backstage), optional, claimant (one of the two the ending is a choice between), refuses (who
//           won't act, and keeps the trouble standing), leans (traits the mind leans to when rolled; never
//           required: Quests.md, "prefers") }.
//   acts:   what the player usually does. needs: what the sim must do beyond talk, go, give, take and open
//           ('fight', 'travel' out of town, 'dungeon', 'gather', 'craft', 'cure'); [] when it plays today.
//   away:   the places away from town it takes the player to, each in words ('its lair'); [] when it plays
//           out in town. A card sets each in a place the world has when one fits, else in a new area, of any
//           kind: vox's areas are modular, so a new kind is assumed buildable (Ken, 12 Dec 2026: "make new and
//           interesting area types"; Canon.Core.dungeons are examples, not the limit). A role marked foe is
//           fought there (the menu's Fight).
//   things: what the quest puts in the world, to be found (the menu's Find): { is, at (an away place, by its
//           index) | with (a role who carries it) | town: true (somewhere in town) }; optional, none without.
//   ends:   how it can end. twists: drawn one per card, then true in the sim (Quests.md, "Twists").
//   hooks:  the routes by which the player usually first hears of it (QuestTypes.hooks), most usual first.
//   fits:   axes whose entries suit it best (weighted up); only: the only axes it can take. skyrim: how many of
//           the 81 surveyed quests had this shape.

let QuestTypes = {};

// How the player first hears of a quest (the survey's channels). talk: whether it comes by someone speaking.
QuestTypes.hooks = {
	greeting: { talk: true,  is: "the giver's first words touch it" },
	approach: { talk: true,  is: 'the giver comes up to the player' },
	scene:    { talk: true,  is: 'a scene the player walks into or overhears' },
	pointer:  { talk: true,  is: 'someone else sends the player to the giver' },
	rumor:    { talk: true,  is: "the innkeeper's or a gossip's rumor" },
	asking:   { talk: true,  is: 'only by asking the right person' },
	note:     { talk: false, is: 'a note, letter, book or thing found' },
	place:    { talk: false, is: 'arriving where the trouble shows: a body, a burnt house, a thing gone from its place' },
	courier:  { talk: false, is: 'a letter brought to the player' }
};

const adult = [16, 99];

QuestTypes.list = [
	{ id: 'patronsErrand', away: ['where the thing is found'], things: [{ is: 'what the patron wants', at: 0 }], name: "the patron's errand", scale: 'world', skyrim: 8,
		shape: 'an expert needs something only the dangerous world holds',
		roles: { patron: { is: 'the expert who wants it', giver: true, age: adult, leans: ['curious','ambitious'] },
			objector: { is: 'one close to them who forbids the venture', optional: true, refuses: true, householdOf: 'patron' } },
		acts: ['go', 'find', 'fetch', 'report'], needs: ['travel', 'dungeon'],
		ends: ['brought, and paid', 'brought, and kept for oneself', 'lost on the way'],
		twists: ['the patron means harm with it', 'the objector was right', 'the thing is alive'],
		hooks: ['asking', 'scene', 'approach'], fits: ['magic', 'relic', 'civilization', 'profession'] },
	{ id: 'forbiddenKnowledge', away: ['where the secret is kept'], things: [{ is: 'a book or token of the secret', at: 0 }], name: 'forbidden knowledge', scale: 'world', skyrim: 7,
		shape: 'a secret, once sought, pulls the seeker somewhere it is not safe to be',
		roles: { seeker: { is: 'who has begun to seek it', giver: true, age: adult, leans: ['curious','reckless'] },
			warner: { is: 'who knows its price', optional: true, refuses: true },
			power: { is: 'what holds the secret', outside: true, foe: true } },
		acts: ['read', 'go', 'solve', 'choose'], needs: ['travel'],
		ends: ['the secret taken, and its price paid', 'the secret sealed again', 'the seeker lost to it'],
		twists: ['the warner sought it once', 'the secret is a lure', 'the seeker already paid'],
		hooks: ['note', 'asking', 'place'], fits: ['god', 'magic', 'civilization', 'gift'] },
	{ id: 'lostOne', away: ['where they went'], things: [{ is: 'a sign of where they went', at: 0 }], name: 'the lost one', scale: 'any', skyrim: 6,
		shape: 'someone who belongs here is gone',
		roles: { lost: { is: 'who is gone', outside: true },
			misser: { is: 'who misses them and wants them found', giver: true, age: adult, kinOf: 'lost' },
			dismisser: { is: 'who says they are dead, or not worth the looking', optional: true, refuses: true },
			witness: { is: 'who saw them last', optional: true, notKinOf: 'lost' },
			cause: { is: 'who or what took them, or why they left', optional: true, outside: true } },
		acts: ['ask around', 'track', 'go', 'bring back', 'persuade to come home'], needs: [],
		ends: ['found and brought home', "found, and won't come back", 'found dead', 'never found'],
		twists: ['they left on purpose', 'the misser is why they left', 'the witness lies'],
		hooks: ['greeting', 'scene', 'pointer', 'place'], fits: ['home', 'civilization', 'lineage', 'conflict'] },
	{ id: 'whoDidIt', away: [], things: [{ is: 'what the culprit left behind', town: true }], name: 'who did it', scale: 'town', skyrim: 5,
		shape: 'a harm was done, and who did it is hidden',
		roles: { victim: { is: 'who was harmed', outside: true },
			asker: { is: 'who wants the culprit named', giver: true, age: adult, kinOf: 'victim' },
			culprit: { is: 'who did it', age: adult, notKinOf: 'asker', leans: ['liar','cruel','discreet'] },
			witness: { is: 'who saw something', notKinOf: 'culprit' },
			authority: { is: 'who should act, and is too busy or unwilling', optional: true, refuses: true } },
		acts: ['question', 'search', 'name the culprit', 'confront'], needs: [],
		ends: ['named and punished', 'named and spared', 'the wrong one named', 'a larger plot found behind'],
		twists: ['the culprit is the asker', 'the harm was an accident', 'a deeper plot is behind it'],
		hooks: ['place', 'scene', 'approach', 'rumor'], fits: ['conflict', 'guild', 'way', 'theme'] },
	{ id: 'scatteredPieces', away: ['where one piece lies', 'where another lies'], things: [{ is: 'one piece', at: 0 }, { is: 'another piece', at: 1 }], name: 'the scattered pieces', scale: 'world', skyrim: 5,
		shape: 'a whole thing was broken up and hidden, and someone wants it whole again',
		roles: { keeper: { is: 'who knows the legend of it', giver: true, age: adult },
			rival: { is: 'who wants it whole for themselves', optional: true, claimant: true, outside: true },
			guardians: { is: 'who guards the pieces', outside: true, foe: true } },
		acts: ['read', 'go', 'gather', 'remake'], needs: ['travel', 'dungeon', 'craft'],
		ends: ['made whole and kept', 'made whole and given', 'left in pieces on purpose'],
		twists: ['it was broken up for a reason', 'one piece is already in town', 'the keeper is its maker'],
		hooks: ['note', 'place', 'asking'], fits: ['relic', 'civilization', 'god'] },
	{ id: 'expedition', away: ['the site of the dig'], things: [{ is: "the first party's writing", at: 0 }], name: 'the expedition', scale: 'world', skyrim: 5,
		shape: 'a dig, a journey or a search into a ruin, or after those who went and never came back',
		roles: { leader: { is: 'the scholar or treasure hunter', giver: true, age: adult, leans: ['curious','greedy','reckless'] },
			funder: { is: 'who pays for it', optional: true },
			lostParty: { is: 'who went before and did not return', optional: true, outside: true, foe: true } },
		acts: ['go with', 'fund', 'explore', 'recover their writing'], needs: ['travel', 'dungeon'],
		ends: ['the find made', 'the leader betrays the party', 'the find left where it lies'],
		twists: ['the leader caused the first party to fail', 'the find is a tomb that should stay shut', 'the funder means to cheat the leader'],
		hooks: ['note', 'place', 'approach'], fits: ['civilization', 'relic', 'profession'] },
	{ id: 'madeOrMended', away: ['where what it needs is found'], things: [{ is: 'what the mending needs', at: 0 }], name: 'made or mended', scale: 'town', skyrim: 4,
		shape: 'something precious is broken, withered or spoilt, and must be restored',
		roles: { keeper: { is: 'who keeps it', giver: true, age: adult },
			maker: { is: 'who can mend it, given what it needs', optional: true },
			blamed: { is: 'who is blamed for its spoiling', optional: true, claimant: true },
			otherKeeper: { is: 'who would keep it differently', optional: true, claimant: true } },
		acts: ['gather', 'go', 'deliver', 'choose whose way'], needs: ['gather'],
		ends: ['restored as it was', 'restored as something new', 'let go'],
		twists: ['it was spoilt on purpose', 'the blamed one is innocent', 'mending it costs a life'],
		hooks: ['rumor', 'pointer', 'place', 'greeting'], fits: ['god', 'relic', 'magic', 'way', 'home'] },
	{ id: 'forbiddenDoor', away: [], name: 'the forbidden door', scale: 'town', skyrim: 4,
		shape: 'a locked or shunned room holds a voice or a power',
		roles: { drawn: { is: 'who is drawn to it', giver: true, age: [8, 99] },
			forbidder: { is: 'who keeps it shut', age: adult, refuses: true, leans: ['cautious','discreet'] },
			within: { is: 'what is inside', outside: true } },
		acts: ['listen', 'get the key', 'enter', 'bargain'], needs: [],
		ends: ['opened, and a bargain struck', 'opened, and destroyed', 'sealed for good'],
		twists: ['the voice is someone lost', 'the forbidder made a bargain with it', 'there is nothing inside but a lie'],
		hooks: ['rumor', 'asking', 'scene'], fits: ['god', 'gift', 'magic', 'home'] },
	{ id: 'trialOfWorth', away: ['where the trial is held'], name: 'the trial of worth', scale: 'world', skyrim: 4,
		shape: 'a power or an order will take only one who proves worthy',
		roles: { judge: { is: 'who sets the trial', giver: true, age: adult },
			rival: { is: 'who seeks the same place', optional: true, claimant: true } },
		acts: ['hunt', 'duel', 'keep an oath', 'betray'], needs: ['fight', 'travel'],
		ends: ['made its champion', 'refused the price', 'the rival chosen'],
		twists: ['the trial is to fail it', 'the judge wants a scapegoat', 'the price is a friend'],
		hooks: ['note', 'approach', 'greeting'], fits: ['guild', 'god', 'legacy', 'way'] },
	{ id: 'retakeTheHold', away: ['the fallen hold'], name: 'retake the hold', scale: 'any', skyrim: 4,
		shape: 'a home or hall has fallen to others, and its people want it back',
		roles: { exile: { is: 'who lost it', giver: true, age: adult, claimant: true },
			usurper: { is: 'who holds it now', outside: true, claimant: true, foe: true },
			doubter: { is: "who says it's lost for good", optional: true, refuses: true } },
		acts: ['choose a side', 'get in', 'drive out', 'bargain'], needs: ['fight'],
		ends: ['taken back', 'shared', 'left to the usurpers'],
		twists: ['the usurpers have a claim older than the exiles', 'the exile was driven out for cause', 'the hold is cursed'],
		hooks: ['scene', 'place', 'greeting'], fits: ['conflict', 'civilization', 'lineage'] },
	{ id: 'monsterAtTheDoor', away: ['its lair'], name: 'the monster at the door', scale: 'town', skyrim: 3,
		shape: 'something keeps attacking the settlement, and has a source',
		roles: { threatened: { is: 'who has lost most to it', giver: true, age: adult },
			source: { is: 'who or what sends it', outside: true, foe: true },
			witness: { is: 'who saw where it went', optional: true },
			authority: { is: 'who should stop it, and cannot', optional: true, refuses: true } },
		acts: ['defend', 'track', 'end the source'], needs: ['fight'],
		ends: ['the source ended', 'a bargain made with it', 'the town moves'],
		twists: ['someone in town calls it', 'it is defending something', 'it is someone lost'],
		hooks: ['place', 'approach', 'scene'], fits: ['lineage', 'magic', 'transformation'] },
	{ id: 'sealedEvil', away: ['where it was sealed'], name: 'the sealed evil stirring', scale: 'world', skyrim: 3,
		shape: 'something shut away long ago is waking, and the warning goes unheard',
		roles: { warner: { is: 'who sees the signs', giver: true, age: adult },
			dismisser: { is: 'who will not hear it', age: adult, refuses: true, leans: ['skeptic','proud'] },
			evil: { is: 'what is waking', outside: true, foe: true } },
		acts: ['find the signs', 'go', 'seal it again', 'destroy it'], needs: ['travel', 'fight'],
		ends: ['sealed again', 'destroyed', 'freed'],
		twists: ['the warner wants it freed', 'it was sealed unjustly', 'the seal is a person'],
		hooks: ['rumor', 'scene', 'place'], fits: ['arc', 'god', 'civilization', 'magic'] },
	{ id: 'desecration', away: ['the defiled place'], name: 'the desecration', scale: 'town', skyrim: 3,
		shape: 'a sacred place or a burial has been defiled',
		roles: { keeper: { is: 'who keeps the place', giver: true, age: adult, leans: ['pious'] },
			defiler: { is: 'who defiled it', outside: true, foe: true },
			mourner: { is: 'whose dead lie there', optional: true } },
		acts: ['enter', 'find the defiler', 'cleanse', 'restore'], needs: ['fight'],
		ends: ['cleansed', 'the defiler turned', 'the place abandoned'],
		twists: ['the keeper let it happen', 'the defiler is kin of the dead', 'the dead wanted it'],
		hooks: ['rumor', 'scene', 'place'], fits: ['god', 'way', 'home'] },
	{ id: 'communityCurse', away: ['where the power is answered'], name: 'the curse on the community', scale: 'town', skyrim: 3,
		shape: 'a whole group suffers because someone angered a power',
		roles: { sufferer: { is: 'who suffers it worst and asks for help', giver: true, age: adult },
			cause: { is: 'who angered the power', age: adult, leans: ['proud','reckless'] },
			knower: { is: 'who knows the rite that would end it', optional: true } },
		acts: ['find the cause', 'perform the rite', 'make the cause amend'], needs: ['cure'],
		ends: ['lifted by the rite', 'lifted by the cause amending', 'the cause cast out'],
		twists: ['the cause is the sufferer', 'the knower brought it on', 'the curse protects them from worse'],
		hooks: ['scene', 'place', 'greeting'], fits: ['god', 'way', 'magic'] },
	{ id: 'theTurning', away: [], name: 'the turning', scale: 'any', skyrim: 3,
		shape: 'someone is becoming a monster, or already is',
		roles: { turning: { is: 'who is turning', age: [12, 99] },
			lover: { is: 'who loves them and asks for help', giver: true, age: adult, kinOf: 'turning', claimant: true },
			hunter: { is: 'who would kill them', optional: true, claimant: true, outside: true } },
		acts: ['find out', 'seek a cure', 'hide them', 'end them'], needs: ['cure'],
		ends: ['cured', 'spared and hidden', 'killed'],
		twists: ['they chose it', 'the lover is turning too', 'the hunter is the one who turned them'],
		hooks: ['scene', 'asking', 'rumor'], only: ['transformation', 'lineage', 'gift', 'god'] },
	{ id: 'shadyDeal', away: [], name: 'the shady deal', scale: 'town', skyrim: 3,
		shape: 'dirty money: a job, a debt or a theft that someone wants done quietly',
		roles: { dealer: { is: 'who wants it done', giver: true, age: adult, leans: ['greedy','silverTongued'] },
			mark: { is: 'who it is done to', age: adult, notKinOf: 'dealer' },
			doubleCrosser: { is: 'who means to cheat the player', optional: true } },
		acts: ['steal', 'sabotage', 'pay', 'threaten'], needs: [],
		ends: ['done and paid', 'done and cheated', 'the mark warned'],
		twists: ['the mark deserves it', 'the dealer is the double-crosser', 'the mark is the one paying'],
		hooks: ['approach', 'greeting', 'asking'], fits: ['guild', 'profession', 'conflict'] },
	{ id: 'stolenThing', away: [], things: [{ is: 'the stolen thing', with: 'thief' }], name: 'the stolen thing', scale: 'town', skyrim: 2,
		shape: 'something was taken, and only that',
		roles: { owner: { is: 'whose it was', giver: true, age: adult },
			thief: { is: 'who took it', notKinOf: 'owner', leans: ['greedy','liar'] },
			witness: { is: 'who saw something', optional: true } },
		acts: ['ask around', 'track', 'take back', 'buy back'], needs: [],
		ends: ['returned', 'kept by the thief', 'kept by the player'],
		twists: ['it was the thief\'s first', 'the owner stole it once', 'it was taken to keep it safe'],
		hooks: ['scene', 'greeting', 'place'], fits: ['relic', 'way', 'profession', 'home'] },
	{ id: 'cursedRelic', away: ['whence it came'], things: [{ is: 'the cursed relic', with: 'bearer' }], name: 'the cursed relic', scale: 'any', skyrim: 2,
		shape: 'a thing harms whoever holds it',
		roles: { bearer: { is: 'who holds it now and is harmed', giver: true, age: adult },
			finder: { is: 'who found it and brought it', optional: true, outside: true },
			wanter: { is: 'who wants it anyway', optional: true, claimant: true } },
		acts: ['learn what it is', 'take it', 'return it', 'destroy it'], needs: [],
		ends: ['returned whence it came', 'destroyed', 'given to the one who wants it'],
		twists: ['the curse is a warning', 'the bearer cannot let go', 'it is someone, bound'],
		hooks: ['approach', 'greeting', 'note'], fits: ['relic', 'magic', 'god', 'civilization'] },
	{ id: 'strangerWithAStory', away: [], name: 'the stranger with a story', scale: 'town', skyrim: 2,
		shape: 'a newcomer asks for help, and someone else accuses them',
		roles: { stranger: { is: 'the newcomer', giver: true, age: adult, claimant: true },
			accuser: { is: 'who accuses them', claimant: true, outside: true },
			suspicious: { is: 'in town, who distrusts them', optional: true, refuses: true } },
		acts: ['hear both', 'hide them', 'hand them over'], needs: [],
		ends: ['helped', 'handed over', 'both sent away'],
		twists: ['the accuser is right', 'the stranger is kin of someone in town', 'both lie'],
		hooks: ['scene', 'approach', 'rumor'], fits: ['conflict', 'civilization', 'guild'] },
	{ id: 'theFeud', away: [], name: 'the feud', scale: 'town', skyrim: 1,
		shape: 'two households or factions are at each other, over something old',
		roles: { side: { is: 'of one side, who wants it won or ended', giver: true, age: adult, claimant: true },
			otherSide: { is: 'of the other side', age: adult, notKinOf: 'side', claimant: true, refuses: true },
			bridge: { is: 'who loves someone across the line', optional: true } },
		acts: ['choose a side', 'find what started it', 'make peace'], needs: [],
		ends: ['one side wins', 'peace made', 'it grows to blood'],
		twists: ['it began with a lie', 'the bridge is the cause', 'a third party feeds it'],
		hooks: ['scene', 'greeting', 'pointer'], fits: ['conflict', 'way', 'home'] },
	{ id: 'forbiddenLove', away: [], name: 'forbidden love', scale: 'town', skyrim: 1,
		shape: 'two who love each other are kept apart',
		roles: { lover: { is: 'one of them, who asks for help', giver: true, age: [15, 99], leans: ['romantic'] },
			beloved: { is: 'the other', age: [15, 99], notKinOf: 'lover' },
			forbidder: { is: 'who forbids it', age: adult, kinOf: 'beloved', refuses: true } },
		acts: ['carry word', 'persuade', 'help them flee'], needs: [],
		ends: ['allowed', 'fled together', 'parted'],
		twists: ['the forbidder has reason', 'one of them is promised elsewhere', 'the love is one-sided'],
		hooks: ['asking', 'scene', 'rumor'], fits: ['home', 'conflict', 'way', 'lineage'] },
	{ id: 'debtCalledIn', away: [], things: [{ is: 'the bond', with: 'creditor' }], name: 'the debt called in', scale: 'town', skyrim: 1,
		shape: 'a debt has come due that cannot be paid',
		roles: { debtor: { is: 'who owes', giver: true, age: adult },
			creditor: { is: 'who is owed', age: adult, notKinOf: 'debtor', leans: ['greedy','proud'] },
			atStake: { is: 'what or who the debt would take', optional: true, kinOf: 'debtor' } },
		acts: ['pay', 'bargain', 'find the money', 'break the bond'], needs: [],
		ends: ['paid', 'forgiven', 'taken'],
		twists: ['the debt was forged', 'the creditor is owed for good reason', 'it is owed to a power'],
		hooks: ['scene', 'greeting', 'approach'], fits: ['way', 'guild', 'god', 'profession'] },
	{ id: 'theFestival', away: [], name: 'the festival in danger', scale: 'town', skyrim: 2,
		shape: 'a rite or festival the town needs is about to be lost',
		roles: { keeper: { is: 'who keeps the rite', giver: true, age: adult },
			stopper: { is: 'who has forbidden or spoilt it', age: adult, refuses: true },
			missing: { is: 'who or what the rite needs and lacks', optional: true, outside: true } },
		acts: ['find what it lacks', 'persuade', 'stand in'], needs: [],
		ends: ['held', 'held changed', 'lost'],
		twists: ['the stopper grieves', 'the rite is cruel', 'the player is what it lacks'],
		hooks: ['pointer', 'greeting', 'rumor'], fits: ['way', 'god', 'theme'] },
	{ id: 'theRunaway', away: [], name: 'the runaway', scale: 'any', skyrim: 2,
		shape: 'someone has fled who they belonged to, and is hiding',
		roles: { runaway: { is: 'who fled', age: [12, 99] },
			hider: { is: 'who hides them and asks for help', giver: true, age: adult, notKinOf: 'runaway' },
			pursuer: { is: 'who wants them back', outside: true, claimant: true } },
		acts: ['hide', 'mislead', 'hand over', 'speak for them'], needs: [],
		ends: ['free', 'taken back', 'bought free'],
		twists: ['the pursuer is kin', 'the runaway stole something', 'the hider is paid by the pursuer'],
		hooks: ['scene', 'rumor', 'asking'], fits: ['conflict', 'guild', 'civilization', 'way'] },
	{ id: 'bargainGoneWrong', away: ['where the other party dwells'], name: 'the bargain gone wrong', scale: 'any', skyrim: 1,
		shape: 'someone struck a bargain, and the price is not what they thought',
		roles: { bargainer: { is: 'who struck it', giver: true, age: adult, leans: ['ambitious','reckless'] },
			other: { is: 'who it was struck with', outside: true },
			priced: { is: 'whom the price falls on', optional: true, kinOf: 'bargainer' } },
		acts: ['learn the terms', 'find a loophole', 'pay in another coin'], needs: [],
		ends: ['paid', 'broken', 'paid by another'],
		twists: ['the bargainer knew', 'the other was cheated first', 'the price has been paid already'],
		hooks: ['asking', 'scene', 'greeting'], fits: ['god', 'gift', 'magic', 'guild'] },
	{ id: 'falseAccusation', away: [], things: [{ is: 'what shows who really did it', town: true }], name: 'the false accusation', scale: 'town', skyrim: 2,
		shape: 'someone is blamed for what they did not do',
		roles: { accused: { is: 'who is blamed', giver: true, age: adult },
			accuser: { is: 'who blames them', age: adult, notKinOf: 'accused', refuses: true },
			real: { is: 'who really did it', optional: true, notKinOf: 'accused' } },
		acts: ['find the truth', 'speak for them', 'expose the accuser'], needs: [],
		ends: ['cleared', 'punished anyway', 'the real one found'],
		twists: ['the accuser believes it', 'the accused did something else', 'the player is the accused'],
		hooks: ['scene', 'pointer', 'rumor'], fits: ['way', 'conflict', 'guild'] },
	{ id: 'theImpostor', away: [], things: [{ is: 'proof of who the impostor is', town: true }], name: 'the impostor', scale: 'any', skyrim: 0,
		shape: 'someone is not who they claim to be',
		roles: { impostor: { is: 'who pretends', age: adult, leans: ['liar','silverTongued'] },
			suspecter: { is: 'who suspects and asks for help', giver: true, age: adult },
			deceived: { is: 'who believes the impostor', optional: true, kinOf: 'suspecter' },
			real: { is: 'the one they pretend to be', optional: true, outside: true } },
		acts: ['test the claim', 'find the real one', 'expose', 'keep the secret'], needs: [],
		ends: ['exposed', 'kept, for good reason', 'the real one restored'],
		twists: ['the impostor is better than the real one', 'the suspecter is the impostor', 'the real one is dead'],
		hooks: ['asking', 'scene', 'rumor'], fits: ['lineage', 'transformation', 'gift', 'conflict'] },
	{ id: 'quarrelToSettle', away: [], name: 'the quarrel to settle', scale: 'town', skyrim: 1,
		shape: 'two people are at odds, and someone wants it settled',
		roles: { asker: { is: 'who wants it settled', giver: true, age: adult, claimant: true },
			other: { is: 'who they quarrel with', age: [8, 99], notKinOf: 'asker', claimant: true } },
		acts: ['hear both', 'persuade', 'take a side'], needs: [],
		ends: ['settled', 'one side won', 'made worse'],
		twists: ['the asker is in the wrong', 'it is about something else', 'a third keeps it going'],
		hooks: ['scene', 'greeting', 'pointer'], fits: ['home', 'way', 'profession'] },
	// Getting someone to do something (Ken, 12 Dec 2026, d2: "get Fred to take up (or stop) fishing, get Horace to
	// name me Pope, get Bill to lie about x to Janet"). What they must do is one of QuestTypes.deeds; done when the
	// sim sees them do it. Not one of Skyrim's shapes, but inside many of them.
	{ id: 'bringRound', away: [], name: 'bringing someone round', scale: 'town', skyrim: 0,
		shape: 'someone must be brought to do something they won\'t do yet',
		roles: { asker: { is: 'who wants it done', giver: true, age: adult, claimant: true },
			doer: { is: 'who must be brought to do it', age: [12, 99], notKinOf: 'asker', refuses: true, claimant: true, leans: ['proud','cautious','loyal'] },
			heeded: { is: 'whom the doer listens to', optional: true, kinOf: 'doer' } },
		acts: ['persuade', 'bargain', 'pressure', 'go through someone they heed', 'prove'], needs: ['actions'],
		ends: ['done willingly', 'done under pressure', 'refused for good'],
		twists: ['they have a good reason', 'the asker wants it for a worse reason', 'doing it would hurt the heeded'],
		hooks: ['greeting', 'approach', 'asking'], fits: ['home', 'way', 'profession', 'conflict', 'guild'] }
];

// The ways to get a thing, or a deed, from a person (Ken, 12 Dec 2026, d1: "getting an item (or an action) from a
// person can have lots of paths"). by: talk (said in conversation), deed (done: the menu's acts), both, time, or
// legacy (a Legacy's power). item / deed: whether it gets a thing, a deed (QuestTypes.deeds), or both. seen: whether
// the town hears of it. price: what it costs besides. needs: what one must have.
QuestTypes.routes = {
	ask:			{ by: 'talk',   item: true,  deed: true,  seen: false, is: 'ask for it',                                        price: 'little, if they like you' },
	persuade:		{ by: 'talk',   item: true,  deed: true,  seen: false, is: 'give them good reasons',                            price: 'none' },
	flatter:		{ by: 'talk',   item: true,  deed: true,  seen: false, is: 'charm them',                                       price: 'they may see through it' },
	bargain:		{ by: 'talk',   item: true,  deed: true,  seen: false, is: 'trade something for it',                            price: 'what one gives', needs: 'something they want' },
	appeal:			{ by: 'talk',   item: true,  deed: true,  seen: false, is: 'appeal to their kin, faith or duty',                 price: 'none' },
	deceive:		{ by: 'talk',   item: true,  deed: true,  seen: false, is: 'deceive them',                                     price: 'their trust, when they find out' },
	callDebt:		{ by: 'talk',   item: true,  deed: true,  seen: false, is: 'call in a debt or a favour they owe',                price: 'the debt', needs: 'a debt they owe one' },
	blackmail:		{ by: 'talk',   item: true,  deed: true,  seen: false, is: 'threaten to tell their secret',                     price: 'an enemy', needs: 'their secret' },
	throughOthers:	{ by: 'talk',   item: true,  deed: true,  seen: false, is: 'have someone they heed ask them: getting that one to act', price: 'whatever that one asks' },
	hire:			{ by: 'talk',   item: true,  deed: false, seen: false, is: 'hire someone to steal it: getting that one to act', price: 'their fee, and the law if caught' },
	law:			{ by: 'talk',   item: true,  deed: true,  seen: true,  is: 'bring proof to the town\'s office-holder, who orders it: getting the office to act', price: 'the town takes sides', needs: 'proof: a witness, a note, a tally' },
	report:			{ by: 'talk',   item: true,  deed: false, seen: true,  is: 'report a theft, and the guard recovers it',          price: 'the thief\'s kin', needs: 'that it was stolen' },
	buy:			{ by: 'both',   item: true,  deed: true,  seen: true,  is: 'pay for it',                                       price: 'salt', did: 'sold' },
	bribe:			{ by: 'both',   item: true,  deed: true,  seen: false, is: 'pay them quietly',                                 price: 'salt, and the law if found out', did: 'was bribed out of' },
	intimidate:		{ by: 'both',   item: true,  deed: true,  seen: true,  is: 'threaten them, in words or a show of force',         price: 'their fear, and the town\'s regard', did: 'was frightened out of' },
	service:		{ by: 'deed',   item: true,  deed: true,  seen: true,  is: 'do something for them: a favour, a quest of its own', price: 'the favour', did: 'gave, for a favour done,' },
	gift:			{ by: 'deed',   item: true,  deed: true,  seen: true,  is: 'give them something they need more: food, medicine, salt', price: 'what one gives', did: 'traded, for something needed more,' },
	steal:			{ by: 'deed',   item: true,  deed: false, seen: false, is: 'steal it unseen',                                  price: 'the law, if caught', did: 'was robbed of' },
	force:			{ by: 'deed',   item: true,  deed: true,  seen: true,  is: 'beat them and take it, or make them',                price: 'the law, and the town\'s regard', did: 'was forced to give up' },
	wait:			{ by: 'time',   item: true,  deed: false, seen: false, is: 'wait till they sell it, lose it or die, and get it from whoever has it next', price: 'time' },
	legacy:			{ by: 'legacy', item: true,  deed: true,  seen: false, is: 'a Legacy\'s power: charm, illusion, a thief\'s hands', price: 'what the power costs', needs: 'the Legacy', did: 'gave up, to a power,' }
};

// What someone may be brought to do (QuestTypes.routes with deed: true; the type bringRound, and a step in any).
// Each is a change the sim can see: verb, the actor's verb that does it (verbs.js), or null where the sim has
// none yet (the real actions still to build: wants says what it would be).
QuestTypes.deeds = {
	takeUpTrade:	{ is: 'take up a trade or a habit, or give one up: fishing, drinking', verb: null, wants: 'a change of job or routine' },
	grantStatus:	{ is: 'grant a status or office: name one Pope, headman, a member', verb: null, wants: 'a change of who holds an office' },
	tell:			{ is: 'tell someone something, true or a lie: Bill to Janet', verb: 'say', wants: 'what the hearer then believes, kept (knowledge.js)' },
	reconcile:		{ is: 'forgive, make peace, or take a side', verb: null, wants: 'a change in how they feel about someone' },
	match:			{ is: 'marry, break it off, or allow a match', verb: null, wants: 'a change of household' },
	moveHome:		{ is: 'leave town, stay, or come home', verb: 'goTo', wants: 'a change of home' },
	testify:		{ is: 'testify, or withdraw an accusation', verb: 'say', wants: 'what the office-holder then believes' },
	handOver:		{ is: 'give or sell something to someone else', verb: 'give' },
	secret:			{ is: 'keep a secret, or reveal it', verb: 'say', wants: 'who knows the secret' },
	meet:			{ is: 'be somewhere at a time: meet at the shrine', verb: 'goTo' }
};

// What a card may carry besides its type (the survey: these were never a quest's shape, only a step in one).
QuestTypes.complications = [
	{ id: 'escort', is: 'someone must be taken somewhere safely' },
	{ id: 'silentWitness', is: "a witness who won't speak" },
	{ id: 'teachersPrice', is: 'a teacher who asks a price first' },
	{ id: 'rivalForPost', is: 'a rival for a post' },
	{ id: 'lastOfSomething', is: 'the last of something: a worshipper, a warden, a seed' }
];

QuestTypes.find = function(id) {
	let t = QuestTypes.list.find( t => t.id === id );
	if( !t ) throw new Error( 'QuestTypes: no type "'+id+'" (the types: '+QuestTypes.list.map( t => t.id ).join(', ')+')' );
	return t;
};

// Every type checked: one giver, in town; roles named as they refer; hooks and axes known. Loud.
QuestTypes.check = function() {
	let axes = Axes.list.map( a => a.id ).concat( ['town'] );
	let problems = [];
	QuestTypes.list.forEach( t => {
		let roles = Object.entries(t.roles);
		let givers = roles.filter( ([,r]) => r.giver );
		if( givers.length !== 1 ) problems.push( t.id+': '+givers.length+' givers, not one' );
		givers.forEach( ([id,r]) => { if( r.outside || r.optional ) problems.push( t.id+': its giver '+id+' must be in town and always cast' ); } );
		roles.forEach( ([id,r]) => ['kinOf','notKinOf','householdOf'].forEach( k => { if( r[k] && !t.roles[r[k]] ) problems.push( t.id+'.'+id+': '+k+' names no role "'+r[k]+'"' ); } ) );
		roles.forEach( ([id,r]) => (r.leans || []).forEach( l => { if( !MindTables.traits[l] ) problems.push( t.id+'.'+id+': leans to no trait "'+l+'"' ); } ) );
		t.hooks.forEach( h => { if( !QuestTypes.hooks[h] ) problems.push( t.id+': no hook "'+h+'"' ); } );
		(t.fits || []).concat( t.only || [] ).forEach( a => { if( !axes.includes(a) ) problems.push( t.id+': no axis "'+a+'"' ); } );
		(t.things || []).forEach( x => { if( !(x.town || (x.with && t.roles[x.with]) || (Number.isInteger(x.at) && x.at < t.away.length)) ) problems.push( t.id+': a thing ("'+x.is+'") is nowhere: at an away place, with a role, or in town' ); } );
		if( !Array.isArray(t.away) || !t.away.every( a => typeof a === 'string' && a ) ) problems.push( t.id+': away is a list of places in words' );
		if( !['town','world','any'].includes(t.scale) ) problems.push( t.id+': scale "'+t.scale+'"' );
		['acts','ends','twists','needs'].forEach( k => { if( !Array.isArray(t[k]) ) problems.push( t.id+': no '+k ); } );
	});
	if( problems.length ) throw new Error( 'QuestTypes.check:\n  '+problems.join('\n  ') );
	return QuestTypes.list.length;
};

return {
	QuestTypes: QuestTypes
}

});
