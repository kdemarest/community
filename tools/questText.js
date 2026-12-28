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

// The creatures the game has: vox's entity kinds (tools/natures.js), the town's own peoples aside, with a few notes each.
const Townsfolk = ["man", "elf", "dwarf", "gnome"];
module.exports.creatures = function () {
    const kinds = require("./natures.js").read();
    for (const k of Townsfolk) if (!kinds[k]) throw new Error(`questText: vox has no kind "${k}" (vox/tools/natures.js), one of the town's peoples left out of the creatures`);
    return Object.entries(kinds).filter(([kind]) => !Townsfolk.includes(kind)).map(([kind, r]) => {
        for (const f of ["mindless", "incorporeal", "blind"]) if (typeof r[f] !== "boolean") throw new Error(`questText: the ${kind}'s ${f} is ${JSON.stringify(r[f])}, not true or false (vox/tools/natures.js)`);
        if (!Array.isArray(r.likes)) throw new Error(`questText: the ${kind}'s likes is ${JSON.stringify(r.likes)}, not a list (vox/tools/natures.js)`);
        return { kind, notes: [r.mindless && "mindless", r.incorporeal && "incorporeal", r.blind && "blind, senses life",
            r.likes.length && "drawn to " + r.likes.join(" and ")].filter(Boolean) };
    });
};
