// The talk page: what talk does.
// One part of the page's test (tests/checks/page.js): check:page-acts.
const { js, until, must, click, Q, journal, linesOf, logOf } = require("./ocular.js");
// What talk does: trade, replies, acts, /undo, /note, Goodbye, slash commands.
function acts() {
    // Trade (Ken, 12 Dec 2026): typed, said, and decided by the person at a price they name (the test actor always
    // agrees, for 1 salt), done by the turn's acts; then sold back from what the player carries.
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
    must(`and sold back from what the player carries, for 1 salt (${js('document.getElementById("dealt").innerText')})`, js("play.salt") === salt && js('!play.carrying.some(g => g.is === "a wooden spoon")') && /You gave .* a wooden spoon/.test(js('document.getElementById("dealt").innerText')));

    // Replies (talk/acts.js): offered by the person with their line, as taps; one the sim would refuse is grey; a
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
    must(`a feeling about the player is done and told: ${js('document.getElementById("dealt").innerText')}`, /feels warmer toward you: read me the page/.test(js('document.getElementById("dealt").innerText')) && !js('!!document.querySelector("#lines .error")'));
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
    must("pressed, they answer and follow: with the player, on the menu; the button gone", js('talk[talk.length - 1].who') === "them" && js('document.getElementById("buttons").hidden'));
    js('document.getElementById("bye").click(), 1');
    until('document.getElementById("pick").classList.contains("on") && document.querySelector("[data-head=company]") && document.getElementById("remembered")');
    must(`Goodbye: what the talk leaves behind is written to their mind and shown: ${js('document.getElementById("remembered").innerText')}`, /remembers: You talked with PLAYER/.test(js('document.getElementById("remembered").innerText')));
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
    must("/craft in talk: the player made a tin lantern (judged: could exist), said as [craft a tin lantern], and the person answered", js('talk[talk.length - 1].who') === "them" && js('document.getElementById("hints").hidden'));
    js('document.getElementById("input").value = "/craft a cyclotron", document.getElementById("form").requestSubmit(), 1');
    until('document.querySelector("#lines .error")');
    must(`what couldn't exist in this world isn't made: ${js('document.querySelector("#lines .error").innerText')}`, /couldn't exist in this world/.test(js('document.querySelector("#lines .error").innerText')) && !js('play.carrying.some(g => /cyclotron/.test(g.is))'));
    const fought = js("who.name");
    js('document.querySelector("#dealt [data-fought=subdue]").click(), 1');
    until(`document.getElementById("dealt").innerText.includes("beat")`);
    must(`picked, the fight is done: ${js('document.getElementById("dealt").innerText')}`, js('document.getElementById("dealt").innerText').includes(fought));
    js('document.getElementById("bye").click(), 1');

    // Slash commands from the menu: a verb of the player's, and a test's, done unilaterally.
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

module.exports = acts;
