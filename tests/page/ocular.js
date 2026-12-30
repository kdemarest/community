// What the parts of the page's test share: one part's own server (tools/serve.js --fake, on a port of its own) and its own hidden page in
// Ocular, driven by lens/drive.js; the parts are run by tests/checks/page.js, each in a process of its own.
//   js(expr)          evaluated in the page; until(expr, seconds): waited for; click(selector); drive(...): lens/drive.js, as it is
//   must("what", ok)  a check: one that fails ends the part
//   FIRST, TAPPED, THIRD, TOPIC   the places and the topic the stand-in AIs name (tools/fakeModels.js); TAPPED, as it is said
//   linesOf(file), journal(), logOf(notesFile)   the journal, whose address a /note shows, and the log of every talk beside it
//   folder()          the server's own: its saved games, and notes/
//   whole(part, f)    the part run: its server and page opened, f, no console errors, and both closed
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { names } = require("../../tools/fakeModels.js");

const DEV = path.join(__dirname, "..", "..", "..");
const PORTS = { talk: 8092, menu: 8094, acts: 8095, quest: 8097 }; // 8093 is vox's, 8096 vox's check:join's
const part = process.argv[2], PORT = PORTS[part], PAGE = `community-page-${part}`, env = { ...process.env, OCULAR_PAGE: PAGE };
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: "utf8", env, cwd: DEV, timeout: 120000, ...opts });
const drive = (...args) => run("node", ["lens/drive.js", ...args]);
const js = expr => JSON.parse(drive("js", expr));
const until = (expr, seconds = 30) => drive("wait", expr, String(seconds));
const click = sel => js(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
let checks = 0;
const must = (what, ok) => { if (!ok) throw new Error(`page, ${part}: ${what}`); checks++; console.log("ok   " + what); };
const linesOf = file => fs.readFileSync(file, "utf8").trim().split("\n").map(l => JSON.parse(l));

function whole(f) {
    const serve = args => run("node", [path.join(__dirname, "..", "..", "tools", "serve.js"), ...args, "--port", String(PORT)]);
    const address = `http://localhost:${PORT}/${part === "quest" ? "bori/" : ""}talk.html`; // a quest's game is under its own
    try {
        serve(["stop"]);
        serve(["start", "--fake"]);
        run("runOcular", [], { stdio: "ignore" });
        drive("open", address);
        js("localStorage.clear(), 1");
        drive("open", address);
        until('document.querySelectorAll("#people button").length > 3');
        f();
        const errors = drive("console", "--level", "error,warning");
        if (!/nothing new/.test(errors)) console.log(errors);
        must("no console errors or warnings", /nothing new/.test(errors));
        console.log(`${part}: ${checks} checks, all passed`);
    } finally {
        run("runOcular", ["stop", PAGE], { stdio: "ignore" });
        serve(["stop"]);
    }
}

module.exports = { PORTS, PORT, drive, js, until, click, must, whole, linesOf, Q: JSON.stringify,
    FIRST: names.first, TAPPED: names.cap(names.first), THIRD: names.third, TOPIC: names.topic,
    folder: () => path.join(os.tmpdir(), `community-fake-${JSON.parse(fs.readFileSync(path.join(os.homedir(), ".cache", "community", `serve-${PORT}.pid`), "utf8")).pid}`), // the server's own: its saves, and notes/
    journal: () => js('document.getElementById("cost").innerText').match(/(\/\S+notes\.jsonl)/)[1],
    logOf: notesFile => linesOf(path.join(path.dirname(notesFile), "talks.jsonl")) };
