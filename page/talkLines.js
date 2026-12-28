// A talk: their lines and the player's, the names to tap, the replies, the buttons, a quest's set words; and a turn of it, sent and
// streamed back (POST /api/talk).
'use strict';
let taps = null;	// the answers for the latest line's names, { name: answer }, written with it; null until they come
let resumed = false;	// a conversation picked up again: its last line has no answers written, so its names are said live

function open(id) {
	who = people.find( p => p.id === id );
	$('topiclist').hidden = true;	// the last person's lists
	$('tradebox').hidden = true;
	$('dealt').hidden = true;
	hideReplies();
	offered = [];
	if( !who ) throw new Error('no one "' + id + '" in the town');
	gone = false;
	$('input').placeholder = SAY;
	drawButtons(who.buttons);
	talk = load(id);
	visitFrom = talk.length;
	// The answers written for the last line's names aren't kept: the moment they were written for has passed (Ken,
	// 11 Dec 2026: what the player wears or carries, what is near, may have changed). A name tapped now is said.
	taps = null;
	resumed = talk.length > 0;
	$('name').textContent = who.name;
	showAttitude();
	$('cost').textContent = '';
	spent = 0;
	draw();
	show('talk');
	then( comeUp );
}
// They speak first, new or returned to (Ken, 13 Dec 2026: "player should never have to say hello"): their quest's own words, if it
// has them greet; else what they'd say of the one who has it, once; else what the AI has them say.
async function comeUp() {
	const p = questOf();
	if( p && p.greet ) return questSay(p);
	const heard = play.quest && play.quest.heard.find( h => h.who === who.id );
	if( heard && !talk.some( t => t.text === heard.line ) ) { theySay(heard.line); hideReplies(); return; }
	return say(null);
}
// What the player may answer this person now, as taps: those they offered with their last line, gone with the next. One the sim would
// refuse now (does: an act; you don't carry the thing) is grey. Anything else can still be typed.
let offered = [];	// the replies offered with the last line: [{ say, does, refused }]
let shownReplies = [];
async function replies() {
	play = await get('play');
	drawButtons();
	showReplies(offered);
}
function showReplies(some) {
	shownReplies = some;
	$('replies').innerHTML = shownReplies.map( (x, i) => '<button data-i="' + i + '"' + (x.refused ? ' disabled title="' + esc(x.refused) + '"' : '') + '>' + esc(x.say) + '</button>' ).join('');
	$('replies').hidden = !shownReplies.length;
	drawQuest();
}
function hideReplies() {
	$('replies').hidden = true;
	drawQuest();
}
$('replies').addEventListener('click', e => {
	const b = e.target.closest('button');
	if( !b || b.disabled || busy() ) return;
	const x = shownReplies[Number(b.dataset.i)];
	hideReplies();
	then( () => x.id ? questPick(x) : say(x.say, x.does) );
});

// Their quest (play.quest, game/questHost.js), in its set words: a line of theirs, its replies as taps, and what comes of one, tapped or
// typed. Its lines are lines of the talk, marked quest: they are kept with it, and the AI is told them with the rest.
const questOf = () => play.quest ? play.quest.people.find( p => p.who === who.id ) || null : null;	// most people have nothing to say of it
function theySay(text) {
	taps = {};	// their last line has no names to ask about
	offered = [];
	resumed = false;
	lastAsk = null;	// no answer of the model's is the last any more: nothing to /undo
	talk.push({ who: 'them', text, quest: true });
	save();
	draw();
}
function questSay(p) {
	const last = talk[talk.length - 1];
	if( !last || last.who !== 'them' || last.text !== p.line ) theySay(p.line);	// come back to a line they've just said: it isn't said twice
	showReplies( p.replies );
	$('lines').scrollTop = $('lines').scrollHeight;	// the taps came with the line, before the box was seen to be at its end (pinned, below)
}
async function questPick(x) {
	const line = questOf().line, after = talk.length;
	const done = await post('pick', { person: who.id, id: x.id, after }).catch( async e => { play = await get('play'); showReplies( questOf() ? questOf().replies : [] ); throw e; } );
	talk.push({ who: 'player', text: x.say, quest: true });
	picked(done, line);
}
// What comes of a reply to their quest: what is said once, what was done, and their next line, at once if it goes on.
function picked(done, line) {
	play = done.view;
	taps = {};
	for( const o of done.once ) theySay( o.read ? '[' + o.name + ': "' + o.read + '"]' : o.say );
	for( const d of done.did ) theySay( '[' + d + ']' );
	save();
	draw();
	drawButtons();
	showAttitude();
	const now = questOf();
	if( now && now.goesOn && now.line !== line ) questSay(now);	// (qdl/engine.js, goesOn); else it waits under its button
}

// The buttons beside the talk (game/buttons.js; Ken, 27 Dec 2026): hire me, on anyone for hire; follow me and go home, once
// they have turned it on. Pressed, it is said, and done. One the sim would refuse now is grey. gone: sent home from another Area,
// they are there: the talk is over.
const SAY = 'Say something, or / for a command…';
let buttons = [], gone = false;
function drawButtons(now = buttons) {
	buttons = now;
	drawQuest();
	$('buttons').innerHTML = buttons.map( b => '<button type="button" data-id="' + esc(b.id) + '"' + (b.refused ? ' disabled title="' + esc(b.refused) + '"' : '') + '>' + esc(b.label) + '</button>' ).join('');
	$('buttons').hidden = !buttons.length;
}
// Beside Topics and Trade, the button of a quest they have something to say of (Quest, or its own name): it brings back their line
// and its replies. While those replies are up there is nothing for it to bring, and it is grey (Ken, 27 Dec 2026).
function drawQuest() {
	const quest = who && questOf();	// no one yet: the page has just opened
	$('questbtn').hidden = !quest;
	const sign = quest && quest.button === 'Quest';	// one that names its own button (Shield) shows the name
	$('questbtn').className = sign ? 'icon' : '';
	$('questbtn').title = quest ? quest.button : '';
	$('questbtn').innerHTML = !quest ? '' : sign ? '<svg viewBox="0 0 24 24"><path class="bold" d="M12 4v10M12 19.4v.1"/></svg>' : esc(quest.button) + '…';
	$('questbtn').disabled = !$('replies').hidden && shownReplies.some( x => x.id );	// only a quest's replies have an id
}
$('questbtn').addEventListener('click', () => { if( !busy() ) then( () => questSay( questOf() ) ); });
$('buttons').addEventListener('click', e => {
	const el = e.target.closest('button');
	if( !el || el.disabled || busy() ) return;
	const b = buttons.find( x => x.id === el.dataset.id );
	then( () => say(b.say, { button: b.id }) );
});

// The conversation as drawn: partial is their reply so far, while it streams in (undefined otherwise).
let partial;
function draw(error) {
	const last = talk.length - 1;
	const live = partial === undefined;
	let html = '<div class="spacer"></div>' + talk.map( (t,i) => {
		const old = t.who === 'them' ? !(live && i === last) : i < last - (live ? 1 : 0);
		return '<div class="line ' + (t.who === 'them' ? 'them' : 'you') + (old ? ' old' : '') + '">' + (t.who === 'them' ? words(t.text) : esc(t.text)) + '</div>';
	}).join('');
	if( partial === '' ) html += '<div class="line them wait">· · ·</div>';
	else if( partial ) html += '<div class="line them">' + words(partial.replace(/\{([^}]*)$/, '$1')) + '</div>';
	if( error ) html += '<div class="line error">' + esc(error) + '</div>';
	$('lines').innerHTML = html;
	if( waiting && waiting.spin ) document.querySelectorAll('.line.them:not(.old) .noun').forEach( n => n.classList.toggle('spin', n.dataset.key === waiting.key) );
	$('lines').scrollTop = $('lines').scrollHeight;
}

// What was said, kept behind the reply (talk/kept.js): shown under it when it's done.
function showKeeping(id, line) {
	$('cost').innerHTML = '<div class="kept">keeping what was said…</div>' + line();
	get('kept?id=' + id).then( k => {
		spent += k.cost;
		$('cost').innerHTML = k.kept.map( f => '<div class="kept">' + esc(f.page) + ': ' + (f.mistaken ? 'mistaken: ' + esc(f.fact) + ' (' + esc(f.mistaken.source) + ')' : 'now true: ' + esc(f.fact)) + '</div>' ).join('') + line();
	}).catch( e => { $('cost').innerHTML = '<div class="line error">' + esc(e.message) + '</div>' + line(); } );
}
const costLine = a => () => esc(a.seconds.toFixed(0) + ' s · $' + a.cost.toFixed(3) + ' · this talk $' + spent.toFixed(2) + ' at API prices');

// What the player does goes in order, one after another; nothing is ever disabled (Ken, 11 Dec 2026: a tap
// "simply waits, rather than disabling the player"). A line typed while they speak is said when they finish.
let chain = Promise.resolve();
const then = f => { chain = chain.then(f).catch( e => draw(e.message) ); };
const busy = () => partial !== undefined || waiting !== null;

// The last turn of talk, for /undo: what was sent, and what was offered before it (to offer again). undone: what /undo took back, told
// with the next turn, whatever is said then.
let lastAsk = null, undone = null;
// A turn of talk. text: null when the player comes to them, and they speak first; does: a reply's act, done as it's said; command: a slash
// command, done first.
async function say(text, does, command) {
	if( gone ) throw new Error(who.name + ' has gone home.');
	const prior = { offered, taps, buttons, shown: $('replies').hidden ? [] : shownReplies }, line = questOf() && questOf().line;
	taps = null;
	offered = [];
	resumed = false;
	const before = talk.slice();
	if( text !== null ) talk.push({ who: 'player', text });
	partial = '';
	draw();
	try {
		const ask = text === null ? { person: who.id, talk: before, greet: true } : { person: who.id, talk: before, say: text, does, command };
		lastAsk = null;
		const done = await turn( undone && undone.person === who.id ? { ...ask, undone: undone.told } : ask );
		partial = undefined;
		lastAsk = { ...ask, prior };
		undone = null;
		spent += done.cost;
		if( done.picked ) {	// they took it for one of the replies to their quest: done, as a tap on it is
			hideReplies();
			picked(done.picked, line);
			lastAsk = { ...ask, prior };	// what they say of it in the quest's words is no turn of its own to take back
			$('cost').innerHTML = '<div class="kept">taken for “' + esc(done.picked.said) + '” (/undo if that isn’t what you meant)</div>' + costLine(done)();
			return;
		}
		talk.push({ who: 'them', text: done.text });
		if( done.correction ) talk.push({ who: 'them', text: done.correction });	// an act the world refused, set right
		taps = done.correction ? {} : done.taps;	// the line with the names is no longer the last
		offered = done.replies;
		drawButtons(done.buttons);
		gone = done.gone;
		if( gone ) $('input').placeholder = who.name + ' has gone home.';
		save();
		draw();
		showKeeping(done.keeping, costLine(done));
		if( done.acts.length || done.refused ) await enacted(done);
		await replies();
	}
	catch( e ) {
		partial = undefined;
		talk = before;
		if( text === null ) resumed = talk.length > 0;	// no greeting came: the last line's names are said live, as before it
		throw e;
	}
}
// A turn, sent: lines of JSON come back, { text } as the reply is written, drawn as it comes, then { done } or { error }.
async function turn(ask) {
	const reader = (await asked('talk', ask)).body.getReader(), decoder = new TextDecoder();
	let buf = '', done = null;
	for(;;) {
		const { value, done: end } = await reader.read();
		if( end ) break;
		buf += decoder.decode(value, { stream: true });
		let n;
		while( (n = buf.indexOf('\n')) >= 0 ) {
			const m = JSON.parse(buf.slice(0, n));
			buf = buf.slice(n + 1);
			if( m.error ) throw new Error(m.error);
			if( m.text ) { partial += m.text; draw(); }
			if( m.done ) done = m.done;
		}
	}
	if( !done ) throw new Error('talk: the reply ended without its last line');
	return done;
}

// A tap: the answer was written with the line it's in, so it shows at once; the server is told which was chosen,
// and writes the answers for its names. Tapped before the answers came, it waits for them: after a second, with a
// spinner on the name. A conversation picked up again has none written: its names are said live.
const spoken = n => n.dataset.noun[0].toUpperCase() + n.dataset.noun.slice(1);	// a tap says just the name (Ken, 11 Dec 2026)
let waiting = null;	// the tap waiting for its answer: { key, text, spin }
function tap(n) {
	if( waiting ) return;	// one tap at a time; the first is on its way
	if( n.dataset.live ) { const text = spoken(n); waiting = { key: n.dataset.key, text, spin: false }; return then( () => { waiting = null; return say(text); } ); }
	waiting = { key: n.dataset.key, text: spoken(n), spin: false };
	const spinner = setTimeout( () => { if( waiting ) { waiting.spin = true; draw(); } }, 1000 );
	then( async () => {
		const w = waiting;
		clearTimeout(spinner);
		waiting = null;
		if( !taps ) return resumed ? say(w.text) : draw();	// a line that failed, and is gone: nothing to answer
		const answer = taps[w.key];
		if( !answer ) throw new Error('no answer was written for "' + w.key + '" (answers for: ' + Object.keys(taps).join(', ') + ')');
		const before = talk.slice();
		talk.push({ who: 'player', text: w.text }, { who: 'them', text: answer });
		taps = null;
		offered = [];	// the replies were to the line before
			hideReplies();
		draw();
		const a = await post('chose', { person: who.id, talk: before, name: w.text, answer });
		taps = a.taps;
		save();
		spent += a.cost;
		draw();
		showKeeping(a.keeping, costLine(a));
	});
}

$('lines').addEventListener('click', e => {
	const n = e.target.closest('.noun');
	if( n && !n.closest('.old') ) tap(n);
});
