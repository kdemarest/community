// Names marked tappable in what someone says, where they didn't put them in braces themselves (Ken, 12 Dec 2026: "Viviu should be
// tappable"): as {^name}, its first time in a line, outside braces and [actions]. No answer is written for one; a tap on it is said
// live. A proper name is matched as written; a Way ("the paying hand") and a story's topic in any case, the topics first, so a name
// inside one ("Sambor's bit") stays in it.
//   const mark = Marks(world, M);  mark(text, speaker, asked)   asked: the name it answers, not offered again; or left out
//   plain(text)      a text with no braces, for a terminal, the keeper and the log
//   unmarked(text)   a text as its speaker wrote it: their own braces kept, these taken out
const plain = text => text.replace(/\{\^?([^}]*)\}/g, "$1");
const unmarked = text => text.replace(/\{\^([^}]*)\}/g, "$1");
const bare = name => name.replace(/^(the|a|an) /i, "");
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function Marks(world, M) {
    let made = null; // what to look for, made anew when there are more pages
    function finders() {
        const pages = M.Pages.all(world);
        if (made && made.count === pages.length) return made;
        const firsts = pages.filter(p => p.kind === "person").map(p => p.name.split(" ")[0]);
        const forms = pages.flatMap(p => {
            const first = p.name.split(" ")[0], alone = p.kind === "person" && firsts.filter(f => f === first).length === 1;
            return [p.name, ...(alone ? [first] : [])].map(n => ({ id: p.id, n: bare(n), any: p.kind === "ways" }));
        }).filter(f => f.n.length > 2 && (f.any || /^\p{Lu}/u.test(f.n)));
        const topics = world.stories.map((st, i) => ({ id: `topic:${i}`, n: bare(st.topic), any: true })); // no pages, but a tap on one is said live all the same
        const re = (list, flags) => list.length ? new RegExp(`(?<![\\p{L}\\p{N}])(${list.sort((a, b) => b.n.length - a.n.length).map(f => escape(f.n)).join("|")})(?![\\p{L}\\p{N}])`, flags) : null;
        const byForm = new Map(forms.concat(topics).map(f => [f.any ? f.n.toLowerCase() : f.n, f.id]));
        made = { count: pages.length, all: [re(topics, "giu"), re(forms.filter(f => !f.any), "gu"), re(forms.filter(f => f.any), "giu")].filter(Boolean), id: n => byForm.get(n) || byForm.get(n.toLowerCase()) };
        return made;
    }
    return (text, speaker, asked) => {
        const find = finders();
        const done = new Set([...text.matchAll(/\{\^?([^}]*)\}/g)].map(m => find.id(bare(m[1]))).filter(Boolean)).add(speaker.id);
        if (asked) done.add(find.id(bare(asked)));
        for (const re of find.all) {
            text = text.split(/(\{[^}]*\}|\[[^\]]*\])/).map(part => /^[{[]/.test(part) ? part : part.replace(re, n => { // only outside {...} and [...]
                const id = find.id(n);
                if (!id) throw new Error(`marks: marked "${n}", which names no page`);
                if (done.has(id)) return n;
                done.add(id);
                return `{^${n}}`;
            })).join("");
        }
        return text;
    };
}

module.exports = { Marks, plain, unmarked };
