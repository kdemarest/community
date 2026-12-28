Module.add( 'qdlRead', ()=>{

// The quest language, read: a quest's text becomes plain data (Qdl.md is the language; Modules.md, 1, the calls;
// plan-qdl.md, the plan; Ken, 27 Dec 2026). This folder uses nothing outside itself but Module.add, so vox can take it whole.
//
//   Qdl.read(text)   gives the quest, or throws an Error saying what's wrong and where: "line 12: ...", and its .line.
//
// The quest it gives is only objects, lists, words and numbers, fit to be saved or sent:
//   { name, line, abilities, tempters, cast, facts, texts, twists, rules }
//   abilities   the text of its abilities { }, in the game's own form, unread; or null. As many blank lines before it as put each
//               of its lines where it is in the file, so the game's "line 12" is the file's (plan-abilities.md)
//   cast    { bori: { kind: 'person', plot: false, line } }
//   facts   { beast: { kind: 'world', values: ['alive', 'dead'], rare: [], both: false, to: null, line } }
//           kind is world, quest, choice or count; a count's values are short and full, and to is how high it goes
//   texts   { note: 'It came again last night.' }
//   twists  [ { when, fixed, open, line } ]
//   rules   [ { line, when, greet, revisit, button, journal, compass, end, says, crumbs, scene, ons } ]
//           when: { deal: ['offered', 'declined'] }, or null for else
//           says: [ { who, say, line, replies: [ { say, line, does } ] } ]
//           crumbs: [ { kind: 'hook' or 'breadcrumb', from, say, line, does } ]
//           scene: { again, line, steps: [ { who, act, to, harmless, say, line } ] }
//           ons: [ { word, on, at, with, line, does } ]
//   does    [ { set: 'deal', to: 'hired' } | { add: 'dug', n: 1 } | { pay: 20 } | { give: 'bow' } | { bestow: 'nightEyes' }
//             | { read: 'note' } | { feels: 'mother', by: 60 } | { who: 'guard', say: 'Good.' } ], each with its line
//           give nightEyes is a bestow, since nobody in the cast is called that: what its abilities give, put on the player
// It knows the language's own words, and nothing of any game: what the game has is check's to ask (check.js).

const Qdl = {};

// Who and what can be in a cast.
Qdl.Kinds = [ 'person', 'creature', 'thing', 'place', 'area' ];
Qdl.Living = [ 'person', 'creature' ];
// Why the player would care (Quest Catalog.md, E1 to E19).
Qdl.Tempters = [ 'mystery', 'growth', 'town', 'revenge', 'explore', 'life', 'home', 'family', 'honor', 'safety', 'rest', 'power', 'wealth', 'belonging', 'choice', 'yours', 'new', 'skill', 'delight' ];
// What someone can do in a scene: the small word after it, and whether it's done to someone or something.
Qdl.Steps = {
    walks:  { small: 'to',  to: true },
    faces:  { small: null,  to: true },
    points: { small: 'at',  to: true },
    holds:  { small: 'out', to: true },
    swings: { small: 'at',  to: true },
    opens:  { small: null,  to: true },
    closes: { small: null,  to: true },
    leaves: { small: null,  to: false }
};
// Words that begin something of the language's own, so nobody in a cast and no fact can have them for a name.
const TAKEN = 'quest abilities cast world choice count tempter text twist when else greet journal compass button hook breadcrumb scene on revisit done fail read give pay you none plot'.split( ' ' );

function wrong( line, text ) {
    const e = new Error( `line ${line}: ${text}` );
    e.line = line;
    throw e;
}

// A line's words, and who it names: "What does this {note!} say?" is
// [ 'What does this ', { name: 'note', first: true }, ' say?' ]; first: the player hears of it here.
Qdl.parts = text => text.split( /(\{[^}]*\}?)/ ).filter( s=>s ).map( s=>{
    if( s[0] !== '{' ) return s;
    const m = /^\{([A-Za-z][A-Za-z0-9]*)(!?)\}$/.exec( s );
    if( !m ) throw new Error( `can't read ${s} in "${text}": a name in braces is {beast}, or {beast!} where the player first hears of it` );
    return { name: m[1], first: m[2] === '!' };
} );

const TOKEN = /\s+|\/\/[^\n]*|"([^"\n]*)"|<->|->|[A-Za-z][A-Za-z0-9]*|\d+|[{}:,|>;=+-]/y;
// What only matters in an abilities { } to find its end: comments, words in quotes, braces, and the rest as it comes.
const CARRIED = /\/\/[^\n]*|"([^"\n]*)"|[{}]|[^{}"/]+|\//y;

function tokens( text ) {
    const list = [];
    let line = 1;
    TOKEN.lastIndex = 0;
    while( TOKEN.lastIndex < text.length ) {
        const at = TOKEN.lastIndex, m = TOKEN.exec( text );
        if( !m ) wrong( line, text[at] === '"' ? 'words in quotes that never end' : `can't read "${text.slice( at, at+20 ).split( '\n' )[0]}"` );
        if( !/^(\s|\/\/)/.test( m[0] ) ) list.push( { word: m[0], quoted: m[1] === undefined ? null : m[1], line } );
        line += m[0].split( '\n' ).length - 1;
        const last = list[list.length-2];
        if( m[0] === '{' && last && last.quoted === null && last.word === 'abilities' ) {    // no name can be this word (TAKEN)
            const inside = carried( text, TOKEN.lastIndex, line );
            list.push( { word: inside, quoted: null, line } );
            TOKEN.lastIndex += inside.length;
            line += inside.split( '\n' ).length - 1;
        }
    }
    return list;
}
// From at, all up to the } that closes it, whatever it says.
function carried( text, at, line ) {
    const from = at, first = line;
    for( let deep = 0; at < text.length; ) {
        CARRIED.lastIndex = at;
        const m = CARRIED.exec( text );
        if( !m ) wrong( line, 'words in quotes that never end' );
        if( m[0] === '{' ) ++deep;
        if( m[0] === '}' && !deep-- ) return text.slice( from, at );
        at += m[0].length;
        line += m[0].split( '\n' ).length - 1;
    }
    wrong( first, 'the abilities never end: a } is missing' );
}

class Reader {
    constructor( text ) {
        this.tokens = tokens( text );
        this.at = 0;
        this.quest = { name: null, line: 0, abilities: null, tempters: [], cast: {}, facts: {}, texts: {}, twists: [], rules: [] };
    }

    // ---- The words, one after another ----
    is( word ) { const t = this.tokens[this.at]; return !!t && t.quoted === null && t.word === word; }
    isQuoted() { const t = this.tokens[this.at]; return !!t && t.quoted !== null; }
    next() {
        const t = this.tokens[this.at++];
        if( !t ) wrong( this.tokens.length ? this.tokens[this.tokens.length-1].line : 1, 'the quest ends too soon: a } is missing' );
        return t;
    }
    take( want ) { const t = this.next(); if( t.quoted !== null || t.word !== want ) wrong( t.line, `expected ${want}, found ${t.word}` ); return t; }
    took( word ) { if( !this.is( word ) ) return false; this.at++; return true; }
    word( what ) { const t = this.next(); if( t.quoted !== null || !/^[A-Za-z]/.test( t.word ) ) wrong( t.line, `expected ${what}, found ${t.word}` ); return t; }
    number() { const t = this.next(); if( t.quoted !== null || !/^\d+$/.test( t.word ) ) wrong( t.line, `expected a number, found ${t.word}` ); return Number( t.word ); }
    // What stands in quotes: every name in it is in the cast, or a count.
    quoted() {
        const t = this.next();
        if( t.quoted === null ) wrong( t.line, `expected words in quotes, found ${t.word}` );
        let parts;
        try { parts = Qdl.parts( t.quoted ); } catch( e ) { wrong( t.line, e.message ); }
        for( const p of parts ) {
            if( typeof p === 'string' ) continue;
            const f = this.quest.facts[p.name];
            if( !this.quest.cast[p.name] && !(f && f.kind === 'count') ) wrong( t.line, `{${p.name}} isn't in the cast` );
        }
        return t.quoted;
    }
    until( close, each ) { while( !this.is( close ) ) each( this.next() ); this.take( close ); }

    // ---- Names ----
    newName( what ) { const t = this.word( `a name for ${what}` ); if( TAKEN.includes( t.word ) ) wrong( t.line, `"${t.word}" is a word of the language: choose another name` ); return t; }
    castOf( t ) { if( !this.quest.cast[t.word] ) wrong( t.line, `"${t.word}" isn't in the cast` ); return t.word; }
    inCast( what ) { return this.castOf( this.word( what ) ); }
    factOf( t ) { const f = this.quest.facts[t.word]; if( !f ) wrong( t.line, `no fact "${t.word}" (facts are written above the rules)` ); return f; }
    ownFact( t ) { const f = this.factOf( t ); if( f.kind === 'world' ) wrong( t.line, `only the world changes ${t.word}` ); return f; }
    valueOf( name, f ) { const t = this.word( `one of ${name}'s values` ); if( !f.values.includes( t.word ) ) wrong( t.line, `${name} is never "${t.word}" (it is ${f.values.join( ', ' )})` ); return t.word; }
    addFact( kind, more ) {
        const t = this.newName( 'a fact' );
        if( this.quest.facts[t.word] ) wrong( t.line, `a second fact called "${t.word}"` );
        return this.quest.facts[t.word] = { kind, values: [], rare: [], both: false, to: null, line: t.line, ...more };
    }

    // ---- The quest ----
    read() {
        this.take( 'quest' );
        const name = this.newName( 'the quest' );
        Object.assign( this.quest, { name: name.word, line: name.line } );
        this.take( '{' );
        this.until( '}', t=>{ if( t.quoted !== null || !Object.hasOwn( TOP, t.word ) ) wrong( t.line, `"${t.word}" means nothing here` ); TOP[t.word]( this, t ); } );
        if( this.at < this.tokens.length ) wrong( this.next().line, 'the quest is over, and there is more after it' );
        if( !this.quest.rules.length ) wrong( name.line, 'a quest with no rules' );
        return this.quest;
    }
    // deal offered | declined, beast dead
    when() {
        const when = {};
        do {
            const t = this.word( 'a fact' ), f = this.factOf( t );
            if( when[t.word] ) wrong( t.line, `${t.word} is asked twice in one rule` );
            when[t.word] = [];
            do { when[t.word].push( this.valueOf( t.word, f ) ); } while( this.took( '|' ) );
        } while( this.took( ',' ) );
        return when;
    }
    // { read note; deal = offered }, or nothing
    does() {
        const does = [];
        if( !this.took( '{' ) ) return does;
        this.until( '}', t=>{ does.push( { ...this.deed( t ), line: t.line } ); if( !this.is( '}' ) ) this.take( ';' ); } );
        return does;
    }
    deed( t ) {
        if( t.word === 'pay' ) return { pay: this.number() };
        if( t.word === 'give' ) return this.gift( this.word( 'what to give' ) );
        if( t.word === 'read' ) { const n = this.word( 'what to read' ); this.castOf( n ); if( !Object.hasOwn( this.quest.texts, n.word ) ) wrong( n.line, `the ${n.word} has no text (text ${n.word} "...", above the rules)` ); return { read: n.word }; }
        if( this.isQuoted() ) return { who: this.castOf( t ), say: this.quoted() };
        if( this.took( 'feels' ) ) return { feels: this.castOf( t ), by: this.change() };
        if( this.took( '=' ) ) { const f = this.ownFact( t ); if( f.kind === 'count' ) wrong( t.line, `${t.word} is a count: it only goes up (${t.word} + 1)` ); return { set: t.word, to: this.valueOf( t.word, f ) }; }
        if( this.took( '+' ) ) { if( this.ownFact( t ).kind !== 'count' ) wrong( t.line, `${t.word} isn't a count` ); return { add: t.word, n: this.number() }; }
        wrong( t.line, `no act "${t.word}"` );
    }
    // Someone's thing, or by its name what the abilities give. That they do is the game's to say (check.js).
    gift( n ) {
        if( this.quest.cast[n.word] ) return { give: n.word };
        if( this.quest.abilities === null ) wrong( n.line, `"${n.word}" isn't in the cast, and there are no abilities { } above the rules to give it` );
        return { bestow: n.word };
    }
    change() { const t = this.next(); if( t.word !== '+' && t.word !== '-' ) wrong( t.line, `expected + or -, found ${t.word}` ); return (t.word === '-' ? -1 : 1) * this.number(); }
    rule( line, when ) {
        const r = { line, when, greet: false, revisit: false, button: null, journal: null, compass: null, end: null, says: [], crumbs: [], scene: null, ons: [] };
        this.take( '{' );
        this.until( '}', t=>{
            if( t.quoted !== null ) wrong( t.line, `who says "${t.quoted}"?` );
            if( Object.hasOwn( BODY, t.word ) ) return BODY[t.word]( this, r, t );
            if( Object.hasOwn( TOP, t.word ) ) wrong( t.line, `"${t.word}" can't be inside the rule of line ${line}: a } is missing above it` );
            const who = this.castOf( t );
            if( !Qdl.Living.includes( this.quest.cast[who].kind ) ) wrong( t.line, `the ${who} is a ${this.quest.cast[who].kind}, so it can't talk` );
            r.says.push( { who, line: t.line, say: this.quoted(), replies: [] } );
        } );
        this.quest.rules.push( r );
    }
    step( t ) {
        const who = this.castOf( t ), kind = this.quest.cast[who].kind;
        if( !Qdl.Living.includes( kind ) ) wrong( t.line, `the ${who} is a ${kind}, so it can't act in a scene` );
        const step = { who, act: null, to: null, harmless: false, say: null, line: t.line };
        if( this.isQuoted() ) { step.say = this.quoted(); return step; }
        const a = this.word( `what ${who} does` );
        if( !Object.hasOwn( Qdl.Steps, a.word ) ) wrong( a.line, `no one can "${a.word}" in a scene (they can ${Object.keys( Qdl.Steps ).join( ', ' )})` );
        step.act = a.word;
        const { small, to } = Qdl.Steps[a.word];
        if( small ) this.take( small );
        if( to ) { const n = this.word( 'who or what' ); step.to = n.word === 'you' ? 'you' : this.castOf( n ); }
        if( this.is( 'harmless' ) ) { const h = this.next(); if( step.act !== 'swings' ) wrong( h.line, 'only a swing can be harmless' ); step.harmless = true; }
        return step;
    }
}

// What a quest is made of.
const TOP = {
    abilities: ( r, t )=>{
        if( r.quest.abilities !== null ) wrong( t.line, 'a second abilities { }: a quest has one' );
        r.take( '{' );
        const inside = r.next();
        r.quest.abilities = '\n'.repeat( inside.line-1 ) + inside.word;
        r.take( '}' );
    },
    cast: r=>{
        r.take( '{' );
        while( !r.is( '}' ) ) {
            const n = r.newName( 'someone or something' );
            if( r.quest.cast[n.word] ) wrong( n.line, `"${n.word}" is in the cast twice` );
            r.take( ':' );
            const plot = r.took( 'plot' ), k = r.word( 'what it is' );
            if( !Qdl.Kinds.includes( k.word ) ) wrong( k.line, `no one is a "${k.word}" in a cast (${Qdl.Kinds.join( ', ' )})` );
            r.quest.cast[n.word] = { kind: k.word, plot, line: n.line };
        }
        r.take( '}' );
    },
    world: r=>{
        const f = r.addFact( 'world' );
        r.take( ':' );
        f.values.push( r.word( 'a value' ).word );
        if( r.took( '<->' ) ) { f.both = true; f.values.push( r.word( 'a value' ).word ); return; }
        r.take( '->' );
        do { const rare = r.took( 'rarely' ), v = r.word( 'a value' ).word; f.values.push( v ); if( rare ) f.rare.push( v ); } while( r.took( '|' ) );
    },
    quest: r=>ownValues( r, r.addFact( 'quest' ) ),
    choice: r=>ownValues( r, r.addFact( 'choice' ) ),
    count: r=>{ const f = r.addFact( 'count', { values: [ 'short', 'full' ] } ); r.take( 'to' ); f.to = r.number(); if( f.to < 1 ) wrong( f.line, 'a count goes to 1 at least' ); },
    tempter: ( r, t )=>{ const w = r.word( 'a kind of tempter' ); if( !Qdl.Tempters.includes( w.word ) ) wrong( w.line, `"${w.word}" isn't a kind of tempter (${Qdl.Tempters.join( ', ' )})` ); r.quest.tempters.push( { kind: w.word, why: r.quoted(), line: t.line } ); },
    text: r=>{ const n = r.word( 'what the words are on' ); r.castOf( n ); if( Object.hasOwn( r.quest.texts, n.word ) ) wrong( n.line, `a second text on the ${n.word}` ); r.quest.texts[n.word] = r.quoted(); },
    twist: ( r, t )=>{
        r.take( 'when' );
        const twist = { when: r.when(), fixed: null, open: null, line: t.line };
        r.take( '{' ); r.take( 'true' ); twist.fixed = r.quoted(); r.take( 'open' ); twist.open = r.quoted(); r.take( '}' );
        r.quest.twists.push( twist );
    },
    when: ( r, t )=>r.rule( t.line, r.when() ),
    else: ( r, t )=>r.rule( t.line, null )
};
function ownValues( r, f ) {
    r.take( ':' );
    do { const v = r.word( 'a value' ); if( f.values.includes( v.word ) ) wrong( v.line, `the value "${v.word}" twice` ); f.values.push( v.word ); } while( r.took( '|' ) );
}

// What a rule is made of, besides who speaks.
const only = ( rule, what, t, value )=>{ if( rule[what] !== null ) wrong( t.line, `a second ${t.word} in one rule` ); rule[what] = value; };
const crumb = ( r, rule, t )=>rule.crumbs.push( { kind: t.word, line: t.line, from: r.inCast( 'who or what' ), say: r.quoted(), does: r.does() } );
const end = ( r, rule, t )=>only( rule, 'end', t, { how: t.word, text: r.quoted() } );
const BODY = {
    greet: ( r, rule )=>{ rule.greet = true; },
    revisit: ( r, rule )=>{ rule.revisit = true; },
    button: ( r, rule, t )=>only( rule, 'button', t, r.quoted() ),
    journal: ( r, rule, t )=>only( rule, 'journal', t, r.quoted() ),
    compass: ( r, rule, t )=>only( rule, 'compass', t, r.took( 'none' ) ? 'none' : r.inCast( 'where the marker points' ) ),
    done: end,
    fail: end,
    hook: crumb,
    breadcrumb: crumb,
    '>': ( r, rule, t )=>{
        if( !rule.says.length ) wrong( t.line, 'a reply, but no one has spoken' );
        rule.says[rule.says.length-1].replies.push( { say: r.quoted(), line: t.line, does: r.does() } );
    },
    scene: ( r, rule, t )=>{
        const scene = { again: r.took( 'again' ), line: t.line, steps: [] };
        r.take( '{' );
        r.until( '}', s=>scene.steps.push( r.step( s ) ) );
        only( rule, 'scene', t, scene );
    },
    on: ( r, rule, t )=>{
        const on = { word: r.word( 'an act' ).word, on: r.word( 'what it\'s done to' ).word, at: null, with: null, line: t.line, does: [] };
        for( ;; ) {
            if( r.took( 'at' ) ) on.at = r.inCast( 'where' );
            else if( r.took( 'with' ) ) on.with = r.word( 'with what' ).word;
            else break;
        }
        on.does = r.does();
        if( !on.does.length ) wrong( t.line, 'this "on" does nothing' );
        rule.ons.push( on );
    }
};

Qdl.read = text => new Reader( text ).read();

return { Qdl };

} );
