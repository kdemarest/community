// What the talk page's scripts share (talk.html loads them in this order: this, talkMenu.js, talkLines.js, talkDo.js): the game as the
// server gave it last (GET /api/play, game/menu.js), who the player is with and their talk, and how the server is asked.
'use strict';
const $ = id => document.getElementById(id);
let play = null;	// the menu, as it is now
let people = [], who = null, talk = [], spent = 0;	// who can be talked with here; the one they are with; their talk, [{ who: player | them, text, quest }]
// What a talk leaves behind (talk/leaving.js; Ken, 15 Dec 2026): from where this visit's talk began, sent at Goodbye; what they will
// remember is shown on the menu.
let visitFrom = 0, remembered = '';

// The server's answer, or a loud error naming the address. Beside the page's own address: a quest's game is under its own (/bori/).
async function asked(path, body) {
	const r = await fetch('api/' + path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
	if( !r.ok ) throw new Error(path.split('?')[0] + ': ' + r.status + ' ' + await r.text());
	return r;
}
const get = async path => (await asked(path)).json();
const post = async (path, body) => (await asked(path, body)).json();

// Each conversation is kept by game (its id is on the menu): a new game's talk starts empty.
const key = id => { if( !play || !play.game ) throw new Error('talk: no game yet (GET /api/play first)'); return 'talk:' + play.game + ':' + id; };
const load = id => JSON.parse(localStorage.getItem(key(id)) || '[]');	// optional: no talk yet is an empty list
const save = () => localStorage.setItem(key(who.id), JSON.stringify(talk));

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Their words as HTML: [actions] dimmed, {names} tappable. data-key is the name as braced, which the answers are
// keyed by; data-noun is what the player asks about ("the {Lashing Yard}": the Lashing Yard). {^name}: a name
// that the server marked where the speaker didn't (talk/marks.js), with no answer written: data-live,
// said live when tapped.
const words = text => esc(text)
	.replace(/\[([^\]]*)\]/g, '<span class="act">$1</span>')
	.replace(/(\b[Tt]he )?\{(\^?)([^}]*)\}/g, (m, the, live, n) => (the || '') + '<span class="noun"' + (live ? ' data-live="1"' : '') + ' data-key="' + n + '" data-noun="' + (the ? 'the ' : '') + n + '">' + n + '</span>');

// What happened, as the player reads it: they are PLAYER to everyone else (talk/instructions.js).
const toYou = text => text.replace(/^PLAYER's/, 'Your').replace(/^PLAYER/, 'You').replace(/PLAYER's/g, 'your').replace(/PLAYER/g, 'you');
function show(name) {
	document.querySelectorAll('.screen').forEach( s => s.classList.toggle('on', s.id === name) );
}
