// The talk page: talk itself, a line at a time.
// One part of the page's test (tests/checks/page.js): check:page-talk.
const { js, until, must, drive, Q, FIRST, TAPPED, THIRD, TOPIC, journal, logOf } = require("./ocular.js");
// Talk itself: the list, a reply streamed, taps, broken answers, coming back, topics.
function talk() {
    must("the people are listed", js('document.querySelectorAll("#people button").length') > 3);
    must("no \"!\" inside a WebView (Ocular, as in Lens)", js('document.getElementById("lens").hidden && getComputedStyle(document.getElementById("lens")).display === "none"'));

    // A reply streams: the partial line is redrawn as it grows.
    js(`window.grew = 0; new MutationObserver(() => { if (partial) window.grew++; })
        .observe(document.getElementById("lines"), { childList: true, subtree: true }); document.querySelector("#people button").click(), 1`);
    until('taps && document.querySelector(".line.them:not(.old) .noun")');
    must(`the greeting streamed in (redrawn ${js("window.grew")} times as it came)`, js("window.grew") >= 3);
    must("they spoke first; the player said nothing to begin", js('!document.querySelector(".line.you") && document.querySelector(".line.them").innerText.includes("Good day to you")'));
    must("its names and their answers came", js('document.querySelectorAll(".line.them:not(.old) .noun:not([data-live])").length === 2 && Object.keys(taps).length === 2'));
    until('document.getElementById("cost").innerText.includes("now true")');
    must("what it said was kept, and shown", js('document.getElementById("cost").innerText').includes(`${FIRST}: now true`));
    // What's around (talk/around.js): what the AI playing them is told is around them, then everything.
    // Who they are at the left, what's around and how they stand at the right; what's around, in a box over the page, read whole (Ken, 27 Dec 2026).
    const at = js('(() => { const r = id => document.getElementById(id).getBoundingClientRect(), [n, j, e, a] = ["name", "job", "aroundbtn", "attitude"].map(r); return { left: n.left < 30 && j.left < 30 && j.top >= n.bottom - 1, right: e.left > n.left + 60 && a.left >= e.right - 1 && a.right <= innerWidth - 15, number: document.getElementById("attitude").innerText.trim() }; })()');
    must(`their name and work at the left; the eye, the face and its number at the right (${JSON.stringify(at)})`, at.left && at.right && /^(0|[+−][1-5])$/.test(at.number));
    js('document.getElementById("aroundbtn").click(), 1');
    until('document.getElementById("aroundbox").open && document.querySelector("#around [data-all]")');
    const room = js('(() => { const a = document.getElementById("around"); return { shown: a.clientHeight, all: a.scrollHeight }; })()');
    const box = js('(() => { const b = document.getElementById("aroundbox").getBoundingClientRect(); return { top: b.top, bottom: innerHeight - b.bottom, left: b.left }; })()');
    must(`none of it is cut off (${room.shown} px for ${room.all}), and there is outside to tap (${JSON.stringify(box)})`, room.shown >= room.all - 1 && box.top >= 10 && box.bottom >= 10 && box.left >= 10);
    if (process.env.PAGE_SHOT) drive("shot", process.env.PAGE_SHOT + "-around.png");
    must("What's around shows what is around them, as the AI is told it", js('document.getElementById("around").innerText').length > 40 && !js('document.getElementById("around").innerText').includes("How to play"));
    js('document.querySelector("#around [data-all]").click(), 1');
    until('document.getElementById("around").textContent.includes("How to play")');
    must("and everything: every part of their context", js('document.getElementById("around").textContent.includes("Remember, you are ") && document.querySelectorAll("#around h4").length >= 13'));
    js('document.getElementById("around").click(), 1');
    must("a tap inside it leaves it open", js('document.getElementById("aroundbox").open'));
    js('document.getElementById("aroundx").click(), 1');
    must("its x closes it", !js('document.getElementById("aroundbox").open'));
    js('document.getElementById("aroundbtn").click(), 1');
    until('document.getElementById("aroundbox").open');
    drive("tap", "8", "300");
    until('!document.getElementById("aroundbox").open');
    must("and so does a tap outside it", js('document.getElementById("talk").classList.contains("on") && talk.length') > 0);

    // A tap: the answer at once, in the same moment as the tap; then the answers for its own names.
    js(`(() => { window.tappedAt = Date.now(); window.answeredAt = null;
        new MutationObserver((m, o) => { const you = document.querySelector(".line.you:not(.old)"); if (you && you.innerText === ${Q(TAPPED)}) { window.answeredAt = Date.now(); o.disconnect(); } })
            .observe(document.getElementById("lines"), { childList: true, subtree: true });
        document.querySelector(".line.them:not(.old) .noun").click(); return 1; })()`);
    until("window.answeredAt", 5);
    const shown = js('[document.querySelector(".line.you:not(.old)").innerText, document.querySelector(".line.them:not(.old)").innerText, window.answeredAt - window.tappedAt]');
    must(`a tap says just the name ("${shown[0]}") and is answered at once (${shown[2]} ms)`, shown[0] === TAPPED && shown[1].startsWith(`nods ${TAPPED}, yes`) && shown[2] < 100);
    until('taps && document.querySelector(".line.them:not(.old) .noun")');
    must("then its own names became tappable", js('document.querySelector(".line.them:not(.old) .noun").dataset.key') === THIRD);

    // Tapped while the reply is still coming: it waits, with a spinner after a second, then is answered.
    js('document.getElementById("input").value = "tap early, slowly", document.getElementById("form").requestSubmit(), 1');
    until('partial && document.querySelector(".line.them:not(.old) .noun")');
    must("a name in a reply still streaming is tappable", js(`(() => { window.spunAt = null; const t = Date.now();
        new MutationObserver((m, o) => { if (document.querySelector(".noun.spin")) { window.spunAt = Date.now() - t; o.disconnect(); } })
            .observe(document.getElementById("lines"), { childList: true, subtree: true, attributes: true });
        document.querySelector(".line.them:not(.old) .noun").click(); return partial !== undefined; })()`));
    until("window.spunAt", 10);
    must(`after a second's wait, a spinner shows on it (at ${js("window.spunAt")} ms)`, js("window.spunAt") >= 1000);
    until(`!document.querySelector(".noun.spin") && document.querySelector(".line.you:not(.old)").innerText === ${Q(TAPPED)}`, 30);
    must("then its answer shows, and the spinner is gone", js('document.querySelector(".line.them:not(.old)").innerText').startsWith(`nods ${TAPPED}, yes`));
    until('document.querySelector(".line.them:not(.old) .noun") && taps');

    // A name with a page the speaker didn't brace is marked by the server, and a tap on it is said live.
    js('document.getElementById("input").value = "Tell me of Viviu", document.getElementById("form").requestSubmit(), 1');
    until('taps && document.querySelector(".line.them:not(.old) .noun[data-live]")');
    must("a name with a page, unbraced, is marked tappable, with no answer written", js('(() => { const n = document.querySelector(".line.them:not(.old) .noun[data-live]"); return n.dataset.key === "Viviu" && !(n.dataset.key in taps); })()'));
    js('document.querySelector(".line.them:not(.old) .noun[data-live]").click(), 1');
    until('document.querySelector(".line.you:not(.old)").innerText === "Viviu" && partial === undefined && taps && document.querySelector(".line.them:not(.old)").innerText.includes("You said \\"Viviu\\"")');
    must("its tap was said live, and answered", true);

    // Typed: broken answers are retried; a failure shows.
    js('document.getElementById("input").value = "break the answers", document.getElementById("form").requestSubmit(), 1');
    until('document.querySelector(".line.you:not(.old)") && document.querySelector(".line.you:not(.old)").innerText === "break the answers" && taps && document.querySelector(".line.them:not(.old) .noun")');
    must("answers that came back broken were retried, and work", js('document.querySelectorAll(".line.them:not(.old) .noun:not([data-live])").length') === 2 && !js('!!document.querySelector(".line.error")'));
    js('document.getElementById("input").value = "fail now", document.getElementById("form").requestSubmit(), 1');
    until('document.querySelector(".line.error")');
    must("a failure is shown loudly", js('document.querySelector(".line.error").innerText').includes("fake actor: failing"));

    // Come back to: they speak first again, knowing how long it has been, and the talk before is kept (Ken, 13 Dec
    // 2026: "player should never have to say hello").
    const lines = js("talk.length");
    js('document.getElementById("bye").click(), document.querySelector("#people button").click(), 1');
    until(`partial === undefined && taps && talk.length === ${lines + 1}`);
    must("come back to, they greet the player first, knowing it has been only minutes, the talk before kept", js(`talk[talk.length - 1].who === "them" && talk[talk.length - 1].text.includes("Back again, after only minutes") && talk[${lines - 1}].who !== undefined`));

    // Topics: a quest's topic, said in passing, is heard, and the Topics list offers it; a tap asks after it.
    js('document.getElementById("topics").click(), 1');
    until(`!document.getElementById("topiclist").hidden && [...document.querySelectorAll("#topiclist [data-topic]")].some(b => b.dataset.topic === ${Q(TOPIC)})`);
    must(`a quest's topic heard in passing ("${TOPIC}") is in the Topics list`, true);
    js(`[...document.querySelectorAll("#topiclist [data-topic]")].find(b => b.dataset.topic === ${Q(TOPIC)}).click(), 1`);
    until(`document.querySelector(".line.you:not(.old)").innerText === ${Q("What about " + TOPIC + "?")} && partial === undefined`);
    must("and tapped, it is asked after", true);

    // All of it logged as it went (Ken, 26 Dec 2026), the failure too.
    js('document.getElementById("input").value = "/note the log", document.getElementById("form").requestSubmit(), 1');
    until('/Noted/.test(document.getElementById("cost").innerText)');
    const log = logOf(journal()), kinds = [...new Set(log.map(l => l.kind))];
    must(`the talk is logged as it goes: ${log.length} lines (${kinds.join(", ")})`, ["greeting", "say", "tap", "bye", "failed"].every(k => kinds.includes(k)) && log.every(l => l.at && l.play && l.person && l.name) &&
        log.find(l => l.kind === "tap").said === TAPPED && log.some(l => l.said === "break the answers" && l.answer) && /failing/.test(log.find(l => l.said === "fail now").error));
}

module.exports = talk;
