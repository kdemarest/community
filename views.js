Module.add('views',function() {

// Listening on a DOM node, by a group to stop together (node.on('click','dialog',fn), node.off('dialog')).
Node.prototype.on = function(...args) {
	console.assert(typeof args[0] === 'string');
	let fn = args[1];
	let groupId;
	if( typeof fn === 'string' ) {
		fn = args[2];
		groupId = 'group_'+args[1];
		this[groupId] = this[groupId] || [];
	}
	// addEventListener returns nothing: the handler to remove later is fn itself (code review, D2).
	Node.prototype.addEventListener.call(this,args[0],fn);
	if( groupId ) {
		this[groupId].push({ type:args[0], handler: fn });
	}
	return this;
}

Node.prototype.off = function(...args) {
	console.assert(typeof args[0] === 'string');
	let groupId = 'group_'+args[0];
	if( !this[groupId] ) {
		return;
	}
	this[groupId].forEach( entry => {
		Node.prototype.removeEventListener.call(this,entry.type,entry.handler);
	});
	delete this[groupId];
}

let View = {};

View.Observer  = class {
	constructor() {
		this.observerDefault = null;
		this.observerOverride = null;
		this._dirty = true;
	}

	//
	// Observer Management
	//
	get observer() {
		return this.observerOverride || this.observerDefault;
	}
	get trueObserver() {
		return this.observerDefault;
	}
	override(observer) {
		this.observerOverride = observer;
	}

	//
	// Dirty management
	//
	set dirty(value) {
		this._dirty = value;
	}

	get dirty() {
		return this._dirty;
	}

	//
	// Message passing
	//
	message(msg,payload) {
		if( msg == 'observer' && payload !== this.observer ) {
			this.observerDefault = payload;
			if( this.onSetObserver ) {
				this.onSetObserver(payload);
			}
		}
	}

}

// A view shown in its div, hiding the others of its tier (Gui.panelTier) when it shows.
View.Showable = class extends View.Observer {
	constructor(divId) {
		super(divId);
		this.divId = divId;
	}
	get div() {
		return document.getElementById(this.divId);
	}
	message(msg,payload) {
		super.message(msg,payload);
		if( msg == 'viewShow' ) {
			if( this.divId == payload ) {
				this.setVisible(true);
			}
			else {
				let myTier = Gui.panelTier[this.divId];
				let tier   = Gui.panelTier[payload];
				if( tier == myTier ) {
					this.setVisible(false);
				}
			}
			this.dirty = true;
		}
		if( msg == 'viewHide' ) {
			if( this.divId == payload ) {
				this.setVisible(false);
			}
			this.dirty = true;
		}
	}
}

return {
	View: View
}

});
