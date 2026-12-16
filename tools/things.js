// Whether a thing someone makes or buys could exist in Delkus, and which item kind it is (Ken, 14 Dec 2026: "if I
// attempt to craft something that doesn't exist in the world, I think we should send it to the author for a judgment
// on whether such a thing would exist in this world. for now it is not to judge whether I have the skill to craft it,
// nor the materials"). One Sonnet call per new thing named, kept by its words, so a second lantern costs nothing:
//   - it could not exist here (a cyclotron, an AK-47): refused, with why;
//   - it is one of the item kinds there are: that kind;
//   - it is new: a placeholder item kind, { id, name, brief, carried | stands, use }, proposed into itemKinds.json.
// Item kinds (Ken and vox, 13 Dec 2026): the specific thing (sword, oil lamp), its use the broad class (weapon, light).
// vox holds the master tables; until its item kinds table (vox's S4) exists, community keeps the kinds it proposes
// here, each marked placeholder, for vox to take in. How a kind looks is vox's to build: stubbed (look: null).
// itemKinds.json is a list of rows, each { id, name, brief, carried, use, look, placeholder, by, said }: id lowercase
// words with spaces, unique and never renamed (vox keys things by it); name, what is shown; said, the words it was
// named by (a thing named so again costs no call).
//   const things = Things({ ask, world: Context.chatWorldText(), file })   file: itemKinds.json (a test's: its own copy)
//   await things.judge(words) -> { ok: true, kind, fresh (a new kind), cost } | { ok: false, why, cost }
//   things.kinds() -> every item kind, { id: kind }
const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "..", "itemKinds.json"); // the real one, tracked: tests pass a copy of their own
const MODEL = "sonnet"; // Ken, 14 Dec 2026, d2
const USES = ["food", "drink", "tool", "weapon", "armour", "clothing", "container", "light", "furniture", "fixture", "door", "medicine", "potion", "trade good", "treasure", "book", "toy", "instrument", "ritual", "other"];

const SYSTEM = `You judge things for a fantasy world, Delkus: whether a thing someone makes or buys could exist in it, and what it is. Judge only whether such a thing could exist in this world, as its peoples live: not whether this person has the skill or the materials to make it. A cyclotron or an AK-47 could not; a lantern, a crowbar or a charm could. When in doubt, it could, if any people of the world could make it.

If it could, say which of the item kinds listed below it is, when one is the same sort of thing (a "tin lantern" is an "oil lamp" kind if that is the same thing; a "crowbar" is not a "hammer"). If none is, make a new item kind for it: id (lowercase words with spaces, the thing in general, not this one: "crowbar" or "oil lamp", not "iron crowbar"), name (what is shown, plain and general: "crowbar"), brief (a few words for a list: "an iron bar with a claw end"), carried (true: it goes in a pack) or false (it stands in the world: furniture, a fixture, a door, a big container), and use, one of: ${USES.join(", ")}.

Answer with JSON only, no other words, one of:
{"exists": false, "why": "<one short sentence, in the world's terms>"}
{"exists": true, "kind": "<an id from the list>"}
{"exists": true, "newKind": {"id": "...", "name": "...", "brief": "...", "carried": true, "use": "..."}}`;

function Things({ ask, world, file }) {
    if (typeof ask !== "function" || typeof world !== "string" || !world || typeof file !== "string") throw new Error("Things: { ask, world, file } (the model call, the world in brief: Context.chatWorldText(), and the item kinds' file)");
    // The file is a list of item kinds, nothing else (vox's S4 reads it, and checks every field: vox, 14 Dec 2026).
    const table = { kinds: JSON.parse(fs.readFileSync(file, "utf8")) };
    if (!Array.isArray(table.kinds)) throw new Error(`Things: ${file} isn't a list of item kinds`);
    const byId = new Map(table.kinds.map(k => [k.id, k]));
    const norm = words => words.toLowerCase().replace(/^(a|an|the|some) /, "").replace(/[^\p{L}\p{N} '-]/gu, "").trim();
    const judged = new Map(); // words -> a refusal, this run (a kind found is kept on the kind, in said)
    const found = words => table.kinds.find(k => k.said.includes(norm(words)) || norm(k.name) === norm(words));
    const save = () => fs.writeFileSync(file, JSON.stringify(table.kinds, null, 1) + "\n");
    function bad(text, why) { throw new Error(`Things: the judge's answer ${why}: ${text.slice(0, 300)}`); }
    async function judge(words) {
        if (typeof words !== "string" || !norm(words)) throw new Error("Things.judge: the words for the thing");
        const known = found(words);
        if (known) return { ok: true, kind: known, fresh: false, cost: 0 };
        if (judged.has(norm(words))) return { ...judged.get(norm(words)), cost: 0 };
        const list = table.kinds.length ? table.kinds.map(k => `${k.id}: ${k.brief}`).join("\n") : "(none yet)";
        const a = await ask(MODEL, `${SYSTEM}\n\nThe world:\n${world}\n\nThe item kinds there are:\n${list}`, JSON.stringify({ thing: words }), { role: "tool", reason: "judge a thing made or bought" });
        let t;
        try { t = JSON.parse(a.text.trim().replace(/^```(json)?\s*|\s*```$/g, "")); } catch (e) { bad(a.text, `isn't JSON (${e.message})`); }
        if (t.exists === false) {
            if (typeof t.why !== "string" || !t.why) bad(a.text, "refuses with no why");
            const out = { ok: false, why: t.why };
            judged.set(norm(words), out);
            return { ...out, cost: a.cost };
        }
        if (t.exists !== true) bad(a.text, "says neither exists true nor false");
        let kind, fresh = false;
        if (t.kind !== undefined) {
            kind = byId.get(t.kind);
            if (!kind) bad(a.text, `names a kind not in the list ("${t.kind}")`);
        } else {
            const k = t.newKind;
            if (!k || !/^[a-z]+( [a-z]+)*$/.test(k.id) || typeof k.name !== "string" || typeof k.brief !== "string" || typeof k.carried !== "boolean" || !USES.includes(k.use)) bad(a.text, "gives no new kind of { id (lowercase words with spaces), name, brief, carried, use }");
            if (byId.has(k.id)) { kind = byId.get(k.id); } // the same kind, under its id: kept by these words too
            else {
                kind = { id: k.id, name: k.name, brief: k.brief, carried: k.carried, use: k.use, look: null, placeholder: true, by: "community", said: [] };
                table.kinds.push(kind);
                byId.set(kind.id, kind);
                fresh = true;
            }
        }
        kind.said.push(norm(words));
        save();
        return { ok: true, kind, fresh, cost: a.cost };
    }
    return { judge, kinds: () => Object.fromEntries(byId) };
}

module.exports = { Things, FILE, USES };
