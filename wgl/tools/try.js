#!/usr/bin/env node
// A place written, sent through the door and made by vox, and what came of each line of it.
//   node wgl/tools/try.js [name ...] [--seeds N] [--check] [--quiet] [--json <file>]
//     name      of places/ (all, if none is given), or a file's path, ending .wgl
//     --seeds   how many places of its order are built, at most, till one has everything (4)
//     --check   only read and checked: nothing is built
//     --quiet   the sums only
//     --json    the accounts, written to a file
//     --from    the first seed tried (its name's, if none is said)
"use strict";
const fs = require("fs");
const { spawn } = require("child_process");
const L = require("./load.js"), { Wgl } = L.language();
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args.splice(i, 2)[1]; }, flag = n => { const i = args.indexOf(n); return i >= 0 && !!args.splice(i, 1); };
const tries = Number(opt("--seeds", 4)), json = opt("--json", null), from = opt("--from", null), only = flag("--check"), quiet = flag("--quiet");
const all = L.places();
for (const a of args) if (a.endsWith(".wgl")) all[a] = fs.readFileSync(a, "utf8");
const names = args.length ? args : Object.keys(all);
const AtOnce = 3;	// places built side by side, each in a process of its own (vox's modules are globals)
const Is = ["built", "partly", "missed", "cannot", "no words"];

// Many: each in a process of its own, a few at once, printed in order; and their sums.
async function side(names) {
    const os = require("os"), path = require("path"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "wgl-")), left = names.slice(), said = {}, sums = {}, out = {};
    let failed = 0;
    const next = async () => {
        while (left.length) {
            const n = left.shift(), file = path.join(dir, `${path.basename(n)}.json`), p = spawn(process.execPath, [__filename, n, "--seeds", tries, "--json", file, ...(quiet ? ["--quiet"] : []), ...(from === null ? [] : ["--from", from])]);
            said[n] = "";
            p.stdout.on("data", d => said[n] += d); p.stderr.on("data", d => said[n] += d);
            if (await new Promise(r => p.on("close", r))) failed++;
            if (fs.existsSync(file)) Object.assign(out, JSON.parse(fs.readFileSync(file, "utf8")));
        }
    };
    await Promise.all(Array.from({ length: AtOnce }, next));
    for (const n of names) process.stdout.write(said[n].replace(/^all: .*\n/m, ""));
    for (const n in out) for (const a of out[n].account) sums[a.is] = (sums[a.is] || 0) + 1;
    console.log(`all ${names.length}, ${failed} not built: ${Is.map(k => `${sums[k] || 0} ${k}`).join(", ")}`);
    fs.rmSync(dir, { recursive: true });
    if (json) fs.writeFileSync(json, JSON.stringify(out, null, 1));
    process.exit(failed ? 1 : 0);
}

(async () => {
    if (names.length > 1 && !only) return side(names);
    const vox = L.vox(), words = vox.WglWords.all(), log = console.log, out = {}, sums = {};
    const Door = require("../door.js"), door = Door({ words, places: all }), server = await door.listen(0);
    const caller = new vox.SimDoor(door.address(server));	// vox's own
    await caller.join();
    let failed = 0;
    for (const n of names) {
        if (!all[n]) throw new Error(`no place ${n}: ${Object.keys(all).join(", ")}`);
        const wrong = Wgl.check(Wgl.read(all[n]), words);
        if (wrong.length) { failed++; log(`${n}: ${wrong.length} wrong\n${wrong.map(w => `  line ${w.line}: ${w.why}`).join("\n")}`); continue; }
        if (only) { log(`${n}: nothing wrong`); continue; }
        const [place] = await caller.ask([{ verb: "place", args: { area: n } }]);
        console.log = () => {};	// vox talks as it builds
        let made;
        try { made = vox.WglMake.make(place, { tries, seed: from === null ? null : Number(from) }); } catch (e) { console.log = log; failed++; log(`${n}: ${e.message}`); continue; } finally { console.log = log; }
        out[n] = { like: place.area.like, seed: made.seed, tried: made.tried, broke: made.broke, ms: made.ms, gone: made.gone, account: made.account };
        const sum = Object.fromEntries(Is.map(k => [k, made.account.filter(a => a.is === k).length]));
        for (const k of Is) sums[k] = (sums[k] || 0) + sum[k];
        log(`${n}, like a ${place.area.like}: ${Is.map(k => `${sum[k]} ${k}`).join(", ")} (seed ${made.seed}, ${made.tried} built, ${made.broke.length} broke, ${(made.ms / 1000).toFixed(1)} s)`);
        if (!quiet) for (const a of made.account) log(`  ${String(a.line).padStart(3)}  ${a.is.padEnd(8)}  ${a.say}${a.why ? `: ${a.why}` : ""}`);
        if (!quiet && made.gone.length) log(`       left out, since every seed broke with them: ${made.gone.join("; ").slice(0, 400)}`);
        if (!quiet) for (const b of made.broke) log(`       seed ${b.seed} broke: ${b.why.slice(0, 240)}`);
    }
    server.close();
    if (!only) log(`all: ${Is.map(k => `${sums[k] || 0} ${k}`).join(", ")}`);
    if (json) fs.writeFileSync(json, JSON.stringify(out, null, 1));
    process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e.stack); process.exit(1); });
