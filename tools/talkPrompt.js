#!/usr/bin/env node
// Writes "Talk Prompt.md": every word the AI playing someone is sent, for Ken to read, its line breaks as they are sent. One person of the
// town, in a game with a quest of their own: first when PLAYER comes up to them for the first time, then once the quest is under way.
// Nothing is asked of an AI, and the game is a new one, in a folder of its own. What the first talk leaves behind in them, which an AI would
// write, is written here (LEFT).
//   node tools/talkPrompt.js [quest]     the quest, by its file's name in qdl/quests; bori if none is given
const fs = require("fs");
const os = require("os");
const path = require("path");
const fake = require("./fakeModels.js");
const { ROOT } = require("./model.js");
const { Game } = require("../game/game.js");

const OUT = path.join(ROOT, "Talk Prompt.md"), quest = process.argv[2] || "bori"; // bori: the first of them, and the one Ken plays
const LEFT = { memory: "You asked PLAYER to read you your note, and told them of your trouble. They said they would see to it.", feeling: { change: 1, why: "said they would help" }, mind: [], plans: [] };
fake.pauses = false;
const ask = (model, system, user, meta) => meta.reason === "what a talk leaves behind" ? Promise.resolve({ text: JSON.stringify(LEFT), cost: 0, seconds: 0 })
    : meta.reason === "keep what was said" ? Promise.resolve({ text: "[]", cost: 0, seconds: 0 }) : fake.ask(model, system, user, meta);

(async () => {
    const dir = path.join(os.tmpdir(), `community-prompt-${process.pid}`), sent = { system: null, messages: [] };
    const Actor = (model, system) => { const a = fake.Actor(); sent.system = system; return { ...a, send: (text, ...x) => { sent.messages.push(text); return a.send(text, ...x); }, clear: () => a.clear() }; };
    const game = Game({ quest, newGame: true, models: { ...fake, Actor, ask }, files: fake.files(dir) });
    try {
        const her = game.view().quest.people[0].who, name = game.world.find(her).text.called;
        // The first time. Their set words greet the player in the game; an AI's greeting shows what it would be sent.
        await game.talk(her, [], { greet: true });
        const first = { system: sent.system, message: sent.messages.pop() };
        // The quest taken up, a reply at a time, the first of each; then the player types something.
        const talk = [];
        for (let n = 0; n < 2; n++) {
            const r = game.pick(her, game.view().quest.people[0].replies[0].id, talk.length);
            talk.push({ who: "them", text: r.line }, { who: "player", text: r.said }, ...r.once.map(o => ({ who: "them", text: o.read ? `[${o.name}: "${o.read}"]` : o.say })));
        }
        await game.bye(her, talk);
        // The next day they talk again: PLAYER types, and means the first of the replies on offer.
        await game.act({ act: "wait", hours: 24 });
        const now = game.view().quest.people[0];
        await game.talk(her, [...talk, { who: "them", text: now.line }], { say: now.replies[0].say === "I'll take it." ? "All right, hand me that bow." : now.replies[0].say });
        const later = { system: sent.system, message: sent.messages.pop() };
        if (later.system !== first.system) throw new Error("talkPrompt: what is the same for everyone changed between the two");
        const block = text => "```\n" + text + "\n```";
        fs.writeFileSync(OUT, [
            "# What the AI is sent, whole", "",
            "[Status](status.html) · [Modules](status.html?md=Modules.md)", "",
            `Written by \`node tools/talkPrompt.js\` from a new game, ${name} the one talked with. The words and the line breaks are exactly as sent. Nothing was asked of an AI.`, "",
            "- **Part 1** is the same for everyone in town. It is sent once, and kept.",
            `- **Part 2** is ${name}, when PLAYER comes up for the first time. It follows part 1.`,
            `- **Part 3** is ${name} the next day, with the quest under way. It follows part 1 too, in place of part 2. What PLAYER types there clearly means the first reply, so the AI's whole answer should be {"picks": 1}.`,
            "- What the first talk left behind in them (their memory of it, the +1) is written by the tool here. In play an AI writes it.",
            "- After that, only what PLAYER says next is sent, with the last line (\"Remember, you are...\").", "",
            `## Part 1: the same for everyone (${first.system.length.toLocaleString("en")} characters)`, "", block(first.system), "",
            `## Part 2: ${name}, the first time (${first.message.length.toLocaleString("en")} characters)`, "", block(first.message), "",
            `## Part 3: ${name}, with the quest under way (${later.message.length.toLocaleString("en")} characters)`, "", block(later.message), ""
        ].join("\n"));
        console.log(`wrote ${OUT}: ${name}`);
    }
    finally { game.close(); await game.idle(); fs.rmSync(dir, { recursive: true }); }
})().catch(e => { console.error(e); process.exit(1); });
