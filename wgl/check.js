Module.add( 'wglCheck', ()=>{

// DRAFT: a place checked before it's sent, against what a game says it has.
//   Wgl.check(place, words, cast)   -> [ { line, why } ], [] when nothing's wrong
//   words    what the game has (vox's: vox/words.js): { areas, rooms, creatures, things, area, room, holds }: lists of names, and area and
//            room, each key of a property -> the words it may say; null, any (its reader says what's wrong)
//   cast     the names the quest needs to be somewhere here (optional: a place tried with no quest needs no one)

Wgl.check = (place,words,cast=[]) => {
	let out = [], bad = (line,why) => out.push( { line: line, why: why } ), { area, creatures, things } = place, put = {};
	let known = (what) => creatures[what] || things[what] || words.creatures.includes( what ) || words.things.includes( what );
	let says = (list,keys,of) => {
		for( let p of list ) {
			if( p.key == 'lacks' ) continue;	// what its writer wanted and the language has no word for
			if( !Object.hasOwn( keys, p.key ) ) { bad( p.line, of+' has no "'+p.key+'": it has '+Object.keys( keys ).join(', ') ); continue; }
			if( p.key == 'holds' ) for( let o of p.items ) {
				if( o.what === null ) bad( p.line, 'holds names who or what, not a text' );
				else if( !known( o.what ) ) bad( p.line, o.what+' is neither named in this text nor one of the game\'s creatures or things' );
				else ( put[o.what] = put[o.what] || [] ).push( p.line );
			}
			let may = keys[p.key];
			if( may ) for( let o of p.items ) if( !may.includes( o.what ) && !( may.includes( '<number>' ) && /^\d+$/.test( o.what ) ) ) bad( p.line, p.key+' can\'t be "'+( o.what || o.text )+'": '+may.join(', ') );
		}
	};
	says( area.says, words.area, 'an area' );
	let order = area.says.find( p => p.key == 'rooms' ), count = order ? order.items.length : null;
	if( order && order.items.findIndex( o => o.what == 'climax' ) != count-1 ) bad( order.line, 'the last room, and only it, is the climax' );
	for( let r of area.rooms ) {
		says( r.says, words.room, 'a room' );
		if( r.like !== null && !words.rooms.includes( r.like ) ) bad( r.line, 'no kind of room "'+r.like+'"' );
		if( typeof r.which == 'number' && ( count === null || r.which >= count || r.which < 1 ) ) bad( r.line, count === null ? 'room '+r.which+' needs the area to say its rooms, in order' : 'room '+r.which+' of '+count+': the last is the climax' );
	}
	for( let n in creatures ) if( !words.creatures.includes( creatures[n].like ) ) bad( creatures[n].line, 'no creature "'+creatures[n].like+'" for '+n+' to be like' );
	for( let n in things ) {
		if( !words.things.includes( things[n].like ) ) bad( things[n].line, 'no thing "'+things[n].like+'" for '+n+' to be like' );
		let by = things[n].says.find( p => p.key == 'carried by' );
		says( things[n].says, words.thing, 'a thing' );
		if( by ) { let who = by.items[0].what; if( !creatures[who] ) bad( by.line, n+' is carried by '+who+', no creature named here' ); else ( put[n] = put[n] || [] ).push( by.line ); }
	}
	for( let n in { ...creatures, ...things } ) {
		let line = ( creatures[n] || things[n] ).line;
		if( !put[n] ) bad( line, n+' is nowhere: no room holds it, and no one carries it' );
		else if( put[n].length > 1 ) bad( line, n+' is in two places (lines '+put[n].join(', ')+')' );
	}
	for( let n of cast ) if( !put[n] ) bad( area.line, 'the quest needs '+n+', who is nowhere here' );
	return out;
};

return {};
});
