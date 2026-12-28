#!/usr/bin/env node
// Writes "Game Catalog.md", what the game can do, for whoever writes a quest (Ken, 28 Dec 2026). vox's tables are the home of its creatures,
// traps, liquids, blocks, things, tactics, conditions, abilities and rooms, and community's of what befalls a town and what people do in talk: this
// takes them from there, and writes nowhere but the page. The words they don't have are in tools/gameCatalogWords.js, a row for a row; the page's
// own, with a {{slot}} for each part made here, in tools/gameCatalog.page.md. Never edit the page: change those, or vox, and run this again.
//   node tools/gameCatalog.js [--out <file>]           writes the page (community's own folder, if none is said), and says its size
//   node tools/gameCatalog.js [--out <file>] --check   whether the page there is what this would write; exit 1 if not
// It stops, naming what: a row with no words, or words with no row; a slot nothing fills; a word no quest writer should read (REFUSED).
const fs = require("fs");
const path = require("path");
const { load, ROOT } = require("./model.js");
const vox = require("./vox.js");
const words = require("./gameCatalogWords.js");
const { ACTS } = require("../talk/acts.js");

const V = vox.tables(), Sim = load({ production: true });
const REFUSED = [/\bthe player\b/i, /\bthe traveller\b/i, /skyrim/i, /\blargos?\b/i, /\bundefined\b/, /\bNaN\b/, /\bjs\//];
const LATER = "°";

const isWord = s => typeof s === "string";
const upper = s => s[0].toUpperCase() + s.slice(1);
const a = s => /^(rubble|webs)$/.test(s) ? s : `${/^[aeiou]/.test(s) ? "an" : "a"} ${s}`;
const stop = s => /[.!?]$/.test(s) ? s : `${s}.`;
const both = list => list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
const said = s => words.says.reduce((t, [from, to]) => t.replace(from, to), s);
// A line of ours whose last mark is *: not in the game yet.
const later = s => s.endsWith("*") ? { text: s.slice(0, -1), mark: LATER } : { text: s, mark: "" };
const sentences = list => list.filter(Boolean).map(s => upper(stop(s))).join(" ");
// Ours and vox's, row for row: every key of has is one of ours, and every one of ours is there.
function same(what, ours, has) {
    const none = has.filter(k => !ours.includes(k)), gone = ours.filter(k => !has.includes(k)), twice = ours.filter((k, i) => ours.indexOf(k) !== i);
    if (none.length || gone.length || twice.length) throw new Error(`gameCatalog: ${what}:${none.length ? ` no words for ${none.join(", ")};` : ""}${gone.length ? ` words for ${gone.join(", ")}, which vox hasn't;` : ""}${twice.length ? ` ${twice.join(", ")} twice;` : ""} put it right in tools/gameCatalogWords.js`);
}
const word = (table, key, what) => { if (!isWord(table[key])) throw new Error(`gameCatalog: no words for the ${what} ${key} (tools/gameCatalogWords.js)`); return table[key]; };

// Entries, numbered through the page's section: next("cr") is cr1, then cr2.
const count = {};
const next = letters => `${letters}${count[letters] = (count[letters] || 0) + 1}`;
const entry = (letters, name, text, mark = "") => `- **${next(letters)}. ${upper(name)}${mark}.** ${text}`.trimEnd();

// ---- tactics: each told once, under what it is about
const told = new Set();
function tacticsOf(...about) {
    return V.Tactics.filter(t => about.includes(t.about)).map((t, i) => {
        told.add(t.id);
        const why = words.tacticsNotYet[t.id];
        return `  - ${String.fromCharCode(97 + i)}. ${t.text}${why ? ` (${upper(why)}${LATER}.)` : ""}`;
    });
}

// ---- creatures
const kinds = Object.keys(V.CreatureKinds).filter(k => !V.CreatureKinds[k].played);
const byGroup = groups => Object.values(groups).flatMap(g => Object.keys(g));
same("creatures", byGroup(words.creatures), kinds.filter(k => !V.CreatureKinds[k].placeholder));
same("stand-ins", byGroup(words.standIns), kinds.filter(k => V.CreatureKinds[k].placeholder));
const temper = r => r.folk ? "Fights only if a quarrel turns to blows." : r.hostile ? "Attacks on sight." : r.beast ? "Fights only when cornered or hurt." : r.flock ? "Hunts whoever its scout finds." : "Leaves people be until it is angered.";
const climbs = k => (V.CreatureKinds[k].abilities || []).filter(x => x.stat === "climbs").flatMap(x => x.value);
function facts(k) {
    const r = V.CreatureKinds[k], hp = V.hpOf(k), up = climbs(k), dark = Math.max(r.dark, r.life || 0);
    const senses = [r.blind && !r.life ? "is blind" : null, r.life ? `is blind, and feels life ${r.life} blocks off, through walls` : null, r.hear >= 1.5 ? "hears keenly" : null, !dark && !r.blind ? "sees nothing in the dark" : null, r.incorporeal ? "drifts through walls and doors" : null].filter(Boolean);
    const moves = [r.flies && !r.incorporeal ? "flies" : null, r.habitat === "water" ? "lives in water only" : r.swims || r.glides ? "swims" : null, up.includes("anything") ? "climbs anything" : up.length ? "climbs ladders and vines" : null, r.hands ? "opens doors" : null, r.speed && r.speed <= 0.7 ? "is slow" : null].filter(Boolean);
    return sentences([
        hp === V.hpOf("goblin") ? null : `${hp} health`,
        r.attack === V.CreatureKinds.goblin.attack ? null : word(words.blows, r.attack, "blow"), // the page says what a plain blow is, once
        temper(r),
        ...senses,
        moves.length ? both(moves) : null,
        r.likes ? `Drawn to ${both(r.likes)}` : null,
        r.preys.length ? `Hunts ${both(r.preys.map(p => ({ vermin: "rats and spiders", amphibian: "frogs", herbivore: "slugs, sheep and whatever eats plants", fowl: "chickens", people: "people" })[p] || p))}` : null,
        r.sleep && r.sleep.asleep >= r.sleep.awake ? `Asleep ${r.sleep.asleep} hours in every ${r.sleep.asleep + r.sleep.awake}` : null,
        r.carries ? `Half of them hold ${both([...new Set(r.carries.things.map(t => t.names.length > 1 ? "a tool" : t.names[0]))]).replace(" and ", " or ")}` : null,
        r.leaves ? `Dead, it is ${r.leaves.name}` : null,
        r.folk ? null : word(words.burning, r.onFire, "burning")
    ]);
}
// What a creature's own blow or wound sets off. Only the one shape its table uses today.
function ownDeed(x) {
    if (x.trigger !== "strikes" || !x.effect.gives || Object.keys(x.effect).length > 1) throw new Error(`gameCatalog: no words for a creature's ability ${JSON.stringify(x)}: add them to ownDeed`);
    return `its bite gives ${x.effect.gives}${x.chance ? `, ${Math.round(x.chance * 100)} times in 100` : ""}`;
}
const creatures = () => Object.entries(words.creatures).flatMap(([group, rows]) => ["", `**${group}**`, ...Object.keys(rows).flatMap(k => {
    if (!V.CreatureKinds[k].abilities || !V.CreatureKinds[k].abilities.some(x => x.trigger)) return [entry("cr", k, `${rows[k]} ${facts(k)}`), ...tacticsOf(k)];
    return [entry("cr", k, `${rows[k]} ${facts(k)} ${sentences(V.CreatureKinds[k].abilities.filter(x => x.trigger).map(ownDeed))}`), ...tacticsOf(k)];
})]).join("\n");
function standIns() {
    return Object.entries(words.standIns).flatMap(([group, rows]) => ["", `**${group}**`, ...Object.keys(rows).map(k => {
        const r = V.CreatureKinds[k], tall = [].concat(r.scale || 1).reduce((a, b) => Math.max(a, b)), size = tall >= 1.5 ? "big, " : tall <= 0.6 ? "small, " : "";
        return entry("cr", k, `${upper(size + word(words.shapes, r.shape, "shape"))}; ${word(words.hurts, V.blowOf(k).type, "damage type")}${r.hostile ? "" : "; calm"}. Meant to be: ${rows[k]}.`);
    })]).join("\n");
}
const kindTactics = () => Object.entries(words.tacticGroups).flatMap(([about, name]) => { const list = tacticsOf(about); if (!list.length) throw new Error(`gameCatalog: no tactic is about ${about} (vox's js/tactics.js)`); return [entry("wk", name, "").trimEnd(), ...list]; }).join("\n");
// What PLAYER can deal with what lies about, and the damage types nothing found does.
function deals() {
    const has = new Set([...Object.values(V.Weapons), ...Object.values(V.Hurled)].map(w => w.type).filter(Boolean).concat("burn", "corrode")); // fire and salt harm by what they put on one
    const list = t => both(t.map(x => V.DamageWords[x]));
    return `What PLAYER finds lying about does the harm of ${list(V.DamageTypes.filter(t => has.has(t)))}. Nothing found does the harm of ${list(V.DamageTypes.filter(t => !has.has(t) && !["bite", "claw", "suffocate"].includes(t)))}: a quest's own thing can.`;
}

// ---- traps, liquids, blocks
same("traps", Object.keys(words.traps), Object.keys(V.TrapKinds));
const things = list => both(list.map(t => t.count > 1 ? `${t.count} ${t.name}s` : a(t.name)));
const traps = () => Object.keys(words.traps).flatMap(k => [entry("tr", k, `${words.traps[k]} Taken apart, it gives ${things(V.TrapKinds[k].yields)}.`), ...tacticsOf(k)]).join("\n");
const blocks = Object.keys(V.BlockType).filter(id => typeof V.BlockType[id] === "object" && V.BlockType[id].id), B = V.BlockType;
const plain = id => id.toLowerCase().replace(/_/g, " ");
const fluids = blocks.filter(id => B[id].isFluid);
same("liquids", [...Object.keys(words.liquids), ...Object.keys(words.sameLiquid)], fluids);
const soaks = { damp: "leaves PLAYER damp", oiled: "leaves PLAYER soaked in oil", pitched: "leaves PLAYER covered in pitch" };
function liquids() {
    return Object.keys(words.liquids).flatMap(id => {
        const b = B[id], lit = Object.keys(words.sameLiquid).find(k => words.sameLiquid[k] === id && B[k].fire), { text, mark } = later(words.liquids[id]), gives = (b.abilities || []).map(a => a.effect.gives);
        const does = sentences([
            gives.length ? `Chest deep, it ${both(gives.map(g => word(soaks, g, "soaking")))}` : null,
            b.washes ? "It washes off oil, pitch and salt, and puts out fire" : null,
            b.muffles ? "Whoever is under it hears little and is hardly heard" : null,
            b.hides ? "Whoever is under it can't be seen" : null,
            b.floats ? "Rocks and spears float on it" : null,
            b.fills ? `It fills an empty flask` : null,
            b.burnable ? `Lit, with air over it, it burns with a steady flame, lights the room, and spreads across the pool. Touching it costs ${B[lit].fire.hurt} health` : null
        ]);
        return [entry("li", id === "WATER" ? "Water" : plain(id), `${text} ${does}`, mark), ...(id === "WATER" ? tacticsOf("water") : id === "PITCH" ? [] : id === "NAPHTHA" ? tacticsOf("oil") : [])];
    }).join("\n");
}
const gas = () => tacticsOf("marsh gas").join("\n");
const takesApart = () => tacticsOf("traps").join("\n");
function digging() {
    const groups = {};
    blocks.filter(id => B[id].digs).forEach(id => { const d = B[id].digs, k = JSON.stringify(d); (groups[k] = groups[k] || { d, ids: [] }).ids.push(plain(id)); });
    const list = Object.values(groups);
    same("what is dug", Object.keys(words.digging), list.map(g => g.ids[0]));
    return Object.keys(words.digging).map(first => {
        const { d, ids } = list.find(g => g.ids[0] === first), tools = both(Object.keys(d.tools)).replace(" and ", " or ");
        return entry("bl", words.digging[first], `${d.strikes === 1 ? "One strike" : `${d.strikes} strikes`} of a ${tools}. ${d.yields ? `Gives ${/salt|ore/.test(d.yields) ? "" : "a "}${d.yields}` : "Gives nothing"}.${ids.length > 1 ? ` (${ids.join(", ")})` : ""}`);
    }).join("\n");
}
// The blocks anyone climbs. A PIECE_ is part of a furnishing (a balcony's railing): the page says those.
const climbed = () => [...new Set(blocks.filter(id => (B[id].climbable || B[id].climbIn) && !id.startsWith("PIECE_")).map(id => plain(id).replace(/ (left|right|front|back)$/, "")))].join(", ");
const breaks = as => { const b = blocks.map(id => B[id].breaks).find(x => x && x.as === as); if (!b) throw new Error(`gameCatalog: no block of vox's breaks as ${as}`); return b.hp; };
const loot = () => [...new Set(Object.values(V.HolderKinds))].map(h => ({ name: h.name, names: [...new Set(JSON.stringify([h.loot, h.itself || null]).match(/"name":"[^"]+"/g) || [])].map(s => s.slice(8, -1)).filter(n => n !== h.name) }))
    .filter((h, i, all) => h.names.length && all.findIndex(x => x.name === h.name) === i).map(h => `${a(h.name)}: ${h.names.join(", ")}`).join("; ");
function furnishings() {
    const by = {};
    Object.values(V.TownPieces).filter(p => p.what).forEach(p => { const k = p.affords && p.affords[0] ? p.affords[0] : "look at"; (by[k] = by[k] || []).push(p.what[0]); }); // many are only to look at
    return Object.entries(by).map(([k, names]) => `to ${k}: ${names.join(", ")}`).join("; ");
}

// ---- things
const items = Object.keys(V.ItemKinds), golden = items.filter(k => k.startsWith("golden ")), stands = items.filter(k => V.ItemKinds[k].stands && !V.ItemKinds[k].carried);
same("things", byGroup(words.things), items.filter(k => !golden.includes(k) && !stands.includes(k)));
const carried = () => Object.entries(words.things).flatMap(([group, rows]) => ["", `**${group}**`, ...Object.keys(rows).map(k => {
    const { text, mark } = later(rows[k]), i = V.ItemKinds[k];
    return entry("th", k, sentences([said(i.brief), i.abilities ? V.Ability.words(i.abilities, "thing") : null, text]), mark);
})]).join("\n");
const treasures = () => golden.map(k => `${k.slice(7)} (${V.Ability.words(V.ItemKinds[k].abilities, "thing")})`).join("; ");
const built = () => Object.keys(V.Buildables).join(", ");
const signs = () => both(stands.filter(k => !V.Buildables[k]).map(a));

// ---- what lasts, and what a quest can write
same("conditions", Object.keys(words.conditions), Object.keys(V.Conditions));
const lasts = c => c.for === null ? "As long as its cause says." : c.for === Infinity ? "" : c.for >= 60 ? `${c.for / 60} minute${c.for === 60 ? "" : "s"}.` : `${c.for} seconds.`;
const conditions = () => Object.keys(words.conditions).map(n => entry("pw", n, sentences([words.conditions[n], lasts(V.Conditions[n]), V.Conditions[n].abilities ? V.Ability.words(V.Conditions[n].abilities, "lasting") : null]).trim())).join("\n");
same("abilities (its Stats)", Object.keys(words.stats), Object.keys(V.Stats));
const stats = () => Object.values(words.stats).join("; ");
const triggers = () => Object.values(V.Triggers).map(t => t.when.replace("; not again till it has healed past that", "").replace("; on a thing's line with no while, that thing is", ", or is")).join("; ");
const damage = () => V.DamageTypes.map(t => `${t} (${V.DamageWords[t]})`).join(", ");

// ---- places
const purposes = V.Purposes.table, dungeonRooms = Object.keys(purposes).filter(k => purposes[k].tags.includes("dungeon")), props = vox.purposes().names;
same("rooms", Object.keys(words.rooms), dungeonRooms.filter(k => !purposes[k].what));
const isIn = k => Object.keys(V.StoryPlans).filter(t => Object.values(V.StoryPlans[t].purposes).some(p => p[k]));
const callsPlan = t => V.StoryPlans[t].called.replace(/^the /, "").toLowerCase();
function rooms() {
    return Object.keys(words.rooms).map(k => {
        const p = purposes[k], dress = p.dress || {}, room = p.room || {}, has = [...(room.want || []), ...(room.defining || [])].filter(f => ["pool", "chasm", "columns", "dais", "niches"].includes(f));
        return entry("rm", k, sentences([`${upper(words.rooms[k])}${isIn(k).length ? ` (${isIn(k).map(callsPlan).join(", ")})` : ""}`, `${[...has, ...Object.keys(dress.props || {}).map(x => props[x])].join(", ")}`, dress.kinds ? `Lives there: ${[...new Set(dress.kinds)].join(", ")}` : null]));
    }).join("\n");
}
const sideRooms = () => dungeonRooms.filter(k => purposes[k].what).map(k => `${k} (${said(purposes[k].what)})`).join("; ");
function dungeons() {
    return Object.keys(V.StoryPlans).filter(t => t !== "mines").map(t => {
        const s = V.StoryPlans[t], d = V.DressThemes[t], roomsOf = Object.keys(s.purposes.climax);
        return entry("pl", s.called.replace(/^the /, ""), sentences([`Lives there: ${[...new Set([...d.kinds, ...(d.swimmers ? d.swimmers.kinds : [])])].join(", ")}`, `Last room: ${a(roomsOf[0])}, with the ${d.boss.replace(/^the /, "")}`, `Barred by: ${s.locks.map(l => `${a(l.lock)} (${l.key})`).join(", ")}`, s.flood ? `${s.flood.chance} in 100 are partly flooded` : null, s.builders !== "human" ? `${upper(s.builders)} work` : null]));
    }).join("\n");
}
function mines() {
    const { MineStates, Dwellers, MineKinds } = V.MineParts;
    return `Dug for ${both(Object.keys(MineKinds))}, on two to four levels. ${Object.keys(MineStates).map(m => `${upper(m)}: ${both(Object.keys(Dwellers[MineStates[m].dwellers].kinds))}`).join(". ")}.`;
}
function hubs() {
    const all = V.Community.LargoKinds, ours = Sim.Canon.hubKinds;
    same("hubs (community's data/canonShapes.js)", Object.keys(ours), Object.keys(all));
    return Object.keys(ours).map(k => entry("pl", (all[k].built ? V.LargoShapes[k].called : all[k].placeholder.called).replace(/^the /, ""), `${upper(ours[k].text)}. Opens onto: ${ours[k].letsOnto.join(", ")}.`, all[k].built ? "" : LATER)).join("\n");
}
const settings = () => both(Object.values(V.ArterySettings).map(s => s.called));
const otherPlaces = () => Object.values(V.Community.PlaceholderKinds).map(k => k.called).join(", ");
const townPlaces = tag => Object.keys(purposes).filter(k => purposes[k].tags.includes("town") && purposes[k].tags.includes(tag) && !(tag === "outdoors" && purposes[k].stall)).map(k => said(purposes[k].what)).join("; ");

// ---- people (community's own tables)
function befalls(scope) {
    const it = { name: "someone", otherName: "someone else", place: "a place", settlement: "the town", thing: "something" };
    return Object.values(Sim.HappeningKinds).filter(k => k.scope === scope).map(k => k.text(it)).join("; ");
}
same("what people do in talk (talk/acts.js)", Object.keys(words.inTalk), Object.keys(ACTS.you));
const inTalk = () => Object.values(words.inTalk).join("; ");

// ---- the page
const SLOTS = {
    creatures, standIns, kindTactics, deals, traps, takesApart, liquids, gas, digging, climbed, loot, furnishings, carried, treasures, built, signs, conditions, stats, triggers, damage, rooms, sideRooms, dungeons, mines, hubs, settings, otherPlaces, inTalk,
    ...Object.fromEntries(["home", "shop", "public", "lodging", "outdoors"].map(t => [`town:${t}`, () => townPlaces(t)])),
    ...Object.fromEntries(["person", "place", "settlement"].map(s => [`befalls:${s}`, () => befalls(s)])),
    ...Object.fromEntries(["door", "container", "furniture"].map(s => [`breaks:${s}`, () => breaks(s)])),
    "n:health": () => V.hpOf("player"), "n:theirs": () => V.hpOf("goblin"), "n:club": () => V.Weapons.club.damage, "n:hammer": () => V.Weapons["war hammer"].damage,
    "n:leap": () => vox.constant("verb_jump", "LeapReach"), "n:throw": () => vox.constant("flight", "ThrowReach"), "n:breath": () => vox.constant("entity", "AirFor")
};
function page() {
    const used = new Set(), filled = fs.readFileSync(path.join(__dirname, "gameCatalog.page.md"), "utf8").replace(/\{\{([^}]+)\}\}|^- \*\*(\w\w)#\./gm, (all, name, letters) => {
        if (letters) return `- **${next(letters)}.`;
        if (!SLOTS[name]) throw new Error(`gameCatalog: tools/gameCatalog.page.md asks for {{${name}}}, which nothing fills (SLOTS)`);
        used.add(name);
        return String(SLOTS[name]()).trim();
    }).replace(/^( *- \*\*[^*]*\.\*\* )([a-z])/gm, (all, head, first) => head + first.toUpperCase());
    const unused = Object.keys(SLOTS).filter(s => !used.has(s)), untold = V.Tactics.filter(t => !told.has(t.id));
    if (unused.length) throw new Error(`gameCatalog: tools/gameCatalog.page.md never uses ${unused.join(", ")}`);
    if (untold.length) throw new Error(`gameCatalog: tactics told nowhere on the page: ${untold.map(t => `${t.id} (about ${t.about})`).join(", ")}`);
    filled.split("\n").forEach((l, i) => REFUSED.forEach(r => { if (r.test(l)) throw new Error(`gameCatalog: line ${i + 1} of the page says ${l.match(r)[0]}: ${l.slice(0, 160)}`); }));
    return filled;
}

const args = process.argv.slice(2), at = args.indexOf("--out"), out = at < 0 ? path.join(ROOT, "Game Catalog.md") : path.resolve(args[at + 1] || "");
if (args.some((a, i) => !["--out", "--check"].includes(a) && i !== at + 1) || at >= 0 && !/\.md$/.test(out)) throw new Error("usage: node tools/gameCatalog.js [--out <file>.md] [--check]");
const text = page();
if (args.includes("--check")) {
    const fresh = fs.existsSync(out) && fs.readFileSync(out, "utf8") === text;
    console.log(fresh ? `${out}: as this would write it` : `${out}: not what this would write now: run node tools/gameCatalog.js again`);
    if (!fresh) process.exitCode = 1;
} else {
    fs.writeFileSync(out, text);
    console.log(`${out}: ${Buffer.byteLength(text)} bytes, ${text.split(/\s+/).length} words, ${Object.values(count).reduce((a, b) => a + b, 0)} entries (${Object.entries(count).map(([k, n]) => `${k} ${n}`).join(", ")}), ${told.size} tactics`);
}
