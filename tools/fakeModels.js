// Stand-ins for the models, for testing talk.html and tools/chat.js without spending (tools/talkcheck.js,
// tools/serve.js --fake): the two-part apps' fake host (AiTasks two-part-apps, design.md), at the models' edge,
// so everything else runs as it does for real. The same shapes as tools/actor.js's Actor and tools/claude.js's ask.
// What the traveller says steers them:
//   "break" in it: the reply's answers for taps come back without their --- line, so chat.js must retry them;
//   "fail" in it: the actor fails, as a claude that died would;
//   "slow" in it: the reply streams four times slower (about 10 s), for taps made while it comes.
// Anything else: a reply naming two of the town's places, streamed a few letters at a time, with an answer for each
// name, each naming a third. What it keeps goes in its own file, never the town's. The places are the canon town's
// first three (canonData.js), whichever town it is; names says which, for tools/talkcheck.js.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { Canon } = require("./model.js").load();

const [first, second, third] = Canon.Data.settlement.places;
const topic = Canon.Data.quests.stories[0].topic;	// a quest's topic, said unbraced: marked, and heard (talk.html's Topics)
const cap = s => s[0].toUpperCase() + s.slice(1);
const answerFor = name => `[nods] ${cap(name)}, yes. Ask about {${third.name}} next.`;
const answers = (names, deal) => JSON.stringify({ ...Object.fromEntries(names.map(n => [n, answerFor(n)])), ...deal });
const named = text => [...text.matchAll(/\{([^}]*)\}/g)].map(m => m[1]);
const wait = ms => module.exports.pauses ? new Promise(r => setTimeout(r, ms)) : null; // the page is tested with the pauses; play.js --test sets them off

function Actor() {
    return {
        async send(text, onText) {
            if (text === "/clear") return { text: "", cost: 0, seconds: 0 };
            if (/^\(The world refused it: /.test(text.split("\n").pop())) return { text: "[frowns] Ah, no: that I can't do.", cost: 0.002, seconds: 0.2 };
            const retry = text.match(/keyed exactly so: (.*)\.$/);
            if (retry) return { text: answers(JSON.parse("[" + retry[1] + "]"), /"moved"/.test(text) ? { moved: [] } : {}), cost: 0.001, seconds: 0.1 };
            const tapped = text.match(/You answered with what you wrote for it: "([\s\S]*)" You said none/);
            if (tapped) { await wait(300); return { text: answers(named(tapped[1])), cost: 0.002, seconds: 0.3 }; }
            // A greeting (chat.js greet): they speak first, to a stranger or to one come back, saying how long it has been.
            const back = text.match(/The traveller comes back to you, (.*?) after you last spoke/);
            const greeting = back ? `Back again, after ${back[1]}.` : /Speak first, as you would to a stranger/.test(text) ? "Welcome, stranger." : null;
            const says = [...text.matchAll(/The traveller says: "([^"]*)"/g)].pop();
            if (!greeting && !says) throw new Error(`fake actor: neither a greeting nor anything the traveller says in: ${text.slice(-300)}`);
            const said = greeting ? "" : says[1];
            if (/fail/i.test(said)) throw new Error("fake actor: failing, as asked");
            const redo = /took back your last answer/.test(text); // /undo: asked again (chat.js undoneText)
            const reply = `${redo ? "[thinks again]" : "[looks up]"} ${greeting || `You said "${said}".`} Ask me about {${first.name}}, or {${second.name}}. Folk talk of ${topic}.`;
            const deal = /add "moved"/.test(text) ? { moved: [] } : {}; // live quests: none moved
            // A trade said: always agreed, for 1 salt, as acts (a thing bought is made, then handed over).
            const buying = said.match(/I'd like to buy (?:a |an )?(.+)\.$/), selling = said.match(/Would you buy .* \[(\w+)\] from me\?/);
            if (buying) deal.acts = [{ by: "traveller", verb: "pay", amount: 1 }, { by: "you", verb: "craft", thing: buying[1].split(" ").pop(), name: `a ${buying[1]}` }, { by: "you", verb: "give", thing: buying[1].split(" ").pop() }];
            if (selling) deal.acts = [{ by: "traveller", verb: "give", thing: selling[1] }, { by: "you", verb: "pay", amount: 1 }];
            // Asked for salt: replies offered, one paying, one giving a thing no one has (the sim refuses it: grey), one only said.
            // Asked to make a thing and sell it ("make me a <thing> for <n>"): made, paid for and handed over, as acts.
            const making = said.match(/make me (?:a |an )?(\w+) for (\d+)/i);
            if (making) deal.acts = [{ by: "traveller", verb: "pay", amount: Number(making[2]) }, { by: "you", verb: "craft", thing: making[1], name: `a ${making[1]}` }, { by: "you", verb: "give", thing: making[1] }];
            if (/give me the moon/i.test(said)) deal.acts = [{ by: "you", verb: "give", thing: "theMoon" }]; // refused by the sim
            if (/come with me/i.test(said)) deal.button = "follow"; // they would: "follow me" is turned on, and nothing done till it's pressed
            if (/not after all/i.test(said)) deal.button = "none";
            if (/needed at home/i.test(said)) deal.button = "home";
            const work = said.match(/take up work as an? (\w+)/i);
            if (work) deal.acts = [{ by: "you", verb: "takeUpJob", job: work[1] }];
            if (/send for your cousin/i.test(said)) deal.acts = [{ by: "you", verb: "makePerson", person: "cousin", who: "a cousin, come to help" }]; // someone sent for, here now
            if (/i read you the page/i.test(said)) deal.acts = [{ by: "you", verb: "feel", about: "traveller", change: 10, why: "read me the page and kept it low" }]; // the traveller as talk names them
            if (/have at you/i.test(said)) deal.acts = [{ by: "traveller", verb: "fight" }];
            if (/ask me for salt/i.test(said)) deal.replies = [{ say: "Here's a salt.", does: { verb: "pay", amount: 1 } }, { say: "Take the moon.", does: { verb: "give", thing: "theMoon" } }, { say: "No.", does: null }];
            const full = reply + (/break/i.test(said) ? `\n\n{"${first.name}": ` : "\n---\n" + answers(named(reply), deal)); // broken: JSON cut off, no --- line
            for (let i = 0; i < full.length; i += 6) { if (onText) onText(full.slice(i, i + 6)); await wait(/slow/i.test(said) ? 240 : 60); } // about 2.5 s
            return { text: full, cost: 0.01, seconds: full.length / 6 * 0.06 };
        },
        clear() { return this.send("/clear"); },
        close() { return null; }
    };
}

// The Author (tools/live.js): a step that waits on nothing, so it never moves on by itself.
// It is judged in talk ("moved", always none), so every turn with someone in the quest is asked it (tools/chat.js).
const step = { now: "The fake Author's step.", minds: [], replies: [], next: { said: "the traveller says the fake words", check: "false", means: "never" }, log: "Say the fake words.", replan: null, does: [], cast: {}, done: null };
// The Author's plan (tools/questPlan.js): every part present, a new place, nothing more.
const fakeStep = x => ({ step: x, lead: "someone says so", log: x });
const plan = { careWorld: "a fake stake", carePlayer: "a fake prize", careLine: "Because it is a test.", path: ["Hear of it.", "Go there.", "Choose."].map(fakeStep), otherPath: [],
    cruxChoice: "this or that", cruxEndings: [{ name: "this", what: "this happens", lasts: "this stays" }, { name: "that", what: "that happens", lasts: "that stays" }],
    places: [{ existing: "new", name: "the Fake Hole", wasFor: "a hole, now a hole" }], items: [], people: [], reward: "thanks", delight: "nothing", noReturn: ["the choice made"] };
// The keeper: one fact on the town's first place, each time; the far check, never needed for it.
async function ask(model, system, user, meta) {
    // The judge of things made (tools/things.js): a cyclotron couldn't exist; anything else is a new item kind, named by
    // its last word, or the kind already made for that word.
    if (meta && meta.reason === "judge a thing made or bought") {
        const words = JSON.parse(user).thing, id = words.toLowerCase().match(/[a-z]+/g).pop();
        if (/cyclotron/i.test(words)) return { text: JSON.stringify({ exists: false, why: "no one in Delkus could build such a machine" }), cost: 0.001, seconds: 0.1 };
        return { text: JSON.stringify(system.includes(`\n${id}: `) ? { exists: true, kind: id } : { exists: true, newKind: { id, name: id, brief: `a ${id}`, carried: true, use: "tool" } }), cost: 0.001, seconds: 0.1 };
    }
    // The keeper's far check (tools/chat.js RECHECK): every fact stands.
    if (meta && meta.reason === "check what was said beyond the town") return { text: JSON.stringify(user.split("\n").filter(l => /^\d+\. /.test(l)).map(() => null)), cost: 0.001, seconds: 0.1 };
    // What a talk leaves behind, at Goodbye (tools/chat.js LEAVE).
    if (meta && meta.reason === "what a talk leaves behind") return { text: JSON.stringify({ memory: "You talked with a traveller, who asked about the town.", feeling: { change: 5, why: "pleasant enough" }, mind: [], plans: [] }), cost: 0.001, seconds: 0.1 };
    // A settlement's background, on first talk there (tools/chat.js BACKGROUND).
    if (meta && meta.reason === "a settlement's background") return { text: JSON.stringify({ name: "Stand-in Camp", summary: "A few folk camped here, getting by.", aspiration: "To lay in enough food for the cold months.", light: "dim" }), cost: 0.002, seconds: 0.1 };
    if (meta && meta.reason && meta.reason.startsWith("a quest's plan")) return { text: "```json\n" + JSON.stringify(plan) + "\n```", cost: 0.01, seconds: 0.1 };
    if (meta && meta.role === "author") { await wait(200); return { text: "```json\n" + JSON.stringify(step) + "\n```", cost: 0.01, seconds: 0.2 }; }
    await wait(200);
    return { text: JSON.stringify([{ about: first.id, fact: `The traveller has heard of ${first.name}.`, mistaken: null }]), cost: 0.001, seconds: 0.2 };
}

// Item kinds (tools/things.js): a file of the test's own, never the real itemKinds.json, starting from the kinds judged so
// far, as a playtest's does (tools/serve.js): the story's things are of them (canonData.js, tools/canon.js --kinds).
const kinds = path.join(os.tmpdir(), `community-kinds-fake-${process.pid}.json`);
fs.copyFileSync(require("./things.js").FILE, kinds);

module.exports = { pauses: true, Actor, ask, kinds, notes: path.join(os.tmpdir(), `community-notes-fake-${process.pid}`), names: { first: first.name, second: second.name, third: third.name, topic, cap }, game: path.join(os.tmpdir(), `community-game-fake-${process.pid}.json`) };
