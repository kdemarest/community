Module.add( 'axes', ()=>{

// The axes a world is built from (vox's guidance/Axes.md), as this game's world and town hold them: for
// each axis, its entries. Axes.pick draws ONE axis and one entry of it (Ken, 11 Dec 2026: "just write code
// that can pick ONE axis, right now"; quests are built up from here a piece at a time, as needed).
//
// An entry is { id, name, text, refs }: refs are the ids of what it touches (Canon.refIndex), so code can tell
// what goes with what. What every game shares comes from Canon.Core (canonCore.js) and canon.js's Legacies
// and professions; what each world has, from Canon.World (written per world, tools/world.js); the town's
// theme, from Canon.Data. An axis not drawn is in Axes.notDrawn, with why.

let Axes = {};

// A record of the canon as an entry: its words are its text, seed, or what (a Way).
let entry = x => ({ id: x.id, name: x.name, text: x.text || x.seed || x.what, refs: x.refs });
let index = list => Object.values(Canon.refIndex(Canon.World)).filter( x => x.list === list ).map( x => entry(x.entry) );

// num: its row in Axes.md. entries(world,town): its entries now (world: Canon.World; town: Canon.Data).
Axes.list = [
	{ num: 1,  id: 'arc',            name: 'World arcs',              entries: w => w.arcs.map(entry) },
	{ num: 2,  id: 'conflict',       name: 'Political conflicts',     entries: w => w.conflicts.map(entry) },
	{ num: 3,  id: 'civilization',   name: 'Civilizations',           entries: w => w.civilizations.map(entry) },
	{ num: 4,  id: 'way',            name: 'Ways',                    entries: (w,t) => Canon.ways(w,t).map(entry) },
	{ num: 5,  id: 'guild',          name: 'Guilds',                  entries: w => w.guilds.map(entry) },
	{ num: 6,  id: 'legacy',         name: 'Legacies',                entries: () => index('legacies') },
	{ num: 7,  id: 'profession',     name: 'Professions',             entries: () => index('professions') },
	// The gods every game shares, and this world's deep powers.
	// And its factions and their traces (Generation.md, rule 24), with their truths: an axis is the Author's, never a townsperson's.
	{ num: 8,  id: 'god',            name: 'Gods, demons and powers', entries: w => Canon.Core.gods.map(entry).concat( w.powers.map(entry),
		w.factions.map( f => ({ id: f.id, name: f.name, text: 'Known: '+f.known+' Secret: '+f.secret, refs: f.refs }) ),
		w.factions.flatMap( f => f.traces.map( t => ({ id: t.id, name: t.name, text: 'Seen: '+t.seen+' Truth: '+t.truth, refs: t.refs.concat( f.id ) }) ) ) ) },
	{ num: 9,  id: 'gift',           name: 'Extraordinary powers',    entries: w => w.gifts.map(entry) },
	{ num: 10, id: 'transformation', name: 'Transformations',         entries: w => w.transformations.map(entry) },
	// The creatures: the lineages that aren't playable peoples (Canon.Core.lineages, kind 'creature').
	{ num: 11, id: 'lineage',        name: 'Monster lineages',        entries: () => Canon.Core.lineages.filter( x => x.kind === 'creature' ).map(entry) },
	{ num: 13, id: 'magic',          name: 'Magic types',             entries: () => Canon.Core.mana.map(entry) },
	{ num: 14, id: 'relic',          name: 'Great objects',           entries: w => w.relics.map(entry) },
	{ num: 15, id: 'home',           name: 'Home life',               entries: () => Canon.Core.home.map(entry) },
	// The town's one theme: "the full house. A fisher village..." is named by its phrase.
	{ num: 16, id: 'theme',          name: 'Town themes',             entries: (w,t) => { let th = t.settlement.theme, i = th.indexOf('. '); if( i < 0 ) throw new Error( 'Axes: the town\'s theme isn\'t "a phrase. a sentence" (canonData.js, settlement.theme)' ); return [ { id: 'townTheme', name: th.slice(0,i), text: th.slice(i+2), refs: [] } ]; } }
];

// The axes of Axes.md not drawn, and why. Each is a promise to Ken, not a quiet gap.
Axes.notDrawn = {
	12: 'Dungeon kinds (Canon.Core.dungeons): where a quest happens, not what it is about (Ken, 11 Dec 2026, asked whether it is an axis; chosen after the seed, to fit it)'
};

// One axis, by id; loud for an unknown one.
Axes.find = function(id) {
	let a = Axes.list.find( a => a.id === id );
	if( !a ) throw new Error( 'Axes: no axis "'+id+'" (the axes: '+Axes.list.map( a => a.id ).join(', ')+')' );
	return a;
};

// ONE axis and one of its entries: { axis: { num, id, name }, entry: { id, name, text, refs } }.
// rng: a seeded generator (Generate.generatorFor). axisId: draw from this axis; optional, any axis without.
Axes.pick = function(rng,world,town,axisId = null) {
	let a = axisId === null ? rng.one(Axes.list) : Axes.find(axisId);
	let entries = a.entries(world,town);
	if( !entries.length ) throw new Error( 'Axes.pick: the axis "'+a.id+'" has no entries in this world' );
	return { axis: { num: a.num, id: a.id, name: a.name }, entry: rng.one(entries) };
};

return {
	Axes: Axes
}

});
