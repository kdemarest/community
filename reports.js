Module.add( 'reports', ()=>{

// Reports: what the game (vox) tells of what happened there: every death, and every thing made or gone for good
// (Ken, 27 Dec 2026: "community should hear about every death and everything made or destroyed"; plan-reports.md). The
// shape is agreed with vox ("vox needs.md", its last section). A report is a fact: neither reach nor plot armour refuses it.
// It comes by the verb happened (verbs.js), and what follows from it, for a quest, the town and the Author, is
// tools/play.js's; this knows neither.
//
//   Reports.shape(world, r)      what is wrong with it as a sentence, in words, or null: its fields, its word, its nouns
//   Reports.refusal(world, r)    why it can't have happened, as the sim has it, or null: whom or what it befell
//   Reports.happen(world, r)     the sim changed by it: the dead, a group's number, a thing gone. Nothing, for what isn't the sim's
//   Reports.about(world, r)      whom or what of the sim's it befell: { person, group, thing } (the one who speaks for a
//                                group: both person and group), or null: none of the sim's
//   Reports.ended(world, r)      how it ended, in words: "killed by the traveller with a bow (arrow)", "died (fall)",
//                                "destroyed (burned)"; by a trap, when no one did it but something did
//
// A report: { word, by, on, with, how, n, area, time, left }, all nine always there, null for none.
//   word           kill, make or destroy
//   by, on, with   each { id, uid, kind, name } or null, on never null. uid: the sim's id for one of its own, else null;
//                  id is vox's own, never looked up here
//   how            vox's word for the cause ("fall", "burned"): shown or passed on, and nothing decided by it
//   n              how many, for a pile; else 1
//   area           the sim's Area it happened in, wherever the traveller is; null in one that isn't the sim's
//   time           { day, hour }, never after the clock
//   left           for one of a group killed, how many of it still live; at 0 the group is killed. Else null

let Reports = {};
Reports.words = ['kill','make','destroy'];
let Fields = ['word','by','on','with','how','n','area','time','left'];
let NounFields = ['id','uid','kind','name'];

let isWhole = x => Number.isInteger(x) && x >= 0;
let isObject = x => !!x && typeof x === 'object' && !Array.isArray(x);
let json = x => JSON.stringify(x);
// What is missing from o, or one too many, of the fields it must have, or null.
function fieldsProblem(o,fields,what) {
	let missing = fields.filter( f => o[f] === undefined ), extra = Object.keys(o).filter( f => !fields.includes(f) );
	if( missing.length ) return what+' has no '+missing.join(', no ')+': each of its fields is always there, null for none';
	return extra.length ? what+' has '+extra.join(', ')+', which it hasn\'t (its fields: '+fields.join(', ')+')' : null;
}
function nounProblem(x,part) {
	if( x === null ) return part === 'on' ? 'on is whom or what it befell, never null' : null;
	if( !isObject(x) ) return part+' is { '+NounFields.join(', ')+' }'+(part === 'on' ? '' : ' or null')+', not '+json(x);
	let ids = [x.id,x.uid,x.kind];
	return fieldsProblem( x, NounFields, part ) ||
		(x.uid !== null && typeof x.uid !== 'string' ? part+'\'s uid is the sim\'s id, words, or null, not '+json(x.uid) : null) ||
		(ids.some( i => i !== null && typeof i !== 'string' && !Number.isFinite(i) ) ? part+'\'s id and kind are words, a number or null: '+json(x) : null) ||
		(typeof x.name !== 'string' || !x.name.trim() ? part+' has a name, in words, not '+json(x.name) : null);
}
Reports.shape = function(world,r) {
	if( !isObject(r) ) return 'a report is { '+Fields.join(', ')+' }, not '+json(r);
	let clock = world.clock, t = r.time;
	return fieldsProblem( r, Fields, 'a report' ) ||
		(!Reports.words.includes(r.word) ? 'no word '+json(r.word)+' (its words: '+Reports.words.join(', ')+')' : null) ||
		nounProblem( r.on, 'on' ) || nounProblem( r.by, 'by' ) || nounProblem( r.with, 'with' ) ||
		(r.how !== null && (typeof r.how !== 'string' || !r.how.trim()) ? 'how is a word for the cause, or null, not '+json(r.how) : null) ||
		(!isWhole(r.n) || r.n < 1 ? 'n is how many, one or more, not '+json(r.n) : null) ||
		(r.word === 'kill' && r.n !== 1 ? 'each death is told by itself: n is 1, not '+r.n : null) ||
		(r.area !== null && !(typeof r.area === 'string' && world.areaHash[r.area]) ? 'area is one of the sim\'s Areas, or null, not '+json(r.area)+' (the Areas: '+Object.keys(world.areaHash).join(', ')+')' : null) ||
		(!isObject(t) || Object.keys(t).length !== 2 || !isWhole(t.day) || !isWhole(t.hour) || t.hour > 23 ? 'time is { day, hour }, not '+json(t) : null) ||
		(t.day*24+t.hour > clock.day*24+clock.hour ? 'its time, day '+t.day+', hour '+t.hour+', is after the clock\'s, day '+clock.day+', hour '+clock.hour : null) ||
		(r.left !== null && !isWhole(r.left) ? 'left is how many of a group still live, or null, not '+json(r.left) : null);
};

// The thing of that id, there or gone for good; undefined for none.
let thingOf = (world,id) => world.itemList.find( t => t.id === id ) || world.goneList.find( t => t.id === id );

Reports.about = function(world,r) {
	let uid = r.on.uid;
	if( uid === null ) return null;
	let rec = world.register[uid], person = world.personAnywhere(uid,true) || null;
	if( person ) return { person, group: Staging.groupOf(world,person), thing: null };
	if( rec && rec.type === 'group' ) return { person: null, group: rec, thing: null };
	let thing = thingOf(world,uid);
	return thing ? { person: null, group: null, thing } : null;
};

Reports.refusal = function(world,r) {
	for( let part of ['on','by','with'] ) {
		let x = r[part], uid = x && x.uid;
		if( !x || uid === null || world.personAnywhere(uid,true) || thingOf(world,uid) ) continue;
		let rec = world.register[uid];
		if( !rec ) return part+': the sim has no one and nothing by the uid "'+uid+'"';
		if( rec.type !== 'group' ) return part+': '+uid+' ('+(rec.what.name || rec.what.who)+') is only promised yet: the traveller hasn\'t come where it is';
	}
	let x = Reports.about(world,r), what = r.on.uid;
	if( r.word === 'make' ) return x ? 'what is made is the game\'s own, its uid null, not '+what : r.left !== null ? 'left is for one of a group killed' : null;
	if( r.word === 'destroy' ) {
		if( x && !x.thing ) return what+' is '+(x.person ? 'a person' : 'a group')+': only a thing is destroyed';
		if( x && x.thing.gone ) return Reports.goneWords(x.thing);
		return r.left !== null ? 'left is for one of a group killed' : null;
	}
	if( x && x.thing ) return what+' is a thing: only the living are killed';
	if( x && x.person === world.player ) return 'the traveller\'s own death isn\'t told';
	if( x && x.person && !x.person.isAlive ) return what+' is dead already'+(x.person.death ? ': '+x.person.death : '');
	if( x && x.group && !x.person && x.group.fate === 'killed' ) return x.group.what.name+' ('+what+') is dead already';
	// One who spoke for a group killed since, and was raised, is their own now, as in a fight (verbs.js, opponent).
	let one = x && x.group && x.group.fate !== 'killed';
	if( one && r.left === null ) return what+' is of a group: say how many of it are left';
	return !one && r.left !== null ? (what === null ? r.on.name : what)+' is of no group of the sim\'s: left is null' : null;
};

Reports.happen = function(world,r) {
	let x = Reports.about(world,r), why = Reports.ended(world,r);
	if( !x ) return;	// the game's own creature or thing: nothing of the sim's changes
	if( r.word === 'destroy' ) world.destroy( x.thing.id, why );
	else Staging.fell( world, x.person || x.group, { why, area: r.area, left: r.left, byTraveller: !!r.by && r.by.uid === world.player.id } );
};

// ---- In words ------------------------------------------------------------------------------------

// One named in a report: the sim's own by the sim's name for them; the game's own by its name, or, called by nothing but its
// kind, as one of its kind: "a cave bear".
function nounWords(world,x) {
	let p = x.uid !== null && world.personAnywhere(x.uid,true), rec = x.uid !== null && world.register[x.uid];
	if( p ) return p === world.player ? 'the traveller' : world.verbs.name(p.id);
	if( rec && rec.type === 'group' ) return rec.what.name;
	return x.name === x.kind ? (/^[aeiou]/i.test(x.name) ? 'an ' : 'a ')+x.name : x.name;
}
Reports.ended = function(world,r) {
	let doer = r.by || r.with, tool = r.by && r.with;	// by no one, but with something: a trap did it
	let done = r.word === 'kill' ? (doer ? 'killed' : 'died') : r.word === 'destroy' ? 'destroyed' : 'made';
	return done+(doer ? ' by '+nounWords(world,doer) : '')+(tool ? ' with '+nounWords(world,tool) : '')+(r.how ? ' ('+r.how+')' : '');
};
// A thing gone for good, said to whoever asks after it (verbs.js).
Reports.goneWords = t => (t.name ? t.name+' ('+t.id+')' : t.id)+' is gone for good: '+t.gone.why+', day '+t.gone.day;

return { Reports };

});
