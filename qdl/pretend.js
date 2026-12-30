Module.add( 'questPretend', ()=>{

// A pretend world for a quest to be tried in, with no town: what the tests (tests/checks/qdl.js) and the page (try.html) play
// quests against. It isn't part of the language, and no game loads it.
//   const w = new Pretend( quest );      someone or something for each part of its cast
//   const e = new QuestEngine( w.host() ); e.start( quest, w.cast, Pretend.brings( quest.abilities ) );
//   w.becomes('beast', 'dead')           the world does it; the quest finds out by asking
//   w.report('kill', 'beast', { with: 'bow' })   what the player did, done here and ready for e.happened(...)
//   w.is('beast')                       what it is now, in the quest's words
//   w.did                                every act asked of it, [ act, args ]
//   w.refuses = 'pay'                    it won't do that act
//   Pretend.brings( quest.abilities )    what a game would say that text brings (check.js, brings), by its names alone: whether the
//                                        rest of it is right, only a real game can tell (tools/check.js, --reads)

const life = { null: [ 'alive' ], killed: [ 'dead' ], crippled: [ 'other', 'alive' ] };
Pretend.words = {
    acts: 'mine kill take drop give read light build throw search eat open talk block struckBy'.split( ' ' ),
    things: [ 'goldOre', 'magicPickaxe', 'pickaxe' ],
    states: [
        { name: 'life', of: [ 'person', 'creature' ], ask: 'fate', means: life },
        { name: 'shield', of: [ 'thing' ], ask: 'shield', means: { down: [ 'down' ], up: [ 'up' ] } },
        { name: 'facing', of: [ 'you' ], ask: 'facing', means: { ahead: [ 'ahead' ], right: [ 'right' ] } }
    ]
};

Pretend.brings = text=>{
    if( text === null ) return null;
    const found = [ ...text.replace( /\/\/[^\n]*|"[^"\n]*"/g, '' ).matchAll( /\b(thing|creature|condition|gives)\s+(\w+)\s*(?:\{\s*for\s+(good|\d+))?/g ) ];
    const named = sort=>found.filter( m=>m[1] === sort ).map( m=>m[2] );
    return { things: named( 'thing' ), creatures: named( 'creature' ), conditions: named( 'condition' ), gives: found.filter( m=>m[1] === 'gives' ).map( m=>({ name: m[2], lasts: !m[3] ? null : m[3] === 'good' ? 'good' : Number( m[3] ) }) ) };
};

function Pretend( quest ) {
    this.quest = quest;
    this.did = [];
    this.refuses = null;
    this.cast = Object.fromEntries( Object.entries( quest.cast ).map( ( [ n, c ] )=>[ n, { id: `${n}.1`, name: c.kind === 'person' ? n[0].toUpperCase() + n.slice( 1 ) : n } ] ) );
    // What the game would answer, by who and question: each fact begins as the quest says it does.
    this.answers = {};
    for( const [ n, f ] of Object.entries( quest.facts ) ) if( f.kind === 'world' ) this.becomes( n, f.values[0] );
}
Pretend.prototype = {
    constructor: Pretend,
    host() { return { words: Pretend.words, player: 'player', ask: ( q, a )=>this.ask( q, a ), do: ( act, args )=>this.act( act, args ) }; },
    keyOf( name, state ) { return `${this.cast[name] ? this.cast[name].id : 'player'} ${state.ask}`; },
    becomes( name, value ) {
        const state = Qdl.stateOf( this.quest, name, Pretend.words );
        if( !state ) throw new Error( `pretend: the words can't say what "${name}" is` );
        this.answers[this.keyOf( name, state )] = Object.keys( state.means ).find( a=>state.means[a][0] === value );
    },
    // What a world fact is now, in the quest's words.
    is( name ) {
        const state = Qdl.stateOf( this.quest, name, Pretend.words );
        return state.means[this.answers[this.keyOf( name, state )]].find( v=>this.quest.facts[name].values.includes( v ) );
    },
    ask( question, { who } ) {
        const a = this.answers[`${who} ${question}`];
        if( a === undefined ) throw new Error( `pretend: nobody asked for ${question} of ${who} before` );
        return a === 'null' ? null : a;
    },
    act( act, args ) {
        if( act === this.refuses ) throw new Error( `pretend: it won't ${act}` );
        this.did.push( [ act, args ] );
    },
    noun( name ) {
        if( !name ) return null;
        return this.cast[name] ? { id: `here.${name}`, uid: this.cast[name].id, kind: this.quest.cast[name].kind, name: this.cast[name].name } : { id: `here.${name}`, uid: null, kind: name, name };
    },
    report( word, on, { with: tool=null, at=null, n=1, by='player' }={} ) {
        if( word === 'kill' && this.quest.facts[on] ) this.becomes( on, 'dead' );
        return { word, by: by === 'player' ? { id: 'you', uid: 'player', kind: 'player', name: 'you' } : this.noun( by ), on: this.noun( on ), with: this.noun( tool ), how: null, n, area: at && this.cast[at].id, time: { day: 1, hour: 12 } };
    }
};

return { Pretend };

} );
