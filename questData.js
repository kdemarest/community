Module.add( 'questData', ()=>{

// community's quests, in the runtime's shape (quest.js; the shape in verbs.d.ts). These are Ken's 2020
// quests (the old Quest.Data, and the July 2020 Fetch), translated (Plan.md, phase 3). The people and
// places were once Skyrim's; Ken had them renamed (5 Dec 2026), and they were rewritten for Lanternfall,
// the town of this game (canonData.js), the same day. The test cast is placeQuestTestCast's (world.js). vox's own quests will be original (NPC Minds.md, d3). tools/quests.js plays each one through.
//
// The order matters only for greetings: of the quests under way, the first one's greeting is said.

// Jarosz's scam runs by day (8 in the morning to 8 at night).
/** @param {World} w */
let daytime = w => w.time().hour >= 8 && w.time().hour < 20;

// The inn has no rooms to rent once Jagna has turned to the Lampwardens' business.
/** @param {World} w */
let innClosed = w => {
	let stage = w.quest('theKeepersSecret').stage;	// null until the quest starts
	return stage !== null && stage >= 10;
};

Quest.Data.theKeepersSecret = {
	title: 'The Keeper\'s Secret',
	activities: ['persuade','find','solve','carry','standing'],
	grateful: ['jagna','lutobor'],	// whom it helps: they like the player better when it completes (influence.js)
	summary: 'Someone took the Founder\'s Lamp from the old Ezkarran waystation on the Moonroad before the player could. It was Jagna, who keeps the Pod Stropnikiem: she gives it back, tells the player she is a Lampwarden, of an order older than Lanternfall sworn to keep the Jaśnica alight, and sends them to find Lutobor, the last of the old wardens, who hides somewhere in town.',
	aliases: {
		jagna:	'jagna',
		jarosz:	'jarosz',
		lutobor:		'lutobor',
		bedroom:	'innBedroom',
		delroom:	'jagnasRoom',
		door:		'jagnasRoomDoor',
		lamp:		'foundersLamp',
		wardrobe:	'jagnasWardrobe',
		bladeRoom:	'hiddenRoom'
	},
	stages: {
		0: {
			log: 'Somebody got to the Founder\'s Lamp before me. Whoever it was left word: ask at the Pod Stropnikiem for the room under the roof-tree.',
			objective: 'Ask for the room under the roof-tree at the Pod Stropnikiem',
			marker: 'jagna'	// she got to the lamp first: it starts in her hands (world.js)
		},
		10: {
			objective: 'Enter the room',
			marker: 'bedroom',
			do: (w,q) => w.goTo(q.jagna,q.bedroom)
		},
		20: {
			when: (w,q) => q.stage >= 10 && w.isAt(q.jagna,q.bedroom) && w.isAt('player',q.bedroom),
			objective: 'Follow Jagna',
			marker: 'delroom',
			do: (w,q) => {
				w.say(q.jagna,'So you\'re the one who went out along the Moonroad. I\'ve heard a good deal about you.','player');
				w.say(q.jagna,'I think you\'re looking for this.','player');
				w.give(q.jagna,'player',q.lamp);
				w.say(q.jagna,'We need to talk. Follow me.','player');
				w.goTo(q.jagna,q.delroom);
			}
		},
		30: {
			when: (w,q) => q.stage >= 20 && w.isAt(q.jagna,q.delroom) && w.isAt('player',q.delroom),
			objective: 'Close the door',
			marker: 'door',
			do: (w,q) => {
				if( w.isOpen(q.door) ) w.say(q.jagna,'Close the door.','player');
			}
		},
		40: {
			when: (w,q) => q.stage >= 30 && !w.isOpen(q.door),
			objective: 'Follow Jagna',
			marker: 'bladeRoom',
			do: (w,q) => {
				w.say(q.jagna,'Now we can talk.','player');
				w.open(q.jagna,q.wardrobe);	// the hidden room is behind it
				w.goTo(q.jagna,q.bladeRoom);
			}
		},
		50: {
			when: (w,q) => q.stage >= 40 && w.isAt(q.jagna,q.bladeRoom) && w.isAt('player',q.bladeRoom),
			log: 'Jagna is a Lampwarden, of an order sworn to keep the Jaśnica alight. She wants me to find Lutobor, the last of the old wardens, who hides somewhere in Lanternfall.',
			objective: 'Find Lutobor',
			marker: 'lutobor',
			do: (w,q) => {
				w.say(q.jagna,'The seers swear the Jaśnica is dimmer every Dark, and the Council forbids anyone to measure it. If they\'re right, we need Lutobor.','player');
				w.say('player','So what now?',q.jagna);
				w.say(q.jagna,'Go find Lutobor.','player');
				w.resume(q.jagna);
			}
		},
		60: {
			log: 'Jarosz told me where Lutobor hides: by the Gorzka, under the quern-house.',
			objective: 'Find Lutobor by the Gorzka',
			marker: 'lutobor'
		},
		100: {
			log: 'I found Lutobor.',
			complete: true
		}
	},
	topics: {
		bellRoom: {
			who: 'jagna', at: 0,
			player: (w) => 'I\'d like the room under the roof-tree. ('+w.measure(10)+')',
			if: (w) => w.salt('player') >= 10,
			say: 'The room under the roof-tree? No one\'s asked for that in years. Take the one at the end of the hall, then. Make yourself at home.',
			do: (w,q) => w.pay('player',q.jagna,10),
			stage: 10
		},
		getToIt: {
			who: 'jagna', at: [50,60], greet: true,
			say: 'Have you found Lutobor yet? Get to it!'
		},
		destiny: {
			who: 'jagna', at: [50,60], goodbye: true,
			say: 'You\'ll be back. Once you\'ve held that lamp, it doesn\'t let go of you.'
		},
		foundMe: {
			who: 'lutobor', at: [50,60], greet: true,
			say: 'You found me!',
			stage: 100
		},
		wellDone: {
			who: 'jagna', at: 100, greet: true,
			say: 'Well done. I\'m glad you found Lutobor.'
		},
		askJarosz: {
			who: 'jarosz', at: 50,
			player: 'I\'m looking for an old man who doesn\'t want to be found.',
			then: (w) => w.quest('aRingInTheWrongPocket').status === 'complete' ? 'reveal' : 'business'
		},
		business: {
			who: 'jarosz',
			say: [
				'Free answers, is it? Help me with my business first.',
				'Besides, your purse looks thin from here.'
			],
			next: ['persuade','justInfo']
		},
		persuade: {
			who: 'jarosz', once: true,
			player: 'If the sun goes out, there\'s no business for anyone. (Persuade)',
			then: (w,q) => w.persuade('player',q.jarosz,50) ? 'persuaded' : 'notPersuaded'
		},
		persuaded: {
			who: 'jarosz',
			say: 'Hm. Dark lanes are bad for my trade too.',
			then: 'reveal'
		},
		notPersuaded: {
			who: 'jarosz',
			say: 'Nice try. My business comes first.',
			do: (w) => {
				let chance = w.quest('aRingInTheWrongPocket');
				if( chance.status === 'running' && chance.stage !== null && chance.stage < 10 ) w.setStage('aRingInTheWrongPocket',10);
			}
		},
		justInfo: {
			who: 'jarosz',
			player: 'Hold on - I just wanted some information.',
			say: 'And I\'m busy. One hand washes the other; that\'s how it goes here.',
			next: ['persuade','justInfo']
		},
		reveal: {
			who: 'jarosz',
			say: 'I know your man. He\'s down by the Gorzka, under the quern-house, paying us well so nobody knows it.',
			stage: 60
		}
	}
};

Quest.Data.aRingInTheWrongPocket = {
	title: 'A Ring in the Wrong Pocket',
	activities: ['sneak','carry','persuade','choose'],
	grateful: ['jarosz'],
	summary: 'Jarosz, of the Quiet Hands, a ring of thieves, recruits the player in the market: steal Dobromir\'s ring from his stall while Jarosz draws a crowd, and plant it on Sambor, whom a client wants put out of business.',
	aliases: {
		jarosz:	'jarosz',
		bStall:		'jaroszStall',
		dobromir:		'dobromir',
		mStall:		'mStall',
		sambor:	'sambor',
		ring:		'dobromirRing'
	},
	stages: {
		0: {
			// He keeps his stall in the market. Until packages (Plan.md, phase 4) give him hours, he
			// stays there day and night.
			do: (w,q) => w.goTo(q.jarosz,q.bStall)
		},
		10: {
			objective: 'Listen to Jarosz\'s scheme',
			marker: 'jarosz'
		},
		20: {
			objective: 'Meet Jarosz in the market during the day',
			marker: 'bStall'
		},
		30: {
			objective: 'Steal Dobromir\'s ring',
			marker: 'ring',
			do: (w,q) => {
				w.say(q.jarosz,'Gather round, everyone!');
				w.say(q.jarosz,'Some of you won\'t believe what I have here, but one sip of water steeped under the Jaśnica itself and you\'ll swear by it.');
				w.say(q.dobromir,'Is this another swindle like last Dark?');
			}
		},
		40: {
			when: (w,q) => q.stage >= 30 && w.has('player',q.ring),
			objective: 'Plant Dobromir\'s ring on Sambor',
			marker: 'sambor'
		},
		50: {
			when: (w,q) => q.stage >= 30 && w.has(q.sambor,q.ring),
			objective: 'Speak to Jarosz',
			marker: 'jarosz'
		},
		100: {
			log: 'I helped Jarosz frame Sambor. He says there\'s more work if I want it.',
			complete: true
		}
	},
	topics: {
		heavyPurse: {
			who: 'jarosz', at: 0, greet: true,
			if: (w,q) => daytime(w) && w.isAt('player',q.bStall) && w.salt('player') >= 500,
			say: 'That\'s a heavy purse for someone with such soft hands.',
			stage: 10,
			next: ['sorryWhat','howKnow','noneOfYours']
		},
		lightPurse: {
			who: 'jarosz', at: 0, greet: true,
			if: (w,q) => daytime(w) && w.isAt('player',q.bStall) && w.salt('player') < 500,
			say: 'Your purse is looking thin, friend.',
			stage: 10,
			next: ['sorryWhat','howKnow','noneOfYours']
		},
		takeAHint: {
			who: 'jarosz', at: 10, goodbye: true,
			say: 'Suit yourself. If you want to earn, you know where my stall is.'
		},
		sorryWhat: {
			who: 'jarosz', once: true,
			player: 'I\'m sorry, what?',
			say: 'I\'m saying you\'ve got salt, and you didn\'t come by a grain of it honestly. I can always tell.',
			next: ['howKnow','noneOfYours']
		},
		howKnow: {
			who: 'jarosz',
			player: 'How could you possibly know that?',
			say: [
				'The way you saw through that toll at the Hearth Gate. You knew it was a shakedown and you said so. That\'s what I mean.',
				{ who: 'player', text: 'So the man at the gate was yours?' },
				'He was. And I liked how you handled him.',
				{ who: 'player', text: 'You seem to know a lot about money.' },
				'Salt is my trade. Help me out and I can add to yours. Interested?'
			],
			then: 'errand'
		},
		noneOfYours: {
			who: 'jarosz',
			player: 'My wealth is none of your business.',
			say: 'Oh, but it is, friend. Salt is my trade. Want to earn some?',
			then: 'errand'
		},
		errand: {
			who: 'jarosz',
			say: [
				{ who: 'player', text: 'What do you have in mind?' },
				'A small job. I need another pair of hands.'
			],
			next: ['whatToDo','nevermind']
		},
		cameRound: {
			who: 'jarosz', at: 10, greet: true,
			say: 'Back again? Good. I hoped you would be.',
			next: ['whatToDo','nevermind']
		},
		whatToDo: {
			who: 'jarosz',
			player: 'What do I have to do?',
			say: 'Simple. I\'ll draw a crowd. While every eye is on me, you lift Dobromir\'s ring from his stall and slip it into Sambor\'s pocket.',
			next: ['whySambor','breakTheLaw']
		},
		nevermind: {
			who: 'jarosz',
			player: 'No, never mind.',
			say: 'Don\'t waste my time.',
			end: true
		},
		whySambor: {
			who: 'jarosz',
			player: 'Why plant the ring on Sambor?',
			say: (w) => [
				'Someone wants Sambor out of the market for good. That\'s all you need to know.',
				daytime(w) ? 'Tell me when you\'re ready and we\'ll begin.' : 'I\'m at my stall by day. Find me then, if you still want it.'
			],
			stage: 20
		},
		breakTheLaw: {
			who: 'jarosz',
			player: 'Frame an honest man? No.',
			say: 'My mistake, then. I don\'t often misjudge a face. Come find me if you change your mind.',
			end: true
		},
		readyWhenYouAre: {
			who: 'jarosz', at: 20, greet: true,
			if: (w,q) => daytime(w) && w.isAt('player',q.bStall),
			say: 'Whenever you\'re ready. Say the word.'
		},
		ready: {
			who: 'jarosz', at: 20,
			player: 'I\'m ready. Start the show.',
			if: (w,q) => daytime(w) && w.isAt('player',q.bStall),
			say: 'Good. When the crowd gathers, get to Dobromir\'s stall.',
			stage: 30
		},
		whyUs: {
			who: 'jarosz', at: [20,30,40],
			player: 'Why are we doing this to Sambor?',
			say: 'We\'ve been paid to. Someone wants him gone, and pays well for it.'
		},
		how: {
			who: 'jarosz', at: [20,30,40],
			player: 'How am I supposed to do all of this?',
			say: 'Must I draw you a map? Lift the ring from Dobromir\'s stall while they\'re all watching me, then into Sambor\'s pocket with it.'
		},
		badLuck: {
			who: 'jarosz', at: 50, greet: true,
			say: 'Clean work. The Quiet Hands have had a lean Dark, but that\'s turning. There\'s more where this came from, if you want it.',
			stage: 100
		}
	}
};

Quest.Data.tavernRoom = {
	title: 'A room at the Pod Stropnikiem',
	activities: ['trade'],
	summary: 'Jagna rents rooms at the inn for 10 measures of salt a night. She shows the guest up, and the room is theirs until morning; then it can be rented again.',
	repeat: true,
	aliases: {
		keeper:		'jagna',
		bedroom:	'innBedroom'
	},
	stages: {
		10: {
			objective: 'Follow Jagna to your room',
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
			say: 'Welcome to the Pod Stropnikiem. Mind the beam.'
		},
		rent: {
			who: 'keeper', at: 0,
			player: (w) => 'I\'d like to rent a room. ('+w.measure(10)+')',
			if: (w) => !innClosed(w) && w.salt('player') >= 10,
			say: 'OK. Follow me.',
			do: (w,q) => w.pay('player',q.keeper,10),
			stage: 10
		},
		rentPoor: {
			who: 'keeper', at: 0,
			player: (w) => 'I\'d like to rent a room. ('+w.measure(10)+')',
			if: (w) => !innClosed(w) && w.salt('player') < 10,
			say: 'Come back when you have more salt.'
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

// The July 2020 Fetch, the first quest that ran (it fetched smoked eel then): someone wants smoked eel
// for their pantry, and someone who deals in food has it.
let foodJobList = ['grocer','food trader','farmer','farm hand','fisher','hunter'];
Quest.Data.fetchEel = {
	title: 'Smoked eel for the pantry',
	activities: ['carry','trade'],
	grateful: ['giver'],
	summary: 'Someone in town wants smoked eel for their pantry, and asks the player to fetch it from someone who deals in food.',
	makes: ['smokedEel'],
	aliases: {
		giver:	{ person: (w,id) => w.age(id) >= 18 && w.salt(id) >= 10 && !foodJobList.includes(w.job(id)) },
		seller:	{ person: [
			(w,id) => w.job(id) === 'grocer',
			(w,id) => w.job(id) === 'food trader',
			(w,id) => foodJobList.includes(w.job(id))
		]}
	},
	stages: {
		0: {
			do: (w,q) => w.make('smokedEel',q.seller)
		},
		10: {
			log: (w,q) => w.name(q.giver)+' wants smoked eel for their pantry.',
			objective: (w,q) => 'Get smoked eel from '+w.name(q.seller),
			marker: 'seller'
		},
		20: {
			when: (w,q) => q.stage >= 10 && w.has('player','smokedEel'),
			objective: (w,q) => 'Bring the smoked eel to '+w.name(q.giver),
			marker: 'giver'
		},
		100: {
			log: (w,q) => 'I brought '+w.name(q.giver)+' the smoked eel, and was paid '+w.measure(10)+'.',
			complete: true
		}
	},
	topics: {
		cooking: {
			who: 'giver', at: 0,
			player: 'Do you enjoy cooking?',
			say: 'Yes! I need some smoked eel for my pantry. Can you get it?',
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
			say: (w,q) => 'Do you have that smoked eel from '+w.name(q.seller)+' yet?'
		},
		askSeller: {
			who: 'seller', at: 10,
			player: (w,q) => w.name(q.giver)+' would like some smoked eel.',
			if: (w,q) => w.has(q.seller,'smokedEel'),
			say: 'Oh, yes I do. Here you go!',
			do: (w,q) => w.give(q.seller,'player','smokedEel')
		},
		haveIt: {
			who: 'giver', at: 20,
			player: 'I have the smoked eel for you.',
			if: (w,q) => w.has('player','smokedEel'),
			say: [ 'Oh, thank you so much!', 'Here is some salt for it.' ],
			do: (w,q) => {
				w.give('player',q.giver,'smokedEel');
				w.pay(q.giver,'player',10);
			},
			stage: 100
		},
		thanks: {
			who: 'giver', at: 100, greet: true,
			say: 'Thank you again for the eel.'
		}
	}
};

// Small talk anyone makes (the old aboutMe and aboutJob, d2 of NPC Minds.md): last, so a quest's
// greeting comes first.
/** @param {World} w @param {TopicView} q */
let grownUp = (w,q) => w.age(q.speaker) >= 18;
Quest.Data.smallTalk = {
	title: 'Small talk',
	activities: ['persuade'],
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
