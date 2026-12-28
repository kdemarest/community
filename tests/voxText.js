// For the tests of what a quest or a foe brings of its own: vox's own reader of such a text, if it can read a creature; else a stand-in.
//   tested()   { reads, vox }: what reads one; and, when it is the stand-in, what vox said of a creature (null: vox's own is used)
const vox = require("../tools/vox.js");

// The names a text brings, and what each creature is like, one of vox's own by its name there run together. Of the rest, it sees only
// that a creature says how it looks: whether the lines are right, only vox can tell.
function standIn(text) {
    const bare = text.replace(/\/\/[^\n]*/g, ""), line = i => bare.slice(0, i).split("\n").length, wrong = (i, why) => ({ wrong: `line ${line(i)}: ${why}`, line: line(i) });
    const kinds = Object.keys(vox.natures()), is = { things: [], creatures: [], conditions: [], gives: [], like: {} };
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
    const real = vox.abilities('creature paleGar like gar { looks "a gar as pale as wax" }');
    return real.creatures ? { reads: vox.abilities, vox: null } : { reads: standIn, vox: real.wrong || JSON.stringify(real) };
}

module.exports = { tested };
