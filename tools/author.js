#!/usr/bin/env node
// The author tests (Plan.md, phase 2): can a model write a quest that works? Each brief
// (tests/author/briefs.js) goes to each model with the typed verbs (verbs.d.ts), one complete example
// quest and the town (seed 42), and what comes back is checked by machine, in order:
//   1. code: one ```js block, which defines Quest.Data.<the brief's id> and nothing else;
//   2. types: TypeScript, strict, against verbs.d.ts (tools/typecheck.js);
//   3. valid: Quest.validate, against the town;
//   4. plays: the automatic player finishes it (tools/quests.js --load).
// --judge: Opus then reads each brief's quests side by side, with how each played, and scores them.
//
//   node tools/author.js [--models haiku,sonnet,opus] [--briefs id,id] [--judge] [--town]
//   --town prints the town sheet the models get, and calls no model.
//
// The calls go through Claude Code on Ken's subscription (claude -p, no tools, no settings, our own
// system prompt): no API charges, but they count against his usage limits. The cost printed is what
// the same tokens would cost on the API, in US dollars, as Claude Code reports it.
// Each run is kept in tests/author/runs/<time>/ (not tracked): every answer, every check, report.md.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { spawn } = require("child_process");
const model = require("./model.js");
const { typecheck } = require("./typecheck.js");

const argv = process.argv.slice(2);
const listOption = (name, all) => {
    const i = argv.indexOf(name);
    if (i < 0) return all; // optional: everything
    const list = (argv[i + 1] || "").split(",").filter(Boolean);
    const bad = list.filter(x => !all.includes(x));
    if (!list.length || bad.length) throw new Error(`author: ${name} takes some of ${all.join(",")}; not ${bad.join(",") || "nothing"}`);
    return list;
};
const BRIEFS = require("../tests/author/briefs.js");
const MODELS = listOption("--models", ["haiku", "sonnet", "opus"]);
const BRIEF_IDS = listOption("--briefs", BRIEFS.map(b => b.id));
const JUDGE = argv.includes("--judge");
const SEED = 42;
const CONCURRENT = 4; // calls at once: kind to the subscription's rate limits
const PLAY_BUDGET = 2000;
const ROOT = model.ROOT;

// ---- What the models get ---------------------------------------------------------------------------

// The town at the start, as the author sees it: every person, place, thing and quest, by id.
function townSheet() {
    const context = model.load();
    const sim = new context.Sim({ population: 30, clockRate: 1.0, seed: SEED });
    sim.step(1000); // the first minute: quests start
    const w = sim.world;
    const v = w.verbs;
    const lines = [];
    const people = w.personList.list.filter(p => p.isAlive && p !== w.player);
    lines.push(`Town seed ${SEED}, day 0, ${v.time().hour}:${String(v.time().minute).padStart(2, "0")}. ${people.length} people, and the player.`, "");
    lines.push("People (id: name, age, job; home; family):");
    for (const p of people) {
        const fam = w.personList.list.concat(w.community.ancestorList.list)
            .map(o => [o, v.relation(p.id, o.id)])
            .filter(([, r]) => r && !["self", "household", "coworker"].includes(r))
            .map(([o, r]) => `${r} ${o.id}${o.isAlive ? "" : " (dead)"}`);
        const work = p.venue ? `, works at ${p.venue.id}` : "";
        lines.push(`- ${p.id}: ${v.name(p.id)}, ${v.age(p.id)}, ${v.gender(p.id)}, ${v.job(p.id)}${work}; ${v.gold(p.id)} gold; home ${p.household ? p.household.id : "none"}${fam.length ? "; " + fam.join(", ") : ""}`);
    }
    lines.push(`- player: the player, a traveler; ${v.gold("player")} gold; stands at ${v.whereIs("player") || "the edge of town (outdoors)"}`, "");
    lines.push("Places (id: what it is):");
    w.venueList.list.forEach(x => lines.push(`- ${x.id}: ${x.text.text}`));
    w.householdList.list.forEach(x => lines.push(`- ${x.id}: the home of ${people.filter(p => p.household === x).map(p => p.id).join(", ") || "no one living"}`));
    const container = s => [...w.venueList.list, ...w.householdList.list].find(c => c.circle && Math.hypot(s.circle.x - c.circle.x, s.circle.y - c.circle.y) <= c.circle.radius);
    w.siteList.list.forEach(s => { const c = container(s); lines.push(`- ${s.id}: a spot${c ? " in " + c.id : ""}`); });
    lines.push("", "Things (id: where):");
    w.itemList.list.forEach(t => lines.push(`- ${t.id}: ${t.holder ? "carried by " + t.holder.id : "lies at " + (v.whereIs(t.id) || "outdoors")}${t.isOpen === null ? "" : t.isOpen ? ", open" : ", closed"}`));
    lines.push("", "Quests already in town (id: title, stage):");
    w.questList.forEach(r => lines.push(`- ${r.id}: ${r.data.title}, ${r.status}${r.stage === null ? "" : " at " + r.stage}`));
    return lines.join("\n");
}

// The example: the cinnamon fetch, as questData.js has it.
function exampleQuest() {
    const text = fs.readFileSync(path.join(ROOT, "questData.js"), "utf8");
    const start = text.indexOf("let foodJobList");
    const end = text.indexOf("// Small talk anyone makes");
    if (start < 0 || end < 0) throw new Error("author: the example quest (fetchCinnamon) isn't where it was in questData.js");
    return text.slice(start, end).trim();
}

function systemPrompt(town) {
    return [
        "You write quests for community, a town simulation that runs in the browser. A quest is a JS object in Quest.Data, shaped like Skyrim's quests. The typed file below is everything there is: the verbs (w), and the quest's shape at its end. Use only what it declares.",
        "", "<verbs.d.ts>", fs.readFileSync(path.join(ROOT, "verbs.d.ts"), "utf8").trim(), "</verbs.d.ts>",
        "", "A complete quest that works, as an example (it is in the game now, so don't reuse its id or the thing it makes):", "<example>", exampleQuest(), "</example>",
        "", "The town your quest runs in, at the start:", "<town>", town, "</town>",
        "", "How your quest is tested, by machine, in order:",
        "1. Its types are checked with TypeScript in strict mode against the typed file (as checked JavaScript: give helper functions' parameters JSDoc types, such as /** @param {World} w */).",
        "2. It is validated (unknown fields, aliases that don't exist, stages and topics that don't connect).",
        "3. An automatic player plays it in this town, from the start: it can talk with the quest's people and pick their choices, walk to the quest's places and to its people and things, take, give, open and close the quest's things (its aliases, and what it makes), and wait. Talking, giving, paying, taking, opening and closing need the two within reach (inReach). Every stage it must reach needs one of those, or time. The quest must be finished that way.",
        "", "Answer with one ```js code block holding only `Quest.Data.<id> = { ... };` (and any helpers it uses, before it), with the id you are given. Use only ids from the town, or things your quest makes with w.make. Write people's lines in their own voices, fitting who they are in the town."
    ].join("\n");
}

// ---- Calling a model, through Claude Code on the subscription ---------------------------------------

function ask(modelName, system, user) {
    return new Promise((resolve, reject) => {
        const args = ["-p", "--model", modelName, "--tools", "", "--strict-mcp-config", "--setting-sources", "",
            "--no-session-persistence", "--disable-slash-commands", "--system-prompt", system, "--output-format", "json"];
        const started = Date.now();
        const proc = spawn("claude", args, { stdio: ["pipe", "pipe", "pipe"] });
        let out = "", err = "";
        proc.stdout.on("data", d => out += d);
        proc.stderr.on("data", d => err += d);
        proc.on("error", reject);
        proc.on("close", code => {
            let j;
            try { j = JSON.parse(out); } catch (e) {
                return reject(new Error(`claude -p --model ${modelName} exited ${code} without JSON: ${(err || out).slice(0, 500)}`));
            }
            if (j.is_error || j.subtype && j.subtype !== "success") return reject(new Error(`claude -p --model ${modelName}: ${j.result || j.subtype}`));
            resolve({ text: j.result, cost: j.total_cost_usd, usage: j.usage, seconds: (Date.now() - started) / 1000 });
        });
        proc.stdin.end(user);
    });
}

async function pool(jobs, n) {
    const results = new Array(jobs.length);
    let next = 0;
    const worker = async () => {
        while (next < jobs.length) {
            const i = next++;
            results[i] = await jobs[i]();
        }
    };
    await Promise.all(Array.from({ length: Math.min(n, jobs.length) }, worker));
    return results;
}

// ---- The checks -------------------------------------------------------------------------------------

function extractCode(text) {
    const blocks = [...text.matchAll(/```(?:js|javascript)?\s*\n([\s\S]*?)```/g)].map(m => m[1]);
    // Several: a model that corrects itself writes the answer last, so the last one counts (and is noted).
    if (!blocks.length) return { error: "no ```js block" };
    return { code: blocks[blocks.length - 1], note: blocks.length > 1 ? `${blocks.length} code blocks; the last was used` : null };
}

function runQuests(file, id) {
    return new Promise(resolve => {
        const proc = spawn(process.execPath, [path.join(__dirname, "quests.js"), "--load", file, id, "--budget", String(PLAY_BUDGET)], { stdio: ["ignore", "pipe", "pipe"] });
        let out = "";
        proc.stdout.on("data", d => out += d);
        proc.stderr.on("data", d => out += d);
        proc.on("close", code => resolve({ code, out }));
    });
}

async function check(brief, answer, file) {
    const r = { code: null, loads: null, types: null, valid: null, plays: null, notes: [] };
    const got = extractCode(answer.text);
    if (got.error) { r.code = got.error; return r; }
    r.code = "ok";
    if (got.note) r.notes.push(got.note);
    fs.writeFileSync(file, got.code);
    // Loads: in a town of its own, after the town is built (Quest.setup would refuse a bad quest).
    const context = model.load();
    const sim = new context.Sim({ population: 30, clockRate: 1.0, seed: SEED });
    const before = Object.keys(context.Quest.Data);
    try {
        vm.runInContext(got.code, context, { filename: file, timeout: 2000 });
    } catch (e) {
        r.loads = e.message;
        return r;
    }
    const added = Object.keys(context.Quest.Data).filter(k => !before.includes(k));
    if (!added.includes(brief.id)) { r.loads = `defines ${added.join(", ") || "no quest"}, not Quest.Data.${brief.id}`; return r; }
    r.loads = added.length === 1 ? "ok" : `ok, but also defines ${added.filter(k => k !== brief.id).join(", ")}`;
    const typeErrors = typecheck({ [path.basename(file)]: got.code }, { wrap: [path.basename(file)] });
    r.types = typeErrors.length ? typeErrors.map(e => `${e.line}: ${e.message}`) : "ok";
    const errors = context.Quest.validate(brief.id, context.Quest.Data[brief.id], sim.world);
    r.valid = errors.length ? errors : "ok";
    if (errors.length) return r;
    const played = await runQuests(file, brief.id);
    const line = played.out.split("\n").find(l => l.startsWith(brief.id + " ")) || "";
    if (played.code === 0 || /: complete in /.test(line)) r.plays = line.replace(/^\S+ \([^)]*\): /, "");
    else {
        const failed = played.out.split("\n").find(l => l.trim().startsWith("Failed:")) || played.out.split("\n").filter(Boolean).slice(-3).join(" / ");
        r.plays = "FAILED: " + failed.trim().replace(/^Failed: /, "");
    }
    r.playOut = played.out;
    return r;
}

const passed = r => r.code === "ok" && r.loads && r.loads.startsWith("ok") && r.valid === "ok" && r.plays && !r.plays.startsWith("FAILED");

// ---- The judge ----------------------------------------------------------------------------------------

async function judge(brief, entries, town) {
    const system = [
        "You judge quests written for community, a town simulation, by different writers. Each was checked by machine already: it loads, validates and was played to completion by an automatic player (its way through is shown).",
        "Score each from 1 to 5 on: fit (does it do what the brief asks), town (does it use the people, their families and places well), writing (lines in character, clear objectives), and play (more than one way where the brief asks, sensible stages). Then one or two sentences on its best and worst point.",
        "Answer with a ```json block: [{\"writer\": \"A\", \"fit\": n, \"town\": n, \"writing\": n, \"play\": n, \"note\": \"...\"}, ...], one per writer, and nothing else.",
        "", "<town>", town, "</town>"
    ].join("\n");
    const letters = "ABCDEFGH";
    const user = [`The brief: ${brief.text}`, ""].concat(entries.map((e, i) => [
        `<writer ${letters[i]}>`, e.code, "", "How the automatic player finished it:", e.way, `</writer ${letters[i]}>`, ""
    ].join("\n"))).join("\n");
    const answer = await ask("opus", system, user);
    const m = answer.text.match(/```json\s*\n([\s\S]*?)```/);
    if (!m) throw new Error(`author: the judge's answer has no json block: ${answer.text.slice(0, 300)}`);
    const scores = JSON.parse(m[1]);
    return { scores: scores.map((s, i) => Object.assign({ model: entries[i].model }, s)), cost: answer.cost };
}

// ---- The run --------------------------------------------------------------------------------------------

async function main() {
    const town = townSheet();
    if (argv.includes("--town")) { console.log(town); return; }
    const system = systemPrompt(town);
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
    const dir = path.join(ROOT, "tests/author/runs", stamp);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "system-prompt.txt"), system);
    const briefs = BRIEFS.filter(b => BRIEF_IDS.includes(b.id));
    console.log(`author: ${briefs.length} briefs x ${MODELS.length} models; system prompt ${Math.round(system.length / 1024)} KB; run in ${path.relative(ROOT, dir)}`);
    const jobs = [];
    for (const brief of briefs) for (const m of MODELS) jobs.push(async () => {
        const base = path.join(dir, `${brief.id}.${m}`);
        let answer;
        try {
            answer = await ask(m, system, `Write the quest "${brief.id}". ${brief.text}`);
        } catch (e) {
            console.log(`  ${brief.id} ${m}: the call failed: ${e.message}`);
            return { brief, model: m, error: e.message };
        }
        fs.writeFileSync(base + ".answer.md", answer.text);
        const result = await check(brief, answer, base + ".js");
        fs.writeFileSync(base + ".check.json", JSON.stringify(result, null, 2));
        console.log(`  ${brief.id} ${m}: ${passed(result) ? "PASS" : "fail"} (${answer.seconds.toFixed(0)} s, $${answer.cost.toFixed(3)})`);
        return { brief, model: m, answer, result };
    });
    const runs = await pool(jobs, CONCURRENT);

    const report = [`# Author tests, ${stamp}`, "", `Seed ${SEED}. Models: ${MODELS.join(", ")}. Each quest: code, loads, types, valid, plays.`, ""];
    const mark = v => v === "ok" ? "ok" : v === null ? "-" : Array.isArray(v) ? `${v.length} errors` : String(v).startsWith("ok") ? "ok" : "fail";
    let judgeCost = 0;
    for (const brief of briefs) {
        report.push(`## ${brief.id}`, "", brief.text, "");
        const mine = runs.filter(r => r.brief === brief);
        for (const r of mine) {
            if (r.error) { report.push(`- **${r.model}**: the call failed: ${r.error}`); continue; }
            const c = r.result;
            report.push(`- **${r.model}**: ${passed(c) ? "**PASS**" : "fail"}. code ${mark(c.code)}, loads ${mark(c.loads)}, types ${mark(c.types)}, valid ${mark(c.valid)}, plays ${c.plays === null ? "-" : c.plays.startsWith("FAILED") ? "fail" : "ok"}. ${r.answer.seconds.toFixed(0)} s, $${r.answer.cost.toFixed(3)} at API prices.`);
            if (c.code !== "ok") report.push(`  - code: ${c.code}`);
            if (c.loads && !c.loads.startsWith("ok")) report.push(`  - loads: ${c.loads}`);
            if (Array.isArray(c.types)) c.types.slice(0, 5).forEach(e => report.push(`  - types: ${e}`));
            if (Array.isArray(c.types) && c.types.length > 5) report.push(`  - types: and ${c.types.length - 5} more`);
            if (Array.isArray(c.valid)) c.valid.slice(0, 8).forEach(e => report.push(`  - valid: ${e}`));
            if (c.plays) report.push(`  - plays: ${c.plays}`);
            c.notes.forEach(n => report.push(`  - note: ${n}`));
        }
        if (JUDGE) {
            const good = mine.filter(r => !r.error && passed(r.result));
            if (good.length) {
                const j = await judge(brief, good.map(r => ({
                    model: r.model, code: fs.readFileSync(path.join(dir, `${brief.id}.${r.model}.js`), "utf8"),
                    way: r.result.playOut.split("\n").filter(l => /^\s+\d+\.|stage /.test(l)).join("\n")
                })), town);
                judgeCost += j.cost;
                report.push("", "Opus's judgment (1 to 5):");
                j.scores.forEach(s => report.push(`- ${s.model}: fit ${s.fit}, town ${s.town}, writing ${s.writing}, play ${s.play}. ${s.note}`));
            }
        }
        report.push("");
    }
    const ok = runs.filter(r => !r.error && passed(r.result));
    const cost = runs.reduce((s, r) => s + (r.answer ? r.answer.cost : 0), 0) + judgeCost;
    report.push("## Totals", "");
    for (const m of MODELS) {
        const mine = runs.filter(r => r.model === m);
        report.push(`- ${m}: ${mine.filter(r => !r.error && passed(r.result)).length} of ${mine.length} pass`);
    }
    report.push(`- All: ${ok.length} of ${runs.length} pass. $${cost.toFixed(2)} at API prices${JUDGE ? `, the judge's $${judgeCost.toFixed(2)} included` : ""}; on the subscription, usage instead.`);
    fs.writeFileSync(path.join(dir, "report.md"), report.join("\n") + "\n");
    console.log(report.join("\n"));
}

main().catch(e => {
    console.error(e.stack);
    process.exit(1);
});
