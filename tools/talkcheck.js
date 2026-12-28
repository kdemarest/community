#!/usr/bin/env node
// Checks talk.html end to end in Ocular, against the fake models (tools/fakeModels.js), spending nothing: the
// two-part apps' way (AiTasks two-part-apps, design.md), the page and its host as they run, only the models stood
// in for. It runs in four parts at once, about two minutes in all: talk, menu, acts and quest, each a game of its own:
// its own server (tools/serve.js --fake, ports 8092, 8094, 8095 and 8096) beside the real one, and its own hidden Ocular page,
// both closed after, pass or fail.
//   node tools/talkcheck.js                         all four
//   node tools/talkcheck.js talk|menu|acts|quest    one of them
// What it checks: the list of people; a reply that streams in; its names tappable once their answers come; a tap
// answered at once, then the next answers; a tap before its answer came, waiting with a spinner; what was kept, shown; answers retried when they come back broken; a
// failure shown loudly; a name with a page the speaker didn't brace, marked and said live; a conversation picked up
// again, its names said live; a live quest judged in talk with no retry; the traveller's menu (travel, a fight, a
// Legacy; Find showing only what someone has said where it is, then a thing found and one bought); trade; a
// quest of the quest language, tapped from start to end in its fixed words, with no model called for them, and another that gives a
// gift by its name (the black well); no console errors.
const { execFileSync, spawn } = require("child_process");
const path = require("path");

const DEV = path.join(__dirname, "..", "..");
const PORTS = { talk: 8092, menu: 8094, acts: 8095, quest: 8096 };
const ADDRESS = { quest: "bori/talk.html" }; // the part's page, where it isn't talk.html: a game of its own (tools/serve.js)
const PART = process.argv[2] || null; // null: all of them
if (PART && !PORTS[PART]) throw new Error(`talkcheck: no part "${PART}" (there are ${Object.keys(PORTS).join(", ")})`);
const PORT = PORTS[PART];
const PAGE = `community-talkcheck-${PART}`;
const env = Object.assign({}, process.env, { OCULAR_PAGE: PAGE });
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, Object.assign({ encoding: "utf8", env, cwd: DEV, timeout: 120000 }, opts));
const drive = (...args) => run("node", ["lens/drive.js", ...args]);
const js = expr => JSON.parse(drive("js", expr));
const until = (expr, seconds = 30) => drive("wait", expr, String(seconds));
let checks = 0;
const must = (what, ok) => { if (!ok) throw new Error("talkcheck: " + what); checks++; console.log("ok   " + what); };

// The places the fake models name: the canon town's own (tools/fakeModels.js), whichever town it is.
const N = require("./fakeModels.js").names, FIRST = N.first, TAPPED = N.cap(N.first), THIRD = N.third, Q = JSON.stringify;
const serve = args => run("node", [path.join(__dirname, "serve.js"), ...args, "--port", String(PORT)]);
// Where the town's quest things are, said as someone might (tools/play.js puts them there from the cards): for Find,
// which shows only what the traveller has been told of. Those with someone beyond town are seen there, not told.
const TOLD = (() => {
    const M = require("./model.js").load(), v = M.Sim.ofTown().world.verbs, { cards, stories } = M.Canon.Data.quests;
    const parts = cards.flatMap((c, i) => c.things.map(t => {
        const name = stories[i].things.find(x => x.is === t.is).name, holder = t.with && c.roles[t.with] && c.roles[t.with].person;
        return t.with ? (holder ? `${v.name(holder)} has ${name}` : null) : `${name} lies about`;
    })).filter(Boolean);
    return `Word is: ${parts.join("; ")}.`;
})();
// A new Area its story says people hold, where its card fights someone too, if any does (canonData.js, stories' settlements):
// Travel builds its settlement (tools/play.js; the Areas plan, step 4). Not every draw has one.
const SETTLED = (() => {
    const { cards, stories } = require("./model.js").load().Canon.Data.quests;
    const all = stories.flatMap(st => st.settlements).filter(x => x.kind !== "none");
    return all.find(x => cards.some(c => c.foes.some(f => f.at === x.area))) || all[0] || null;
})();
const click = sel => js(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
// The log of every talk (tools/play.js logTalk), beside the journal, whose address a /note shows.
const linesOf = file => require("fs").readFileSync(file, "utf8").trim().split("\n").map(l => JSON.parse(l));
const journal = () => js('document.getElementById("cost").innerText').match(/(\/\S+notes\.jsonl)/)[1];
const logOf = notesFile => linesOf(path.join(path.dirname(notesFile), "talks.jsonl"));

// Talk itself: the list, a reply streamed, taps, broken answers, coming back, topics, a live quest judged.
function talk() {
    must("the people are listed", js('document.querySelectorAll("#people button").length') > 3);
    must("no \"!\" inside a WebView (Ocular, as in Lens)", js('document.getElementById("lens").hidden && getComputedStyle(document.getElementById("lens")).display === "none"'));

    // A reply streams: the partial line is redrawn as it grows.
    js(`window.grew = 0; new MutationObserver(() => { if (partial) window.grew++; })
        .observe(document.getElementById("lines"), { childList: true, subtree: true }); document.querySelector("#people button").click(), 1`);
    until('taps && document.querySelector(".line.them:not(.old) .noun")');
    must(`the greeting streamed in (redrawn ${js("window.grew")} times as it came)`, js("window.grew") >= 3);
    must("they spoke first, as to a stranger; the traveller said nothing to begin", js('!document.querySelector(".line.you") && document.querySelector(".line.them").innerText.includes("Welcome, stranger")'));
    must("its names and their answers came", js('document.querySelectorAll(".line.them:not(.old) .noun:not([data-live])").length === 2 && Object.keys(taps).length === 2'));
    until('document.getElementById("cost").innerText.includes("now true")');
    must("what it said was kept, and shown", js('document.getElementById("cost").innerText').includes(`${FIRST}: now true`));
    // What's around ▸ (context.js Context.around, vox's purposes): what their actor is told is around them, then everything.
    // Who they are at the left, what's around and how they stand at the right; what's around, in a box over the page, read whole (Ken, 27 Dec 2026).
    const at = js('(() => { const r = id => document.getElementById(id).getBoundingClientRect(), [n, j, e, a] = ["name", "job", "aroundbtn", "attitude"].map(r); return { left: n.left < 30 && j.left < 30 && j.top >= n.bottom - 1, right: e.left > n.left + 60 && a.left >= e.right - 1 && a.right <= innerWidth - 15, number: document.getElementById("attitude").innerText.trim() }; })()');
    must(`their name and work at the left; the eye, the face and its number at the right (${JSON.stringify(at)})`, at.left && at.right && /^(0|[+−][1-5])$/.test(at.number));
    js('document.getElementById("aroundbtn").click(), 1');
    until('document.getElementById("aroundbox").open && document.querySelector("#around [data-all]")');
    const room = js('(() => { const a = document.getElementById("around"); return { shown: a.clientHeight, all: a.scrollHeight }; })()');
    const box = js('(() => { const b = document.getElementById("aroundbox").getBoundingClientRect(); return { top: b.top, bottom: innerHeight - b.bottom, left: b.left }; })()');
    must(`none of it is cut off (${room.shown} px for ${room.all}), and there is outside to tap (${JSON.stringify(box)})`, room.shown >= room.all - 1 && box.top >= 10 && box.bottom >= 10 && box.left >= 10);
    if (process.env.TALKCHECK_SHOT) drive("shot", process.env.TALKCHECK_SHOT + "-around.png");
    must("What's around shows what is around them, as their actor is told it", js('document.getElementById("around").innerText').length > 40 && !js('document.getElementById("around").innerText').includes("t9b"));
    js('document.querySelector("#around [data-all]").click(), 1');
    until('document.getElementById("around").textContent.includes("t9b Around you")');
    must("and everything: every part of their context", js('document.getElementById("around").textContent.includes("t1 How to play") && document.querySelectorAll("#around h4").length >= 13'));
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
    must("come back to, they greet the traveller first, knowing it has been only minutes, the talk before kept", js(`talk[talk.length - 1].who === "them" && talk[talk.length - 1].text.includes("Back again, after only minutes") && talk[${lines - 1}].who !== undefined`));

    // Topics: a quest's topic, said in passing, is heard, and the Topics list offers it; a tap asks after it.
    js('document.getElementById("topics").click(), 1');
    until(`!document.getElementById("topiclist").hidden && [...document.querySelectorAll("#topiclist [data-topic]")].some(b => b.dataset.topic === ${Q(N.topic)})`);
    must(`a quest's topic heard in passing ("${N.topic}") is in the Topics list`, true);
    js(`[...document.querySelectorAll("#topiclist [data-topic]")].find(b => b.dataset.topic === ${Q(N.topic)}).click(), 1`);
    until(`document.querySelector(".line.you:not(.old)").innerText === ${Q("What about " + N.topic + "?")} && partial === undefined`);
    must("and tapped, it is asked after", true);

    // Heard, the quest has a live step (the fake Author's), judged in talk with someone in it: the turn says what it
    // moved ("moved", beside the answers for taps), and the answers need no retry for it.
    let lp = null;
    for (let i = 0; i < 20 && !(lp && lp.quests.some(q => q.live && q.live.step)); i++) { js("window.lp = null, fetch('/api/play').then(r => r.json()).then(p => window.lp = p), 1"); until("window.lp"); lp = js("window.lp"); }
    const liveQuest = lp.quests.find(q => q.live && q.live.step);
    if (!liveQuest) throw new Error("talkcheck: hearing a quest's topic began no live step (tools/live.js begin, the fake Author)");
    const inIt = lp.topics.find(t => t.card === liveQuest.card).people[0];
    js(`window.judged = null, fetch('/api/talk', { method: 'POST', body: JSON.stringify({ person: ${Q(inIt)}, talk: [], say: 'Hello.' }) }).then(r => r.text()).then(t => window.judged = t.trim().split('\\n').pop()), 1`);
    until("window.judged");
    const judged = JSON.parse(js("window.judged")).done;
    must(`a turn with a live quest to judge says what it moved (${judged && JSON.stringify(judged.moved)}), with no retry for its answers`, judged && Array.isArray(judged.moved) && judged.retries === 0);

    // All of it logged as it went (Ken, 26 Dec 2026), the failure too.
    js('document.getElementById("input").value = "/note the log", document.getElementById("form").requestSubmit(), 1');
    until('/Noted/.test(document.getElementById("cost").innerText)');
    const log = logOf(journal()), kinds = [...new Set(log.map(l => l.kind))];
    must(`the talk is logged as it goes: ${log.length} lines (${kinds.join(", ")})`, ["greeting", "say", "tap", "bye", "failed"].every(k => kinds.includes(k)) && log.every(l => l.at && l.play && l.person && l.name) &&
        log.find(l => l.kind === "tap").said === TAPPED && log.some(l => l.said === "break the answers" && l.answer) && /failing/.test(log.find(l => l.said === "fail now").error));
}

// The traveller's menu.
function menu() {
    // The traveller's menu (tools/play.js): where they are and when; travel takes time; a fight's outcome is a
    // deed; a Legacy added; something a quest put somewhere, found and carried. Holds for any town's draw.
    until('document.getElementById("pick").classList.contains("on") && play && document.getElementById("where").textContent.includes("day")');
    must("the menu shows where the traveller is, and when", js('document.getElementById("here").textContent === play.location.name'));
    const before = js("play.time.day * 24 + play.time.hour");
    click('[data-head="travel"]');
    const dest = js('play.travel.find(p => p.quest) || null');
    must("Travel lists the places quests go first, starred", dest && js('play.travel[0].quest && !!document.querySelector("#menu .star")'));
    click(`[data-to="${dest.id}"]`);
    until(`play.location.id === ${JSON.stringify(dest.id)}`);
    must(`travelling there took its ${dest.hours} hours`, js("play.time.day * 24 + play.time.hour") - before === dest.hours);
    // A settlement in an Area: its people there on arrival, each at a job; talked with, from their own settlement; fought; the dead raised there.
    if (!SETTLED) console.log("  (not checked: a settlement beyond town; no story in this draw says anyone lives in its Areas)");
    else {
        if (js("play.location.id") !== SETTLED.area) { click(`[data-to="${SETTLED.area}"]`); until(`play.location.id === ${Q(SETTLED.area)}`); }
        must(`at ${js("play.location.name")}, its ${SETTLED.kind}'s people are there (${js("play.talk.length")}), each with a job`, js("play.talk.length") >= 3 && js("play.talk.every(p => p.away && p.job)"));
        // Talked with, from their own settlement and culture, its background written on first talk (the Areas plan, step 5).
        js('document.querySelector("#people button").click(), 1');
        until('document.getElementById("talk").classList.contains("on") && talk.length > 0 && partial === undefined');
        js('document.getElementById("input").value = "/note at the settlement", document.getElementById("form").requestSubmit(), 1');
        until('/Noted/.test(document.getElementById("cost").innerText)');
        const there = require("fs").readFileSync(js('document.getElementById("cost").innerText').match(/(\/\S+notes\.jsonl)/)[1], "utf8").trim().split("\n").map(l => JSON.parse(l)).pop();
        must(`${there.name} greets the traveller, and speaks as one of the ${SETTLED.culture}'s ${SETTLED.kind} (its background written: "${(there.context.match(/## t4[^#]*?name: (.*)/) || [])[1]}"), not as the town's`,
            new RegExp(`## t4 Your ${SETTLED.kind}`).test(there.context) && /summary: /.test(there.context) && /## t3 Your people: /.test(there.context) && !/## t4 Your town/.test(there.context));
        must(`their light is the background's ("${(there.context.match(/The light: (\w+)/) || [])[1]}"), not the town's sun, and their mind's words name their ${SETTLED.kind}, not the town`,
            /The light: dim\./.test(there.context) && !/the town's best hope|holds the town together|in town\b|how the town is run|leave town/.test(there.context));
        js('document.getElementById("bye").click(), 1');
        until('document.getElementById("pick").classList.contains("on")');
        click('[data-head="fight"]');
        const them = js("play.fight.find(f => !f.difficulty)");
        click(`[data-fight="${them.id}"]`);
        click('[data-outcome="kill"]');
        until(`play.dead.some(d => d.id === ${Q(them.id)})`);
        must(`${them.name} killed there: a deed, gone from Fight`, js(`play.deeds[play.deeds.length - 1].text.includes(${Q(them.name)}) && !play.fight.some(f => f.id === ${Q(them.id)})`));
        click(`[data-raise="${them.id}"]`);
        until(`play.fight.some(f => f.id === ${Q(them.id)})`);
        must("and raised there", !js("play.dead.length"));
        click('[data-head="fight"]');
    }
    // Whom the cards fight (Staging.md, s8), wherever they are: Fight says how hard a fight each is. A group with minds is
    // come up to, and one of them speaks, hostile; what has no mind makes no answer, once subdued.
    const foes = js("play.travel.filter(p => p.quest).map(p => p.id)").concat(js("play.location.id"));
    let minded = null, mindless = null;
    for (const at of foes) {
        if (minded && mindless) break;
        if (js("play.location.id") !== at) { click(`[data-to="${at}"]`); until(`play.location.id === ${Q(at)}`); }
        const foe = js("play.fight.filter(f => f.difficulty)"), band = js("play.approach.find(g => !g.subdued) || null");
        if (foe.length) must(`at ${js("play.location.name")}, Fight says how hard: ${foe.map(f => `${f.name}, ${f.difficulty}`).join("; ")}`, foe.every(f => ["easy", "fair", "hard", "deadly"].includes(f.difficulty)));
        if (band && !minded) {
            minded = band;
            click(`[data-approach="${band.id}"]`);
            until('document.getElementById("talk").classList.contains("on") && talk.length > 0 && partial === undefined');
            const stance = js('document.getElementById("attitude").title + "; " + document.getElementById("attitude").innerText.trim()');
            must(`${band.name}: ${js("who.name")} steps forward and speaks, under their name "${stance}"`, /^−3 hostile.*; −3$/i.test(stance));
            js('document.getElementById("input").value = "Have at you", document.getElementById("form").requestSubmit(), 1');
            until('document.querySelector("[data-fought=subdue]")');
            must("attacking the one who speaks is attacking them all", js('document.querySelector("[data-fought=subdue]").dataset.with') === band.id);
            click("[data-fought=subdue]");
            until('/subdued/i.test(document.getElementById("job").innerText)');
            js('document.getElementById("input").value = "Now talk", document.getElementById("form").requestSubmit(), 1');
            until('talk.filter(t => t.who === "traveller").length === 2 && partial === undefined && taps');
            must("subdued, they can still be talked with", js('talk[talk.length - 1].who') === "them");
            js('document.getElementById("bye").click(), 1');
            until('document.getElementById("pick").classList.contains("on")');
        }
        const beast = foe.find(f => /^a /.test(f.job) && f.job !== "a group");
        if (beast && !mindless) {
            mindless = beast;
            must(`${beast.name} (no mind) can't be talked to before a fight`, !js(`play.approach.some(g => g.id === ${Q(beast.id)})`));
            if (!js('document.querySelector("[data-fight]")')) click('[data-head="fight"]');
            click(`[data-fight="${beast.id}"]`);
            click('[data-outcome="subdue"]');
            until(`play.approach.some(g => g.id === ${Q(beast.id)})`);
            click(`[data-approach="${beast.id}"]`);
            until('document.getElementById("remembered")');
            must(`subdued, it can be tried: "${js('document.getElementById("remembered").innerText')}"`, /makes no answer/.test(js('document.getElementById("remembered").innerText')) && /tried to talk/.test(js("play.deeds[play.deeds.length - 1].text")));
            click('[data-head="fight"]');
        }
    }
    if (!minded) console.log("  (not checked: coming up to a group with minds; no card in this draw fights one)");
    if (!mindless) console.log("  (not checked: one with no mind; no card in this draw fights one)");
    if (!js("play.location.home")) { const homeId = js("play.travel.find(t => t.home).id"); click(`[data-to="${homeId}"]`); until("play.location.home"); }
    click('[data-head="fight"]');
    const foe = js("play.fight[play.fight.length - 1]"); // not the first, who is talked with below
    click(`[data-fight="${foe.id}"]`);
    click('[data-outcome="subdue"]');
    until(`play.deeds.length && play.deeds[play.deeds.length - 1].text.includes(${JSON.stringify(foe.name)})`);
    must("a fight's outcome is a deed, shown", js('document.querySelector("#menu .deed").innerText').includes(foe.name));
    // Plot armour: someone a quest still needs can't be killed; anyone else can, and be raised again.
    const armoured = js("play.fight.find(f => f.plot && !f.subdued) || null");
    if (!armoured) throw new Error("talkcheck: no one in town is plot, though every card's giver is while its quest isn't done");
    click(`[data-fight="${armoured.id}"]`);
    must(`${armoured.name} is plot (${armoured.plot}), and Fight offers no kill`, !js('document.querySelector("[data-outcome=kill]")') && !!js('document.querySelector("[data-outcome=subdue]")'));
    const victim = js("play.fight.find(f => !f.plot && !f.subdued)");
    click(`[data-fight="${victim.id}"]`);
    click('[data-outcome="kill"]');
    until(`play.dead.some(d => d.id === ${JSON.stringify(victim.id)})`);
    must(`${victim.name} killed: dead, gone from Talk to`, !js(`play.talk.some(p => p.id === ${JSON.stringify(victim.id)})`));
    click(`[data-raise="${victim.id}"]`);
    until(`play.talk.some(p => p.id === ${JSON.stringify(victim.id)})`);
    must(`and raised: back in Talk to`, !js("play.dead.length"));
    click('[data-head="legacies"]');
    click('[data-adding="1"]');
    const leg = js("play.allLegacies[0]");
    click(`[data-legacy="${leg.id}"]`);
    until(`play.legacies.some(l => l.id === ${JSON.stringify(leg.id)})`);
    must("a Legacy added", true);
    // Find shows only what the traveller has been told of (Ken, 13 Dec 2026, d1): nothing anyone carries, until
    // someone's words say where the quests' things are (the fake actor says back what it is told).
    must("before anyone says where, Find lists nothing a person carries", !js("play.find.some(t => t.carriedBy)"));
    js('document.querySelector("#people button").click(), 1');
    until('document.getElementById("talk").classList.contains("on") && talk.length > 0 && partial === undefined');
    js(`document.getElementById("input").value = ${Q(TOLD)}, document.getElementById("form").requestSubmit(), 1`);
    until(`document.querySelector(".line.you:not(.old)") && document.querySelector(".line.you:not(.old)").innerText === ${Q(TOLD)} && partial === undefined && taps`);
    js('document.getElementById("bye").click(), 1');
    until('document.getElementById("pick").classList.contains("on") && play && play.find');
    // Something a quest put somewhere: here, or at one of the places quests go.
    click('[data-head="find"]');
    for (const p of [null, ...js("play.travel.filter(p => p.quest).map(p => p.id)")]) {
        if (js("play.find.some(t => !t.carriedBy && !t.fixture)")) break; // a fixture is found, never taken (at3)
        if (p === null) continue; // null: here, where the traveller is
        click(`[data-to="${p}"]`);
        until(`play.location.id === ${JSON.stringify(p)}`);
    }
    const found = js("play.find.find(t => !t.carriedBy && !t.fixture) || null");
    if (!found) throw new Error("talkcheck: no quest put anything to find in town or at any place quests go: the draw (play.cards) has none lying anywhere");
    click(`[data-take="${found.id}"]`);
    until(`play.carrying.some(t => t.id === ${JSON.stringify(found.id)})`);
    must(`what a quest put there (${found.is}) is found, and carried`, !js(`play.find.some(t => t.id === ${JSON.stringify(found.id)})`));
    // Something a person carries: Find says who, and offers the ways to get it. Not every draw has one.
    const held = js("play.find.find(t => t.carriedBy) || null");
    if (!held) console.log("  (not checked: getting a thing someone carries; nothing here is carried by anyone in this draw)");
    else {
        click(`[data-get="${held.id}"]`);
        click('[data-how="buy"]');
        until(`play.carrying.some(t => t.id === ${JSON.stringify(held.id)})`);
        must(`${held.is}, carried by ${held.carriedBy}, bought`, true);
    }

}

// What talk does: trade, replies, acts, /undo, /note, Goodbye, slash commands.
function acts() {
    // Trade (Ken, 12 Dec 2026): typed, said, and decided by the person at a price they name (the test actor always
    // agrees, for 1 salt), done by the turn's acts; then sold back from what the traveller carries.
    if (!js("play.location.home")) { const homeId = js("play.travel.find(t => t.home).id"); js(`act({ act: 'travel', to: '${homeId}' }), 1`); until('play.location.home && document.querySelector("#people button")'); }
    const salt = js("play.salt");
    js('document.querySelector("#people button").click(), 1');
    until('document.getElementById("talk").classList.contains("on") && talk.length > 0 && partial === undefined'); // greeted, or a conversation picked up
    click("#trade");
    until('!document.getElementById("tradebox").hidden && document.getElementById("buy")');
    js('document.getElementById("buy").value = "a wooden spoon", document.getElementById("buyform").requestSubmit(), 1');
    until('!document.getElementById("dealt").hidden');
    must(`bought a wooden spoon, said in talk ("I'd like to buy..."), for 1 salt: ${salt} to ${js("play.salt")}, and carried`,
        js("play.salt") === salt - 1 && js('play.carrying.some(g => g.is === "a wooden spoon")') && js('talk.some(t => t.text === "I\'d like to buy a wooden spoon.")'));
    js('document.getElementById("dealt").hidden = true, 1');
    click("#trade");
    until('!document.getElementById("tradebox").hidden && document.querySelector("#tradebox [data-sell]")');
    js('[...document.querySelectorAll("#tradebox [data-sell]")].find(b => b.dataset.is === "a wooden spoon").click(), 1');
    until('!document.getElementById("dealt").hidden');
    must(`and sold back from what the traveller carries, for 1 salt (${js('document.getElementById("dealt").innerText')})`, js("play.salt") === salt && js('!play.carrying.some(g => g.is === "a wooden spoon")') && /You gave .* a wooden spoon/.test(js('document.getElementById("dealt").innerText')));

    // Replies (tools/chat.js): offered by the person with their line, as taps; one the sim would refuse is grey; a
    // tap says it, and its act is done in the sim; gone with the next line.
    js('document.getElementById("dealt").hidden = true, document.getElementById("input").value = "Ask me for salt", document.getElementById("form").requestSubmit(), 1');
    until('partial === undefined && !document.getElementById("replies").hidden');
    const offeredNow = js('[...document.querySelectorAll("#replies button")].map(b => [b.innerText, b.disabled])');
    must("with the replies up, the talk still shows its last line", js('(l => l.scrollHeight - l.scrollTop - l.clientHeight < 8)(document.getElementById("lines"))'));
    must(`replies offered with the line, the one the sim refuses grey (${offeredNow.map(([t, d]) => t + (d ? " (grey)" : "")).join(", ")})`, JSON.stringify(offeredNow) === JSON.stringify([["Here's a salt.", false], ["Take the moon.", true], ["No.", false]]));
    js('document.querySelector("#replies button").click(), 1');
    until(`document.querySelector(".line.you:not(.old)").innerText === "Here's a salt." && partial === undefined && play.salt === ${salt - 1}`);
    must("tapped, it is said, and its act done in the sim (1 salt paid); the replies gone with the next line", js('document.getElementById("replies").hidden'));

    // What talk does happens (Ken, 13 Dec 2026: "every verb that the talk enacts needs to in fact happen"): the turn's
    // acts, done by the sim in order (the fake actor lists them when asked); a refused one is set right in a line more.
    const sayNow = text => { js(`document.getElementById("dealt").hidden = true, document.getElementById("input").value = ${Q(text)}, document.getElementById("form").requestSubmit(), 1`); until(`partial === undefined && talk.some(t => t.text === ${Q(text)}) && !document.getElementById("dealt").hidden`); };
    sayNow("Make me a crowbar for 2");
    must(`talk's acts done: paid 2, the crowbar made and handed over (${js('document.getElementById("dealt").innerText')})`, js("play.salt") === salt - 3 && js('play.carrying.some(g => g.is === "a crowbar")') && /made a crowbar/.test(js('document.getElementById("dealt").innerText')));
    // /undo (Plan.md 10.5; Ken, 14 Dec 2026): the answer and all it did taken back, and there it stops: the line back in
    // the box, to send again or not; sent, they are told what was taken back.
    js('document.getElementById("input").value = "/undo too eager", document.getElementById("form").requestSubmit(), 1');
    until('document.getElementById("input").value === "Make me a crowbar for 2"');
    must(`/undo: the answer and the sale taken back (salt ${js("play.salt")}, no crowbar), the line back in the box, nothing asked`,
        !js('talk.some(t => t.text === "Make me a crowbar for 2")') && js("play.salt") === salt - 1 && !js('play.carrying.some(g => g.is === "a crowbar")') && js("partial === undefined"));
    js('document.getElementById("form").requestSubmit(), 1');
    until('partial === undefined && talk[talk.length - 1].text.startsWith("[thinks again]")');
    must(`sent again, they are told it was taken back, and the sale is done once (salt ${js("play.salt")}, ${js('play.carrying.filter(g => g.is === "a crowbar").length')} crowbar)`,
        js('talk.filter(t => t.text === "Make me a crowbar for 2").length') === 1 && js("play.salt") === salt - 3 && js('play.carrying.filter(g => g.is === "a crowbar").length') === 1);
    js('document.getElementById("input").value = "/note the crowbar sale reads well", document.getElementById("form").requestSubmit(), 1');
    until('/Noted/.test(document.getElementById("cost").innerText)');
    const notesFile = journal(), notes = linesOf(notesFile);
    const [u, n] = notes.slice(-2);
    must(`the journal has the undo (why: ${u.text}) and the note, each with the talk, their context and the sim's save`, u.kind === "undo" && u.text === "too eager" && /crowbar/.test(u.answer + u.said) && n.kind === "note" && n.context && n.talk.length > 1 &&
        require("fs").existsSync(require("path").join(require("path").dirname(notesFile), "saves", n.save + ".json")));
    // What is said wraps, all of it seen (Ken, 26 Dec 2026, dictating); a line break (Enter) sends it.
    const box = 'document.getElementById("input")', high = js(`${box}.offsetHeight`);
    js(`${box}.value = "I would like to hear more about the water, and the boats, and whoever it was that went out on them that night", 1`);
    const tall = js(`({ h: ${box}.offsetHeight, all: ${box}.scrollHeight <= ${box}.clientHeight + 1 && ${box}.scrollWidth <= ${box}.clientWidth + 1 })`);
    must(`a long line grows the box (${high} px to ${tall.h}), nothing out of sight`, tall.h > high * 1.5 && tall.all);
    js(`${box}.dispatchEvent(new InputEvent("beforeinput", { inputType: "insertLineBreak", cancelable: true, bubbles: true })), 1`);
    until('partial === undefined && talk[talk.length - 1].who === "them" && /whoever it was/.test(talk[talk.length - 2].text)');
    must("Enter sends it, and the box is one line again", js(`${box}.value === "" && ${box}.offsetHeight`) === high);
    // Every talk is logged as it goes (Ken, 26 Dec 2026).
    const log = logOf(notesFile), sold = log.filter(l => l.said === "Make me a crowbar for 2");
    must(`logged: the sale and its acts, taken back and done again (${log.length} lines)`, sold.length === 2 && sold.every(l => l.acts.length === 3) && log.some(l => l.kind === "undo" && l.reason === "too eager"));
    sayNow("Give me the moon");
    must("an act the sim refuses: said so, and the person's next line sets it right", /Refused: .*theMoon/.test(js('document.getElementById("dealt").innerText')) && js('talk[talk.length - 1].text') === "[frowns] Ah, no: that I can't do.");
    sayNow("I read you the page");
    must(`a feeling about the traveller, whom talk names "traveller", is done and told: ${js('document.getElementById("dealt").innerText')}`, /feels warmer toward you: read me the page/.test(js('document.getElementById("dealt").innerText')) && !js('!!document.querySelector("#lines .error")'));
    sayNow("Take up work as a fisher");
    must(`a change of life in talk is done by the sim: ${js('document.getElementById("dealt").innerText')}`, /takes up work as a fisher|is a fisher already/.test(js('document.getElementById("dealt").innerText')));
    sayNow("Send for your cousin");
    must(`someone sent for in talk is made by the sim, here now: ${js('document.getElementById("dealt").innerText')}`, /sent for a cousin, come to help: .* \[cousin\d*\] is here/.test(js('document.getElementById("dealt").innerText')));
    // The buttons they turn on (Ken, 27 Dec 2026): asked, they turn on "Follow me"; nothing happens till it is pressed.
    const button = 'document.querySelector("#buttons [data-id=follow]")', follows = "play.company.some(p => p.id === who.id)";
    must("no button beside the talk till they turn one on", js('document.getElementById("buttons").hidden'));
    js('document.getElementById("input").value = "Would you come with me?", document.getElementById("form").requestSubmit(), 1');
    until(`partial === undefined && ${button}`);
    must(`asked to come, they turn on a button (${js(`${button}.innerText`)}), and nothing is done yet`, !js('document.getElementById("buttons").hidden') && !js(follows));
    js(`${button}.click(), 1`);
    until(`partial === undefined && talk.some(t => t.text === "Follow me.") && ${follows}`);
    must("pressed, they answer and follow: with the traveller, on the menu; the button gone", js('talk[talk.length - 1].who') === "them" && js('document.getElementById("buttons").hidden'));
    js('document.getElementById("bye").click(), 1');
    until('document.getElementById("pick").classList.contains("on") && document.querySelector("[data-head=company]") && document.getElementById("remembered")');
    must(`Goodbye: what the talk leaves behind is written to their mind and shown: ${js('document.getElementById("remembered").innerText')}`, /remembers: You talked with a traveller/.test(js('document.getElementById("remembered").innerText')));
    must("the menu lists them under Following you, to talk with", js(`[...document.querySelectorAll("[data-head=company] + .items button")].some(b => b.dataset.id === who.id)`));
    js(`document.querySelector("[data-head=company] + .items button").click(), 1`);
    until('document.getElementById("talk").classList.contains("on") && partial === undefined');
    sayNow("Have at you");
    must("a fight started in talk offers its outcomes", js('document.querySelectorAll("#dealt [data-fought]").length') >= 3);
    // Slash commands (Ken, 13 Dec 2026): "/" brings the hint list; a command in talk is done, and said as [it].
    js('document.getElementById("input").value = "/cr", document.getElementById("input").dispatchEvent(new Event("input")), 1');
    until('!document.getElementById("hints").hidden && document.querySelector("#hints [data-fill]")');
    must(`typing "/cr" lists ${js('[...document.querySelectorAll("#hints [data-fill]")].map(b => b.dataset.fill.trim()).join(", ")')}`, js('[...document.querySelectorAll("#hints [data-fill]")].every(b => b.dataset.fill.startsWith("/cr"))'));
    js('document.getElementById("input").value = "/craft a tin lantern", document.getElementById("form").requestSubmit(), 1');
    until('partial === undefined && talk.some(t => t.text === "[craft a tin lantern]") && play.carrying.some(g => g.is === "a tin lantern")');
    must("/craft in talk: the traveller made a tin lantern (judged: could exist), said as [craft a tin lantern], and the person answered", js('talk[talk.length - 1].who') === "them" && js('document.getElementById("hints").hidden'));
    js('document.getElementById("input").value = "/craft a cyclotron", document.getElementById("form").requestSubmit(), 1');
    until('document.querySelector("#lines .error")');
    must(`what couldn't exist in this world isn't made: ${js('document.querySelector("#lines .error").innerText')}`, /couldn't exist in this world/.test(js('document.querySelector("#lines .error").innerText')) && !js('play.carrying.some(g => /cyclotron/.test(g.is))'));
    const fought = js("who.name");
    js('document.querySelector("#dealt [data-fought=subdue]").click(), 1');
    until(`document.getElementById("dealt").innerText.includes("beat")`);
    must(`picked, the fight is done: ${js('document.getElementById("dealt").innerText')}`, js('document.getElementById("dealt").innerText').includes(fought));
    js('document.getElementById("bye").click(), 1');

    // Slash commands from the menu: a verb of the traveller's, and a test's, done unilaterally.
    until('document.getElementById("pick").classList.contains("on")');
    const hour = js("play.time.hour");
    js('document.getElementById("cmd").value = "/wait 2", document.getElementById("cmdform").requestSubmit(), 1');
    until(`play.time.hour === ${(hour + 2) % 24}`);
    js('document.getElementById("cmd").value = "/test setLegacyLevel me airMage 2", document.getElementById("cmdform").requestSubmit(), 1');
    until('play.legacies.some(l => l.id === "airMage" && l.level === 2)');
    must("from the menu: /wait 2 passed two hours, and /test setLegacyLevel set a Legacy's level", true);
    js('document.getElementById("cmd").value = "/note from the menu", document.getElementById("cmdform").requestSubmit(), 1');
    until('/Noted/.test(document.getElementById("cmd").placeholder)');
    must("/note from the menu is kept", true);
    js('document.getElementById("cmd").value = "/fly", document.getElementById("cmdform").requestSubmit(), 1');
    until('document.querySelector("#menu .error")');
    must(`an unknown command says so: ${js('document.querySelector("#menu .error").innerText')}`, /no action "fly"/.test(js('document.querySelector("#menu .error").innerText')));

}

// Bori's quest (qdl/quests/bori.quest, tools/questHost.js), played by its buttons as a player would, whoever plays the parts.
function quest() {
    const text = id => js(`document.getElementById("${id}").innerText`), last = () => js("talk[talk.length - 1].text"), lines = () => js("talk.map(t => t.text)");
    const replies = () => js('document.getElementById("replies").hidden ? [] : [...document.querySelectorAll("#replies button")].map(b => b.innerText)');
    const come = id => { js(`(() => { const b = document.querySelector('#menu [data-id="${id}"]'); b.click(); return 1; })()`); until(`document.getElementById("talk").classList.contains("on") && who.id === ${Q(id)}`); };
    const tap = (say, then) => { const n = js("talk.length"); if (!js(`(() => { const b = [...document.querySelectorAll("#replies button")].find(b => b.innerText === ${Q(say)}); if (!b) return false; b.click(); return true; })()`)) throw new Error(`talkcheck: no reply "${say}" to tap (${replies().join(", ")})`); until(`talk.length > ${n} && ${then || "true"}`); };
    const bye = () => { js('document.getElementById("bye").click(), 1'); until('document.getElementById("pick").classList.contains("on")'); };
    // Its log of every talk (tools/fakeModels.js, notes): how many lines are of a model's words, not the quest's.
    const { pid } = JSON.parse(require("fs").readFileSync(path.join(require("os").homedir(), ".cache", "community", `serve-${PORT}.pid`), "utf8"));
    const log = () => logOf(path.join(require("os").tmpdir(), `community-notes-fake-${pid}`, "notes.jsonl")), spent = () => log().filter(l => l.kind !== "quest").length;

    const giver = js("play.quest.people[0].who"), name = js(`play.talk.find(p => p.id === ${Q(giver)}).name`), [first, second] = js("play.quest.heard.map(h => h.who)"), lair = js("play.quest.near");
    must(`the menu shows what there is to see of it (${text("quest")}), and none of the AI-written quests`, text("quest") === `${name}'s shutters are closed at noon.` && !js('document.querySelector("#menu [data-head=quests]")'));
    come(first);
    until("talk.length === 1");
    must(`someone leads there, at once: "${last()}"`, last() === `${name} has been asking who can read.` && js("spent") === 0);
    bye();
    come(second);
    until("talk.length === 1");
    must(`and someone else: "${last()}"`, last() === `${name} hasn't slept in days.`);
    bye();

    come(giver);
    until("shownReplies.length === 2");
    must(`they speak first, in the quest's own words: "${last()}"`, last() === "Can you read? I can't. What does this note say?" && replies().join("|") === "Let me see.|Not now.");
    const quest = 'document.getElementById("questbtn")', row = () => js('(() => { const b = [...document.querySelectorAll(".options:not(#buttons) button:not([hidden])")], r = b.map(x => x.getBoundingClientRect()); return { ids: b.map(x => x.id).join(), fits: r.every(x => Math.abs(x.top + x.height / 2 - r[0].top - r[0].height / 2) < 4) && r[0].left >= 0 && r[r.length - 1].right <= innerWidth && r.every((x, i) => !i || x.left >= r[i - 1].right - 0.5), width: innerWidth, from: r[0].left, to: r[r.length - 1].right }; })()');
    const at = row();
    must(`the Quest button is beside Topics and Trade, all on one row (${JSON.stringify(at)})`, js(`${quest}.title`) === "Quest" && js(`!!${quest}.querySelector("svg")`) && at.ids.startsWith("topics,trade,questbtn,") && at.fits);
    must("and grey while the quest's replies are up", js(`${quest}.disabled`));
    if (process.env.TALKCHECK_SHOT) drive("shot", process.env.TALKCHECK_SHOT + "-quest-grey.png");
    tap("Not now.");
    must("not now: they leave it there, and the Quest button can be tapped", replies().length === 0 && last() === "Not now." && !js(`${quest}.disabled`));
    if (process.env.TALKCHECK_SHOT) drive("shot", process.env.TALKCHECK_SHOT + "-quest.png");
    js(`${quest}.click(), 1`);
    until("shownReplies.length === 2");
    must("the Quest button brings the question back", last() === "Can you read? I can't. What does this note say?" && replies().length === 2);
    tap("Let me see.", 'shownReplies.some(r => r.say === "I\'ll kill it.")');
    must("the note is read out, and they go straight on", lines().slice(-2).join("|") === `[The note says: "It came again last night. No arrow stops it. Stay away from the water."]|That's the beast that killed my father! I want it dead. I'll pay 20 salt.`);
    tap("No.");
    must("no: they don't ask again in the same breath", replies().length === 0 && last() === "No.");
    bye();
    must("nothing in the Journal for a quest turned down", !js('document.querySelector("#quest .journal")') && !js('document.querySelector("#remembered")'));
    come(giver);
    until("shownReplies.length === 2");
    must(`come back, and they ask again: "${last()}"`, last() === "The beast still lives. Will you kill it?");
    tap("I'll kill it.", 'shownReplies.some(r => r.say === "I\'ll take it.")');
    must(`yes: "${last()}"`, last() === "Use my bow, and I'll double your pay.");
    tap("I'll take it.");
    until("play.carrying.length === 1");
    must(`the bow is given, and that's all for now: "${last()}"`, last() === `[gives you ${name}'s bow]` && replies().length === 0);
    must(`not one model asked for any of it (${spent()})`, spent() === 0 && js("spent") === 0);

    // Typed talk in between: ordinary, and told of the quest; the question is still under its button.
    js('document.getElementById("input").value = "What sort of beast is it?", document.getElementById("form").requestSubmit(), 1');
    until('partial === undefined && talk[talk.length - 1].text.includes("You said")');
    must("typed talk is ordinary talk", spent() === 1);
    js(`${quest}.click(), 1`);
    until("shownReplies.length === 1");
    must("and the quest waits under its button", last() === "Is it dead yet?" && replies().join() === "Not yet.");
    bye();
    until('document.querySelector("#remembered")');
    must("the Journal and the Compass are on the menu", js('document.querySelector("#quest .journal").innerText') === "Kill the beast." && /^compass: the beast, in /i.test(js('document.querySelector("#quest .compass").innerText')));

    // The page opened again in the middle: the quest is the game's, and the talk the page's.
    drive("open", `http://localhost:${PORT}/${ADDRESS.quest}`);
    until('document.querySelectorAll("#people button").length > 3');
    must("opened again in the middle: all as it was", js('document.querySelector("#quest .journal").innerText') === "Kill the beast." && js("play.carrying.length") === 1);

    // There, the beast, the bow, and back.
    js(`act({ act: "travel", to: ${Q(lair)} }), 1`);
    until(`play.location.id === ${Q(lair)}`);
    must(`at ${js("play.location.name")}, the Compass says it's here`, /, here$/i.test(js('document.querySelector("#quest .compass").innerText')));
    if (!js('!!document.querySelector("#menu .head.open[data-head=fight]")')) js('document.querySelector("#menu [data-head=fight]").click(), 1');
    js('document.querySelector("#menu [data-fight]").click(), 1');
    until('document.querySelector("#menu [data-weapon]")');
    must(`a kill may be with the bow: "${js('document.querySelector("#menu [data-weapon]").innerText')}"`, js('document.querySelector("#menu [data-weapon]").innerText') === `kill with ${name}'s bow` && js('document.querySelectorAll("#menu [data-outcome=kill]").length') === 2);
    if (process.env.TALKCHECK_SHOT) drive("shot", process.env.TALKCHECK_SHOT + "-fight.png");
    js('document.querySelector("#menu [data-weapon]").click(), 1');
    until('/Tell/.test(document.getElementById("quest").innerText)');
    must(`killed: "${js('document.querySelector("#quest .journal").innerText')}"`, js('document.querySelector("#quest .journal").innerText') === `Tell ${name} the beast is dead.`);
    js(`act({ act: "travel", to: Object.values(play.travel).find(a => a.home).id }), 1`);
    until("play.location.home");
    const salt = js("play.salt");
    come(giver);
    until("shownReplies.length === 1");
    must("they ask as you come up", last() === "Is it dead?" && replies().join() === "Your bow killed it.");
    must("and the line is in view, above its replies", js('(() => { const l = [...document.querySelectorAll("#lines .line")].pop().getBoundingClientRect(), b = document.getElementById("lines").getBoundingClientRect(); return l.bottom <= b.bottom + 1 && l.top >= b.top; })()'));
    if (process.env.TALKCHECK_SHOT) drive("shot", process.env.TALKCHECK_SHOT + "-talk.png");
    tap("Your bow killed it.");
    must(`paid double: "${last()}"`, last() === "[pays you 40 salt]" && js("play.salt") === salt + 40 && js(`${quest}.hidden`));
    bye();
    must(`and over: "${js('document.querySelector("#quest").innerText')}"`, js('document.querySelector("#quest").innerText') === `✓ ${name} paid you.`);
    if (process.env.TALKCHECK_SHOT) drive("shot", process.env.TALKCHECK_SHOT + "-menu.png");
    must("each tap is in the log of every talk", log().filter(l => l.kind === "quest").length === 6);
    // The town's own game, beside it on the same server, is another game, with nothing of this.
    const town = js('(() => { const r = new XMLHttpRequest(); r.open("GET", "/api/play", false); r.send(); const p = JSON.parse(r.responseText); return { quest: p.quest, quests: p.quests.length, game: p.game !== play.game, salt: p.salt }; })()');
    must("the town's own game is another game, its AI-written quests in it, and nothing of this", town.quest === null && town.quests > 0 && town.game && town.salt === 40);

    // The black well (qdl/quests/blackWell.quest; plan-abilities.md): a gift by its name, and its text asked for through the door.
    drive("open", `http://localhost:${PORT}/blackWell/talk.html`);
    until('document.querySelectorAll("#people button").length > 3');
    const keeper = js("play.quest.people[0].who"), called = js(`play.talk.find(p => p.id === ${Q(keeper)}).name`);
    must(`the well's quest, at an address of its own: "${text("quest")}"`, text("quest") === `Black water stands, still, by ${called}'s door.`);
    come(keeper);
    until("shownReplies.length === 2");
    must(`they speak first: "${last()}"`, last() === "Drink from the well, and you'll see in the dark. You'll be weaker, for good.");
    const before = spent();
    tap("I'll drink.");
    must(`the gift is given, and no model asked for it: "${last()}"`, last() === "[gives you night eyes, for good]" && spent() === before && js(`${quest}.hidden`));
    if (process.env.TALKCHECK_SHOT) drive("shot", process.env.TALKCHECK_SHOT + "-well.png");
    bye();
    must("and over", text("quest") === "✓ You drank from the black well.");
    const theirs = js('(() => { const get = (how, to, body) => { const r = new XMLHttpRequest(); r.open(how, to, false); r.send(body && JSON.stringify(body)); return JSON.parse(r.responseText); }; const { game } = get("GET", "api/sim/game"); return get("POST", "api/sim/ask", { game, asks: [{ verb: "abilities", args: { owner: "BlackWell" } }] }); })()');
    must("vox's question, asked through the door of that game: the text whole", theirs.answers[0].includes("gives nightEyes { for good"));
}

// One part: its server and page, the checks, and both closed.
function check() {
    const address = `http://localhost:${PORT}/${ADDRESS[PART] || "talk.html"}`; // most parts are at talk.html
    try {
        serve(["stop"]);
        serve(["start", "--fake"]);
        run("runOcular", [], { stdio: "ignore" });
        drive("open", address);
        js("localStorage.clear(), 1");
        drive("open", address);
        until('document.querySelectorAll("#people button").length > 3');
        ({ talk, menu, acts, quest })[PART]();
        const errors = drive("console", "--level", "error,warning");
        if (!/nothing new/.test(errors)) console.log(errors);
        must("no console errors or warnings", /nothing new/.test(errors));
        console.log(`Talk check, ${PART}, passed: ${checks} checks.`);
    } finally {
        run("runOcular", ["stop", PAGE], { stdio: "ignore" });
        serve(["stop"]);
    }
}
// All of them at once, each a process of its own; what each printed is shown whole when it ends.
async function all() {
    const ended = await Promise.all(Object.keys(PORTS).map(part => new Promise((ok, no) => {
        const child = spawn(process.execPath, [__filename, part], { stdio: ["ignore", "pipe", "pipe"] });
        let out = "";
        child.stdout.on("data", d => out += d);
        child.stderr.on("data", d => out += d);
        child.on("error", no);
        child.on("close", code => { console.log(`== ${part}\n${out.trim()}`); ok({ part, code }); });
    })));
    const failed = ended.filter(e => e.code !== 0).map(e => e.part);
    if (failed.length) { console.log(`Talk check FAILED: ${failed.join(", ")}.`); process.exitCode = 1; }
    else console.log("Talk check passed.");
}
if (PART) check(); else all();
