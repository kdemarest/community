Module.add( 'viewPlaces', ()=>{

// Who is where now, in the Area the observer is in (Ken, 22 Dec 2026, tw: the map is gone; a settlement is people and
// buildings in an Area): each place with someone at it, and those in the open. A name opens their view; "talk" talks
// with them; a home's name opens it. Drawn again each game hour, since routines move people by the hour.
View.Places = class extends View.Observer {
	constructor(divId) {
		super();
		this.divId = divId;
		this.hourShown = null;
	}
	get div() {
		return document.getElementById(this.divId);
	}
	tick() {
		let world = this.observer.world;
		let t = world.verbs.time();
		let hour = t.day*24+t.hour;
		if( hour === this.hourShown ) return;
		this.hourShown = hour;
		this.draw(world);
	}
	draw(world) {
		let area = world.areaOf(this.observer);
		let esc = String.escapeHtml;
		let [anchor,finish] = new Markup( this.div, x => [
			{ on: 'click', action: () => x.journal ? guiMessage('showJournal') : x.talk ? guiMessage('talkPerson',x.talk) : x.isHousehold ? guiMessage('showHousehold',x) : guiMessage('showPerson',x) }
		]).convenient();
		let people = world.communities.flatMap( c => c.personList.list ).concat( world.awayList.list )
			.filter( p => p.isAlive && p !== this.observer && world.areaOf(p) === area );
		let byPlace = new Map();
		people.forEach( p => {
			let place = Where.building(Where.placeOf(p));
			if( !byPlace.has(place) ) byPlace.set(place,[]);
			byPlace.get(place).push(p);
		});
		let line = p => anchor(p,esc(p.text.nameFull))+(p.mind ? ' ('+anchor({ id: 'talk-'+p.id, talk: p, domClass: 'talk' },'talk')+')' : '');
		let s = '<div><b>'+esc(world.area(area).name)+', '+world.verbs.time().hour+':00</b> '+anchor({ id: 'journal', domClass: 'journal', journal: true },'journal')+'</div>';
		let rows = [ ...byPlace.entries() ].sort( ([a],[b]) => (a ? 1 : 0) - (b ? 1 : 0) );	// the open first
		rows.forEach( ([place,list]) => {
			let name = place ? Perception.placeWords(world,place.id) : 'Out in the open';
			s += '<div>'+(place && place.isHousehold ? anchor(place,esc(name)) : esc(name))+': '+list.map(line).join(', ')+'</div>';
		});
		finish(s);
	}
};

});
