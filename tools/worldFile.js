// Reads and writes canonWorld.js, the world of this game, as data: without loading the model, so a world
// of an older shape can still be read and mended (tools/world.js writes it whole; tools/kit.js adds kits).
//   node tools/worldFile.js    its pages to read (world/), written again from it as it stands
const fs = require("fs");
const path = require("path");
const { ROOT } = require("./model.js");
const { writePages } = require("./worldPages.js");

const OVER = "// Over 500 lines: a world, as data."; // its first note, as tools/arch.js asks of a long file
const FILE = path.join(ROOT, "data", "canonWorld.js");

// The world and the comment lines above it (who wrote it, when).
function readWorld() {
    if (!fs.existsSync(FILE)) throw new Error(`worldFile: no ${FILE}: node tools/world.js writes it`);
    const text = fs.readFileSync(FILE, "utf8");
    const m = text.match(/\n((?:\/\/[^\n]*\n)*)Canon\.World = ([\s\S]*?);\n\nlet errors/);
    if (!m) throw new Error(`worldFile: ${FILE} isn't as tools/world.js writes it (comments, then "Canon.World = {...};", then its check)`);
    return { world: JSON.parse(m[2]), notes: m[1].split("\n").filter(x => x && x !== OVER) };
}

// notes: the comment lines, each beginning "// ".
function writeWorld(world, notes) {
    const text = [
        "Module.add('canonWorld',function() {",
        "",
        OVER,
        ...notes,
        "Canon.World = " + JSON.stringify(world, null, "\t") + ";",
        "",
        "let errors = Canon.validateWorld(Canon.World);",
        "if( errors.length ) throw new Error( 'The world (canonWorld.js) has errors; if canon.js\\'s shape has changed since it was written, node tools/world.js writes it anew:\\n  '+errors.join('\\n  ') );",
        "",
        "return {};",
        "",
        "});",
        ""
    ].join("\n");
    fs.writeFileSync(FILE, text);
    writePages(world);	// the world as pages to read, in world/, never stale
    return text.length;
}

module.exports = { readWorld, writeWorld };

if (require.main === module) console.log(`worldFile: wrote ${writePages(readWorld().world)} pages to world/`);
