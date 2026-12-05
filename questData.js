Module.add( 'questData', ()=>{

// community's quests, in the runtime's shape (quest.js; the shape in verbs.d.ts). These are Ken's 2020
// quests (the old Quest.Data, and the July 2020 Fetch), translated (Plan.md, phase 3). The people and
// places were once Skyrim's; Ken had them renamed and rewritten as Kettlewater's own (5 Dec 2026). The
// test cast is placeQuestTestCast's (world.js). vox's own quests will be original (NPC Minds.md, d3). tools/quests.js plays each one through.
//
// The order matters only for greetings: of the quests under way, the first one's greeting is said.

// Corwin's scam runs by day (8 in the morning to 8 at night).
/** @param {World} w */
let daytime = w => w.time().hour >= 8 && w.time().hour < 20;

// The inn has no rooms to rent once Maren has turned to the Lampwardens' business.
/** @param {World} w */
let innClosed = w => {
	let stage = w.quest('theKeepersSecret').stage;	// null until the quest starts
	return stage !== null && stage >= 10;
};

Quest.Data.theKeepersSecret = {
	title: 'The Keeper\'s Secret',
	grateful: ['maren','aldous'],	// whom it helps: they like the player better when it completes (influence.js)
	summary: 'Someone took the Founder\'s Lamp from the barrow before the player could. It was Maren, who keeps the Drowned Bell: she gives it back, tells the player she is a Lampwarden, of an old order sworn to keep the founders\' lights, and sends them to find Aldous, the last of the old wardens, who hides somewhere in town.',
	aliases: {
		maren:	'maren',
		corwin:	'corwin',
		aldous:		'aldous',
		bedroom:	'innBedroom',
		delroom:	'marensRoom',
		door:		'marensRoomDoor',
		lamp:		'foundersLamp',
		wardrobe:	'marensWardrobe',
		bladeRoom:	'hiddenRoom'
	},
	stages: {
		0: {
			log: 'Somebody got to the Founder\'s Lamp before me. Whoever it was left word: ask at the Drowned Bell for the room above the bell.',
			objective: 'Ask for the room above the bell at the Drowned Bell',
			marker: 'maren'	// she got to the lamp first: it starts in her hands (world.js)
		},
		10: {
			objective: 'Enter the room',
			marker: 'bedroom',
			do: (w,q) => w.goTo(q.maren,q.bedroom)
		},
		20: {
			when: (w,q) => q.stage >= 10 && w.isAt(q.maren,q.bedroom) && w.isAt('player',q.bedroom),
			objective: 'Follow Maren',
			marker: 'delroom',
			do: (w,q) => {
				w.say(q.maren,'So you\'re the one who went down into the barrow. I\'ve heard a good deal about you.','player');
				w.say(q.maren,'I think you\'re looking for this.','player');
				w.give(q.maren,'player',q.lamp);
				w.say(q.maren,'We need to talk. Follow me.','player');
				w.goTo(q.maren,q.delroom);
			}
		},
		30: {
			when: (w,q) => q.stage >= 20 && w.isAt(q.maren,q.delroom) && w.isAt('player',q.delroom),
			objective: 'Close the door',
			marker: 'door',
			do: (w,q) => {
				if( w.isOpen(q.door) ) w.say(q.maren,'Close the door.','player');
			}
		},
		40: {
			when: (w,q) => q.stage >= 30 && !w.isOpen(q.door),
			objective: 'Follow Maren',
			marker: 'bladeRoom',
			do: (w,q) => {
				w.say(q.maren,'Now we can talk.','player');
				w.open(q.maren,q.wardrobe);	// the hidden room is behind it
				w.goTo(q.maren,q.bladeRoom);
			}
		},
		50: {
			when: (w,q) => q.stage >= 40 && w.isAt(q.maren,q.bladeRoom) && w.isAt('player',q.bladeRoom),
			log: 'Maren is a Lampwarden, of an order sworn to keep the founders\' lights. She wants me to find Aldous, the last of the old wardens, who hides somewhere in Kettlewater.',
			objective: 'Find Aldous',
			marker: 'aldous',
			do: (w,q) => {
				w.say(q.maren,'The Tenders say the old lights are failing, one by one. If they\'re right, we need Aldous.','player');
				w.say('player','So what now?',q.maren);
				w.say(q.maren,'Go find Aldous.','player');
				w.resume(q.maren);
			}
		},
		60: {
			log: 'Corwin told me where Aldous hides: the Sumps, under the old smelter.',
			objective: 'Find Aldous in the Sumps',
			marker: 'aldous'
		},
		100: {
			log: 'I found Aldous.',
			complete: true
		}
	},
	topics: {
		bellRoom: {
			who: 'maren', at: 0,
			player: (w) => 'I\'d like the room above the bell. ('+w.coins(10)+')',
			if: (w) => w.gold('player') >= 10,
			say: 'The room above the bell? No one\'s asked for that in years. Take the one at the end of the hall, then. Make yourself at home.',
			do: (w,q) => w.pay('player',q.maren,10),
			stage: 10
		},
		getToIt: {
			who: 'maren', at: [50,60], greet: true,
			say: 'Have you found Aldous yet? Get to it!'
		},
		destiny: {
			who: 'maren', at: [50,60], goodbye: true,
			say: 'You\'ll be back. Once you\'ve held that lamp, it doesn\'t let go of you.'
		},
		foundMe: {
			who: 'aldous', at: [50,60], greet: true,
			say: 'You found me!',
			stage: 100
		},
		wellDone: {
			who: 'maren', at: 100, greet: true,
			say: 'Well done. I\'m glad you found Aldous.'
		},
		askCorwin: {
			who: 'corwin', at: 50,
			player: 'I\'m looking for an old man who doesn\'t want to be found.',
			then: (w) => w.quest('aRingInTheWrongPocket').status === 'complete' ? 'reveal' : 'business'
		},
		business: {
			who: 'corwin',
			say: [
				'Free answers, is it? Help me with my business first.',
				'Besides, your purse looks thin from here.'
			],
			next: ['persuade','justInfo']
		},
		persuade: {
			who: 'corwin', once: true,
			player: 'If the old lights fail, there\'s no business for anyone. (Persuade)',
			then: (w,q) => w.persuade('player',q.corwin,50) ? 'persuaded' : 'notPersuaded'
		},
		persuaded: {
			who: 'corwin',
			say: 'Hm. Dark lanes are bad for my trade too.',
			then: 'reveal'
		},
		notPersuaded: {
			who: 'corwin',
			say: 'Nice try. My business comes first.',
			do: (w) => {
				let chance = w.quest('aRingInTheWrongPocket');
				if( chance.status === 'running' && chance.stage !== null && chance.stage < 10 ) w.setStage('aRingInTheWrongPocket',10);
			}
		},
		justInfo: {
			who: 'corwin',
			player: 'Hold on - I just wanted some information.',
			say: 'And I\'m busy. One hand washes the other; that\'s how it goes here.',
			next: ['persuade','justInfo']
		},
		reveal: {
			who: 'corwin',
			say: 'I know your man. He\'s down in the Sumps, under the old smelter, paying us well so nobody knows it.',
			stage: 60
		}
	}
};

Quest.Data.aRingInTheWrongPocket = {
	title: 'A Ring in the Wrong Pocket',
	grateful: ['corwin'],
	summary: 'Corwin, of the Quiet Hands, a ring of thieves, recruits the player in the market: steal Osric\'s ring from his stall while Corwin draws a crowd, and plant it on Dunstan, whom a client wants put out of business.',
	aliases: {
		corwin:	'corwin',
		bStall:		'corwinStall',
		osric:		'osric',
		mStall:		'mStall',
		dunstan:	'dunstan',
		ring:		'osricRing'
	},
	stages: {
		0: {
			// He keeps his stall in the market. Until packages (Plan.md, phase 4) give him hours, he
			// stays there day and night.
			do: (w,q) => w.goTo(q.corwin,q.bStall)
		},
		10: {
			objective: 'Listen to Corwin\'s scheme',
			marker: 'corwin'
		},
		20: {
			objective: 'Meet Corwin in the market during the day',
			marker: 'bStall'
		},
		30: {
			objective: 'Steal Osric\'s ring',
			marker: 'ring',
			do: (w,q) => {
				w.say(q.corwin,'Gather round, everyone!');
				w.say(q.corwin,'Some of you won\'t believe what I have here, but one sip of Fenwater Tonic and you\'ll swear by it.');
				w.say(q.osric,'Is this another swindle like last spring?');
			}
		},
		40: {
			when: (w,q) => q.stage >= 30 && w.has('player',q.ring),
			objective: 'Plant Osric\'s ring on Dunstan',
			marker: 'dunstan'
		},
		50: {
			when: (w,q) => q.stage >= 30 && w.has(q.dunstan,q.ring),
			objective: 'Speak to Corwin',
			marker: 'corwin'
		},
		100: {
			log: 'I helped Corwin frame Dunstan. He says there\'s more work if I want it.',
			complete: true
		}
	},
	topics: {
		heavyPurse: {
			who: 'corwin', at: 0, greet: true,
			if: (w,q) => daytime(w) && w.isAt('player',q.bStall) && w.gold('player') >= 500,
			say: 'That\'s a heavy purse for someone with such soft hands.',
			stage: 10,
			next: ['sorryWhat','howKnow','noneOfYours']
		},
		lightPurse: {
			who: 'corwin', at: 0, greet: true,
			if: (w,q) => daytime(w) && w.isAt('player',q.bStall) && w.gold('player') < 500,
			say: 'Your purse is looking thin, friend.',
			stage: 10,
			next: ['sorryWhat','howKnow','noneOfYours']
		},
		takeAHint: {
			who: 'corwin', at: 10, goodbye: true,
			say: 'Suit yourself. If you want to earn, you know where my stall is.'
		},
		sorryWhat: {
			who: 'corwin', once: true,
			player: 'I\'m sorry, what?',
			say: 'I\'m saying you\'ve got coin, and you didn\'t come by a piece of it honestly. I can always tell.',
			next: ['howKnow','noneOfYours']
		},
		howKnow: {
			who: 'corwin',
			player: 'How could you possibly know that?',
			say: [
				'The way you saw through that toll at the lake gate. You knew it was a shakedown and you said so. That\'s what I mean.',
				{ who: 'player', text: 'So the man at the lake gate was yours?' },
				'He was. And I liked how you handled him.',
				{ who: 'player', text: 'You seem to know a lot about money.' },
				'Money is my trade. Help me out and I can add to yours. Interested?'
			],
			then: 'errand'
		},
		noneOfYours: {
			who: 'corwin',
			player: 'My wealth is none of your business.',
			say: 'Oh, but it is, friend. Money is my trade. Want to earn some?',
			then: 'errand'
		},
		errand: {
			who: 'corwin',
			say: [
				{ who: 'player', text: 'What do you have in mind?' },
				'A small job. I need another pair of hands.'
			],
			next: ['whatToDo','nevermind']
		},
		cameRound: {
			who: 'corwin', at: 10, greet: true,
			say: 'Back again? Good. I hoped you would be.',
			next: ['whatToDo','nevermind']
		},
		whatToDo: {
			who: 'corwin',
			player: 'What do I have to do?',
			say: 'Simple. I\'ll draw a crowd. While every eye is on me, you lift Osric\'s ring from his stall and slip it into Dunstan\'s pocket.',
			next: ['whyDunstan','breakTheLaw']
		},
		nevermind: {
			who: 'corwin',
			player: 'No, never mind.',
			say: 'Don\'t waste my time.',
			end: true
		},
		whyDunstan: {
			who: 'corwin',
			player: 'Why plant the ring on Dunstan?',
			say: (w) => [
				'Someone wants Dunstan out of the market for good. That\'s all you need to know.',
				daytime(w) ? 'Tell me when you\'re ready and we\'ll begin.' : 'I\'m at my stall by day. Find me then, if you still want it.'
			],
			stage: 20
		},
		breakTheLaw: {
			who: 'corwin',
			player: 'Frame an honest man? No.',
			say: 'My mistake, then. I don\'t often misjudge a face. Come find me if you change your mind.',
			end: true
		},
		readyWhenYouAre: {
			who: 'corwin', at: 20, greet: true,
			if: (w,q) => daytime(w) && w.isAt('player',q.bStall),
			say: 'Whenever you\'re ready. Say the word.'
		},
		ready: {
			who: 'corwin', at: 20,
			player: 'I\'m ready. Start the show.',
			if: (w,q) => daytime(w) && w.isAt('player',q.bStall),
			say: 'Good. When the crowd gathers, get to Osric\'s stall.',
			stage: 30
		},
		whyUs: {
			who: 'corwin', at: [20,30,40],
			player: 'Why are we doing this to Dunstan?',
			say: 'We\'ve been paid to. Someone wants him gone, and pays well for it.'
		},
		how: {
			who: 'corwin', at: [20,30,40],
			player: 'How am I supposed to do all of this?',
			say: 'Must I draw you a map? Lift the ring from Osric\'s stall while they\'re all watching me, then into Dunstan\'s pocket with it.'
		},
		badLuck: {
			who: 'corwin', at: 50, greet: true,
			say: 'Clean work. The Quiet Hands have had a lean year, but that\'s turning. There\'s more where this came from, if you want it.',
			stage: 100
		}
	}
};

Quest.Data.tavernRoom = {
	title: 'A room at the Drowned Bell',
	summary: 'Maren rents rooms at the inn for 10 coins a night. She shows the guest up, and the room is theirs until morning; then it can be rented again.',
	repeat: true,
	aliases: {
		keeper:		'maren',
		bedroom:	'innBedroom'
	},
	stages: {
		10: {
			objective: 'Follow Maren to your room',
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
			say: 'Welcome to the Drowned Bell. Mind the step.'
		},
		rent: {
			who: 'keeper', at: 0,
			player: (w) => 'I\'d like to rent a room. ('+w.coins(10)+')',
			if: (w) => !innClosed(w) && w.gold('player') >= 10,
			say: 'OK. Follow me.',
			do: (w,q) => w.pay('player',q.keeper,10),
			stage: 10
		},
		rentPoor: {
			who: 'keeper', at: 0,
			player: (w) => 'I\'d like to rent a room. ('+w.coins(10)+')',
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
	grateful: ['giver'],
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
			log: (w,q) => 'I brought '+w.name(q.giver)+' the cinnamon, and was paid '+w.coins(10)+'.',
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
