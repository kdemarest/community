Module.add( 'influence', ()=>{

// How people stand toward the player, and what wins them over (Ken, 5 Dec 2026: to get what you want from someone, you often have to
// help, impress or win over someone else first).
//
//   Influence.attitude(person)              their own feeling about the player, on the one scale (Mind.feelings)
//   Influence.attitudeWord(n)               a feeling about the player, in a word or two
//   Influence.standing(world, personId)     { total, parts: [{ why, amount }] }: their own feeling, and a word from each person they
//                                           trust who likes the player; the verb persuade rolls against its total
//   Influence.gift(world, toId, what)       the player gave them something: a little liking, once a day each (the verbs give and pay)

let Influence = {};

Influence.trustAt = 3;		// a feeling this warm or warmer is trust: their word counts
Influence.likeAt = 2;		// someone who likes the player this much will put in a word
Influence.fightAt = -5;	// at this feeling or colder, ready to fight (Ken, 20 Dec 2026)
Influence.giftWins = 1;	// what a gift wins, once a day each

Influence.attitude = p => p.mind.feeling(p.world.player.id);
Influence.attitudeWord = n => n <= Influence.fightAt ? 'ready to fight' : n <= -3 ? 'hostile' : n < 0 ? 'wary' : n === 0 ? 'neutral' : n < 3 ? 'friendly' : n < 5 ? 'warm' : 'a warm friend';

Influence.standing = function(world,personId) {
	let person = world.find(personId);
	if( !person || !person.mind ) throw new Error( 'Influence.standing: no person "'+personId+'"' );
	let player = world.player.id, name = person.text.called;
	let parts = [];
	let own = person.mind.relationships[player];
	if( own && own.value ) parts.push({ why: 'how '+name+' feels about you'+(own.reasons.length ? ' ('+own.reasons.join('; ')+')' : ''), amount: own.value });
	Object.entries(person.mind.relationships).forEach( ([id,r]) => {
		if( id === player || r.value < Influence.trustAt ) return;
		let other = world.find(id);
		if( !other || !other.isAlive || !other.mind ) return;	// the dead put in no word; ancestors have no say
		let likes = other.mind.feeling(player);
		if( likes >= Influence.likeAt ) parts.push({ why: other.text.called+', whom '+name+' trusts, speaks well of you', amount: Math.round( r.value*likes/20 ) });
	});
	return { total: parts.reduce( (s,p) => s+p.amount, 0 ), parts };
};

Influence.gift = function(world,toId,what) {
	let day = world.clock.day;
	if( world.giftDays[toId] === day ) return;
	world.giftDays[toId] = day;
	world.find(toId).mind.feel( world.player.id, Influence.giftWins, 'gave me '+what );
};

return { Influence };

});
