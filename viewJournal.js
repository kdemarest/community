Module.add( 'viewJournal', ()=>{

View.Journal = class extends View.Showable {
	constructor(divId) {
		super(divId);
	}
	setVisible(value) {
		this.div.style.display = value ? 'block' : 'none';
	}
	message( msg, payload ) {
		super.message(...arguments);
		if( msg == 'showJournal' ) {
			let journal = this.observer.journal;
			let [anchor,finish] = new Markup( this.div, entry=>[
				{ on: 'click', action: ()=>guiMessage('showMark',entry) }
			]).convenient();
		
			let s = '<div><b>Journal</b></div>';
			let esc = String.escapeHtml;
			journal.traverse( entry => {
				s += (entry.status||'open')+' '+anchor(entry,esc(entry.text))+'<br/>';
				entry.logList.forEach( text => s += '<i>'+esc(text)+'</i><br/>' );
				entry.objectiveList.forEach( o => s += (o.done ? '# ' : '')+esc(o.text)+'<br/>' );
			});
			finish(s);
			guiMessage( 'viewShow', this.divId );
		}
	}
}

});
