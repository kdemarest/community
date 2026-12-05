Module.add( 'viewDialog', ()=>{

View.Dialog = class extends View.Showable {
	constructor(divId) {
		super(divId);
		this.person = null;
		this.replyCount = 0;
	}
	get dialog() {
		return this.observer.dialog;
	}
	setVisible(value) {
		this.div.style.display = value ? 'block' : 'none';
	}
	dialogOpen(person) {
		this.person = person;

		this.div.off('.viewDialog');
		this.div.on('click','.viewDialog',()=>{
			if( this.replyCount <= 0 ) {
				this.dialogClose();
			}
		});
		//document.off('.viewDialog');
		Gui.keyHandler.add( '.viewDialog', (event)=>{
			if( event.key == 'Escape' ) {
				this.dialogClose();
			}
		});
	}
	dialogClose() {
		Gui.keyHandler.remove( '.viewDialog' );	// or each conversation added one more (code review, D2)
		this.setVisible(false);
		if( this.observer.dialog ) this.observer.dialog.close();
		this.observer.dialog = null;
	}
	draw() {
		let person = this.person;
		let cap = String.capitalize;

		let [anchor,finish] = new Markup( this.div, reply=>[
			{ on: 'click', action: (event) => {
				this.dialog.select(reply);
				this.draw();
				event.stopPropagation();
			}},
		]).convenient();

		let dialog = this.dialog;
		let esc = String.escapeHtml;
		let world = this.observer.world;
		// Lines are text, never markup: a quest or a mind wrote them.
		let said = dialog.lines.map( line => {
			let who = line.who === world.player.id ? 'You' : cap(world.find(line.who).text.nameFirst);
			return '<p><b>'+esc(who)+':</b> '+esc(line.text)+'</p>';
		}).join('');
		if( !person.isAlive ) said = '<p>(dead)</p>';
		if( dialog.far ) said = '<p>('+esc(dialog.far)+'.)</p>'+(dialog.walkingTo ? '<p>(You set off toward '+esc(world.verbs.name(dialog.walkingTo))+'.)</p>' : '');
		if( dialog.insight ) said += '<p class="insight"><i>'+(dialog.insight === 'asking' ? 'You look closer...' : 'Insight: '+esc(dialog.insight))+'</i></p>';
		dialog.onChange = () => this.draw();

		let s = '';
		s += '<table>';
		s += '<tr>';
		s += '<th class="portrait"><img src="icons/children.png"></th>';
		s += '<th class="heading"><h1>'+esc(cap(person.text.nameFull))+'</h1>'+said+'</th>';
		s += '</tr>';
		s += '<tr>';
		s += '<td class="topic"><h1>Topics</h1></td>';
		s += '<td class="choice">';
		s += '<ul>';
		this.replyCount = 0;
		dialog.choices.forEach( choice => {
			let foot = choice.influence || choice.insight;	// the player's own two, set apart from the talk
			s += '<li'+(foot ? ' class="foot"' : '')+'>'+anchor(choice,esc(choice.text))+'</li>';
			this.replyCount++;
		});
		s += '</ul>';
		s += '</td></tr></table>';
		finish(s);
	}
	message( msg, payload ) {
		super.message(...arguments);
		if( msg == 'talkPerson' ) {
			let person = payload;
			if( this.observer.dialog ) this.dialogClose();	// one conversation at a time
			this.observer.dialog = new Dialog.Manager(this.observer,person);
			this.dialogOpen(person);
			this.setVisible(true);
			this.draw();
			if( person.isAlive ) {
				guiMessage( 'cityFocus', person );
			}
		}
		if( msg == 'untalkPerson' ) {
			this.dialogClose();
		}
	}
}

});