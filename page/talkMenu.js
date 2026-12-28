// The player's menu: where they are and the hour, who and what is there, what can be done; drawn from play (talkShared.js), and what its
// buttons and its command line do. A choice acts (POST /api/act) or opens a talk (talkLines.js).
'use strict';
let opened = new Set(['talk', 'company']);	// the headings open; Talk to and Following you, at first
let fighting = null;	// whom a fight is with, while its outcome is chosen
let reading = null;	// the carried thing whose words show
let adding = false;	// the list of Legacies to add, showing
let getting = null;	// the carried thing whose ways to get it show
async function start() {
	play = await get('play');
	pickList();
}
// The menu redrawn from play; the screen it is on is shown by whoever goes there (Goodbye, the first load).
async function act(q) {
	play = await post('act', q);
	fighting = null;
	pickList();
}

// How someone stands toward the player (sim/influence.js; Ken, 20 Dec 2026: 0 neutral, 5 warm friendship, -5 a fight).
const signed = n => (n > 0 ? '+' : '') + String(n).replace('-', '−');
const standing = p => signed(p.attitude.n) + ' ' + p.attitude.word + (p.subdued ? ' · subdued' : '');
// At the right of the name of the one the player is with, in talk: a face, and the number. One killed, or gone, is no more in Talk to.
const FACE = { up: 'M8 14c1 1.8 2.4 2.7 4 2.7s3-.9 4-2.7', flat: 'M8.5 15.2h7', down: 'M8 16.8c1-1.8 2.4-2.7 4-2.7s3 .9 4 2.7' };
function showAttitude() {
	const p = play.talk.find( x => x.id === who.id ), n = p ? p.attitude.n : 0;
	$('attitude').innerHTML = !p ? '' : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M9 9v.6M15 9v.6"/><path d="' + FACE[ n > 0 ? 'up' : n < 0 ? 'down' : 'flat' ] + '"/></svg>' + esc(signed(n));
	$('attitude').title = p ? standing(p) : 'gone';
	$('attitude').setAttribute('aria-label', 'Attitude ' + $('attitude').title);
	$('job').textContent = who.job + (!p ? ' · gone' : p.subdued ? ' · subdued' : '');
}
// The outcomes a fight may have: one subdued already can only be killed.
// A kill may be done with a weapon the player carries, where a quest would notice (play.weapons): a button for each.
function outcomeRow(f, button) {
	const some = play.outcomes.filter( o => o === 'kill' || !f.subdued );
	const armed = o => o === 'kill' ? play.weapons.map( w => '<button ' + button(o) + ' data-weapon="' + esc(w.id) + '">kill with ' + esc(w.name) + '</button>' ).join('') : '';
	return '<div class="row">' + some.map( o => '<button ' + button(o) + '>' + o + '</button>' + armed(o) ).join('') + '</div>';
}

const hh = t => 'day ' + t.day + ', ' + String(t.hour).padStart(2, '0') + ':00';
// The menu, drawn: error, shown above it, or none.
function pickList(error) {
	people = play.talk;
	const L = play.location;
	$('here').textContent = L.name;
	// An Area's kind, and the Area it opens off; a hub opens off none.
	$('where').textContent = (L.from ? L.kind + ', off ' + L.from : L.kind === 'hub' ? 'a hub' : L.kind) + ' · ' + hh(play.time) + (play.company.length ? ' · with ' + play.company.map( p => p.name ).join(', ') : '');
	$('shows').textContent = L.shows || '';	// what one finds on arriving in a quest's Area, as its story has it
	const q = play.quest;	// null in the town's own game
	$('quest').innerHTML = !q ? '' : q.seen.map( t => '<div class="seen">' + esc(t) + '</div>' ).join('') +
		q.journal.map( j => '<div class="journal">' + (j.over === 'done' ? '✓ ' : j.over === 'fail' ? '✗ ' : '') + esc(j.line) + '</div>' ).join('') +
		q.compass.map( c => '<div class="compass">Compass: ' + esc(c.words) + '</div>' ).join('');
	const none = text => '<div class="none">' + esc(text) + '</div>';
	const sec = (id, title, n, body) => '<button class="head' + (opened.has(id) ? ' open' : '') + '" data-head="' + id + '">' + esc(title) + (n !== null ? '<span class="n">' + n + '</span>' : '') + '</button>' +
		(opened.has(id) ? '<div class="items"' + (id === 'talk' ? ' id="people"' : '') + '>' + body + '</div>' : '');
	// Someone of another settlement (away) talks from their own settlement and culture (the Areas plan, step 5).
	const talkBody = (people.length ? people.map( p => '<button data-id="' + esc(p.id) + '">' + esc(p.name) + (load(p.id).length ? '<span class="was">· again</span>' : '') + '<span class="job">' + esc(p.job) + ', ' + p.age + (p.attitude.n || p.subdued ? ' · ' + esc(standing(p)) : '') + '</span></button>' ).join('') : '') +
		play.approach.map( g => '<button data-approach="' + esc(g.id) + '">' + esc(g.name) + '<span class="job">' + (g.subdued ? 'subdued' : 'come up to them') + '</span></button>' ).join('') +
		(people.length || play.approach.length ? '' : none('No one to talk to here.'));
	// A thing someone carries: carried by whom, and the ways to get it (asking is talk).
	const findBody = play.find.length ? play.find.map( t => t.carriedBy
		? '<button data-get="' + t.id + '">' + esc(t.is) + '<span class="job">carried by ' + esc(t.carriedBy) + (t.story ? ' · ' + esc(t.story) : '') + '</span></button>' +
			(getting === t.id ? '<div class="row">' + play.ways.map( w => '<button data-how="' + w.id + '" title="' + esc(w.is + (w.needs ? '; needs ' + w.needs : '')) + '">' + esc(w.id) + '</button>' ).join('') + '</div><div class="note">or in talk with them: ' + play.talkWays.join(', ') + '</div>' : '')
		: t.fixture ? '<div class="note">' + esc(t.is) + ': it stands here' + (t.story ? ' · ' + esc(t.story) : '') + '</div>'	// a fixture (at3): found, never taken
		: '<button data-take="' + t.id + '">' + esc(t.is) + (t.story ? '<span class="job">' + esc(t.story) + '</span>' : '') + '</button>' ).join('') : none('Nothing here to find.');	// story: null for a thing no story put there (one bought, sold, dropped)
	const fightBody = (play.fight.length ? play.fight.map( f => '<button data-fight="' + esc(f.id) + '">' + esc(f.name) + '<span class="job">' + esc(f.job) + (f.plays ? ' · ' + esc(f.plays) : '') + (f.difficulty ? ' · ' + esc(f.difficulty) + ' fight' : '') + (f.subdued ? ' · subdued' : '') + '</span></button>' +
		(fighting === f.id ? outcomeRow(f, o => 'data-outcome="' + o + '"') : '') ).join('') : none('No one to fight here.')) +
		play.dead.map( d => '<div class="row"><button disabled>' + esc(d.name) + '</button><button data-raise="' + esc(d.id) + '">raise</button></div>' ).join('');
	const travelBody = play.travel.map( p => '<button data-to="' + esc(p.id) + '">' + (p.story ? '<span class="star">* </span>' : '') + esc(p.name) +
		'<span class="job">' + esc(p.kind) + (p.from ? ', off ' + esc(p.from) : '') + ' · ' + p.hours + ' hours</span></button>' ).join('');
	const waitBody = '<div class="row">' + [1, 4, 8].map( h => '<button data-wait="' + h + '">' + h + (h === 1 ? ' hour' : ' hours') + '</button>' ).join('') + '</div>';
	const carryBody = play.carrying.length ? play.carrying.map( t => '<button data-read="' + t.id + '">' + esc(t.is) + '</button>' +
		(reading === t.id ? '<div class="words">' + esc(t.words === null ? 'Nothing is written on it.' : t.words) + '</div><div class="row"><button data-drop="' + t.id + '">drop it</button></div>' : '') ).join('') : none('Nothing.');
	// A Legacy is taken up at level 1 (the verb gainLegacy); − and + set its level, a test's verb (setLegacyLevel), − at 1 taking it away.
	const legBody = play.legacies.map( l => '<div class="row"><button disabled>' + esc(l.name) + ' · level ' + l.level + '</button><button title="test: one level down" data-lvl="' + l.id + ':' + (l.level - 1) + '">−</button><button title="test: one level up" data-lvl="' + l.id + ':' + (l.level + 1) + '">+</button></div>' ).join('') +
		'<div class="row"><button data-adding="1">' + (adding ? 'close' : '+ add a Legacy') + '</button></div>' +
		(adding ? '<div class="row">' + play.allLegacies.filter( l => !play.legacies.some( m => m.id === l.id ) ).map( l => '<button data-legacy="' + l.id + '">' + esc(l.name) + '</button>' ).join('') + '</div>' : '');
	// Those following the player (the verb follow, agreed in talk), wherever they are; a tap talks with them, and asked
	// to, they go home (resume).
	const companyBody = play.company.map( p => '<button data-id="' + esc(p.id) + '">' + esc(p.name) + '<span class="job">' + esc(p.job) + ' · following you</span></button>' ).join('');
	$('menu').innerHTML = (error ? '<div class="line error">' + esc(error) + '</div>' : '') + (remembered ? '<div class="none" id="remembered">' + esc(remembered) + '</div>' : '') +
		(play.company.length ? sec('company', 'Following you', play.company.length, companyBody) : '') +
		sec('talk', 'Talk to', people.length + play.approach.length, talkBody) + sec('find', 'Find', play.find.length, findBody) + sec('fight', 'Fight', play.fight.length, fightBody) +
		sec('travel', 'Travel', play.travel.length, travelBody) + sec('wait', 'Wait', null, waitBody) +
		sec('carry', 'Carrying', play.carrying.length, carryBody) + sec('legacies', 'Legacies', play.legacies.length, legBody) +
		(play.deeds.length ? play.deeds.slice().reverse().map( d => '<div class="deed">' + esc(hh(d) + ': ' + toYou(d.text)) + '</div>' ).join('') : '');
}

// The menu: a heading opens or closes; a choice acts (POST /api/act) or opens a conversation.
const failed = e => pickList(e.message);
$('menu').addEventListener('click', e => {
	const b = e.target.closest('button');
	if( !b || b.disabled ) return;
	const d = b.dataset;
	if( d.head ) { opened.has(d.head) ? opened.delete(d.head) : opened.add(d.head); return pickList(); }
	if( d.id ) return open(d.id);
	// Coming up to a group: one of them steps forward and speaks, or what has no mind makes no answer (game/player.js, approach).
	if( d.approach ) return void act({ act: 'approach', who: d.approach }).then( () => {
		if( play.came.person ) return open(play.came.person);
		remembered = play.came.silence;
		pickList();
	}).catch(failed);
	if( d.fight ) { fighting = fighting === d.fight ? null : d.fight; return pickList(); }
	if( d.read ) { reading = reading === d.read ? null : d.read; return pickList(); }
	if( d.adding ) { adding = !adding; return pickList(); }
	if( d.get ) { getting = getting === d.get ? null : d.get; return pickList(); }
	const q = d.take ? { act: 'take', thing: d.take } : d.outcome ? { act: 'fight', target: fighting, outcome: d.outcome, with: d.weapon } : d.to ? { act: 'travel', to: d.to } :
		d.wait ? { act: 'wait', hours: Number(d.wait) } : d.drop ? { act: 'drop', thing: d.drop } : d.legacy ? { act: 'legacy', add: d.legacy } : d.lvl ? { act: 'legacyLevel', legacy: d.lvl.split(':')[0], level: Number(d.lvl.split(':')[1]) } :
		d.how ? { act: 'acquire', thing: getting, how: d.how } : d.raise ? { act: 'raise', who: d.raise } : null;
	if( !q ) throw new Error('a menu button that does nothing: ' + JSON.stringify(d));
	act(q).catch(failed);
});
// The hint list (Ken, 13 Dec 2026: "when I type slash, a hint list comes up so I know what is available"): the
// commands whose name begins as typed; the test's only once "/t" is typed. A tap puts the command in the box.
let commandList = { for: undefined, list: null };
async function commandsFor(person) {
	if( commandList.for !== person || !commandList.list ) commandList = { for: person, list: await get('commands' + (person ? '?person=' + encodeURIComponent(person) : '')) };
	return commandList.list;
}
function hinting(input, box, person) {
	input.addEventListener('input', async () => {
		const v = input.value;
		if( !v.startsWith('/') ) { box.hidden = true; return; }
		const typed = v.slice(1).toLowerCase().replace(/\s+/g, ' ');
		const list = (await commandsFor(person())).filter( c => (typed.startsWith('t') || !c.command.startsWith('test ')) &&
			(c.command.toLowerCase().startsWith(typed.trimEnd()) || typed.startsWith(c.command.toLowerCase() + ' ')) );
		box.innerHTML = list.slice(0, 40).map( c => '<button type="button" data-fill="/' + esc(c.command) + ' ">/' + esc(c.command) + ' <span class="args">' + esc(c.args.join(' ')) + '</span><span class="what">' + esc(c.summary) + '</span></button>' ).join('') ||
			'<div class="none">No command begins "' + esc(v) + '".</div>';
		box.hidden = false;
	});
	box.addEventListener('click', e => {
		const b = e.target.closest('[data-fill]');
		if( !b ) return;
		input.value = b.dataset.fill;
		input.focus();
		input.dispatchEvent(new Event('input'));
	});
}
hinting( $('input'), $('hints'), () => who.id );
hinting( $('cmd'), $('cmdhints'), () => null );
// A command from the menu: done, and the menu drawn anew.
$('cmdform').addEventListener('submit', e => {
	e.preventDefault();
	const line = $('cmd').value.trim();
	if( !line ) return;
	if( !line.startsWith('/') ) return pickList('A command begins with /: type / for the list.');
	$('cmdhints').hidden = true;
	if( /^\/undo\b/.test(line) ) return pickList('/undo takes back an answer in talk: type it there.');
	const done = () => { $('cmd').value = ''; pickList(); };
	if( /^\/newgame\s*$/.test(line) ) {	// the menu of the town as it began; the old talk is another game's
		if( !confirm('Start a new game? Everything said and done in this one is gone.') ) return;
		const old = play && play.game;	// none: the saved game is of older code, and didn't open
		return void post('newgame', {}).then( now => {
			play = now;
			if( old ) Object.keys(localStorage).filter( k => k.startsWith('talk:' + old + ':') ).forEach( k => localStorage.removeItem(k) );
			done();
		}).catch(failed);
	}
	const n = line.match(/^\/note\b\s*(.*)$/);
	if( n ) return void note(n[1], false).then( () => { $('cmd').value = ''; $('cmd').placeholder = 'Noted, with the sim. / a command…'; } ).catch(failed);
	post('command', { line }).then( now => { play = now; done(); } ).catch(failed);
});
