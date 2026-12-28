// Reads what the AI playing someone answers, once, and checks all of it (talk/instructions.js says how it is written): what they say, a
// line of ---, and a JSON object with the rest.
//   split(text)                  { said, rest }: what they say, and the JSON after the --- line (null with none)
//   answers(rest, names, { offered })   { taps, replies, acts, button }, or throws an Error saying what is wrong
//       taps      { name: what they'd say to it }, one for each of names (those in braces in what they said)
//       replies   what PLAYER may answer, [{ say, does }] (talk/acts.js); [] most turns
//       acts      what was done, as written (talk/acts.js); [] most turns
//       button    one they turned on or took back, or null
//   pick(text, offered)          the number of the set reply their whole answer names (talk/instructions.js, matter), from 0; null when it
//                                is an answer of any other kind. offered: how many are on offer; one that isn't throws
//   maybePick(text)              whether what has come so far may yet be such an answer (nothing of it is shown)
//   names(text)                  the names in braces in a text, but those marked afterwards (talk/marks.js)
const { json } = require("../tools/asked.js");
const { actProblem, replyProblem, TURNED_ON } = require("./acts.js");

const names = text => [...text.matchAll(/\{([^^}][^}]*)\}/g)].map(m => m[1]);
const OTHERS = ["replies", "acts", "button"]; // what the JSON object holds beside the answers to names

function split(text) {
    const parts = text.split(/\n-{3,}\s*\n/);
    if (parts.length === 2) return { said: parts[0].trim(), rest: parts[1] };
    return { said: text.split(/\n\s*(\{|```)/)[0].trim(), rest: null }; // with no --- line, what came before any JSON
}
function listOf(o, key, problem) {
    if (o[key] === undefined) return []; // left out, as most turns do
    if (!Array.isArray(o[key])) throw new Error(`"${key}" is a list, not ${JSON.stringify(o[key])}`);
    const bad = o[key].map(problem).find(Boolean);
    if (bad) throw new Error(bad);
    return o[key];
}
function answers(rest, wanted) {
    if (rest === null) throw new Error("the reply had no --- line before its JSON object");
    const o = json(rest);
    if (!o || typeof o !== "object" || Array.isArray(o)) throw new Error("the part after --- isn't a JSON object of { name: answer }");
    // Keyed by the braced names as written; the AI may add or drop an article ("{Landing}" answered as "the Landing").
    const plain = n => n.toLowerCase().replace(/^(the|a|an) /, "").trim();
    const given = new Map(Object.entries(o).filter(([k]) => !OTHERS.includes(k)).map(([k, x]) => [plain(k), x]));
    const missing = wanted.filter(n => typeof given.get(plain(n)) !== "string" || !given.get(plain(n)).trim());
    if (missing.length) throw new Error(`no answer for ${missing.map(n => `"${n}"`).join(", ")} (there are answers for: ${[...given.keys()].join(", ") || "none"})`);
    if (o.button !== undefined && !TURNED_ON.includes(o.button)) throw new Error(`"button" is one of ${TURNED_ON.join(", ")}, not ${JSON.stringify(o.button)}`);
    return {
        taps: Object.fromEntries(wanted.map(n => [n, given.get(plain(n))])),
        replies: listOf(o, "replies", replyProblem).map(r => ({ say: r.say.trim(), does: r.does })),
        acts: listOf(o, "acts", actProblem),
        button: o.button === undefined ? null : o.button // most turns say nothing of one
    };
}

const bare = text => text.trim().replace(/^```(json)?\s*|\s*```$/g, "").replace(/^-{3,}\s*/, "");
const maybePick = text => /^(`{0,3}(json)?\s*|-{0,3}\s*)?(\{\s*("(p(i(c(k(s("[^]*)?)?)?)?)?)?)?)?$/.test(text.trimStart());
function pick(text, offered) {
    const m = /^\{\s*"picks"\s*:\s*(-?\d+)\s*\}/.exec(bare(text));
    if (!m) return null;
    const n = Number(m[1]);
    if (n < 1 || n > offered) throw new Error(offered ? `there is no reply ${n} for PLAYER to give now (there ${offered === 1 ? "is only 1" : `are 1 to ${offered}`}): name one of those only if PLAYER clearly meant it, else answer as yourself` : `PLAYER has no set replies now, so there is none to pick: answer as yourself`);
    return n - 1;
}

module.exports = { split, answers, pick, maybePick, names };
