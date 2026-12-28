Module.add( 'verbsMake', ()=>{

// The verbs that bring something new into the world (verbs.js): things, spots, people, and what was promised moved (staging.js).

let { alive } = VerbChecks;

// Why something is promised (Staging.md, the record's why): the quest card of the step that made it, or its caller.
let whyOf = caller => Number.isInteger(caller.card) ? { card: caller.card } : { by: 'made by the '+caller.role+(caller.person ? ' '+caller.person : '')+(caller.quest ? ' of quest '+caller.quest : '') };

let VerbsMake = {
	make: {
		kind: 'action',
		summary: 'Make a new thing, carried by someone (real, or promised and not met yet), or lying in an Area, in the open of it or at a place there (at: a building of its settlement, or a spot), beside something (by: the id of a spot or a thing lying there, or words: "his smelter"), on something (on: the roof, a wall indoors...): what a quest needs that the world doesn\'t have. name is what it is called, when its id won\'t do; kind, its item kind, as the game builds it (judged: tools/things.js). It is promised, and real once the player is where it is (Staging.md): at once, where they are.',
		args: [ { id: 'thing', type: 'newThing' }, { id: 'holder', type: 'bearer', optional: true }, { id: 'name', type: 'text', optional: true }, { id: 'area', type: 'area', optional: true }, { id: 'kind', type: 'itemKind', optional: true }, { id: 'at', type: 'place', optional: true }, { id: 'by', type: 'text', optional: true }, { id: 'on', type: 'surface', optional: true } ],
		callers: ['sim'],
		refuses: [ 'something already has the id', 'neither or both of holder and area', 'at, by or on without an area', 'at a place not in the area', 'by a spot or thing not in the area, or one word that is no id there', 'the holder is dead' ],
		check: (world,a) => (!a.holder === !a.area ? 'a new thing is carried by someone (holder) or lies in an Area (area): one of them' : null) ||
			((a.at || a.by || a.on) && !a.area ? 'at, by and on say where it lies in its Area: give the area too' : null) ||
			(a.at && !Where.placesOf(world,a.area.id).includes(a.at) ? a.at.id+' is no place of '+a.area.name+' (its places: '+(Where.placesOf(world,a.area.id).map( x => x.id ).join(', ') || 'none: make a spot, makeSpot')+')' : null) ||
			(a.by ? Where.byRefusal(world,a.area.id,a.by) : null) ||
			(a.holder && !a.holder.what ? alive(a.holder,'carry it') : null),	// one promised (a record: what) is alive to be met
		run: (world,a,caller) => {
			Staging.stage( world, { id: a.thing, type: 'thing', what: Object.assign( { name: a.name || a.thing }, a.kind ? { kind: a.kind.id } : {} ), where: a.holder ? { holder: a.holder.id } : Object.assign( { area: a.area.id }, a.at ? { at: a.at.id } : {}, a.by ? { by: a.by } : {}, a.on ? { on: a.on } : {} ), why: whyOf(caller) } );
		}
	},
	makeSpot: {
		kind: 'action',
		summary: 'Make a spot that matters, by its id, so a quest can say a thing or someone is at it: out in the open of an Area (a plaza, a landing, a ledge over the ford), or in a place there (in: a building or another spot: the font in the chapel). words say what it is, as people would; by, the id of the building or spot it lies beside. It is there at once: a spot is part of the place, never promised.',
		args: [ { id: 'spot', type: 'newSpot' }, { id: 'area', type: 'area' }, { id: 'words', type: 'text' }, { id: 'in', type: 'place', optional: true }, { id: 'by', type: 'place', optional: true } ],
		callers: ['sim'],
		refuses: [ 'something already has the id', 'in or by a place not in the Area' ],
		check: (world,a) => [a.in, a.by].filter( x => x ).map( x => Where.placesOf(world,a.area.id).includes(x) ? null : x.id+' is no place of '+a.area.name ).find( x => x ) || null,
		run: (world,a) => { world.siteList.push( new Site( a.spot, a.in || a.area.id, a.words, a.by ? a.by.id : null ) ); }
	},
	move: {
		kind: 'action',
		summary: 'Move something promised to another holder, or to an Area: a change of its parent (Staging.md). A thing staged or real moves to someone or to an Area, and is made real if that is where the player is; a staged person or group moves to an Area.',
		args: [ { id: 'what', type: 'promised' }, { id: 'holder', type: 'person', optional: true }, { id: 'area', type: 'area', optional: true } ],
		callers: ['sim'],
		refuses: [ 'neither or both of holder and area', 'what is an Area', 'a holder for what isn\'t a thing', 'a holder for a fixture', 'the holder is dead', 'what is a real person (they go by their own life) or a real group (vox\'s)', 'a staged person into the player\'s Area (making a person real isn\'t built yet)' ],
		check: (world,a) => Staging.moveRefusal( world, a.what, a.holder || null, a.area || null ),
		run: (world,a) => Staging.move( world, a.what, a.holder || null, a.area || null )
	},
	makePerson: {
		kind: 'action',
		summary: 'Bring someone new into the world, who isn\'t in it yet, of a culture of the world and from a place where it lives: in the home settlement, a visitor lodging at the tavern or the field; in another settlement, one come to stay; where no one lives, someone met there (a goblin archer at a ford). who is what they are, as people would know them; entity what they are as vox shows them (a goblin archer: of the goblins, so of a goblin culture); secret what they hide. Where no one lives, place is the spot they wait at and on what they are on (a creature on the ceiling); in a settlement, where they are comes from their day.',
		args: [ { id: 'person', type: 'newPerson' }, { id: 'who', type: 'text' }, { id: 'at', type: 'area' }, { id: 'job', type: 'job', optional: true }, { id: 'entity', type: 'entity', optional: true }, { id: 'culture', type: 'culture', optional: true }, { id: 'secret', type: 'text', optional: true }, { id: 'place', type: 'place', optional: true }, { id: 'on', type: 'surface', optional: true } ],
		callers: ['sim','actor'],	// an actor too: someone a person sends for in talk (Ken, 18 Dec 2026, a3a)
		actorAs: false,
		refuses: [ 'someone already has the id', 'a child\'s is no job', 'an entity kind with no mind yet (not of a people)', 'a culture not of the entity\'s people', 'a people living only in factions, none with its culture written (tools/faction.js)', 'no place of the world is home to the culture or people', 'in a settlement, nowhere to sleep (no tavern, no field)', 'place or on in a settlement', 'a place not in the Area' ],
		check: (world,a) => (a.job && a.job.isChild ? 'a child\'s is no job' : null) ||
			(a.entity && !a.entity.people ? 'the '+a.entity.id+' has no mind yet: only the kinds of the world\'s peoples have one (vox/js/entities.js, Natures)' : null) ||
			(a.entity && !a.culture && Canon.factionPeoples(Canon.World).includes(a.entity.people) && !Canon.World.factions.some( f => f.people === a.entity.people && f.culture ) ? 'the '+a.entity.people+' live only in factions, none with its culture written yet: node tools/faction.js <one of '+Canon.World.factions.filter( f => f.people === a.entity.people ).map( f => f.id ).join(', ')+'> writes one' : null) ||
			(a.entity && a.culture && a.culture.people !== a.entity.people ? 'the '+a.culture.name.replace(/^the /i,'')+' are '+a.culture.people+', and a '+a.entity.id+' is of the '+a.entity.people : null) ||
			(!VisitorKinds.origins(world,world.home,{ culture: a.culture ? a.culture.id : null, people: a.entity ? a.entity.people : null }).some( o => (!a.culture || o.culture.id === a.culture.id) && (!a.entity || o.culture.people === a.entity.people) ) ? 'no place of the world is home to the '+(a.culture ? a.culture.name.replace(/^the /i,'') : a.entity.people) : null) ||
			(world.settlementHash[a.at.id] && !Folk.lodging(world.settlementHash[a.at.id],['tavern','field']) ? 'nowhere to sleep in '+a.at.name+': no tavern, no field' : null) ||
			((a.place || a.on) && (a.at.settlement || world.settlementHash[a.at.id]) ? 'place and on are for one set down where no one lives: in '+a.at.name+', where someone is comes from their day' : null) ||
			(a.place && !Where.placesOf(world,a.at.id).includes(a.place) ? a.place.id+' is no place of '+a.at.name+' (its places: '+(Where.placesOf(world,a.at.id).map( x => x.id ).join(', ') || 'none: make a spot, makeSpot')+')' : null),
		run: (world,a,caller) => {
			let call = { id: a.person, who: a.who, job: a.job ? a.job.id : null, secret: a.secret || null, culture: a.culture ? a.culture.id : null, entity: a.entity ? a.entity.id : null, people: a.entity ? a.entity.people : null };
			Visitors.checkCall(call);
			let what = Object.assign( {}, call );
			delete what.id;
			Staging.stage( world, { id: a.person, type: 'person', what, where: Object.assign( { area: a.at.id }, a.place ? { at: a.place.id } : {}, a.on ? { on: a.on } : {} ), why: whyOf(caller) } );	// real at once where the player is (Staging.realize)
		}
	},
	craft: {
		kind: 'action',
		summary: 'Make a thing of your own work, at once, into your hands (a stand-in until making takes time at a workplace: the Activities kit). thing is its new id; name, what it is called; kind, its item kind, once judged (tools/things.js).',
		args: [ { id: 'who', type: 'person' }, { id: 'thing', type: 'newThing' }, { id: 'name', type: 'text' }, { id: 'kind', type: 'itemKind', optional: true } ],
		callers: ['sim','actor'],
		actorAs: 'who',
		refuses: [ 'who is dead', 'something already has the id' ],
		check: (world,a) => alive(a.who,'make anything'),
		run: (world,a) => {
			let item = new Item( a.thing );
			item.name = a.name;
			item.kind = a.kind ? a.kind.id : null;	// optional: the sim's own tests make things with no kind
			world.itemList.push( item );
			Move.toHands(item,a.who);
		}
	},
	makeTome: {
		kind: 'action',
		summary: 'Make a tome, into someone\'s hands: a book of one trade at a level, such as "Fisher II", a fitting reward. Given to a worker of its trade, it stands on a glowing plinth where they work, and every worker of that trade in their settlement is that many steps more skilled while it stands there. thing is its new id.',
		args: [ { id: 'holder', type: 'person' }, { id: 'thing', type: 'newThing' }, { id: 'job', type: 'job' }, { id: 'level', type: 'tomeLevel' } ],
		callers: ['sim'],
		actorAs: false,
		refuses: [ 'holder is dead', 'something already has the id', 'no tome teaches the job (only trades that make food, gear, buildings or potions have tomes)' ],
		check: (world,a) => alive(a.holder,'be given anything') || (!Tomes.taught(a.job) ? 'no tome teaches the '+a.job.id+'\'s trade' : null),
		run: (world,a) => { Tomes.make( world, a.job.id, a.level, a.holder, a.thing ); }
	}
};

return { VerbsMake };

});
