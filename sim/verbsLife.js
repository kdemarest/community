Module.add( 'verbsLife', ()=>{

// The verbs that change a life (verbs.js): what someone feels and thinks, their job, office, marriage, habits, guild and home, and
// the player's Legacies. The deeds a quest may need someone brought round to do are among them (QuestTypes.deeds; Ken, 15 Dec 2026).

let { alive } = VerbChecks;

// What is wrong with changing a fear (changeMind), or null: one at most, of the fears the world knows (MindTables.fears).
function fearProblem(a) {
	let has = a.who.mind.fear;
	if( a.remove && a.remove !== has ) return a.who.id+(has ? ' fears '+has+', not '+a.remove : ' fears nothing');
	if( a.add && !MindTables.fears.includes(a.add) ) return 'a fear is one the world knows: '+MindTables.fears.join(', ')+'; not "'+a.add+'"';
	if( a.add && has && !a.remove ) return a.who.id+' fears '+has+' already (one fear at most): remove it too';
	return null;
}
// The topic of one of a person's opinions, named by its topic or as it is shown, "topic: stance" (changeMind); null for none.
function opinionTopic(p,named) {
	if( named in p.mind.opinions ) return named;
	let topic = named.split(': ')[0];
	return topic in p.mind.opinions && named === topic+': '+p.mind.opinions[topic] ? topic : null;
}
// The settlement a home is in.
function homeSettlement(world,home) {
	let c = world.settlements.find( x => x.householdList.find( h => h === home ) );
	if( !c ) throw new Error( 'Verbs: the home '+home.id+' is in no settlement' );
	return c;
}
// A person leaves their settlement for another (moveIn): its people's list, its workplace for their job, its map.
function moveSettlement(world,p,there,job) {
	p.settlement.personList.remove( x => x === p );
	p.workAt(null);
	p.settlement = there;
	there.personList.add(p);
	p.following = null;
	p.area = null;
	p.destination = null;
	world.changeJob(p,job);
}
// A person moves from their home to another (the verbs marry and moveIn); both homes keep their ids.
function moveHome(p,home) {
	if( p.household ) p.household.remove(p);
	home.freezeId();
	home.add(p);
}

let VerbsLife = {
	// The deeds a quest may need someone brought round to do (QuestTypes.deeds; Ken, 15 Dec 2026: "fix so those verbs
	// are supported"): a change of feeling, of mind, of job, of office, of household and of home.
	feel: {
		kind: 'action',
		summary: 'Change how you feel about someone, with why: forgive (up), make peace (up), take a side (up for one, down for the other), fall out (down). by is the change, from '+Mind.feelings.least+' to '+Mind.feelings.most+'.',
		args: [ { id: 'who', type: 'person' }, { id: 'about', type: 'person' }, { id: 'by', type: 'delta' }, { id: 'why', type: 'text' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'about is who', 'who is the player (the player\'s feelings are their own)' ],
		check: (world,a) => alive(a.who,'feel anything') || (a.about === a.who ? 'feeling about oneself isn\'t a feeling about someone' : null) ||
			(a.who === world.player ? 'PLAYER\'s feelings are their own' : null),
		run: (world,a) => { a.who.mind.feel(a.about.id,a.by,a.why); }
	},
	changeMind: {
		kind: 'action',
		summary: 'Change your own mind: add or drop an opinion (add "topic: stance"; remove the topic, or the opinion as it stands), a goal or a limit (what you won\'t do), its words as they are; or your fear: overcome it (remove it), or come to fear something (one of the fears the world knows; one at most).',
		args: [ { id: 'who', type: 'person' }, { id: 'part', type: 'mindPart' }, { id: 'add', type: 'text', optional: true }, { id: 'remove', type: 'text', optional: true } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead, or the player', 'neither add nor remove', 'an opinion added without "topic: stance"', 'removing what isn\'t there' ],
		check: (world,a) => alive(a.who,'change their mind') || (a.who === world.player ? 'PLAYER\'s mind is their own' : null) ||
			(!a.add && !a.remove ? 'say what to add, what to remove, or both' : null) ||
			(a.part === 'opinions' && a.add && !/^[^:]+: \S/.test(a.add) ? 'an opinion is added as "topic: stance", not "'+a.add+'"' : null) ||
			(a.part === 'fear' ? fearProblem(a) : null) ||
			(a.part !== 'fear' && a.remove && !(a.part === 'opinions' ? opinionTopic(a.who,a.remove) : a.who.mind[a.part].includes(a.remove)) ?
				a.who.id+' has no '+(a.part === 'opinions' ? 'opinion on' : a.part.slice(0,-1))+' "'+a.remove+'" (theirs: '+(a.part === 'opinions' ? Object.keys(a.who.mind.opinions) : a.who.mind[a.part]).join('; ')+')' : null),
		run: (world,a) => {
			let m = a.who.mind;
			if( a.part === 'fear' ) { m.write( 'fear', a.add || null, 'verb' ); return; }
			if( a.part === 'opinions' ) {
				let o = Object.assign( {}, m.opinions );
				if( a.remove ) delete o[opinionTopic(a.who,a.remove)];
				if( a.add ) { let i = a.add.indexOf(': '); o[a.add.slice(0,i)] = a.add.slice(i+2); }
				m.write( 'opinions', o, 'verb' );
				return;
			}
			let list = m[a.part].filter( x => x !== a.remove );
			if( a.add && !list.includes(a.add) ) list.push(a.add);
			m.write( a.part, list, 'verb' );
		}
	},
	takeUpJob: {
		kind: 'action',
		summary: 'Take up a job, giving up the one you had, at the workplace for it in your settlement; your day follows the new job.',
		args: [ { id: 'who', type: 'person' }, { id: 'job', type: 'job' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead, the player or a child', 'a child\'s job', 'it is their job already', 'their settlement has no workplace for it' ],
		check: (world,a) => alive(a.who,'work') || (a.who === world.player ? 'PLAYER has no job in the sim' : null) ||
			(a.who.isMinor || a.job.isChild ? 'children don\'t take up jobs' : null) ||
			(a.who.jobType === a.job ? a.who.id+' is a '+a.job.id+' already' : null) ||
			(!a.who.settlement.venueList.find( v => v.type === a.job.venueType ) ? a.who.id+'\'s settlement has no '+a.job.venueType.id+' to be a '+a.job.id+' at' : null),
		run: (world,a) => {
			world.changeJob(a.who,a.job);
		}
	},
	appoint: {
		kind: 'action',
		summary: 'Name someone to an office of the town: they hold it from now on, in place of whoever held it. by is who names them; how one comes to the office is the town\'s (its offices\' how).',
		args: [ { id: 'by', type: 'person' }, { id: 'who', type: 'person' }, { id: 'office', type: 'office' } ],
		callers: ['sim','actor'],
		actorAs: 'by',
		refuses: [ 'by or who is dead', 'who holds it already', 'who is a child' ],
		check: (world,a) => alive(a.by,'name anyone') || alive(a.who,'hold an office') ||
			(world.officeHolder(a.office) === a.who.id ? a.who.id+' holds '+a.office+' already' : null) ||
			(a.who.isMinor ? a.who.id+' is a child' : null),
		run: (world,a) => {
			world.officeHash[a.office] = a.who.id;
		}
	},
	marry: {
		kind: 'action',
		summary: 'Marry someone: to moves into who\'s home.',
		args: [ { id: 'who', type: 'person' }, { id: 'to', type: 'person' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'either is dead, or the player (who has no home in the sim yet)', 'either is under the marrying age', 'either is married (a widow or widower may marry again)', 'they are kin', 'they live in different settlements' ],
		check: (world,a) => alive(a.who,'marry') || alive(a.to,'marry') ||
			(a.who === world.player || a.to === world.player ? 'PLAYER has no home in the sim to marry into, yet' : null) ||
			(a.who === a.to ? 'marrying oneself isn\'t a marriage' : null) ||
			([a.who,a.to].find( p => p.age < p.culture.marryingAge ) ? [a.who,a.to].find( p => p.age < p.culture.marryingAge ).id+' is under the marrying age' : null) ||
			([a.who,a.to].find( p => p.spouse && p.spouse.isAlive ) ? [a.who,a.to].find( p => p.spouse && p.spouse.isAlive ).id+' is married' : null) ||
			(a.who.mother === a.to || a.to.mother === a.who || a.who.father === a.to || a.to.father === a.who || a.who.isSiblingOf(a.to) ? 'they are kin' : null) ||
			(a.who.settlement !== a.to.settlement ? 'they live in different settlements' : null),
		run: (world,a) => {
			[a.who,a.to].forEach( p => p.unwed() );	// a widow's or widower's late spouse: a marriage ended by death (fathers are kept apart: Person.father)
			a.who.spouse = a.to;
			if( a.to.household !== a.who.household ) moveHome(a.to,a.who.household);
		}
	},
	separate: {
		kind: 'action',
		summary: 'End your marriage: you are no longer married. Where each lives is theirs to change (moveIn); children keep their parents.',
		args: [ { id: 'who', type: 'person' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'who isn\'t married (a late spouse\'s death ended it already)' ],
		check: (world,a) => alive(a.who,'end a marriage') || (!a.who.spouse || !a.who.spouse.isAlive ? a.who.id+' isn\'t married' : null),
		run: (world,a) => {
			a.who.unwed();
		}
	},
	takeUpHabit: {
		kind: 'action',
		summary: 'Take up a habit: drinking, praying, visiting kin, shopping, playing, begging. It fills the hours you took your ease.',
		args: [ { id: 'who', type: 'person' }, { id: 'habit', type: 'habit' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead, or the player', 'they have taken it up already' ],
		check: (world,a) => alive(a.who,'take up anything') || (a.who === world.player ? 'PLAYER\'s days are their own' : null) ||
			(a.who.habits.takenUp.includes(a.habit) ? a.who.id+' has taken up '+a.habit+' already' : null),
		run: (world,a) => {
			a.who.habits = { givenUp: a.who.habits.givenUp.filter( x => x !== a.habit ), takenUp: [ a.habit, ...a.who.habits.takenUp ] };
		}
	},
	giveUpHabit: {
		kind: 'action',
		summary: 'Give up a habit: drinking, praying, visiting kin, shopping, playing, begging. Those hours you take your ease at home instead.',
		args: [ { id: 'who', type: 'person' }, { id: 'habit', type: 'habit' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead, or the player', 'they have given it up already' ],
		check: (world,a) => alive(a.who,'give up anything') || (a.who === world.player ? 'PLAYER\'s days are their own' : null) ||
			(a.who.habits.givenUp.includes(a.habit) ? a.who.id+' has given up '+a.habit+' already' : null),
		run: (world,a) => {
			a.who.habits = { givenUp: [ a.habit, ...a.who.habits.givenUp ], takenUp: a.who.habits.takenUp.filter( x => x !== a.habit ) };
		}
	},
	joinGuild: {
		kind: 'action',
		summary: 'Join a guild of the world: you are its member from now on.',
		args: [ { id: 'who', type: 'person' }, { id: 'guild', type: 'guild' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'they belong to it already' ],
		check: (world,a) => alive(a.who,'join anything') || ((world.guildHash[a.guild.id] || []).includes(a.who.id) ? a.who.id+' belongs to '+a.guild.name+' already' : null),
		run: (world,a) => {
			world.guildHash[a.guild.id] = [ ...(world.guildHash[a.guild.id] || []), a.who.id ];	// its first member: a list begun
		}
	},
	leaveGuild: {
		kind: 'action',
		summary: 'Leave a guild you belong to, or be put out of it.',
		args: [ { id: 'who', type: 'person' }, { id: 'guild', type: 'guild' } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'they don\'t belong to it' ],
		check: (world,a) => alive(a.who,'leave anything') || (!(world.guildHash[a.guild.id] || []).includes(a.who.id) ? a.who.id+' doesn\'t belong to '+a.guild.name : null),
		run: (world,a) => {
			world.guildHash[a.guild.id] = world.guildHash[a.guild.id].filter( id => id !== a.who.id );
		}
	},
	moveIn: {
		kind: 'action',
		summary: 'Move into another home: come home, move in with someone, leave your family\'s house; or leave for another settlement, to live in a home there. One who moves to another settlement works there: their job, if it has a workplace for it, or job.',
		args: [ { id: 'who', type: 'person' }, { id: 'home', type: 'household' }, { id: 'job', type: 'job', optional: true } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead, or the player', 'it is their home already', 'another settlement with no workplace for their job, and no job given that it has', 'a child moving alone to another settlement' ],
		check: (world,a) => {
			if( alive(a.who,'move') ) return alive(a.who,'move');
			if( a.who === world.player ) return 'PLAYER has no home in the sim yet';
			if( a.who.household === a.home ) return a.home.id+' is '+a.who.id+'\'s home already';
			let there = homeSettlement(world,a.home);
			if( there === a.who.settlement ) return a.job ? 'a job is given only for a move to another settlement: takeUpJob changes it here' : null;
			if( a.who.isMinor ) return a.who.id+' is a child: a child moves with a grown-up, not alone';
			let job = a.job || a.who.jobType;
			return there.venueList.find( v => v.type === job.venueType ) ? null : a.home.id+'\'s settlement has no '+job.venueType.id+' for a '+job.id+': give a job it has work for';
		},
		run: (world,a) => {
			let there = homeSettlement(world,a.home);
			let away = there !== a.who.settlement;
			if( away ) moveSettlement(world,a.who,there,a.job || a.who.jobType);
			moveHome(a.who,a.home);
			if( away ) a.who.at = a.home;	// at their new home; their routine takes them from there
		}
	},
	gainLegacy: {
		kind: 'action',
		summary: 'The player takes up a Legacy, at its first level.',
		args: [ { id: 'who', type: 'person' }, { id: 'legacy', type: 'legacy' } ],
		callers: ['sim'],
		refuses: [ 'who isn\'t the player (only the player has Legacies, for now)', 'they have it already' ],
		check: (world,a) => (a.who !== world.player ? 'only PLAYER has Legacies, for now' : null) ||
			(world.playerRecord.legacies[a.legacy] ? 'PLAYER is already '+a.legacy+' (level '+world.playerRecord.legacies[a.legacy]+')' : null),
		run: (world,a) => {
			PlayerRecord.legacy(world,a.legacy,1);
		}
	},
	setLegacyLevel: {
		kind: 'action',
		summary: 'For a test: set one of the player\'s Legacies to a level; 0 takes it away.',
		args: [ { id: 'who', type: 'person' }, { id: 'legacy', type: 'legacy' }, { id: 'level', type: 'level' } ],
		callers: ['test'],
		run: (world,a) => {
			if( a.who !== world.player ) throw new Error( 'setLegacyLevel: only PLAYER has Legacies, for now, not '+a.who.id );
			PlayerRecord.legacy(world,a.legacy,a.level);
		}
	}
};

return { VerbsLife };

});
