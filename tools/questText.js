// What a quest's writers read (tools/canon.js, the town's stories; tools/questPlan.js, a quest's design): each resident
// briefly, and each card as drawn and cast. require("./questText.js")(context, world) -> { resident, cardText }.
module.exports = function (context, world) {
    const { Canon, Mind, QuestTypes } = context;
    const v = world.verbs;
    // Each resident, briefly: what the story is written from.
    function resident(p) {
        const m = Mind.sheet(p, ["identity", "role", "relationships", "secrets", "goals", "home"]);
        const strong = Object.entries(p.mind.relationships).filter(([id, r]) => id !== "player" && Math.abs(r.value) >= 20 && v.isAlive(id))
            .map(([id, r]) => `${id} ${r.value > 0 ? "+" : ""}${r.value}${r.reasons.length ? " (" + r.reasons.slice(0, 2).join("; ") + ")" : ""}`);
        return [
            `${p.id}: ${v.name(p.id)}, ${p.age}, ${p.isMale ? "man" : "woman"}; ${p.jobType.id}${p.venue ? " at " + p.venue.text.name : ""}`,
            m.home ? `  home with: ${m.home.join(", ")}` : "  lives alone",
            strong.length ? `  strong feelings: ${strong.join("; ")}` : null,
            p.mind.secrets.length ? `  secrets: ${p.mind.secrets.map(s => s.text).join("; ")}` : null,
            p.mind.goals.length ? `  wants: ${p.mind.goals.join("; ")}` : null
        ].filter(Boolean).join("\n");
    }
    // The cards as the writer reads them.
    const placeName = id => Canon.World.places.find(p => p.id === id).name;
    function cardText(c, i) {
        const t = QuestTypes.find(c.type), index = Canon.refIndex(Canon.World);
        const e = index[c.subject.id] && index[c.subject.id].entry; // the town, as a subject, has no entry
        const about = e ? `: ${e.text || e.seed || e.what || e.summary}` : "";
        const who = id => `${v.name(id)} (${id})`;
        const roles = Object.entries(c.roles).map(([id, x]) => `    ${id} (${t.roles[id].is}${t.roles[id].refuses ? "; refuses to act" : ""}${t.roles[id].claimant ? "; a claimant the ending may choose" : ""}): ${x.person ? who(x.person) + (x.becomes ? `, who takes up the work of a ${x.becomes} for it` : "") : "someone from outside town, unnamed here"}`);
        const away = c.away.map(a => a.kind === null
            ? `    ${a.hint}: a new Area, ${a.area}, off ${placeName(a.largo)} (a largo, ${Canon.largoKind(Canon.World.places.find(p => p.id === a.largo)).text}; it lets onto: ${Canon.largoKind(Canon.World.places.find(p => p.id === a.largo)).letsOnto.join(", ")})`
            : `    ${a.hint}: ${a.name}, a place of the world (${a.kind})`);
        const where = id => id === null ? "in " + Canon.Data.settlement.name : (c.away.find(a => a.area === id).name || id); // null: the home settlement
        return [
            `Card ${i + 1}, ${c.slot === "concern" ? "the Town Concern" : c.slot === "arc" ? "the world arc" : "one of the others"}: ${t.name}, ${t.shape}. About ${c.subject.name} (${c.subject.axis})${about}`,
            `  Its twist: ${c.twist}.${c.complication ? ` Its complication: ${QuestTypes.complications.find(x => x.id === c.complication).is}.` : ""}`,
            `  The player may: ${t.acts.join(", ")}. It may end: ${t.ends.join("; ")}.`,
            "  Cast:", ...roles,
            c.pointers.length ? `  Points the way to it: ${c.pointers.map(who).join(", ")}` : null,
            `  Its hooks, in order: ${c.hooks.map(h => `${h} (${QuestTypes.hooks[h].is})`).join("; ")}`,
            away.length ? "  It goes to:" : "  It stays in town.", ...away,
            c.things.length ? `  Things it puts in the world: ${c.things.map(x => `"${x.is}" ${x.with ? "carried by the " + x.with : x.town ? "in town" : "at " + where(x.at)}`).join("; ")}` : null,
            c.foes.length ? `  Fought: ${c.foes.map(f => `the ${f.role}${f.at ? " at " + where(f.at) : ""}`).join("; ")}` : null
        ].filter(Boolean).join("\n");
    }

    return { resident, cardText };
};

// The creatures the game has: vox's entity kinds (../vox/js/entities.js, Senses), people aside, with a few notes each.
module.exports.creatures = function () {
    const fs = require("fs"), path = require("path"), model = require("./model.js");
    const ENTITIES = path.join(model.ROOT, "..", "vox", "js", "entities.js");
    if (!fs.existsSync(ENTITIES)) throw new Error(`questText: no ${ENTITIES}: clone vox beside community`);
    const sensesBlock = fs.readFileSync(ENTITIES, "utf8").split("let Senses = {")[1];
    if (!sensesBlock) throw new Error(`questText: ${ENTITIES} has no "let Senses = {", where the entity kinds were`);
    const creatures = sensesBlock.split("\n\t};")[0].split("\n").map(l => l.match(/^\t\t(?:'([^']+)'|(\w+)):\s*(.*)$/)).filter(Boolean)
        .map(m => ({ kind: m[1] || m[2], rest: m[3] })).filter(c => !["default", "man", "elf", "dwarf"].includes(c.kind))
        .map(c => ({ kind: c.kind, notes: [/mind: false/.test(c.rest) && "mindless", /incorporeal: true/.test(c.rest) && "incorporeal",
            /blind: true/.test(c.rest) && "blind, senses life", (c.rest.match(/likes: '([^']+)'/) || [])[1] && "drawn to " + c.rest.match(/likes: '([^']+)'/)[1]].filter(Boolean) }));
    if (creatures.length < 15) throw new Error(`questText: only ${creatures.length} entity kinds read from ${ENTITIES}; its Senses table has changed shape`);
    return creatures;
};
