Module.add( 'questEngine', ()=>{

// The quest engine: plays quests written in the quest language (read.js), by its rules (rules.js). It doesn't know there is
// a page, an AI or a vox (Modules.md, 2; plan-qdl.md; Ken, 27 Dec 2026). Whoever has it, the host, shows what it says
// to show and tells it what the player takes up and what happens; it reaches the world only by ask and do.
//
//   new QuestEngine({ words, player, ask, do })
//       words   what the game has (check.js); player, the player's id
//       ask(question, { who })   the answer, now. words.states says which questions
//       do(act, args)            does it, or throws saying why not:
//           pay { from, to, amount }   give { from, to, thing }   feel { who, about, by, why }
//           bestow { who, to, what, quest }: what the quest's own abilities give, by name; who null when no one gives it (a well)
//   start(quest, cast, brings)   begins one, read by Qdl.read; cast, who and what fills each part: { bori: { id, name } };
//                        brings, what the game says its abilities bring (check.js), null for one with none. A quest with a
//                        mistake is refused
//   shows()              everything to show now:
//       journal  [ { quest, line, over } ]       over is null, 'done' or 'fail'
//       compass  [ { quest, to } ]               to is an id, or null for no marker
//       people   [ { quest, who, name, line, greet, goesOn, button, replies: [ { id, say } ] } ]
//                greet: they say it as the player comes up. goesOn: when a reply has just brought them to this line, they say
//                it at once. Any other line waits under its button
//       crumbs   [ { id, quest, kind, from, name, line } ]   kind is hook or breadcrumb
//       scenes   [ { id, quest, again, steps: [ { who, act, to, harmless, say } ] } ]       to is an id, 'you' or null
//       plot     [ { quest, id } ]               the things that can't be lost, given away or sold now: a plot thing's quest isn't over
//   pick(id)             the player took up something shown: gave a reply, came across a breadcrumb; or a hook or a scene has played
//   happened(report)     the player, or anyone, did something: { word, by, on, with, how, n, area, time }, each of by, on and with
//                        { id, uid, kind, name } or null (vox/plan-reports.md); by is whoever the word is about
//       pick and happened give what's to be shown once, a list: { who, name, say }, or { thing, name, read }
//   save(), load(saved)  all of it as plain data, each quest whole, so a game goes on with the quest it began
//
// Every id outside is the game's; every name inside is the quest's. A quest keeps its own facts and never one of the
// world's: those are asked afresh each time, so it can't fall behind.

const ReportParts = [ 'word', 'by', 'on', 'with', 'how', 'n', 'area', 'time' ];
const copy = data=>JSON.parse( JSON.stringify( data ) );
// Before a name, one of these makes it the part and not the person: "that killed my father", but "Bori wants it dead".
const Pointed = /\b(the|this|that|these|those|my|your|his|her|its|our|their|a|an|no|any|some|every|each|another)\s+$/i;

class QuestEngine {
    constructor( { words, player, ask, do: act } ) {
        for( const [ n, v ] of Object.entries( { words, player, ask, do: act } ) ) if( v === undefined || v === null ) throw new Error( `QuestEngine: no ${n}` );
        Object.assign( this, { words, player, ask, act } );
        this.quests = {};    // name: { quest, cast, facts (its own), met, over, rule, played }
    }

    // ---- What the host calls -----------------------------------------------------------------------------
    start( quest, cast, brings=null ) {
        if( this.quests[quest.name] ) throw new Error( `the quest ${quest.name} has begun already` );
        const { mistakes } = Qdl.check( quest, this.words, brings );
        if( mistakes.length ) throw new Error( `the quest ${quest.name} has ${mistakes.length} mistake${mistakes.length > 1 ? 's' : ''}, and can't be played:\n${mistakes.map( Qdl.told ).join( '\n' )}` );
        this.castFits( quest, cast );
        const own = Object.entries( quest.facts ).filter( ( [ , f ] )=>f.kind !== 'world' );
        this.quests[quest.name] = copy( {
            quest, cast, facts: Object.fromEntries( own.map( ( [ n, f ] )=>[ n, f.kind === 'count' ? 0 : f.values[0] ] ) ),
            met: false,     // the player has had something to do with it: a quest that fails before then is never mentioned
            over: null,     // { how, text }, for good
            rule: null,     // the rule that fits, and what of it has played since it began to: hooks, a scene
            played: []
        } );
    }

    shows() {
        const all = { journal: [], compass: [], people: [], crumbs: [], scenes: [], plot: [] };
        for( const q of Object.values( this.quests ) ) {
            const quest = q.quest.name, { now, facts } = this.look( q ), id = part=>`${quest}/${q.rule}/${part}`;
            if( q.over ) { if( q.met ) all.journal.push( { quest, line: q.over.text, over: q.over.how } ); continue; }
            const fill = text=>this.fill( q, facts, text ), who = name=>({ who: q.cast[name].id, name: q.cast[name].name });
            if( now.journal ) all.journal.push( { quest, line: fill( now.journal ), over: null } );
            if( now.compass ) all.compass.push( { quest, to: now.compass === 'none' ? null : q.cast[now.compass].id } );
            for( const [ n, c ] of Object.entries( q.quest.cast ) ) if( c.plot ) all.plot.push( { quest, id: q.cast[n].id } );
            // A greeting is for coming up to them, and a line no reply does anything about has nothing in it to go on to: "Is it dead yet?"
            for( const s of now.says ) all.people.push( { quest, ...who( s.who ), line: fill( s.say ), greet: now.greet, goesOn: !now.greet && s.replies.some( r=>r.does.length ), button: now.button || 'Quest', replies: s.replies.map( r=>({ id: id( r.id ), say: fill( r.say ) }) ) } );
            for( const c of now.crumbs ) if( !q.played.includes( c.id ) ) all.crumbs.push( { id: id( c.id ), quest, kind: c.kind, from: q.cast[c.from].id, name: q.cast[c.from].name, line: fill( c.say ) } );
            if( now.scene && !q.played.includes( now.scene.id ) ) all.scenes.push( { id: id( now.scene.id ), quest, again: now.scene.again, steps: now.scene.steps.map( s=>({ ...who( s.who ), act: s.act, to: s.to && s.to !== 'you' ? q.cast[s.to].id : s.to, harmless: s.harmless, say: s.say && fill( s.say ) }) ) } );
        }
        return all;
    }

    pick( id ) {
        const [ name, rule, part ] = String( id ).split( '/' ), q = this.quests[name];
        if( !q || part === undefined ) throw new Error( `no quest gave "${id}"` );
        const { facts } = this.look( q ), then = !q.over && String( q.rule ) === rule && !q.played.includes( part ) ? Qdl.after( q.quest, facts, { id: part } ) : null;
        if( !then ) throw new Error( `the quest ${name}: "${id}" isn't on offer any more` );
        const once = this.follow( q, facts, then );
        // A hook, or a scene that doesn't go on, plays once each time its rule begins to fit.
        const again = part === 'scene' && q.quest.rules[rule].scene.again;
        if( String( q.rule ) === rule && !part.startsWith( 'reply' ) && !part.startsWith( 'breadcrumb' ) && !again ) q.played.push( part );
        return once;
    }

    happened( report ) {
        for( const p of ReportParts ) if( report[p] === undefined ) throw new Error( `a report with no ${p} (null, if there's none): ${JSON.stringify( report )}` );
        if( !this.words.acts.includes( report.word ) ) throw new Error( `a report of "${report.word}", a word the game's words don't have` );
        const idOf = noun=>noun.uid === null || noun.uid === undefined ? noun.id : noun.uid, once = [];
        if( !report.by || idOf( report.by ) !== this.player ) { Object.values( this.quests ).forEach( q=>this.look( q ) ); return once; }    // an "on" is what the player does
        for( const q of Object.values( this.quests ) ) {
            if( q.over ) continue;
            const named = id=>Object.keys( q.cast ).filter( n=>q.cast[n].id === id );
            const names = noun=>noun ? [ ...named( idOf( noun ) ), noun.kind ] : [];
            const on = names( report.on ), facts = this.facts( q );
            // The report comes after the deed: what the quest was watching is the moment before, when the dead one lived.
            const victim = report.word === Qdl.Kill && on.find( n=>q.quest.facts[n] && q.quest.facts[n].kind === 'world' );
            const before = victim ? { ...facts, [victim]: q.quest.facts[victim].values[0] } : facts;
            const then = Qdl.after( q.quest, before, { report: { word: report.word, on, at: report.area === null ? [] : named( report.area ), with: names( report.with ), n: report.n } } );
            if( then ) once.push( ...this.follow( q, before, then ) );
            else this.look( q );
        }
        return once;
    }

    save() { return copy( { quests: this.quests } ); }
    load( saved ) {
        if( !saved || typeof saved.quests !== 'object' || !saved.quests ) throw new Error( 'quests saved: nothing there to load' );
        for( const [ name, q ] of Object.entries( saved.quests ) ) {
            for( const p of [ 'quest', 'cast', 'facts', 'met', 'over', 'rule', 'played' ] ) if( q[p] === undefined ) throw new Error( `the quest ${name}, saved with no ${p}` );
            this.castFits( q.quest, q.cast );
            const own = Object.keys( q.quest.facts ).filter( n=>q.quest.facts[n].kind !== 'world' );
            for( const n of own ) Qdl.valueOf( q.quest, q.facts, n );
            for( const n of Object.keys( q.facts ) ) if( !own.includes( n ) ) throw new Error( `the quest ${name}, saved with "${n}", a fact it doesn't have` );
        }
        this.quests = copy( saved.quests );
        for( const q of Object.values( this.quests ) ) if( q.quest.abilities === undefined ) q.quest.abilities = null;    // begun before a quest could have any (28 Dec 2026)
    }

    // ---- Within ------------------------------------------------------------------------------------------
    castFits( quest, cast ) {
        for( const n of Object.keys( quest.cast ) ) if( !cast[n] || cast[n].id === undefined || cast[n].id === null || !cast[n].name ) throw new Error( `the quest ${quest.name}: nobody plays ${n} (its cast needs an id and a name)` );
        for( const n of Object.keys( cast ) ) if( !quest.cast[n] ) throw new Error( `the quest ${quest.name} has no part called ${n}` );
    }
    // Every fact, the world's as they are now.
    facts( q ) {
        const all = { ...q.facts };
        for( const [ n, f ] of Object.entries( q.quest.facts ) ) if( f.kind === 'world' ) all[n] = this.askWorld( q, n, f );
        return all;
    }
    askWorld( q, n, f ) {
        const state = Qdl.stateOf( q.quest, n, this.words );
        if( !state ) throw new Error( `the quest ${q.quest.name}: the game can't say what "${n}" is` );
        const who = q.cast[n] ? q.cast[n].id : this.player, answer = String( this.ask( state.ask, { who } ) );
        const means = Object.hasOwn( state.means, answer ) && state.means[answer].find( v=>f.values.includes( v ) );
        if( !means ) throw new Error( `the quest ${q.quest.name}: asked "${state.ask}" of ${who}, the game said "${answer}", and ${n} is only ever ${f.values.join( ', ' )}` );
        return means;
    }
    // Where the quest is now. An end is for good, whatever the world does after.
    look( q ) {
        if( q.over ) return { now: null, facts: null };
        const facts = this.facts( q ), now = Qdl.fits( q.quest, facts );
        if( !now ) throw new Error( `the quest ${q.quest.name}: no rule for ${JSON.stringify( facts )}` );
        if( now.rule !== q.rule ) { q.rule = now.rule; q.played = []; }
        if( now.journal ) q.met = true;
        if( now.end ) q.over = { how: now.end.how, text: this.fill( q, facts, now.end.text ) };
        return { now, facts };
    }
    // What a reply or an act leads to: the world does its part first, so if it refuses, the quest stays as it was.
    follow( q, facts, then ) {
        const once = [], person = name=>({ who: q.cast[name].id, name: q.cast[name].name });
        for( const d of then.does ) {
            const from = then.by && q.cast[then.by].id;
            if( d.pay ) this.act( 'pay', { from, to: this.player, amount: d.pay } );
            else if( d.give ) this.act( 'give', { from, to: this.player, thing: q.cast[d.give].id } );
            else if( d.feels ) this.act( 'feel', { who: q.cast[d.feels].id, about: this.player, by: d.by, why: q.quest.name } );
            else if( d.bestow ) this.act( 'bestow', { who: then.by && Qdl.Living.includes( q.quest.cast[then.by].kind ) ? from : null, to: this.player, what: d.bestow, quest: q.quest.name } );
            else if( d.read ) once.push( { thing: q.cast[d.read].id, name: q.cast[d.read].name, read: this.fill( q, facts, q.quest.texts[d.read] ) } );
            else if( d.say ) once.push( { ...person( d.who ), say: this.fill( q, then.facts, d.say ) } );
            else throw new Error( `the quest ${q.quest.name}, line ${d.line}: nothing here does ${JSON.stringify( d )}` );
        }
        for( const n of Object.keys( q.facts ) ) if( q.facts[n] !== then.facts[n] ) { q.facts[n] = then.facts[n]; q.met = true; }
        this.look( q );
        return once;
    }
    // {bori} is whoever plays Bori, by their own name; after "the", "my" and the like, it's the part: "my father".
    fill( q, facts, text ) {
        let said = '';
        for( const p of Qdl.parts( text ) ) {
            if( typeof p === 'string' ) said += p;
            else if( q.cast[p.name] ) said += Pointed.test( said ) ? p.name.replace( /[A-Z]/g, c=>` ${c.toLowerCase()}` ) : q.cast[p.name].name;
            else said += facts[p.name];
        }
        return said;
    }
}

return { QuestEngine };

} );
