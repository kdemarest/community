// Checks a quest: plays it every way it could go, and says what's wrong, on which line, and how a player gets there.
//   node qdl/tools/check.js <file.quest | one of ours by name>... [--words words.json] [--reads "<command>"]
//   node qdl/tools/check.js --all        ours, every one
// --words: what the game has (check.js says the shape); without it, the pretend world's (pretend.js).
// --reads: the game's command to read a quest's abilities: given the text on its input, it prints { is: what they bring }
// (check.js, brings) or { wrong, line }. Without it, only their names are known, and whether they're right isn't said. For vox:
//   --reads "node ../vox/tools/abilities.js --check - --json"        (from community's folder)
const fs = require("fs");
const { spawnSync } = require("child_process");
const loader = require("./load.js");

const args = process.argv.slice(2);
const { Qdl, Pretend } = loader.load({ pretend: true });
const option = name => { const at = args.indexOf(name); if (at < 0) return null; const v = args.splice(at, 2)[1]; if (v === undefined) { console.error(`check: ${name} what?`); process.exit(2); } return v; };
const wordsFile = option("--words"), reads = option("--reads");
const words = wordsFile === null ? Pretend.words : JSON.parse(fs.readFileSync(wordsFile, "utf8"));
function brings(text) {
    if (text === null || reads === null) return Pretend.brings(text);
    const r = spawnSync(reads, { shell: true, input: text, encoding: "utf8" });
    let a;
    try { a = JSON.parse(r.stdout); } catch (e) { throw new Error(`check: the game's reader said nothing to be read (${reads}): ${r.stderr || r.stdout || r.error}`, { cause: e }); }
    return a.is || a; // what they bring, or what's wrong
}
const names = args[0] === "--all" ? loader.quests() : args;
if (!names.length) { console.error("check: which quest? node qdl/tools/check.js <file.quest or a name>, or --all"); process.exit(2); }
let bad = 0;
for (const name of names) {
    let q;
    try { q = Qdl.read(name.endsWith(".quest") ? fs.readFileSync(name, "utf8") : loader.quest(name)); } catch (e) {
        if (e.line === undefined) throw e; // ours, not the quest's
        bad++; console.log(`${name}: can't be read\n  ${e.message}`); continue;
    }
    const r = Qdl.check(q, words, brings(q.abilities));
    if (r.mistakes.length) bad++;
    console.log(`${name}: ${r.mistakes.length ? `${r.mistakes.length} mistakes` : "no mistakes"}. ${r.rules} rules, ${r.situations} situations${r.revisits ? `, ${r.revisits} left to revisit` : ""}`);
    r.mistakes.forEach(m => console.log(`  ${Qdl.told(m)}`));
    r.reminders.forEach(m => console.log(`  a reminder, ${Qdl.told(m)}`));
}
process.exit(bad ? 1 : 0);
