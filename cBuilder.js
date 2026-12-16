Module.add( 'communityBuilder', () => {

class CommunityBuilder {
	constructor(community) {
		this.community = community;
		this.stockList = {};
		this.venuesDesired = {};
		this.population = null;
		this.combinedList = new PersonList();
	}

	get householdList() {
		return this.community.householdList;
	}

	makeDeadHusbandOf(person) {
		let jobType = this.deadTradeFor(person);
		let husband = new Person( person.culture, this.community, jobType, null, {
			gender: 'M',
			// Within the culture's own match: a husband 5 younger to 15 older than his wife (code review, B24).
			age: Math.randInt( Math.max(person.age-5,person.culture.marryingAge), person.age+15+1 ),
			dead: true	// Someday we might let this person live by exist elsewhere
		});
		this.combinedList.add( husband );
		return husband;
	}

	// The trade of a dead kinsman of person's: picked from the town's venues, though they work at none
	// of them now (code review, B11). A town of one house may have no venue with trades (only its
	// water): then they had person's own trade, the only one the town knows.
	deadTradeFor(person) {
		let venue = this.community.venueList.pick( venue => !!venue.jobTypeHash );
		console.assert( venue || person.jobType, 'deadTradeFor: no trade in town for the kin of '+person.id+', and they have none' );
		return venue ? new Finder( venue.jobTypeHash ).pick() : person.jobType;
	}

	// orphaned: the father died too (a hard town's orphans, createRelatedness). Optional: most dead
	// mothers leave a husband who may live.
	makeDeadMotherOf(person,orphaned=false) {
		let jobType = this.deadTradeFor(person);
		let mother = new Person( person.culture, this.community, jobType, null, {
			gender: 'F',
			age: Math.randInt( person.age+person.culture.marryingAge, person.age+person.culture.menopauseAge ),
			dead: true	// Someday we might let this person live by exist elsewhere
		});
		this.combinedList.add( mother );

		// And since every living person needs to have a mother and father...
		let husband = orphaned ? null : this.combinedList.find( husband => husband.canBeHusbandOf(mother) );
		husband = husband || this.makeDeadHusbandOf(mother);
		mother.spouse = husband;
		console.assert( husband.spouse );

		return mother;
	}

	createRelatedness() {
		this.combinedList.shuffle();

		// Find or make my mother, which auto-makes mother-based families
		this.combinedList.traverse( person => {
			// A child of a hard town is more often motherless, though a living woman could have been their mother.
			let orphaned = person.isMinor && Math.rng() < this.fortune.orphans;
			let mother = orphaned ? null : this.combinedList.find( mom => mom.canBeMotherOf(person) );
			mother = mother || this.makeDeadMotherOf( person, orphaned );
			person.mother = mother;
		});

		// Find or make my Husband
		this.combinedList.traverse( person => {
			let needsHusband = !person.spouse && !person.single && person.isFemale && (person.childCount > 0 || person.culture.chanceMarried(person));
			if( needsHusband ) {
				let husband = this.combinedList.find( spouse => spouse.canBeHusbandOf(person) );
				husband = husband || this.makeDeadHusbandOf(person);
				person.spouse = husband;
				console.assert( husband );
			}
		});

		this.combinedList.traverse( person => { if( person.mother ) person._father = person.mother.spouse; } );	// each father, kept apart from the marriage (Person.father)
		this.combinedList.traverse( person => {
			console.assert( person.dead || (person.mother && person.father) );
		});

		// Assign surnames
		let doSurname = person => {
			if( person.surname ) {
				return person.surname;
			}
			person.surname =
				person.husband ? doSurname(person.husband) :
				person.father ? doSurname(person.father) :
				person.culture.generateSurname(person.nameFirst)
			;
			return person.surname;
		}
		this.combinedList.traverse( person => doSurname(person) );

		// Validate surnames
		this.combinedList.traverse( person => {
			console.assert( person.surname );
			if( person.spouse ) {
				console.assert( person.surname == person.spouse.surname );
			}
			if( person.father && !(person.isFemale || person.spouse) ) {
				console.assert( person.surname == person.father.surname );
			};
		});

		this.combinedList.traverse( person => {
			if( person.isOrphan ) {
				// A grown-up takes them in. With none in town, the oldest child of ten or more looks after the
				// rest, and themself: a child surviving alone is plausible (Ken, 5 Dec 2026: Newt in Aliens; the
				// four children who lived 40 days in the Amazon in 2023, led by a girl of 13). Younger and alone is not.
				person.guardian = this.combinedList.finder.filter( guardian => guardian.isAlive && !guardian.isMinor ).pick()
					|| this.combinedList.list.filter( g => g.isAlive && g.age >= CommunityBuilder.aloneAge ).sort( (a,b) => b.age-a.age )[0];
				console.assert( person.guardian, 'createRelatedness: '+person.id+', an orphan aged '+person.age+', has no one in town of '+CommunityBuilder.aloneAge+' or more to look after them ('+this.combinedList.list.filter( p => p.isAlive ).map( p => p.id+' '+p.age ).join(', ')+')' );
			}
		});

	}

	createHouseholds() {

		let doHousehold = person => {
			console.assert( person.isAlive );
			if( person.household ) {
				return person.household;
			}
			if( person.isOrphan && person.guardian !== person ) {
				return person.household = doHousehold( person.guardian );
			}
			if( person.isOrphan ) {	// they look after themself (createRelatedness): a home of their own
				person.household = new Household();
				this.householdList.add( person.household );
				return person.household;
			}
			if( person.isMinor ) {
				return person.household = doHousehold( person.father.isAlive ? person.father : person.mother );
			}
			if( person.husband && person.husband.isAlive ) {
				return person.household = doHousehold( person.husband );
			}

			if( !person.hasMinorChildren ) {
				// Find any unmarried same-gender person my age.
				// At most 3 friends share a home. The cap is on the home a host leads to, not on the host:
				// guests can host too, and their guests land in the first host's home (code review, B6).
				let homeCount = host => host.household ? host.household.memberCount : 1;
				let host =  this.combinedList.find( host => 
					host.isAlive &&
					homeCount(host) < 3 &&
					host.respect > person.respect &&	// this is to make sure we avoid recursion, not a cultural statement
					host.culture.hostMayAccomodate(host,person)
				);
				if( host && Math.rng()*(homeCount(host)-1) < 1 ) {
					host._inMyHouse = (host._inMyHouse||0)+1;
					person._inMyHouse = (person._inMyHouse||0)+1;
					let household = doHousehold( host );
					console.logHousehold( person.nameFirst+' shares a home with '+host.nameFirst+', '+(household.memberCount+1)+' there now' );
					return person.household = household;
				}
			}

			person.household = new Household();
			this.householdList.add( person.household );
			return person.household;
		}
	
		this.combinedList.traverse( person => {
			if( person.isDead ) {
				return;
			}
			doHousehold( person );
		});

		// Transfer people who 'houseAtWorkplace' into that venue
		this.combinedList.traverse( person => {
			if( person.jobType && person.jobType.houseAtWorkplace && person.isAlive && !person.household.isParasite ) {
				person.household.mergeIntoVenue( person.venue );
			}
		});
	}

	addPeopleFor(venue) {
		console.assert( venue.jobTypeHash && !Object.isEmpty(venue.jobTypeHash), 'Venue '+venue.id+' has no jobs to staff it' );

		let chanceForJobType = 1;
		let jobPicker		= new Pick.Table().scanHash( venue.jobTypeHash, jobType => jobType.chance || chanceForJobType )
		let mustPickFirst 	= Object.find( venue.jobTypeHash, jobType => jobType.mustPickFirst );
		let useIfSingular	= Object.find( venue.jobTypeHash, jobType => jobType.useIfSingular );
		let workersRemaining = venue.workerCapacity;
		let isFirst = true;

		while( workersRemaining > 0 ) {
			let jobType =
				venue.workerCapacity==1 && useIfSingular ? useIfSingular :
				isFirst && mustPickFirst ? mustPickFirst :
				jobPicker.pick()
			;
			let isBoss = venue.workerCapacity==1 || mustPickFirst;
			isFirst = false;
			mustPickFirst = null;
			if( jobType.onePerVenue ) {
				jobPicker.forbid( pickerJobType => pickerJobType.id == jobType.id );
			}
			let venueActual = venue.isFakeVenue ? null : venue;
			let culture = this.cultureFor(jobType);
			let inject = { isBoss: isBoss };
			if( culture !== this.community.culture && !jobType.isChild && Math.rng() < CommunityBuilder.singleShare ) inject.single = true;
			let person = new Person( culture, this.community, jobType, venueActual, inject );
			this.combinedList.add( person );
			--workersRemaining;
		}
	}

	// A newcomer's culture or the settlement's own, for one of its people about to be made: newcomers of every hundred,
	// community.mix.share, each of one of its sources (a culture's id, or an Outland's). Nothing is drawn when it has
	// none, so a settlement without newcomers is built as before Mixes were (16 Dec 2026).
	cultureFor(jobType) {
		let mix = this.community.mix;
		if( !mix ) throw new Error( 'CommunityBuilder: '+this.community.areaId+' has no mix (World.makeSettlement gives it)' );
		if( !mix.share || Math.rng()*100 >= mix.share ) return this.community.culture;
		let id = mix.from[ Math.floor( Math.rng()*mix.from.length ) ];
		let bases = this.community.newcomerCultures = this.community.newcomerCultures || {};
		return bases[id] = bases[id] || Sim.cultureBase(id);
	}

	detectTwins() {
		this.combinedList.traverse( person => {
			if( !person.mother ) {
				return;
			}
			person.siblingList.forEach( sibling => {
				if( person !== sibling && person.age == sibling.age ) {
					person.addTwin(sibling);
				}
			});
		});
	}

	createVenueBySketch(sketch,isFirst) {
		let mayAttach = venueType => {
			if( !venueType.attachTo ) {
				return true;
			}
			let venueTypeMatch = this.community.venueList.find( v=>venueType.attachTo[v.type.id] );
			return !!venueTypeMatch;
		}


		let venueType;
		let repLimit = 100;
		do { 
			venueType = sketch.table.pick();
		} while( ( !mayAttach(venueType) || (isFirst && venueType.neverPickFirst)) && --repLimit );
		console.assert( repLimit );
		let workforceRatio	= Math.min( 1.0, venueType.workforceRatio || sketch.workforceRatio );
		console.assert( workforceRatio && Number.isFinite(workforceRatio) );
		let workforceMax	= Math.clamp( Math.floor( workforceRatio*sketch.workersTotal ), 1, venueType.workforceMax || 999 );
		let workerCapacity	= venueType.alwaysMaxWorkforce ? workforceMax : Math.randInt( 1, workforceMax+1 );	// randInt excludes its max
		let venue = new Venue( venueType, workerCapacity );
		//console.log('Picked '+venue.text.text);
		return venue;
	}

	createSketchVenues(population,fortune,kind) {
		// Generate venues that roughly meet the population's needs: only the kind's (SettlementKindHash)
		let chanceOfEachVenueType = 1;
		let allowed = venueType => !kind.venues || kind.venues.includes(venueType.id);
		let sketchHash	= Object.map( AspectTypeHash, (aspectType,aspectTypeId) => ({
			workforceRatio: aspectType.workforceRatio,
			workersTotal: 0,
			workersPending: 0,
			table: new Pick.Table().scanHash(
				aspectType.venueTypeHash,
				venueType => allowed(venueType) ? (venueType.chance || chanceOfEachVenueType) : 0
			)
		}) );
		let shareOf = aspectType => aspectType.id in kind.shares ? kind.shares[aspectType.id] : (aspectType.percentOfPopulation||0);

		// Rough-out number of workers toiling to serve each aspectType, but not the actual persons.
		new Pick.Stocker()
			.scanHash(
				AspectTypeHash,
				// A town of fewer than four (a single house, Generation.md rule 11) is made of grown-ups: the
				// family aspect makes children of any age, and a child under ten alone could not have survived.
				// The town's fortune scales its beggars and its children (Canon.fortunes); every other share stands.
				aspectType => aspectType.id === 'family' && population < 4 ? 0 : shareOf(aspectType) * (aspectType.id === 'indigent' ? fortune.beggars : aspectType.id === 'family' ? fortune.children : 1),
				aspectType => {
					let numPeople = 1;
					sketchHash[aspectType.id].workersPending += numPeople;
					sketchHash[aspectType.id].workersTotal += numPeople;
					return numPeople;
				}
			)
			.produce( population )
		;

		// Now generate the venues they toil at
		let sketchVenueList = new ListManager();
		Object.each( sketchHash, sketch => {
			let isFirst = true;
			while( sketch.workersPending > 0 ) {
				let venue = this.createVenueBySketch( sketch, isFirst );
				sketchVenueList.add( venue );
				isFirst = false;
				sketch.workersPending -= venue.workerCapacity;
				let chanceMod = venue.onePerCommunity ? 0.0 : 0.3;
				sketch.table.changeChanceOfLast(chanceMod);	// haf as likely to pick this again
				sketch.table.relevel();
			}
		});

		return sketchVenueList;
	}

	layoutCity() {
		let District = CommunityBuilder.District;
		let getDistrict = (districtId,flagId) => {
			if( !districtHash[districtId] ) {
				districtHash[districtId] = new District(districtId,flagId);
			}
			return districtHash[districtId];
		}

		// 'any', 'military' and 'outlier' are not included here.
		let anyDistrictId = ['wealthy','market','industrial','residential'];
		let districtHash = {};

		// Each structure gets a radius in tiles.
		this.community.structureTraverse( structure => {
			structure.tileRadius = Math.sqrt(structure.structureSize);
		});

		let districtGuide = {
			military: { limit: 1, remaining: 0 },
			outlier: { limit: 1, remaining: 0 },
			residential: { limit: 8, remaining: 0 },
		}


		let districtSeparate = (districtId) => {
			let result = districtId;
			if( districtGuide[districtId] ) {
				if( districtGuide[districtId].remaining <= 0 ) {
					districtGuide[districtId].remaining = districtGuide[districtId].limit;
					districtGuide[districtId].last = districtId+'-'+Date.makeUid();
				}
				districtGuide[districtId].remaining -= 1;
				result = districtGuide[districtId].last;
			}
			return result;
		}

		let structureList = this.community.structureList;
		structureList.shuffle();

		// Establish the districts, and make the venues point to them.
		structureList.traverse( structure => {
			console.assert( structure.preferredDistrictId );
			let districtId = structure.preferredDistrictId;
			if( districtId == 'any' ) {
				districtId = anyDistrictId[Math.randInt(0,anyDistrictId.length)];
			}
			let flagId = 'is'+String.capitalize(districtId);
			districtId = districtSeparate(districtId);
			structure.district = getDistrict( districtId, flagId );
			console.assert( structure.district.id == districtId );
			console.assert( structure.district.id !== 'residential' );
			structure.district.count++;
		});

		// put all buildings in their districts.
		structureList.traverse( structure => {
			if( structure.isParasite ) {
				return;
			}
			console.assert( structure.district.id !== 'residential' );
			console.assert( structure.district );
			structure.circle = structure.district.findRandom( structure.tileRadius );
			structure.circle.id = structure.id;
			structure.district.add( structure.circle );
		});

		// Re-center every district before adding, just to be safe.
		Object.each( districtHash, district => {
			district.moveBy( -district.x, -district.y );
		});

		// Now place the city center districts
		let city = new Cluster();
		Object.each( districtHash, (district,d) => {
			if( district.isOutlier || district.radius<=0 ) return;
			let circle = city.findRandom(district.radius);
			district.moveBy(-district.x+circle.x, -district.y+circle.y);
			city.add( district );
		});

		Object.each( districtHash, (district,d) => {
			if( !district.isOutlier || district.radius<=0  ) return;
//			console.log( "outlier: "+district.id );
			let circle = city.findRandom(district.radius);
			district.moveBy(-district.x+circle.x, -district.y+circle.y);
			city.add( district );
		});


		// Now center the city and districts and set scale from -1.0 to 1.0
		let unitCircle = new Circle('UNIT',0,0,1.0);
		city.moveBy( -city.x, -city.y );
		let normalizer = 1/city.radius;
		city.scaleBy( normalizer );
		unitCircle.scaleBy( normalizer );

		let getDist		= (dx,dy) => Math.sqrt(dx*dx+dy*dy);

		let mega = new Cluster();
		Object.each( districtHash, district => {
			district.traverse( circle => mega.add(circle) );
		});
		mega.sort( (a,b)=>{
			let aDist = getDist(a.x-mega.x,a.y-mega.y);
			let bDist = getDist(b.x-mega.x,b.y-mega.y);
			return aDist - bDist;
		});

		for( let i=0 ; i<3 ; ++i ) {
			mega.traverse( circle => {
				let collisionList = mega.travelTo(mega.x,mega.y,circle,circle.radius*0.05);
				if( collisionList.length == 1 && mega.length > 1 ) {
					mega.spinAbout(collisionList[0],circle,Math.PI*2*0.01);
				}
			});
		}

		Object.each( districtHash, district => district.process() );

		let expansion = 1.2;
		city.expandBy( expansion );

  		for( let i=0 ; i<3 ; ++i ) {
			Object.each( districtHash, (district,d) => {
				if( district.length <= 1 ) {
					return;
				}
				let list = district.list;
				list.forEach( circle => {
					district.remove( c => c.id==circle.id );
					let friend = district.findClosest(circle);
					district.travelTo(friend.x,friend.y,circle);
					district.add(circle);
				});
			});
		}

		this.community.venueList.traverse( venue => {
			if( venue.type.attachTo ) {
				let eligible = this.community.venueList.filter( v => venue.type.attachTo[v.type.id] );
				console.assert( eligible.length );
				let table = new Pick.Table().scanArray( eligible, venue => venue.workerCapacity );
				let target = table.pick().circle;
				console.assert( target );
				[venue.circle.x,venue.circle.y] = Distance.clockPick( target.x, target.y, (venue.circle.radius+target.radius)*0.50 );
			}
		});

		this.community.unitCircle = unitCircle;

		this.community.districtHash = new HashManager();
		this.community.districtHash.hash = districtHash;

	}

	// The town's fortune (Canon.fortunes) in its buildings: some homes are makeshift shelters, the
	// poorest first; and some buildings stand empty, burned or fallen in. Their number is a share of
	// the lived-in homes, so a dying town may have more empty houses than lived-in ones.
	createDerelicts(fortune) {
		console.assert( fortune && Number.isFinite(fortune.derelict) && Number.isFinite(fortune.makeshift) && fortune.mix, 'createDerelicts: a fortune of Canon.fortunes' );
		let homes = this.householdList.list.filter( h => !h.isParasite );
		let purse = h => h.memberList.reduce( (n,p) => n+p.salt, 0 );
		homes.slice().sort( (a,b) => purse(a)-purse(b) ).slice( 0, Math.round(homes.length*fortune.makeshift) ).forEach( h => h.structure.state = 'makeshift' );
		let states = Object.keys(fortune.mix);
		let total = states.reduce( (n,s) => n+fortune.mix[s], 0 );
		let count = Math.round( this.householdList.length*fortune.derelict );	// of every home, those housed at their work too
		for( let i=0 ; i<count ; ++i ) {
			let r = Math.rng()*total;
			let state = states.find( s => (r -= fortune.mix[s]) < 0 ) || states[states.length-1];	// the last when r lands on the total exactly
			let why = Household.buildingStates[state].why;
			this.community.derelictList.add( new Derelict( state, why[Math.randInt(0,why.length)], Math.randInt(1,4) ) );
		}
	}

	// venues: the kinds of workplace the town's quests need (Cards.venues; Ken, 12 Dec 2026: people designed for
	// the quests): each is built if the sketch didn't make one. Empty for a town with no quests drawn, by design.
	// kind: a SettlementKindHash entry (dataAspect.js): the workplaces it may have, and its aspects' shares.
	build(population,fortune,venues,kind) {
		if( !Array.isArray(venues) || !kind || !kind.shares ) throw new Error( 'CommunityBuilder.build: the workplaces quests need ([] if none) and the kind of settlement (SettlementKindHash)' );

		let waterCapacity = population;
		let waterVenues = new Pick.Table().scanHash(
			AspectTypeHash.water.venueTypeHash,
			venueType => !kind.venues || kind.venues.includes(venueType.id) ? venueType.chance : 0
		);
		while( waterCapacity > 0 ) {
			let venueType = waterVenues.pick();
			console.assert( venueType.workforceMax >= 1, 'Water venue '+venueType.id+' has no workforceMax' );
			let workerCapacity = Math.randInt(1,venueType.workforceMax+1);	// randInt excludes its max
			let directProduction = workerCapacity;
			this.community.venueList.add( new Venue( venueType, workerCapacity, directProduction ) );
			waterCapacity -= workerCapacity;
		}

		// Create all the venues that serve this population
		this.fortune = fortune;	// createRelatedness's orphans, createDerelicts' buildings
		let sketchVenueList = this.createSketchVenues(population,fortune,kind);
		venues.forEach( id => {
			let venueType = VenueTypeHash[id];
			if( !venueType ) throw new Error( 'CommunityBuilder.build: a quest needs a workplace "'+id+'" the sim has no kind of (dataAspect.js)' );
			if( !sketchVenueList.find( v => v.type === venueType ) ) sketchVenueList.add( new Venue( venueType, Math.min( 2, venueType.workforceMax || 2 ) ) );
		});

		// Put eligible venues into the community
		sketchVenueList.traverse( venue => {
			if( !venue.isFakeVenue ) {
				this.community.venueList.add(venue);
			}
		});

		// Add people appropriate to all the venues
		sketchVenueList.traverse( venue => {
			this.addPeopleFor(venue);
		});

		// Now make everyone related, creating dead ancestors as needed
		this.createRelatedness();

		// Once you know your mother and siblings, you can find twins.
		this.detectTwins();

		// Give a place to live
		this.createHouseholds();
		this.createDerelicts(fortune);
		this.community.field = new Field();	// every settlement has one (household.js)

		// Put everything into the city
		this.layoutCity();

		this.combinedList.traverse( person => {
			person.circle = new Circle(person.id,0,0,this.community.personRadius);
			this.community[person.isAlive?'personList':'ancestorList'].add( person );
		});

		this.community.initAspects();

		this.community.assignMoraleSurrogates();

		this.community.isBuilt = true;
	}
}

// The youngest who can survive alone, and look after younger ones (createRelatedness).
CommunityBuilder.aloneAge = 10;
// Of newcomers of working age, how many came alone (Ken, 16 Dec 2026: "newcomers can arrive single, maybe depending on
// their profession"): half, whatever their work, for now.
CommunityBuilder.singleShare = 0.5;

// A district of the town: a cluster of venues and homes. Exported (on CommunityBuilder) so saving knows it.
CommunityBuilder.District = class District extends Cluster {
	constructor(districtId,flagId) {
		super(districtId);
		this[flagId] = true;
		this.count = 0;
	}
};

return {
	CommunityBuilder: CommunityBuilder
}

});
