Module.add( 'playerRecord', ()=>{

// What the player has done, learned and where they've been: world.playerRecord, saved with the sim. The one that writes it;
// anyone may read it. What each says is kept once: a page shows it, talk reads it.
//   legacies  Legacy id -> its level, from 1 (none until session zero, about three by mid-game)
//   visited   Area id -> the day they first came
//   learned   the ids of Areas they have heard of
//   known     the ids of things they were told of or carried
//   topics    the quest cards they have heard of, by number
//   deeds     what they did that others may hear of: { text, where (an Area's id), day, hour, ... }
//   killed    who they killed: { id, at: the Area's id }
//   talked    person id -> { times: how many talks they have had, at: the game minute they last spoke }
let PlayerRecord = {};

PlayerRecord.fresh = function(world,legacies) {
	if( !Array.isArray(legacies) ) throw new Error( 'PlayerRecord.fresh: the player\'s Legacies, a list (empty until session zero)' );
	legacies.forEach( id => { if( !Legacies[id] ) throw new Error( 'PlayerRecord: no Legacy "'+id+'" (they are '+Object.keys(Legacies).join(', ')+')' ); } );
	return { legacies: Object.fromEntries( legacies.map( id => [id,1] ) ), visited: { [world.homeArea]: world.clock.day }, learned: [], known: [], topics: [], deeds: [], killed: [], talked: {} };
};
let addAll = (list,ids) => ids.filter( id => !list.includes(id) ).forEach( id => list.push(id) );
// A Legacy's level from now on; 0: they haven't it.
PlayerRecord.legacy = function(world,id,level) {
	if( level ) world.playerRecord.legacies[id] = level;
	else delete world.playerRecord.legacies[id];
};
PlayerRecord.visited = (world,areaId) => { let v = world.playerRecord.visited; if( v[areaId] === undefined ) v[areaId] = world.clock.day; };
PlayerRecord.learned = (world,areaIds) => addAll( world.playerRecord.learned, areaIds );
PlayerRecord.known = (world,thingIds) => addAll( world.playerRecord.known, thingIds );
PlayerRecord.topics = (world,cards) => addAll( world.playerRecord.topics, cards );
PlayerRecord.deed = (world,deed) => { world.playerRecord.deeds.push(deed); };
PlayerRecord.killed = (world,id,areaId) => { world.playerRecord.killed.push({ id, at: areaId }); };
PlayerRecord.raised = (world,id) => { world.playerRecord.killed = world.playerRecord.killed.filter( x => x.id !== id ); };
// A talk begins with someone (the verb meet); and something is said in it.
let minuteNow = world => Math.floor( world.clock.time / 60000 );
PlayerRecord.talkBegins = (world,id) => { let t = world.playerRecord.talked; t[id] = { times: t[id] ? t[id].times+1 : 1, at: t[id] ? t[id].at : null }; };
PlayerRecord.spoke = (world,id) => { world.playerRecord.talked[id].at = minuteNow(world); };
// How many talks they have had, but for one going on now; and how many game minutes since they last spoke, null if they never have.
PlayerRecord.talksBefore = (world,id) => { let t = world.playerRecord.talked[id]; return t ? t.times - (world.presence && world.presence.with === id ? 1 : 0) : 0; };
PlayerRecord.minutesSince = (world,id) => { let t = world.playerRecord.talked[id]; return t && t.at !== null ? minuteNow(world) - t.at : null; };

return { PlayerRecord };

});
