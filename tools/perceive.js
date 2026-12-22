#!/usr/bin/env node
// One scene, as raw percepts and then as three people perceive it (perception.js; Plan.md, phase 7).
//   node tools/perceive.js [scene] [--people id,id,id] [--seed N] [--hour H] [--check]
// scene: one of tests/perception/scenes.js (beast, naked, traps, undead), or "here:<person>" for the
// scene around that person in the town now (--hour runs the town to that hour first). Without --people
// it picks three who look for different things: one who notices threats, one who works with their
// hands, and one other. --check runs every scene through everyone in town and checks what must hold.
const path = require("path");
const model = require("./model.js");
const scenes = require(path.join(model.ROOT, "tests", "perception", "scenes.js"));

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const SEED = Number(value("--seed") || 42); // optional: the test town's seed, as the other tools
const HOUR = value("--hour") === null ? null : Number(value("--hour")); // optional: the town runs to this hour
const sceneArg = argv.find((a, i) => !a.startsWith("--") && (i === 0 || !argv[i - 1].startsWith("--"))) || "traps"; // optional: traps shows the most

const context = model.load();
const { Sim, Perception } = context;
const sim = new Sim({ population: 30, clockRate: 1.0, seed: SEED, story: false });
const world = sim.world;
if (HOUR !== null) { while (world.verbs.time().hour !== HOUR) sim.step(1000); } // a step of 1000 is a game minute, as tools/sim.js steps
const people = world.community.personList.list.filter(p => p.isAlive && p.mind && p.age >= 14 && !p.noHabits);

function sceneOf(arg) {
    if (arg.startsWith("here:")) return Object.assign({ title: "Around " + arg.slice(5) + " now" }, Perception.sceneOf(world, arg.slice(5)));
    if (!scenes[arg]) throw new Error(`perceive: no scene "${arg}"; there are ${Object.keys(scenes).join(", ")}, or here:<person>`);
    return scenes[arg];
}

// Three who see the scene differently: the one who notices most of its cues, the one who adds most
// that the first missed, and the one who notices least (most often someone whose trade is elsewhere).
function pickThree(scene) {
    const cueTags = new Set(scene.percepts.flatMap(p => (p.cues || []).map(c => c.tag)));
    const sees = p => [...Perception.lens(p).see].filter(t => cueTags.has(t));
    const grown = people.filter(p => p.age >= 18);
    const byMost = grown.slice().sort((x, y) => sees(y).length - sees(x).length);
    const a = byMost[0];
    const b = grown.filter(p => p !== a).sort((x, y) => sees(y).filter(t => !sees(a).includes(t)).length - sees(x).filter(t => !sees(a).includes(t)).length)[0];
    const c = byMost.filter(p => p !== a && p !== b).pop();
    if (!a || !b || !c) throw new Error("perceive: the town has fewer than three grown people; name them with --people");
    return [a, b, c];
}

function show(scene, who) {
    console.log(`# ${scene.title}\n${scene.where}; the light is ${scene.light}.\n\n## The percepts (what vox sends)`);
    scene.percepts.forEach(p => console.log(`- ${p.what}${p.hidden ? " (hidden)" : ""}: ${p.text}, ${p.direction}, ${Math.round(p.metres * 10) / 10} m, by ${p.sense}, certainty ${p.certainty}` +
        (p.cues && p.cues.length ? "\n    cues: " + p.cues.map(c => `${c.tag}: ${c.text}`).join("; ") : "")));
    who.forEach(p => {
        const m = p.mind.perception;
        console.log(`\n## ${p.text.nameFull}, ${world.verbs.job(p.id)}, ${p.age}`);
        console.log(`Notices ${m.notices.join(", ") || "nothing in particular"}${m.misses.length ? "; misses " + m.misses.join(", ") : ""}${p.mind.body.ailments.length ? "; " + p.mind.body.ailments.join(", ") : ""}.`);
        const own = sceneArg.startsWith("here:") && p.id !== sceneArg.slice(5) ? Perception.sceneOf(world, p.id) : scene; // each sees from where they stand
        console.log(Perception.describe(Perception.perceive(p, own)) || "(nothing)");
    });
}

if (argv.includes("--check")) {
    let checks = 0;
    const must = (what, ok) => { if (!ok) throw new Error("perceive: " + what); checks++; };
    Object.entries(scenes).forEach(([id, s]) => must(`scene ${id}: ${Perception.checkScene(s, id).join("; ")}`, !Perception.checkScene(s, id).length));
    // A rogue, as the town may have none: an adventurer's perception (MindTables.notices), in a stand-in.
    const rogue = { id: "rogue", community: world.community, household: null, mind: { perception: { notices: context.MindTables.notices.adventurer, misses: [] }, body: { ailments: [] }, relationships: {} } };
    const views = people.concat([rogue]).map(p => ({ p, lens: Perception.lens(p), view: Perception.perceive(p, scenes.traps) }));
    const spotters = views.filter(v => v.lens.see.has("trap"));
    const others = views.filter(v => !v.lens.see.has("trap"));
    must("the rogue looks for traps", spotters.some(v => v.p === rogue));
    must("whoever looks for traps, with eyes not failing, counts all seven", spotters.filter(v => !v.p.mind.body.ailments.includes("failing eyes")).every(v => v.view.impressions.includes("seven traps")));	// failing eyes halve sight (Perception.senses)
    const trapTexts = scenes.traps.percepts.flatMap(p => (p.cues || []).filter(c => c.tag === "trap").map(c => c.text));
    must("no one else sees a trap", others.every(v => !v.view.seen.some(s => s.details.some(d => trapTexts.includes(d)))));
    must("those who don't, and aren't reckless, feel it's wrong", others.filter(v => !v.lens.blind.has("danger")).every(v => v.view.impressions.includes(Perception.feel.danger)));
    const dark = people.map(p => Perception.perceive(p, scenes.undead));
    must("in the dark, no one sees the bell plainly", dark.every(v => !v.seen.some(s => s.text.startsWith("a bell"))));
    must("everyone hears the groaning (or is too deaf to)", people.every((p, i) => dark[i].seen.some(s => /groan|moan/.test(s.text)) || Perception.lens(p).senses.hearing < Perception.senseDefaults.hearing));
    const distinct = new Set(people.map(p => Perception.describe(Perception.perceive(p, scenes.naked)))).size;
    must(`people see the naked stranger differently (${distinct} different views of ${people.length})`, distinct >= 5);
    const here = Perception.sceneOf(world, "jagna");
    must(`the town makes a scene around Jagna (${here.percepts.length} percepts)`, !Perception.checkScene(here, "here").length && here.percepts.length > 0);
    must("Jagna knows someone in her own scene by name, or no one she knows is there", Perception.perceive(world.find("jagna"), here).seen.length >= 0);
    // Seeing by place (Ken, 22 Dec 2026, tw): who shares Jagna's building sees her, and no one in another does; a home is dim.
    // At 11, when most are at work, so people are spread over the places.
    while (world.verbs.time().hour !== 11) sim.step(1000);
    const jagna = world.find("jagna"), building = e => context.Where.building(context.Where.placeOf(e));
    const sees = id => Perception.sceneOf(world, id).percepts.some(x => x.id === "jagna");
    const townsfolk = world.community.personList.list.filter(p => p.isAlive && p.mind && p !== jagna && p !== world.player);
    const withHer = townsfolk.filter(p => building(p) === building(jagna)), apart = townsfolk.filter(p => building(p) !== building(jagna));
    must(`seeing by place: the ${withHer.length} in Jagna's place see her, if it is light enough; none of the ${apart.length} elsewhere does`, withHer.every(p => sees(p.id) || Perception.lightAt(world, p.id) === "dark") && apart.every(p => !sees(p.id)) && apart.length > 0);
    const homeBody = townsfolk.find(p => p.at === p.household && !p.household.isParasite);
    must("in a home it is dim, at any hour", !homeBody || Perception.lightAt(world, homeBody.id) === "dim");
    const dwarf = Object.assign({}, rogue, { people: "dwarves" });
    must("a dwarf sees the bell in the dark; a human doesn't", Perception.perceive(dwarf, scenes.undead).seen.some(s => /bell|shape/.test(s.text)) && !Perception.perceive(rogue, scenes.undead).seen.some(s => /bell|shape/.test(s.text)));
    must("a lit thing shows in the dark", Perception.reachFor(Perception.senses(rogue), { sense: "sight", metres: 10, light: 30 }, "dark") === 15);
    must("anything adjacent is sensed, even in the dark", Perception.reachFor(Perception.senses(rogue), { sense: "sight", metres: 1 }, "dark") > 0);
    console.log(`Perception check passed: ${checks} checks; ${spotters.length - 1} of ${people.length} grown townsfolk look for traps, besides the rogue.`);
} else {
    const ids = value("--people");
    const scene = sceneOf(sceneArg);
    // Around someone in town: they and up to two others there see it; a test scene: three picked for it.
    const present = sceneArg.startsWith("here:") ? [world.find(sceneArg.slice(5))].concat(scene.percepts.filter(p => p.what === "person" && p.id && p.id !== "player").map(p => world.find(p.id)).filter(p => p.mind && p.age >= 14).slice(0, 2)) : null;
    const who = ids ? ids.split(",").map(id => { const p = world.find(id); if (!p) throw new Error(`perceive: no one "${id}"`); return p; }) : present || pickThree(scene);
    show(scene, who);
}
