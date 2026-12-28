Module.add( 'verbsAsk', ()=>{

// The verbs that ask (verbs.js): each reads the world and changes nothing. What a row holds is told in verbs.js.

let { alive } = VerbChecks;

let VerbsAsk = {
	// -- queries --
	has: {
		kind: 'query',
		summary: 'Whether a person carries a thing; one gone for good is carried by no one.',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'thingEver' } ],
		returns: 'boolean',
		callers: ['sim','actor'],
		run: (world,a) => a.thing.holder === a.who
	},
	salt: {
		kind: 'query',
		summary: 'How much salt a person carries, in whole measures (salt is money; the town names its measure: measure).',
		args: [ { id: 'who', type: 'person' } ],
		returns: 'number',
		callers: ['sim','actor'],
		run: (world,a) => a.who.salt
	},
	isAt: {
		kind: 'query',
		summary: 'Whether a person or thing is in a place, or in an Area (a carried thing is where its holder is; one gone for good is nowhere).',
		args: [ { id: 'who', type: 'located' }, { id: 'place', type: 'placeOrArea' } ],
		returns: 'boolean',
		callers: ['sim','actor'],
		run: (world,a) => a.who.gone ? false : a.place.isArea ? Where.areaOf(world,a.who) === a.place.id : Where.within(a.who,a.place)
	},
	whereIs: {
		kind: 'query',
		summary: 'The place a person or thing is at: the smallest one around them (a spot, a room, a building); out in the open, the id of the Area they are in.',
		args: [ { id: 'who', type: 'located' } ],
		returns: 'PlaceId | AreaId',
		callers: ['sim','actor','game'],
		refuses: [ 'the thing is gone for good' ],
		check: (world,a) => a.who.gone ? Where.goneWords(a.who) : null,
		run: (world,a) => {
			let place = Where.placeOf(a.who);
			return place ? place.id : Where.areaOf(world,a.who);
		}
	},
	inReach: {
		kind: 'query',
		summary: 'Whether two are close enough to hand something over, open it, or talk: in the same building of the same Area, or both out in the open of it. Giving, paying, taking, opening, closing, persuading and talking all need it.',
		args: [ { id: 'who', type: 'located' }, { id: 'other', type: 'located' } ],
		returns: 'boolean',
		callers: ['sim','actor'],
		refuses: [ 'either is a thing gone for good' ],
		check: (world,a) => { let gone = [a.who,a.other].find( x => x.gone ); return gone ? Where.goneWords(gone) : null; },
		run: (world,a) => Where.inReach(world,a.who,a.other)
	},
	isAlive: {
		kind: 'query',
		summary: 'Whether a person is alive.',
		args: [ { id: 'who', type: 'person' } ],
		returns: 'boolean',
		callers: ['sim','actor'],
		run: (world,a) => a.who.isAlive
	},
	doing: {
		kind: 'query',
		summary: 'What a person is doing now, and where: by their daily routine (until is the hour it ends), or an errand they were sent on with goTo (until is null: until resume()). On an errand, someone breaks off to eat or sleep when a need runs low (activity eat or sleep, until null), then goes back. at is a place\'s id, or the person or thing they walk to; null when not yet known.',
		args: [ { id: 'who', type: 'person' } ],
		returns: '{ activity: \'sleep\' | \'rise\' | \'eat\' | \'work\' | \'shop\' | \'visit\' | \'drink\' | \'rest\' | \'play\' | \'school\' | \'pray\' | \'beg\' | \'perform\' | \'errand\' | \'idle\', at: string | null, until: number | null }',
		callers: ['sim','actor'],
		refuses: [ 'who is dead' ],
		check: (world,a) => alive(a.who,'do anything'),
		run: (world,a) => {
			let p = a.who;
			if( p.destination && p.habit.onBreak ) return { activity: p.habit.onBreak.do, at: p.habit.onBreak.place.id, until: null };	// a break from the errand
			if( p.destination ) return { activity: 'errand', at: p.destination.id, until: null };
			if( p.noHabits ) {
				let place = Where.placeOf(p);
				return { activity: 'idle', at: place ? place.id : null, until: null };
			}
			let d = p.habit.doing;	// null before their first step
			if( !d ) {
				let clock = world.clock;
				let now = Routine.at( p, clock.day, clock.hour );
				return { activity: now.pkg.do, at: null, until: now.pkg.to };
			}
			return { activity: d.pkg.do, at: d.place.id, until: d.pkg.to };
		}
	},
	mood: {
		kind: 'query',
		summary: 'How a person feels: their mood (0 to 100, 50 is even) in a word, and their needs (each 0, empty, to 100, full). Thoughts move the mood; low needs bring bad ones.',
		args: [ { id: 'who', type: 'person' } ],
		returns: '{ mood: number, word: \'miserable\' | \'unhappy\' | \'uneasy\' | \'content\' | \'happy\' | \'cheerful\', needs: { food: number, rest: number, joy: number } }',
		callers: ['sim','actor'],
		refuses: [ 'who is dead' ],
		check: (world,a) => alive(a.who,'feel anything'),
		run: (world,a) => ({ mood: a.who.mind.mood, word: a.who.mind.moodWord, needs: Object.assign( {}, a.who.mind.needs ) })
	},
	job: {
		kind: 'query',
		summary: 'A person\'s job, in words: "farmer", "farm hand", "priest"; a minor\'s is "baby" (under 2), "toddler" (2 and 3), "child" (to 12) or "teen".',
		args: [ { id: 'who', type: 'person' } ],
		returns: 'string',
		callers: ['sim','actor'],
		run: (world,a) => a.who.text.job
	},
	measure: {
		kind: 'query',
		summary: 'An amount of salt, as it is said: "1 salt", "10 salt". Use it in any line that names a price.',
		args: [ { id: 'amount', type: 'amount' } ],
		returns: 'string',
		callers: ['sim','actor'],
		run: (world,a) => Canon.salt(a.amount)
	},
	name: {
		kind: 'query',
		summary: 'A person\'s full name, as people say it: "Jagna Waller".',
		args: [ { id: 'who', type: 'person' } ],
		returns: 'string',
		callers: ['sim','actor'],
		run: (world,a) => a.who.text.called
	},
	age: {
		kind: 'query',
		summary: 'A person\'s age in years.',
		args: [ { id: 'who', type: 'person' } ],
		returns: 'number',
		callers: ['sim','actor'],
		run: (world,a) => a.who.age
	},
	gender: {
		kind: 'query',
		summary: 'A person\'s gender.',
		args: [ { id: 'who', type: 'person' } ],
		returns: '\'male\' | \'female\'',
		callers: ['sim','actor'],
		run: (world,a) => a.who.text.gender
	},
	skill: {
		kind: 'query',
		summary: 'How good a person is at their job.',
		args: [ { id: 'who', type: 'person' } ],
		returns: '\'unskilled\' | \'skilled\' | \'excellent\' | \'epic\'',
		callers: ['sim','actor'],
		refuses: [ 'who is a child, or has no trade' ],
		check: (world,a) => a.who.isMinor || !a.who.jobType || a.who.jobType.isChild ? a.who.id+' has no trade' : null,
		run: (world,a) => a.who.text.skillLevel
	},
	isOpen: {
		kind: 'query',
		summary: 'Whether a door, chest or the like is open.',
		args: [ { id: 'thing', type: 'thing' } ],
		returns: 'boolean',
		callers: ['sim','actor'],
		refuses: [ 'the thing doesn\'t open' ],
		check: (world,a) => a.thing.isOpen === null ? a.thing.id+' doesn\'t open or close' : null,
		run: (world,a) => a.thing.isOpen
	},
	relation: {
		kind: 'query',
		summary: 'What `other` is to `who`: "mother" means other is who\'s mother. Family first, then the home and the workplace they share; null for none.',
		args: [ { id: 'who', type: 'person' }, { id: 'other', type: 'person' } ],
		returns: '\'self\' | \'spouse\' | \'mother\' | \'father\' | \'child\' | \'twin\' | \'sibling\' | \'household\' | \'coworker\' | null',
		callers: ['sim','actor'],
		run: (world,a) => a.who.relationTo(a.other)
	},
	feeling: {
		kind: 'query',
		summary: 'How who feels about other, from '+Mind.feelings.least+' (hatred) to '+Mind.feelings.most+' (love); 0 when they have no feelings about them.',
		args: [ { id: 'who', type: 'person' }, { id: 'other', type: 'person' } ],
		returns: 'number',
		callers: ['sim','actor'],
		run: (world,a) => a.who.mind.feeling(a.other.id)
	},
	fate: {
		kind: 'query',
		summary: 'How someone or something stands: a person or a group \'killed\' (dead, however they died), \'subdued\' (beaten, and at the player\'s mercy) or null (neither); a thing \'destroyed\' (gone for good) or null. Met, or only promised yet.',
		args: [ { id: 'who', type: 'fated' } ],
		returns: '\'killed\' | \'subdued\' | \'destroyed\' | null',
		callers: ['sim','actor','game'],
		run: (world,a) => Staging.fate(world,a.who)
	},
	members: {
		kind: 'query',
		summary: 'Who belongs to a guild.',
		args: [ { id: 'guild', type: 'guild' } ],
		returns: 'PersonId[]',
		callers: ['sim','actor'],
		run: (world,a) => (world.guildHash[a.guild.id] || []).slice()	// none have joined yet: no one
	},
	officeHolder: {
		kind: 'query',
		summary: 'Who holds an office of the town now, or null when no one does.',
		args: [ { id: 'office', type: 'office' } ],
		returns: 'PersonId | null',
		callers: ['sim','actor'],
		run: (world,a) => world.officeHolder(a.office)
	},
	time: {
		kind: 'query',
		summary: 'The game\'s day (from 0) and time of day.',
		args: [],
		returns: '{ day: number, hour: number, minute: number }',
		callers: ['sim','actor'],
		run: (world) => world.clock.now
	},
	legacyLevel: {
		kind: 'query',
		summary: 'The level of one of the player\'s Legacies: 0 when they haven\'t it, else 1 and up.',
		args: [ { id: 'who', type: 'person' }, { id: 'legacy', type: 'legacy' } ],
		returns: 'number',
		callers: ['sim','actor'],
		run: (world,a) => a.who === world.player ? (world.playerRecord.legacies[a.legacy] || 0) : 0	// only the player has Legacies, for now
	}
};

// What the game (vox) reads to build an Area (Staging.md, s11): only it, and tests, for these say what the player hasn't met.
let VerbsGame = {
	// -- what the game reads (Staging.md, s11): only it, and tests, for these say what the player hasn't met --
	// vox's word: a hub is told as a largo (kind, and the field largo) till vox's side changes too (Ken, 28 Dec 2026: "Let's use the word hub").
	area: {
		kind: 'query',
		summary: 'An Area, as the game builds it: its name, its kind (any words: one the game doesn\'t build yet it stands in for), the Area it opens off (from), its layer, what shows on arriving, its light, its settlement (null for none, and for the town, whose people residents gives), the Areas that open off it (off: a largo\'s doors, a town\'s sewer), and for a largo its kind of largo (largo: kind, one of the listed or new words; words, what it is; letsOnto, the kinds of Area that suit opening off it), null for any other Area.',
		args: [ { id: 'id', type: 'area' } ],
		returns: '{ id: AreaId, name: string, kind: string, from: AreaId | null, layer: string | null, shows: string | null, light: string | null, settlement: { culture: string, kind: string, population: number, fortune: string } | null, off: AreaId[], largo: { kind: string, words: string, letsOnto: string[] } | null }',
		callers: ['game','test'],
		run: (world,a) => {
			let x = a.id, place = Canon.World.places.find( p => p.id === x.id );
			let s = x.settlement ? { culture: x.settlement.culture, kind: x.settlement.kind, population: x.settlement.population, fortune: x.settlement.fortune } : null;
			if( x.kind === 'hub' && !place ) throw new Error( 'Verbs.area: '+x.id+' is a hub, and no place of the world: a hub is one (Canon.World.places)' );
			let rk = x.kind === 'hub' ? Canon.hubKind(place) : null;
			return { id: x.id, name: x.name, kind: x.kind === 'hub' ? 'largo' : x.kind, from: x.from || null, layer: place ? place.layer : null, shows: x.shows || null, light: x.light || null, settlement: s, off: Object.values(world.areaHash).filter( b => b.from === x.id ).map( b => b.id ),
				largo: rk ? { kind: place.hubKind, words: rk.text, letsOnto: rk.letsOnto.slice() } : null };
		}
	},
	staged: {
		kind: 'query',
		summary: 'What was promised in an Area and is there now, met or not (Staging.md): the people and groups, none killed, and the things lying there or held by one of those people (one the player or anyone else has is not). parent is where each is: the Area, or the one holding it. A person\'s name is null until they are met; then they are among residents too, by the same id. kind is the game\'s creature for one, or a thing\'s item kind; one that is a quest\'s own, or a creature new to the world, is its name, @ and its owner, whose text abilities gives. newKind is always null, and will go. What they want and hide is never told.',
		args: [ { id: 'area', type: 'area' } ],
		returns: '({ uid: PromisedId, type: \'person\', parent: AreaId, at: PlaceId | null, on: string | null, name: string | null, who: string, kind: string | null, newKind: null, people: string | null, difficulty: \'easy\' | \'fair\' | \'hard\' | \'deadly\' | null } | { uid: PromisedId, type: \'group\', parent: AreaId, name: string, who: string, kind: string, newKind: null, people: string | null, difficulty: \'easy\' | \'fair\' | \'hard\' | \'deadly\', many: boolean } | { uid: PromisedId, type: \'thing\', parent: AreaId | PromisedId, at: PlaceId | null, by: string | null, on: string | null, name: string, kind: string | null, words: string | null })[]',
		callers: ['game','test'],
		run: (world,a) => Staging.staged(world,a.area.id)
	},
	residents: {
		kind: 'query',
		summary: 'The real people in an Area now, the player aside: a settlement\'s, and those come or placed there. kind is the game\'s creature for one made as one (null: shown as their people\'s folk); job a job id; works the kind of venue they work at (a venue type id), null for none; household, their home\'s id; at, the place they are at now (a venue, a home, a field, or a spot), null out in the open; on, what they are on there (one a quest set down), or null.',
		args: [ { id: 'area', type: 'area' } ],
		returns: '{ id: PersonId, name: string, kind: string | null, people: string | null, job: string, works: string | null, household: string | null, at: PlaceId | null, on: string | null }[]',
		callers: ['game','test'],
		run: (world,a) => world.settlements.flatMap( c => c.personList.list ).concat( world.awayList.list ).filter( p => p.isAlive && p !== world.player && world.areaOf(p) === a.area.id ).map( p => {
			return { id: p.id, name: p.text.called, kind: p.entity || null, people: Staging.peopleOf(p), job: p.jobType.id, works: p.venue ? p.venue.type.id : null, household: p.household ? p.household.id : null, at: p.at ? p.at.id : null, on: p.on };
		})
	},
	places: {
		kind: 'query',
		summary: 'The places of an Area, which at, by and household name by id: a settlement\'s workplaces, homes and field, once the player has come there (it is built then), and the spots, in one of them or out in the open. kind is a workplace\'s venue type id, \'home\', \'field\' or \'spot\'; household, a home\'s household id, null for any other; in, the place around one (a spot\'s building or spot, a home\'s workplace), null for none; by, the place a spot lies beside, or null; words, what a spot is, null for any other.',
		args: [ { id: 'area', type: 'area' } ],
		returns: '{ id: PlaceId, kind: string, household: string | null, in: PlaceId | null, by: PlaceId | null, words: string | null }[]',
		callers: ['game','test'],
		run: (world,a) => Where.placesOf(world,a.area.id).map( p => {
			let spot = p instanceof Site, outer = Where.outer(p);
			if( !spot && !p.isVenue && !p.isHousehold && !p.isField ) throw new Error( 'Verbs.places: '+p.id+' is no workplace, home, field or spot' );
			return { id: p.id, kind: spot ? 'spot' : p.isVenue ? p.type.id : p.isHousehold ? 'home' : 'field', household: p.isHousehold ? p.id : null, in: outer ? outer.id : null, by: spot ? p.by : null, words: spot ? p.words : null };
		})
	},
	abilities: {
		kind: 'query',
		summary: 'What an owner brings of its own, its text whole, in the game\'s own form. Of a quest: its abilities, things, creatures and conditions, and what it can give by words, with as many blank lines before it as put each line where it is in the quest\'s file. Of one promised who is a creature new to the world: that creature. Null for a quest that brings none, and for anyone else. It never changes, and stands when the quest is over, or they are dead. A thing or a creature of its own is told (staged, residents) with its name and its owner for a kind: "emberClub@BlackWell", "saltCrab@f4apower".',
		args: [ { id: 'owner', type: 'owner' } ],
		returns: 'string | null',
		callers: ['game','test'],
		run: (world,a) => a.owner.has ? a.owner.has.text : null
	}
};

return { VerbsAsk, VerbsGame };

});
