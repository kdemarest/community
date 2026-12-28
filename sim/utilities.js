// STATIC UTILITY FUNCTIONS
Module.add('utilities',function(){

	//
	// MATH
	//
	Math.clamp = function(value,min,max) {
		return Math.max(min,Math.min(max,value));
	}

	// The model's one source of randomness, seeded, so a seed gives the same town every time
	// (Plan.md, phase 1). The model never calls Math.random.
	// sfc32, seeded through splitmix32: fast, and good enough for a game.
	Math.seedRandom = function(seed) {
		console.assert( Number.isInteger(seed) && seed >= 0, 'Math.seedRandom needs a whole number, not '+seed );
		let s = seed >>> 0;
		let split = () => {
			s = (s + 0x9e3779b9) >>> 0;
			let z = s;
			z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
			z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
			return (z ^ (z >>> 16)) >>> 0;
		};
		let a = split(), b = split(), c = split(), d = split();
		Math.rng = function() {
			a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
			let t = (a + b) | 0;
			a = b ^ (b >>> 9);
			b = (c + (c << 3)) | 0;
			c = (c << 21) | (c >>> 11);
			d = (d + 1) | 0;
			t = (t + d) | 0;
			c = (c + t) | 0;
			return (t >>> 0) / 4294967296;
		};
		// Where the sequence stands, for saving; and setting it back, for loading.
		Math.rngState = () => [a>>>0, b>>>0, c>>>0, d>>>0];
		Math.rngRestore = (state) => {
			console.assert( Array.isArray(state) && state.length==4 && state.every(Number.isInteger), 'Math.rngRestore needs four whole numbers' );
			[a,b,c,d] = state;
		};
	}
	// A fresh seed for a new town, when none was asked for. Not from Math.rng, which may not be seeded yet.
	Math.freshSeed = function() {
		return Math.floor( Math.random() * 1000000000 );
	}
	// Seeded once at load, so the modules' own setup is repeatable; Sim seeds it again for its town.
	Math.seedRandom(0);

	// Does not include max.
	Math.randInt = function(min, max) {
		return Math.floor(Math.rng() * (max - min)) + min;
	}
	Math.rand = function(min, max) {
		return Math.rng()*(max-min)+min;
	}
	Math.fChance = function(percent) {
		console.assert( percent >= 0.0 && percent <= 1.0 );
		return Math.rng() < percent;
	}

	Math.fixed = function(value,decimals) {
		let p = Number.parseFloat(value).toString().split('.');
		if( p[1] == undefined ) p[1] = '0';
		while( p[1].length < decimals ) p[1]+='0';
		return p[0]+'.'+p[1].substr(0,decimals);
	}
	// Takes a number 0.0 to 1.0
	Math.percent = function(value,decimals=0) {
		let p = 100*Math.pow(10,decimals);
		let n = '            '+Math.floor(value*p);
		n = n.substr(0,n.length-decimals)+(decimals>0 ? '.'+n.substr(n.length-decimals) : '');
		return n.substr(-(3+decimals));
	}

	//
	// NUMBER
	//

	//
	// STRING
	//

	String.validGender = function(s) {
		return s=='M' || s=='F';
	}
	String.capitalize = function(s) {
	    return s.charAt(0).toUpperCase() + s.slice(1);
	}
	String.uncamel = function(id) {
		let s = '';
		for( let i=0 ; i<id.length ; ++i ) {
			let c = id.charAt(i);
			s += c != c.toLowerCase() ? ' '+c.toLowerCase() : c;
		}
		return s;
	}

	//
	// ARRAY
	//

	Array.filterInPlace = function(a, condition, thisArg) {
		let j = 0;
		// I made this a for loop to optimize speed.
		for( let i=0 ; i<a.length ; ++i ) {
			let e = a[i];
			if (condition.call(thisArg, e, i, a)) {
				if (i!==j) a[j] = e; 
				j++;
			}
		}

		a.length = j;
		return a;
	}
	Array.shuffle = function(array) {
		for (let i = array.length - 1; i > 0; i--) {
			let j = Math.floor(Math.rng() * (i + 1));
			[array[i], array[j]] = [array[j], array[i]];
		}
		return array;
	}
	Array.joinAnd = function(a) {
		let s = '';
		for( let i=0 ; i<a.length ; ++i ) {
			if( i>0 ) {
				if( i==a.length-1 ) {
					s += ', and ';
				}
				else {
					s+= ', ';
				}
			}
			s += a[i];
		}
		return s;
	}

	//
	// OBJECT
	//

	Object.isEmpty = function(obj) {
		for(var key in obj) {
			if(Object.hasOwn(obj,key))
				return false;
		}
		return true;
	}
	Object.count = function(obj) {
		let count = 0;
		for(var key in obj) {
			if(Object.hasOwn(obj,key))
				++count;
		}
		return count;
	}
	Object.each = function(obj,fn) {
		for( let key in obj ) {
			if( fn(obj[key],key) === false ) {
				break;
			}
		}
	}
	Object.map = function(obj,fn) {
		let result = {};
		Object.each(obj,(value,key)=>result[key]=fn(value,key));
		return result;
	}

	// Produces a new object composed of each key that the fn returned true for.
	Object.filter = function(obj,fn) {
		let result = {};
		for( let key in obj ) {
			if( fn(obj[key],key) ) {
				result[key] = obj[key];
			}
		}
		return result;
	}
	Object.find = function(obj,fn) {
		for( let key in obj ) {
			if( fn(obj[key],key) ) {
				return obj[key];
			}
		}
		return false;
	}

	Date.makeUid = (function() {
		let codes = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
		let counter = 0;

		// Ids are a count, not the time, so the same seed makes the same ids (Plan.md, phase 1).
		let uidFn = function() {
			counter += 1;
			let n = counter;
			let uid = '';
			while( n > 0 ) {
				let q = n - Math.floor(n/codes.length)*codes.length;
				n = Math.floor(n/codes.length);
				uid += codes.charAt(q);
			}
			return uid;
		}
		uidFn.reset = () => { counter = 0; };
		uidFn.getCount = () => counter;
		uidFn.setCount = (n) => {
			console.assert( Number.isInteger(n) && n >= 0, 'Date.makeUid.setCount needs a whole number' );
			counter = n;
		};
		return uidFn;
	})();

	class Finder {
		constructor(source) {
			if( source && !Array.isArray(source) ) {
				this.result = Object.values( source );
			}
			else {
				this.result = source ? source.slice() : [];
			}
		}
		filter(fn) {
			if( fn ) {
				this.result = this.result.filter(fn);
			}
			return this;
		}
		pick( fn ) {
			let n = Math.randInt(0,this.result.length);
			return this.result[n];
		}
	}

	class ListManager {
		constructor(list=[]) {
			this.list = list;
			this.validatorKey = null;
		}
		// The name of a property every element must have truthy, such as 'isAlive'. A name, not a
		// function, so a saved list holds no functions (Plan.md, phase 1: saving).
		setValidator(validatorKey) {
			console.assert( typeof validatorKey == 'string', 'ListManager.setValidator takes a property name' );
			this.validatorKey = validatorKey;
			return this;
		}
		get length() {
			return this.list.length;
		}
		add( element ) {
			console.assert( element, 'ListManager.add needs an element' );
			// The validator says what may be in this list; it was called and ignored (code review, C1).
			if( this.validatorKey && !element[this.validatorKey] ) {
				throw new Error( 'ListManager.add: '+(element.id || element)+' is not '+this.validatorKey+', which this list requires' );
			}
			this.list.push( element );
			return element;
		}
		push( element ) {
			return this.add(element);
		}
		duplicate() {
			let m = new this.constructor();
			m.list = this.list.slice();
			m.validatorKey = this.validatorKey;
			return m;
		}
		filter( fn ) {
			return this.list.filter(fn);
		}
		remove( fn ) {
			return Array.filterInPlace( this.list, (...args)=>!fn(...args) );
		}
		map( fn ) {
			return this.list.map( fn );
		}
		find( fn ) {
			return this.list.find( fn );
		}
		sort( fn ) {
			return this.list.sort( fn );
		}
		best( fn ) {
			let bestDelta = null;
			let bestElement = null;
			this.traverse( element => {
				let delta = fn(element);
				if( delta === false ) {
					return;
				}
				if( bestDelta === null || delta < bestDelta ) {
					bestDelta = delta;
					bestElement = element;
				}
			});
			return bestElement;
		}
		pick(fn) {
			if( !fn ) {
				fn = () => { return true; };
			}
			let legalList = this.list.filter( fn );
			let n = Math.randInt(0,legalList.length);
			return legalList[n];
		}
		get finder() {
			return new Finder(this.list);
		}
		count(fn) {
			return this.sum( element => fn(element) ? 1 : 0 );
		}
		sum(fn) {
			let total = 0;
			this.traverse( element => total += fn(element) );
			console.assert( Number.isFinite(total) );
			return total;
		}
		reduce(fn) {
			return this.list.reduce(fn);
		}
		traverse( fn ) {
			return this.list.forEach( fn );
		}
		shuffle() {
			let a = Array.shuffle( this.list );
			console.assert( a===this.list && a[0] !== undefined ); 
			return this.list;
		}
	}

	class HashManager {
		constructor() {
			this.hash = {};
		}
		add(id,data) {
			console.assert( !data.id || data.id == id );
			this.hash[id] = data;
			data.id = id;
		}
		get(id) {
			return this.hash[id];
		}
		get count() {
			return Object.count(this.hash);
		}
		find(fn) {
			return Object.find( this.hash, fn );
		}
		traverse(fn) {
			return Object.each( this.hash, fn );
		}
	}

	return { Finder, ListManager, HashManager };
});