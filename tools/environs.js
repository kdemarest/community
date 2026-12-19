// What is around one, as vox furnishes its spaces (Ken, 18 Dec 2026: environs "must be drawn from vox's data, never
// guessed, and in community it needs to be a tiny stub"): vox holds the tables (vox/tools/purposes.js: every purpose's
// furnishing, which purpose a home is, each of community's dungeon kinds, traps), and community reads them, never a
// copy. context.js (Context.around) says them to the actor; nothing here is tracked: it is assumed, until vox conveys
// what is actually there.
//
//   const vox = require("./environs.js").read()   { purposes, names, venues, homes, dungeons, traps }, as vox prints them
//   node tools/environs.js                        prints the homes' rule and each dungeon's rooms
//
// vox prints them in a process of its own (vox loads into Node's own globals: vox/tools/voxload.js). About 1 s, once a
// process; tools/model.js gives the sim this as VoxPurposes.
const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");

const VOX = path.resolve(__dirname, "..", "..", "vox");
const TOOL = path.join(VOX, "tools", "purposes.js");

let read_ = null;
function read() {
    if (read_) return read_;
    if (!fs.existsSync(TOOL)) throw new Error(`environs: no ${TOOL}: vox is cloned beside community (setup.sh), and is it current?`);
    let text;
    try { text = execFileSync(process.execPath, [TOOL], { cwd: VOX, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); }
    catch (e) { throw new Error(`environs: vox's tools/purposes.js failed: ${String(e.stderr || e.message).split("\n").filter(l => l && !/^\s+at /.test(l)).slice(0, 6).join(" | ")}`, { cause: e }); }
    const j = JSON.parse(text);
    ["purposes", "names", "venues", "homes", "dungeons", "traps"].forEach(k => { if (!j[k]) throw new Error(`environs: vox's tools/purposes.js printed no ${k} (its shape changed: read its header, then this)`); });
    read_ = j;
    return read_;
}

if (require.main === module) {
    const j = read();
    console.log(`homes: ${j.homes.rule}`);
    for (const [id, d] of Object.entries(j.dungeons)) console.log(`${id}: ${Object.entries(d.purposes).map(([role, p]) => `${role} ${Object.keys(p).join("/")}`).join("; ")}${d.kinds ? `; creatures ${d.kinds.join(", ")}` : ""}${d.boss ? `; master ${d.boss}` : ""}`);
    console.log(`${Object.keys(j.purposes).length} purposes; traps: ${j.traps.where}`);
}

module.exports = { read };
