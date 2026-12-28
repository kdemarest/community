// The page that watches the town (index.html): the canon's town, run at its own pace. Who is where, by place, drawn again each game hour,
// since routines move people by the hour; a name shows the person, a home its household; and the news, as it happens. ?seed=N watches
// another town of its size, without the story (which names the canon's town's residents), and ?seed=new a new one each load.
//   watch()       builds the town and runs it
//   window.sim    the sim, for the console and for tests
function watch() {
	Module.realize();
	window.Debug = DebugSetup({ inception: false, production: false, household: false, script: false, validator: false });
	let asked = new URLSearchParams(location.search).get('seed');
	let seed = asked === null ? Canon.Data.town.seed : asked === 'new' ? Math.freshSeed() : Number(asked);
	if( !Number.isInteger(seed) ) throw new Error( '?seed= needs a whole number or new, not '+asked );
	console.log( 'Town seed '+seed );
	let sim = new Sim({ population: Sim.populationFor(Canon.Data.settlement.residents), clockRate: 1.0, seed, story: seed === Canon.Data.town.seed });
	window.sim = sim;
	let world = sim.world, at = id => document.getElementById(id);
	let el = (tag,text) => { let e = document.createElement(tag); e.textContent = text; return e; };
	let link = (text,onclick) => { let e = el('a',text); e.addEventListener( 'click', onclick ); return e; };
	let line = (...parts) => { let e = document.createElement('p'); e.append(...parts); return e; };
	let joined = list => list.flatMap( (x,i) => i ? [', ',x] : [x] );
	let name = p => link( p.text.called, () => showPerson(p) );
	let home = h => link( 'the '+h.text.title+' home', () => showHousehold(h) );

	function showPerson(p) {
		let family = [ ['Married to',[p.spouse]], ['Child of',[p.mother,p.father]], ['Parent of',p.childList] ].map( ([is,list]) => [is,list.filter( x => x )] ).filter( ([,list]) => list.length );
		at('who').replaceChildren( el( 'h1', p.text.called ), line( [p.age, p.text.gender, p.isMinor ? p.text.job : p.text.skillLevel+' '+p.text.job].join(', ') ),
			...(p.household ? [ line( 'Lives at ', home(p.household) ) ] : []),	// none, for one long dead
			...family.map( ([is,list]) => line( is+' ', ...joined(list.map(name)) ) ) );
	}
	function showHousehold(h) {
		let looks = Household.buildingStates[h.structure.state].words;	// null for a kept home: nothing to say
		at('who').replaceChildren( el( 'h1', 'The '+h.text.title+' home' ), ...(looks ? [ line(looks) ] : []), ...h.memberList.map( p => line( name(p), ', '+p.age+', '+p.text.job ) ) );
	}
	function showPlaces() {
		let here = world.currentArea, byPlace = new Map([[null,[]]]);	// null: out in the open
		world.settlements.flatMap( c => c.personList.list ).concat( world.awayList.list ).filter( p => p.isAlive && p !== world.player && world.areaOf(p) === here ).forEach( p => {
			let place = Where.building( Where.placeOf(p) ) || null;
			if( !byPlace.has(place) ) byPlace.set(place,[]);
			byPlace.get(place).push(p);
		});
		let words = place => !place ? 'Out in the open' : place.isHousehold ? home(place) : Perception.placeWords(world,place.id);
		at('places').replaceChildren( el( 'h1', world.area(here).name+', day '+world.clock.day+', '+world.clock.hour+':00' ),
			...[...byPlace].filter( ([,list]) => list.length ).map( ([place,list]) => line( words(place), ': ', ...joined(list.map(name)) ) ) );
	}
	let hourShown = null, told = 0, before = performance.now();
	function frame() {
		let now = performance.now();
		sim.step( now-before );
		before = now;
		let hour = world.clock.day*24+world.clock.hour;
		if( hour !== hourShown ) { hourShown = hour; showPlaces(); }
		for( ; told < world.happenings.list.length ; told++ ) at('news').prepend( line( 'Day '+world.happenings.list[told].day+': '+world.happenings.list[told].text ) );	// the latest first
		requestAnimationFrame(frame);
	}
	requestAnimationFrame(frame);
}
