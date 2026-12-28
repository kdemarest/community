Module.add( 'qdlRules', ()=>{

// The quest language's rules: which one fits, and what follows from what the player does (Modules.md, 1). The checker
// (check.js) plays a quest every way with these, and the engine (engine.js) plays it once with these, so what's proven is
// what's played. They hold nothing between calls, and change nothing they're given.
//
//   facts   { deal: 'hired', beast: 'alive', dug: 2 }: every fact of the quest, the world's too; a count is a number
//
//   Qdl.fits(quest, facts)          the first rule that fits, with what it shows; or null when none does
//       { rule (its place in the quest), line, greet, revisit, button, journal, compass, end, says, crumbs, scene, ons }
//       A reply, a hook or breadcrumb, and a scene each have an id, for after. The dead say nothing.
//   Qdl.after(quest, facts, doing)  what follows: { facts, does, by, line }, or null when nothing of the quest listens
//       doing  { id }, one of those fits gave; or { report: { word, on: [names], at: [names], with: [names], n } }, what
//              the player did, in the quest's names (a thing answers to its name in the cast and to its kind)
//       does   what's left for the world to do or the player to be shown, in order (read.js, does); by, who said it, or null
//   Qdl.stateOf(quest, name, words) how the game is asked for a world fact (check.js, words), or null when it can't be

// Someone or something the world says is this can't speak, act or be pointed at; and the act that makes them so.
Qdl.Dead = 'dead';
Qdl.Kill = 'kill';

Qdl.isDead = ( quest, facts, name )=>!!quest.facts[name] && quest.facts[name].kind === 'world' && facts[name] === Qdl.Dead;

// A fact as the rules see it: a count is only short or full.
Qdl.valueOf = ( quest, facts, name )=>{
    const f = quest.facts[name], v = facts[name];
    if( v === undefined ) throw new Error( `the quest ${quest.name}: nobody said what "${name}" is` );
    if( f.kind === 'count' ) return v >= f.to ? 'full' : 'short';
    if( !f.values.includes( v ) ) throw new Error( `the quest ${quest.name}: ${name} is "${v}", and it can only be ${f.values.join( ', ' )}` );
    return v;
};
Qdl.holds = ( quest, facts, when )=>when === null || Object.keys( when ).every( f=>when[f].includes( Qdl.valueOf( quest, facts, f ) ) );

Qdl.fits = ( quest, facts )=>{
    const at = quest.rules.findIndex( r=>Qdl.holds( quest, facts, r.when ) );
    if( at < 0 ) return null;
    const { line, greet, revisit, button, journal, compass, end, says, crumbs, scene, ons } = quest.rules[at];
    const alive = name=>!Qdl.isDead( quest, facts, name );
    return {
        rule: at, line, greet, revisit, button, journal, compass, end, ons,
        says: says.map( ( s, i )=>({ ...s, replies: s.replies.map( ( c, j )=>({ ...c, id: `reply${i}.${j}` }) ) }) ).filter( s=>alive( s.who ) ),
        crumbs: crumbs.map( ( c, i )=>({ ...c, id: `${c.kind}${i}` }) ).filter( c=>alive( c.from ) ),
        scene: scene && { ...scene, id: 'scene' }
    };
};

Qdl.after = ( quest, facts, doing )=>{
    const now = Qdl.fits( quest, facts );
    if( !now ) return null;
    if( doing.report ) {
        const { word, on, at, with: tool, n } = doing.report;
        const o = now.ons.find( o=>o.word === word && on.includes( o.on ) && (!o.at || at.includes( o.at )) && (!o.with || tool.includes( o.with )) );
        return o ? follow( quest, facts, o, null, n ) : null;
    }
    for( const s of now.says ) for( const c of s.replies ) if( c.id === doing.id ) return follow( quest, facts, c, s.who, 1 );
    for( const c of now.crumbs ) if( c.id === doing.id ) return follow( quest, facts, c, c.from, 1 );
    if( now.scene && now.scene.id === doing.id ) return { facts, does: [], by: null, line: now.scene.line };
    return null;
};
function follow( quest, facts, { does, line }, by, n ) {
    const then = { ...facts };
    for( const d of does ) {
        if( d.set ) then[d.set] = d.to;
        else if( d.add ) then[d.add] = Math.min( quest.facts[d.add].to, then[d.add] + d.n*n );
    }
    return { facts: then, does: does.filter( d=>!d.set && !d.add ), by, line };
}

Qdl.stateOf = ( quest, name, words )=>{
    const f = quest.facts[name], member = quest.cast[name];
    // A fact about someone or something in the cast has their name; any other is about the player.
    const could = words.states.filter( s=>member ? s.of.includes( member.kind ) : s.of.includes( 'you' ) && s.name === name );
    return could.find( s=>f.values.every( v=>Object.values( s.means ).some( m=>m.includes( v ) ) ) ) || null;
};

return {};

} );
