Module.add( 'save', ()=>{

// Saving and loading the sim as JSON (Plan.md, phase 1). The /note and /undo bundles, the tests
// and the generated minds rest on it.
//
// It saves the whole object graph from one root, every object once, with references between them
// by number, so shared and circular references come back exactly. Three kinds of things are not
// written out:
//   - Static data (job types, venue types, quest data, name lists...): anything reachable from a
//     module's exports. It is saved as its path ('JobTypeHash.farmer') and found again on load.
//   - Transient fields, which a class names in saveTransient and rebuilds in afterLoad()
//     (an EventSink's listeners: whoever watches listens again).
//   - Functions: a live object holding one is an error, named with its path. The sim keeps data,
//     and code lives in classes and static data (Plan.md: stored closures were replaced).
//
// Objects are rebuilt without running their constructors: Object.create(prototype), then their
// own fields. Each class must be exported by some module, or the save names it as unknown.
//
//   Save.write(root) -> JSON text      Save.read(text) -> root
//   Save.snapshot(root) -> { restore() }: the sim as it is now, kept in memory, put back later in place (/undo, below)
//   Format: { format, version, rng, uid, objects: [ {c:'Class', f:{...}} | {f:{...}} | {a:[...]} ] }
//   A value is a number, string, boolean or null, or a marker: {r:n} an object, {s:'path'} static
//   data, {u:1} undefined, {n:'NaN'} a number JSON can't hold.

let FORMAT = 'community-save';
let VERSION = 2;	// 2: where is an Area and a place, the town's map gone (22 Dec 2026); a save of 1 has circles

// Live objects of these classes in static data would mean the sim's state leaked into it.
let LIVE_CLASS_NAMES = ['Sim','World','Community','Person','Venue','Household'];

let Save = {};

// Every class exported by any module, by its export path ('Person', 'Aspect.Food', 'Time.Clock'),
// and every object reachable from the exports that isn't a class: the static data. Made once, when
// this module runs, after every other module and before any sim exists: so nothing live is in it
// (later, the GUI's singletons point into the sim, and a walk then would take the sim for static data).
let catalogMade = null;
function catalog() {
	console.assert( catalogMade, 'Save: the catalog is made when save.js\'s module runs' );
	return catalogMade;
}
function makeCatalog() {
	let classByName = {};
	let nameByClass = new Map();
	let staticByPath = {};
	let pathByStatic = new Map();
	let seen = new Set();

	let isClass = v => typeof v === 'function' && v.prototype && v.prototype.constructor === v;

	let visit = (value,path) => {
		if( value === null || (typeof value !== 'object' && typeof value !== 'function') ) return;
		if( seen.has(value) ) return;
		seen.add(value);
		if( isClass(value) ) {
			if( nameByClass.has(value) ) return;
			classByName[path] = value;
			nameByClass.set(value,path);
			// A class's static properties: nested classes (Person.Text) and static data (Stats.baseList).
			for( let key of Object.getOwnPropertyNames(value) ) {
				if( key==='prototype' || key==='length' || key==='name' ) continue;
				let desc = Object.getOwnPropertyDescriptor(value,key);
				if( 'value' in desc ) visit( desc.value, path+'.'+key );
			}
			return;
		}
		if( typeof value === 'function' ) return;	// a plain function in static data: it stays there
		staticByPath[path] = value;
		pathByStatic.set(value,path);
		for( let key of Object.keys(value) ) {
			let desc = Object.getOwnPropertyDescriptor(value,key);
			if( 'value' in desc ) visit( desc.value, path+'.'+key );
		}
	};

	for( let moduleId in Module.list ) {
		let globals = Module.list[moduleId].globals;
		for( let name in globals ) {
			visit( globals[name], name );
		}
	}
	for( let path in staticByPath ) {
		let ctor = staticByPath[path].constructor;
		let name = ctor && nameByClass.get(ctor);
		if( name && LIVE_CLASS_NAMES.includes(name) ) {
			throw new Error( 'Save: static data at '+path+' holds a live '+name+': the sim\'s state leaked into a module\'s exports' );
		}
	}
	return { classByName, nameByClass, staticByPath, pathByStatic };
}

function transientOf(obj) {
	let list = obj.constructor && obj.constructor.saveTransient;
	console.assert( !list || Array.isArray(list), 'Save: saveTransient must be an array of field names' );
	return list || [];
}

// Every object reachable from root, encoded: { objects (the entries), queue (the live objects, in the same order) }.
function encodeGraph(root) {
	console.assert( root && typeof root === 'object', 'Save.write needs an object' );
	let cat = catalog();
	let indexOf = new Map();
	let objects = [];
	let queue = [];
	let pathOf = [];

	let encode = (value,path) => {
		if( value === undefined ) return { u: 1 };
		if( value === null || typeof value === 'string' || typeof value === 'boolean' ) return value;
		if( typeof value === 'number' ) {
			return Number.isFinite(value) ? value : { n: String(value) };
		}
		if( typeof value === 'function' ) {
			throw new Error( 'Save: '+path+' is a function. The sim must hold data: name the behavior instead (as Bucket.PendingPeriodic does)' );
		}
		if( typeof value !== 'object' ) {
			throw new Error( 'Save: '+path+' is a '+(typeof value)+', which Save can\'t write' );
		}
		if( cat.pathByStatic.has(value) ) return { s: cat.pathByStatic.get(value) };
		if( !indexOf.has(value) ) {
			indexOf.set(value,objects.length);
			objects.push(null);
			queue.push(value);
			pathOf.push(path);
		}
		return { r: indexOf.get(value) };
	};

	encode(root,'root');
	for( let i=0 ; i<queue.length ; i++ ) {
		let obj = queue[i];
		let path = pathOf[i];
		if( Array.isArray(obj) ) {
			objects[i] = { a: obj.map( (v,k) => encode(v,path+'.'+k) ) };
			continue;
		}
		let proto = Object.getPrototypeOf(obj);
		let entry = {};
		// A plain object's prototype is the end of the chain (any realm's Object.prototype: tools/sim.js runs in a vm).
		if( Object.getPrototypeOf(proto) !== null ) {
			if( obj instanceof Map || obj instanceof Set || obj instanceof Date ) {
				throw new Error( 'Save: '+path+' is a '+obj.constructor.name+', which Save doesn\'t write yet' );
			}
			let name = cat.nameByClass.get(proto.constructor);
			if( !name ) {
				throw new Error( 'Save: '+path+' is a '+(proto.constructor.name || 'class with no name')+', which no module exports. Export it so Save can rebuild it' );
			}
			entry.c = name;
		}
		let skip = transientOf(obj);
		let fields = {};
		for( let key of Object.keys(obj) ) {
			if( skip.includes(key) ) continue;
			fields[key] = encode( obj[key], path+'.'+key );
		}
		entry.f = fields;
		objects[i] = entry;
	}
	return { objects, queue };
}

Save.write = function(root) {
	return JSON.stringify({
		format: FORMAT,
		version: VERSION,
		rng: Math.rngState(),
		uid: Date.makeUid.getCount(),
		objects: encodeGraph(root).objects
	});
};

// The sim as it is now, to put back later in place (Plan.md 10.5, /undo; Ken, 14 Dec 2026): each object reachable
// now gets its own fields back, and stays the same object, so whatever holds it (the talk simulator's closures, a
// Person found before) still holds the sim. Objects made since are dropped wherever the sim held them; transient
// fields are left as they are.
Save.snapshot = function(root) {
	let { objects, queue } = encodeGraph(root);
	let rng = JSON.stringify(Math.rngState());
	let uid = Date.makeUid.getCount();
	let cat = catalog();
	let decode = value => {
		if( value === null || typeof value !== 'object' ) return value;
		if( value.r !== undefined ) return queue[value.r];
		if( value.s !== undefined ) return cat.staticByPath[value.s];
		if( value.u ) return undefined;
		return Number(value.n);
	};
	return {
		restore() {
			objects.forEach( (entry,i) => {
				let obj = queue[i];
				if( entry.a ) { obj.length = 0; entry.a.forEach( v => obj.push(decode(v)) ); return; }
				let skip = transientOf(obj);
				for( let key of Object.keys(obj) ) if( !skip.includes(key) ) delete obj[key];
				let setters = settersOf(obj);
				for( let key in entry.f ) {
					let value = decode(entry.f[key]);
					if( setters.has(key) || key === '__proto__' ) Object.defineProperty( obj, key, { value: value, writable: true, enumerable: true, configurable: true } );
					else obj[key] = value;
				}
			});
			Math.rngRestore(JSON.parse(rng));
			Date.makeUid.setCount(uid);
		}
	};
};

// The names with a setter (or a getter alone, which assignment can't pass) anywhere on an object's
// prototype chain: made once per prototype.
let settersByProto = new Map();
function settersOf(obj) {
	let proto = Object.getPrototypeOf(obj);
	if( !settersByProto.has(proto) ) {
		let names = new Set();
		for( let p = proto ; p ; p = Object.getPrototypeOf(p) ) {
			for( let key of Object.getOwnPropertyNames(p) ) {
				let desc = Object.getOwnPropertyDescriptor(p,key);
				if( desc.set || desc.get || desc.writable === false ) names.add(key);
			}
		}
		settersByProto.set(proto,names);
	}
	return settersByProto.get(proto);
}

Save.read = function(text) {
	let data = JSON.parse(text);
	if( data.format !== FORMAT ) throw new Error( 'Save.read: not a community save (format '+data.format+')' );
	if( data.version !== VERSION ) throw new Error( 'Save.read: save version '+data.version+', but this code reads version '+VERSION+(data.version === 1 ? ': a save from before the town\'s map was gone (22 Dec 2026), its people placed by circles; start a new game (/newgame)' : '') );
	let cat = catalog();

	// First every object, empty, so references can point anywhere; then their fields.
	let objects = data.objects.map( (entry,i) => {
		if( entry.a ) return [];
		if( entry.c === undefined ) return {};
		let ctor = cat.classByName[entry.c];
		if( !ctor ) throw new Error( 'Save.read: object '+i+' is a '+entry.c+', which no module exports now' );
		return Object.create(ctor.prototype);
	});

	// where is a function making the place's name, called only for an error: a save has ~100,000
	// values, and building each name took most of a load's time (Ken: toolchain speed).
	let decode = (value,whereFn) => {
		let where = () => whereFn();
		if( value === null || typeof value !== 'object' ) return value;
		if( value.r !== undefined ) {
			if( objects[value.r] === undefined ) throw new Error( 'Save.read: '+where()+' refers to object '+value.r+', which isn\'t in the save' );
			return objects[value.r];
		}
		if( value.s !== undefined ) {
			if( !(value.s in cat.staticByPath) ) throw new Error( 'Save.read: '+where()+' is the static data '+value.s+', which no longer exists' );
			return cat.staticByPath[value.s];
		}
		if( value.u ) return undefined;
		if( value.n !== undefined ) return Number(value.n);
		throw new Error( 'Save.read: '+where()+' holds a value Save didn\'t write: '+JSON.stringify(value) );
	};

	data.objects.forEach( (entry,i) => {
		let obj = objects[i];
		if( entry.a ) {
			entry.a.forEach( (v,k) => obj.push( decode(v,() => 'object '+i+'['+k+']') ) );
			return;
		}
		let setters = settersOf(obj);
		for( let key in entry.f ) {
			let value = decode(entry.f[key],() => 'object '+i+'.'+key);
			// Assignment would run a class's setter of the same name (or set __proto__): defineProperty then.
			// It is several times slower, so only where it's needed (Ken: toolchain speed).
			if( setters.has(key) || key === '__proto__' ) Object.defineProperty( obj, key, { value: value, writable: true, enumerable: true, configurable: true } );
			else obj[key] = value;
		}
	});
	objects.forEach( obj => {
		if( !Array.isArray(obj) && typeof obj.afterLoad === 'function' ) obj.afterLoad();	// only classes with transient fields have one
	});

	Math.rngRestore(data.rng);
	Date.makeUid.setCount(data.uid);
	return objects[0];
};

// save.js must be the last module, so the catalog sees every other module's exports.
for( let moduleId in Module.list ) {
	if( moduleId !== 'save' && !Module.list[moduleId].hasRun ) {
		throw new Error( 'Save: module '+moduleId+' runs after save.js: load save.js last, so saving knows its exports' );
	}
}
catalogMade = makeCatalog();

// Static data added after the modules loaded (a quest file tools/quests.js loads, Quest.Data.<id> = ...)
// joins the catalog here. Only before any sim is built: a walk later would take the sim, which the
// page's singletons point into, for static data.
Save.recatalog = function() {
	catalogMade = makeCatalog();
};

return {
	Save: Save
}

});
