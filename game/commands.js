// Slash commands (Ken, 13 Dec 2026: "when I type slash, a hint list comes up"): every action the player may do, as `/verb arg arg…`, and
// with `/test verb arg…` any action at all, done unilaterally. Read from the sim's own table of verbs, so a new verb is a command at once.
//   const commands = Commands({ world, M, about, acts, judged })     acts: the menu's own (game/player.js)
//   commands.list(person)          the hint list: [{ command, args, summary }]; in talk with someone (person), a `to` that is a person is
//                                  them, and left out
//   commands.parse(line, person)   { verb, args, test }: arguments in order, the last that is text taking the rest of the line; "me" is
//                                  the player. Loud for anything it can't read
//   commands.run(line, person)     done: by the menu's own act where there is one, else the verb itself, as the player or, with /test, a
//                                  test. A promise of what someone it was done before is told, in words
const NUMBERS = ["amount", "hours", "level", "price", "difficulty", "tomeLevel", "delta"];

function Commands({ world, M, about, acts, judged }) {
    const { Verbs } = M, me = world.player.id;
    // Arguments a command fills itself: a new thing's id when the verb names it (made from the name), and its item kind (judged).
    const made = (x, a) => (a.type === "newThing" && x.args.some(b => b.id === "name")) || a.type === "itemKind";
    const toThem = (person, a) => !!person && a.id === "to" && a.type === "person";
    const wanted = (x, test, person) => x.args.filter(a => test || (a.id !== x.actorAs && !toThem(person, a) && !made(x, a)));
    const idFor = name => { const stem = (name.toLowerCase().match(/[a-z]+/g) || ["thing"]).pop(); let id = stem, n = 1; while (world.find(id) || world.register[id]) id = `${stem}${++n}`; return id; };

    function parse(line, person) {
        const m = /^\/(test\s+)?(\S+)\s*(.*)$/.exec(line.trim());
        if (!m) throw new Error(`play: a command is /verb and its arguments (or /test verb …), not "${line}"`);
        const test = !!m[1], verb = m[2], x = Verbs.hash[verb], name = `/${test ? "test " : ""}${verb}`;
        if (!x || x.kind !== "action") throw new Error(`play: no action "${verb}" (type / for the list)`);
        if (!test && !x.callers.includes("actor")) throw new Error(`play: ${verb} isn't PLAYER's to do; /test ${verb} does it unilaterally`);
        const list = wanted(x, test, person), words = m[3] ? m[3].split(/\s+/) : [], args = {};
        list.forEach((a, i) => {
            if (!words.length) { if (!a.optional) throw new Error(`play: ${name} needs ${list.slice(i).filter(b => !b.optional).map(b => b.id).join(", ")}`); return; }
            const rest = a.type === "text" && list.slice(i + 1).every(b => b.optional), word = rest ? words.splice(0).join(" ") : words.shift();
            args[a.id] = NUMBERS.includes(a.type) ? Number(word) : word === "me" ? me : word;
            if (NUMBERS.includes(a.type) && !Number.isInteger(args[a.id])) throw new Error(`play: ${a.id} is a whole number, not "${word}"`);
        });
        if (words.length) throw new Error(`play: ${name} takes ${list.map(a => a.id).join(", ") || "nothing"}; "${words.join(" ")}" is left over`);
        if (!test) {
            if (x.args.some(a => toThem(person, a))) args.to = person;
            if (x.actorAs) args[x.actorAs] = me;
            const fresh = x.args.find(a => a.type === "newThing");
            if (fresh && args.name) args[fresh.id] = idFor(args.name);
        }
        return { verb, args, test };
    }
    return {
        parse,
        list(person) {
            const row = (id, x, test) => ({ command: test ? `test ${id}` : id, args: wanted(x, test, person).map(a => a.optional ? `[${a.id}]` : a.id), summary: test ? `${x.summary} (a test's: done unilaterally)` : x.summary });
            const actions = Object.entries(Verbs.hash).filter(([, x]) => x.kind === "action");
            return [...actions.filter(([, x]) => x.callers.includes("actor") && x.actorAs !== undefined).map(([id, x]) => row(id, x, false)), ...actions.map(([id, x]) => row(id, x, true))];
        },
        async run(line, person) {
            const { verb, args, test } = parse(line, person), own = Verbs.hash[verb].actorAs;
            if (verb === "craft" && !test) {
                const j = await judged(args.name);
                if (!j.ok) throw new Error(`play: ${args.name} couldn't exist in this world: ${j.why}`);
                args.kind = j.kind.id;
            }
            const shown = Object.fromEntries(Object.entries(args).filter(([k]) => test || k !== own)), menu = !test && acts[verb];
            if (person) about.before(world.personAnywhere(person, true));
            about.remember();
            if (menu) await menu(shown);
            else {
                const r = Verbs.call(world, verb, args, test ? { role: "test" } : { role: "actor", person: me });
                if (!r.ok) throw new Error(`play: the sim refuses: ${r.refused}`);
            }
            const what = `${verb} (${Object.entries(shown).map(([k, v]) => `${k}: ${about.words(v)}`).join(", ")})`;
            if (!menu) about.deed(`PLAYER did ${what}${test ? ", by a test" : ""}.`);
            about.remember();
            return `(PLAYER does it in the world: ${what}. It is done.)`;
        }
    };
}

module.exports = { Commands };
