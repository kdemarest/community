window.Module = new class {
	constructor() {
		this.list = {};
		this.count = 10;
	}
	add(id,fn) {
		if( typeof id === 'function' ) {
			fn = id;
			id = this.count++;
		}
		// Two files registering one id would silently drop the first (code review, C2).
		if( this.list[id] ) {
			throw new Error( 'Module.add: a module with id '+id+' is already registered' );
		}
		this.list[id] = {
			moduleId: id,
			hasRun: false,
			initFn: fn,
			globals: {}
		}
	}
	realize() {
		for( let moduleId in this.list ) {
			let mod = this.list[moduleId];
			if( mod.hasRun ) {
				continue;
			}

			let windowVars = {};
			for( let key in window ) {
				windowVars[key] = true;
			}

			let globals = this.list[mod.moduleId].initFn(window,mod.moduleId);
			mod.hasRun = true;
			for( let varId in globals ) {
				window[varId] = globals[varId];
			}
			mod.globals = globals;
			for( let i in this ) {
				if( i!=='list' && i!=='count' ) {
					throw new Error( 'Module '+moduleId+' declared '+i+' on Module itself' );
				}
			}
			for( let key in window ) {
				if( !windowVars[key] && !(globals && key in globals) ) {
					throw new Error( 'Module '+moduleId+' declared the global '+key+' without exporting it' );
				}
			}
		}
	}
};
