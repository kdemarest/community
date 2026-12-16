Module.add( 'aspect', ()=>{

let Aspect = {};

let Bucket = {};

Bucket.Base = class {
	constructor() {
		this._amount = 0;
	}
	get amount() {
		return this._amount;
	}
	set amount(value) {
		console.assert( Number.isFinite(value) );
		this._amount = value;
	}
	get isBucket() {
		return true;
	}
	conduit(fn) {
		this.conduitFn = fn;
		return this;
	}
	_consume(amount) {
		console.assert( Number.isFinite(amount) );
		let consumed = Math.min(this.amount,amount);
		this.amount -= consumed;
		console.assert( Number.isFinite(consumed) );
		return consumed;
	}
}

Bucket.Storage = class extends Bucket.Base {
	constructor(capacity,fullness) {
		super();
		console.assert( Number.isFinite(capacity) && Number.isFinite(fullness) );
		this._capacity = capacity;
		this.amount = capacity * fullness;
	}
	get gap() {
		return 	this.capacity - this.amount;
	}
	get capacity() {
		return this._capacity;
	}
	set capacity(capacity) {
		this._capacity = capacity;
		this.amount = Math.min( this.amount, capacity );
	}
	fillFrom(source) {
		let taken = source._consume(this.gap);
		this.onResourceProduced(taken);
	}
	onResourceProduced(amount) {
		console.logProduction( this.id+' stored '+amount );
		let oldAmount = this.amount;
		this.amount = Math.clamp( this.amount+amount, 0, this.capacity );
		return this.amount - oldAmount;	// how much was actually kept.
	}
	get consumptionPriority() {
		return 2;
	}
	consumeStorageSecond(amount) {
		return this._consume(amount);
	}
}

Bucket.Daily = class extends Bucket.Base {
	tickDayBegin() {
		this.amount = 0;
	}
	onResourceProduced(amount) {
		console.logProduction( this.id+' readies '+amount );
		this.amount = this.amount + amount;
		return amount;	// how much was actually kept.
	}
	get consumptionPriority() {
		return 1;
	}
	consumeVolatilesFirst(amount) {
		return this._consume(amount);
	}
}

// Buckets that release later hold no functions, so a saved sim holds none (Plan.md, phase 1: saving).
// Each knows its aspect and a description, and releases through aspect.release(bucket).
// period: a number of days, or [min,max) for a new random period each time.
Bucket.PendingPeriodic = class extends Bucket.Base {
	constructor(aspect,description,period) {
		super();
		console.assert( aspect && description, 'Bucket.PendingPeriodic needs an aspect and a description' );
		console.assert( Number.isFinite(period) || (Array.isArray(period) && period.length==2), 'Bucket.PendingPeriodic: period is days, or [min,max]' );
		this.aspect = aspect;
		this.description = description;
		this.periodSpec = period;
		this.period = this.rollPeriod();
		this.dayCount = 0;
	}
	rollPeriod() {
		return Array.isArray(this.periodSpec) ? Math.randInt(this.periodSpec[0],this.periodSpec[1]) : this.periodSpec;
	}
	tickDayBegin() {
		this.dayCount += 1;
		if( this.amount > 0 && this.dayCount >= this.period ) {
			this.aspect.release(this);
			this.amount = 0;
			this.period = this.rollPeriod();
			this.dayCount = 0;
		}
	}
	onResourceProduced(amount) {
		this.amount = this.amount + amount;
		return amount;	// how much was actually kept.
	}
}

Bucket.PendingChance = class extends Bucket.Base {
	constructor(aspect,description,chance,variance) {
		super();
		console.assert( aspect && description, 'Bucket.PendingChance needs an aspect and a description' );
		this.aspect = aspect;
		this.description = description;
		this.chance = chance;
		this.variance = variance;
	}
	tickDayEnd() {
		if( this.amount > 0 && Math.rng() < this.chance ) {
			this.aspect.release(this);
			this.amount = 0;
		}
	}
	onResourceProduced(amount) {
		this.amount = this.amount + ( amount * Math.rand(1-this.variance,1+this.variance) );
		return amount;	// how much was actually kept.
	}
}


Aspect.Base = class {
	constructor(community,setup) {
		Object.assign( this, setup );
		console.assert( this.id );
		this.isAspect  = true;
		this.community = community;
		this._bucketList = [];
	}
	init() {
	}
	initBuckets() {
		Object.each( this, (bucket,id) => {
			if( bucket instanceof Bucket.Base ) {
				this._bucketList.push(bucket);
				bucket.id = id;
			}
		});
	}
	traverse( fn ) {
		return this._bucketList.forEach( fn );
	}
	tickDayBegin() {
		this.traverse( bucket => bucket.tickDayBegin ? bucket.tickDayBegin() : null );
	}
	tickDayEnd() {
		this.traverse( bucket => bucket.tickDayEnd ? bucket.tickDayEnd() : null );
	}
	onResourceProduced(amount,person) {
		console.assert( this._bucketList.length <= 1);	// You should provide routing for more than one bucket.
		this.traverse( bucket => bucket.onResourceProduced ? bucket.onResourceProduced(amount) : null );
	}
	onResourceConsumed(amount) {
		let totalConsumed = 0;
		let consumeFn = (bucket,functionName) => {
		 	if( bucket[functionName] ) {
				let consumed = bucket[functionName](amount);
				amount -= consumed;
				totalConsumed += consumed;
			}
		}
		this.traverse( bucket => consumeFn( bucket, 'consumeVolatilesFirst' ) );
		this.traverse( bucket => consumeFn( bucket, 'consumeStorageSecond' ) );
		return totalConsumed;
	}
	generateSituations() {
	}
	toDays(amount) {
		let n = amount/this.population;
		if( n >= 1 || Math.floor(n)===n ) {
			return ''+Math.floor(n);
		}
		if( amount == 0 ) {
			return '0';
		}

		let stem = Math.floor(n);
		let fifths = ['\u2155','\u2155','\u2156','\u2157','\u2158']
		let f = Math.floor( (n-stem)*5 );
		return (stem===0 ? '' : ''+stem)+fifths[f];
	}
	get population() {
		return this.community.population;
	}
	get production() {
		return this.community.productionForAspect( this.id );
	}
	get productivity() {
		return this.production / this.community.population;
	}
	situationAdd(situation) {
		return this.community.situationList.add(situation);
	}
}

Aspect.Food = class extends Aspect.Base {
	constructor(community,setup) {
		super(community,setup)
		/*
			farm	- every 30
			pasture - every 5 days
			hunting	- every day 50% chance for double yield
			foodCaravan - arrives every 15-20 days with that much food
			garden	- daily
			grocery	- daily, but really it doesn't produce food in just distributes it
		*/
		let pop = this.community.population;
		console.assert(pop);

		this.silos		= new Bucket.Storage(Aspect.Food.storeDays*pop,1.0);	// full at the start (Ken, 16 Dec 2026, d2)
		this.farm		= new Bucket.PendingPeriodic( this, 'The harvest', 30 );
		this.pasture	= new Bucket.PendingPeriodic( this, 'Pastured animals', 5 );
		this.hunting	= new Bucket.PendingChance( this, 'Hunters', 0.10, 0.0 );
		this.fishing	= new Bucket.PendingChance( this, 'Fishers', 0.70, 0.0 );
		this.foodCaravan= new Bucket.PendingPeriodic( this, 'A caravan', [10,20] );
		this.garden		= new Bucket.Daily();
		this.grocery	= new Bucket.Daily();
		this.yieldToday	= {};	// what each food place has given today, by its id
	}
	get storageDays() {
		return this.toDays(this.silos.amount);
	}
	// How hungry the town is: 0 with its stores full, 1 with them empty.
	get hunger() {
		return 1 - this.silos.amount / this.silos.capacity;
	}
	tickDayBegin() {
		// The stores grow with the town: room for everyone here now, visitors too; never smaller (Ken, d3).
		this.silos.capacity = Math.max( this.silos.capacity, Aspect.Food.storeDays * this.population );
		// What the gardens and grocers made yesterday and no one ate goes into the stores, as far as they hold.
		this.silos.onResourceProduced( this.garden.amount + this.grocery.amount );
		this.yieldToday = {};
		super.tickDayBegin();
	}
	release(bucket) {
		this.store( bucket.amount, bucket.description );
	}
	store(food,sourceDescription) {
		this.silos.onResourceProduced( food );
		this.community.events.emit( 'situation', sourceDescription+' added '+this.toDays(food)+' food.' );
	}
	// A food worker's day (Ken, 16 Dec 2026): never less than an ordinary day's, whatever the town's mood (d4), and
	// more than the town eats (plenty, d1); harder the hungrier the town is ("during times of hunger, farmers work
	// harder"); but each food place yields only so much a day ("the yield of the land and waters might be finite").
	onResourceProduced(amount,person) {
		let venue = person.venue;
		let bucketId = venue.type.id;
		console.assert( this[bucketId] && this[bucketId].isBucket );
		let ordinary = person.jobFocus.workerImpact * Aspect.Food.plenty;
		let worked = Math.max( amount, person.jobFocus.workerImpact ) * Aspect.Food.plenty * (1 + Aspect.Food.hungerEffort * this.hunger);
		let most = Aspect.Food.landYield * ordinary * venue.workerArray.filter( w => w.isAlive ).length;
		let yielded = this.yieldToday[venue.id] || 0;	// none yet today: nothing
		let got = Math.max( 0, Math.min( worked, most - yielded ) );
		this.yieldToday[venue.id] = yielded + got;
		this[bucketId].onResourceProduced(got,person);
	}
}
// Food, as data (Ken, 16 Dec 2026: "make food fairly plentiful, and fill any storehouses easily, so we don't have
// starving towns"; what the stores can't hold is lost).
Aspect.Food.storeDays = 14;	// the stores hold this many days' food for everyone here
Aspect.Food.plenty = 1.5;	// an ordinary day's food work feeds this many times the town
Aspect.Food.hungerEffort = 0.5;	// with the stores empty, food workers work this much harder
Aspect.Food.landYield = 1.25;	// a food place gives at most this many times its ordinary day's yield

Aspect.Water = class extends Aspect.Base {
	constructor(community,setup) {
		super(community,setup);
		let pop = this.community.population;
		this.pantries = new Bucket.Storage(1*pop,1.0);	// Must be first to be consumed first.
		this.cisterns = new Bucket.Storage(3*pop,1.0);
	}
	tickDayBegin() {
		// Pantries capacity is determines, and everyone restocks from cisterns.
		this.pantries.capacity = this.community.householdList.sum( household => household.bedsAvailable );
		this.pantries.fillFrom( this.cisterns );
	}
	get storageDays() {
		return this.toDays(this.cisterns.amount+this.pantries.amount);
	}
	onResourceConsumed(amount) {
		return super.onResourceConsumed( amount );
	}
	onResourceProduced(amount) {
		this.cisterns.onResourceProduced( amount );
	}
}

Aspect.Sleep = class extends Aspect.Base {
	constructor(community,setup) {
		super(community,setup);
	}
	get percentOperational() {
		return this.production / this.community.population;
	}
	get production() {
		let beds = this.community.householdList.sum( household => household.bedsAvailable );
		return beds;
	}
}

Aspect.Leisure = class extends Aspect.Base {
	constructor(community,setup) {
		super(community,setup);
	}
}


Aspect.Health = class extends Aspect.Base {
	constructor(community,setup) {
		super(community,setup);
		this.medicalHelp = new Bucket.Daily();
	}		
}

Aspect.Gear = class extends Aspect.Base {
	constructor(community,setup) {
		super(community,setup);
		let pop = this.community.population;
		this.gearCache = new Bucket.Storage(1*pop,1.0);
	}
	get percentOperational() {
		let gearCount = this.community.personList.sum( person => person.statGet('gear') > 0 );
		return gearCount / this.community.population;
	}
}

Aspect.Venue = class extends Aspect.Base {
	constructor(community,setup) {
		super(community,setup);
		this.construction = new Bucket.Daily();
	}
	get percentOperational() {
//		this.community.venueList.traverse( venue => console.log(venue.isOperational ? venue.workerCapacity : 0,venue.id ) );
		let venueCount = this.community.venueList.sum( venue => venue.isOperational ? venue.workerCount : 0 );
		return venueCount / this.community.population;
	}
}

// Someday give 50% weight to the ruler, and only 50% to all other servitors.
Aspect.Leadership = class extends Aspect.Base {
}

Aspect.Family = class extends Aspect.Base {
}

// Something happening to the community for a while: a famine, a festival. It runs its hooks
// on its first day and every day after, until destroyed.
Aspect.Situation = class {
	constructor(data) {
		Object.assign( this, data );
		this.isFirstDay = true;
	}
	destroy() {
		this.dead = true;
		if( this.onDestroy ) {
			this.onDestroy.call(this,this);
		}
	}
	tickDay() {
		if( this.isFirstDay ) {
			if( this.onFirstDay ) {
				this.onFirstDay.call(this,this);
			}
			this.isFirstDay = false
			if( this.dead ) return;
		}
		if( this.onDaily ) {
			this.onDaily.call(this,this);
		}
	}
}

Aspect.Wisdom = class extends Aspect.Base {
	constructor(community,setup) {
		super(community,setup);
		this.bonusList = new ListManager;
	}
	init() {
		// Just for testing.
//		this.bonusList.add( new Bonus(
//			'magicHat',
//			(jobType) => jobType.id=='entertainment' ? 0.5 : 0.0
//		));
	}
	getBonus(jobType) {
		return this.bonusList.sum( bonus => bonus.bonusFn.call(bonus,jobType) );
	}
}

class AspectHash extends HashManager {
	constructor() {
		super();
	}
}

Aspect.Bucket = Bucket;	// exported so saving knows its classes

return {
	Aspect: Aspect,
	AspectHash: AspectHash
}

});
