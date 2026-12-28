// Stand-ins for the AIs, for testing a game and its page without spending (tests/, tools/serve.js --fake): the two-part apps' fake
// host (AiTasks two-part-apps, design.md), at the AIs' edge, so everything else runs as it does for real. The same shapes as
// tools/actor.js's Actor, tools/claude.js's ask and tools/kit.js's needKit.
// What PLAYER says steers them:
//   "break" in it: the reply's answers for taps come back without their --- line, and are asked for again;
//   "fail" in it: the actor fails, as a claude that died would;
//   "slow" in it: the reply streams four times slower (about 10 s), for taps made while it comes;
//   "(meaning 2)" in it: they take it for the second of the set replies PLAYER can give now (talk/instructions.js, matter).
// deal, set by a test, is what their next answer has beside its answers to names: { acts, replies, button }.
// Anything else: a reply naming two of the town's places, streamed a few letters at a time, with an answer for each
// name, each naming a third. What it keeps goes in its own file, never the town's. The places are the canon town's
// first three (data/canonData.js), whichever town it is; names says which, for the tests.
const fs = require("fs");
const path = require("path");
const { Canon } = require("./model.js").load();

const [first, second, third] = Canon.Data.settlement.places;
const topic = Canon.Data.quests.stories[0].topic;	// a quest's topic, said unbraced: marked, and heard (talk.html's Topics)
const cap = s => s[0].toUpperCase() + s.slice(1);
const answerFor = name => `[nods] ${cap(name)}, yes. Ask about {${third.name}} next.`;
const answers = (names, deal) => JSON.stringify({ ...Object.fromEntries(names.map(n => [n, answerFor(n)])), ...deal });
const named = text => [...text.matchAll(/\{([^}]*)\}/g)].map(m => m[1]);
const wait = ms => module.exports.pauses ? new Promise(r => setTimeout(r, ms)) : null; // the page is tested with the pauses; the other tests set them off

function Actor() {
    return {
        async send(text, onText) {
            if (text === "/clear") return { text: "", cost: 0, seconds: 0 };
            if (/\(The world refused it: .*\)\n\nRemember, you are /.test(text)) return { text: "[frowns] Ah, no: that I can't do.", cost: 0.002, seconds: 0.2 };
            const retry = text.match(/keyed exactly so: (.*)\.$/);
            if (retry) return { text: answers(JSON.parse("[" + retry[1] + "]"), {}), cost: 0.001, seconds: 0.1 };
            const tapped = text.match(/You answered with what you wrote for it: "([\s\S]*)" You said none/);
            if (tapped) { await wait(300); return { text: answers(named(tapped[1])), cost: 0.002, seconds: 0.3 }; }
            // A set reply named that isn't on offer: told so, they answer as themselves.
            const wrongPick = /^\((there is no reply|PLAYER has no set replies)/.test(text);
            // A greeting (talk/conversation.js, greet): they speak first, to one they never spoke with, or to one come back.
            const back = text.match(/PLAYER comes back to you, (.*?) after you last spoke/), first_ = /Speak first: greet PLAYER as you would/.test(text);
            const greeting = back ? `Back again, after ${back[1]}.` : first_ ? "Good day to you." : wrongPick ? "Say that again?" : null;
            const says = [...text.matchAll(/PLAYER says: "([^"]*)"/g)].pop();
            if (!greeting && !says) throw new Error(`fake actor: neither a greeting nor anything PLAYER says in: ${text.slice(-300)}`);
            const said = greeting ? "" : says[1];
            const meant = said.match(/\(meaning (\d+)\)/);
            if (meant) { const pick = `{"picks": ${meant[1]}}`; if (onText) for (const c of pick) onText(c); return { text: pick, cost: 0.002, seconds: 0.2 }; }
            if (/fail/i.test(said)) throw new Error("fake actor: failing, as asked");
            const redo = /took back your last answer/.test(text); // /undo: asked again (talk/conversation.js, undoneText)
            const reply = `${redo ? "[thinks again]" : "[looks up]"} ${greeting || `You said "${said}".`} Ask me about {${first.name}}, or {${second.name}}. Folk talk of ${topic}.`;
            const deal = { ...module.exports.deal };
            module.exports.deal = {};
            // A trade said: always agreed, for 1 salt, as acts (a thing bought is made, then handed over).
            const buying = said.match(/I'd like to buy (?:a |an )?(.+)\.$/), selling = said.match(/Would you buy .* \[(\w+)\] from me\?/);
            if (buying) deal.acts = [{ by: "PLAYER", verb: "pay", amount: 1 }, { by: "you", verb: "craft", thing: buying[1].split(" ").pop(), name: `a ${buying[1]}` }, { by: "you", verb: "give", thing: buying[1].split(" ").pop() }];
            if (selling) deal.acts = [{ by: "PLAYER", verb: "give", thing: selling[1] }, { by: "you", verb: "pay", amount: 1 }];
            // Asked for salt: replies offered, one paying, one giving a thing no one has (the sim refuses it: grey), one only said.
            // Asked to make a thing and sell it ("make me a <thing> for <n>"): made, paid for and handed over, as acts.
            const making = said.match(/make me (?:a |an )?(\w+) for (\d+)/i);
            if (making) deal.acts = [{ by: "PLAYER", verb: "pay", amount: Number(making[2]) }, { by: "you", verb: "craft", thing: making[1], name: `a ${making[1]}` }, { by: "you", verb: "give", thing: making[1] }];
            if (/give me the moon/i.test(said)) deal.acts = [{ by: "you", verb: "give", thing: "theMoon" }]; // refused by the sim
            if (/come with me/i.test(said)) deal.button = "follow"; // they would: "follow me" is turned on, and nothing done till it's pressed
            if (/not after all/i.test(said)) deal.button = "none";
            if (/needed at home/i.test(said)) deal.button = "home";
            const work = said.match(/take up work as an? (\w+)/i);
            if (work) deal.acts = [{ by: "you", verb: "takeUpJob", job: work[1] }];
            if (/send for your cousin/i.test(said)) deal.acts = [{ by: "you", verb: "makePerson", person: "cousin", who: "a cousin, come to help" }]; // someone sent for, here now
            if (/i read you the page/i.test(said)) deal.acts = [{ by: "you", verb: "feel", about: "PLAYER", change: 1, why: "read me the page and kept it low" }];
            if (/have at you/i.test(said)) deal.acts = [{ by: "PLAYER", verb: "fight" }];
            if (/ask me for salt/i.test(said)) deal.replies = [{ say: "Here's a salt.", does: { verb: "pay", amount: 1 } }, { say: "Take the moon.", does: { verb: "give", thing: "theMoon" } }, { say: "No.", does: null }];
            const full = reply + (/break/i.test(said) ? `\n\n{"${first.name}": ` : "\n---\n" + answers(named(reply), deal)); // broken: JSON cut off, no --- line
            for (let i = 0; i < full.length; i += 6) { if (onText) onText(full.slice(i, i + 6)); await wait(/slow/i.test(said) ? 240 : 60); } // about 2.5 s
            return { text: full, cost: 0.01, seconds: full.length / 6 * 0.06 };
        },
        clear() { return this.send("/clear"); },
        close() { return null; }
    };
}

// The keeper: one fact on the town's first place, each time; the far check, never needed for it.
async function ask(model, system, user, meta) {
    // The judge of things made (tools/things.js): a cyclotron couldn't exist; anything else is a new item kind, named by
    // its last word, or the kind already made for that word.
    if (meta && meta.reason === "judge a thing made or bought") {
        const words = JSON.parse(user).thing, id = words.toLowerCase().match(/[a-z]+/g).pop();
        if (/cyclotron/i.test(words)) return { text: JSON.stringify({ exists: false, why: "no one in Delkus could build such a machine" }), cost: 0.001, seconds: 0.1 };
        return { text: JSON.stringify(system.includes(`\n${id}: `) ? { exists: true, kind: id } : { exists: true, newKind: { id, name: id, brief: `a ${id}`, carried: true, use: "tool" } }), cost: 0.001, seconds: 0.1 };
    }
    // The keeper's far check (talk/kept.js): every fact stands.
    if (meta && meta.reason === "check what was said beyond home") return { text: JSON.stringify(user.split("\n").filter(l => /^\d+\. /.test(l)).map(() => null)), cost: 0.001, seconds: 0.1 };
    // What a talk leaves behind, at Goodbye (talk/leaving.js).
    if (meta && meta.reason === "what a talk leaves behind") return { text: JSON.stringify({ memory: "You talked with PLAYER, who asked about the town.", feeling: { change: 1, why: "pleasant enough" }, mind: [], plans: [] }), cost: 0.001, seconds: 0.1 };
    // A settlement's background, on first talk there (talk/kept.js).
    if (meta && meta.reason === "a settlement's background") return { text: JSON.stringify({ name: "Stand-in Camp", summary: "A few folk camped here, getting by.", aspiration: "To lay in enough food for the cold months.", light: "dim" }), cost: 0.002, seconds: 0.1 };
    await wait(200);
    return { text: JSON.stringify([{ about: first.id, fact: `PLAYER has heard of ${first.name}.`, mistaken: null }]), cost: 0.001, seconds: 0.2 };
}

// No kit is written for a test: a settlement gone to must be of a culture that has one.
const needKit = (Canon, culture) => { throw new Error(`fakeModels: ${culture} have no kit yet, and the stand-ins write none: node tools/kit.js ${culture}`); };

// Files of a test's own (game/game.js, files), never the real ones: the item kinds start from those judged so far, since the stories'
// things are of them. files(dir): made there, and given back.
function files(dir) {
    fs.mkdirSync(dir, { recursive: true });
    const kinds = path.join(dir, "itemKinds.json");
    if (!fs.existsSync(kinds)) fs.copyFileSync(require("./things.js").FILE, kinds);
    return { saves: dir, notes: path.join(dir, "notes"), kinds };
}

module.exports = { pauses: true, deal: {}, Actor, ask, needKit, files, names: { first: first.name, second: second.name, third: third.name, topic, cap } };
