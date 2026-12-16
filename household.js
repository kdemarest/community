Module.add( 'household', ()=>{

let ResidenceType = {
	isHouseholdType: true,
	id: 'residence'
}

class Household extends StructureHolder {
	constructor() {
		super();
		this.isHousehold	= true;
		this.memberList		= [];
		this.uid = Date.makeUid();
		this.icon = 'household.png';
		this.type = ResidenceType;
		this.text = new Household.Text(this);
	}

//-------------------------
	// Kept once someone moves in or out (freezeId; the verbs marry and moveIn), so a home keeps its id when its head
	// changes or it stands empty.
	get id() {
		return this._id || this.head.surname+'-'+this.uid;
	}
	freezeId() {
		this._id = this.id;
	}
	remove(person) {
		this.freezeId();
		let i = this.memberList.indexOf(person);
		if( i < 0 ) throw new Error( 'Household.remove: '+person.id+' doesn\'t live in '+this.id );
		this.memberList.splice(i,1);
		person._household = null;
	}
	get preferredDistrictId() {
		return 'residential';
	}
	get structureSize() {
		return Math.max(1,this.bedCapacity);
	}
//-------------------------
	mergeIntoVenue(venue) {
		this.icon = null;
		this.isWithinVenue = true;
		this.structure = venue.structure;
		this.isParasite = true;	// I don't own my structure
		venue._addHousehold(this);
	}
	// Sleeps in the open at the settlement's field (Field, below), as a visitor with no roof does (visitors.js).
	campAt(field) {
		this.icon = null;
		this.isAtField = true;
		this.structure = field.structure;
		this.isParasite = true;	// the field isn't mine
	}
	get isOperational() {
		return !this.structure.needsRepair;
	}
	get bedCapacity() {
		return this.memberList.length;
	}
	get bedsAvailable() {
		return !this.isOperational ? 0 : this.memberList.length;
	}
	hasBedFor( person ) {
		let index = this.memberList.indexOf( person );
		return this.bedsAvailable > index;
	}
	add(person) {
		this.memberList.push(person);
		person._household = this;
		console.logHousehold('Add '+person.text.summary+' to household '+this.text.text);
	}
	get head() {
		if( this.memberList.length == 1 ) {
			return this.memberList[0];
		}
		let person = this.memberList[0];
		this.memberList.forEach( p => person = (p.respect > person.respect) ? p : person );

		console.assert( person );
		return person;
	}
	get memberCount() {
		return this.memberList.length;
	}
	get surname() {
		return this.memberList.length ? this.memberList[0].surname : 'noNameYet';
	}
}

// Static, so a save points to it (save.js's catalog) rather than keeping a copy: a home made after a load (a visitor's
// kin, a lodge) must share the one type the loaded homes have.
Household.residenceType = ResidenceType;

Household.Text = class {
	constructor(household) {
		this.household = household;
	}
	get surname() {
		return this.household.surname;
	}
	get summary() {
		return this.household.head.text.nameLast+' ('+this.household.bedCapacity+')';
	}
	get title() {
		if( this.household.head.isSingle && this.household.memberCount > 1 ) {
			return 'friends';
		}
		return this.household.head.text.nameFirst+' '+this.surname;
	}
	get text() {
		let s = this.title+' home: '+Array.joinAnd( this.household.memberList.map( member => member.text.summary ) );
		if( this.household.memberCount == 1 ) {
			let head = this.household.head;
			if( !head.spouse ) {
				s += ' unmarried';
			}
			// Parents are optional: the player, and the town's founders, may have none here.
			let parentList = [head.father,head.mother].filter( parent => parent );
			if( parentList.some( parent => parent.isAlive ) ) {
				s += ' ('+head.text.titleChild+' of '+parentList.map( parent => parent.text.summary ).join(' and ')+')';
			}
		}
		return s;
	}
}

// A building's state (Ken, 5 Dec 2026; Generation.md, rule 14). Most are kept; the poorest live in
// makeshift shelters; and some stand empty, burned or fallen in, as the town's fortune has it
// (Canon.fortunes). lived: someone lives in it. integrity: the structure's, which nobody repairs.
Household.buildingStates = {
	kept:		{ lived: true,  words: null },
	makeshift:	{ lived: true,  words: 'a makeshift shelter of stalk and hide' },
	empty:		{ lived: false, words: 'an empty house', integrity: 0.7, why: ['the family died of a fever', 'they left for another town', 'the last of them died old', 'the family went topside to scavenge and never came back', 'taken for debt; no one will buy it'] },
	burned:		{ lived: false, words: 'a burned-out house', integrity: 0.1, why: ['a lamp knocked over in the night', 'burned in a quarrel no one will speak of', 'a stove-fire, and the stalk went up'] },
	ruined:		{ lived: false, words: 'a fallen-in house', integrity: 0.3, why: ['the roof fell in', 'the stalk rafters rotted through', 'a rockfall from the cavern roof', 'stripped for its timber'] }
};

// A building no one lives in: empty, burned or fallen in. It is placed and drawn like a home, faint.
let DerelictType = { isDerelictType: true, id: 'derelict', iconAlpha: 0.35 };
class Derelict extends StructureHolder {
	constructor(state,why,size) {
		super();
		let s = Household.buildingStates[state];
		console.assert( s && !s.lived, 'Derelict: a state no one lives in, not '+state );
		console.assert( s.why.includes(why), 'Derelict: why is one of the state\'s reasons' );
		this.isDerelict = true;
		this.id = 'derelict.'+Date.makeUid();
		this.icon = 'household.png';
		this.type = DerelictType;
		this.size = size;
		this.why = why;
		this.structure.state = state;
		this.structure.integrity = s.integrity;
		this.text = new Derelict.Text(this);
	}
	get preferredDistrictId() {
		return 'residential';
	}
	get structureSize() {
		return this.size;
	}
}
Derelict.Text = class {
	constructor(derelict) {
		this.derelict = derelict;
	}
	get title() {
		return Household.buildingStates[this.derelict.structure.state].words;
	}
	get summary() {
		return this.title+': '+this.derelict.why;
	}
	get text() {
		return this.summary;
	}
};

// The open field at a settlement's edge (Ken, 16 Dec 2026: "every single settlement has a big open field and people
// like refugees can sleep in it. no roof is really needed because we're in a cave"). Every settlement has one (the
// builder makes it); visitors with no roof to lodge under camp in it (Household.campAt; visitors.js lodging).
let FieldType = { isFieldType: true, id: 'field' };
class Field extends StructureHolder {
	constructor() {
		super();
		this.isField = true;
		this.id = 'field.'+Date.makeUid();
		this.icon = 'field.png';
		this.type = FieldType;
		this.text = new Field.Text(this);
	}
	get preferredDistrictId() {
		return 'outlier';	// at the edge
	}
	get structureSize() {
		return 6;
	}
}
Field.Text = class {
	constructor(field) {
		this.field = field;
	}
	get name() {
		return 'the open field';
	}
	get summary() {
		return 'the open field at the settlement\'s edge, where those with no roof sleep';
	}
	get text() {
		return this.summary;
	}
};

class HouseholdList extends ListManager {
	constructor() {
		super();
	}
	get bedCapacity() {
		return this.sum( household => household.bedCapacity );
	}
}

return {
	Household: Household,
	HouseholdList: HouseholdList,
	Derelict: Derelict,
	Field: Field
}

});

