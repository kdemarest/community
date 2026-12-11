// Stand-ins for the models, for testing talk.html and tools/chat.js without spending (tools/talkcheck.js,
// tools/serve.js --fake): the two-part apps' fake host (AiTasks two-part-apps, design.md), at the models' edge,
// so everything else runs as it does for real. The same shapes as tools/actor.js's Actor and tools/claude.js's ask.
// What the traveller says steers them:
//   "break" in it: the reply's answers for taps come back without their --- line, so chat.js must retry them;
//   "fail" in it: the actor fails, as a claude that died would.
// Anything else: a reply naming {the Landing} and {Orsi Pálfalvi}, streamed a few letters at a time, with an answer
// for each name, each naming one more. What it keeps goes in its own file, never the town's.
const os = require("os");
const path = require("path");

const answerFor = name => `[nods] ${name[0].toUpperCase() + name.slice(1)}, yes. Ask about {the Waiting Post} next.`;
const answers = names => JSON.stringify(Object.fromEntries(names.map(n => [n, answerFor(n)])));
const named = text => [...text.matchAll(/\{([^}]*)\}/g)].map(m => m[1]);
const wait = ms => new Promise(r => setTimeout(r, ms));

function Actor() {
    return {
        async send(text, onText) {
            if (text === "/clear") return { text: "", cost: 0, seconds: 0 };
            const retry = text.match(/keyed exactly so: (.*)\.$/);
            if (retry) return { text: answers(JSON.parse("[" + retry[1] + "]")), cost: 0.001, seconds: 0.1 };
            const tapped = text.match(/You answered with what you wrote for it: "([\s\S]*)" You said none/);
            if (tapped) { await wait(300); return { text: answers(named(tapped[1])), cost: 0.002, seconds: 0.3 }; }
            const said = [...text.matchAll(/The traveller says: "([^"]*)"/g)].pop()[1];
            if (/fail/i.test(said)) throw new Error("fake actor: failing, as asked");
            const reply = `[looks up] You said "${said}". Ask me about {the Landing}, or {Orsi Pálfalvi}.`;
            const full = reply + (/break/i.test(said) ? "\n\n{\"the Landing\": " : "\n---\n" + answers(named(reply))); // broken: JSON cut off, no --- line
            for (let i = 0; i < full.length; i += 6) { if (onText) onText(full.slice(i, i + 6)); await wait(60); } // about 2.5 s: long enough to tap a name before its answer
            return { text: full, cost: 0.01, seconds: full.length / 6 * 0.06 };
        },
        clear() { return this.send("/clear"); },
        close() { return null; }
    };
}

// The keeper: one fact on the town's Landing, each time; the far check, never needed for it.
async function ask() {
    await wait(200);
    return { text: JSON.stringify([{ about: "landing", fact: "The traveller has heard of the Landing.", mistaken: null }]), cost: 0.001, seconds: 0.2 };
}

module.exports = { Actor, ask, said: path.join(os.tmpdir(), `community-said-fake-${process.pid}.json`) };
