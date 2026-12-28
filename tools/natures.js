// vox's entity kinds, as community reads them to make one a person (Ken, 18 Dec 2026, "build natures"): vox holds the
// master table (vox/js/creatureKinds.js, a row a kind; memory: vox holds master tables), and community reads it, never
// a copy. A kind is a person community can make exactly when its row names a people (canonCore.js, a lineage of
// kind 'people'); the rest have no mind yet (vox's HANDOFF-entity-natures.md, Ken's a1-a3: ages, kin and marriage come
// from the people's canon, not vox).
//
//   const natures = require("./natures.js").read()   { kind: { is, diet, people (or null), sleeps, takes, mindless, incorporeal, blind, likes } }, every kind vox has
//   node tools/natures.js                            prints them
//
// vox prints them (vox/tools/natures.js, which keeps the list of vox's modules that load them), in a process of its own:
// vox loads into Node's own globals (vox/tools/voxload.js), which the sim never sees. About 1 s, once a process;
// tools/model.js gives the sim this as VoxNatures.
const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");

const VOX = path.resolve(__dirname, "..", "..", "vox");
const TOOL = path.join(VOX, "tools", "natures.js");

let read_ = null;
function read() {
    if (read_) return read_;
    if (!fs.existsSync(TOOL)) throw new Error(`natures: no ${TOOL}: vox is cloned beside community (setup.sh), and is it current?`);
    let text;
    try { text = execFileSync(process.execPath, [TOOL], { cwd: VOX, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); }
    catch (e) { throw new Error(`natures: vox's tools/natures.js failed: ${String(e.stderr || e.message).split("\n").filter(l => l && !/^\s+at /.test(l)).slice(0, 6).join(" | ")}`, { cause: e }); }
    read_ = JSON.parse(text);
    return read_;
}

if (require.main === module) {
    const n = read();
    for (const [k, r] of Object.entries(n)) console.log(`${k}: ${r.people ? "a person of the " + r.people : "no mind yet (" + r.is.join(", ") + ")"}; eats ${r.diet}; ${r.sleeps ? "sleeps" : "never sleeps"}`);
}

module.exports = { read };
