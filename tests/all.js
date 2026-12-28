// Every test but the talk page's (tests/page/run.js, which needs Ocular), four at a time: each one's last line, or all it said if it failed.
//   node tests/all.js
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const { pool } = require("../tools/claude.js");

const ROOT = path.join(__dirname, ".."), NOT_TESTS = ["all.js", "bench.js", "voxText.js"]; // this, and what the tests share
const tests = [...fs.readdirSync(__dirname).filter(f => f.endsWith(".js") && !NOT_TESTS.includes(f)).map(f => [`tests/${f}`]), ["tests/verbs/run.js"], ["tests/page/watch.js"], ["qdl/tools/test.js"], ["wgl/tools/test.js"],
    ["qdl/tools/check.js", "--all", "--reads", "node ../vox/tools/abilities.js --check - --json"], ["tools/arch.js"], ["tools/ledger.js", "--check"], ["tools/gameCatalog.js", "--check"]];

pool(tests.map(args => () => new Promise(done => {
    const p = spawn(process.execPath, args, { cwd: ROOT }), began = Date.now();
    let out = "";
    p.stdout.on("data", d => { out += d; });
    p.stderr.on("data", d => { out += d; });
    p.on("close", code => {
        console.log(code ? `FAIL ${args[0]}\n${out.trim().split("\n").slice(-25).join("\n")}` : `ok   ${args[0].padEnd(24)} ${((Date.now() - began) / 1000).toFixed(0).padStart(3)} s  ${out.trim().split("\n").pop().slice(0, 150)}`);
        done(code);
    });
})), 4).then(codes => {
    const bad = codes.filter(c => c).length;
    console.log(`${codes.length} tests, ${bad ? `${bad} FAILED` : "all passed"}`);
    process.exitCode = bad ? 1 : 0;
});
