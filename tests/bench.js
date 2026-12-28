// What the tests of the game share: checks counted and told, a folder of their own, and games in it with stand-in AIs (tools/fakeModels.js),
// so nothing is spent and no real game is touched.
//   const bench = Bench("questHost")
//   bench.ok(holds, "what")                    a check: only a failure is printed
//   await bench.refuses(() => ..., /why/, "what")   it throws, saying so
//   bench.game({ quest, newGame, models, reads })   a game (game/game.js), its files in the bench's folder; taken up again unless newGame
//   await bench.does(game, person, { acts, replies, button }, say)   a turn of talk where they answer with these: its return
//   bench.calls()                              how many times an AI was asked since last asked
//   bench.run(async () => { ... })             the test: its folder gone after it, the count printed, and a failure's exit code
const fs = require("fs");
const os = require("os");
const path = require("path");
const fake = require("../tools/fakeModels.js");
const { Game } = require("../game/game.js");

function Bench(name) {
    fake.pauses = false;
    const dir = path.join(os.tmpdir(), `community-${name}-${process.pid}`), files = fake.files(dir), games = [];
    let checks = 0, failed = 0, calls = 0;
    const ok = (holds, what) => { checks++; if (!holds) { failed++; console.log(`FAIL ${what}`); } };
    const models = { ...fake, ask: (...a) => { calls++; return fake.ask(...a); }, Actor: () => { const a = fake.Actor(); return { ...a, send: (...x) => { calls++; return a.send(...x); }, clear: () => a.clear() }; } };
    return {
        ok, dir, files,
        async refuses(f, why, what) {
            try { await f(); } catch (e) { return ok(why.test(e.message), `${what}: refused, but "${e.message}"`); }
            ok(false, `${what}: not refused`);
        },
        game(opts = {}) { const g = Game({ models, files, ...opts }); games.push(g); return g; },
        async does(g, person, deal, say = "Fine weather.") {
            fake.deal = deal;
            const r = await g.talk(person, [], { say });
            await r.keeping;
            return r;
        },
        calls() { const n = calls; calls = 0; return n; },
        async run(test) {
            const log = console.log, quiet = text => { if (!/^\d{4}-\d\d-\d\dT/.test(String(text))) log(text); }; // the game's own log lines, dated, aren't the test's
            console.log = quiet;
            try { await test(); }
            catch (e) { failed++; log(e.stack); }
            finally {
                console.log = log;
                games.forEach(g => g.close());
                await Promise.all(games.map(g => g.idle()));
                fs.rmSync(dir, { recursive: true, force: true });
            }
            log(`${name}: ${checks} checks, ${failed ? `${failed} FAILED` : "all passed"}`);
            if (failed) process.exitCode = 1;
        }
    };
}

module.exports = { Bench };
