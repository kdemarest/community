#!/usr/bin/env node
// Checks talk.html end to end in Ocular, against the fake models (tools/fakeModels.js), spending nothing: the
// two-part apps' way (AiTasks two-part-apps, design.md), the page and its host as they run, only the models stood
// in for. It starts its own server (tools/serve.js --fake, port 8092) beside the real one, drives a hidden Ocular
// page, and closes both after, pass or fail.
//   node tools/talkcheck.js
// What it checks: the list of people; a reply that streams in; its names tappable once their answers come; a tap
// answered at once, then the next answers; a tap before its answer came, waiting with a spinner; what was kept, shown; answers retried when they come back broken; a
// failure shown loudly; a conversation picked up again, its names said live; no console errors.
const { execFileSync } = require("child_process");
const path = require("path");

const DEV = path.join(__dirname, "..", "..");
const PORT = 8092;
const PAGE = "community-talkcheck";
const env = Object.assign({}, process.env, { OCULAR_PAGE: PAGE });
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, Object.assign({ encoding: "utf8", env, cwd: DEV, timeout: 120000 }, opts));
const drive = (...args) => run("node", ["lens/drive.js", ...args]);
const js = expr => JSON.parse(drive("js", expr));
const until = (expr, seconds = 30) => drive("wait", expr, String(seconds));
let checks = 0;
const must = (what, ok) => { if (!ok) throw new Error("talkcheck: " + what); checks++; console.log("ok   " + what); };

const serve = args => run("node", [path.join(__dirname, "serve.js"), ...args, "--port", String(PORT)]);
try {
    serve(["stop"]);
    serve(["start", "--fake"]);
    run("runOcular", [], { stdio: "ignore" });
    drive("open", `http://localhost:${PORT}/talk.html`);
    js("localStorage.clear(), 1");
    drive("open", `http://localhost:${PORT}/talk.html`);
    until('document.querySelectorAll("#people button").length > 3');
    must("the people are listed", js('document.querySelectorAll("#people button").length') > 3);
    must("no \"!\" inside a WebView (Ocular, as in Lens)", js('document.getElementById("lens").hidden && getComputedStyle(document.getElementById("lens")).display === "none"'));

    // A reply streams: the partial line is redrawn as it grows.
    js(`window.grew = 0; new MutationObserver(() => { if (partial) window.grew++; })
        .observe(document.getElementById("lines"), { childList: true, subtree: true }); document.querySelector("#people button").click(), 1`);
    until('taps && document.querySelector(".line.them:not(.old) .noun")');
    must(`the greeting streamed in (redrawn ${js("window.grew")} times as it came)`, js("window.grew") >= 3);
    must("its names and their answers came", js('document.querySelectorAll(".line.them:not(.old) .noun").length === 2 && Object.keys(taps).length === 2'));
    until('document.getElementById("cost").innerText.includes("now true")');
    must("what it said was kept, and shown", js('document.getElementById("cost").innerText').includes("the Landing: now true"));

    // A tap: the answer at once, in the same moment as the tap; then the answers for its own names.
    js(`(() => { window.tappedAt = Date.now(); window.answeredAt = null;
        new MutationObserver((m, o) => { const you = document.querySelector(".line.you:not(.old)"); if (you && you.innerText === "The Landing") { window.answeredAt = Date.now(); o.disconnect(); } })
            .observe(document.getElementById("lines"), { childList: true, subtree: true });
        document.querySelector(".line.them:not(.old) .noun").click(); return 1; })()`);
    until("window.answeredAt", 5);
    const shown = js('[document.querySelector(".line.you:not(.old)").innerText, document.querySelector(".line.them:not(.old)").innerText, window.answeredAt - window.tappedAt]');
    must(`a tap says just the name ("${shown[0]}") and is answered at once (${shown[2]} ms)`, shown[0] === "The Landing" && shown[1].startsWith("nods The Landing, yes") && shown[2] < 100);
    until('taps && document.querySelector(".line.them:not(.old) .noun")');
    must("then its own names became tappable", js('document.querySelector(".line.them:not(.old) .noun").dataset.key') === "the Waiting Post");

    // Tapped while the reply is still coming: it waits, with a spinner after a second, then is answered.
    js('document.getElementById("input").value = "tap early", document.getElementById("form").requestSubmit(), 1');
    until('partial && document.querySelector(".line.them:not(.old) .noun")');
    must("a name in a reply still streaming is tappable", js(`(() => { window.spunAt = null; const t = Date.now();
        new MutationObserver((m, o) => { if (document.querySelector(".noun.spin")) { window.spunAt = Date.now() - t; o.disconnect(); } })
            .observe(document.getElementById("lines"), { childList: true, subtree: true, attributes: true });
        document.querySelector(".line.them:not(.old) .noun").click(); return partial !== undefined; })()`));
    until("window.spunAt", 10);
    must(`after a second's wait, a spinner shows on it (at ${js("window.spunAt")} ms)`, js("window.spunAt") >= 1000);
    until('!document.querySelector(".noun.spin") && document.querySelector(".line.you:not(.old)").innerText === "The Landing"');
    must("then its answer shows, and the spinner is gone", js('document.querySelector(".line.them:not(.old)").innerText').startsWith("nods The Landing, yes"));
    until('document.querySelector(".line.them:not(.old) .noun") && taps');

    // Typed: broken answers are retried; a failure shows.
    js('document.getElementById("input").value = "break the answers", document.getElementById("form").requestSubmit(), 1');
    until('document.querySelector(".line.you:not(.old)") && document.querySelector(".line.you:not(.old)").innerText === "break the answers" && taps && document.querySelector(".line.them:not(.old) .noun")');
    must("answers that came back broken were retried, and work", js('document.querySelectorAll(".line.them:not(.old) .noun").length') === 2 && !js('!!document.querySelector(".line.error")'));
    js('document.getElementById("input").value = "fail now", document.getElementById("form").requestSubmit(), 1');
    until('document.querySelector(".line.error")');
    must("a failure is shown loudly", js('document.querySelector(".line.error").innerText').includes("fake actor: failing"));

    // Picked up again: no answers kept from before, so a tap is said live, and streams.
    js('document.getElementById("bye").click(), document.querySelector("#people button").click(), 1');
    must("a conversation picked up again has its names, with no answers kept from before", js('document.querySelectorAll(".line.them:not(.old) .noun").length > 0 && taps === null && resumed'));
    js('document.querySelector(".line.them:not(.old) .noun").click(), 1');
    until('document.querySelector(".line.you:not(.old)").innerText === "The Landing" && partial === undefined && document.querySelector(".line.them:not(.old)").innerText.includes("You said \\"The Landing\\"")');
    must("its tap was said live, and answered", true);

    const errors = drive("console", "--level", "error,warning");
    must("no console errors or warnings", /nothing new/.test(errors));
    console.log(`Talk check passed: ${checks} checks.`);
} finally {
    run("runOcular", ["stop", PAGE], { stdio: "ignore" });
    serve(["stop"]);
}
