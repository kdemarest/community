Module.add( 'personText', ()=>{

// A person in words (person.text): their name and what they are called, their job and skill, their place in their family.
Person.Text = class {
	constructor(person) {
		this.person = person;
	}
	get age() {
		return ''+this.person.age;
	}
	get gender() {
		return this.person.gender=='M' ? 'male' : 'female';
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
	// Their full name, as people say it: "Jagna Waller", "The late Jagna Waller".
	get called() {
		return String.capitalize(this.nameFull);
	}
	// Where one off stage is, in their kin's words: their Area (World.areaOf).
	get whereAway() {
		let p = this.person, at = p.world.areaOf(p);
		if( at === 'limbo' ) return 'away, travelling';
		if( p.household.away && p.household.away.place === at ) return 'at home in '+p.household.away.name;
		return 'at '+p.world.area(at).name;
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

});
