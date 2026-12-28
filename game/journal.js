// The journal of a game's testing, and the log of its talk, in a folder of theirs (.cache/notes, or a test's own).
//   const journal = Journal({ dir, world, M, prompt, view })
//   journal.note({ kind, text, person, talk, ... })   /note and /undo: a line of notes.jsonl: when, the game's time, what Ken said, whom
//        he was talking with, the talk, all their AI was given, the menu, and the sim's save by its hash (saves/<hash>.json, written
//        once). An undo is a note too, with the answer taken back. Returns where it went: { notes, save }
//   journal.said(person, kind, entry)                 every talk (Ken, 26 Dec 2026: "I don't know if you keep logs of my interactions,
//        but you should"): a line of talks.jsonl for each thing said, as it is done. kind: greeting, say, tap, quest, undo, bye or failed
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

function Journal({ dir, world, M, prompt, view }) {
    const named = id => id ? world.find(id).text.called : null;
    return {
        note(entry) {
            const saves = path.join(dir, "saves"), notes = path.join(dir, "notes.jsonl");
            fs.mkdirSync(saves, { recursive: true });
            const text = M.Save.write(world.sim), hash = crypto.createHash("sha1").update(text).digest("hex").slice(0, 12), save = path.join(saves, `${hash}.json`);
            if (!fs.existsSync(save)) fs.writeFileSync(save, text);
            const person = entry.person || null;
            fs.appendFileSync(notes, `${JSON.stringify({ at: new Date().toISOString(), game: world.clock.now, ...entry, person, name: named(person), context: person && M.Context.text(prompt(person).parts), menu: view(), save: hash })}\n`);
            return { notes, save };
        },
        said(person, kind, entry) {
            fs.mkdirSync(dir, { recursive: true });
            fs.appendFileSync(path.join(dir, "talks.jsonl"), `${JSON.stringify({ at: new Date().toISOString(), play: world.game.id, game: world.clock.now, person, name: named(person), kind, ...entry })}\n`);
        }
    };
}

module.exports = { Journal };
