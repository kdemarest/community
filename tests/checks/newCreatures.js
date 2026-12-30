// The list of every creature new to the world (tools/newCreatures.js), on a quest and a story made up for it.
//   check:newCreatures
const assert = require("assert");
const loader = require("../../qdl/tools/load.js");
const { every } = require("../../tools/newCreatures.js");
const { Sim } = require("../../tools/model.js").load();
const { reads, vox } = require("../voxText.js").tested();
if (vox) console.log(`     (vox can't read a creature yet, "${vox}": a stand-in reads them here)`);

const quest = { from: "a test's quest", text: loader.quest("bori").replace("  // what the world decides", '  abilities { creature beast like waterSnake { looks "a snake" } }\n\n  // what the world decides') };
const well = { from: "the well", text: loader.quest("blackWell") }, foe = { role: "power", name: "the Net-Taker", kind: "netTaker", newKind: 'creature netTaker like caveLamprey { looks "a warped beast" }' };
const made = [{ title: "A", foes: [] }, { title: "B", foes: [{ role: "evil", name: "a rat", kind: "giant rat" }, foe] }];
const got = every({ quests: [quest, well], stories: made, foeId: Sim.foeId, reads });
assert.deepStrictEqual(got.map(({ text, ...x }) => x), [
    { owner: "TheNote", from: "a test's quest", kinds: [{ kind: "beast@TheNote", like: "water snake" }] },
    { owner: "f2bpower", from: 'the town\'s story "B": the Net-Taker', kinds: [{ kind: "netTaker@f2bpower", like: "cave lamprey" }] }]);
assert(got[0].text.trim().startsWith("creature beast") && got[1].text === foe.newKind);
assert.throws(() => every({ quests: [], stories: [{ title: "C", foes: [{ ...foe, newKind: 'creature netTaker like moonBat { looks "x" }' }] }], foeId: Sim.foeId, reads }), /the Net-Taker: .*moonBat/);
console.log("newCreatures: all passed");
