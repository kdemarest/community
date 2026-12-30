// The model's files, in the order they load: the one list of them (index.html, tools/model.js, tests/checks/watch.js and tools/arch.js
// read it). A file may use only what is loaded before it (tools/arch.js checks that). save.js is last: it catalogs what every
// other file exports.
const ModelFiles = [
	'sim/utilModule.js', 'sim/utilDebug.js', 'sim/utilities.js', 'sim/utilPick.js',
	'sim/clock.js',
	// tables
	'data/dataNames.js', 'data/dataAspect.js', 'data/legacies.js', 'data/questTypes.js',
	// the canon: a world and a town as written
	'data/canonShapes.js', 'sim/canon.js', 'sim/canonCheck.js', 'data/canonCore.js', 'data/canonWorld.js', 'sim/dataCulture.js', 'sim/nudge.js', 'data/mindTables.js',
	// people, and where they are
	'sim/places.js', 'sim/stats.js', 'sim/routine.js', 'sim/habit.js', 'sim/mind.js', 'sim/person.js', 'sim/personText.js',
	'sim/venue.js', 'sim/household.js', 'sim/aspect.js', 'sim/settlementBuilder.js', 'sim/settlement.js', 'sim/world.js',
	// what they feel, know and see
	'sim/influence.js', 'sim/perception.js', 'sim/reach.js', 'sim/knowledge.js', 'sim/roll.js', 'sim/life.js', 'sim/generate.js', 'sim/tomes.js',
	// who comes, what happens
	'sim/folk.js', 'data/happeningKinds.js', 'sim/hirelings.js', 'sim/visitorKinds.js', 'sim/visitors.js', 'sim/pages.js', 'sim/happenings.js',
	// what a story promises, and the game reports
	'sim/staging.js', 'sim/reports.js', 'sim/axes.js', 'sim/cards.js', 'data/canonData.js', 'sim/playerRecord.js',
	// the verbs, and a running sim
	'sim/verbTypes.js', 'sim/verbsAsk.js', 'sim/verbsAct.js', 'sim/verbsLife.js', 'sim/verbsMake.js', 'sim/verbs.js', 'sim/mindRead.js',
	'sim/sim.js',
	// what the AI playing someone is told (talk/)
	'talk/around.js', 'talk/context.js',
	'sim/save.js'
];
if( typeof module !== 'undefined' ) module.exports = ModelFiles;	// in Node; the page has it as a name
