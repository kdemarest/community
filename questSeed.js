Module.add( 'questSeed', ()=>{

// A quest's seed, compiled a piece at a time (Ken, 11 Dec 2026: "we are compiling pieces of a quest: a
// giver, and an axis are the seed at the moment"). The pieces so far: the giver, someone in town the
// player is talking to, and ONE axis of the world with one entry of it (axes.js).

let QuestSeed = {};

// Who can give a quest: a living resident with a mind, old enough to ask a stranger for something. 12 is
// a judgement (Ken may move it): younger children are left out, since their asks would be a child's.
QuestSeed.giverAge = 12;
QuestSeed.givers = world => world.community.personList.list.filter( p => p.isAlive && p.mind && p !== world.player && p.age >= QuestSeed.giverAge );

// The seed: { giver (a person's id), axis: { num, id, name }, entry: { id, name, text, refs } }.
// rng: a seeded generator (Generate.generatorFor), so a seed can be drawn again.
QuestSeed.pick = function(world,rng) {
	let givers = QuestSeed.givers(world);
	if( !givers.length ) throw new Error( 'QuestSeed.pick: no one in town is '+QuestSeed.giverAge+' or older, alive, with a mind' );
	let giver = rng.one(givers);
	let { axis, entry } = Axes.pick( rng, Canon.World, Canon.Data );
	return { giver: giver.id, axis, entry };
};

return {
	QuestSeed: QuestSeed
}

});
