// Type-checks quests against the author's typed file (verbs.d.ts), with TypeScript in strict mode, in
// memory: the quests stay JavaScript, and TypeScript reads them as checked JS. Used by tools/quests.js
// (every quest, before playing) and tools/author.js (what a model wrote).
//   const { typecheck } = require("./typecheck.js");
//   typecheck({ "questData.js": text }, { wrap: [names] }) -> [{ file, line, message }], empty when
//   the types hold. wrap: files whose quests are set at the top level (Quest.Data.x = {...}, as a model
//   writes them, and tools/quests.js --load reads them). TypeScript takes a top-level assignment in
//   a JS file for a declaration, and then doesn't hold it to the quest's type; inside a function (as
//   questData.js's Module.add) it does. So those are checked inside one.
// TypeScript comes from the workspace's tools (setup.sh installs it into ~/.local/share/devenv-tools);
// it stays on 6, since 7 is a native build with no Android binary.
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const TOOLS = path.join(process.env.DEVENV_TOOLS || path.join(process.env.HOME, ".local/share/devenv-tools"), "node_modules");

let ts = null;
function typescript() {
    if (ts) return ts;
    const where = path.join(TOOLS, "typescript");
    if (!fs.existsSync(where)) throw new Error(`typecheck: TypeScript isn't installed at ${where}: run setup.sh (it installs the workspace's tools)`);
    ts = require(where);
    return ts;
}

// What a quest file assumes besides the verbs: the module wrapper questData.js uses.
const AMBIENT = "declare const Module: { add(name: string, fn: () => object): void };\n";

const WRAP_OPEN = "(() => {\n"; // one line, taken off the reported line numbers

function typecheck(files, { wrap = [] } = {}) {
    const ts = typescript();
    const memory = Object.assign({
        "/q/verbs.d.ts": fs.readFileSync(path.join(ROOT, "verbs.d.ts"), "utf8"),
        "/q/ambient.d.ts": AMBIENT
    }, ...Object.entries(files).map(([name, text]) => ({ [`/q/${name}`]: wrap.includes(name) ? WRAP_OPEN + text + "\n})();\n" : text })));
    const options = {
        strict: true, allowJs: true, checkJs: true, noEmit: true,
        target: ts.ScriptTarget.ES2022, lib: ["lib.es2022.d.ts"], types: []
    };
    const host = ts.createCompilerHost(options);
    const readFile = host.readFile.bind(host);
    const getSourceFile = host.getSourceFile.bind(host);
    host.fileExists = f => f in memory || fs.existsSync(f);
    host.readFile = f => f in memory ? memory[f] : readFile(f);
    host.getSourceFile = (f, lang) => f in memory ? ts.createSourceFile(f, memory[f], lang) : getSourceFile(f, lang);
    const program = ts.createProgram(Object.keys(memory), options, host);
    return ts.getPreEmitDiagnostics(program).map(d => {
        const message = ts.flattenDiagnosticMessageText(d.messageText, " ");
        if (!d.file) return { file: null, line: null, message };
        const { line } = d.file.getLineAndCharacterOfPosition(d.start);
        const file = d.file.fileName.replace("/q/", "");
        return { file, line: line + 1 - (wrap.includes(file) ? 1 : 0), message };
    });
}

module.exports = { typecheck };
