#!/usr/bin/env node
// Tries every verb there is (sim/verbs.js) on seed 42's town: what each does, each refusal, an actor's rules, the log, and save and load.
// The parts run one after another on the same town.
//   check:verbs; the parts are in tests/verbs/
const fs = require("fs");
const path = require("path");
const context = require("../../tools/model.js").load();
const { Item, Move, Sim, Staging, VerbRefused, Verbs, Where } = context;

const PARTS = ["things", "places", "people", "lives", "reports"];
const sim = new Sim({ population: 30, clockRate: 1.0, seed: 42, story: false }), world = sim.world;
sim.step(1000); // the first minute: before it, everyone stands at the middle of town

let checks = 0;
const check = (what, ok) => { if (!ok) throw new Error(`verbs: ${what}`); checks++; };
// A refusal: it throws VerbRefused, whose reason must say this.
function refuses(what, fn, says) {
    let err = null;
    try { fn(); } catch (e) { err = e; }
    if (!(err instanceof VerbRefused)) throw new Error(`verbs: ${what}: expected a refusal, got ${err ? err.stack : "none"}`);
    check(`${what}: the refusal "${err.reason}" doesn't say "${says}"`, err.reason.includes(says));
}
const homeArea = world.homeArea;
// What no verb does, or not so directly: the player stands where someone is, or comes to an Area at once (Sim.travel takes its hours).
const standBy = id => Where.standBy(world, world.player, world.find(id));
function come(id) { world.lastArea = world.currentArea; Move.person(world.player, { area: id }); Staging.enter(world, id); }
// Of this test's own: an Area with no one in it, a door, and a room to walk to.
world.areaHash.drownedChapel = { id: "drownedChapel", name: "the drowned chapel", kind: "crypt", from: null, shows: null, card: null, settlement: null, light: null };
const door = Object.assign(new Item("cellarDoor"), { area: homeArea, isOpen: true });
world.itemList.push(door);
world.verbs.makeSpot("upperRoom", homeArea, "a room over the shop", world.venueList.list[0].id);

const roles = { gv: { role: "game" }, test: { role: "test" }, pv: { role: "actor", person: "player" }, jv: { role: "actor", person: "jagna" } };
const town = { context, sim, world, w: world.verbs, check, refuses, standBy, come, settlement: world.settlement, homeArea, ...Object.fromEntries(Object.entries(roles).map(([k, caller]) => [k, world.verbsFor(caller)])) };
for (const part of PARTS) require(`../verbs/${part}.js`)(town);

// Every verb is tried here (Ken, 15 Dec 2026: "do we have a micro test for each verb?"): each is called in one of the parts.
const text = PARTS.map(p => fs.readFileSync(path.join(__dirname, "..", "verbs", `${p}.js`), "utf8")).join("\n"), untried = Object.keys(Verbs.hash).filter(id => !new RegExp(`\\.${id}\\(`).test(text));
check(`every verb is tried; not: ${untried.join(", ")}`, !untried.length);
console.log(`verbs: ${checks} checks on ${Object.keys(Verbs.hash).length} verbs, all passed`);
