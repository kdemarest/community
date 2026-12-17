Module.add( 'tomes', ()=>{

// Tomes (Ken, 17 Dec 2026): books of one trade, leveled ("Fisher I", "Fisher II", "Fisher III"). Given to a worker
// of its trade, a tome goes on a plinth made in their workplace, which glows while a tome stands on it; while it does,
// every worker of that trade in the settlement is that many steps more skilled (person.skillAt), up to epic, and so
// makes more. Only the highest level on a plinth counts. If the tome stops standing there, for any reason (taken,
// stolen, its workplace gone), their skill falls back at once: nothing is learned or tracked ("skill just goes up
// when the book on plinth happens, and down if book on plinth stops for any reason"). A worker of its trade who sees
// the traveller carrying one brings it up first (context.js). Where tomes are found (rare traders, quests, wherever a
// gold statue might lie in a dungeon) is still to come; Tomes.make makes one.
//
//   Tomes.make(world, jobId, level, holder)        a tome, carried by holder
//   Tomes.teaches(person, tome)                    whether giving it to them puts it on a plinth (verb give)
//   Tomes.place(world, worker, tome, giver)        it goes on a plinth in their workplace (verb give)
//   Tomes.lifted(tome)                             it is picked up: off its plinth (verbs take, acquire)
//   Tomes.levelAt(community, jobId)                the level that lifts the trade's skill there now (person.skillAt)
//   Tomes.chatLines(world, person)                 what a worker's talk knows of tomes (context.js)

let Tomes = {};

Tomes.numerals = ['I','II','III'];
Tomes.maxSkill = 3;	// epic (person.skillBenefit has four steps)

// The trades a tome may teach: every job done at a workplace that makes something, but a child's, a homemaker's, a
// beggar's and an adventurer's (whose craft is their Legacy).
Tomes.taught = job => !!job.venueType && !job.produces.neverProductive && !['family','indigent','adventure'].includes(job.produces.id);
Tomes.title = (jobId,level) => {
	let job = JobTypeHash[jobId];
	if( !job || !Tomes.taught(job) ) throw new Error( 'Tomes: no tome teaches "'+jobId+'" (Tomes.taught: a job at a workplace that makes something)' );
	if( !Tomes.numerals[level-1] ) throw new Error( 'Tomes: level '+level+' of '+jobId+': tomes are I to '+Tomes.numerals.length );
	return job.name.replace(/(^| )\w/g, s => s.toUpperCase())+' '+Tomes.numerals[level-1];
};

Tomes.make = function(world,jobId,level,holder) {
	let name = Tomes.title(jobId,level);
	let stem = 'tome'+jobId[0].toUpperCase()+jobId.slice(1)+level+'_';
	let n = 1;
	while( world.find(stem+n) ) n++;
	let c = holder.circle;
	let tome = new Item( stem+n, new Circle( stem+n, c.x, c.y, c.radius ) );
	tome.name = name;
	tome.tome = { job: jobId, level };
	world.itemList.push( tome );
	holder.inventory.add( tome );
	tome.holder = holder;
	return tome;
};

// A worker of its trade at home in a settlement, with a workplace there: a visitor (a journeyman) or a child isn't.
Tomes.teaches = (person,tome) => !!tome.tome && person.jobType.id === tome.tome.job && !person.isMinor && !person.visit && !person.away && !!person.venue;

// The plinth a tome goes on: an empty one already in the workplace (its tome was taken), or a new one. A plinth is a
// spot of the workplace (a Site), at its middle.
function plinthFor(world,venue,near) {
	let empty = world.siteList.find( s => s.plinth && s.plinth.venue === venue.id && !onPlinth(world,s) );
	if( empty ) return empty;
	let n = 1;
	while( world.find('plinth'+n) ) n++;
	let c = venue.circle || near.circle;	// a settlement beyond town has no map yet: where the worker is
	let site = new Site( 'plinth'+n, new Circle( 'plinth'+n, c.x, c.y, c.radius*0.1 ), 'a stone plinth for a tome, glowing while one stands on it' );
	site.plinth = { venue: venue.id, community: venue.community ? venue.community.areaId : near.community.areaId };
	world.siteList.push( site );
	return site;
}
function onPlinth(world,site) {
	return world.itemList.find( t => t.plinth === site.id && !t.holder ) || null;
}
Tomes.onPlinth = onPlinth;
Tomes.glows = (world,site) => !!onPlinth(world,site);

Tomes.place = function(world,worker,tome,giver) {
	if( !Tomes.teaches(worker,tome) ) throw new Error( 'Tomes.place: '+worker.id+' isn\'t a worker of the trade '+tome.id+' teaches, at home with a workplace' );
	let site = plinthFor(world,worker.venue,worker);
	worker.inventory.remove( t => t === tome );
	tome.holder = null;
	tome.plinth = site.id;
	tome.plinthVenue = worker.venue.id;
	tome.area = worker.area || (worker.community.areaId !== 'town' ? worker.community.areaId : null);
	tome.circle = new Circle( tome.id, site.circle.x, site.circle.y, site.circle.radius );
	let community = worker.community;
	if( !community.tomeList.includes(tome) ) community.tomeList.push(tome);
	// News, told by those who saw it to the rest (knowledge.js): every worker of the trade there is the better for it.
	let v = world.verbs, day = v.time().day;
	let place = Canon.place( worker.venue.type.id, worker.community.cultureId );
	let text = (giver === world.player ? 'the traveller' : v.name(giver.id))+' gave '+v.name(worker.id)+' the tome '+tome.name+', and it stands on a glowing plinth at '+place+': every '+worker.jobType.name+' here works the better for it';
	let holders = { [worker.id]: { from: 'their own', day, sure: 1 } };
	if( giver !== world.player ) holders[giver.id] = { from: 'their own', day, sure: 1 };
	worker.venue.workerArray.filter( w => w !== worker && w.isAlive && w.mind && !holders[w.id] ).forEach( w => { holders[w.id] = { from: 'saw it', day, sure: 1 }; } );
	Knowledge.add( world, { text, about: [worker.id], kind: 'event', scope: 'holders', holders, juice: 0.8, urgency: 'stir', by: 'sim' } );
	return site;
};
Tomes.lifted = tome => { tome.plinth = null; tome.plinthVenue = null; };

// The level lifting a trade's skill in a settlement now: the highest of its tomes standing on a plinth of a workplace
// it still has; 0 with none. A person in no settlement (community null: away from any) stands by no plinth.
Tomes.levelAt = function(community,jobId) {
	if( !community ) return 0;
	let best = 0;
	for( let t of community.tomeList ) {
		if( t.tome.job !== jobId || !t.plinth || t.holder || t.tome.level <= best ) continue;	// not this trade's, or not on its plinth now
		if( !community.venueList.find( v => v.id === t.plinthVenue ) ) continue;	// its workplace is gone
		best = t.tome.level;
	}
	return best;
};

// For a worker's talk (context.js, How you are): the tome on their workplace's plinth, and one the traveller carries
// that teaches their trade, to bring up first. {} for anyone else.
Tomes.chatLines = function(world,person) {
	let out = {};
	if( person.isMinor || person.visit || !person.venue || !Tomes.taught(person.jobType) ) return out;
	let job = person.jobType, here = Tomes.levelAt(person.community,job.id);
	let steps = n => n+' step'+(n > 1 ? 's' : '');
	if( here ) out['the tome at your workplace'] = Tomes.title(job.id,here)+' stands on a glowing plinth where you work: every '+job.name+' here works '+steps(here)+' more skilled for it, as long as it stands there';
	let carried = world.player.inventory.list.filter( t => t.tome && t.tome.job === job.id );
	if( carried.length ) {
		let best = carried.reduce( (a,b) => b.tome.level > a.tome.level ? b : a );
		let lv = best.tome.level;
		out['what the traveller carries'] = 'You see the traveller carries '+best.name+' ['+best.id+'], a tome of your own trade, at level '+Tomes.numerals[lv-1]+'. '
			+( lv > here ? 'Given to you, it would stand on a glowing plinth where you work, and every '+job.name+' here would work '+steps(lv)+' more skilled for it. Bring it up first, before anything else, and ask about it: you want it here.'
			: 'Your workplace has '+Tomes.title(job.id,here)+' already, so it would add nothing here; you may say so, curious about it all the same.' );
	}
	return out;
};

return { Tomes };

});
