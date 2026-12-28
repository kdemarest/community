Module.add( 'wglMake', ()=>{

// DRAFT, vox's half: a place from the door made real, and an honest account of it, line by line. It changes nothing of vox's: it writes only what
// vox takes already (a story plan changed, updates to the area's room recipes, a cast, the sim's staged records), and has vox's own Compose build it.
//
//   WglMake.make(place, { seed, tries })   -> { comp, seed, tried, ms, account }, or throws if no seed of those tried could be built at all
//     account   [ { line, say, is, why } ]: one for each thing the text says. is:
//       'built'    it's there: looked for in the finished place, not only asked for
//       'partly'   it's there, but less than was said (why)
//       'missed'   vox can do it, and in this one it didn't come out (why)
//       'cannot'   vox has no way to do it (why)
//       'no words' the language itself has none (a lacks line)
//
// Each line is read by its row of AreaSays or RoomSays into the order (o) and gives back what to look for: { look(comp) -> null, or what's wrong },
// { partly: why, look }, or { cannot: why }. A room is made to be what it should be by its purpose: the story draws purposes by the
// seed, so the seeds are gone through till one draws them so (stories take a moment each: pins), and of those the first few are built
// and looked at, and the best kept.

let { Pace, Sizes, Lights } = WglWords, { MineKinds, MineStates } = MineParts;
let Hash = (s) => { let h = 7; for( let c of s ) h = ( h*31 + c.charCodeAt(0) ) % 1000003; return h; };
let StoryTries = 4000;
let Many = { few: 2, some: 3, many: 6 };
let StandsAs = 'hard';	// a creature's difficulty, unless said

// ---------- looking at what was built ----------

let spaceOf = (comp,id) => comp.spaces.find( s => s.id == id );
let planOf = (comp,id) => comp.carving.layout.rooms[id].plan;
let standingIn = (comp,id) => comp.carving.standing.filter( e => e.space == id );
let livesThere = (comp,only) => comp.carving.standing.filter( e => e.from == 'room' && !( e.is && e.is.boss ) && ( only === null || e.space == only ) ).map( e => e.kind || e.flock );
let brightest = (comp,id) => Math.max( 0, ...comp.carving.layout.rooms[id].inside.lights.map( l => l.strength ) );
let strangers = (comp,only,kinds) => { let odd = [ ...new Set( livesThere( comp, only ).filter( k => !kinds.includes( k ) ) ) ]; return odd.length ? odd.join( ', ' )+' live there too' : null; };

// ---------- what an area says ----------

let blu = (o) => o.organizer == 'blu';
let AreaSays = {
	rooms: (o,p) => {
		if( o.organizer == 'mine' ) return { partly: 'a mine is dug as levels of rooms: which are easy or hard sets their use, not the order one comes to them', look: (c) => c.carving.story.mainRooms.length == p.items.length+1 ? null : 'not that many' };
		return { look: (c) => { let got = c.carving.story.mainRooms.slice( 1 ).map( r => r.difficulty ).join(''); return got == o.plan.pacing ? null : 'they came as '+got; } };
	},
	goes: (o,p) => {
		let w = p.items[0].what;
		Object.assign( o.plan, { down: { descend: 100, climb: 0 }, up: { descend: 0, climb: 100 }, level: { descend: 0, climb: 0 } }[w] );
		let end = (c) => c.carving.story.climax.level;
		if( w == 'level' ) return { partly: 'a dungeon always goes down at least once (js/story.js, makeMainPath)', look: (c) => end( c ) >= -1 ? null : 'the last room is '+(-end( c ))+' levels down' };
		return { look: (c) => ( w == 'down' ? end( c ) < 0 : end( c ) > 0 ) ? null : 'the last room is '+( end( c ) == 0 ? 'level with the way in' : Math.abs( end( c ) )+' '+( end( c ) < 0 ? 'down' : 'up' ) ) };
	},
	water: (o,p) => {
		let w = p.items[0].what;
		if( !blu( o ) ) return { cannot: 'a mine floods by its state, not as asked (MineStates, flood)' };
		o.plan.flood = w == 'dry' ? null : { chance: 100, under: 50, depths: { [ w.split(' ')[0] ]: 1 } };
		let got = (c) => c.carving.floods.length ? c.carving.floods[0].depth : null;
		return { look: (c) => ( w == 'dry' ? got( c ) === null : got( c ) == w.split(' ')[0] ) ? null : got( c ) === null ? 'it stayed dry: no room low enough' : 'it is '+got( c )+' deep' };
	},
	traps: (o,p) => {
		let w = p.items[0].what;
		o.plan.traps = w;
		return { look: (c) => ( c.carving.trapSites.length > 0 ) == ( w != 'none' ) ? null : c.carving.trapSites.length+' traps' };
	},
	light: (o,p) => {
		o.allRooms.push( { $set: { [ 'room.light' ]: Lights[p.items[0].what] } } );
		return p.items[0].what == 'none' ? { partly: 'the least light is a faint one: no room can be asked to be dark', look: () => null } : { partly: 'the rooms only: the halls keep their own', look: () => null };
	},
	lives: (o,p) => {
		if( o.organizer == 'mine' ) return { cannot: 'who dwells in a mine is its state\'s to say (MineStates, dwellers)' };
		if( p.items.some( i => i.what == 'nothing' ) ) return { cannot: 'how many live in a room is the theme\'s (DressThemes, entities), which no order can change: never none' };
		let kinds = p.items.map( i => i.what );
		o.allRooms.push( { $set: { 'dress.kinds': kinds } } );
		o.lives = kinds;
		let swim = DressThemes[o.theme].swimmers ? DressThemes[o.theme].swimmers.kinds : [], less = [];
		if( p.items.some( i => i.how.length ) ) less.push( 'which, but not how many: few or many is the theme\'s' );
		if( swim.length ) less.push( swim.join(', ')+' in its water too, always' );
		return { partly: less.join('; ') || null,
			look: (c) => strangers( { carving: { standing: c.carving.standing.filter( e => !o.ownLives.includes( e.space ) ) } }, null, kinds.concat( swim ) ) };
	},
	'built by': (o,p) => { o.plan.builders = p.items[0].what; return { look: (c) => c.spaces.some( s => s.role && s.builders == p.items[0].what ) ? null : 'no room of it is' }; },
	state: (o,p) => {
		let w = p.items[0].what;
		if( w == 'ruined' ) { o.plan.dilapidated = true; return { look: (c) => c.carving.story.plan.dilapidated ? null : 'it isn\'t' }; }
		if( o.organizer != 'mine' ) return { cannot: 'only a mine can be '+w };
		return { look: (c) => c.organizer.state == w ? null : 'it is '+c.organizer.state };	// orderOf reads it first
	},
	'dug for': (o,p) => o.organizer != 'mine' ? { cannot: 'only a mine is dug for anything' } : { look: (c) => c.organizer.purpose == p.items[0].what ? null : 'it is dug for '+c.organizer.purpose },
	locks: (o,p) => {
		if( !blu( o ) ) return { cannot: 'a mine has no locks: a pickaxe goes round any' };
		let n = /^\d+$/.test( p.items[0].what ) ? Number( p.items[0].what ) : p.items.length, all = [].concat( ...Object.values( StoryPlans ).map( s => s.locks ) );
		o.plan.keyLocks = n;
		if( n != p.items[0].what ) o.plan.locks = p.items.map( i => all.find( l => l.lock == i.what ) );
		return { look: (c) => { let k = c.carving.story.keyLocks; return k.length != n ? k.length+' locks' : o.plan.locks.length == n && k.some( l => !o.plan.locks.some( q => q.lock == l.lock ) ) ? 'they are '+k.map( l => l.lock ).join(', ') : null; } };
	},
	treasure: (o,p) => { let n = Number( p.items[0].what ); o.plan.treasureSpurs = n; return { look: (c) => { let got = c.spaces.filter( s => s.role == 'treasure' ).length; return got == n ? null : got+' treasure rooms'; } }; },
	'crossed by': (o,p) => {
		if( !blu( o ) ) return { cannot: 'nothing crosses a mine\'s rock' };
		for( let i of p.items ) o.finish[i.what] = true;
		return { look: (c) => { let no = p.items.filter( i => !c.cuts.some( x => x.kind == i.what && !( x.made && x.made.none ) ) ); return no.length ? 'no '+no.map( i => i.what ).join(', ')+' found a way through' : null; } };
	},
	from: () => ( { cannot: 'a dungeon always opens onto the town: no gate from another place leads to one but a largo\'s own (AreaKinds, sims)' } ),
};

// ---------- what a room says: r, { id: its space's or null, purpose, role, layout: its RoomThemes row, set: an update to its recipe } ----------

let RoomSays = {
	size: (o,r,p) => {
		let w = p.items[0].what, [a,b] = Sizes[w];
		if( o.organizer == 'mine' ) return { cannot: 'a mine\'s rooms are dug at the sizes its kind says' };
		r.$set['room.min'] = [a,b];
		return { look: (c) => { let s = planOf( c, r.id ).outline, big = Math.min( s.w, s.d ), long = Math.max( s.w, s.d ); return big < a ? 'it is '+s.w+' by '+s.d : w == 'small' && long > 14 ? 'it had to grow to '+s.w+' by '+s.d : null; } };
	},
	shape: (o,r,p) => {
		let may = r.layout ? Object.keys( r.layout.shapes ) : [], no = p.items.filter( i => !may.includes( i.what ) );
		if( no.length ) return { cannot: 'such a room of this kind of place is only ever '+( may.join(', ') || 'as it was dug' ) };
		r.$set['room.shapes'] = Object.fromEntries( p.items.map( i => [ i.what, 1 ] ) );
		return { look: (c) => { let s = planOf( c, r.id ).program.shape; return p.items.some( i => i.what == s ) ? null : 'it is '+s; } };
	},
	ceiling: (o,r,p) => {
		if( o.organizer == 'mine' ) return { cannot: 'a mine\'s rooms are dug at the heights its kind says' };
		let row = Object.assign( {}, ...p.items.map( i => WglWords.Ceilings[i.what] ) );
		for( let k in row ) r.$set['room.'+k] = row[k];
		return { look: (c) => { let g = planOf( c, r.id ).program; return row.wall && g.wall != row.wall ? 'its walls are '+g.wall+' high' : row.ceilings && !row.ceilings[g.ceiling] ? 'it is '+g.ceiling : null; } };
	},
	has: (o,r,p) => {
		let features = p.items.filter( i => RoomFeatures[i.what] ).map( i => i.what ), props = p.items.filter( i => !RoomFeatures[i.what] ).flatMap( i => Array( i.how.includes('many') ? 4 : i.how.includes('some') ? 3 : i.how.includes('few') ? 2 : 1 ).fill( WglWords.prop( i.what ) ) );
		if( features.length ) r.want.push( ...features );
		if( props.length ) r.must.push( ...props );
		return { partly: features.length && p.items.some( i => RoomFeatures[i.what] && i.how.length ) ? 'how many of a feature is vox\'s to say' : null,
			look: (c) => {
				let room = c.carving.layout.rooms[r.id], had = room.inside.taken.map( t => t.feature ), laid = room.dress.props.map( q => q.name );
				let no = features.filter( f => !had.includes( f ) ).concat( [ ...new Set( props ) ].filter( q => laid.filter( x => x == q ).length < props.filter( x => x == q ).length ).map( q => q.toLowerCase() ) );
				return no.length ? 'no room was found for: '+no.join(', ') : null;
			} };
	},
	light: (o,r,p) => {
		let w = p.items[0].what;
		r.$set['room.light'] = Lights[w];
		if( r.which == 'climax' && w != 'bright' && blu( o ) ) return { cannot: 'two bowls of oil always blaze before the last room\'s dais' };
		if( w == 'none' ) return { partly: 'the least light is a faint one: no room can be asked to be dark', look: (c) => brightest( c, r.id ) <= 1 ? null : 'something in it still shines (strength '+brightest( c, r.id )+' of 4)' };
		return { look: (c) => { let b = brightest( c, r.id ); return ( w == 'dim' ? b <= 2 : b >= 2 ) ? null : 'its brightest light is '+b+' of 4'; } };
	},
	lives: (o,r,p) => {
		if( p.items.some( i => i.what == 'nothing' ) ) return { cannot: 'how many live in a room is the theme\'s, which no order can change: never none' };
		let kinds = p.items.map( i => i.what );
		if( o.organizer == 'mine' ) return { cannot: 'who dwells in a mine is its state\'s to say' };
		r.$set['dress.kinds'] = kinds;
		o.ownLives.push( r.id );
		return { partly: p.items.some( i => i.how.length ) ? 'which, but not how many' : null, look: (c) => strangers( c, r.id, kinds ) || ( livesThere( c, r.id ).length ? null : 'none came' ) };
	},
	traps: () => ( { cannot: 'a trap\'s kind and room are the seed\'s: only how many in the whole place can be said' } ),
	'wall says': (o,r,p) => {
		let elsewhere = noThing( o, r );
		if( elsewhere ) return { cannot: 'it would be a thing with words on it, and '+elsewhere };
		o.staged.push( { uid: 'wall-'+p.line, type: 'thing', parent: o.area, at: null, by: null, on: null, name: 'the writing', kind: 'inscribed slate', words: p.items[0].text } );
		return { partly: 'it stands there as a carved slate, not on the wall', look: (c) => lies( c, 'wall-'+p.line, r.id ) };
	},
	// holds: who and what is put there, each its own (heldBy).
};

// Whether the sim's thing uid lies in room id.
let lies = (c,uid,id) => { let t = c.carving.staged.things.find( q => q.uid == uid ); return !t ? 'it isn\'t there' : spaceIdOf( t ) == id ? null : 'it lies in '+spaceIdOf( t ); };
let spaceIdOf = (t) => t.space && t.space.id ? t.space.id : t.space;

// Why no thing can be laid in room r, or null: vox lays the sim's things itself (js/staged.js, Open), by a town's building or not at all.
let noThing = (o,r) => o.organizer == 'mine' ? 'in a mine the sim\'s things lie at a dead end, whichever one the seed picks: a room can\'t be named'
	: r.which != 'climax' ? 'the sim\'s things all lie in the last room: a room can\'t be named' : null;

// Item i of a holds in room r, put there: a creature, one of the game's or the place's own; or a thing.
let heldBy = (o,r,i,line) => {
	let own = o.place.creatures[i.what], thing = o.place.things[i.what], kind = own ? own.like : i.what, last = r.which == 'climax', less = [];
	if( thing || !own && !CreatureKinds[i.what] ) return laid( o, r, i, thing );
	if( i.how.includes( 'dead' ) ) return { cannot: 'nothing puts a body in a place before the player comes: whoever is killed there may fall there, and that is all' };
	if( i.how.includes( 'asleep' ) ) less.push( 'awake: no one can be set down sleeping' );
	if( i.where ) less.push( 'near the middle of the room, not '+i.where.by+' the '+i.where.what );
	let n = i.how.reduce( (a,h) => Many[h] || a, 1 ), hard = i.how.find( h => SimShapes.Difficulties.includes( h ) ) || StandsAs, carried = Object.keys( o.place.things ).filter( t => o.place.things[t].says.some( p => p.key == 'carried by' && p.items[0].what == i.what ) );
	let people = CreatureKinds[kind].people || null;
	if( CreatureKinds[kind].habitat == 'water' ) return { cannot: 'a '+kind+' lives in water, and whoever is named is stood on dry floor' };
	if( last && n == 1 ) {	// one of the sim's own: the way that can carry things
		o.staged.push( { uid: i.what.replace( / /g, '' ), type: 'person', parent: o.area, at: null, on: null, name: null, who: 'the '+i.what, kind: kind, newKind: null, people: people, difficulty: i.how.includes( 'friendly' ) ? null : hard } );
		o.carries[i.what] = { by: i.what.replace( / /g, '' ), room: r };
		return { partly: less.join('; ') || null, look: (c) => { let e = standingIn( c, r.id ).find( q => q.is && q.is.uid == i.what.replace( / /g, '' ) ); return e ? null : 'it isn\'t in that room'; } };
	}
	for( let k=0 ; k<n ; ++k ) o.cast.push( { room: r, name: n == 1 ? i.what : i.what+' '+(k+1), kind: kind, at: null } );
	if( n > 1 ) less.push( 'each shows a name of its own ("'+i.what+' 1"), as only the named can be put in a room' );
	if( i.how.some( h => SimShapes.Difficulties.includes( h ) || h == 'friendly' ) ) less.push( 'how hard it is can\'t be said outside the last room' );
	return { partly: less.join('; ') || null, look: (c) => { let got = standingIn( c, r.id ).filter( e => e.from == 'cast' && e.kind == kind ).length; return got >= n ? null : got+' of '+n; } };
};
let laid = (o,r,i,own) => {
	let kind = own ? own.like : i.what, says = own ? own.says.find( p => p.key == 'says' ) : null, called = own ? own.says.find( p => p.key == 'called' ) : null, uid = i.what.replace( / /g, '' );
	let elsewhere = noThing( o, r );
	if( elsewhere ) return { cannot: elsewhere };
	o.staged.push( { uid: uid, type: 'thing', parent: o.area, at: null, by: null, on: null, name: called ? called.items[0].text : i.what, kind: kind, words: says ? says.items[0].text : null } );
	return { partly: i.where ? 'somewhere on the floor of it, not '+i.where.by+' the '+i.where.what : null, look: (c) => lies( c, uid, r.id ) };
};

// ---------- the order ----------

// The place as an order in vox's own terms, and the account's lines to come: { order, lines: [ { line, say, look | cannot, partly } ] }.
let orderOf = (place) => {
	let { area } = place, lines = [], plan = StoryPlans[area.like], said = (k) => { let p = area.says.find( p => p.key == k ); return p ? p.items : null; };
	let o = { place: place, area: area.name, theme: area.like, organizer: plan ? plan.organizer : 'placeholder', plan: null, state: undefined, purpose: undefined, allRooms: [], lives: null, ownLives: [], updates: [], cast: [], staged: [], carries: {}, finish: {}, pins: [] };
	let add = (line,say,is) => lines.push( Object.assign( { line: line, say: say }, is ) );
	let words = (p) => p.key+': '+p.items.map( i => i.text !== null ? '"'+i.text+'"' : [ i.what, ...i.how, ...( i.where ? [ i.where.by+' the '+i.where.what ] : [] ) ].join(' ') ).join(', ');
	if( !plan ) {	// a kind of place vox doesn't build
		o.theme = Community.placeholderRow( area.like ).borrows;
		add( area.line, 'like '+area.like, { partly: 'vox doesn\'t build one: a plain box of rock stands in for it, a door at one end', look: () => null } );
	}
	else {
		add( area.line, 'like '+area.like, { look: () => null } );
		o.plan = Object.assign( {}, plan, { purposes: Object.assign( {}, plan.purposes ) } );
		if( o.organizer == 'mine' ) {
			o.state = ( said( 'state' ) || [ { what: plan.gateState } ] )[0].what;
			o.purpose = said( 'dug for' ) ? said( 'dug for' )[0].what : undefined;	// unsaid: the seed's
			if( !MineStates[o.state] ) o.state = plan.gateState;
			let S = MineStates[o.state];
			Object.assign( o.plan, { traps: S.traps, gate: S.gate, insets: S.insets } );
		}
		if( said( 'rooms' ) ) o.plan.pacing = said( 'rooms' ).map( i => Pace[i.what] ).join('');
	}
	for( let p of area.says ) add( p.line, words( p ), p.key == 'lacks' ? { none: true } : !plan ? { cannot: 'a stand-in place takes no orders' } : AreaSays[p.key]( o, p ) );

	// The rooms: each given a purpose no other room may draw, and what it says put in that purpose's recipe.
	let count = o.plan ? o.plan.pacing.length : 0, taken = {};
	for( let d of area.rooms ) {
		let title = typeof d.which == 'number' ? 'room '+d.which : 'the '+d.which, says = () => { for( let p of d.says ) for( let q of p.key == 'holds' ? p.items : [ null ] ) add( p.line, title+' '+( q ? 'holds: '+[ q.what, ...q.how ].join(' ') : words( p ) ), p.key == 'lacks' ? { none: true } : { cannot: 'a stand-in place has no rooms' } ); };
		if( !plan ) {
			if( d.which != 'climax' ) { says(); continue; }
			let r = { which: 'climax', id: 'the climax' };
			for( let p of d.says ) if( p.key == 'holds' ) for( let i of p.items ) add( p.line, title+' holds: '+[ i.what, ...i.how ].join(' '), heldBy( o, r, i, p.line ) );
			else add( p.line, title+' '+words( p ), p.key == 'lacks' ? { none: true } : p.key == 'wall says' ? RoomSays[p.key]( o, r, p ) : { cannot: 'a stand-in place is a bare box' } );
			continue;
		}
		let role = d.which == 'climax' ? 'climax' : d.which == 'entry' ? 'entry' : d.which == 'key room' ? 'key' : d.which == 'treasure room' ? 'treasure' : o.plan.pacing[d.which-1];
		let table = o.plan.purposes[role], purpose = d.like || Object.keys( table ).find( k => !taken[k] );
		let layoutRole = role == 'climax' ? 'H' : [ 'key', 'treasure' ].includes( role ) ? 'spurEnd' : role;
		let r = { which: d.which, id: d.which == 'climax' ? 'R'+count : d.which == 'entry' ? 'R0' : typeof d.which == 'number' ? 'R'+d.which : null, role: role, purpose: purpose, layout: RoomThemes[o.theme].rooms[layoutRole] || null, $set: {}, want: [], must: [] };
		if( !purpose ) { add( d.line, title, { cannot: 'every kind of room it might be is another\'s here: say which it is like' } ); continue; }
		let twice = taken[purpose] ? 'another room here is a '+purpose+' too, and one recipe serves both: an order changes a kind of room, never one room' : null;	// what it holds is its own all the same
		taken[purpose] = true;
		r.find = (c) => r.id !== null ? r.id : ( c.spaces.find( s => s.role == role ) || {} ).id;
		o.pins.push( r );
		add( d.line, title+( d.like ? ' like '+d.like : '' ), { ...( o.organizer == 'mine' && MineKinds[o.purpose] && MineKinds[o.purpose].chamber ? { cannot: 'every room of a '+o.purpose+' mine is a '+MineKinds[o.purpose].chamber } : {} ), look: (c) => { let id = r.id = r.find( c ), s = id && spaceOf( c, id ); return !s ? 'there is no such room' : s.purpose == purpose ? null : 'it is a '+s.purpose; } } );
		for( let p of d.says ) {
			if( p.key == 'lacks' ) add( p.line, title+' '+words( p ), { none: true } );
			else if( p.key == 'holds' ) for( let i of p.items ) add( p.line, title+' holds: '+[ i.what, ...i.how, ...( i.where ? [ i.where.by+' the '+i.where.what ] : [] ) ].join(' '), heldBy( o, r, i, p.line ) );
			else add( p.line, title+' '+words( p ), twice && p.key != 'wall says' ? { cannot: twice } : RoomSays[p.key]( o, r, p ) );
		}
		if( role == 'climax' && d.says.some( p => p.key == 'holds' ) && DressThemes[o.theme].boss ) add( d.line, title+' holds only who it says', { cannot: 'vox\'s own boss, '+DressThemes[o.theme].boss.replace( /^(the )?/, 'the ' )+', always stands there, with '+DressThemes[o.theme].entities.H.join(' to ')+' more' } );
	}
	// The things carried.
	for( let t in place.things ) {
		let own = place.things[t], by = own.says.find( p => p.key == 'carried by' ), is = own.says.find( p => p.key == 'is' ), words_ = own.says.find( p => p.key == 'says' );
		for( let p of own.says ) if( p.key == 'lacks' ) add( p.line, t+' '+words( p ), { none: true } );
		if( is ) add( is.line, t+' '+words( is ), { cannot: 'a thing has a name and words, and no state: say it in its name' } );
		if( !by ) continue;
		let who = o.carries[by.items[0].what];
		if( !who ) { add( by.line, t+' carried by '+by.items[0].what, { cannot: 'only one that stands in the last room, alone, can be given a thing to carry' } ); continue; }
		let called = own.says.find( p => p.key == 'called' );
		o.staged.push( { uid: t, type: 'thing', parent: who.by, at: null, by: null, on: null, name: called ? called.items[0].text : t, kind: own.like, words: words_ ? words_.items[0].text : null } );
		add( by.line, t+' carried by '+by.items[0].what, { look: (c) => c.carving.standing.some( e => e.is && e.is.uid == who.by && e.carries.some( x => x.uid == t ) ) ? null : 'it carries nothing' } );
	}
	// The creatures' own lines, tried on vox's own reader of a quest's text (js/invented.js), so this says so the day it can.
	for( let n in place.creatures ) {
		let own = place.creatures[n];
		if( own.text === null ) continue;
		let why = null;
		try { AbilityText.read( 'creature '+n+' like '+AbilityText.camel( own.like )+' {'+own.text.trim()+'}', () => {} ); }
		catch( e ) { why = e.message; }
		add( own.line, n+', changed from a '+own.like, why === null ? { partly: 'vox reads it, and this draft doesn\'t hand it on yet', look: () => null } : { cannot: 'it stands as a plain '+own.like+': vox can\'t read a creature of our own yet ('+why+')' } );
	}
	if( plan ) recipes( o, taken );
	return { order: o, lines: lines };
};
// The order's updates to the area's room recipes, and its story plan's purposes, once every line is read.
let recipes = (o,taken) => {
	let purposes = o.plan.purposes, mine = new Set( o.pins.map( r => r.purpose ) );
	let named = Object.fromEntries( Object.values( purposes ).flatMap( t => Object.keys( t ) ).map( k => [ k, 1 ] ) );
	for( let role in purposes ) {
		let here = o.pins.filter( r => r.role == role ), left = Object.fromEntries( Object.entries( purposes[role] ).filter( ([k]) => !mine.has( k ) ) );
		let whole = [ 'climax', 'entry', 'key', 'treasure' ].includes( role );
		if( here.length ) purposes[role] = Object.assign( whole ? {} : left, Object.fromEntries( here.map( r => [ r.purpose, 6 ] ) ) );
		else if( Object.keys( left ).length ) purposes[role] = left;	// none left: it keeps what it had, and a story that draws one twice is passed over (fits)
	}
	purposes.unused = named;	// a role no room has: a theme's blocks name some rooms' purposes, and must find each in its plan (js/carvePalettes.js)
	let set = (name,update,why) => {
		let base = Purposes.table[name], at = (k) => { let [layer,...rest] = k.split('.'); return ( base.by && base.by[o.theme] && base.by[o.theme][layer] ? 'by.'+o.theme+'.' : '' )+[ layer, ...rest ].join('.'); };
		let out = {}; for( let k in update ) out[ at( k ) ] = update[k];
		if( Object.keys( out ).length ) o.updates.push( { by: 'wgl '+o.area+': '+why, table: 'purposes', where: { name: name }, update: { $set: out } } );
	};
	let used = new Set( Object.entries( purposes ).flatMap( ([role,t]) => role == 'unused' ? [] : Object.keys( t ) ) );
	for( let name of used ) for( let u of o.allRooms ) set( name, u.$set, 'every room' );
	for( let r of o.pins ) {
		let base = Purposes.table[r.purpose], own = (layer) => base.by && base.by[o.theme] && base.by[o.theme][layer] || base[layer] || {};
		if( r.want.length ) { r.$set['room.want'] = [ ...new Set( r.want.concat( own( 'room' ).want || [] ) ) ]; if( own( 'room' ).drop ) r.$set['room.drop'] = own( 'room' ).drop.filter( f => !r.want.includes( f ) ); }
		if( r.must.length ) r.$set['dress.must'] = ( own( 'dress' ).must || [] ).concat( r.must );
		set( r.purpose, r.$set, r.which );
	}
};

// ---------- made ----------

let compositionOf = (o,seed) => {
	let sims = { staged: o.staged, stagedFates: {}, residents: [], places: [] }, base = { organizer: o.organizer, areaKind: o.theme, seed: seed, depth: Depths.play };
	let cast = o.cast.map( e => ( { name: e.name, kind: e.kind, at: { id: e.room.id } } ) );
	if( !o.plan ) return Object.assign( base, { placeholder: o.place.area.like, cast: cast }, sims );
	let out = Object.assign( base, { storyPlan: o.plan, updates: o.updates, cast: cast }, sims );
	if( o.organizer == 'mine' ) { out.state = o.state; if( o.purpose !== undefined ) out.purpose = o.purpose; }
	return out;
};
// Whether seed's story draws the rooms as they're pinned.
let fits = (o,seed) => {
	let spec = compositionOf( o, seed ), story = new Story( seed, o.plan, Tables.forArea( spec ) ).build(), rooms = story.beats.filter( b => b.kind == 'room' );
	return o.pins.every( r => { let its = rooms.filter( b => b.purpose == r.purpose ); return its.length == o.pins.filter( q => q.purpose == r.purpose ).length && ( r.id === null || its.some( b => b.id == r.id ) ); } );
};
let judged = (lines,comp) => lines.map( l => {
	let is = (is,why) => ( { line: l.line, say: l.say, is: is, why: why } );
	if( l.none ) return is( 'no words', null );
	if( l.cannot ) return is( 'cannot', l.cannot );
	let wrong = l.look( comp );
	return wrong ? is( 'missed', wrong ) : l.partly ? is( 'partly', l.partly ) : is( 'built', null );
} );

let WglMake = {
	orderOf: orderOf,
	make(place,{ seed = null, tries = 4 } = {}) {
		let t0 = Date.now(), first = seed === null ? Hash( place.area.name ) : seed, best = null, broke = [], tried = 0;
		// One built at seed s without those in gone, and judged; null if its story isn't as pinned. gone: who had nowhere to stand -> why.
		let one = (s,gone) => {
			let { order: o, lines } = orderOf( place ), away = (called) => Object.keys( gone ).includes( called );	// anew each time: a look may fill in a room's id
			if( o.plan && !fits( o, s ) ) return null;
			o.cast = o.cast.filter( e => !away( e.name+' the '+e.kind ) );
			let lost = o.staged.filter( e => away( e.type == 'person' ? e.who+' the '+e.kind : e.name+' (a '+e.kind+')' ) ).map( e => e.uid );
			o.staged = o.staged.filter( e => !lost.includes( e.uid ) && !lost.includes( e.parent ) );
			let comp = Compose.area( compositionOf( o, s ), Object.assign( { lookAnyway: true }, o.finish ) );
			if( comp.carving.problems ) throw new Error( String( comp.carving.problems ) );
			let account = judged( lines, comp );
			return { comp: comp, seed: s, account: account, missed: account.filter( a => a.is == 'missed' ).length };
		};
		for( let k=0 ; k<StoryTries && tried<tries ; ++k ) {
			let made;
			try { made = one( first+k, {} ); }
			catch( e ) { ++tried; broke.push( { seed: first+k, why: e.message } ); continue; }
			if( !made ) continue;
			++tried;
			if( !best || made.missed < best.missed ) best = made;
			if( !made.missed ) break;
		}
		if( !best && broke.length ) {	// each broke: the first again, without whoever has nowhere to stand in it
			let gone = {};
			for( ;; ) {
				try { best = one( broke[0].seed, gone ); break; }
				catch( e ) {
					let m = e.message.match( /^Cast: (.+?) has no place to stand in/ ), who = m && m[1].replace( / \(\d+ of \d+\)$/, '' );
					if( !who || gone[who] ) break;
					gone[who] = e.message;
				}
			}
			if( best ) best.gone = Object.values( gone );
		}
		if( !best ) throw Object.assign( new Error( 'WGL: '+place.area.name+' could not be built: '+( tried ? tried+' seeds tried, each broke; '+broke[0].why : 'no story of '+StoryTries+' seeds has its rooms so' ) ), { broke: broke } );
		return Object.assign( { gone: [] }, best, { tried: tried, broke: broke, ms: Date.now()-t0 } );
	},
};
return { WglMake: WglMake };
});
