Module.add('dialog',()=>{

// The player's side of a conversation, for the dialog view (viewDialog.js). The talk itself (who says
// what, which choices are offered) is the quest runtime's: Quest.talkStart, talkChoose and talkEnd
// (quest.js). The old question-and-answer small talk is quest data now (questData.js, smallTalk).

let Dialog = {};

Dialog.Manager = class {
	constructor(observer,speaker) {
		this.world = observer.world;
		this.speaker = speaker;
		// Talking needs them within reach (Quest.canTalk). Out of reach, the one choice is to walk to
		// them (following them if they walk), and then talk again.
		this.far = Quest.canTalk(this.world,speaker.id);
		this.walkingTo = null;
		this.transcript = [];	// the whole talk, for Insight: [{ who, text }]
		this.insight = null;	// the Author's answer, or 'asking', or an error's text
		this.onChange = null;	// the view's redraw, for answers that come later (Insight)
		if( this.far ) {
			this.state = { lines: [], choices: [{ walkTo: speaker.id, text: 'Walk over to '+this.world.verbs.name(speaker.id)+'.' }], ended: false };
			return;
		}
		this.state = Quest.talkStart(this.world,speaker.id);
		this.transcript.push(...this.state.lines);
	}
	get lines() {
		return this.state.lines;
	}
	// The talk's choices, then Influence and Insight at the foot, while the talk is open (Ken, 5 Dec 2026).
	get choices() {
		if( this.far || this.state.ended || !this.speaker.isAlive ) return this.state.choices;
		return [ ...this.state.choices, { influence: true, text: 'Influence' }, { insight: true, text: 'Insight' } ];
	}
	get ended() {
		return this.state.ended;
	}
	select(choice) {
		if( choice.walkTo ) {
			this.world.verbsFor({ role: 'actor', person: this.world.player.id }).goTo(choice.walkTo);
			this.walkingTo = choice.walkTo;
			this.state = { lines: [], choices: [], ended: true };
			return;
		}
		if( choice.influence ) {
			// The speaker's one new hint on what the player is after (influence.js), said aloud.
			let hint = Influence.ask(this.world,this.speaker.id);
			let line = { who: this.speaker.id, text: hint.text };
			this.world.verbs.say(this.speaker.id,hint.text,this.world.player.id);
			this.transcript.push({ who: this.world.player.id, text: '(asks how to win someone over)' }, line);
			this.state = Object.assign( {}, this.state, { lines: [line] } );
			return;
		}
		if( choice.insight ) {
			this.insight = 'asking';
			Insight.ask(this.world,this.speaker.id,this.transcript).then( answer => {
				this.insight = answer.text+' ($'+answer.cost.toFixed(3)+' at API prices)';
				if( this.onChange ) this.onChange();
			}, err => {
				console.error(err);	// loud: the page says what's missing, and the console has it whole
				this.insight = err.message;
				if( this.onChange ) this.onChange();
			});
			return;
		}
		this.state = Quest.talkChoose(this.world,choice.n);
		this.transcript.push(...this.state.lines);	// the player's choice is its first line
	}
	// The player leaves; any goodbye is said (and shows in the situation log).
	close() {
		this.onChange = null;	// an answer that comes after the dialog is shut is kept, not drawn
		if( this.world.talk ) Quest.talkEnd(this.world);
	}
};

return {
	Dialog: Dialog
}

});
