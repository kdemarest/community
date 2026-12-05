Module.add('canon',function() {

// The canon (Plan.md, phase 6; the c-list's c3 world, c4 culture, c5 settlement): what every mind
// in the town shares, written once by the author model (node tools/canon.js) into canonData.js, and
// checked here when it loads. Following Aripog's recipe chain: world, region, culture (with its
// customs), settlement, and the happenings that shaped it.

let Canon = {};

// Each field: its type ('text', 'list' of texts, or an object of fields), and what it is, for the
// author model (tools/canon.js) and for anyone reading.
Canon.shape = {
	world: {
		name:		['text', 'the world\'s name, as its people say it'],
		summary:	['text', 'the world in a paragraph: what kind of place it is'],
		history:	['list', 'four to six ages or great events, oldest first, a sentence each'],
		magic:		['text', 'what magic is, how rare, how people regard it'],
		faith:		['text', 'the faith most here keep: its gods or powers, its priests, what it asks']
	},
	region: {
		name:		['text', 'the region the town is in'],
		land:		['text', 'its land and climate, its seasons'],
		neighbors:	['list', 'the peoples and places around it, and how they get along'],
		dangers:	['list', 'what threatens travelers and towns here']
	},
	culture: {
		people:		['text', 'what the people of the town call themselves'],
		money:		['text', 'the coins, their names and worth; what a day\'s wage and a meal cost'],
		units:		['text', 'how they measure distance, weight and time'],
		calendar:	['text', 'the days of the week (seven, the seventh a rest day), the months or seasons, the feast days'],
		address:	['list', 'forms of address: to a stranger, an elder, a noble, a priest, kin, a child'],
		greetings:	['list', 'greetings and farewells'],
		oaths:		['list', 'oaths and curses'],
		sayings:	['list', 'proverbs and sayings, eight or more'],
		taboos:		['list', 'what is not done'],
		customs:	['list', 'customs: birth, marriage, death, hospitality, the rest day'],
		food:		['list', 'what they eat and drink'],
		speech:		['text', 'how people here talk: rhythm, words they favor, what marks a local; for writing their lines']
	},
	settlement: {
		name:		['text', 'the town\'s name'],
		summary:	['text', 'the town in a paragraph: what it lives by, how it looks'],
		history:	['list', 'its founding and what has happened since, oldest first'],
		landmarks:	['list', 'places everyone knows'],
		troubles:	['list', 'what worries the town now'],
		rumors:		['list', 'what people whisper']
	}
};

// Every field present and of its type; nothing more. Returns the errors.
Canon.validate = function(data) {
	let errors = [];
	if( !data || typeof data !== 'object' ) return ['the canon is an object'];
	Object.entries(Canon.shape).forEach( ([part,fields]) => {
		let d = data[part];
		if( !d || typeof d !== 'object' ) { errors.push(part+': missing'); return; }
		Object.entries(fields).forEach( ([key,[type]]) => {
			let v = d[key];
			if( type === 'text' && (typeof v !== 'string' || !v.trim()) ) errors.push(part+'.'+key+': a text');
			if( type === 'list' && (!Array.isArray(v) || !v.length || !v.every( x => typeof x === 'string' && x.trim() )) ) errors.push(part+'.'+key+': a list of texts');
		});
		Object.keys(d).forEach( key => { if( !fields[key] ) errors.push(part+'.'+key+': not a canon field'); } );
	});
	Object.keys(data).forEach( part => { if( !Canon.shape[part] ) errors.push(part+': not a part of the canon'); } );
	return errors;
};

// One part as text, for a prompt (c3 world and region, c4 culture, c5 settlement).
Canon.text = function(part) {
	console.assert( Canon.Data, 'Canon: no canon loaded (canonData.js; node tools/canon.js writes it)' );
	let d = Canon.Data[part];
	console.assert( d, 'Canon: no part "'+part+'"' );
	return Object.entries(d).map( ([key,v]) => key+': '+(Array.isArray(v) ? '\n'+v.map( x => '- '+x ).join('\n') : v) ).join('\n');
};

Canon.Data = null;	// canonData.js sets it

return {
	Canon: Canon
}

});
