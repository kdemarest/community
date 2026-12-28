#!/usr/bin/env node
// A quest's plan (Quest Writing.md, m1; Ken, 18 Dec 2026): the Author's design for one card, written once before the
// steps (tools/live.js follow it), to the principles in Quest Writing.md. Its prompt and the plan made from it are
// kept in plans/, one folder each, tracked: a log, over time, of what the Author was told and what it made, as the
// principles are amended (Ken: "having a log of these things over time as we amend our rules and guidelines").
//   node tools/questPlan.js --card N --prompt     writes the prompt alone (plans/<date>-card<N>-<type>/prompt.md); asks nothing
//   node tools/questPlan.js --card N              and asks the Author (Opus), checks its plan (Canon.questPlanShape) and writes
//                                                 plan.md and plan.json beside the prompt; a plan that fails its check is asked
//                                                 for once more, with what was wrong
// It prints only where it wrote and what it cost, never the plan: a tester who is to play the quest blind (Quest
// Writing.md, "Testing a quest") never reads it before the run.
//   const { makePlan, readPlan, checkPlan, planText } = require("./questPlan.js")   for tools/live.js and tools/play.js
const fs = require("fs");
const path = require("path");
const model = require("./model.js");

const AUTHOR = "opus"; // the best model writes the story (Ken, 12 Dec 2026)
const PLANS = path.join(model.ROOT, "plans");
const PRINCIPLES = path.join(model.ROOT, "Quest Writing.md");

// The principles (m1 and on), as Quest Writing.md has them now: the Author is given them whole.
function principles() {
    const text = fs.readFileSync(PRINCIPLES, "utf8");
    const a = text.indexOf("## m1."), b = text.indexOf("## Testing a quest");
    if (a < 0 || b < 0) throw new Error(`questPlan: ${PRINCIPLES} has no "## m1." or no "## Testing a quest", between which the principles were`);
    return text.slice(a, b).trim().replace(/^## /gm, "### ");
}

// What the Author is given: { system, user }. context: model.load()'s; world: the sim's (Sim.ofTown); card: its index.
function prompt(context, world, card) {
    const { Canon, Context, Rubric } = context;
    const { resident, cardText } = require("./questText.js")(context, world);
    const c = world.cards[card], story = Canon.Data.quests.stories[card];
    if (!c || !story) throw new Error(`questPlan: the town has no card ${card} with a story (it has ${world.cards.length}: canonData.js quests)`);
    const people = world.home.personList.list.filter(p => p.isAlive && p.mind && p !== world.player);
    const parts = Context.build(world, people[0].id, {});
    const part = id => { const x = parts.find(p => p.id === id); if (!x) throw new Error(`questPlan: the context has no part ${id} (context.js)`); return x.text; };
    const places = Canon.World.places.map(p => `- ${p.id}: ${p.name}, ${p.areaKind}${p.largo ? ", off " + p.largo : ""}. ${p.summary} Who: ${p.who}. Dangers: ${p.dangers}.`);
    const creatures = require("./questText.js").creatures().map(x => `${x.kind}${x.notes.length ? " (" + x.notes.join(", ") + ")" : ""}`);
    const system = `You are the author of the quests in a game set in Delkus, a world of deep caverns, in the town below. Before a quest is played, you design it: you write its plan, which the player never sees. Then, as the player plays, you write the quest one step at a time, following your plan and adapting to what the player does.

Design the quest to these principles, worked out with the game's designer:

${principles()}

And to these aims:

${Rubric.aimsText(world.playerRecord)}

Answer with one \`\`\`json block, an object with exactly these fields, and nothing else:
${Canon.describe(Canon.questPlanShape, "  ")}`;
    const user = [
        `### The quest to design\n\nIts card, drawn and cast onto the town's people by the game:\n${cardText(c, card)}\n\nIts story, written when the town was made (what people see, what is true, who is in it and what is on their minds):\n${JSON.stringify(story, null, 1)}`,
        `### The world's places (ids, for a place that exists; the card's own new Areas, above, exist too)\n${places.join("\n")}`,
        `### The creatures the game has (any creature in the quest is one of these, one its story makes (newKind), or people)\n${creatures.join("\n")}`,
        `### The culture\n${part("c4")}`,
        `### The town\n${part("c5")}`,
        `### The town's people\n${people.map(resident).join("\n")}`
    ].join("\n\n");
    return { system, user };
}

// What is wrong with a plan, or []: its shape (Canon.questPlanShape), and each place a place of the world, one of the
// card's own Areas, or "new" (o4: a check for its parts, not a score).
function checkPlan(context, world, card, plan) {
    const { Canon } = context;
    const errors = Canon.check(plan, Canon.questPlanShape, "plan");
    if (errors.length) return errors;
    const known = new Set([...Canon.World.places.map(p => p.id), ...world.cards[card].away.map(a => a.area), "new"]);
    plan.places.forEach((p, i) => { if (!known.has(p.existing)) errors.push(`plan.places[${i}].existing: "${p.existing}" is no place of the world nor of the card; an id as listed, or "new"`); });
    if (/\n/.test(plan.careLine.trim())) errors.push("plan.careLine: one line");
    return errors;
}

// A plan as Markdown, field by field in the shape's order.
function planText(context, plan) {
    const shape = context.Canon.questPlanShape;
    const field = (k, x) => Array.isArray(x) ? x.map(y => typeof y === "object" ? "- " + Object.entries(y).map(([a, b]) => `**${a}:** ${b}`).join("\n  ") : "- " + y).join("\n") || "(none)" : x === undefined ? "(left out)" : x;
    return Object.keys(shape).map(k => `## ${k}\n\n${field(k, plan[k])}`).join("\n\n");
}

// The plan for a card, made: the prompt and the plan kept in plans/ (a log: nothing is written over), the plan asked
// for once more if it fails its check, and loud if it fails again. ask: tools/claude.js's, or the talk's (chat.ask).
// root: where its folder goes (plans/; a test's elsewhere). Returns { plan, dir, cost }; says only where it wrote and what it cost (blind: never the plan).
async function makePlan(context, world, card, ask, { promptOnly = false, root = PLANS } = {}) {
    const { jsonBlock } = require("./claude.js");
    const p = prompt(context, world, card);
    const day = new Date().toISOString().slice(0, 10);
    const base = path.join(root, `${day}-card${card}-${world.cards[card].type}`);
    let dir = base;
    for (let n = 2; fs.existsSync(dir); n++) dir = `${base}-${n}`; // a log: nothing is written over
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "prompt.md"), `# The prompt for card ${card}'s plan (${day}, ${AUTHOR})\n\nExactly what the Author was sent: the system prompt, then the user's message.\n\n## System\n\n${p.system}\n\n## User\n\n${p.user}\n`);
    console.log(`questPlan: the prompt: ${path.relative(model.ROOT, dir)}/prompt.md (${(p.system.length + p.user.length).toLocaleString()} characters)`);
    if (promptOnly) return { plan: null, dir, cost: 0 };
    const meta = { role: "author", reason: "a quest's plan", quest: `card ${card}` };
    let a = await ask(AUTHOR, p.system, p.user, meta), cost = a.cost, refused = null;
    let plan = jsonBlock(a.text, "questPlan: the Author's plan");
    let errors = checkPlan(context, world, card, plan);
    if (errors.length) {
        refused = { errors, text: a.text };
        a = await ask(AUTHOR, p.system, `${p.user}\n\nYour last answer was refused:\n${errors.map(e => "- " + e).join("\n")}\nWrite the plan again, whole, with that set right.`, { ...meta, reason: meta.reason + ", again" });
        cost += a.cost;
        plan = jsonBlock(a.text, "questPlan: the Author's plan, again");
        errors = checkPlan(context, world, card, plan);
    }
    fs.writeFileSync(path.join(dir, "plan.json"), JSON.stringify(plan, null, 1) + "\n");
    fs.writeFileSync(path.join(dir, "plan.md"), [
        `# The plan for card ${card} (${world.cards[card].type}), ${day}`,
        `Written by ${AUTHOR} from prompt.md, beside it; $${cost.toFixed(2)} at API prices.${errors.length ? `\n\n**It fails its check:**\n${errors.map(e => "- " + e).join("\n")}` : ""}`,
        planText(context, plan),
        refused ? `## Its first answer, refused\n\nWhy:\n${refused.errors.map(e => "- " + e).join("\n")}\n\n${refused.text}` : ""
    ].filter(Boolean).join("\n\n") + "\n");
    console.log(`questPlan: the plan: ${path.relative(model.ROOT, dir)}/plan.md and plan.json, $${cost.toFixed(2)} at API prices${refused ? " (asked twice: the first failed its check)" : ""}`);
    if (errors.length) throw new Error(`questPlan: the plan fails its check, written anyway for reading (${path.relative(model.ROOT, dir)}/plan.md): ${errors.join("; ")}`);
    return { plan, dir, cost };
}

// A plan kept in plans/: { card, plan }, the card read from its folder's name (card<N>), checked.
function readPlan(context, world, dir) {
    const m = path.basename(dir).match(/-card(\d+)-/);
    if (!m) throw new Error(`questPlan: ${dir} is no plan's folder (plans/<date>-card<N>-<type>)`);
    const file = path.join(dir, "plan.json");
    if (!fs.existsSync(file)) throw new Error(`questPlan: ${dir} has no plan.json (node tools/questPlan.js --card ${m[1]} writes one)`);
    const card = Number(m[1]), plan = JSON.parse(fs.readFileSync(file, "utf8"));
    const errors = checkPlan(context, world, card, plan);
    if (errors.length) throw new Error(`questPlan: ${file} fails its check: ${errors.join("; ")}`);
    return { card, plan };
}

module.exports = { prompt, principles, checkPlan, planText, makePlan, readPlan, AUTHOR };

if (require.main === module) (async () => {
    const argv = process.argv.slice(2);
    const at = argv.indexOf("--card");
    if (at < 0 || !/^\d+$/.test(argv[at + 1] || "")) throw new Error("questPlan: --card N, the card's index in the town (canonData.js quests.cards)");
    const context = model.load();
    const world = context.Sim.ofTown().world;
    await makePlan(context, world, Number(argv[at + 1]), require("./claude.js").ask, { promptOnly: argv.includes("--prompt") });
})().catch(e => { console.error(e.message); process.exit(1); });
