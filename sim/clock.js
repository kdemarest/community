Module.add( 'clock', ()=>{

// Game time: a moment (Time.GameTime: its day, hour and minute) and the clock that runs (Time.Clock: rate 1 is a game minute a real
// second). One clock for the whole sim (sim.js).
let Time = {};

Time.GameTime = class {
	constructor(time=0) {
		this.time = time;
	}
	set(value) {
		this.time = value;
	}
	get day() {
		return Math.floor(this.time/(24*60*60*1000));
	}
	get hour() {
		return Math.floor(this.time/(60*60*1000)) % 24;
	}
	get minute() {
		return Math.floor(this.time/(60*1000)) % 60;
	}
	get second() {
		return Math.floor(this.time/(1*1000)) % 60;
	}
	get now() {
		return { day: this.day, hour: this.hour, minute: this.minute };
	}
	advanceDays(days) {
		this.time += days * 24*60*60*1000;
	}
}

Time.Clock = class extends Time.GameTime {
	constructor(rate) {
		super(0);
		this.rate = rate * 60;
	}
	advance(dt) {
		this.time += dt * this.rate;
	}
	tick(dt) {
		this.advance(dt);
	}
}

return { Time };

});
