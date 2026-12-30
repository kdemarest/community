// The talk page: the player's menu.
// One part of the page's test (tests/checks/page.js): check:page-menu.
const fs = require("fs");
const path = require("path");
const { js, until, must, click, drive, folder, PORT, Q } = require("./ocular.js");
// Where the town's quest things are, said as someone might (game/stories.js): for Find,
// which shows only what the player has been told of. Those with someone beyond town are seen there, not told.
const TOLD = (() => {
    const M = require("../../tools/model.js").load(), v = M.Sim.ofTown().world.verbs, { cards, stories } = M.Canon.Data.quests;
    const parts = cards.flatMap((c, i) => c.things.map(t => {
        const name = stories[i].things.find(x => x.is === t.is).name, holder = t.with && c.roles[t.with] && c.roles[t.with].person;
        return t.with ? (holder ? `${v.name(holder)} has ${name}` : null) : `${name} lies about`;
    })).filter(Boolean);
    return `Word is: ${parts.join("; ")}.`;
})();
// A new Area its story says people hold, where its card fights someone too, if any does (data/canonData.js, stories' settlements):
// Travel builds its settlement (Sim.settle). Not every draw has one.
const SETTLED = (() => {
    const { cards, stories } = require("../../tools/model.js").load().Canon.Data.quests;
    const all = stories.flatMap(st => st.settlements).filter(x => x.kind !== "none");
    return all.find(x => cards.some(c => c.foes.some(f => f.at === x.area))) || all[0] || null;
})();

// The player's menu.
function menu() {
    // The player's menu (game/menu.js): where they are and when; travel takes time; a fight's outcome is a
    // deed; a Legacy added; something a quest put somewhere, found and carried. Holds for any town's draw.
    until('document.getElementById("pick").classList.contains("on") && play && document.getElementById("where").textContent.includes("day")');
    must("the menu shows where the player is, and when", js('document.getElementById("here").textContent === play.location.name'));
    const before = js("play.time.day * 24 + play.time.hour");
    click('[data-head="travel"]');
    const dest = js('play.travel.find(p => p.story) || null');
    must("Travel lists the places the stories go first, starred", dest && js('play.travel[0].story && !!document.querySelector("#menu .star")'));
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
        must(`${there.name} greets the player, and speaks as one of the ${SETTLED.culture}'s ${SETTLED.kind} (its background written: "${(there.context.match(/## Your (?!people)[^#]*?name: (.*)/) || [])[1]}"), not as the town's`,
            new RegExp(`## Your ${SETTLED.kind}`).test(there.context) && /summary: /.test(there.context) && /## Your people: /.test(there.context) && !/## Your town/.test(there.context));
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
    const foes = js("play.travel.filter(p => p.story).map(p => p.id)").concat(js("play.location.id"));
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
            until('talk.filter(t => t.who === "player").length === 2 && partial === undefined && taps');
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
    // Killed, and raised again.
    const victim = js("play.fight.find(f => !f.subdued)");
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
    // Find shows only what the player has been told of (Ken, 13 Dec 2026, d1): nothing anyone carries, until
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
    for (const p of [null, ...js("play.travel.filter(p => p.story).map(p => p.id)")]) {
        if (js("play.find.some(t => !t.carriedBy && !t.fixture)")) break; // a fixture is found, never taken (at3)
        if (p === null) continue; // null: here, where the player is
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

    // A game saved by older code doesn't open: the page says so, and /newgame begins one. The black well's, which nothing here has opened.
    const seed = fs.readdirSync(folder()).find(f => /^\d+\.json$/.test(f)).replace(".json", "");
    fs.writeFileSync(path.join(folder(), `${seed}-blackWell.json`), JSON.stringify({ format: "community-save", version: 2 }));
    drive("open", `http://localhost:${PORT}/blackWell/talk.html`);
    until('document.getElementById("menu").textContent.includes("start a new game")');
    drive("console", "--level", "error,warning"); // the one refusal, meant
    js('(() => { window.confirm = () => true; document.getElementById("cmd").value = "/newgame"; document.getElementById("cmdform").requestSubmit(); return 1; })()');
    until('play && document.querySelectorAll("#people button").length > 3');
    must("a game saved by older code is refused in words, and /newgame begins one", js("play.time.day") === 0);
}

module.exports = menu;
