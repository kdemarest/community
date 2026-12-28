(function() {

	/**
		console.assert(condition, ...message) throws when the condition is false.
		The browser's own only logs, and the old override here only stopped in the debugger,
		so every check in the code passed silently unless DevTools was open (code review, 3 Dec 2026).
	*/
	console.assert = (condition, ...message) => {
		if( !condition ) {
			throw new Error( 'Assertion failed'+(message.length ? ': '+message.join(' ') : '') );
		}
	}

	/**
		Debug usage:
		1. Create all your debug functions via window.Debug = DebugSetup({ myDebugType: true });
		2. Call console.logMyDebugType(...) and it will log or not
		   - if you make the first param an object, that object's .logId, .id or .typeId will be used.
		3. Turn it off or on again later with Debug.myDebugType = false;
		Don't call DebugSetup twice unless you know what you're doing.
	*/
	function DebugSetup(debugFlags) {

		let getFunctionName = (prefix,id) => {
			return prefix+id.charAt(0).toUpperCase() + id.slice(1);
		}

		for( let id in debugFlags ) {

			let logName = getFunctionName( 'log', id );
			console[logName] = (...args) => {
				if( !debugFlags[id] ) {
					return;
				}
				// An object first gets its id as a prefix, when it has one; the object itself is kept.
				if( typeof args[0]==='object' && args[0]!==null && (args[0].logId || args[0].id) ) {
					args.unshift( args[0].logId || args[0].id );
				}
				console.log( ...args );
			}

		}

		return debugFlags;
	}

	window.DebugSetup = DebugSetup;

})();
