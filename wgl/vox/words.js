Module.add( 'wglWords', ()=>{

// DRAFT, vox's half (it would live in vox; it is here so that nothing of vox's is touched): what vox can build, read from vox's own
// tables, never a list of our own.
//   WglWords.all()   what Wgl.check takes (../check.js): { areas, rooms, creatures, things, area, room, thing }

let { MineKinds, MineStates } = MineParts;
let Pace = { easy: 'E', medium: 'M', rest: 'R', hard: 'H', climax: 'H' };		// StoryPlans' pacing letters
let Sizes = { small: [7,7], medium: [12,12], large: [20,20], huge: [28,28] };	// a room's least floor, in blocks (room.min)
let Lights = { none: -3, dim: -1, lit: 1, bright: 2 };	// steps from the theme's own (room.light)
let Ceilings_ = { low: { wall: 4 }, high: { wall: 10 }, domed: { ceilings: { dome: 1 } }, vaulted: { ceilings: { barrel: 1 } }, flat: { ceilings: { flat: 1 } } };
// Another word for one of vox's furnishings, where vox's own is a code name.
let Furniture = { bookshelf: 'BOOKSHELF', 'weapon rack': 'RACK', bed: 'BED', table: 'TABLE', bench: 'BENCH', barrel: 'BARREL', crate: 'CRATE', sack: 'SACK', urn: 'URN', bones: 'BONEPILE', nest: 'NEST', mushrooms: 'MUSHROOM', ore: 'ORE' };

let WglWords = {
	Pace: Pace, Sizes: Sizes, Lights: Lights, Ceilings: Ceilings_, Furniture: Furniture,
	// vox's name for a furnishing, or null.
	prop: (w) => Furniture[w] || ( Props[w] ? w : null ),
	all() {
		let creatures = Object.keys( CreatureKinds ).filter( k => k != 'player' ), props = Object.keys( Furniture ).concat( Object.keys( Props ).filter( p => p !== p.toUpperCase() ) );
		return {
			areas: Object.keys( StoryPlans ),	// any other word is a placeholder: allowed, and said (make.js)
			rooms: Object.keys( Purposes.table ).filter( p => Purposes.table[p].room && Purposes.table[p].dress ),
			creatures: creatures,
			things: Object.keys( ItemKinds ).filter( t => ItemKinds[t].carried || ItemKinds[t].stands ),
			area: { rooms: Object.keys( Pace ), goes: [ 'down', 'up', 'level' ], water: [ 'dry', 'knee deep', 'chest deep' ], traps: [ 'none', 'low', 'medium', 'high' ],
				light: Object.keys( Lights ), lives: creatures.concat( 'nothing' ), 'built by': Object.keys( Styles.table ), state: [ 'ruined' ].concat( Object.keys( MineStates ) ), 'dug for': Object.keys( MineKinds ),
				locks: [ '<number>' ].concat( ...Object.values( StoryPlans ).map( p => p.locks.map( l => l.lock ) ) ), treasure: [ '<number>' ], 'crossed by': [ 'chasm', 'river' ], from: null },
			room: { size: Object.keys( Sizes ), shape: Object.keys( RoomShapes ), ceiling: Object.keys( Ceilings_ ), has: Object.keys( RoomFeatures ).concat( props ), light: Object.keys( Lights ),
				lives: creatures.concat( 'nothing' ), holds: null, traps: Object.keys( TrapKinds ).concat( 'none' ), 'wall says': null },
			thing: { is: null, says: null, 'carried by': null, called: null },
		};
	},
};
return { WglWords: WglWords };
});
