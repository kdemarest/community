Module.add( 'person', ()=> {

class Person {
	constructor(culture,community,jobType,venue,inject) {
		console.assert( culture && community && jobType );
		console.assert( culture.isCulture && community.isCommunity && jobType.isJobType && (!venue || venue.isVenue) );

		this.isPerson	= true;
		this._father	= null;	// set once the builder has married the mothers (CommunityBuilder.build)
		this.culture	= culture;
		this.community	= community;
		this.jobType	= jobType;
		this.jobFocus	= this.jobType;
		this.id			= null;	// Assigned below...
		this.venue		= venue;
		this.age		= inject.age!==undefined ? inject.age : culture.generateAge(jobType.isChild);
		delete inject.age;
		this.gender		= inject.gender || culture.generateGender();
		delete inject.gender;

		this.nameFirst	= String.capitalize( this.culture.generateName(this.gender) );
		this.culture.validateNameFirst(this.nameFirst,this.gender);

		this.id			= this.nameFirst+'.'+this.jobType.name+'.'+Date.makeUid();

		this._skillRating = {
			[jobType.id]: this.culture.generateSkillIndex()
		};
		this.stats		= new Stats();
		this.at			= null;	// the place they are at in their Area (Where, world.js): a building or a site in one; null in the open
		this.on			= null;	// what they are on there (Where.surfaces), for one a quest set down where no one lives (sp5); null otherwise
		this.habit		= new Habit.Manager(this);
		this.mind		= new MindData(this);	// the m-list (mind.js)

		this.inventory  = new ListManager([]);
		this.salt		= culture.purseFor(jobType);	// salt carried, in whole measures: money (the verbs pay and salt)
		this.destination = null;	// where goTo() sends them, over the routine: a place, or a person or thing to go to (Where.target)
		this.area		= null;	// the Area they are in when it isn't their settlement's: beyond town with the traveller (the verbs travel and follow), or off stage (Folk.sendAway: Limbo, or a place of the world); null at home (World.areaOf)
		this.following	= null;
		this.subdued	= false;	// beaten in a fight by the traveller, and at their mercy (Staging.foughtTo)
		this.habits		= { givenUp: [], takenUp: [] };	// their own habits over their routine's (Routine.habitual; the verbs takeUpHabit, giveUpHabit)	// whom they follow (the verb follow; only the traveller, for now), until resume()

		this.wounded	= false;
		this.diseased	= false;
		Object.assign( this, inject );
		// Only now is the id final (inject may set it): the venue files its workers by id (code review, B1).
		if( venue ) { venue.workerAdd(this); }
		this.text		= new Person.Text(this);
		if( this.isFemale ) {
			this._childList = this._childList || [];
			let maxChildren = Math.clamp( this.age-culture.marryingAge, 0, 4 );
			if( this.isDomestic ) {
				maxChildren += 1;
			}
			this.nominalChildren = maxChildren; //Math.randInt( 0, maxChildren );
		}
	}

	get world() {
		return this.community.world;
	}
	// Off stage (Staging.md): real, in an Area not running (their p.area), keeping no day; in world.awayList, the one place that holds them.
	get offStage() {
		return this.world.awayList.list.includes(this);
	}

	set gender(value) {
		console.assert( value =='M' || value == 'F' );
		console.assert( this._gender === undefined );
		this._gender = value;
	}
	get gender() {
		return this._gender;
	}

	statGet(statId) {
		return this.stats.getRatio(statId);
	}
	get icon() {
		console.assert( this.jobType.icon.img );
		return 'icons/'+this.jobType.icon.img;
	}

	get iconHolding() {
		return this.jobType.icon.holding ? 'icons/'+this.jobType.icon.holding : null;
	}

	get isDomestic() {
		return this.jobType.isDomestic;
	}
	get isIndigent() {
		return this.jobType.isIndigent;
	}
	get allowAnotherKid() {
		console.assert( this.isFemale );
		return this.childList.length < this.nominalChildren;
	}
	canBeMotherOf(kid) {
		return this.culture.canBeMotherOf(this,kid);
	}
	canBeHusbandOf(wife) {
		return this.culture.canBeHusbandOf(this,wife);
	}
	set mother(m) {
		console.assert( m instanceof Person );
		this._mother = m;
		m.childList.push(this);
	}
	get mother() {
		return this._mother;
	}
	// Kept apart from the mother's spouse once the town is built (CommunityBuilder.build), so a marriage can end
	// or a widow remarry without changing anyone's father (the verbs separate and marry).
	get father() {
		return this._father;
	}
	set spouse(person) {
		console.assert( person instanceof Person );
		console.assert( !this.spouse );
		console.assert( !person.spouse );
		console.assert( this.age >= this.culture.marryingAge );
		console.assert( person.age >= this.culture.marryingAge );
		this._spouse = person;
		person._spouse = this;
	}
	// Twins, or triplets: every sibling born the same year, both ways (code review, B21).
	get isTwin() {
		return !!this._twinList && this._twinList.length > 0;
	}
	get twinList() {
		return this._twinList || [];
	}
	addTwin(person) {
		console.assert( person && person !== this, 'addTwin needs another person' );
		this._twinList = this._twinList || [];
		person._twinList = person._twinList || [];
		if( !this._twinList.includes(person) ) this._twinList.push(person);
		if( !person._twinList.includes(this) ) person._twinList.push(this);
	}
	get spouse() {
		return this._spouse;
	}
	get isSingle() {
		return !this.isMinor && !this.spouse;
	}
	get husband() {
		return this.isFemale ? this.spouse : null;
	}
	get wife() {
		return this.isMale ? this.spouse : null;
	}
	isSiblingOf(person) {
		return this.mother && this.mother.childList.includes( person );
	}
	get isOrphan() {
		if( !this.isMinor ) {
			return false;
		}
		let motherDead = !this.mother ? false : this.mother.isDead;
		let fatherDead = !this.father ? false : this.father.isDead;
		return motherDead && fatherDead;
	}
	set household(h) {
		h.add( this );
	}
	get household() {
		return this._household;
	}

	get isDead() {
		return this.dead;
	}
	get isAlive() {
		return !this.isDead;
	}
	get isMarried() {
		return this.spouse && this.spouse.isAlive;
	}
	get siblingList() {
		console.assert( this.mother );
		return this.mother.childList;
	}
	get isMinor() {
		return this.age < this.culture.ageOfMajority;
	}
	get isCalledBoss() {
		return this.isBoss && this.venue && this.venue.workerCount>1;
	}
	get isWidow() {
		return this.isFemale && this.spouse && this.spouse.isDead;
	}
	get isWidower() {
		return this.isMale && this.spouse && this.spouse.isDead;
	}

	get respect() {
		return this.culture.getRespect(this);
	}
	get oppositeGender() {
		return {M:'F',F:'M'}[this.gender];
	}
	get isMale() {
		return this.gender == 'M';
	}
	get isFemale() {
		return this.gender == 'F';
	}
	get isHusband() {
		return this.isMale && (this.spouse && this.spouse.isAlive);
	}
	get isWife() {
		return this.isFemale && (this.spouse && this.spouse.isAlive);
	}
	get isGrandfather() {
		if( !this.isMale || this.childCount==0 ) {
			return false;
		}
		return this.childList.find( child => child.childCount );
	}
	get isGrandmother() {
		if( !this.isFemale || this.childCount==0 ) {
			return false;
		}
		return this.childList.find( child => child.childCount );
	}
	get childCount() {
		return this.childList.length;
	}
	get childList() {
		return this.isFemale ? this._childList : this.spouse ? this.spouse.childList : [];
	}
	get hasMinorChildren() {
		return this.childList.find( child => child.isMinor );
	}
	get wellbeing() {
		return Math.clamp(
			Math.min(
				this.statGet('food'),
				this.statGet('water'),
				this.statGet('sleep'),
				this.statGet('leisure'),
				this.statGet('whole'),
				this.statGet('well')
			), 0, 1.0
		);
	}

	setSurrogate(jobType) {
		this.surrogate = this.surrogate || {};
		this.surrogate[jobType.produces.id] = jobType;
		this._skillRating[jobType.id] = this.culture.generateSkillIndex();
	}

	// Their skill, as born, and as many steps more as a tome on a plinth in their settlement lifts their trade (tomes.js).
	skillAt(jobId) {
		let skillIndex = this._skillRating[jobId] || 0;
		return Math.min( Tomes.maxSkill, skillIndex + Tomes.levelAt(this.community,jobId) );
	}

	skillBenefit(jobId) {
		let benefit = [0.7,1.0,1.3,1.6];

		console.assert( typeof jobId == 'string' );
		let skillIndex = this.skillAt(jobId);

		console.assert( skillIndex>=0 && skillIndex<benefit.length );
		return benefit[skillIndex];
	}

	moraleForJobType(jobType) {
		let skillBenefit	= this.skillBenefit(jobType.id);
		let wisdom			= this.community.getWisdom(jobType);
		// We take the min here so that very small populations don't benefit unduly from the
		// problem of small numbers.
		let impact			= Math.min( jobType.workerImpact, this.community.population );

		return (skillBenefit+wisdom) * impact;
	}

	moraleForAspect(aspectId) {
		// Notice that even if I'm doing something else, I still produce
		// the morale associated with my main job.
		if( this.surrogate && this.surrogate[aspectId] ) {
			let surrogatesDiminish = 0.80;
			return this.moraleForJobType( this.surrogate[aspectId] ) * surrogatesDiminish;
		}

		if( this.jobType.produces.id != aspectId ) {
			return 0;
		}
		return this.moraleForJobType( this.jobType );
	}
	productionBaselineForJob(jobId) {
		let skillBenefit	= this.skillBenefit(jobId);
		let impact			= JobTypeHash[jobId].workerImpact;
		return skillBenefit * impact;
	}
	productionSkillImpact() {
		let skillBenefit	= this.skillBenefit(this.jobType.id);
		let wisdom			= this.community.getWisdom(this.jobType);
		let impact			= this.jobType.workerImpact;
		return (skillBenefit+wisdom) * impact;
	}
	productionForAspect(aspectId) {
		if( this.jobFocus.produces.id !== aspectId ) {
			return 0;
		}

		let skillBenefit	= this.skillBenefit(this.jobFocus.id);
		let wisdom			= this.community.getWisdom(this.jobFocus);
		let wellbeing		= this.wellbeing;
		let morale			= this.community.morale;
		let impact			= this.jobFocus.workerImpact;

		let productivity = (skillBenefit+wisdom)*0.5 + (morale)*0.5 * wellbeing;

		return productivity * impact;
	}
	produce(gatherFn) {
		console.assert(gatherFn);
		let amount = this.productionForAspect( this.jobFocus.produces.id );
		return gatherFn( this.jobFocus.produces.id, amount );
	}
	tick(dt) {
		this.habit.tick(dt);
		this.mind.tick();
	}
}

Person.Text = class {
	constructor(person) {
		this.person = person;
	}
	get genderShort() {
		return this.person.isMale ? 'M' : 'F';
	}
	get age() {
		return ''+this.person.age;
	}
	get gender() {
		return this.person.gender=='M' ? 'male' : 'female';
	}
	get genderAge() {
		return this.genderShort+this.age; //+'/'+this.respect;
	}
	get name() {
		return this.person.nameFirst;
	}
	get nameFirst() {
		return this.person.nameFirst;
	}
	get surname() {
		return this.person.surname;
	}
	get nameLast() {
		return this.person.surname ? this.person.culture.surnameFor(this.person.surname,this.person.gender) : this.person.surname;
	}
	get nameFull() {
		return this.titleDead + this.nameFirst+(this.nameLast ? ' '+this.nameLast : '');
	}
	// A wife's maiden name is her father's surname; null for anyone else, or with no father known.
	get nameMaiden() {
		if( !this.person.isWife || !this.person.father ) {
			return null;
		}
		return this.person.culture.surnameFor(this.person.father.surname,'F');
	}
	get titleDead() {
		return this.person.isDead ? 'the late ' : '';
	}
	get titleParent() {
		return this.person.isFemale ? 'mother' : 'father';
	}
	get titleChild() {
		return this.person.isFemale ? 'daughter' : 'son';
	}
	// What a minor is called where a job would be (Ken, 13 Dec 2026: a five-year-old was a "toddler").
	get childJob() {
		if( this.person.age < 2 ) {
			return 'baby';
		}
		if( this.person.age < 4 ) {
			return 'toddler';
		}
		if( this.person.age < 13 ) {
			return 'child';
		}
		if( this.person.age < 19 ) {
			return 'teen';
		}
		throw new Error( 'childJob: '+this.person.id+' is '+this.person.age+', no child' );
	}
	get marriageRole() {
		if( this.person.isWidow ) {
			return  'widow';
		}
		if( this.person.isWidower ) {
			return  'widower';
		}
		if( this.person.isHusband ) {
			return 'husband';
		}
		if( this.person.isWife ) {
			return 'wife';
		}
		return '';
	}
	get role() {
		if( this.person.isOrphan ) {
			return 'orphan';
		}
		if( this.person.isWidow ) {
			return  'widow';
		}
		if( this.person.isWidower ) {
			return  'widower';
		}
		if( this.person.isDead && !this.person.mother && this.person.isMale ) {
			return 'patriarch';
		}
		if( this.person.isDead ) {
			return 'ancestor';
		}
		if( this.person.isHusband ) {
			return 'husband';
		}
		if( this.person.isWife ) {
			return 'wife';
		}
		if( this.person.isGrandfather ) {
			return 'grandpa';
		}
		if( this.person.isGrandmother ) {
			return 'gramma';
		}

		return '';
	}
	get familyRole() {
		if( this.person.isOrphan ) {
			return 'orphan';
		}
		if( this.person.isWidow ) {
			return  'widow';
		}
		if( this.person.isWidower ) {
			return  'widower';
		}
		if( this.person.isDead ) {
			return 'ancestor';
		}
		if( this.person.isHusband ) {
			return 'husband';
		}
		if( this.person.isWife ) {
			return 'wife';
		}
		if( this.person.isMinor ) {
			return this.titleChild;
		}
		if( this.person.isGrandfather ) {
			return 'grandpa';
		}
		if( this.person.isGrandmother ) {
			return 'gramma';
		}
		if( this.person.isSingle ) {
			return 'unmarried';
		}

		return '';
	}
	_summaryMake(andLast,andJob) {
		let maidenName = this.nameMaiden;
		let role = this.role;
		return (role?role+' ':'')+
			this.nameFirst+
			(andLast ? ' '+this.nameLast+(maidenName ? ' (nee '+maidenName+')' : '') : '' )+
			' '+this.gender+this.age+
			(andJob ? ' '+this.jobSummary : '')
		;
	}
	get boyGirl() {
		return this.gender=='M' ? 'boy' : 'girl';
	}
	get manWoman() {
		return this.gender=='M' ? 'man' : 'woman';
	}
	get informalGender() {
		return this.person.isMinor ? this.boyGirl : this.manWoman;
	}
	get skillLevel() {
		let skillLevelName = ['unskilled','skilled','excellent','epic'];
		return skillLevelName[Math.floor(this.person.skillAt(this.person.jobType.id))];
	}
	get skillShort() {
		return 's'+this.person.skillAt(this.person.jobType.id)
	}
	get job() {
		return this.person.isMinor ? this.childJob : this.person.jobType.name;
	}
	get jobSummary() {
		return this.skillShort+' '+this.job;
	}
	get info() {
		return String.capitalize(this.job)+' '+this.nameFirst+' '+this.nameLast;
	}
	get summary() {
		return this._summaryMake();
	}
	get summaryFull() {
		return this._summaryMake(true);
	}
	get production() {
		let person = this.person;
		return Math.fixed(person.productionBaselineForJob(person.jobType.id),2)+' '+person.jobType.produces.id;
	}
	get text() {
		let person = this.person;
		if( person.isDead ) {
			let s = 'Dead person: '+this.summaryFull;
			if( person.isFemale ) {
				s += ' '+this.titleParent+' of '+person.childCount;
			}
			else if( person.spouse ) {
				s += ' husband of '+person.spouse.text.summary;
			}
			return s;
		}
		return 'Person: '+this.summaryFull+' the '+this.jobSummary+
			(person.isCalledBoss?' (boss)':'')+
			', produces '+this.production;
	}
	get lineage() {
		let father = this.person.father;
		if( !father ) {
			return this.summaryFull;
		}
		return this.summaryFull+', '+this.titleChild+' of '+father.text.lineage;
	}
}

Person.Stats = Stats;

class PersonList extends ListManager {
}

return {
	Person: Person,
	PersonList: PersonList
}

});
