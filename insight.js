Module.add('insight',function() {

// Insight (Ken, 5 Dec 2026): a choice at the foot of every conversation that asks the Author, who sees
// everything, why the talk is going the way it is. It gives the player what normally stays hidden in
// other people: their feelings, their reasons, sometimes their secrets. A first form, to mature later.
//
// The page builds the context here, from the world it holds, and sends it to the author's bridge
// (tools/serve.js), which asks the model with Insight.system. tools/insight.js does the same in Node.

let Insight = {};

Insight.model = 'sonnet';	// quick and cheap; the context does the work

Insight.system = function() {
	let c = Canon.Data;
	return [
		'You are the Author of '+c.settlement.name+', a town in a simulation where AI plays each person. You see everything: every mind, every secret, every quest. The player is talking with one person and has asked for Insight: why is this conversation going the way it is?',
		'Answer in two to five sentences, in the second person, to the player. Say what this person feels toward the player and wants right now, and which parts of their mind shape it: traits, values, mood, relationships and their reasons, knots, secrets, goals, the quests they are part of, and how they stand toward the player and why. Then, in a sentence, what the player might try.',
		'Insight is the player\'s gift for seeing into people, so you may reveal what is hidden; when you do, frame it as a glimpse ("You sense...", "Something in how she says it tells you..."). Use only what the sheet gives. Never invent a fact, a person or an event. Plain prose, no lists, no headings.',
		'', 'The town, briefly: '+c.settlement.summary
	].join('\n');
};

// Everything the Author is shown: the person's mind now (with the hour's needs, mood and thoughts), how
// they stand toward the player, what the player is after, the quests that involve them, and the talk so
// far (transcript: [{ who, text }]).
Insight.context = function(world,personId,transcript) {
	let person = world.find(personId);
	console.assert( person && person.mind && person !== world.player, 'Insight.context: no one to see into is "'+personId+'"' );
	let v = world.verbs;
	let sheet = Mind.sheet( person, [...Mind.sheetParts, 'needs', 'mood', 'thoughts', 'habits'] );
	let standing = Influence.standing(world,personId);
	let quests = world.questList.filter( run => run.status === 'running' && run.stage !== null && Object.values(run.alias).includes(personId) ).map( run => {
		let roles = Object.entries(run.alias).filter( ([,id]) => id === personId ).map( ([alias]) => alias );
		let objective = world.player.journal.get(run.id) ? world.player.journal.objectiveText(run.id) : null;
		let stop = t => /[.!?]$/.test(t) ? t : t+'.';
		return run.data.title+' (the quest calls them '+roles.join(' and ')+'): '+stop(run.data.summary)+' Stage '+run.stage+(objective ? '; the player\'s objective: '+stop(objective) : '.');
	});
	let aims = Influence.aims(world).map( a => v.name(a.target)+': '+a.why );
	let talk = transcript.map( l => (l.who === world.player.id ? 'Player' : v.name(l.who))+': '+l.text );
	return [
		'The person: '+v.name(personId)+'.',
		'Their mind:\n'+JSON.stringify(sheet,null,1),
		'How they stand toward the player: '+standing.total+(standing.parts.length ? ' ('+standing.parts.map( p => p.why+' '+(p.amount > 0 ? '+' : '')+p.amount ).join('; ')+')' : ' (no feelings either way yet)')+'.',
		'Quests they are part of:'+(quests.length ? '\n- '+quests.join('\n- ') : ' none.'),
		'What the player is after: '+(aims.length ? aims.join('; ') : 'nothing yet')+'.',
		'The conversation so far:\n'+(talk.length ? talk.join('\n') : '(it has just begun)')
	].join('\n\n');
};

// Asks the bridge, from the page: resolves to { text, cost, seconds }. A missing bridge is an error
// that says how to start it.
Insight.ask = function(world,personId,transcript,url = '/api/author') {
	let body = JSON.stringify({ kind: 'insight', context: Insight.context(world,personId,transcript) });
	return fetch( url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body } ).then( res => {
		if( !res.ok ) return res.text().then( t => { throw new Error( 'Insight: the author\'s bridge answered '+res.status+': '+t+' (is it running? node tools/serve.js start)' ); } );
		return res.json();
	}, err => { throw new Error( 'Insight: no author\'s bridge at '+url+' ('+err.message+'). Serve the page with node tools/serve.js start.' ); } );
};

return {
	Insight: Insight
}

});
