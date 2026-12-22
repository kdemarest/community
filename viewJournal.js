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

			let s = '<div><b>Journal</b></div>';
			let esc = String.escapeHtml;
			journal.traverse( entry => {
				s += (entry.status||'open')+' '+esc(entry.text)+'<br/>';
				entry.logList.forEach( text => s += '<i>'+esc(text)+'</i><br/>' );
				entry.objectiveList.forEach( o => s += (o.done ? '# ' : '')+esc(o.text)+'<br/>' );
			});
			this.div.innerHTML = s;
			guiMessage( 'viewShow', this.divId );
		}
	}
}

});
