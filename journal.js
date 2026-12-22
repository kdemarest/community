Module.add( 'journal', ()=>{

// The player's journal: one entry per quest the player knows of, written by the quest runtime
// (quest.js) as stages are reached. An entry has the quest's title, its log lines (kept), its
// objectives (the current one open, earlier ones done), the thing the map marks, and its status.
class Journal extends HashManager {
	constructor() {
		super();
	}
	add(id,text) {
		console.assert( !this.get(id), 'Journal.add: '+id+' has an entry already' );
		super.add(id,{
			text:			text,
			status:			'',
			mark:			null,
			logList:		[],
			objectiveList:	[],
			isSelected:		true
		});
		return this.get(id);
	}
	entry(id) {
		let entry = this.get(id);
		console.assert( entry, 'Journal: no entry '+id );
		return entry;
	}
	remove(id) {
		delete this.hash[id];	// a repeatable quest begins again with a clean entry (quest.js)
	}
	log(id,text) {
		this.entry(id).logList.push(text);
	}
	objective(id,stage,text) {
		this.entry(id).objectiveList.push({ stage: stage, text: text, done: false });
	}
	objectivesDone(id) {
		this.entry(id).objectiveList.forEach( o => o.done = true );
	}
	// The open objective's text, or null.
	objectiveText(id) {
		let entry = this.get(id);
		let open = entry ? entry.objectiveList.find( o => !o.done ) : null;
		return open ? open.text : null;
	}
	mark(id,entity) {
		if( !entity ) throw new Error( 'Journal.mark: '+id+' marks no one and nothing (the quest\'s marker names no one in it)' );
		this.entry(id).mark = entity;
	}
	setStatus(id,status) {
		console.assert( !this.entry(id).status, 'Journal.setStatus: '+id+' is '+this.entry(id).status+' already' );
		this.entry(id).status = status;
	}
	isComplete(id) {
		return this.get(id) && this.get(id).status == 'complete';
	}
}

return {
	Journal: Journal
}

});
