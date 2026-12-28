Module.add('dataCulture',function() {


// Names handed out in a shuffled order, each once until all are used. The shuffle is the repo's own,
// from a seed it takes once from the sim's random numbers: so it never touches the static name list
// (which used to be shuffled in place, so a second town built in the same page or Node process got
// other names than the first from the same seed), and a loaded save makes the same order again.
let nameOrderCache = new WeakMap();	// source list: { 'seed:round': the shuffled copy }, since every load remakes it
class NameRepo {
	constructor(source) {
		console.assert( Array.isArray(source) && source.length, 'NameRepo needs a list of names' );
		this.source = source;	// static data: saved as its path
		this.seed = Math.floor( Math.rng() * 4294967296 );
		this.round = 0;
		this.index = 0;
		this.order();
	}
	// This round's order: a copy of the source, shuffled by the repo's own generator (mulberry32).
	order() {
		if( !nameOrderCache.has(this.source) ) nameOrderCache.set(this.source,{});
		let cache = nameOrderCache.get(this.source);
		let key = this.seed+':'+this.round;
		if( cache[key] ) {
			this.nameList = cache[key];	// shared, and only ever read (pickUnique)
			return;
		}
		let a = (this.seed + this.round * 0x9E3779B9) >>> 0;
		let rand = () => {
			a = (a + 0x6D2B79F5) >>> 0;
			let t = a;
			t = Math.imul(t ^ t >>> 15, t | 1);
			t ^= t + Math.imul(t ^ t >>> 7, t | 61);
			return ((t ^ t >>> 14) >>> 0) / 4294967296;
		};
		let list = this.source.slice();
		for( let i = list.length - 1 ; i > 0 ; i-- ) {
			let j = Math.floor( rand() * (i + 1) );
			[list[i], list[j]] = [list[j], list[i]];
		}
		this.nameList = list;
		cache[key] = list;
	}
	afterLoad() {
		this.order();
	}
	get pickUnique() {
		if( this.index >= this.nameList.length ) {
			this.round++;
			this.order();
			this.index = 0;
		}
		return this.nameList[this.index++];
	}
};
NameRepo.saveTransient = ['nameList'];	// remade from source, seed and round (afterLoad)

class NameRepoGendered {
	constructor(namesMale,namesFemale) {
		this.maleRepo   = new NameRepo(namesMale);
		this.femaleRepo = new NameRepo(namesFemale);
	}
	validate(nameFirst,genderLetter) {
		let src = genderLetter=='M' ? this.maleRepo.nameList : this.femaleRepo.nameList;
		let n = src.find( name => name==nameFirst );
		console.assert(n);
	}
	pickUnique(genderLetter) {
		console.assert( String.validGender(genderLetter) );
		return genderLetter=='M' ? this.maleRepo.pickUnique : this.femaleRepo.pickUnique;
	}
}

class CultureBase {
	// surnamePairs: [man's form, woman's form] for each family name, for cultures whose family names
	// change with the bearer (the Ostrel's Trzcielski and Trzcielska). Left out, a family name is the same
	// for everyone (genuinely optional: many cultures' names don't change). Static data, saved by path.
	constructor(nameFirstHash,nameLastList,surnamePairs = null) {
		this.isCulture = true;
		this.surnamePairs = surnamePairs;

		this.nameRepo = new NameRepoGendered(nameFirstHash.male,nameFirstHash.female);
		this.surnameRepo = new NameRepo(nameLastList);
//			['smith','jones','johnson','white','pickens','bivens','taylor','parker','jones','brown','black','fielding','williams','johnson','davies','evans','thomas','roberts','walker','wright','robinson','thompson','hughes','edwards','green','lewis','wood','harris','martin','jackson','clarke'].map( n => String.capitalize(n) )
//		);

		this.ageOfMajority = 18;
		this.marryingAge = 18;
		this.menopauseAge = 58;
		this.maxAge = 70;
		this.spouseAgeRange = 8;
		this.centroidAge = 25;

		this.populationPercentWomen = 0.55;

	}
	marryable(p) {
		return !p.spouse && p.age > this.marryingAge;
	}
	spouseAgeMatch(a,b) {
		let m = a.isMale ? a : b;
		let f = a.isFemale ? a : b;
		return f.age >= m.age-15 && f.age <= m.age+5;
	}
	singleCohabitAgeMatch(a,b) {
		let tolerance = a.age < 30 ? 6 : a.age < 40 ? 8 : a.age < 50 ? 10 : 15;
		return Math.abs(a.age-b.age) < tolerance;
	}
	chanceMarried(person) {
		return Math.fChance( 0.1 * Math.clamp(person.age-this.marryingAge,0,9) );
	}

	// The coins a person starts with, by their job's wealth: a fixed table, no roll, so adding it left
	// every seed's town as it was.
	purseFor(jobType) {
		let purseByWealth = { none: 0, low: 10, medium: 40, high: 200 };
		let wealth = jobType.wealth || 'none';	// a child's or an adventurer's job has none
		console.assert( purseByWealth[wealth] !== undefined, 'purseFor: unknown wealth '+wealth+' for job '+jobType.id );
		return purseByWealth[wealth];
	}
	getRespect(person) {
		let wealthLookup = {
			none: 0,
			low: 1000,
			medium: 2000,
			high: 3000
		}
		// A job with no wealth (a child's, a beggar's) has null: none.
		let wealth = person.jobType.wealth || 'none';
		console.assert( wealthLookup[wealth] !== undefined, 'getRespect: unknown wealth '+wealth+' for job '+person.jobType.id );
		let n = wealthLookup[wealth];

		n += (person.jobType.respectBonus||0);

		if( person.isHusband ) n += 500;
		else if( person.isWife ) n += 400;
		else if( person.isWidow || person.isWidower ) n += 300;
		
		n += person.age;

		return n;
	}

	hostMayAccomodate(host,person) {
		if( host.isMarried && ((host._inMyHouse||0)+(host.spouse._inMyHouse||0) >= 1 ) ) {
			return false;
		}
		return person.gender==host.gender &&
			!person.isMarried &&
			( !person.isDomestic || !host.isDomestic ) &&
			(host.isSingle || host.isWidow || host.isWidower) &&
			!host.hasMinorChildren &&
			(!host.jobType.houseAtWorkplaceIfSingle && !person.jobType.houseAtWorkplaceIfSingle) &&
			host.culture.singleCohabitAgeMatch(host,person)
		;
	}

	canBeMotherOf(person,kid) {
		return (
			person !== kid &&
			person.isFemale &&
			!person.single &&
			person.culture === kid.culture &&	// a newcomer's family is of their own culture (a settlement's Mix)
			person.age > kid.age+person.culture.marryingAge &&
			person.age < person.culture.menopauseAge+kid.age &&
			person.allowAnotherKid
		);
	}
	canBeHusbandOf(person,wife) {
		return (
			wife !== person &&
			person.gender=='M' &&
			!person.spouse &&
			!person.single && !wife.single &&
			person.culture === wife.culture &&
			!person.isSiblingOf(wife) &&
			person.culture.marryable(person) &&
			person.culture.spouseAgeMatch(person,wife) &&
			( !wife.isDomestic || !person.isDomestic )
		);
	}

	validateNameFirst(nameFirst,gender) {
		this.nameRepo.validate(nameFirst,gender);
	}

	generateName(genderLetter) {
		console.assert( String.validGender(genderLetter) );
		return this.nameRepo.pickUnique(genderLetter);
	}
	// A family name (kept in the man's form) as its bearer says it.
	surnameFor(surname,genderLetter) {
		if( !this.surnamePairs || genderLetter === 'M' ) return surname;
		let pair = this.surnamePairs.find( p => p[0] === surname );
		console.assert( pair, 'CultureBase.surnameFor: "'+surname+'" is not one of the culture\'s family names' );
		return pair[1];
	}
	generateSurname(firstName) {
		let surname = this.surnameRepo.pickUnique;
		if( surname == firstName ) {
			surname = this.surnameRepo.pickUnique;
		}
		return surname;
	}
	generateGender() {
		return Math.fChance(this.populationPercentWomen) ? 'F' : 'M'; //['M','F'][Math.randInt(0,2)];
	}
	generateSkillIndex() {
		let skillChoice = [0,0,1,1,1,1,1,2,2,3];
		// 20% spazzes
		// 50% normals
		// 20% capable
		// 10% excellent
		return skillChoice[Math.randInt(0,skillChoice.length)];
	}
	generateAge(isChild) {
		return isChild ? Math.randInt(0,this.ageOfMajority) : Math.randInt(this.ageOfMajority,this.maxAge);
	}
}

// A people as the builder makes them (CultureBase: a person's culture, their names, ages and the rest, which is less
// than a world culture holds): a world culture's from its kit (canonWorld.js), loud when it has no kit yet; an
// Outland's, a far people never visited, from its names.
CultureBase.of = function(cultureId) {
	let o = Canon.origin(cultureId).outland;
	if( o ) {
		// An Outland's people (canonWorld.js, outlands): its names for anyone, and known here by where they're from ("Eero of the Kalvasti Pipelands").
		let c = new CultureBase({ male: o.names, female: o.names }, [ 'of '+o.name ]);
		c.id = o.id;
		return c;
	}
	let names = Canon.faction(cultureId) ? Canon.culture(cultureId) : Canon.kit(cultureId);	// a faction's culture, whole, holds its names (no kit: no settlement of theirs is built)
	let c = new CultureBase({ male: names.men, female: names.women }, names.families.map( f => f[0] ), names.families);
	c.id = cultureId;	// which of the world's cultures (Canon.culture): a visitor's own, though they stand in another's town
	return c;
};

return {
	CultureBase: CultureBase,
	NameRepo: NameRepo,
	NameRepoGendered: NameRepoGendered
}

});
