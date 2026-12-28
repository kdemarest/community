#!/usr/bin/env node
// The world language's own tests: node wgl/tools/test.js (a few seconds)
"use strict";
const L = require("./load.js"), { Wgl } = L.language();
let bad = 0, n = 0;
const ok = (is, what) => { n++; if (!is) { bad++; console.log(`FAILED: ${what}`); } };
const refuses = (f, re, what) => { try { f(); ok(false, `${what}: not refused`); } catch (e) { ok(re.test(e.message), `${what}: refused with "${e.message}"`); } };

(async () => {
    // Read
    const west = Wgl.read(L.places().westTunnel);
    ok(west.area.rooms.length === 2 && west.area.rooms[1].which === "climax" && west.area.says[0].items.length === 5, "westTunnel read");
    ok(JSON.stringify(west.area.rooms[1].says.find(p => p.key === "holds").items[0]) === '{"what":"beast","how":["asleep"],"where":{"by":"in","what":"pool"},"text":null}', "an item's how and where");
    ok(west.creatures.beast.text.split("\n").findIndex(l => l.includes("hp 8")) === L.places().westTunnel.split("\n").findIndex(l => l.includes("hp 8")), "a creature's lines are where they are in the file");
    refuses(() => Wgl.read("area a like cave {\n  rooms: easy, climax\n"), /never closed/, "an open brace");
    refuses(() => Wgl.read("area a like cave {\n  climax { }\n  climax { }\n}"), /line 3: the climax is described twice/, "a room twice");
    refuses(() => Wgl.read("area a like cave\nthing a like bow"), /line 2: a is named twice/, "a name twice");
    refuses(() => Wgl.read("creature a like goblin"), /no area/, "no area");
    ok(Wgl.read('area a like cave { from: "x // y, z" } // gone').area.says[0].items[0].text === "x // y, z", "a // and a comma in quotes");

    // Checked, with vox's own words
    const vox = L.vox(), words = vox.WglWords.all();
    const wrong = (text, cast) => Wgl.check(Wgl.read(text), words, cast).map(w => `${w.line}: ${w.why}`).join("\n");
    for (const [name, text] of Object.entries(L.places())) ok(wrong(text) === "", `${name}: ${wrong(text)}`);
    const has = (re, text, what, cast) => ok(re.test(wrong(text, cast)), `${what}: "${wrong(text, cast)}"`);
    has(/2: the last room, and only it, is the climax/, "area a like cave {\n  rooms: easy, hard\n}", "no climax");
    has(/3: room 4 of 2/, "area a like cave {\n  rooms: easy, climax\n  room 4 { size: large }\n}", "a room past the last");
    has(/2: b is nowhere/, "area a like cave\ncreature b like goblin", "someone nowhere");
    has(/b is in two places/, "area a like cave {\n  rooms: easy, climax\n  room 1 { holds: b }\n  climax { holds: b }\n}\ncreature b like goblin", "someone twice");
    has(/an area has no "mood"/, "area a like cave { mood: eerie }", "a word it hasn't");
    has(/light can't be "eerie"/, "area a like cave { light: eerie }", "a value it hasn't");
    has(/no creature "bear"/, "area a like cave {\n  climax { holds: b }\n}\ncreature b like bear", "a creature vox hasn't");
    has(/the quest needs beast/, "area a like cave", "one of the quest's, missing", ["beast"]);

    // The door
    const door = require("../door.js")({ words, places: { a: "area a like cave { mood: eerie }", b: L.places().goldMine } }), asks = area => ({ game: "wgl-draft", asks: [{ verb: "place", args: { area } }] });
    ok(JSON.stringify(door.ask(asks("b")).answers[0]) === JSON.stringify(Wgl.read(L.places().goldMine)), "a place goes through whole");
    refuses(() => door.ask(asks("a")), /isn't sent: line 1/, "a wrong place isn't sent");
    refuses(() => door.ask(asks("c")), /no place "c"/, "no such place");
    refuses(() => door.ask({ ...asks("b"), game: "other" }), /for game other/, "another game's call");

    // Made: the same each time, and nothing of vox's own changed
    const log = console.log, before = JSON.stringify([vox.Purposes.table, vox.StoryPlans]), mine = Wgl.read(L.places().sunHalls);
    console.log = () => {};
    const one = vox.WglMake.make(mine), two = vox.WglMake.make(mine);
    console.log = log;
    ok(one.seed === two.seed && JSON.stringify(one.account) === JSON.stringify(two.account) && JSON.stringify(one.comp.spaces.map(s => s.box)) === JSON.stringify(two.comp.spaces.map(s => s.box)), "made twice, the same");
    ok(JSON.stringify([vox.Purposes.table, vox.StoryPlans]) === before, "vox's own tables as they were");
    ok(one.account.every(a => a.line > 0 && ["built", "partly", "missed", "cannot", "no words"].includes(a.is)), "each line accounted for");
    ok(one.account.some(a => /ceiling: high/.test(a.say) && a.is === "built"), "a high ceiling built");
    console.log(`${n - bad} of ${n} passed`);
    process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e.stack); process.exit(1); });
