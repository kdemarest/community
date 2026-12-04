Module.add( 'viewSituation', ()=>{

View.Situation = class extends View.Observer {
	constructor(divId) {
		super();
		this.divId = divId;
	}
	get div() {
		return document.getElementById(this.divId);
	}
	message( msg, payload ) {
		super.message(...arguments);
		if( msg == 'situation' ) {
			let atBottom = this.div.scrollHeight - this.div.offsetHeight - this.div.scrollTop < 1;
			let textNode = document.createElement('div');
			textNode.innerHTML = payload;
			this.div.appendChild(textNode);
			if( atBottom ) {
				this.div.scrollTop = this.div.scrollHeight;
			}
		}
		// Words a person said (the verb say): text, never markup, since a mind may have written it.
		if( msg == 'said' ) {
			let line = document.createElement('div');
			line.textContent = payload.who+(payload.to ? ' to '+payload.to : '')+': "'+payload.text+'"';
			this.div.appendChild(line);
		}
	}
}

});
