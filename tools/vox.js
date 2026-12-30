// What community asks of vox, the game (cloned beside it): the one place it is asked. Each is one of vox's own tools, run in a process of
// its own, since vox loads into Node's own globals (vox/tools/voxload.js); about a second each. vox holds the master tables, and community
// never keeps a copy of one. Only in Node: tools/model.js gives the sim natures and purposes, as VoxNatures and VoxPurposes.
//   natures()      its kinds of creature (vox/tools/natures.js): { kind: { is, diet, people (or null), sleeps, takes, mindless,
//                  incorporeal, blind, likes } }. A kind is someone community can make a person of exactly when it names a people
//   purposes()     how it furnishes its spaces (vox/tools/purposes.js): { purposes, names, venues, homes, dungeons, traps }
//   itemKinds()    its kinds of thing (vox/tools/itemKinds.js): [{ id, name, brief, carried, stands, use }]
//                  each of these is asked once a process, and kept
//   abilities(text)   what a quest, or a foe of a town's story, brings into the game of its own (plan-abilities.md; plan-new-creatures.md), a
//                  text in vox's form, as vox reads it (vox/tools/abilities.js): { things, creatures, conditions, gives: [{ name, lasts }],
//                  like: { name: a kind of vox's } }, or { wrong, line }. Until vox can make a creature, its answer has no creatures, and
//                  no like ("vox needs.md", 28 Dec 2026)
//   abilitiesForm()   what such a text may say, as vox prints it for whoever writes one; null while vox can't make a creature
//   tables()       its modules as they are, loaded into this process, for the one tool that writes a page of what they hold (tools/gameCatalog.js):
//                  { CreatureKinds, Tactics, BlockType... }, whatever they export. Never changed, and never in a process that plays the game
//   reader()       its reader of a data file, JSON with // comments (vox/js/data.js): read(text, whose), loud for a name said twice. For the list of tests (tests/list.js)
//   constant(file, name)   a number one of its files keeps to itself, read from that file's own line
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const VOX = path.resolve(__dirname, "..", "..", "vox");

// One of vox's tools, run: what it printed. ok: whether a failing exit is an answer all the same (one that says what is wrong with a text).
function run(tool, args = [], { input = "", exits = [0] } = {}) {
    const file = path.join(VOX, "tools", tool);
    if (!fs.existsSync(file)) throw new Error(`vox: no ${file}: vox is cloned beside community (setup.sh), and is it current?`);
    const r = spawnSync(process.execPath, [file, ...args], { cwd: VOX, input, encoding: "utf8", maxBuffer: 1 << 26 });
    if (r.error || !exits.includes(r.status) || !r.stdout.trim()) throw new Error(`vox: vox's tools/${tool} failed: ${String(r.stderr || r.error || `it printed nothing, and exited ${r.status}`).split("\n").filter(l => l && !/^\s+at /.test(l)).slice(0, 6).join(" | ")}`);
    return r.stdout;
}
function json(tool, args, opts) {
    const text = run(tool, args, opts);
    try { return JSON.parse(text); } catch (e) { throw new Error(`vox: vox's tools/${tool} printed no JSON: ${text.slice(0, 200)}`, { cause: e }); }
}
const kept = {}; // a tool -> what it printed, once checked
function table(tool, problem) {
    if (kept[tool]) return kept[tool];
    const j = json(tool), why = problem(j);
    if (why) throw new Error(`vox: vox's tools/${tool} printed ${why} (its shape changed: read its header, then tools/vox.js)`);
    return kept[tool] = j;
}

module.exports = {
    natures: () => table("natures.js", j => Object.keys(j).length ? null : "no kinds"),
    purposes: () => table("purposes.js", j => { const none = ["purposes", "names", "venues", "homes", "dungeons", "traps"].filter(k => !j[k]); return none.length ? `no ${none.join(", ")}` : null; }),
    itemKinds: () => table("itemKinds.js", j => Array.isArray(j) && j.length && j.every(k => ["id", "name", "brief", "use"].every(f => typeof k[f] === "string")) ? null : "no list of { id, name, brief, carried, stands, use }"),
    abilities(text) {
        const a = json("abilities.js", ["--check", "-", "--json"], { input: text, exits: [0, 1] }); // it exits 1 for a text that is wrong, having said so
        return a.is || a;
    },
    tables() {
        const tool = f => path.join(VOX, "tools", f);
        if (!fs.existsSync(tool("voxload.js"))) throw new Error(`vox: no ${tool("voxload.js")}: vox is cloned beside community (setup.sh), and is it current?`);
        return kept.tables = kept.tables || require(tool("voxload.js"))(require(tool("files.js")).through("commands")); // the last file of its that needs no page
    },
    reader: () => require(path.join(VOX, "tools", "files.js")).reader(),
    constant(file, name) {
        const full = path.join(VOX, "js", `${file}.js`), m = fs.readFileSync(full, "utf8").match(new RegExp(`\\b${name} = (\\d+(?:\\.\\d+)?)\\b`));
        if (!m) throw new Error(`vox: ${full} has no line that says ${name} = <a number>: it moved, or was renamed (asked by tools/gameCatalog.js)`);
        return Number(m[1]);
    },
    abilitiesForm: () => json("abilities.js", ["--json"]).creatures ? run("abilities.js").trim() : null
};
