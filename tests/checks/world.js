// The world (data/canonWorld.js) against its own checks (sim/canonCheck.js), and those of a world given made-up factions, hubs and foes.
//   check:world
const { Canon } = require("../../tools/model.js").load({}, { through: "data/canonCore.js" });
const { readWorld } = require("../../tools/worldFile.js");

const { world } = readWorld();
let failed = 0, n = 0;
const must = (what, ok) => { n++; if (!ok) { failed++; console.log(`FAIL: ${what}`); } };
const has = (errors, re) => errors.some(e => re.test(e));
const before = Canon.validateWorld(world);
if (world.factions) must(`the world passes its checks${before.length ? ":\n  " + before.join("\n  ") : ""}`, !before.length);
else must(`the world, written before factions, fails only for want of them${before.length ? ":\n  " + before.join("\n  ") : ""}`, before.length === 1 && /^world\.factions: a list/.test(before[0]));
const lacking = Canon.factionPeoples(world);
must(`the peoples with factions: the hostile ones and those no culture is of (${lacking.join(", ")})`, Canon.hostilePeoples.every(p => lacking.includes(p)) && lacking.every(p => Canon.hostilePeoples.includes(p) || !world.cultures.some(c => c.people === p)));
const shallow = world.places.find(p => p.layer === "the inhabited deep" && p.name !== "nowhere"), deep = world.places.find(p => p.layer === "the far deep");
const faction = (people, i) => ({ id: `test${people}${i}`, name: `the Test ${people} ${i}`, people, known: "nothing", secret: "a test's.", places: [deep.id],
    regard: [`the Test ${people === "demons" ? "lunars" : "demons"} 0: rivals.`],
    traces: [{ id: `trace${people}${i}a`, name: "round stones", seen: "smooth cold stones.", truth: "eggs.", refs: [shallow.id] }, { id: `trace${people}${i}b`, name: "a shrine", seen: "a shrine.", truth: "theirs.", refs: [deep.id] }], refs: [] });
const made = () => Object.assign({}, world, { factions: lacking.map(p => faction(p, 0)) });
must("a world with a faction for each people lacking a culture passes", (e => e.length ? (console.log("  " + e.join("\n  ")), false) : true)(Canon.validateWorld(made())));
let w = made(); w.factions = w.factions.slice(1);
must(`a people left without a culture or a faction is refused (${lacking[0]})`, has(Canon.validateWorld(w), new RegExp(`one to three of the ${lacking[0]}`)));
w = made(); w.factions[0].traces[0].refs = ["nowhereAtAll"];
must("a trace naming no id is refused", has(Canon.validateWorld(w), /nowhereAtAll" is no id/));
w = made(); w.factions[0].traces[0].refs = [deep.id];
must("a faction with no trace in the inhabited deep is refused", has(Canon.validateWorld(w), /none in a place of the inhabited deep/));
w = made(); w.factions[0].people = world.cultures[0].people;
must(`a faction of a people with a culture (${world.cultures[0].people}) is refused`, has(Canon.validateWorld(w), /\.people: one of/));
w = made(); w.factions[0].places = ["nowhereAtAll"];
must("a faction's place that isn't the world's is refused", has(Canon.validateWorld(w), /places: "nowhereAtAll" is no place/));
// Lookups, on the made world as Canon.World.
w = made(); Canon.World = w;
const f = w.factions[0];
must("Canon.culture on a faction with only its sketch throws, naming tools/faction.js", (() => { try { Canon.culture(f.id); return false; } catch (e) { return /only its sketch: node tools\/faction\.js/.test(e.message); } })());
must("Canon.peopleOf and Canon.isCulture read a sketched faction", Canon.peopleOf(f.id) === f.people && Canon.isCulture(f.id));
must("a faction lives at its places (Canon.culturesAway)", Canon.culturesAway({ place: "no town's" }).some(c => c.id === f.id));
const words = (k, n) => Array.from({ length: n }, (_, i) => `${k}${i}`);
const c = { id: f.id, name: f.name, selfName: "s.", people: f.people, gods: "g.", spearing: "s.", government: "g.", family: "f.",
    norms: ["debt: a test's."], opinions: ["the gods: a test's."], superstitions: ["s."], sayings: ["a", "b", "c"], oaths: ["o."],
    address: ["a stranger: x", "a child: y"], language: "l.", names: "n.", speech: "s.", heroes: ["h", "i"], mysteries: ["m."],
    regard: [`${w.factions[1].name}: rivals.`, `${world.cultures[0].name}: prey.`], men: words("M", 80), women: words("W", 80), families: words("F", 60).map(x => [x, x]), refs: f.traces.map(t => t.id) };
f.culture = c;
must("a faction's culture, whole, passes", (e => e.length ? (console.log("  " + e.join("\n  ")), false) : true)(Canon.validateWorld(w)));
must("Canon.culture and Canon.origin give a faction's culture once whole", Canon.culture(f.id) === c && Canon.origin(f.id).faction === f && Canon.origin(f.id).culture === c);
f.culture = Object.assign({}, c, { refs: [f.traces[0].id] });
must("a faction's culture that drops a trace is refused", has(Canon.validateWorld(w), /its trace .* is missing/));
f.culture = Object.assign({}, c, { name: "the Renamed" });
must("a faction's culture that renames it is refused", has(Canon.validateWorld(w), /culture\.name:/));
// A hub of a kind of its own (Ken, 21 Dec 2026, vc1): its words, and the kinds of Area that open off it.
const hub = world.places.find(p => p.areaKind === "hub");
const hubAs = x => { const r = Object.assign({}, hub, x); for (const k of Object.keys(x)) if (x[k] === undefined) delete r[k]; return Object.assign({}, made(), { places: world.places.map(p => p === hub ? r : p) }); };
must("a hub of a new kind that says what opens off it passes, and Canon.hubKind reads it", (e => e.length ? (console.log("  " + e.join("\n  ")), false) : true)(Canon.validateWorld(hubAs({ hubKind: "a drowned forest", letsOnto: "camp, ruin, lair" }))) && Canon.hubKind(Object.assign({}, hub, { hubKind: "a drowned forest", letsOnto: "camp, ruin, lair" })).letsOnto.join() === "camp,ruin,lair");
must("a hub of a new kind that doesn't say what opens off it is refused", has(Canon.validateWorld(hubAs({ hubKind: "a drowned forest", letsOnto: undefined })), /letsOnto: a hub of a new kind/));
must(`a hub of a listed kind (${hub.hubKind}) that says what opens off it is refused`, has(Canon.validateWorld(hubAs({ letsOnto: "camp" })), /letsOnto: only a hub of a new kind/));
// A creature new to the world (vc2): its text, which vox reads (tests/checks/placed.js), or left out.
const foe = { role: "evil", name: "the Net-Taker", who: "w.", wants: "w.", kind: "deep spider", many: "one", difficulty: "hard", culture: "none", job: "none" };
must("a foe that is a new creature, said in a text, passes its shape; an empty one is refused", !Canon.check(Object.assign({}, foe, { kind: "saltCrab", newKind: 'creature saltCrab like deepSpider { looks "a crab with a shell of glass" }' }), Canon.foeStoryShape, "foe").length && has(Canon.check(Object.assign({ newKind: " " }, foe), Canon.foeStoryShape, "foe"), /newKind: a text, or left out/));
Canon.World = null;
console.log(`world: ${n} checks, ${failed ? `${failed} FAILED` : "all passed"}`);
if (failed) process.exitCode = 1;
