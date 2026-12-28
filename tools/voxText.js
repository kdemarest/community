// What a quest, or a foe of a town's story, brings into the game of its own is a text in vox's form: abilities, things,
// creatures and conditions (plan-abilities.md; plan-new-creatures.md). Only vox knows the form, so vox reads it, by its own
// tool (vox/tools/abilities.js), in a process of its own, about a second each time.
//   reads(text)   what it brings: { things, creatures, conditions, gives: [{ name, lasts }], like: { name: a kind of vox's } },
//                 or { wrong, line }. Until vox can make a creature, its answer has no creatures, and no like
//                 ("vox needs.md", 28 Dec 2026)
//   form()        what a text may say, as vox prints it for whoever writes one; or null while vox can't make a creature
//   tested()      for the checks here: { reads, vox }: vox's own reader if it can read a creature; else a stand-in for it,
//                 and vox, what vox said of one (null: its own is used)
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const TOOL = path.resolve(__dirname, "..", "..", "vox", "tools", "abilities.js");
function run(args, input = "") {
    if (!fs.existsSync(TOOL)) throw new Error(`voxText: no ${TOOL}, which reads what a quest brings of its own: vox is cloned beside community (setup.sh), and is it current?`);
    return spawnSync(process.execPath, [TOOL, ...args], { input, encoding: "utf8" });
}
const failed = r => new Error(`voxText: vox's tools/abilities.js failed: ${String(r.stderr || r.error || r.stdout).split("\n").filter(l => l && !/^\s+at /.test(l)).slice(0, 6).join(" | ")}`);
function json(r) { try { return JSON.parse(r.stdout); } catch (e) { throw Object.assign(failed(r), { cause: e }); } }

function reads(text) {
    const a = json(run(["--check", "-", "--json"], text)); // it exits 1 for a text that is wrong, having said so
    return a.is || a;
}
function form() {
    if (!json(run(["--json"])).creatures) return null;
    const r = run([]);
    if (r.status !== 0 || !r.stdout.trim()) throw failed(r);
    return r.stdout.trim();
}

// The names a text brings, and what each creature is like, one of vox's own by its name there run together. Of the rest, it sees only
// that a creature says how it looks: whether the lines are right, only vox can tell.
function standIn(text) {
    const bare = text.replace(/\/\/[^\n]*/g, ""), line = i => bare.slice(0, i).split("\n").length, wrong = (i, why) => ({ wrong: `line ${line(i)}: ${why}`, line: line(i) });
    const kinds = Object.keys(require("./natures.js").read()), is = { things: [], creatures: [], conditions: [], gives: [], like: {} };
    for (const m of bare.matchAll(/\b(thing|creature|condition|gives)\s+(\w+)(?:\s+like\s+(\w+))?\s*\{([^}]*)/g)) {
        const [, sort, name, like, says] = m;
        if (sort === "gives") { is.gives.push({ name, lasts: null }); continue; }
        is[`${sort}s`].push(name);
        if (sort !== "creature") continue;
        is.like[name] = kinds.find(k => k.replace(/ (.)/g, (_, c) => c.toUpperCase()) === like);
        if (!is.like[name]) return wrong(m.index, `no creature "${like}"`);
        if (!/\blooks "[^"\n]+"/.test(says)) return wrong(m.index, `${name} doesn't say how it looks: looks "..."`);
    }
    return is;
}
function tested() {
    const real = reads('creature paleGar like gar { looks "a gar as pale as wax" }');
    return real.creatures ? { reads, vox: null } : { reads: standIn, vox: real.wrong || JSON.stringify(real) };
}

module.exports = { reads, form, tested };
