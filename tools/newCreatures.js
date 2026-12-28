#!/usr/bin/env node
// Every creature new to the world that community has written (plan-new-creatures.md, f7): each text that brings one, whose it is,
// and where it was written. vox makes from it the list of those with no body of their own yet ("vox needs.md", 28 Dec 2026):
// it learns of one by itself only when the player comes to it. They are in the quests of the quest language (qdl/quests/) and
// in the town's stories (canonData.js, a foe's newKind). vox reads each text (tools/voxText.js); one it can't take is loud.
//
//   node tools/newCreatures.js           to read
//   node tools/newCreatures.js --json    on one line: [ { owner, from, kinds: [ { kind, like } ], text } ]
//                                        owner, whose text it is, as abilities(owner) answers in a game; kind, as staged tells it
//                                        (beast@TheNote); like, a kind of vox's; from, in words; text, whole
//   node tools/newCreatures.js --test    its tests, on a quest and a story made up for them
const voxText = require("./voxText.js");
const loader = require("../qdl/tools/load.js");

// quests: [{ from, text }], each a quest file's text; stories: the town's; model: tools/model.js's.
function every({ quests, stories, model: { Sim }, reads }) {
    const { Qdl } = loader.load(), texts = [];
    for (const { from, text } of quests) { const q = Qdl.read(text); if (q.abilities !== null) texts.push({ owner: q.name, from, text: q.abilities }); }
    stories.forEach((st, i) => st.foes.forEach((f, j) => { if (f.newKind) texts.push({ owner: Sim.foeId(i, j, f.role), from: `the town's story "${st.title}": ${f.name}`, text: f.newKind }); }));
    return texts.map(t => {
        const is = reads(t.text);
        if (is.wrong) throw new Error(`newCreatures: ${t.from}: ${is.wrong}`);
        const names = is.creatures || []; // vox's answer has none while it can't make one, and refuses a text that tries
        return { owner: t.owner, from: t.from, kinds: names.map(name => ({ kind: `${name}@${t.owner}`, like: is.like[name] })), text: t.text };
    }).filter(t => t.kinds.length);
}

module.exports = { every };

if (require.main === module) {
    const model = require("./model.js").load(), stories = model.Canon.Data.quests.stories;
    if (process.argv.includes("--test")) {
        const assert = require("assert"), { reads, vox } = voxText.tested();
        if (vox) console.log(`(vox can't read a creature yet, "${vox}": a stand-in reads them here)`);
        const quest = { from: "a test's quest", text: loader.quest("bori").replace("  // what the world decides", '  abilities { creature beast like waterSnake { looks "a snake" } }\n\n  // what the world decides') };
        const well = { from: "the well", text: loader.quest("blackWell") }, foe = { role: "power", name: "the Net-Taker", kind: "netTaker", newKind: 'creature netTaker like caveLamprey { looks "a warped beast" }' };
        const made = [{ title: "A", foes: [] }, { title: "B", foes: [{ role: "evil", name: "a rat", kind: "giant rat" }, foe] }];
        const got = every({ quests: [quest, well], stories: made, model, reads });
        assert.deepStrictEqual(got.map(({ text, ...x }) => x), [
            { owner: "TheNote", from: "a test's quest", kinds: [{ kind: "beast@TheNote", like: "water snake" }] },
            { owner: "f2bpower", from: 'the town\'s story "B": the Net-Taker', kinds: [{ kind: "netTaker@f2bpower", like: "cave lamprey" }] }]);
        assert(got[0].text.trim().startsWith("creature beast") && got[1].text === foe.newKind);
        assert.throws(() => every({ quests: [], stories: [{ title: "C", foes: [{ ...foe, newKind: 'creature netTaker like moonBat { looks "x" }' }] }], model, reads }), /the Net-Taker: .*moonBat/);
        console.log("newCreatures --test: passed");
    } else {
        const all = every({ quests: loader.quests().map(n => ({ from: `the quest file qdl/quests/${n}.quest`, text: loader.quest(n) })), stories, model, reads: voxText.reads });
        if (process.argv.includes("--json")) console.log(JSON.stringify(all));
        else console.log(all.length ? all.map(t => `${t.kinds.map(k => `${k.kind}, like the ${k.like}`).join("; ")}\n  in ${t.from}\n${t.text.trim().replace(/^/gm, "  ")}`).join("\n\n") : "No creature new to the world is written yet.");
    }
}
