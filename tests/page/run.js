#!/usr/bin/env node
// Checks talk.html end to end in Ocular, against the stand-in AIs, spending nothing: the page and its server as they run. Four parts at
// once, about two minutes in all, each a game of its own with its own server and its own hidden page, both closed after, pass or fail.
//   node tests/page/run.js                         all four
//   node tests/page/run.js talk|menu|acts|quest    one of them; PAGE_SHOT=<file's beginning> keeps pictures of some
const { spawn } = require("child_process");
const { PORTS, whole } = require("./ocular.js");

const part = process.argv[2];
if (part && !PORTS[part]) throw new Error(`page: no part "${part}" (there are ${Object.keys(PORTS).join(", ")})`);

// All of them at once, each a process of its own; what each printed is shown whole when it ends.
async function all() {
    const ended = await Promise.all(Object.keys(PORTS).map(name => new Promise((ok, no) => {
        const child = spawn(process.execPath, [__filename, name], { stdio: ["ignore", "pipe", "pipe"] });
        let out = "";
        child.stdout.on("data", d => out += d);
        child.stderr.on("data", d => out += d);
        child.on("error", no);
        child.on("close", code => { console.log(`== ${name}\n${out.trim()}`); ok({ name, code }); });
    })));
    const failed = ended.filter(e => e.code !== 0).map(e => e.name);
    console.log(failed.length ? `page: ${failed.join(", ")} FAILED` : "page: all passed");
    if (failed.length) process.exitCode = 1;
}
if (part) whole(require(`./${part}.js`)); else all();
