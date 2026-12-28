Module.add( 'wglRead', ()=>{

// DRAFT (Ken, 28 Dec 2026): the world language, read: a place's text becomes plain data (../Wgl.md is the language; Modules.md, 4).
// It uses nothing outside this folder but Module.add, and knows no game: what a game has is check.js's to ask.
//
//   Wgl.read(text)   gives the place, or throws an Error saying what's wrong and where: "line 12: ...", and its .line.
//
// The place is only objects, lists, words and numbers, so it goes through the door as it is:
//   { area: { name, like, line, says, rooms }, creatures, things }
//   says        [ { key, items, line } ]: one a property. An item is { what, how, where, text }: what, words, or null for a text;
//               how, the words of How after it ([ 'dead' ]); where, { by: 'in', what: 'pool' } or null; text, words in quotes or null
//   rooms       [ { which, like, line, says } ]: which is a number from 1, or one of Parts; like, or null
//   creatures   { beast: { like, text, line } }: text, its lines in the game's own form (vox's abilities), unread; or null
//   things      { ring: { like, says, line } }

const Wgl = {};
Wgl.Parts = [ 'entry', 'climax', 'key room', 'treasure room' ];
// Words that may follow what they are said of.
Wgl.How = [ 'few', 'some', 'many', 'dead', 'asleep', 'broken', 'open', 'friendly', 'easy', 'fair', 'hard', 'deadly' ];
let Where = [ 'in', 'on', 'by', 'under', 'behind' ];
let Sorts = [ 'area', 'creature', 'thing' ];

let fail = (line,why) => { throw Object.assign( new Error( 'line '+line+': '+why ), { line: line } ); };

// Its lines, comments gone (a // in quotes is no comment), empty ones left out.
let linesOf = (text) => text.split('\n').map( (t,i) => ( { line: i+1, text: t.replace( /^((?:[^"/]|"[^"]*"|\/(?!\/))*)\/\/.*$/, '$1' ).trim() } ) ).filter( l => l.text );

// A property's words, split at the commas outside quotes.
let itemOf = (t,line) => {
	let quoted = t.match( /^"([^"]*)"$/ );
	if( quoted ) return { what: null, how: [], where: null, text: quoted[1] };
	if( t.includes('"') ) fail( line, 'a quote stands alone between commas: '+t );
	let words = t.split( /\s+/ ), at = words.findIndex( (w,i) => i > 0 && Where.includes(w) ), where = null, how = [];
	if( at > 0 ) {
		let to = words.slice( at+1 ).filter( w => w !== 'the' );
		if( !to.length ) fail( line, '"'+t+'" doesn\'t say '+words[at]+' what' );
		where = { by: words[at], what: to.join(' ') };
		words = words.slice( 0, at );
	}
	while( words.length > 1 && Wgl.How.includes( words[words.length-1] ) ) how.unshift( words.pop() );
	return { what: words.join(' '), how: how, where: where, text: null };
};
let propOf = (l) => {
	let m = l.text.match( /^([a-z][a-z ]*):\s*(.+)$/ );
	if( !m ) fail( l.line, 'expected "<property>: <words>", not "'+l.text+'"' );
	return { key: m[1].trim(), items: m[2].match( /(?:"[^"]*"|[^,"])+/g ).map( t => t.trim() ).filter( t => t ).map( t => itemOf( t, l.line ) ), line: l.line };
};

Wgl.read = (text) => {
	let lines = linesOf( text ), raw = text.split('\n'), i = 0;
	let place = { area: null, creatures: {}, things: {} };
	// The head of a block: { words, opens, shut }; shut, "{ ... }" on one line, what's inside it.
	let headOf = (l) => {
		let m = l.text.match( /^([^{]*?)\s*(?:(\{)(?:(.*)\})?)?$/ );
		if( !m ) fail( l.line, 'can\'t read "'+l.text+'"' );
		return { words: m[1], opens: !!m[2] && m[3] === undefined, inside: m[3] === undefined ? null : m[3].trim() };
	};
	let saysOf = (head,line,rooms) => {
		let says = [];
		if( head.inside ) says.push( propOf( { line: line, text: head.inside } ) );
		if( !head.opens ) return says;
		for( ;; ) {
			let l = lines[++i];
			if( !l ) fail( line, 'its { is never closed' );
			if( l.text === '}' ) return says;
			let h = l.text.match( /^(?:room (\d+)|(entry|climax|key room|treasure room))(?: like ([^{:]+?))?\s*(?:\{.*)?$/ );
			if( h && rooms ) {
				let which = h[1] ? Number( h[1] ) : h[2];
				if( rooms.some( r => r.which === which ) ) fail( l.line, ( h[1] ? 'room ' : 'the ' )+which+' is described twice' );
				let room = { which: which, like: h[3] || null, line: l.line, says: [] };
				rooms.push( room );
				room.says = saysOf( headOf( l ), l.line, null );
			}
			else says.push( propOf( l ) );
		}
	};
	// A creature's lines are the game's own, kept as they are, with as many blank lines before them as put each where it is here.
	let rawOf = (head,line) => {
		if( head.inside !== null ) return '\n'.repeat( line-1 )+head.inside;
		if( !head.opens ) return null;
		let deep = 1, out = [];
		for( let n=line ; n<raw.length ; ++n ) {
			deep += ( raw[n].match( /\{/g ) || [] ).length - ( raw[n].match( /\}/g ) || [] ).length;
			if( deep <= 0 ) { while( lines[i+1] && lines[i+1].line <= n+1 ) ++i; return '\n'.repeat( line )+out.join('\n'); }
			out.push( raw[n] );
		}
		fail( line, 'its { is never closed' );
	};
	for( ; i<lines.length ; ++i ) {
		let l = lines[i], head = headOf( l ), m = head.words.match( /^(\w+) (\w+) like (.+)$/ );
		if( !m || !Sorts.includes( m[1] ) ) fail( l.line, 'expected "'+Sorts.join('|')+' <name> like <something known>", not "'+l.text+'"' );
		let [,sort,name,like] = m;
		if( place.area && place.area.name === name || place.creatures[name] || place.things[name] ) fail( l.line, name+' is named twice' );
		if( sort == 'creature' ) place.creatures[name] = { like: like, text: rawOf( head, l.line ), line: l.line };
		else if( sort == 'thing' ) place.things[name] = { like: like, says: saysOf( head, l.line, null ), line: l.line };
		else {
			if( place.area ) fail( l.line, 'a second area: a text is one place' );
			let rooms = [];
			place.area = { name: name, like: like, line: l.line, says: [], rooms: rooms };
			place.area.says = saysOf( head, l.line, rooms );
		}
	}
	if( !place.area ) fail( 1, 'no area' );
	return place;
};

return { Wgl: Wgl };
});
