// The world as pages to read (Ken, 16 Dec 2026: "I lack a decent js file viewer"): canonWorld.js written out as
// Markdown in world/, one page per part and one per culture, each entry's refs linked to the entries they name, so
// the world reads in Obsidian. Written whenever canonWorld.js is (worldFile.js's writeWorld), so never stale; the
// pages are only a view: an edit to one is lost at the next write.
//   node tools/worldPages.js        writes them from canonWorld.js as it stands
//   writePages(world) -> the number of pages written
const fs = require("fs");
const path = require("path");

const DIR = path.join(__dirname, "..", "world");

// The parts of the world, by page: [page, title, the world's lists on it]. Cultures get a page each.
const PAGES = [
    ["Places", "Places", ["places"]],
    ["Civilizations", "Civilizations", ["civilizations"]],
    ["Stakes", "What is at stake", ["powers", "arcs", "conflicts"]],
    ["Guilds and human Ways", "Guilds, and the Ways every human culture shares", ["guilds", "humanWays"]],
    ["Treasures", "What a player collects", ["gifts", "relics", "transformations"]]
];
const LIST_TITLES = { places: "Places", civilizations: "Civilizations", powers: "Powers", arcs: "Arcs", conflicts: "Conflicts", guilds: "Guilds", humanWays: "The human Ways", gifts: "Gifts", relics: "Relics", transformations: "Transformations" };

// A heading Obsidian can link to: no characters its links treat as syntax.
const title = s => s.charAt(0).toUpperCase() + s.slice(1);
const heading = s => title(s.replace(/^the /i, "").replace(/[#|^[\]:]/g, " ").replace(/\s+/g, " ").trim());
const field = k => title(k.replace(/([A-Z])/g, " $1").toLowerCase());
const cultureFile = c => heading(c.name);

function writePages(world) {
    // Every entry's link, by id: its page and heading. A Way links to its owner's page.
    const links = {};
    PAGES.forEach(([file, , lists]) => lists.forEach(list => world[list].forEach(e => {
        links[e.id] = `[[${file}#${heading(e.name)}|${e.name}]]`;
        (e.ways || []).forEach(w => { links[w.id] = `[[${file}#${heading(w.name)}|${w.name}]]`; });
    })));
    world.outlands.forEach(o => { links[o.id] = `[[Outlands#${heading(o.name)}|${o.name}]]`; });
    world.factions.forEach(f => {
        links[f.id] = `[[Factions#${heading(f.name)}|${f.name}]]`;
        f.traces.forEach(t => { links[t.id] = `[[Factions#${heading(t.name)}|${t.name}]]`; });
    });
    world.cultures.forEach(c => {
        links[c.id] = `[[${cultureFile(c)}|${c.name}]]`;
        c.ways.forEach(w => { links[w.id] = `[[${cultureFile(c)}#${heading(w.name)}|${w.name}]]`; });
    });
    // A fixed id (a god, a people: Core Canon.md's, not the world's) has no page here: it stays as its id.
    const refs = e => e.refs && e.refs.length ? `*See:* ${e.refs.map(id => links[id] || title(id)).join(", ")}\n\n` : "";

    const way = (w, depth) => `${"#".repeat(depth)} ${heading(w.name)}\n\n${w.what}\n\n- *How a newcomer meets it:* ${w.shows}\n- *Breaking it:* ${w.breaks}\n- *Learning it:* ${w.teaches}\n- *What it gives:* ${w.gives}\n\n${refs(w)}`;
    // An entry's fields: a text as a paragraph, a list as bullets, Ways as headings of their own.
    const entry = (e, depth, skip) => Object.entries(e).filter(([k]) => !skip.includes(k)).map(([k, v]) =>
        k === "ways" ? v.map(w => way(w, depth + 1)).join("") :
        k === "refs" ? "" :
        Array.isArray(v) && v.every(x => (Array.isArray(x) ? x.join(" / ") : x).length < 30) ? `**${field(k)}.** ${v.map(x => Array.isArray(x) ? x.join(" / ") : x).join(", ")}\n\n` :	// names: a line, not a column
        Array.isArray(v) ? `**${field(k)}**\n\n${v.map(x => `- ${x}`).join("\n")}\n\n` :
        typeof v === "object" ? `**${field(k)}**\n\n${Object.entries(v).map(([a, b]) => `- *${a}:* ${b}`).join("\n")}\n\n` :
        `**${field(k)}.** ${v}\n\n`).join("") + refs(e);

    // A culture's Mix: how many newcomers its settlements hold, and of whom.
    const mixLine = c => { const m = world.mixes.find(x => x.culture === c.id); return `**Newcomers among them.** ${m.share}, of ${m.from.map(id => links[id] || id).join(", ")}\n\n`; };
    const pages = {};
    const note = "*Written from `canonWorld.js` by `tools/worldPages.js` each time the world is written; edits here are lost.*\n\n";
    pages.World = `# The world\n\n${note}${world.summary}\n\n**The ceiling.** ${world.ceiling}\n\n## History\n\n${world.history.map(x => `- ${x}`).join("\n")}\n\n## Pages\n\n` +
        PAGES.map(([file, t]) => `- [[${file}|${t}]]`).join("\n") + "\n- Cultures: " + world.cultures.map(c => links[c.id]).join(", ") + "\n- [[Factions|The factions]]\n- [[Outlands|The Outlands]]\n";
    // The factions (Generation.md, rule 24): each with its secret, and its traces' face and truth side by side, and its
    // culture once written whole (tools/faction.js).
    const trace = t => `### ${heading(t.name)}\n\n**Seen.** ${t.seen}\n\n**Truth.** ${t.truth}\n\n${refs(t)}`;
    pages.Factions = `# The factions\n\n${note}*The peoples with no culture in the world's towns, in factions (Generation.md, rule 24). What the free know of each, its secret, and its traces: what anyone sees, and the truth only a quest reveals.*\n\n` +
        world.factions.map(f => `## ${heading(f.name)}\n\n*${title(f.people)}; holds ${f.places.map(id => links[id] || id).join(", ")}.*\n\n**Known.** ${f.known}\n\n**Secret.** ${f.secret}\n\n**Regard**\n\n${f.regard.map(x => `- ${x}`).join("\n")}\n\n${refs(f)}` +
            f.traces.map(trace).join("") +
            (f.culture ? `### Their culture\n\n${entry(f.culture, 3, ["id", "name", "people"])}` : `### Their culture\n\nOnly sketched: \`node tools/faction.js ${f.id}\` writes it, when a quest first needs one of them.\n\n`)).join("");
    pages.Outlands = `# The Outlands\n\n${note}*Far lands, each with its one people: cultures never visited, so kept to two lines apiece. No traveller of this game will reach them; they are known only from their people who turn up in the world's towns, who may tell anything of home that fits these lines.*\n\n` +
        world.outlands.map(o => `## ${heading(o.name)}\n\n${o.land}\n\n*${title(o.people)}.* ${o.folk}\n\n**Names.** ${o.names.join(", ")}\n\n`).join("");
    PAGES.forEach(([file, t, lists]) => {
        pages[file] = `# ${t}\n\n${note}` + lists.map(list => (lists.length > 1 ? `## ${LIST_TITLES[list]}\n\n` : "") +
            world[list].map(e => `${lists.length > 1 ? "###" : "##"} ${heading(e.name)}\n\n${entry(e, lists.length > 1 ? 3 : 2, ["id", "name"])}`).join("")).join("");
    });
    world.cultures.forEach(c => {
        const kit = world.kits[c.id];
        pages[cultureFile(c)] = `# ${title(c.name)}\n\n${note}*${title(c.people)}; their salt is counted in ${c.measure.join(" / ")}. [[World|The world]]*\n\n` +
            entry(c, 1, ["id", "name", "people", "measure"]) + mixLine(c) +
            (kit ? `## Their kit\n\n*What every settlement of theirs shares: names, and what the sim's jobs and places are among them (tools/kit.js).*\n\n${entry(kit, 2, [])}` : "## Their kit\n\nNone yet: `node tools/kit.js " + c.id + "` writes it.\n\n");
    });

    // The folder holds only these pages: one left from an earlier world (a culture renamed) goes.
    fs.mkdirSync(DIR, { recursive: true });
    const names = Object.keys(pages).map(p => p + ".md");
    fs.readdirSync(DIR).filter(f => f.endsWith(".md") && !names.includes(f)).forEach(f => fs.unlinkSync(path.join(DIR, f)));
    Object.entries(pages).forEach(([p, text]) => fs.writeFileSync(path.join(DIR, p + ".md"), text));
    return names.length;
}

if (require.main === module) {
    const { readWorld } = require("./worldFile.js");
    const n = writePages(readWorld().world);
    console.log(`worldPages: wrote ${n} pages to ${DIR}`);
}

module.exports = { writePages, DIR };
