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
		if( this.far ) {
			this.state = { lines: [], choices: [{ walkTo: speaker.id, text: 'Walk over to '+this.world.verbs.name(speaker.id)+'.' }], ended: false };
			return;
		}
		this.state = Quest.talkStart(this.world,speaker.id);
	}
	get lines() {
		return this.state.lines;
	}
	get choices() {
		return this.state.choices;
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
		this.state = Quest.talkChoose(this.world,choice.n);
	}
	// The player leaves; any goodbye is said (and shows in the situation log).
	close() {
		if( this.world.talk ) Quest.talkEnd(this.world);
	}
};

return {
	Dialog: Dialog
}

});
