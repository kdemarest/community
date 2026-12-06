#!/usr/bin/env node
// What the models cost: the ledger every model call writes (tools/claude.js, .cache/models.jsonl; Quests.md,
// "Model calls"). Costs are US dollars at API prices; on Ken's subscription they count against his usage.
//   node tools/ledger.js [--since YYYY-MM-DD] [--by role|reason|model|quest|person|day] [--hours] [--last N] [--check]
// Without flags: the totals, then by role, then by reason.
// --since: only calls from that day on. --by: one breakdown. --last N: the last N calls, one a line.
// --hours: each real hour in which the game's models (author, actor, director) were called, its cost
//   beside the budget per hour of play (Ken, 6 Dec 2026: $6), marked where it went over.
// --check: that every line has what the report needs, and that the budget's sum counts the game's last hour only.
const { readLedger, spentLastHour, LEDGER, BUDGET_PER_HOUR } = require("./claude.js");

const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(name); return i < 0 ? null : argv[i + 1]; }; // optional flags
const FIELDS = ["when", "role", "reason", "model", "in", "cacheRead", "cacheWrite", "out", "cost", "seconds"];
const money = n => "$" + n.toFixed(n < 0.01 ? 4 : n < 1 ? 3 : 2);
const k = n => n >= 10000 ? Math.round(n / 1000) + "k" : String(n);

function check(lines) {
    lines.forEach((l, i) => FIELDS.forEach(f => { if (l[f] === undefined || l[f] === null) throw new Error(`${LEDGER}, line ${i + 1}: no ${f}`); }));
    return lines.length;
}

function table(lines, key) {
    const groups = {};
    lines.forEach(l => {
        const g = key === "day" ? l.when.slice(0, 10) : String(l[key]);
        const x = groups[g] = groups[g] || { calls: 0, in: 0, cached: 0, out: 0, cost: 0, seconds: 0 };
        x.calls++; x.in += l.in + l.cacheWrite; x.cached += l.cacheRead; x.out += l.out; x.cost += l.cost; x.seconds += l.seconds;
    });
    console.log(`\n# By ${key}`);
    console.log(`${key.padEnd(22)} ${"calls".padStart(6)} ${"in".padStart(7)} ${"cached".padStart(7)} ${"out".padStart(7)} ${"cost".padStart(9)} ${"avg s".padStart(6)}`);
    Object.entries(groups).sort((a, b) => b[1].cost - a[1].cost).forEach(([g, x]) =>
        console.log(`${g.slice(0, 22).padEnd(22)} ${String(x.calls).padStart(6)} ${k(x.in).padStart(7)} ${k(x.cached).padStart(7)} ${k(x.out).padStart(7)} ${money(x.cost).padStart(9)} ${(x.seconds / x.calls).toFixed(1).padStart(6)}`));
}

if (argv.includes("--check")) {
    const n = check(readLedger());
    const now = Date.now(), at = ms => new Date(now - ms).toISOString();
    const hour = [
        { when: at(50 * 60000), role: "actor", cost: BUDGET_PER_HOUR / 2 },
        { when: at(10 * 60000), role: "author", cost: BUDGET_PER_HOUR / 2 + 0.01 },
        { when: at(5 * 60000), role: "tool", cost: 100 },		// a tool's call doesn't count toward play
        { when: at(70 * 60000), role: "actor", cost: 100 }		// nor one more than an hour ago
    ];
    const spent = spentLastHour(hour, now);
    if (!(spent > BUDGET_PER_HOUR && spent < BUDGET_PER_HOUR + 1)) throw new Error(`ledger: the last hour's game calls summed to ${spent}, not just over the budget`);
    console.log(`Ledger check passed: ${n} lines, each whole; the budget is $${BUDGET_PER_HOUR} an hour of play, and the tools' own calls don't count toward it.`);
    process.exit(0);
}

let lines = readLedger();
const since = value("--since");
if (since) lines = lines.filter(l => l.when.slice(0, 10) >= since);
if (!lines.length) { console.log(`No model calls in the ledger${since ? " since " + since : ""} (${LEDGER}).`); process.exit(0); }
check(lines);
const total = lines.reduce((s, l) => s + l.cost, 0);
console.log(`# ${lines.length} model calls, ${money(total)} at API prices, ${lines[0].when.slice(0, 10)} to ${lines[lines.length - 1].when.slice(0, 10)}`);

if (value("--last")) {
    lines.slice(-Number(value("--last"))).forEach(l => console.log(`${l.when.slice(0, 19)} ${l.role.padEnd(8)} ${l.reason.slice(0, 24).padEnd(24)} ${l.model.padEnd(7)} in ${k(l.in + l.cacheWrite)} cached ${k(l.cacheRead)} out ${k(l.out)}  ${money(l.cost)}${l.quest ? "  quest " + l.quest : ""}${l.person ? "  " + l.person : ""}`));
} else if (argv.includes("--hours")) {
    const game = lines.filter(l => l.role !== "tool");
    if (!game.length) console.log("\nThe game's models (author, actor, director) haven't been called yet; only tools have.");
    const hours = {};
    game.forEach(l => { const h = l.when.slice(0, 13); hours[h] = (hours[h] || 0) + l.cost; });
    Object.entries(hours).forEach(([h, c]) => console.log(`${h.replace("T", " ")}:00  ${money(c).padStart(8)}  ${c > BUDGET_PER_HOUR ? "OVER the $" + BUDGET_PER_HOUR + " budget" : ""}`));
} else if (value("--by")) {
    table(lines, value("--by"));
} else {
    table(lines, "role");
    table(lines, "reason");
}
