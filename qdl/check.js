Module.add( 'qdlCheck', ()=>{

// The quest language, checked: reads every line, then plays the quest every way it could go, each reply and each thing the
// world or the player could do, in every order, by the same rules the game plays it by (rules.js; Qdl.md, "Mistakes the
// checker catches").
//
//   Qdl.check(quest, words, brings)   gives { mistakes, reminders, rules, situations, revisits }
//       mistakes, reminders   [ { line, text, how } ]: how is what the player did to get there, a list, or null
//       A quest with a mistake can't be played (engine.js, start). A reminder is something to look at again.
//
// words is what the game has, handed in, never looked up:
//   { acts:    [ 'kill', 'mine' ],           what the player can be noticed doing (an "on")
//     things:  [ 'goldOre' ],                its kinds of thing, for an "on" that isn't about someone in the cast
//     states:  [ { name, of, ask, means } ]  what the game can say of someone: of, the kinds it's true of (or 'you', the
//                                            player); ask, the question; means, each answer in a quest's words, the first
//                                            the quest has: { killed: ['dead'], subdued: ['other', 'alive'] }
//
// brings is what the game, handed quest.abilities, says that text brings (null for a quest with none: nothing to ask of):
//   { things: [ 'emberClub' ],             new kinds of thing: one in the cast by the same name is one of them
//     creatures: [ 'beast' ],              new kinds of creature, the same; left out by a game that can't make one: none
//     conditions: [ 'wolfRot' ],           new conditions, which only the text itself names
//     gives: [ { name, lasts } ] }         what a reply can give by name; lasts: 'good', seconds, or null for one over at once
//   or { wrong, line }                     what the game can't take in it, and the line of the file

const Longest = { line: 16, reply: 6 };    // words
const Scene = { steps: 5, lines: 2 };
// Everyday words anyone can speak of without the quest having them. After "the", "my" and the like, any other word must be
// someone or something in the cast: that is how "the child", in a quest with no child, is caught. ("This" and "that" aren't
// among them: they also stand alone.)
const Everyday = `pay own last next first other same whole little big old new long good bad right left way time day days night morning evening
    noon week year moment end rest name word words truth trouble matter help hand hands arm arms leg legs eye eyes head face back mouth heart
    blood life death body bones water fire air rain snow wind sky sun moon stars sea ground earth dark light cold heat road door window floor
    wall walls roof room house town world salt money price food meal bread bed sleep work job luck chance deal promise story black white red
    dead living lot few bit piece pieces thing things one ones most best worst only very too arrow blow noise sound smell smoke`.split( /\s+/ );
const Pointers = 'the|my|your|his|our|their|a|an';
const Pointed = new RegExp( `\\b(${Pointers}) ([a-z][A-Za-z]*)`, 'g' );

const plain = text=>Qdl.parts( text ).map( p=>typeof p === 'string' ? p : p.name ).join( '' );
const oneOf = l=>[ ...new Set( l ) ];

class Checker {
    constructor( quest, words, brings ) {
        this.quest = quest;
        this.words = words;
        this.brings = brings;
        this.names = Object.keys( quest.facts );
        this.found = { mistakes: new Map(), reminders: new Map() };
    }

    // Each mistake is told once, by what it is and where, the first way it was come to: the shortest.
    mistake( line, text, how=null ) { this.tell( 'mistakes', line, text, how ); }
    reminder( line, text ) { this.tell( 'reminders', line, text, null ); }
    tell( list, line, text, how ) { const key = `${line}: ${text}`; if( !this.found[list].has( key ) ) this.found[list].set( key, { line, text, how: how && [ ...how ] } ); }

    check() {
        this.checkWords();
        this.checkAbilities();
        this.checkLines();
        this.play();
        this.checkEnds();
        this.checkChoices();
        this.checkTwists();
        const sorted = l=>[ ...l.values() ].sort( ( a, b )=>a.line - b.line );
        return {
            mistakes: sorted( this.found.mistakes ), reminders: sorted( this.found.reminders ), rules: this.quest.rules.length,
            situations: new Set( [ ...this.seen.values() ].map( n=>this.show( n.facts ) ) ).size, revisits: this.revisits.size
        };
    }

    // ---- What the quest asks of the game -----------------------------------------------------------------
    everyDoing() { return this.quest.rules.flatMap( r=>[ ...r.says.flatMap( s=>s.replies.map( c=>({ ...c, by: s.who }) ) ), ...r.crumbs.map( c=>({ ...c, by: c.from }) ), ...r.ons.map( o=>({ ...o, by: null }) ) ] ); }
    checkWords() {
        const { quest, words } = this, kind = name=>quest.cast[name].kind;
        for( const [ name, f ] of Object.entries( quest.facts ) ) {
            if( f.kind === 'world' && !Qdl.stateOf( quest, name, words ) ) this.mistake( f.line, `the game can't say whether ${quest.cast[name] ? `a ${kind( name )}` : 'the player'} is ${f.values.join( ' or ' )} (${name})` );
        }
        for( const r of quest.rules ) for( const o of r.ons ) {
            if( !words.acts.includes( o.word ) ) this.mistake( o.line, `the game has no act "${o.word}"` );
            for( const t of [ o.on, o.with ] ) if( t && !quest.cast[t] && !words.things.includes( t ) ) this.mistake( o.line, `"${t}" is nobody in the cast, and no kind of thing the game has` );
        }
        for( const c of this.everyDoing() ) for( const d of c.does ) {
            if( (d.pay || d.give) && !(c.by && Qdl.Living.includes( kind( c.by ) )) ) this.mistake( d.line, `nobody is here to ${d.pay ? 'pay' : `give the ${d.give}`}: only someone who speaks can` );
            // A thing given can be lost, unless it's marked plot, or a rule says what then.
            if( d.give && !quest.cast[d.give].plot && !(quest.facts[d.give] && quest.facts[d.give].kind === 'world') ) this.reminder( d.line, `the ${d.give} can be lost or sold, and no rule says what then: mark it plot, or write the rule` );
        }
    }

    // What its abilities bring, and what is given of them.
    checkAbilities() {
        const { quest, brings } = this;
        if( !brings ) return;
        if( brings.wrong ) return this.mistake( brings.line, brings.wrong.replace( /^line \d+: /, '' ) );    // the game may say the line in its words too
        const given = this.everyDoing().flatMap( c=>c.does ).filter( d=>d.bestow ), gives = brings.gives.map( g=>g.name );
        const own = { thing: brings.things, creature: brings.creatures || [] };    // genuinely optional: a game that can't make a creature says nothing of any
        const at = name=>quest.abilities.split( '\n' ).findIndex( l=>new RegExp( `\\b${name}\\b` ).test( l ) ) + 1;
        for( const d of given ) if( !gives.includes( d.bestow ) ) {
            this.mistake( d.line, own.thing.includes( d.bestow ) ? `${d.bestow} is a thing: it's given once it's in the cast (${d.bestow}: thing)` : own.creature.includes( d.bestow ) ? `${d.bestow} is a creature: nobody can give one` : `the abilities give no "${d.bestow}" (they give ${gives.join( ', ' ) || 'nothing'})` );
        }
        for( const n of gives ) {
            if( quest.cast[n] ) this.mistake( at( n ), `"${n}" is both in the cast and what the abilities give: "give ${n}" could be either` );
            else if( !given.some( d=>d.bestow === n ) ) this.reminder( at( n ), `nothing ever gives ${n}` );
        }
        for( const [ sort, names ] of Object.entries( own ) ) for( const n of names ) {
            if( !quest.cast[n] ) this.reminder( at( n ), `there will never be a ${n}: nothing in the cast is called that` );
            else if( quest.cast[n].kind !== sort ) this.mistake( at( n ), `${n} is a ${sort} here, and a ${quest.cast[n].kind} in the cast` );
        }
    }

    // ---- Every line, read as the player would ------------------------------------------------------------
    checkLines() {
        const { quest } = this;
        if( !quest.tempters.length ) this.mistake( quest.line, 'no tempter: why would the player care?' );
        for( const r of quest.rules ) {
            for( const s of r.says ) { this.line( s.say, s.line ); s.replies.forEach( c=>this.line( c.say, c.line, Longest.reply ) ); this.mustDie( s.who, s.line ); }
            for( const o of this.doingsOf( r ) ) for( const d of o.does ) if( d.say ) this.line( d.say, d.line );
            if( r.journal ) this.line( r.journal, r.line );
            if( r.end ) this.line( r.end.text, r.line );
            for( const c of r.crumbs ) this.crumb( c, r.says.map( s=>s.who ) );
            if( r.journal && !r.compass ) this.mistake( r.line, 'a Journal line with no compass (compass none, if there\'s no marker on purpose)' );
            if( r.scene ) this.scene( r.scene );
        }
        const first = quest.rules.find( r=>Qdl.holds( quest, this.firstFacts(), r.when ) );
        if( first && !first.crumbs.length && !first.greet ) this.reminder( first.line, 'no hook and no breadcrumb: the player finds this only by asking' );
    }
    doingsOf( r ) { return [ ...r.says.flatMap( s=>s.replies ), ...r.crumbs, ...r.ons ]; }
    line( text, line, longest=Longest.line ) {
        const words = plain( text ), many = words.split( /\s+/ ).filter( Boolean ).length;
        if( many > longest ) this.mistake( line, `${many} words, over ${longest}: "${words}"` );
        const bare = Qdl.parts( text ).map( p=>typeof p === 'string' ? p : '{}' ).join( '' );
        for( const m of bare.toLowerCase().matchAll( Pointed ) ) if( !this.named( m[2] ) && !Everyday.includes( m[2] ) ) this.mistake( line, `"${m[0]}" isn't in the cast, so the player can't know it` );
        // Whoever plays Bori may be called something else, so a name is always {bori}. ("Guard the gate" isn't a name.)
        for( const [ name, c ] of Object.entries( this.quest.cast ) ) {
            const own = name[0].toUpperCase() + name.slice( 1 );
            if( c.kind === 'person' && new RegExp( `\\b${own}\\b(?! (${Pointers})\\b)` ).test( bare ) ) this.mistake( line, `"${own}" is written out: write {${name}}, since whoever it is in the game has a name of their own` );
        }
    }
    named( word ) { return Object.keys( this.quest.cast ).find( n=>n.toLowerCase() === word ); }
    // Someone who speaks can die at any moment, so the quest has to say what then.
    mustDie( who, line ) { if( !this.quest.facts[who] || this.quest.facts[who].kind !== 'world' ) this.mistake( line, `${who} speaks, and the quest never says what happens if ${who} dies (world ${who}: alive -> dead)` ); }
    crumb( c, givers ) {
        this.line( c.say, c.line );
        if( c.does.length ) return;    // it does something, so it's a giver itself, and may name what it likes
        const named = Qdl.parts( c.say ).filter( p=>p.name ).map( p=>p.name );
        if( !named.some( n=>givers.includes( n ) ) && !givers.includes( c.from ) ) this.mistake( c.line, givers.length ? `this ${c.kind} doesn't lead to a giver (${givers.join( ', ' )})` : `this ${c.kind} leads to nobody: no one here gives the quest` );
        for( const n of named ) if( !givers.includes( n ) ) this.mistake( c.line, `this ${c.kind} gives away the ${n}` );
    }
    scene( scene ) {
        const said = scene.steps.filter( s=>s.say );
        said.forEach( s=>this.line( s.say, s.line ) );
        if( said.length > Scene.lines ) this.mistake( scene.line, `${said.length} lines in one scene, over ${Scene.lines}: let the player do something` );
        if( scene.steps.length > Scene.steps ) this.mistake( scene.line, `${scene.steps.length} steps in one scene, over ${Scene.steps}: split it` );
    }

    // ---- Every way it could go ---------------------------------------------------------------------------
    // A situation is the facts, and what matters of how they were come to: whom the player has heard of, how often the quest
    // has paid, whether the Journal has said anything, and who has given it.
    firstFacts() { return Object.fromEntries( Object.entries( this.quest.facts ).map( ( [ n, f ] )=>[ n, f.kind === 'count' ? 0 : f.values[0] ] ) ); }
    seenAs( facts ) { return this.names.map( n=>Qdl.valueOf( this.quest, facts, n ) ); }
    show( facts ) { const v = this.seenAs( facts ); return this.names.map( ( n, i )=>`${n} ${v[i]}` ).join( ', ' ); }
    keyOf( s ) { return JSON.stringify( [ this.seenAs( s.facts ), [ ...s.known ].sort(), s.paid, s.begun, [ ...s.given ].sort() ] ); }
    play() {
        this.seen = new Map();          // each situation, by its key: with how it was come to, and where it goes
        this.revisits = new Set();
        this.reached = new Set();       // the rules and the ons that ever happen
        this.todo = [];
        this.arrive( { facts: this.firstFacts(), known: [], paid: 0, begun: false, given: [] }, [] );
        while( this.todo.length ) this.situation( this.todo.shift() );
        for( const r of this.quest.rules ) {
            if( !this.reached.has( r ) ) this.mistake( r.line, 'this rule can never happen' );
            else for( const o of r.ons ) if( !this.reached.has( o ) ) this.mistake( o.line, 'this "on" can never happen' );
        }
        for( const [ n, f ] of Object.entries( this.quest.facts ) ) if( f.kind === 'count' && !this.everyDoing().some( c=>c.does.some( d=>d.add === n ) ) ) this.mistake( f.line, `nothing ever adds to ${n}` );
    }
    arrive( s, how ) {
        const key = this.keyOf( s );
        if( !this.seen.has( key ) ) { const node = { ...s, how, to: [], end: null, bad: false }; this.seen.set( key, node ); this.todo.push( node ); }
        return key;
    }
    situation( s ) {
        const { quest } = this, now = Qdl.fits( quest, s.facts );
        const go = ( next, what )=>s.to.push( this.arrive( { facts: s.facts, known: s.known, paid: s.paid, begun: s.begun || !!(now && now.journal), given: s.given, ...next }, [ ...s.how, what ] ) );
        // No need to go on from a mistake: what follows would be the same one again.
        const stop = ( line, text )=>{ this.mistake( line, text, s.how ); s.bad = true; };
        if( !now ) return stop( quest.line, `not handled: ${this.show( s.facts )}` );
        this.reached.add( quest.rules[now.rule] );
        if( s.paid > 1 ) return stop( now.line, 'pays twice' );
        if( now.revisit ) {
            if( !this.names.some( n=>quest.facts[n].rare.includes( s.facts[n] ) ) ) return stop( now.line, `not written, and it isn't rare: ${this.show( s.facts )}` );
            this.revisits.add( this.show( s.facts ) );
        }
        let known = s.known;
        if( now.scene ) known = this.playScene( now.scene, s, known );
        if( now.end ) { if( s.begun || now.end.how === 'done' ) this.hear( now.end.text, known, now.line, s.how ); s.end = now.end.how; return; }
        this.guide( now, s, known );
        for( const c of now.crumbs ) {
            this.hear( c.say, known, c.line, s.how );
            if( !c.does.length ) for( const p of Qdl.parts( c.say ) ) if( s.given.includes( p.name ) ) this.mistake( c.line, `still points to ${p.name}, who has already given you the quest`, s.how );
        }
        this.worldMoves( s, go );
        for( const o of now.ons ) this.notice( o, s, known, go );
        for( const c of now.crumbs ) if( c.does.length ) this.take( c, c.from, s, this.hear( c.say, known, c.line, s.how ), now, go, `the ${c.from}` );
        for( const p of now.says ) {
            const heard = oneOf( [ ...this.hear( p.say, known, p.line, s.how ), p.who ] );
            for( const c of p.replies ) this.take( c, p.who, s, heard, now, go, `"${plain( c.say )}"` );
        }
        if( !now.says.length && !now.scene && !now.crumbs.some( c=>c.does.length ) ) stop( now.line, 'no one alive has anything to say' );
    }
    // The Journal and the marker.
    guide( now, s, known ) {
        if( s.begun && !now.journal ) this.mistake( now.line, 'the Journal goes blank mid-quest', s.how );
        if( now.journal ) this.hear( now.journal, known, now.line, s.how );
        if( !now.compass || now.compass === 'none' ) return;
        if( !known.includes( now.compass ) ) this.mistake( now.line, `the compass points at the ${now.compass}, whom the player hasn't heard of`, s.how );
        if( Qdl.isDead( this.quest, s.facts, now.compass ) ) this.mistake( now.line, `the compass points at the ${now.compass}, already dead`, s.how );
    }
    // The player hears a line: gives whom they know of after it.
    hear( text, known, line, how ) {
        const heard = [ ...known ];
        for( const p of Qdl.parts( text ) ) {
            // Plain "the beast" speaks of it as {beast} does.
            if( typeof p === 'string' ) { for( const m of p.toLowerCase().matchAll( Pointed ) ) { const n = this.named( m[2] ); if( n && !heard.includes( n ) ) this.mistake( line, `speaks of the ${n} before the player has heard of it ({${n}!} says it's the first time)`, how ); } continue; }
            if( !this.quest.cast[p.name] ) continue;
            if( !p.first && !heard.includes( p.name ) ) this.mistake( line, `speaks of the ${p.name} before the player has heard of it ({${p.name}!} says it's the first time)`, how );
            if( !heard.includes( p.name ) ) heard.push( p.name );
        }
        return heard;
    }
    playScene( scene, s, known ) {
        for( const x of scene.steps ) {
            if( Qdl.isDead( this.quest, s.facts, x.who ) ) this.mistake( x.line, `the ${x.who} is dead, and can't be in this scene`, s.how );
            known = oneOf( [ ...(x.say ? this.hear( x.say, known, x.line, s.how ) : known), x.who, ...(x.to && x.to !== 'you' ? [ x.to ] : []) ] );
        }
        return known;
    }
    // What the world does by itself: a fact that goes one way never comes back; one that goes both ways does.
    worldMoves( s, go ) {
        for( const n of this.names ) {
            const f = this.quest.facts[n];
            if( f.kind !== 'world' ) continue;
            const is = s.facts[n];
            for( const to of f.values ) {
                if( to === is || !f.both && (to === f.values[0] || is !== f.values[0] && !f.rare.includes( is )) ) continue;
                go( { facts: { ...s.facts, [n]: to } }, `${n} becomes ${to}` );
            }
        }
    }
    // The player does what an "on" watches for: once, and as often as a count needs.
    notice( o, s, known, go ) {
        const { quest } = this, victim = o.word === Qdl.Kill && quest.facts[o.on] && quest.facts[o.on].kind === 'world' ? o.on : null;
        if( victim && s.facts[victim] !== quest.facts[victim].values[0] ) return;
        for( const n of oneOf( [ 1, ...o.does.filter( d=>d.add ).map( d=>quest.facts[d.add].to ) ] ) ) {
            const then = Qdl.after( quest, s.facts, { report: { word: o.word, on: [ o.on ], at: [ o.at ], with: [ o.with ], n } } );
            if( then.line !== o.line ) continue;    // an "on" above it hears this first
            this.reached.add( o );
            this.once( o, s );
            const facts = victim ? { ...then.facts, [victim]: Qdl.Dead } : then.facts;
            go( { facts, known: this.shown( then.does, known, s ), paid: s.paid + then.does.filter( d=>d.pay ).length }, `you ${o.word} ${o.on}${o.with ? ` with ${o.with}` : ''}${o.at ? ` at ${o.at}` : ''}` );
        }
    }
    // The player gives a reply, or takes up a hook or a breadcrumb.
    take( c, from, s, known, now, go, what ) {
        this.once( c, s );
        known = oneOf( [ ...known, from ] );
        const then = Qdl.after( this.quest, s.facts, { id: c.id } ), next = Qdl.fits( this.quest, then.facts );
        // Whoever or whatever puts a new line in the Journal is a giver.
        const gives = next && next.journal && next.journal !== now.journal;
        go( { facts: then.facts, known: this.shown( then.does, known, s ), paid: s.paid + then.does.filter( d=>d.pay ).length, given: gives ? oneOf( [ ...s.given, from ] ) : s.given }, what );
    }
    shown( does, known, s ) { for( const d of does ) if( d.say ) known = this.hear( d.say, known, d.line, s.how ); return known; }
    once( c, s ) { for( const d of c.does ) if( d.set ) { const f = this.quest.facts[d.set]; if( f.kind === 'choice' && s.facts[d.set] !== f.values[0] ) this.mistake( c.line, `the choice "${d.set}" is made a second time`, s.how ); } }

    // ---- The quest as a whole ----------------------------------------------------------------------------
    // Every situation has to have a way to "done", except where it has failed.
    checkEnds() {
        const comes = new Map( [ ...this.seen.keys() ].map( k=>[ k, [] ] ) );
        for( const [ k, s ] of this.seen ) for( const t of s.to ) comes.get( t ).push( k );
        const todo = [ ...this.seen ].filter( ( [ , s ] )=>s.end === 'done' || s.bad ).map( ( [ k ] )=>k ), can = new Set( todo );
        while( todo.length ) for( const k of comes.get( todo.pop() ) ) if( !can.has( k ) ) { can.add( k ); todo.push( k ); }
        for( const [ k, s ] of this.seen ) if( !can.has( k ) && s.end !== 'fail' ) this.mistake( this.quest.line, `dead end: ${this.show( s.facts )}`, s.how );
    }
    checkChoices() {
        for( const [ n, f ] of Object.entries( this.quest.facts ) ) {
            if( f.kind !== 'choice' ) continue;
            if( f.values.length < 3 ) this.mistake( f.line, `the choice "${n}" has only one answer` );
            for( const v of f.values.slice( 1 ) ) if( ![ ...this.seen.values() ].some( s=>s.facts[n] === v ) ) this.mistake( f.line, `nobody can ever choose ${n} ${v}` );
            const forGood = d=>!!d.bestow && (!!this.brings.wrong || this.brings.gives.some( g=>g.name === d.bestow && g.lasts === 'good' ));    // wrong: nobody can say yet
            const lasts = c=>c.does.some( d=>d.feels || forGood( d ) );
            const idle = oneOf( this.everyDoing().filter( c=>!lasts( c ) ).flatMap( c=>c.does.filter( d=>d.set === n ).map( d=>d.to ) ) );
            if( idle.length > 1 ) this.mistake( f.line, `the choice "${n}" changes nothing that lasts, whether ${idle.join( ' or ' )}` );
        }
    }
    // A twist comes once the player expects something, and before it's over.
    checkTwists() {
        for( const t of this.quest.twists ) {
            const at = [ ...this.seen.values() ].filter( s=>Qdl.holds( this.quest, s.facts, t.when ) );
            if( !at.length ) { this.mistake( t.line, 'this twist can never happen' ); continue; }
            if( at.every( s=>s.end ) ) { this.mistake( t.line, 'this twist comes when the quest is already over' ); continue; }
            const early = at.find( s=>!s.begun && !s.end );
            if( early ) this.mistake( t.line, 'this twist can come before the Journal has said anything', early.how );
        }
        if( this.quest.twists.length > 1 ) this.reminder( this.quest.twists[1].line, `${this.quest.twists.length} twists: one is plenty` );
    }
}

Qdl.check = ( quest, words, brings=null )=>{
    for( const w of [ 'acts', 'things', 'states' ] ) if( !Array.isArray( words[w] ) ) throw new Error( `Qdl.check: the game's words have no ${w} (check.js says what they are)` );
    if( quest.abilities !== null && !brings ) throw new Error( `Qdl.check: the quest ${quest.name} has abilities of its own, and nobody handed in what the game says they bring (check.js, brings)` );
    if( quest.abilities === null && brings ) throw new Error( `Qdl.check: the quest ${quest.name} has no abilities, and was handed what they bring` );
    if( brings && !(brings.wrong && brings.line >= 1) && !([ 'things', 'conditions', 'gives' ].every( w=>Array.isArray( brings[w] ) ) && (brings.creatures === undefined || Array.isArray( brings.creatures ))) ) throw new Error( `Qdl.check: what the abilities of ${quest.name} bring is { things, creatures, conditions, gives }, or { wrong, line }, not ${JSON.stringify( brings )}` );
    return new Checker( quest, words, brings ).check();
};

// A mistake as a line to read, with how the player gets there.
Qdl.told = ( { line, text, how } )=>`line ${line}: ${text}${how ? `\n    how: ${how.length ? how.join( ', ' ) : 'at once'}` : ''}`;

return {};

} );
