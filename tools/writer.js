// What the tools that write a world, a town, a kit or a faction share: what every writer is given, and how one is asked.
//   given()   { coreCanon, rules, sources }: vox's Core Canon.md, the rules for the writer (Generation.md, between its two markers), and
//             vox's digest of the Flogue documents (Sources.md)
//   const { data, cost, fresh } = await written({ what, model, system, user, check, meta, keep, useKept, log })
//             data: the answer, a JSON object, once check finds nothing wrong with it (asked once more with its errors, if it does).
//               check  answer => a list of what is wrong with it, in words
//               meta   the ledger's: { role, reason } (tools/claude.js)
//               keep   n => the file its nth answer is kept in, as it came, before it is checked: so a fault in a check costs no call,
//                      for the next run checks the kept ones first. useKept false: they are asked for anew. No keep: not kept
//             cost: US dollars at API prices; fresh: whether the AI was asked at all
//   today()   the date, for a file's note
//   const one = once();  one(id, make)   make()'s promise, one at a time for an id: whoever wants it meanwhile waits on the same one
const fs = require("fs");
const path = require("path");
const { ROOT } = require("./model.js");
const { ask } = require("./claude.js");
const { asked, json } = require("./asked.js");

function given() {
    const read = file => { if (!fs.existsSync(file)) throw new Error(`writer: no ${file} (vox is cloned beside community: setup.sh)`); return fs.readFileSync(file, "utf8"); };
    const guidance = path.join(ROOT, "..", "vox", "guidance");
    const rules = read(path.join(ROOT, "Generation.md")).match(/<!-- tools\/world\.js gives the writer[^>]*-->\s*([\s\S]*?)<!-- end of the rules for the writer -->/);
    if (!rules) throw new Error("writer: Generation.md has no rules for the writer between its two markers");
    return { coreCanon: read(path.join(guidance, "Core Canon.md")), rules: rules[1].trim(), sources: read(path.join(guidance, "Sources.md")) };
}

async function written({ what, model, system, user, check, meta, keep = null, useKept = true, log = console.log }) {
    let n = 0, fresh = false;
    const got = await asked({
        what, tries: 2,
        async ask(problem) {
            const file = keep && keep(++n);
            if (file && useKept && fs.existsSync(file)) { log(`${what}: answer ${n} kept from before; checking it again`); return { text: fs.readFileSync(file, "utf8"), cost: 0, seconds: 0 }; }
            fresh = true;
            const a = await ask(model, system, problem ? `${user}\n\nYour last answer had these errors; answer again, whole, with them fixed:\n- ${problem.why}` : user, meta);
            log(`${what}${problem ? " (again)" : ""}: ${a.seconds.toFixed(0)} s, $${a.cost.toFixed(3)} at API prices`);
            if (file) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, a.text); }
            return a;
        },
        read(text) {
            const data = json(text), errors = check(data);
            if (errors.length) throw new Error(errors.join("\n- "));
            return data;
        }
    });
    return { data: got.value, cost: got.cost, fresh };
}

const today = () => new Date().toISOString().slice(0, 10);

function once() {
    const making = new Map();
    return (id, make) => {
        if (!making.has(id)) making.set(id, make().finally(() => making.delete(id)));
        return making.get(id);
    };
}

module.exports = { given, written, today, once };
