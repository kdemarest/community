Module.add( 'verbsAct', ()=>{

// The verbs that act in the moment (verbs.js): hands, salt, doors, going, following, talk, trade, fights, and what the game reports.

let { alive, reach, gameReach, neededBy } = VerbChecks;

// A thing passes from one to another, however it came about (given, sold, got): a tome that comes to a worker of its trade goes on
// a plinth where they work (tomes.js).
function handOver(world,thing,from,to) {
	Move.toHands(thing,to);
	if( Tomes.teaches(to,thing) ) Tomes.place(world,to,thing,from);
}
// One followed beyond their settlement, home at once: the sim has no journeys but the player's.
function sendHome(p) {
	if( p.area ) Move.person( p, { area: p.settlement.areaId, at: p.household } );
}
// A new thing, named, carried by holder: its id the stem and the first number free (bought1, bought2...).
function newItem(world,stem,name,holder) {
	let n = 1;
	while( world.find(stem+n) ) n++;
	let item = new Item( stem+n );
	item.name = name;
	world.itemList.push( item );
	Move.toHands(item,holder);
	return item;
}

let VerbsAct = {
	// -- actions --
	give: {
		kind: 'action',
		summary: 'Hand a thing you carry to someone.',
		args: [ { id: 'from', type: 'person' }, { id: 'to', type: 'person' }, { id: 'thing', type: 'thing' } ],
		callers: ['sim','actor','game'],
		actorAs: 'from',
		refuses: [ 'either is dead', 'from and to are the same person', 'from doesn\'t carry the thing', 'a quest still needs the thing (world.qdl)', 'to is out of from\'s reach (inReach)' ],
		check: (world,a,caller) => alive(a.from,'give') || alive(a.to,'take anything') ||
			(a.from === a.to ? a.from.id+' already has it' : null) ||
			(a.thing.holder !== a.from ? a.from.id+' doesn\'t carry '+a.thing.id+(a.thing.holder ? ' ('+a.thing.holder.id+' does)' : '') : null) ||
			neededBy(world,a.thing,caller) ||
			gameReach(world,a.from,a.to,caller),
		run: (world,a,caller) => {
			handOver(world,a.thing,a.from,a.to);
			if( a.from === world.player && !caller.quest && !caller.trade ) Influence.gift(world,a.to.id,a.thing.id);	// outside a quest or a trade, a gift (influence.js)
		}
	},
	// What it does to one is the game's to do and to keep: here it is only recorded (the verb log), as everything done is (plan-abilities.md, g5).
	bestow: {
		kind: 'action',
		summary: 'Put on someone, by words, what a quest\'s abilities give (abilities), by its name there: a blessing, a curse, a cure, a lesson. who null: no one gives it, as when a well is drunk from.',
		args: [ { id: 'who', type: 'giver' }, { id: 'to', type: 'person' }, { id: 'what', type: 'text' }, { id: 'quest', type: 'owner', optional: true } ],
		callers: ['sim'],
		refuses: [ 'either is dead', 'who and to are the same person', 'who is null, and no quest is said', 'its owner (the quest, else who) gives nothing by that name', 'to is out of who\'s reach (inReach)' ],
		check: (world,a) => {
			let owner = a.quest || (a.who ? { id: a.who.id, has: null } : null);	// said by someone, with no quest: their own, and no one has any yet
			if( !owner ) return 'no one gives it, so its quest must be said';
			let gives = owner.has ? owner.has.gives.map( g => g.name ) : [];
			return (a.who ? alive(a.who,'give') : null) || alive(a.to,'be given anything') ||
				(a.who === a.to ? a.to.id+' can\'t give it to themselves' : null) ||
				(gives.includes(a.what) ? null : owner.id+' has no "'+a.what+'" to give by words ('+(gives.length ? 'it gives '+gives.join(', ') : 'it has nothing')+')') ||
				(a.who ? reach(world,a.who,a.to) : null);
		},
		run: () => {}
	},
	pay: {
		kind: 'action',
		summary: 'Give someone salt (money).',
		args: [ { id: 'from', type: 'person' }, { id: 'to', type: 'person' }, { id: 'amount', type: 'amount' } ],
		callers: ['sim','actor'],
		actorAs: 'from',
		refuses: [ 'either is dead', 'from and to are the same person', 'from carries less salt than the amount', 'a quest is under way in which from pays the player, and this is talk, and no trade (world.qdl)', 'to is out of from\'s reach (inReach)' ],
		check: (world,a,caller) => alive(a.from,'pay') || alive(a.to,'be paid') ||
			(a.from === a.to ? 'paying oneself does nothing' : null) ||
			(a.from.salt < a.amount ? a.from.id+' carries '+Canon.salt(a.from.salt)+', not '+Canon.salt(a.amount) : null) ||
			(world.qdl && caller.role === 'actor' && !caller.trade && a.to === world.player ? world.qdl.payers[a.from.id] || null : null) ||	// or they'd be paid twice
			reach(world,a.from,a.to),
		run: (world,a,caller) => {
			Move.salt(a.from,a.to,a.amount);
			if( a.from === world.player && !caller.quest && !caller.trade ) Influence.gift(world,a.to.id,Canon.salt(a.amount));	// outside a quest or a trade (game/enact.js), a gift (influence.js)
		}
	},
	take: {
		kind: 'action',
		summary: 'Pick up a thing no one carries.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thing' } ],
		callers: ['sim','actor','game'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'someone carries the thing (to get it from them, they give it)', 'the thing is a fixture (its item kind isn\'t carried)', 'the thing is out of reach (inReach)' ],
		check: (world,a,caller) => alive(a.who,'take anything') ||
			(a.thing.holder ? a.thing.holder.id+' carries '+a.thing.id+': only they can give it' : null) ||
			(Where.fixture(world,a.thing.kind) ? a.thing.id+' is a '+a.thing.kind+', a fixture: it stands where it is' : null) ||
			gameReach(world,a.who,a.thing,caller),
		run: (world,a) => { Move.toHands(a.thing,a.who); }
	},
	drop: {
		kind: 'action',
		summary: 'Put down a thing you carry, where you stand.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thing' } ],
		callers: ['sim','actor','game'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who doesn\'t carry the thing', 'a quest still needs the thing (world.qdl)' ],
		check: (world,a,caller) => alive(a.who,'drop anything') ||
			(a.thing.holder !== a.who ? a.who.id+' doesn\'t carry '+a.thing.id : null) ||
			neededBy(world,a.thing,caller),
		run: (world,a) => { Move.toGround( a.thing, { area: Where.areaOf(world,a.who), at: Where.placeOf(a.who) } ); }
	},
	goTo: {
		kind: 'action',
		summary: 'Walk to a place, a person or a thing, and stay there, instead of the daily routine, until resume(). A person is followed as they walk; so is a carried thing\'s holder.',
		args: [ { id: 'who', type: 'person' }, { id: 'to', type: 'destination' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who is the player, and the caller isn\'t (the player moves themselves)', 'to is who', 'to is dead', 'to is in another Area (only the player journeys)' ],
		check: (world,a,caller) => alive(a.who,'walk') ||
			(a.who === world.player && !(caller.role === 'actor' && caller.person === world.player.id) ? 'the player moves themselves' : null) ||
			(a.to === a.who ? a.who.id+' is already with themselves' : null) ||
			(a.to.isAlive === false ? a.to.id+' is dead; go to where they lie by place' : null) ||
			(Where.areaOfAny(world,a.to) !== Where.areaOf(world,a.who) ? a.to.id+' is in '+Where.areaOfAny(world,a.to)+', and '+a.who.id+' in '+Where.areaOf(world,a.who)+': only PLAYER journeys' : null),
		run: (world,a) => {
			a.who.destination = a.to;	// a person or thing is followed where they go (Where.target)
			Move.person( a.who, { area: Where.areaOf(world,a.who), at: Where.target(a.to) } );	// there at once: no walking (tw)
		}
	},
	resume: {
		kind: 'action',
		summary: 'Go back to the daily routine after goTo() or follow(); one following the player beyond their settlement goes home.',
		args: [ { id: 'who', type: 'person' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who is already following their routine' ],
		check: (world,a) => alive(a.who) || (a.who.destination || a.who.following ? null : a.who.id+' is already following their routine'),
		run: (world,a) => {
			a.who.destination = null;
			a.who.following = null;
			sendHome(a.who);
		}
	},
	open: {
		kind: 'action',
		summary: 'Open a door, chest or the like.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thing' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'the thing doesn\'t open', 'it is open already', 'the thing is out of reach (inReach)' ],
		check: (world,a) => alive(a.who,'open anything') ||
			(a.thing.isOpen === null ? a.thing.id+' doesn\'t open or close' : a.thing.isOpen ? a.thing.id+' is open already' : null) ||
			reach(world,a.who,a.thing),
		run: (world,a) => {
			a.thing.isOpen = true;
		}
	},
	close: {
		kind: 'action',
		summary: 'Close a door, chest or the like.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thing' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'the thing doesn\'t close', 'it is closed already', 'the thing is out of reach (inReach)' ],
		check: (world,a) => alive(a.who,'close anything') ||
			(a.thing.isOpen === null ? a.thing.id+' doesn\'t open or close' : !a.thing.isOpen ? a.thing.id+' is closed already' : null) ||
			reach(world,a.who,a.thing),
		run: (world,a) => {
			a.thing.isOpen = false;
		}
	},
	persuade: {
		kind: 'action',
		summary: 'Try to talk someone round: the sim rolls, and returns whether it worked. It works (100 - difficulty + 10 x standing) times in 100, where standing is how the target stands toward the player (influence.js: their feeling, and a word from those they trust); others persuade at (100 - difficulty).',
		args: [ { id: 'who', type: 'person' }, { id: 'target', type: 'person' }, { id: 'difficulty', type: 'difficulty' } ],
		returns: 'boolean',
		rolls: true,
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'either is dead', 'who and target are the same person', 'target is out of who\'s reach (inReach)' ],
		check: (world,a) => alive(a.who,'persuade anyone') || alive(a.target,'be persuaded') ||
			(a.who === a.target ? 'persuading oneself does nothing' : null) ||
			reach(world,a.who,a.target),
		run: (world,a) => {
			let isPlayer = a.who === world.player;
			let standing = isPlayer ? Influence.standing(world,a.target.id).total : 0;
			return Math.rng()*100 >= a.difficulty - standing*10;
		}
	},
	meet: {
		kind: 'action',
		summary: 'The player is with someone now: the one they talk with (talk.html, or vox when the player talks to someone). The sim remembers whom, and since when, until they talk with another or travel (world.presence).',
		args: [ { id: 'who', type: 'person' } ],
		callers: ['sim'],
		refuses: [ 'who is the player', 'who is dead', 'who is in another Area than the player' ],
		check: (world,a) => (a.who === world.player ? 'PLAYER is always with themselves' : null) || alive(a.who,'be met') ||
			(world.areaOf(a.who) !== world.currentArea ? a.who.id+' is in '+world.area(world.areaOf(a.who)).name+', not where PLAYER is ('+world.area(world.currentArea).name+')' : null),
		run: (world,a) => {
			if( world.presence && world.presence.with === a.who.id ) return;	// with them already: since when they met
			world.presence = { with: a.who.id, since: world.clock.now };
			PlayerRecord.talkBegins( world, a.who.id );
		}
	},
	follow: {
		kind: 'action',
		summary: 'Go along with the player: where they travel, who goes too, until resume().',
		args: [ { id: 'who', type: 'person' }, { id: 'leader', type: 'person' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'either is dead', 'leader isn\'t the player (only the player is followed, for now)', 'who is the player', 'who isn\'t of the home settlement (for now)', 'who already follows them', 'leader is out of who\'s reach (inReach)' ],
		check: (world,a) => alive(a.who,'go anywhere') || alive(a.leader,'lead') ||
			(a.leader !== world.player ? 'only PLAYER is followed, for now' : null) ||
			(a.who === world.player ? 'PLAYER leads' : null) ||
			(a.who.settlement !== world.home ? a.who.id+' isn\'t of the home settlement: only its people follow, for now' : null) ||
			(a.who.following === a.leader.id ? a.who.id+' already follows '+a.leader.id : null) ||
			reach(world,a.who,a.leader),
		run: (world,a) => {
			a.who.following = a.leader.id;
		}
	},
	// Hirelings (visitors.js; Ken, 16 Dec 2026): 1 salt, until dismissed. Followers are never killed: at no strength
	// left they can't fight for 30 seconds, then mend as anyone does (Plan.md 9e; for when fighting is the sim's).
	hire: {
		kind: 'action',
		summary: 'The player hires a hireling, an adventurer for hire with their Legacy: its price (Hirelings.price, 1 salt), and they follow the player until dismissed. A visiting one becomes one of the home settlement\'s own hirelings from then on.',
		args: [ { id: 'by', type: 'person' }, { id: 'who', type: 'person' } ],
		callers: ['sim','actor'],
		actorAs: 'by',
		refuses: [ 'either is dead', 'by isn\'t the player (only the player hires)', 'who is no hireling', 'who is hired already', 'by carries less than the price', 'who is out of by\'s reach (inReach)' ],
		check: (world,a) => alive(a.by,'hire anyone') || alive(a.who,'be hired') ||
			(a.by !== world.player ? 'only PLAYER hires' : null) ||
			(!a.who.hireling ? a.who.id+' is no hireling' : null) ||
			(a.who.hireling.hired ? a.who.id+' is hired already' : null) ||
			(a.by.salt < Hirelings.price ? a.by.id+' carries '+Canon.salt(a.by.salt)+', and a hireling costs '+Canon.salt(Hirelings.price) : null) ||
			reach(world,a.by,a.who),
		run: (world,a) => {
			Move.salt(a.by,a.who,Hirelings.price);
			Hirelings.hired(world,a.who);
			a.who.following = a.by.id;
		}
	},
	dismiss: {
		kind: 'action',
		summary: 'The player dismisses a hireling they hired: they stop following and go back to their settlement and their day, for hire again.',
		args: [ { id: 'by', type: 'person' }, { id: 'who', type: 'person' } ],
		callers: ['sim','actor'],
		actorAs: 'by',
		refuses: [ 'either is dead', 'by isn\'t the player', 'who isn\'t a hireling the player hired' ],
		check: (world,a) => alive(a.by,'dismiss anyone') || alive(a.who,'be dismissed') ||
			(a.by !== world.player ? 'only PLAYER dismisses a hireling' : null) ||
			(!a.who.hireling || !a.who.hireling.hired ? a.who.id+' isn\'t a hireling PLAYER hired' : null),
		run: (world,a) => {
			a.who.hireling.hired = false;
			a.who.following = null;
			a.who.destination = null;
			sendHome(a.who);
		}
	},
	wait: {
		kind: 'action',
		summary: 'Let time pass, in hours: the player waits, and the world goes on.',
		args: [ { id: 'hours', type: 'hours' } ],
		callers: ['sim','actor'],
		actorAs: false,	// the check reads the caller: only the player waits
		refuses: [ 'an actor other than the player (only the player makes time pass)' ],
		check: (world,a,caller) => caller.role === 'actor' && caller.person !== world.player.id ? 'only PLAYER makes time pass' : null,
		run: (world,a) => {
			world.sim.advance(a.hours);
		}
	},
	travel: {
		kind: 'action',
		summary: 'The player goes to an Area, and those following them go too. The journey takes hours (2 within a largo, 8 to another), unless the game walked it (its clock says the hours). A settlement there is built when first come to.',
		args: [ { id: 'who', type: 'person' }, { id: 'to', type: 'area' } ],
		callers: ['sim','actor','game'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who isn\'t the player (others follow them)', 'who is there already', 'the settlement there isn\'t built and its culture has no kit yet (tools/kit.js needKit writes it)' ],
		check: (world,a) => alive(a.who,'travel') ||
			(a.who !== world.player ? 'only PLAYER travels; others follow them (follow)' : null) ||
			(world.currentArea === a.to.id ? 'already at '+a.to.name : null) ||
			(a.to.settlement && !world.settlementHash[a.to.id] && !Canon.World.kits[a.to.settlement.culture] ? a.to.name+' is held by '+a.to.settlement.culture+', who have no kit yet: tools/kit.js needKit writes it first' : null),
		run: (world,a,caller) => {
			world.sim.travel(a.to.id,caller.role === 'game');	// the game walked it: its clock says the hours (jd2)
		}
	},
	fight: {
		kind: 'action',
		summary: 'Fight a person or a group in your Area; outcome says how it ends (chosen, until the game has combat). Killed, a person is dead (raise() brings them back). Subdued, they are at your mercy from then on: to talk with, or kill (fate says which).',
		args: [ { id: 'who', type: 'person' }, { id: 'target', type: 'opponent' }, { id: 'outcome', type: 'outcome' } ],
		callers: ['sim','actor','game'],
		actorAs: 'who',
		refuses: [ 'either is dead', 'who is the target', 'the target is out of who\'s reach (inReach; a group, in another Area)', 'the target is subdued already, and the outcome isn\'t kill', 'who is subdued' ],
		check: (world,a,caller) => {
			let group = a.target.type === 'group', t = a.target;	// a group: its record (Staging.md)
			let game = caller.role === 'game';	// vox reports a fight that happened: where each stood, was its world's
			return alive(a.who,'fight') || (a.who.subdued ? a.who.id+' is beaten, and can\'t fight' : null) ||
			(group ? (t.fate === 'killed' ? t.what.name+' ('+t.id+') is dead' : null) : alive(t,'be fought')) ||
			(t === a.who ? 'fighting oneself' : null) ||
			(group ? (t.real ? t.id+' is real, and vox\'s to fight' : !game && world.areaOf(a.who) !== t.where.area ? t.what.name+' ('+t.id+') is in '+t.where.area+', not here' : null) : gameReach(world,a.who,t,caller)) ||
			(a.outcome !== 'kill' && Staging.fate(world,t.id) === 'subdued' ? t.id+' is subdued already: at your mercy, to talk with or kill' : null);
		},
		run: (world,a) => Staging.foughtTo( world, a.target, a.outcome, a.who )
	},
	happened: {
		kind: 'action',
		summary: 'What the game says happened there: a death, or a thing made or gone for good, whoever did it, or no one. It is a fact: reach never refuses it. What the dead carried of the sim\'s lies where they fell; a group is killed when none of it is left; a thing destroyed is out of the world, and its fate says so. Of what isn\'t the sim\'s own (no uid), nothing changes here.',
		args: [ { id: 'report', type: 'report' } ],
		callers: ['game'],
		refuses: [ 'a field missing, or one too many', 'a word that isn\'t kill, make or destroy', 'a uid the sim doesn\'t know, or one only promised yet', 'one dead or gone already', 'the player\'s own death', 'a thing killed, or a person or group destroyed', 'a thing made that has a uid', 'left for one of no group, or none for one of a group', 'a time after the clock' ],
		check: (world,a) => Reports.refusal( world, a.report ),
		run: (world,a) => Reports.happen( world, a.report )
	},
	raise: {
		kind: 'action',
		summary: 'Bring someone dead back to life, with their household, work, kin and mind (Ken, 12 Dec 2026: "we might raise them at any moment!").',
		args: [ { id: 'who', type: 'person' } ],
		callers: ['sim'],
		refuses: [ 'who isn\'t dead' ],
		check: (world,a) => a.who.isAlive ? a.who.id+' isn\'t dead' : null,
		run: (world,a) => {
			world.raise(a.who.id);
		}
	},
	acquire: {
		kind: 'action',
		summary: 'Get a thing someone has, by a way done rather than said (buy, bribe, steal, force...): it works, as chosen (Ken, 12 Dec 2026, d1). Its holder hands it over.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thing' }, { id: 'how', type: 'way' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who has it already', 'no one has it (take it)', 'a quest still needs it (world.qdl)', 'its holder is dead', 'it is out of who\'s reach (inReach)' ],
		check: (world,a,caller) => alive(a.who,'get anything') ||
			(a.thing.holder === a.who ? a.who.id+' has '+a.thing.id+' already' : null) ||
			(!a.thing.holder ? 'no one has '+a.thing.id+': take it' : null) ||
			neededBy(world,a.thing,caller) ||
			(a.thing.holder ? alive(a.thing.holder,'hand it over') || reach(world,a.who,a.thing.holder) : reach(world,a.who,a.thing)),
		run: (world,a) => { handOver(world,a.thing,a.thing.holder,a.who); }
	},
	trade: {
		kind: 'action',
		summary: 'A trade agreed: who buys something partner makes for the price (it is made), or sells with a thing they carry for it. No gift: salt and thing change hands.',
		args: [ { id: 'who', type: 'person' }, { id: 'partner', type: 'person' }, { id: 'price', type: 'price' }, { id: 'buy', type: 'text', optional: true }, { id: 'sell', type: 'thing', optional: true } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'either is dead', 'who trades with themselves', 'neither or both of buy and sell', 'the buyer carries less salt than the price', 'who doesn\'t carry what they sell', 'a quest still needs what they sell (world.qdl)', 'partner is out of who\'s reach (inReach)' ],
		check: (world,a,caller) => alive(a.who,'trade') || alive(a.partner,'trade') ||
			(a.who === a.partner ? 'trading with oneself' : null) ||
			(!a.buy === !a.sell ? 'a trade buys (buy: what) or sells (sell: a thing carried): one of them' : null) ||
			(a.buy && a.who.salt < a.price ? a.who.id+' carries '+Canon.salt(a.who.salt)+', not '+Canon.salt(a.price) : null) ||
			(a.sell && a.sell.holder !== a.who ? a.who.id+' doesn\'t carry '+a.sell.id : null) ||
			(a.sell ? neededBy(world,a.sell,caller) : null) ||
			(a.sell && a.partner.salt < a.price ? a.partner.id+' carries '+Canon.salt(a.partner.salt)+', not '+Canon.salt(a.price) : null) ||
			reach(world,a.who,a.partner),
		run: (world,a) => {
			let [buyer,seller] = a.buy ? [a.who,a.partner] : [a.partner,a.who];
			Move.salt(buyer,seller,a.price);
			handOver( world, a.sell || newItem(world,'bought',a.buy,seller), seller, buyer );
			if( a.who === world.player ) Visitors.traded(world,a.partner);	// a trader stays on a while after trading with the player (visitors.js)
			if( a.partner === world.player ) Visitors.traded(world,a.who);
		}
	}
};

return { VerbsAct };

});
