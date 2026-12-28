// What else the player does in a talk: what's around, typing, /undo and /note, goodbye, topics and trade, and what a turn did in the world.
'use strict';
// What's around, the eye: what is around the person now, exactly as the AI playing them is told it (GET /api/context), and under it
// "everything": every part of what it is sent, as it is sent (Ken, 18 Dec 2026).
// all: false for what is around them, true for everything.
async function unfurled(all) {
	const box = $('around'), { parts } = await get('context?person=' + encodeURIComponent(who.id)), around = parts.find( p => p.id === 'around' );
	if( !around ) throw new Error('talk: what they are sent has no part "around" (talk/context.js)');
	box.innerHTML = all
		? parts.map( p => '<h4>' + esc(p.title) + '</h4>' + esc(p.text) ).join('') + '<p><button class="unfurl" data-all="0">less ▴</button></p>'
		: esc(around.text) + '<p><button class="unfurl" data-all="1">everything ▸</button></p>';
	if( !$('aroundbox').open ) $('aroundbox').showModal();
	box.scrollTop = 0;
}
$('aroundbtn').onclick = () => then( () => unfurled(false) );
$('aroundx').onclick = () => $('aroundbox').close();
$('aroundbox').onclick = e => { if( e.target === $('aroundbox') ) $('aroundbox').close(); };	// outside it: what it holds fills it
$('around').onclick = e => { const b = e.target.closest('[data-all]'); if( b ) then( () => unfurled( b.dataset.all === '1' ) ); };
// Enter sends, in a box of several lines too (a phone's keyboard may name no key, but always the line break).
$('input').addEventListener('beforeinput', e => {
	if( e.inputType !== 'insertLineBreak' && e.inputType !== 'insertParagraph' ) return;
	e.preventDefault();
	$('form').requestSubmit();
});
// A slash command in talk is done as the player stands before them, and they see it: said as [the command].
$('form').addEventListener('submit', e => {
	e.preventDefault();
	const t = $('input').value.trim().replace(/\s*\n\s*/g, ' ');	// one line, whatever was pasted
	$('input').value = '';
	$('hints').hidden = true;
	if( !t ) return;
	const page = t.match(/^\/(note|undo)\b\s*(.*)$/);	// the page's own commands (tools/serve.js PAGE_COMMANDS)
	if( page ) return then( () => page[1] === 'note' ? note(page[2], true) : undoLast(page[2]) );
	then( () => t.startsWith('/') ? say('[' + t.slice(1) + ']', null, t) : say(t) );
});
// /undo (Plan.md 10.5; Ken, 14 Dec 2026: "undo should stop after the thing is undone, then i have options to submit the
// same thing or not"): their last answer, and everything it did, taken back; the talk and its replies as they were before
// it, and what the player said back in the box, to send again or not. The next turn tells them what was taken back.
async function undoLast(reason) {
	if( !lastAsk || lastAsk.person !== who.id ) throw new Error('/undo: no answer of theirs to take back (it takes back only the last, in this talk)');
	const was = lastAsk;
	const told = (await post('undo', { person: who.id, reason, talk: was.talk, said: was.greet ? null : was.say })).undone;
	undone = { person: who.id, told };
	lastAsk = null;
	talk = was.talk.slice();
	({ offered, taps } = was.prior);
	drawButtons(was.prior.buttons);
	gone = false;
	save();
	$('input').value = was.greet ? '' : was.command || was.say;
	$('input').placeholder = was.greet ? 'Their greeting was taken back. Say something…' : SAY;
	$('cost').innerHTML = '<div class="kept">Taken back' + (reason ? ' (' + esc(reason) + ')' : '') + '. They will be told with what you say next.</div>';
	draw();
	await replies();
	if( was.prior.shown.length ) showReplies(was.prior.shown);	// their quest's, if those were up
}
// /note: this moment, in the journal (game/journal.js), with the talk when in one.
async function note(text, inTalk) {
	if( !text.trim() ) throw new Error('/note needs what to note: /note <text>');
	const n = await post('note', inTalk ? { text, person: who.id, talk } : { text });
	if( inTalk ) $('cost').innerHTML = '<div class="kept">Noted, with the talk and the sim: ' + esc(n.notes) + '</div>';
	return n;
}
// The talk stays pinned to its last line when the box shrinks (Ken, 13 Dec 2026: when replies come up, "the same text
// that was already visible at the bottom continues to be visible"): replies, hints, a trade or what was done.
let pinned = true;
$('lines').addEventListener('scroll', () => { const l = $('lines'); pinned = l.scrollHeight - l.scrollTop - l.clientHeight < 8; });
new ResizeObserver( () => { if( pinned ) $('lines').scrollTop = $('lines').scrollHeight; } ).observe($('lines'));
$('bye').addEventListener('click', () => { if( busy() ) return; leave(who, talk.slice(visitFrom)); show('pick'); start().catch(failed); });
// Goodbye: what this visit's talk leaves behind in them (talk/leaving.js), written while the player goes on; nothing, after a quest's set
// words alone.
function leave(them, part) {
	remembered = '';
	const drawn = error => { if( $('pick').classList.contains('on') ) pickList(error); };
	post('bye', { person: them.id, talk: part }).then( b => {
		if( b.memory === null ) return;
		remembered = them.name + ' remembers: ' + b.memory + (b.feeling ? ' (feels ' + signed(b.feeling.change) + ': ' + b.feeling.why + ')' : '') + ' · $' + b.cost.toFixed(4);
		drawn();
	}).catch( e => drawn('What the talk with ' + them.name + ' leaves behind failed: ' + e.message) );
}
// Topics: the quests' topics heard so far (game/learn.js, from what the player saw said), the ones on
// this person's mind first, starred. A tap asks after it.
$('topics').addEventListener('click', async () => {
	const list = $('topiclist');
	if( !list.hidden ) { list.hidden = true; return; }
	$('tradebox').hidden = true;
	play = await get('play');
	const mine = t => t.people.includes(who.id);
	const sorted = play.topics.slice().sort( (a, b) => mine(b) - mine(a) );
	list.innerHTML = sorted.length ? sorted.map( t => '<button data-topic="' + esc(t.topic) + '">' + (mine(t) ? '★ ' : '') + esc(t.topic) + '</button>' ).join('')
		: '<div class="none">No talk of anything yet. What people mention, you can come back to here.</div>';
	list.hidden = false;
});
// Trade: the player types what to buy, or picks what of theirs to sell; it is said in the conversation, the person
// decides as who they are and names a price, and what is agreed and done comes back as the turn's acts (enacted).
$('trade').addEventListener('click', async () => {
	const box = $('tradebox');
	if( !box.hidden ) { box.hidden = true; return; }
	$('topiclist').hidden = true;
	play = await get('play');
	box.innerHTML = 'You have ' + play.salt + ' salt.' +
		'<form id="buyform"><input id="buy" autocomplete="off" enterkeyhint="send" placeholder="Buy what?"></form>' +
		(play.carrying.length ? 'Sell: ' + play.carrying.map( g => '<button data-sell="' + esc(g.id) + '" data-is="' + esc(g.is) + '">' + esc(g.is) + '</button>' ).join('') : '');
	box.hidden = false;
	$('buyform').addEventListener('submit', e => {
		e.preventDefault();
		const words = $('buy').value.trim();
		if( !words || busy() ) return;
		box.hidden = true;
		then( () => say("I'd like to buy " + words + '.') );
	});
});
$('tradebox').addEventListener('click', e => {
	const b = e.target.closest('[data-sell]');
	if( !b || busy() ) return;
	$('tradebox').hidden = true;
	then( () => say('Would you buy ' + b.dataset.is + ' [' + b.dataset.sell + '] from me?') );	// its id, for the person's acts (talk/instructions.js)
});
// What a turn did in the world (game/enact.js), shown under the talk; a fight it started opens its outcomes, the
// player's to pick (Ken, 13 Dec 2026: "if I talk fight, it also starts a fight, but only with a present entity").
async function enacted(done) {
	play = await get('play');
	const f = done.fight && play.fight.find( x => x.id === done.fight );
	if( done.fight && !f ) throw new Error('a fight with ' + done.fight + ', who is not in Fight');
	$('dealt').innerHTML = esc( done.acts.map( a => a[0].toUpperCase() + a.slice(1) + '.' ).join(' ') + (done.refused ? ' Refused: ' + toYou(done.refused) + '.' : '') + ' You have ' + play.salt + ' salt.' ) +
		(f ? outcomeRow(f, o => 'data-fought="' + o + '" data-with="' + esc(f.id) + '"') : '');
	$('dealt').hidden = false;
	showAttitude();
}
$('dealt').addEventListener('click', e => {
	const b = e.target.closest('[data-fought]');
	if( !b || busy() ) return;
	act({ act: 'fight', target: b.dataset.with, outcome: b.dataset.fought, with: b.dataset.weapon }).then( () => {
		$('dealt').textContent = toYou(play.deeds[play.deeds.length - 1].text);
		drawButtons();
		showAttitude();
	}).catch( e => { $('dealt').textContent = e.message; } );
});
$('topiclist').addEventListener('click', e => {
	const b = e.target.closest('[data-topic]');
	if( !b || busy() ) return;
	$('topiclist').hidden = true;
	then( () => say('What about ' + b.dataset.topic + '?') );
});

// Inside Lens (or any app's WebView, Ocular included) there is nothing to open it in: no "!". Lens's pages name the
// phone AiTasks in their user agent (LensPage.userAgent), and every WebView's says "; wv)"; Chrome's says neither.
if( /; wv\)| AiTasks Build\//.test(navigator.userAgent) ) $('lens').hidden = true;
$('lens').addEventListener('click', async () => {
	try {
		location.href = (await get('lens-link?url=' + encodeURIComponent(location.href))).link;	// Android opens Lens for it (its app link)
	}
	catch( e ) { failed(e); }
});

// Nothing fails unseen.
window.addEventListener('unhandledrejection', e => $('talk').classList.contains('on') ? draw(e.reason.message) : failed(e.reason) );

start().catch( e => { $('menu').innerHTML = '<div class="line error">' + esc(e.message) + '</div>'; } );
