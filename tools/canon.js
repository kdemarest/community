#!/usr/bin/env node
// Writes the canon (canon.js, Plan.md phase 6: the world, region, culture and settlement every mind in
// the town shares) with the author model, into canonData.js, which the page and the tools load.
//   node tools/canon.js [--model opus] [--brief "<more for the writer>"]   writes canonData.js
//   node tools/canon.js --print                                           prints the canon as it is
// Through claude -p on the subscription (tools/claude.js). The answer is checked against canon.js's
// shape before anything is written; a bad answer writes nothing.
const fs = require("fs");
const path = require("path");
const model = require("./model.js");
const { ask, jsonBlock } = require("./claude.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const MODEL = value("--model") || "opus"; // the default writer: the canon is written once, so the best
const MORE = value("--brief") || "";       // optional: Ken's wishes for this canon
const OUT = path.join(model.ROOT, "canonData.js");

const context = model.load({}, { canon: argv.includes("--print") }); // writing it: without the old one, which may be missing or broken
const { Canon } = context;

if (argv.includes("--print")) {
    if (!Canon.Data) throw new Error("canon: there is no canon yet: node tools/canon.js writes it");
    Object.keys(Canon.shape).forEach(part => console.log(`## ${part}\n${Canon.text(part)}\n`));
    process.exit(0);
}

// What the town is, from a town (seed 42): its kinds of workplace and its jobs.
const sim = new context.Sim({ population: 60, clockRate: 1.0, seed: 42 });
const venues = [...new Set(sim.world.venueList.list.map(v => v.type.id))];
const jobs = [...new Set(sim.world.personList.list.filter(p => p.isAlive && !p.isMinor && !p.noHabits).map(p => p.text.job))];

const shape = Object.entries(Canon.shape).map(([part, fields]) =>
    `${part}:\n` + Object.entries(fields).map(([k, [type, doc]]) => `  ${k} (${type === "list" ? "a list of strings" : "a string"}): ${doc}`).join("\n")).join("\n");

const system = [
    "You write the canon for a small town simulation, the shared truth every person in the town knows: the world, the region, the culture and the town itself. AI-played townsfolk will speak from it, and quests will be written against it, so it must be concrete, consistent and usable in conversation: names, prices, sayings, customs a person would mention.",
    "Make it original: not Tamriel, Skyrim, Middle-earth, Westeros, Forgotten Realms or any other existing setting, and no names from them. Low fantasy: magic is rare. The tone is grounded and humane, with room for small mysteries and quests.",
    "", "The town has these kinds of workplace: " + venues.join(", ") + ".",
    "Its people work as: " + jobs.join(", ") + ".",
    "Every seventh day is a rest day: most don't work, and many go to the temple in the morning. Guards and the tavern's people work it.",
    "", "Answer with one ```json block, an object with exactly these parts and fields, and nothing else:", shape
].join("\n");

(async () => {
    console.log(`canon: asking ${MODEL}...`);
    const answer = await ask(MODEL, system, "Write the canon." + (MORE ? " " + MORE : ""));
    const data = jsonBlock(answer.text, "canon");
    const errors = Canon.validate(data);
    if (errors.length) throw new Error("canon: the answer doesn't fit canon.js's shape; nothing written:\n  " + errors.join("\n  "));
    const text = [
        "Module.add('canonData',function() {",
        "",
        `// The canon, written by ${MODEL} through node tools/canon.js on ${new Date().toISOString().slice(0, 10)}${MORE ? ", with the brief: " + JSON.stringify(MORE) : ""}.`,
        "// Change it by hand, or write it again with the tool. canon.js says what each field is, and checks it here.",
        "Canon.Data = " + JSON.stringify(data, null, "\t") + ";",
        "",
        "let errors = Canon.validate(Canon.Data);",
        "if( errors.length ) throw new Error( 'The canon (canonData.js) has errors:\\n  '+errors.join('\\n  ') );",
        "",
        "return {};",
        "",
        "});",
        ""
    ].join("\n");
    fs.writeFileSync(OUT, text);
    console.log(`canon: wrote ${path.relative(process.cwd(), OUT)} (${(text.length / 1024).toFixed(1)} KB); ${answer.seconds.toFixed(0)} s, $${answer.cost.toFixed(2)} at API prices`);
    console.log(`  ${data.settlement.name}, in ${data.region.name}, in ${data.world.name}. node tools/canon.js --print shows it all.`);
})().catch(e => {
    console.error(e.message);
    process.exit(1);
});
