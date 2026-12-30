#!/usr/bin/env node
// The architecture rules (dev/CLAUDE.md, "Architecture"), as far as a machine can check them on community's code. About two seconds; run it
// after an edit, as jslint is. Exit 1 if anything is wrong.
//   node tools/arch.js
//   length    a code file over 500 lines says why at its top, on a line beginning "// Over 500 lines:"
//   list      sim/files.js names every file of the sim and its tables, and nothing that isn't there
//   circles   a file of that list uses only what the files before it give; no two files elsewhere need each other
//   layers    who may use whom, by folder (LAYERS)
//   missing   a file requires one that isn't there. Only what is named whole is seen, not a name put together as it runs
//   dead      a function nothing calls: its name appears nowhere in the code but where it is made. By name alone (X.name
//             for one put on an object by its name), so one that shares its name with something used isn't seen; a name used only as text built from pieces is named in CALLED_BY_NAME
//   copies    a table copied by hand from vox (data/canonCore.js) whose original has changed since it was read
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { ROOT, MODEL } = require("./model.js");
const acorn = require(path.join(process.env.HOME, ".local/share/devenv-tools/node_modules", "acorn")); // setup.sh installs it (dev/tools/package.json)

const FOLDERS = ["sim", "data", "talk", "game", "qdl", "wgl", "page", "tools", "tests", "names"];
// A folder's code may require only from these, itself aside. sim/ and data/ require nothing: tools/model.js loads them.
const LAYERS = { sim: [], data: [], qdl: [], wgl: [], page: [], names: [], talk: ["tools/asked.js"], game: ["talk", "tools", "qdl"], tools: ["game", "talk", "sim", "qdl"], tests: ["tools", "game", "talk", "sim", "qdl", "wgl", "../tools/tests/run.js", "../tools/tests/checks.js"] }; // dev/tools/tests: the shared test command
const CALLED_BY_NAME = ["afterLoad"]; // save.js calls it on whatever has one
const PROMISED = ["Canon.areasOff"]; // made for vox, which means to call it (vox/design.md, a hub's gates)

const wrong = [], say = (rule, text) => wrong.push(`${rule}: ${text}`);
const files = FOLDERS.flatMap(d => fs.readdirSync(path.join(ROOT, d), { recursive: true }).map(f => path.join(d, f))).filter(f => f.endsWith(".js"));
const text = Object.fromEntries(files.map(f => [f, fs.readFileSync(path.join(ROOT, f), "utf8")]));
const PAGES = ["index.html", "talk.html", "status.html", "progress.html", "qdl/try.html"], pages = PAGES.map(f => fs.readFileSync(path.join(ROOT, f), "utf8"));

// Each file read once: what it exports as a module of the sim's, the names it uses, the names it makes, and what it requires.
function walk(node, see, up = null) {
    if (!node || typeof node.type !== "string") return;
    see(node, up);
    for (const k of Object.keys(node)) {
        const v = node[k];
        if (Array.isArray(v)) v.forEach(x => x && typeof x === "object" && walk(x, see, node));
        else if (v && typeof v === "object" && k !== "loc") walk(v, see, node);
    }
}
const isFunction = n => n && /^(Arrow)?Function(Expression|Declaration)$/.test(n.type);
function read(file) {
    const ast = acorn.parse(text[file], { ecmaVersion: "latest", allowReturnOutsideFunction: true, allowHashBang: true, locations: true });
    const is = { gives: [], globals: new Set(), members: {}, makes: [], names: {}, requires: [] };
    const made = (name, line, of = null) => is.makes.push({ name, line, of });
    const uses = name => { is.names[name] = (is.names[name] || 0) + 1; };
    walk(ast, (n, up) => {
        if (n.type === "Identifier") {
            uses(n.name);
            const property = up && (up.type === "MemberExpression" && up.property === n && !up.computed || (up.type === "Property" || up.type === "MethodDefinition" || up.type === "PropertyDefinition") && up.key === n && !up.shorthand);
            if (!property) is.globals.add(n.name);
        }
        if (n.type === "Literal" && typeof n.value === "string" || n.type === "TemplateElement") String(n.type === "Literal" ? n.value : n.value.cooked).split(/[^\w$]+/).forEach(w => w && uses(w)); // a name in text may be how it is called
        if (n.type === "FunctionDeclaration") made(n.id.name, n.loc.start.line);
        if (n.type === "MethodDefinition" && n.kind !== "constructor" && !n.computed) made(n.key.name, n.loc.start.line);
        if (n.type === "VariableDeclarator" && isFunction(n.init) && n.id.type === "Identifier") made(n.id.name, n.loc.start.line);
        if (n.type === "AssignmentExpression" && isFunction(n.right) && n.left.type === "MemberExpression" && !n.left.computed) made(n.left.property.name, n.loc.start.line, n.left.object.type === "Identifier" && /^[A-Z]/.test(n.left.object.name) ? n.left.object.name : null);
        const last = x => x && (x.type === "Identifier" ? x.name : x.type === "MemberExpression" && !x.computed ? x.property.name : null), member = (of, name) => { is.members[`${of}.${name}`] = (is.members[`${of}.${name}`] || 0) + 1; };
        if (n.type === "MemberExpression" && !n.computed && last(n.object)) member(last(n.object), n.property.name);
        if (n.type === "VariableDeclarator" && n.id.type === "ObjectPattern" && last(n.init)) n.id.properties.forEach(p => p.key && member(last(n.init), p.key.name)); // const { alive } = VerbChecks
        if (n.type === "CallExpression" && n.callee.name === "require" && n.arguments[0].type === "Literal" && n.arguments[0].value.startsWith(".")) is.requires.push(path.relative(ROOT, path.resolve(ROOT, path.dirname(file), n.arguments[0].value)));
    });
    const add = ast.body.map(s => s.expression).find(x => x && x.type === "CallExpression" && x.callee.type === "MemberExpression" && x.callee.object.name === "Module");
    if (add) {
        const last = add.arguments[1].body.body.filter(s => s.type === "ReturnStatement").pop();
        if (last && last.argument && last.argument.type === "ObjectExpression") is.gives = last.argument.properties.map(p => p.key.name);
    }
    return is;
}
const code = Object.fromEntries(files.map(f => [f, read(f)]));

// length
for (const f of files) {
    const lines = text[f].trimEnd().split("\n");
    if (lines.length > 500 && !lines.slice(0, 12).some(l => l.trim().startsWith("// Over 500 lines:"))) say("length", `${f} has ${lines.length} lines, and doesn't say why`);
}
pages.forEach((p, i) => { if (p.trimEnd().split("\n").length > 500) say("length", `the page ${PAGES[i]} has over 500 lines`); });

// list
for (const f of MODEL) if (!code[f]) say("list", `sim/files.js names ${f}, which isn't there (a file is named whole, .js and all)`);
for (const f of files) if (/^(sim|data)\//.test(f) && f !== "sim/files.js" && !MODEL.includes(f)) say("list", `${f} isn't in sim/files.js, so nothing loads it`);

// circles, in the sim: a name some later file gives
const giver = {};
MODEL.forEach(f => code[f].gives.forEach(name => { if (giver[name]) say("list", `${f} and ${giver[name]} both give ${name}`); giver[name] = f; }));
MODEL.forEach((f, i) => {
    for (const name of code[f].globals) if (giver[name] && MODEL.indexOf(giver[name]) > i) say("circles", `${f} uses ${name}, of ${giver[name]}, which comes after it`);
});
// circles and layers, in what requires
const folder = f => f.split("/")[0];
for (const f of files) for (const to of code[f].requires) {
    if (!fs.existsSync(path.join(ROOT, to))) say("missing", `${f} requires ${to}, which isn't there (a file is named whole, .js and all)`);
    if (folder(to) !== folder(f) && !LAYERS[folder(f)].some(x => x === to || x === folder(to))) say("layers", `${f} requires ${to}`);
}
const done = new Set();
function visit(f, way) {
    if (way.includes(f)) return say("circles", [...way.slice(way.indexOf(f)), f].join(" requires "));
    if (done.has(f) || !code[f]) return; // no code of ours: a .json
    code[f].requires.forEach(to => visit(to, [...way, f]));
    done.add(f);
}
files.forEach(f => visit(f, []));

// dead: a name found only where it is made
const found = {}, times = {}, members = {};
for (const f of files) {
    for (const [name, n] of Object.entries(code[f].names)) found[name] = (found[name] || 0) + n;
    for (const [k, n] of Object.entries(code[f].members)) members[k] = (members[k] || 0) + n;
    code[f].makes.forEach(m => { times[m.name] = (times[m.name] || 0) + 1; });
}
for (const f of files) for (const { name, line, of } of code[f].makes) {
    if ((of ? members[`${of}.${name}`] > 1 : found[name] > times[name]) || CALLED_BY_NAME.includes(name) || PROMISED.includes(`${of}.${name}`) || pages.some(p => new RegExp(`\\b${name.replace(/\$/g, "\\$")}\\b`).test(p))) continue;
    say("dead", `${of ? `${of}.` : ""}${name}, ${f}:${line}`);
}
// a name a file gives that is only made and given: once where it is made, once or twice in what it returns
for (const f of MODEL) for (const name of code[f].gives) if (found[name] <= (new RegExp(`\\b${name}: *${name}\\b`).test(text[f]) ? 3 : 2) && !pages.some(p => p.includes(name))) say("dead", `${name}, which ${f} gives`);

// copies
const CORE = path.join(ROOT, "..", "vox", "guidance", "Core Canon.md"), stamp = text["data/canonCore.js"].match(/Read against Core Canon\.md as of ([0-9a-f]{16})/);
if (!stamp) say("copies", "data/canonCore.js doesn't say which Core Canon.md it was read against (\"Read against Core Canon.md as of <the first 16 of its sha256>\")");
else {
    const now = crypto.createHash("sha256").update(fs.readFileSync(CORE)).digest("hex").slice(0, 16);
    if (stamp[1] !== now) say("copies", `vox's Core Canon.md has changed since data/canonCore.js was read against it (${stamp[1]}, now ${now}): read it again, change what it changes, and write ${now} there`);
}

if (wrong.length) { console.log(wrong.join("\n")); console.log(`arch: ${wrong.length} things to put right`); process.exitCode = 1; }
else console.log(`arch: ${files.length} files, all as the rules say`);
