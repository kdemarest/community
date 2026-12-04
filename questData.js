Module.add( 'questData', ()=>{

// community's quests, in the runtime's shape (quest.js; the shape in verbs.d.ts). These are Ken's 2020
// quests (the old Quest.Data, and the July 2020 Fetch), translated (Plan.md, phase 3). The people and
// places with Skyrim's names are placeQuestTestCast's (world.js); vox's own quests will be original
// (NPC Minds.md, d3). tools/quests.js plays each one through.
//
// The order matters only for greetings: of the quests under way, the first one's greeting is said.

// Brynjolf's scam runs by day (8 in the morning to 8 at night).
/** @param {World} w */
let daytime = w => w.time().hour >= 8 && w.time().hour < 20;

// The inn has no rooms to rent once Delphine has turned to the Blades' business.
/** @param {World} w */
let innClosed = w => {
	let stage = w.quest('aBladeInTheDark').stage;	// null until the quest starts
	return stage !== null && stage >= 10;
};

Quest.Data.aBladeInTheDark = {
	title: 'A Blade in the Dark',
	summary: 'Someone took the Horn of Jurgen Windcaller before the player could. It was Delphine, who keeps the inn: she gives it back, tells the player she is of the Blades, and sends them to find Esbern, who hides in Riften.',
	aliases: {
		delphine:	'delphine',
		brynjolf:	'brynjolf',
		esbern:		'esbern',
		bedroom:	'bedroomSleepingGiantInn',
		delroom:	'delphinesRoom',
		door:		'delphinesRoomDoor',
		horn:		'hornOfJurgen',
		wardrobe:	'delphineWardrobe',
		bladeRoom:	'bladesHiddenRoom'
	},
	stages: {
		0: {
			log: 'Somebody got to the Horn of Jurgen Windcaller before me. I need to meet them in Riverwood.',
			objective: 'Rent the attic room at the Sleeping Giant Inn',
			marker: 'delphine'	// she got to the horn first: it starts in her hands (world.js)
		},
		10: {
			objective: 'Enter the room',
			marker: 'bedroom',
			do: (w,q) => w.goTo(q.delphine,q.bedroom)
		},
		20: {
			when: (w,q) => q.stage >= 10 && w.isAt(q.delphine,q.bedroom) && w.isAt('player',q.bedroom),
			objective: 'Follow Delphine',
			marker: 'delroom',
			do: (w,q) => {
				w.say(q.delphine,'So you\'re the Dragonborn I\'ve been hearing so much about.','player');
				w.say(q.delphine,'I think you\'re looking for this.','player');
				w.give(q.delphine,'player',q.horn);
				w.say(q.delphine,'We need to talk. Follow me.','player');
				w.goTo(q.delphine,q.delroom);
			}
		},
		30: {
			when: (w,q) => q.stage >= 20 && w.isAt(q.delphine,q.delroom) && w.isAt('player',q.delroom),
			objective: 'Close the door',
			marker: 'door',
			do: (w,q) => {
				if( w.isOpen(q.door) ) w.say(q.delphine,'Close the door.','player');
			}
		},
		40: {
			when: (w,q) => q.stage >= 30 && !w.isOpen(q.door),
			objective: 'Follow Delphine',
			marker: 'bladeRoom',
			do: (w,q) => {
				w.say(q.delphine,'Now we can talk.','player');
				w.open(q.delphine,q.wardrobe);	// the hidden room is behind it
				w.goTo(q.delphine,q.bladeRoom);
			}
		},
		50: {
			when: (w,q) => q.stage >= 40 && w.isAt(q.delphine,q.bladeRoom) && w.isAt('player',q.bladeRoom),
			log: 'Delphine is one of the Blades. She wants me to find Esbern, an old Blade hiding in Riften.',
			objective: 'Find Esbern in Riften',
			marker: 'esbern',
			do: (w,q) => {
				w.say(q.delphine,'The Greybeards seem to think you\'re the Dragonborn. I hope they\'re right.','player');
				w.say('player','So what now?',q.delphine);
				w.say(q.delphine,'Go find Esbern.','player');
				w.resume(q.delphine);
			}
		},
		60: {
			log: 'Brynjolf told me where Esbern hides: the Ratway Warrens.',
			objective: 'Find Esbern in the Ratway Warrens',
			marker: 'esbern'
		},
		100: {
			log: 'I found Esbern.',
			complete: true
		}
	},
	topics: {
		attic: {
			who: 'delphine', at: 0,
			player: 'I\'d like to rent the attic room. (10 gold)',
			if: (w) => w.gold('player') >= 10,
			say: 'Attic room, eh? Well... we don\'t have an attic room, but you can have the one on the left. Make yourself at home.',
			do: (w,q) => w.pay('player',q.delphine,10),
			stage: 10
		},
		getToIt: {
			who: 'delphine', at: [50,60], greet: true,
			say: 'Have you found Esbern yet? Get to it!'
		},
		destiny: {
			who: 'delphine', at: [50,60], goodbye: true,
			say: 'You\'ll be back. If you\'re really Dragonborn this is your destiny.'
		},
		foundMe: {
			who: 'esbern', at: [50,60], greet: true,
			say: 'You found me!',
			stage: 100
		},
		wellDone: {
			who: 'delphine', at: 100, greet: true,
			say: 'Well done. I\'m glad you found Esbern.'
		},
		askBrynjolf: {
			who: 'brynjolf', at: 50,
			player: 'I\'m looking for this old guy hiding out in Riften.',
			then: (w) => w.quest('aChanceArrangement').status === 'complete' ? 'reveal' : 'business'
		},
		business: {
			who: 'brynjolf',
			say: [
				'Expecting free information, eh? Help me deal with business first.',
				'Besides, you look like your pockets are a little light on coin, am I right?'
			],
			next: ['persuade','justInfo']
		},
		persuade: {
			who: 'brynjolf', once: true,
			player: 'Let me find him first. Dragons are bad for business. (Persuade)',
			then: (w,q) => w.persuade('player',q.brynjolf,50) ? 'persuaded' : 'notPersuaded'
		},
		persuaded: {
			who: 'brynjolf',
			say: 'Aye, you\'ve got a point there.',
			then: 'reveal'
		},
		notPersuaded: {
			who: 'brynjolf',
			say: 'Passing on a golden opportunity is worse.',
			do: (w) => {
				let chance = w.quest('aChanceArrangement');
				if( chance.status === 'running' && chance.stage !== null && chance.stage < 10 ) w.setStage('aChanceArrangement',10);
			}
		},
		justInfo: {
			who: 'brynjolf',
			player: 'Hold on - I just wanted some information.',
			say: 'And I\'m busy. You help me out, and I\'ll help you out. That\'s just how it is.',
			next: ['persuade','justInfo']
		},
		reveal: {
			who: 'brynjolf',
			say: 'Yeah. I bet I know your guy. He\'s hiding out in the Ratway Warrens. Paying us good coin for nobody to know about it.',
			stage: 60
		}
	}
};

Quest.Data.aChanceArrangement = {
	title: 'A Chance Arrangement',
	summary: 'Brynjolf, of the thieves, recruits the player in the market: steal Madesi\'s ring from his stall while Brynjolf draws a crowd, and plant it on Brand-Shei, whom a client wants put out of business.',
	aliases: {
		brynjolf:	'brynjolf',
		bStall:		'brynjolfStall',
		madesi:		'madesi',
		mStall:		'mStall',
		brandShei:	'brandShei',
		ring:		'madesiRing'
	},
	stages: {
		0: {
			// He keeps his stall in the market. Until packages (Plan.md, phase 4) give him hours, he
			// stays there day and night.
			do: (w,q) => w.goTo(q.brynjolf,q.bStall)
		},
		10: {
			objective: 'Listen to Brynjolf\'s scheme',
			marker: 'brynjolf'
		},
		20: {
			objective: 'Meet Brynjolf in the market during the day',
			marker: 'bStall'
		},
		30: {
			objective: 'Steal Madesi\'s ring',
			marker: 'ring',
			do: (w,q) => {
				w.say(q.brynjolf,'Gather round, everyone!');
				w.say(q.brynjolf,'Some of you will doubt what I have here, but one taste of Falmer Blood Elixir and you\'ll be a believer.');
				w.say(q.madesi,'Is this another scam like last time?');
			}
		},
		40: {
			when: (w,q) => q.stage >= 30 && w.has('player',q.ring),
			objective: 'Plant Madesi\'s ring on Brand-Shei',
			marker: 'brandShei'
		},
		50: {
			when: (w,q) => q.stage >= 30 && w.has(q.brandShei,q.ring),
			objective: 'Speak to Brynjolf',
			marker: 'brynjolf'
		},
		100: {
			log: 'I helped Brynjolf frame Brand-Shei. He says there\'s more work if I want it.',
			complete: true
		}
	},
	topics: {
		heavyPurse: {
			who: 'brynjolf', at: 0, greet: true,
			if: (w,q) => daytime(w) && w.isAt('player',q.bStall) && w.gold('player') >= 500,
			say: 'Never done an honest day\'s work in your life for all that coin you carry, eh?',
			stage: 10,
			next: ['sorryWhat','howKnow','noneOfYours']
		},
		lightPurse: {
			who: 'brynjolf', at: 0, greet: true,
			if: (w,q) => daytime(w) && w.isAt('player',q.bStall) && w.gold('player') < 500,
			say: 'Running a little light in the pockets, lad?',
			stage: 10,
			next: ['sorryWhat','howKnow','noneOfYours']
		},
		takeAHint: {
			who: 'brynjolf', at: 10, goodbye: true,
			say: 'I can take a hint. You want to make some coin, come find me.'
		},
		sorryWhat: {
			who: 'brynjolf', once: true,
			player: 'I\'m sorry, what?',
			say: 'I\'m saying you\'ve got the coin, but you didn\'t earn a Septim of it honestly. I can tell.',
			next: ['howKnow','noneOfYours']
		},
		howKnow: {
			who: 'brynjolf',
			player: 'How could you possibly know that?',
			say: [
				'Look how you sniffed out my little scheme at the North Gate. You knew it was a shakedown and you called him on it. That\'s what I\'m talking about.',
				{ who: 'player', text: 'So the guard at the North Gate was your man?' },
				'Aye, that he was. I admire how you handled that.',
				{ who: 'player', text: 'You seem to be well acquainted with wealth.' },
				'Wealth is my business. Help me out and I can add to yours. Would you like a taste?'
			],
			then: 'errand'
		},
		noneOfYours: {
			who: 'brynjolf',
			player: 'My wealth is none of your business.',
			say: 'Oh, but that\'s where you\'re wrong, lad. Wealth is my business. Maybe you\'d like a taste?',
			then: 'errand'
		},
		errand: {
			who: 'brynjolf',
			say: [
				{ who: 'player', text: 'What do you have in mind?' },
				'A bit of an errand. Need extra hands.'
			],
			next: ['whatToDo','nevermind']
		},
		cameRound: {
			who: 'brynjolf', at: 10, greet: true,
			say: 'Glad to see you came to your senses.',
			next: ['whatToDo','nevermind']
		},
		whatToDo: {
			who: 'brynjolf',
			player: 'What do I have to do?',
			say: 'Simple. I\'m going to cause a distraction. While I have everyone\'s attention, you steal Madesi\'s ring from his stall, and plant it in Brand-Shei\'s pocket.',
			next: ['whyBrandShei','breakTheLaw']
		},
		nevermind: {
			who: 'brynjolf',
			player: 'No, never mind.',
			say: 'You\'re trying my patience.',
			end: true
		},
		whyBrandShei: {
			who: 'brynjolf',
			player: 'Why plant the ring on Brand-Shei?',
			say: (w) => [
				'There\'s someone that wants to see him put out of business permanently. That\'s all you need to know.',
				daytime(w) ? 'Now, you tell me when you\'re ready and we\'ll get started.' : 'I\'ll be out in the market all day. Meet me then if you\'ve still got the stomach for it.'
			],
			stage: 20
		},
		breakTheLaw: {
			who: 'brynjolf',
			player: 'Break the law? Are you kidding?',
			say: 'Sorry... I usually have a nose for this kind of thing. Never mind then, lad. If you change your mind, come find me.',
			end: true
		},
		readyWhenYouAre: {
			who: 'brynjolf', at: 20, greet: true,
			if: (w,q) => daytime(w) && w.isAt('player',q.bStall),
			say: 'I\'m ready when you are. Just give the word.'
		},
		ready: {
			who: 'brynjolf', at: 20,
			player: 'I\'m ready. Let\'s get this started.',
			if: (w,q) => daytime(w) && w.isAt('player',q.bStall),
			say: 'Good. Wait until I start the distraction, then get to Madesi\'s stall.',
			stage: 30
		},
		whyUs: {
			who: 'brynjolf', at: [20,30,40],
			player: 'Why are we doing this to Brand-Shei?',
			say: 'We\'ve been contracted. Someone wants him gone, and pays well for it.'
		},
		how: {
			who: 'brynjolf', at: [20,30,40],
			player: 'How am I supposed to do all of this?',
			say: 'Do you want me to hold your hand as well? Take the ring from Madesi\'s stall while every eye is on me, then slip it into Brand-Shei\'s pocket.'
		},
		badLuck: {
			who: 'brynjolf', at: 50, greet: true,
			say: 'My organization\'s been having a run of bad luck. Things are about to change. There\'s more if you think you can handle it.',
			stage: 100
		}
	}
};

Quest.Data.tavernRoom = {
	title: 'A room at the Sleeping Giant',
	summary: 'Delphine rents rooms at the inn for 10 gold a night. She shows the guest up, and the room is theirs until morning; then it can be rented again.',
	repeat: true,
	aliases: {
		keeper:		'delphine',
		bedroom:	'bedroomSleepingGiantInn'
	},
	stages: {
		10: {
			objective: 'Follow Delphine to your room',
			marker: 'bedroom',
			do: (w,q) => w.goTo(q.keeper,q.bedroom)
		},
		20: {
			when: (w,q) => q.stage >= 10 && w.isAt(q.keeper,q.bedroom) && w.isAt('player',q.bedroom),
			do: (w,q) => {
				w.say(q.keeper,'Here you are. Have a good night\'s sleep.','player');
				w.resume(q.keeper);
			}
		},
		30: {
			when: (w,q) => q.reached(20) && q.minutesSince(20) >= 8*60,
			complete: true
		}
	},
	topics: {
		welcome: {
			who: 'keeper', at: 0, greet: true,
			if: (w) => !innClosed(w),
			say: 'Welcome to the Sleeping Giant Inn.'
		},
		rent: {
			who: 'keeper', at: 0,
			player: 'I\'d like to rent a room. (10 gold)',
			if: (w) => !innClosed(w) && w.gold('player') >= 10,
			say: 'OK. Follow me.',
			do: (w,q) => w.pay('player',q.keeper,10),
			stage: 10
		},
		rentPoor: {
			who: 'keeper', at: 0,
			player: 'I\'d like to rent a room. (10 gold)',
			if: (w) => !innClosed(w) && w.gold('player') < 10,
			say: 'Come back when you have more coin.'
		},
		follow: {
			who: 'keeper', at: 10, greet: true,
			say: 'Follow me to your room.'
		},
		enjoy: {
			who: 'keeper', at: 20, greet: true,
			say: 'I hope you are enjoying your room.'
		}
	}
};

// The July 2020 Fetch, the first quest that ran: someone wants cinnamon for their pantry, and someone
// who deals in food has it.
let foodJobList = ['grocer','food trader','farmer','farm hand','fisher','hunter'];
Quest.Data.fetchCinnamon = {
	title: 'Cinnamon for the pantry',
	summary: 'Someone in town wants cinnamon for their pantry, and asks the player to fetch it from someone who deals in food.',
	makes: ['cinnamon'],
	aliases: {
		giver:	{ person: (w,id) => w.age(id) >= 18 && w.gold(id) >= 10 && !foodJobList.includes(w.job(id)) },
		seller:	{ person: [
			(w,id) => w.job(id) === 'grocer',
			(w,id) => w.job(id) === 'food trader',
			(w,id) => foodJobList.includes(w.job(id))
		]}
	},
	stages: {
		0: {
			do: (w,q) => w.make('cinnamon',q.seller)
		},
		10: {
			log: (w,q) => w.name(q.giver)+' wants cinnamon for their pantry.',
			objective: (w,q) => 'Get cinnamon from '+w.name(q.seller),
			marker: 'seller'
		},
		20: {
			when: (w,q) => q.stage >= 10 && w.has('player','cinnamon'),
			objective: (w,q) => 'Bring the cinnamon to '+w.name(q.giver),
			marker: 'giver'
		},
		100: {
			log: (w,q) => 'I brought '+w.name(q.giver)+' the cinnamon, and was paid 10 gold.',
			complete: true
		}
	},
	topics: {
		cooking: {
			who: 'giver', at: 0,
			player: 'Do you enjoy cooking?',
			say: 'Yes! I need some cinnamon for my pantry. Can you get it?',
			next: ['willGet','anotherTime']
		},
		willGet: {
			who: 'giver',
			player: 'I will get it, no problem.',
			say: (w,q) => 'Great! Just go visit '+w.name(q.seller)+' and get it.',
			stage: 10
		},
		anotherTime: {
			who: 'giver',
			player: 'Perhaps another time.',
			say: 'Of course.'
		},
		haveYouGot: {
			who: 'giver', at: [10,20], greet: true,
			say: (w,q) => 'Do you have that cinnamon from '+w.name(q.seller)+' yet?'
		},
		askSeller: {
			who: 'seller', at: 10,
			player: (w,q) => w.name(q.giver)+' would like some cinnamon.',
			if: (w,q) => w.has(q.seller,'cinnamon'),
			say: 'Oh, yes I do. Here you go!',
			do: (w,q) => w.give(q.seller,'player','cinnamon')
		},
		haveIt: {
			who: 'giver', at: 20,
			player: 'I have the cinnamon for you.',
			if: (w,q) => w.has('player','cinnamon'),
			say: [ 'Oh, thank you so much!', 'Here is some money.' ],
			do: (w,q) => {
				w.give('player',q.giver,'cinnamon');
				w.pay(q.giver,'player',10);
			},
			stage: 100
		},
		thanks: {
			who: 'giver', at: 100, greet: true,
			say: 'Thank you again for the cinnamon.'
		}
	}
};

// Small talk anyone makes (the old aboutMe and aboutJob, d2 of NPC Minds.md): last, so a quest's
// greeting comes first.
/** @param {World} w @param {TopicView} q */
let grownUp = (w,q) => w.age(q.speaker) >= 18;
Quest.Data.smallTalk = {
	title: 'Small talk',
	endless: true,
	stages: {},
	topics: {
		hello: {
			who: 'anyone', greet: true,
			say: (w,q) => w.age(q.speaker) < 16 ? 'Hi!' : w.time().hour < 12 ? 'Good morning.' : w.time().hour < 18 ? 'Good afternoon.' : 'Good evening.'
		},
		name: {
			who: 'anyone',
			player: 'What is your name?',
			say: (w,q) => 'My name is '+w.name(q.speaker)+'.'
		},
		age: {
			who: 'anyone',
			player: 'How old are you?',
			say: (w,q) => 'I am '+w.age(q.speaker)+' years old.'
		},
		living: {
			who: 'anyone',
			player: 'What do you do for a living?',
			if: grownUp,
			say: (w,q) => 'Since I was young I trained as a '+w.job(q.speaker)+'.',
			next: ['goodAtIt','enjoyIt','howLong','somethingElse']
		},
		goodAtIt: {
			who: 'anyone',
			player: 'Are you good at it?',
			say: (w,q) => 'Some call me '+w.skill(q.speaker)+' at what I do.',
			next: ['enjoyIt','howLong','somethingElse']
		},
		enjoyIt: {
			who: 'anyone',
			player: 'Do you enjoy the work?',
			say: 'It is all I have ever known.',
			next: ['goodAtIt','howLong','somethingElse']
		},
		howLong: {
			who: 'anyone',
			player: (w,q) => 'How long have you been a '+w.job(q.speaker)+'?',
			say: (w,q) => 'Ever since I was a '+(w.gender(q.speaker) === 'male' ? 'boy' : 'girl')+'.',
			next: ['goodAtIt','enjoyIt','somethingElse']
		},
		somethingElse: {
			who: 'anyone',
			player: 'Let\'s talk about something else.'
		}
	}
};

return {};

});
