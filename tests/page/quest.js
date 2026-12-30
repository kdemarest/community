// The talk page: a quest, from start to end.
// One part of the page's test (tests/checks/page.js): check:page-quest.
const { js, until, must, drive, Q, logOf, folder, PORT } = require("./ocular.js");
const path = require("path");
// Bori's quest (qdl/quests/bori.quest, game/questHost.js), played by its buttons as a player would, whoever plays the parts.
function quest() {
    const text = id => js(`document.getElementById("${id}").innerText`), last = () => js("talk[talk.length - 1].text"), lines = () => js("talk.map(t => t.text)");
    const replies = () => js('document.getElementById("replies").hidden ? [] : [...document.querySelectorAll("#replies button")].map(b => b.innerText)');
    const come = id => { js(`(() => { const b = document.querySelector('#menu [data-id="${id}"]'); b.click(); return 1; })()`); until(`document.getElementById("talk").classList.contains("on") && who.id === ${Q(id)}`); };
    const tap = (say, then) => { const n = js("talk.length"); if (!js(`(() => { const b = [...document.querySelectorAll("#replies button")].find(b => b.innerText === ${Q(say)}); if (!b) return false; b.click(); return true; })()`)) throw new Error(`talkcheck: no reply "${say}" to tap (${replies().join(", ")})`); until(`talk.length > ${n} && ${then || "true"}`); };
    const bye = () => { js('document.getElementById("bye").click(), 1'); until('document.getElementById("pick").classList.contains("on")'); };
    // Its log of every talk: how many lines are of an AI's words, not the quest's.
    const log = () => logOf(path.join(folder(), "notes", "notes.jsonl")), spent = () => log().filter(l => !["quest", "undo"].includes(l.kind)).length;

    const giver = js("play.quest.people[0].who"), name = js(`play.talk.find(p => p.id === ${Q(giver)}).name`), [first, second] = js("play.quest.heard.map(h => h.who)"), lair = js("play.quest.near");
    must(`the menu shows what there is to see of it (${text("quest")})`, text("quest") === `${name}'s shutters are closed at noon.`);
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
    if (process.env.PAGE_SHOT) drive("shot", process.env.PAGE_SHOT + "-quest-grey.png");
    tap("Not now.");
    must("not now: they leave it there, and the Quest button can be tapped", replies().length === 0 && last() === "Not now." && !js(`${quest}.disabled`));
    if (process.env.PAGE_SHOT) drive("shot", process.env.PAGE_SHOT + "-quest.png");
    js(`${quest}.click(), 1`);
    until("shownReplies.length === 2");
    must("the Quest button brings the question back", last() === "Can you read? I can't. What does this note say?" && replies().length === 2);
    tap("Let me see.", 'shownReplies.some(r => r.say === "I\'ll kill it.")');
    must("the note is read out, and they go straight on", lines().slice(-2).join("|") === `[the note: "It came again last night. No arrow stops it. Stay away from the water."]|That's the beast that killed my father! I want it dead. I'll pay 20 salt.`);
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
    must("typed talk that doesn't clearly mean a reply is ordinary talk", spent() === 1);
    js(`${quest}.click(), 1`);
    until("shownReplies.length === 1");
    must("and the quest waits under its button", last() === "Is it dead yet?" && replies().join() === "Not yet.");
    bye();
    until('document.querySelector("#remembered")');
    must("the Journal and the Compass are on the menu", js('document.querySelector("#quest .journal").innerText') === "Kill the beast." && /^compass: the beast, in /i.test(js('document.querySelector("#quest .compass").innerText')));

    // The page opened again in the middle: the quest is the game's, and the talk the page's.
    drive("open", `http://localhost:${PORT}/bori/talk.html`);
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
    if (process.env.PAGE_SHOT) drive("shot", process.env.PAGE_SHOT + "-fight.png");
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
    if (process.env.PAGE_SHOT) drive("shot", process.env.PAGE_SHOT + "-talk.png");
    // Typed, and meaning a reply: done as a tap on it would do it, and said so; /undo takes it back, with the replies up again.
    const typed = "That bow of yours did for it (meaning 1)", type = words => { js(`document.getElementById("input").value = ${Q(words)}, document.getElementById("form").requestSubmit(), 1`); until('partial === undefined && document.getElementById("cost").innerText'); };
    type(typed);
    until("play.salt === " + (salt + 40));
    must(`typed words that mean a reply are taken for it: "${text("cost")}"`, last() === "[pays you 40 salt]" && lines().includes(typed) && /taken for “Your bow killed it.”/.test(text("cost")) && js(`${quest}.hidden`));
    type("/undo not yet");
    until("play.salt === " + salt);
    must("/undo: not paid, their question and its reply up again, and the words back in the box", last() === "Is it dead?" && replies().join() === "Your bow killed it." && js('document.getElementById("input").value') === typed);
    js('document.getElementById("input").value = "", 1');
    tap("Your bow killed it.");
    must(`paid double: "${last()}"`, last() === "[pays you 40 salt]" && js("play.salt") === salt + 40 && js(`${quest}.hidden`));
    bye();
    must(`and over: "${js('document.querySelector("#quest").innerText')}"`, js('document.querySelector("#quest").innerText') === `✓ ${name} paid you.`);
    if (process.env.PAGE_SHOT) drive("shot", process.env.PAGE_SHOT + "-menu.png");
    must("each tap is in the log of every talk", log().filter(l => l.kind === "quest").length === 7 && log().some(l => l.typed === typed));
    // The town's own game, beside it on the same server, is another game, with nothing of this.
    const town = js('(() => { const r = new XMLHttpRequest(); r.open("GET", "/api/play", false); r.send(); const p = JSON.parse(r.responseText); return { quest: p.quest, game: p.game !== play.game, salt: p.salt }; })()');
    must("the town's own game is another game, and nothing of this", town.quest === null && town.game && town.salt === 40);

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
    if (process.env.PAGE_SHOT) drive("shot", process.env.PAGE_SHOT + "-well.png");
    bye();
    must("and over", text("quest") === "✓ You drank from the black well.");
    const theirs = js('(() => { const get = (how, to, body) => { const r = new XMLHttpRequest(); r.open(how, to, false); r.send(body && JSON.stringify(body)); return JSON.parse(r.responseText); }; const { game } = get("GET", "api/sim/game"); return get("POST", "api/sim/ask", { game, asks: [{ verb: "abilities", args: { owner: "BlackWell" } }] }); })()');
    must("vox's question, asked through the door of that game: the text whole", theirs.answers[0].includes("gives nightEyes { for good"));
}

module.exports = quest;
