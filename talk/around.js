Module.add( 'around', ()=>{

// What is around someone, for their talk (Ken, 18 Dec 2026: environs): Around.of(world, person) -> { text, space }.
// vox's furnishing of the space they are in, assumed, never counted or tracked here: vox's tables (vox/tools/purposes.js,
// read through tools/vox.js as VoxPurposes), and who else the world promised there (the register). In a
// settlement: the workplace or home their routine has them at now, its place vox's (venues: a purpose, the gate to a
// dungeon, or none, and why); a home's purpose by its household (vox's homes rule), bunk beds for a big one (sleeps).
// In an Area that is one of vox's dungeons: its rooms, what stands in them, creatures, master and traps. Elsewhere vox
// describes nothing yet, and the text says so. Returns { text, space } (space: what it was drawn from).
let Around = {};
let wordsOf = id => id.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase();	// a purpose's or kind's id as words: peddlerWagon
let plural = w => /(s|sh|ch|x)$/.test(w) ? w+'es' : w+'s';
let aroundIn = (V,world,person,area,c) => {
	let said = name => { if( !V.names[name] ) throw new Error( 'Around: vox names no "'+name+'" (vox/tools/purposes.js, names)' ); return V.names[name]; };
	let counted = names => {
		let n = {};
		names.map(said).forEach( w => { n[w] = (n[w] || 0) + 1; } );
		let num = ['','a','two','three','four','five','six','seven','eight','nine','ten'];
		return Object.entries(n).map( ([w,k]) => k === 1 ? (/^[aeiou]/.test(w) ? 'an ' : 'a ')+w : (num[k] || k)+' '+plural(w) ).join(', ');
	};
	let furnished = (pur,label,sleepers) => {
		let out = [], must = (pur.must || []).slice();
		if( pur.sleeps && sleepers > pur.sleeps.n ) for( let k = pur.sleeps.n; k < sleepers; k += pur.sleeps.each ) must.push(pur.sleeps.more);	// a big household's bunk beds
		if( pur.what ) out.push( 'Here: '+pur.what+'.' );
		if( must.length ) out.push( 'What '+label+' holds: '+counted(must)+'.' );
		let props = Object.keys(pur.props || {});
		if( props.length ) out.push( 'Along its walls, some of: '+props.map(said).join(', ')+'.' );
		if( pur.rows ) out.push( 'Planted in rows of '+said(pur.rows)+'.' );
		if( pur.lives ) out.push( 'Living here: '+[].concat(pur.lives).map( l => wordsOf(l.kind) ).join(', ')+'.' );
		return out;
	};
	let dungeon = (d,name) => {
		let roles = { entry: 'where one comes in', E: 'along the way', M: 'deeper in', H: 'the hard rooms', R: 'a resting place', key: 'at the ends of side ways', treasure: 'where its treasure lies', climax: 'at its heart' };
		let rooms = Object.entries(roles).filter( ([r]) => d.purposes[r] ).map( ([r,w]) => w+': '+Object.keys(d.purposes[r]).map(wordsOf).join(', ') );
		let out = [ name+' is '+d.called+'. Its rooms: '+rooms.join('; ')+'.' ];
		let all = [ ...new Set( Object.values(d.purposes).flatMap( x => Object.keys(x) ) ) ].filter( id => V.purposes[id] && Object.keys(V.purposes[id].props || {}).length );
		out.push( 'What stands in them: '+all.map( id => wordsOf(id)+' ('+Object.keys(V.purposes[id].props).map(said).join(', ')+(V.purposes[id].kinds ? '; kept by: '+V.purposes[id].kinds.join(', ') : '')+')' ).join('; ')+'.' );
		if( d.kinds ) out.push( 'Its creatures: '+d.kinds.join(', ')+(d.boss ? '; its master: '+d.boss : '')+'.' );
		if( d.states ) out.push( 'Who is in it depends on its state: '+Object.entries(d.states).map( ([k,x]) => k+' ('+x.dwellers+': '+x.kinds.join(', ')+')' ).join('; ')+'.' );
		if( d.traps && d.traps !== 'none' ) out.push( 'Traps: '+V.traps.where.split(':')[0]+'.' );
		return out;
	};
	if( c && c.areaId === area.id ) {	// in their own settlement: where their routine has them now
		let placeId = world.verbs.doing(person.id).at;	// assumed by the hour (Ken: workplace at some hours, home at others)
		let venue = placeId && c.venueList.find( x => x.id === placeId );
		let home = placeId && c.householdList.find( x => x.id === placeId );
		if( venue && !venue.type.isFakeVenue ) {	// a fake venue (a child's family, a beggar's around, the adventurers') is no place: out in the open
			let at = V.venues[venue.type.id];
			if( !at ) throw new Error( 'Around: vox has no word on the venue "'+venue.type.id+'" (vox/tools/purposes.js, venues: every venue has one)' );
			if( at.purpose ) return { space: { purpose: at.purpose }, lines: furnished( V.purposes[at.purpose], 'a '+wordsOf(venue.type.id)+' like this' ) };
			if( at.dungeon ) return { space: { dungeon: at.dungeon }, lines: [ 'You work out through the town\'s gate.', ...dungeon( V.dungeons[at.dungeon], 'Where you work' ) ] };
			return { space: null, lines: [ 'vox has no place for a '+wordsOf(venue.type.id)+': '+at.none+'.' ] };	// said, so the gap shows (talk.html's What's around)
		}
		if( home ) {
			let living = home.memberList.filter( x => x.isAlive );
			let kind = living.some( x => x.jobType.id === 'ruler' ) ? 'ruler' : living.length <= V.homes.holds.shack ? 'shack' : 'house';
			let purpose = V.homes.byHousehold[kind];
			return { space: { purpose }, lines: furnished( V.purposes[purpose], 'a home like yours', living.length ) };
		}
		return { space: null, lines: [ 'You are out in the open, at no workplace or home: vox describes nothing more of it yet.' ] };
	}
	if( V.dungeons[area.kind] ) return { space: { dungeon: area.kind }, lines: dungeon( V.dungeons[area.kind], area.name ) };
	return { space: null, lines: [ 'vox describes nothing of '+area.name+' ('+area.kind+') yet, beyond the place above.' ] };
};
Around.of = function(world,person) {
	if( typeof window.VoxPurposes !== 'function' ) throw new Error( 'Around: vox\'s purposes are read only in Node: tools/model.js gives the sim VoxPurposes (tools/vox.js)' );
	let V = window.VoxPurposes();
	let at = world.areaOf(person), c = person.settlement;
	let area = c && c.areaId === at ? { id: at } : world.area(at);	// their own settlement's needs no Area record (a test town has none)
	let { space, lines } = aroundIn(V,world,person,area,c);
	let promised = Object.values(world.register).filter( r => !r.real && (r.type === 'group' || r.type === 'person') && r.fate !== 'killed' && r.where.area === at );
	if( promised.length ) lines.push( 'Also here: '+promised.map( r => r.type === 'group' ? r.what.name+(r.fate === 'subdued' ? ' (beaten by PLAYER, and at their mercy)' : '')+(r.left ? ' ('+r.left+' of them left alive)' : '')+': '+r.what.who : r.what.who ).join(' ') );
	if( space && space.purpose ) lines.push( 'These are assumed, not counted: speak of them as they would be. Anything taken, given or used becomes a real thing.' );
	return { text: lines.join('\n'), space };
};

return { Around };

});
