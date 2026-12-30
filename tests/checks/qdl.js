// Tests the quest language, its checker and its engine, with no game: only a pretend world (qdl/pretend.js).
//   check:qdl; its program takes [language|check|engine], one part of it
const assert = require("assert");
const loader = require("../../qdl/tools/load.js");
const broken = require("../qdl/broken.js");

const { Qdl, QuestEngine, Pretend } = loader.load({ pretend: true });
const same = (a, b, ...why) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), ...why); // they come from another context, so not deepStrictEqual
const says = src => { let q; try { q = Qdl.read(src); } catch (e) { if (e.line === undefined) throw e; return [e.message]; } const r = Qdl.check(q, Pretend.words, Pretend.brings(q.abilities)); return [...r.mistakes, ...r.reminders].map(Qdl.told); };

const parts = { language: {}, check: {}, engine: {} };

// ---- The language ------------------------------------------------------------------------------------------
parts.language["loads with nothing else present, and leaves nothing behind but its own names"] = () => {
    const alone = loader.load();
    same(Object.keys(alone).filter(k => k !== "window" && k !== "Module").sort(), ["Qdl", "QuestEngine"]);
};
parts.language["the list the page shows is what's in the folder"] = () => same(JSON.parse(require("fs").readFileSync(`${loader.ROOT}/quests/list.json`, "utf8")), loader.quests().sort());
parts.language["a quest is plain data: saved and read back, it's the same"] = () => { for (const n of loader.quests()) { const q = Qdl.read(loader.quest(n)); same(JSON.parse(JSON.stringify(q)), q, n); } };
parts.language["Bori's quest, read"] = () => {
    const q = Qdl.read(loader.quest("bori"));
    same(q.cast.bow, { kind: "thing", plot: true, line: q.cast.bow.line });
    same([q.facts.beast.kind, q.facts.beast.values, q.facts.deal.values.length], ["world", ["alive", "dead"], 5]);
    const r = q.rules.find(r => r.ons.length);
    same([r.ons[0].word, r.ons[0].on, r.ons[0].with, r.ons[0].does[0].to], ["kill", "beast", "bow", "byBow"]);
};
parts.language["the first rule that fits, and the dead say nothing"] = () => {
    const q = Qdl.read(loader.quest("wolf")), f = { smith: "dead", baker: "alive", wolf: "alive", deal: "open", from: "nobody" };
    same(Qdl.fits(q, f).says.map(s => s.who), ["baker"]);
    same(Qdl.fits(q, { ...f, baker: "dead" }).end.how, "fail");
};
parts.language["what follows changes nothing it was given"] = () => {
    const q = Qdl.read(loader.quest("bori")), f = { bori: "alive", beast: "alive", deal: "offered", bow: "unoffered", kill: "plain" }, was = JSON.stringify([q, f]);
    same(Qdl.after(q, f, { id: Qdl.fits(q, f).says[0].replies[0].id }).facts.deal, "hired");
    assert.strictEqual(JSON.stringify([q, f]), was);
};

parts.language["its abilities, carried unread, each line where it is in the file"] = () => {
    const src = `quest A {\n  tempter new "Why."\n  abilities { // a } here, "and\n    gives x { harms 0.25 rot }\n    gives y { for 60s, called "a } b" { darkSight 8 } }\n    thing z like club { when strikes, 30% { burning for 4s } } }\n  cast { a: person }\n  quest d: no | yes\n  when d no { a "Hi." > "Yes." { give x; d = yes } }\n}`;
    const q = Qdl.read(src), was = src.split("\n"), has = q.abilities.split("\n");
    same(has.slice(0, 2), ["", ""]);
    same([has[2], has[3], has[4]], [was[2].slice(was[2].indexOf("{") + 1), was[3], was[4]]);
    assert(has[5].endsWith("{ burning for 4s } } ") && has.length === 6, has[5]);
    same(q.rules[0].says[0].replies[0].does, [{ bestow: "x", line: 9 }, { set: "d", to: "yes", line: 9 }]);
    assert.strictEqual(Qdl.read(loader.quest("bori")).abilities, null);
};

// ---- The checker -------------------------------------------------------------------------------------------
for (const n of loader.quests()) parts.check[`${n}, clean`] = () => { const q = Qdl.read(loader.quest(n)); same(Qdl.check(q, Pretend.words, Pretend.brings(q.abilities)).mistakes, []); };
for (const [quest, what, cut, put, want] of broken) parts.check[`${quest}, ${what}`] = () => {
    const src = loader.quest(quest), out = src.replace(cut, put);
    assert.notStrictEqual(out, src, "the text to cut isn't in the quest");
    const all = says(out);
    assert(all.some(t => t.includes(want)), `wanted "${want}", got ${JSON.stringify(all, null, 1)}`);
    assert(all.every(t => /^line [1-9]\d*: /.test(t)), "a mistake with no line");
};
parts.check["how a player gets there"] = () => {
    const src = loader.quest("bori").replace(/^ {2}when deal hired, beast dead \{[\s\S]*?^ {2}\}\n/m, "");
    assert(says(src).some(t => t.includes('not handled: bori alive, beast dead, deal hired') && t.includes('how: "Let me see.", "I\'ll kill it.", beast becomes dead')), says(src).join("\n"));
};
parts.check["words with a part missing"] = () => assert.throws(() => Qdl.check(Qdl.read(loader.quest("bori")), { acts: [] }), /have no things/);

const WELL = () => Qdl.read(loader.quest("blackWell"));
parts.check["what the game can't take in the abilities is a mistake on its line, and the only one"] = () => {
    const r = Qdl.check(WELL(), Pretend.words, { wrong: 'line 9: no stat "darkSite"', line: 9 });
    same(r.mistakes, [{ line: 9, text: 'no stat "darkSite"', how: null }]);
};
parts.check["a thing of the quest's own, by its name in the cast"] = () => {
    const q = Qdl.read(loader.quest("bori").replace("  // what the world decides", "  abilities { thing bow like club { when strikes { burning for 4s } } }\n\n  // what the world decides")), r = Qdl.check(q, Pretend.words, Pretend.brings(q.abilities));
    same([r.mistakes, r.reminders], [[], []]);
    assert(q.rules.some(x => x.says.some(s => s.replies.some(c => c.does.some(d => d.give === "bow")))));
};
parts.check["a creature of the quest's own, by its name in the cast"] = () => {
    const q = Qdl.read(loader.quest("bori").replace("  // what the world decides", '  abilities { creature beast like waterSnake { looks "a snake as thick as a mast"; hp 9; resists stab } }\n\n  // what the world decides')), brings = Pretend.brings(q.abilities), r = Qdl.check(q, Pretend.words, brings);
    same([brings.creatures, r.mistakes, r.reminders], [["beast"], [], []]);
};
parts.check["a game that says nothing of creatures has none"] = () => {
    const { creatures, ...older } = Pretend.brings(WELL().abilities);
    same([creatures, Qdl.check(WELL(), Pretend.words, older).mistakes], [[], []]);
    assert.throws(() => Qdl.check(WELL(), Pretend.words, { ...older, creatures: "beast" }), /bring is/);
};
parts.check["what the abilities bring, not handed in, or not as it should be"] = () => {
    assert.throws(() => Qdl.check(WELL(), Pretend.words), /BlackWell has abilities of its own, and nobody handed in/);
    assert.throws(() => Qdl.check(WELL(), Pretend.words, { gives: [] }), /bring is \{ things, creatures, conditions, gives \}/);
    assert.throws(() => Qdl.check(Qdl.read(loader.quest("bori")), Pretend.words, { things: [], conditions: [], gives: [] }), /has no abilities, and was handed/);
};

// ---- The engine --------------------------------------------------------------------------------------------
class Game {
    constructor(name, change = src => src) {
        this.quest = Qdl.read(change(loader.quest(name)));
        this.world = new Pretend(this.quest);
        this.engine = new QuestEngine(this.world.host());
        this.engine.start(this.quest, this.world.cast, Pretend.brings(this.quest.abilities));
        this.reload = false;
    }
    // Saved and loaded in another engine, as if the game had been closed.
    again() { const saved = JSON.parse(JSON.stringify(this.engine.save())); this.engine = new QuestEngine(this.world.host()); this.engine.load(saved); same(this.engine.save(), saved); }
    shows() { const all = this.engine.shows(); if (this.reload) { this.again(); same(this.engine.shows(), all, "loaded, it shows something else"); } return all; }
    line(who) { const p = this.shows().people.find(p => p.who === `${who}.1`); return p ? p.line : null; }
    say(who, reply) { const p = this.shows().people.find(p => p.who === `${who}.1`); assert(p, `${who} has nothing to say`); const r = p.replies.find(r => r.say === reply); assert(r, `${who} isn't offered "${reply}", but ${JSON.stringify(p.replies.map(r => r.say))}`); return this.engine.pick(r.id); }
    pick(id) { return this.engine.pick(id); }
    take(from) { const c = this.shows().crumbs.find(c => c.from === `${from}.1`); assert(c, `nothing to find at ${from}`); return this.engine.pick(c.id); }
    does(word, on, how) { this.shows(); return this.engine.happened(this.world.report(word, on, how)); }
    journal() { const j = this.shows().journal; return j.length ? `${j[0].over ? `${j[0].over}: ` : ""}${j[0].line}` : null; }
    compass() { const c = this.shows().compass; return c.length ? c[0].to : undefined; }
    paid() { return this.world.did.filter(([a]) => a === "pay").reduce((n, [, a]) => n + a.amount, 0); }
}
const NOTE = "Can you read? I can't. What does this note say?";
// Each is played twice: straight through, and saved and loaded at every step.
const plays = {
    "Bori: yes, with the bow Bori lends": g => {
        assert.strictEqual(g.line("bori"), NOTE);
        assert.strictEqual(g.shows().people[0].greet, true);
        same(g.shows().crumbs.map(c => c.line), ["Bori has been asking who can read.", "Bori hasn't slept in days.", "Bori's shutters are closed at noon."]);
        assert.strictEqual(g.journal(), null);
        same(g.say("bori", "Let me see."), [{ thing: "note.1", name: "note", read: "It came again last night. No arrow stops it. Stay away from the water." }]);
        assert.strictEqual(g.line("bori"), "That's the beast that killed my father! I want it dead. I'll pay 20 salt.");
        g.say("bori", "I'll kill it.");
        assert.strictEqual(g.journal(), "Kill the beast.");
        assert.strictEqual(g.compass(), "beast.1");
        g.say("bori", "I'll take it.");
        same(g.world.did, [["give", { from: "bori.1", to: "player", thing: "bow.1" }]]);
        assert.strictEqual(g.line("bori"), "Is it dead yet?");
        g.does("kill", "beast", { with: "bow" });
        assert.strictEqual(g.journal(), "Tell Bori the beast is dead.");
        assert.strictEqual(g.compass(), "bori.1");
        g.say("bori", "Your bow killed it.");
        assert.strictEqual(g.paid(), 40);
        assert.strictEqual(g.journal(), "done: Bori paid you.");
        same(g.shows().people, []);
        g.world.becomes("bori", "dead"); // it's over, whatever happens now
        assert.strictEqual(g.journal(), "done: Bori paid you.");
    },
    "Bori: no, then yes, with your own": g => {
        g.say("bori", "Not now.");
        assert.strictEqual(g.line("bori"), NOTE);
        g.say("bori", "Let me see."); g.say("bori", "No.");
        assert.strictEqual(g.line("bori"), "The beast still lives. Will you kill it?");
        assert.strictEqual(g.shows().people[0].greet, true);
        assert.strictEqual(g.journal(), null);
        g.say("bori", "No."); g.say("bori", "I'll kill it."); g.say("bori", "I'll use my own.");
        same(g.world.did, []);
        g.does("kill", "beast", { with: "pickaxe" });
        g.say("bori", "It's dead.");
        assert.strictEqual(g.paid(), 20);
    },
    "Bori: lent the bow, but it wasn't the bow": g => {
        g.say("bori", "Let me see."); g.say("bori", "I'll kill it."); g.say("bori", "I'll take it.");
        g.does("kill", "beast");
        g.say("bori", "It's dead.");
        assert.strictEqual(g.paid(), 20);
    },
    "Bori: the beast killed by someone else, with the bow": g => {
        g.say("bori", "Let me see."); g.say("bori", "I'll kill it."); g.say("bori", "I'll take it.");
        g.does("kill", "beast", { with: "bow", by: "guard" });
        g.say("bori", "It's dead.");
        assert.strictEqual(g.paid(), 20);
    },
    "Bori: the beast dead before Bori asks": g => {
        g.does("kill", "beast");
        g.say("bori", "Let me see.");
        assert.strictEqual(g.line("bori"), "That beast killed my father.");
        g.say("bori", "I killed it.");
        assert.strictEqual(g.paid(), 20);
        assert.strictEqual(g.journal(), "done: Bori paid you.");
    },
    "Bori: dead before you've met, so nothing's said of it": g => { g.world.becomes("bori", "dead"); same(g.shows(), { journal: [], compass: [], people: [], crumbs: [], scenes: [], plot: [] }); },
    "Bori: dead after you've said yes": g => { g.say("bori", "Let me see."); g.say("bori", "I'll kill it."); g.world.becomes("bori", "dead"); assert.strictEqual(g.journal(), "fail: Bori is dead."); same(g.shows().people, []); },
    "Bori, with a rare case: the beast crippled": g => { g.say("bori", "Let me see."); g.say("bori", "I'll kill it."); g.world.becomes("beast", "other"); assert.strictEqual(g.journal(), "Tell Bori what happened."); g.say("bori", "It can't hurt anyone now."); assert.strictEqual(g.paid(), 20); },
    "the note in the skull: two givers, the note first": g => {
        same(g.take("note").map(o => o.read), ["He looked. Don't you."]);
        assert.strictEqual(g.journal(), "Find who wrote the note.");
        assert.strictEqual(g.compass(), null);
        same(g.shows().crumbs.map(c => c.line), ["That's the writer's hand."]);
        assert.strictEqual(g.line("writer"), "You found my brother. Something under the lake did that. Will you look?");
        g.say("writer", "I'll look."); g.does("search", "lake"); g.say("writer", "I'll show you.");
        assert.strictEqual(g.journal(), "done: You know what's under the lake.");
    },
    "the note in the skull: the writer first, and the note leads nowhere now": g => { g.say("writer", "I'll look."); same(g.shows().crumbs, []); assert.strictEqual(g.journal(), "Look under the lake."); },
    "gold for the smith: only what's dug since, there, with that pickaxe": g => {
        const dig = how => g.does("mine", "goldOre", { at: "mine", with: "magicPickaxe", ...how });
        dig();
        assert.strictEqual(g.line("smith"), "I need gold ore. Will you dig three pieces from the mine?");
        g.say("smith", "I'll dig it.");
        assert.strictEqual(g.journal(), "Dig gold in the mine: 0 of 3.");
        dig({ with: "pickaxe" }); dig({ at: "smith" }); dig();
        assert.strictEqual(g.journal(), "Dig gold in the mine: 1 of 3.");
        dig({ n: 5 });
        assert.strictEqual(g.journal(), "Tell the smith it's dug.");
        g.say("smith", "All three.");
        assert.strictEqual(g.paid(), 30);
    },
    "one dose: a choice, and who feels what": g => {
        g.say("healer", "The child.");
        same(g.world.did, [["feel", { who: "mother.1", about: "player", by: 6, why: "OneDose" }], ["feel", { who: "wife.1", about: "player", by: -6, why: "OneDose" }]]);
        assert.strictEqual(g.journal(), "done: The child lived.");
        assert.strictEqual(g.engine.save().quests.OneDose.facts.saved, "child");
    },
    "the black well: a gift, by its name": g => {
        same(g.say("hermit", "I'll drink."), []);
        same(g.world.did, [["bestow", { who: "hermit.1", to: "player", what: "nightEyes", quest: "BlackWell" }]]);
        assert.strictEqual(g.journal(), "done: You drank from the black well.");
    },
    "the shield lesson, dropped halfway and taken up again": g => {
        const steps = () => g.shows().scenes.flatMap(s => s.steps.map(x => x.say || `${x.act} ${x.to}`));
        same(g.shows().people.map(p => p.button), ["Shield"]);
        const hook = g.shows().crumbs[0];
        assert.strictEqual(hook.kind, "hook");
        g.pick(hook.id);
        same(g.shows().crumbs, [], "a hook that has played plays again");
        g.say("guard", "Show me.");
        same(steps(), ["walks you", "faces you", "Put it up. It covers your left."]);
        g.pick(g.shows().scenes[0].id);
        same(steps(), [], "a scene that has played plays again");
        g.world.becomes("shield", "up");
        same(steps(), ["Now turn right a little."]);
        g.world.becomes("facing", "right");
        same(steps(), ["swings you"]);
        g.pick(g.shows().scenes[0].id);
        same(steps(), ["swings you"], "the guard stops swinging");
        same(g.does("block", "guard").map(o => o.say), ["Good."]);
        same(g.does("struckBy", "guard").map(o => o.say), ["Further right. Watch my arm."]);
        assert.strictEqual(g.journal(), "Block the guard: 1 of 3.");
        g.world.becomes("shield", "down");
        same(steps(), ["walks you", "faces you", "Put it up. It covers your left."]);
        g.does("block", "guard"); // not while it's down
        g.world.becomes("shield", "up");
        assert.strictEqual(g.journal(), "Block the guard: 1 of 3.");
        g.does("block", "guard"); g.does("block", "guard");
        assert.strictEqual(g.journal(), "done: You can use a shield.");
    },
    "the wolf: two who ask, and one of them dies": g => {
        same(g.shows().people.map(p => p.name), ["Smith", "Baker"]);
        g.say("baker", "I'll kill it."); g.world.becomes("smith", "dead"); g.does("kill", "wolf");
        assert.strictEqual(g.compass(), "baker.1");
        g.say("baker", "It's dead.");
        assert.strictEqual(g.world.did[0][1].from, "baker.1");
    }
};
const uses = name => /^Bori, with a rare/.test(name) ? "boriRare" : /^Bori/.test(name) ? "bori" : /^the note/.test(name) ? "dontLook" : /^gold/.test(name) ? "gold" : /^one dose/.test(name) ? "oneDose" : /^the black/.test(name) ? "blackWell" : /^the shield/.test(name) ? "shield" : "wolf";
for (const [name, play] of Object.entries(plays)) for (const reload of [false, true]) parts.engine[`${name}${reload ? ", saved and loaded at every step" : ""}`] = () => { const g = new Game(uses(name)); g.reload = reload; play(g); };

const throws = (f, words) => assert.throws(f, e => { assert(e.message.includes(words), `wanted "${words}", got "${e.message}"`); return true; });
parts.engine["whoever plays Bori goes by their own name, and the father is still a father"] = () => {
    const q = Qdl.read(loader.quest("bori")), w = new Pretend(q), e = new QuestEngine(w.host());
    w.cast.bori.name = "Marek"; w.cast.father.name = "Aldo";
    e.start(q, w.cast);
    assert.strictEqual(e.shows().crumbs[2].line, "Marek's shutters are closed at noon.");
    e.pick(e.shows().people[0].replies[0].id);
    assert(e.shows().people[0].line.includes("killed my father!"));
};
parts.engine["which lines a reply goes straight on to, which are said as you come up, and which wait"] = () => {
    const g = new Game("bori"), how = () => { const p = g.shows().people[0]; return `${p.line} ${p.greet ? "greets" : p.goesOn ? "goes on" : "waits"}`; };
    assert.strictEqual(how(), `${NOTE} greets`);
    g.say("bori", "Let me see.");
    assert.strictEqual(how(), "That's the beast that killed my father! I want it dead. I'll pay 20 salt. goes on");
    g.say("bori", "No.");
    assert.strictEqual(how(), "The beast still lives. Will you kill it? greets");
    g.say("bori", "I'll kill it.");
    assert.strictEqual(how(), "Use my bow, and I'll double your pay. goes on");
    g.say("bori", "I'll take it.");
    assert.strictEqual(how(), "Is it dead yet? waits");
    g.does("kill", "beast", { with: "bow" });
    assert.strictEqual(how(), "Is it dead? greets");
};
parts.engine["a plot thing can't be lost until the quest is over"] = () => {
    const g = new Game("bori"), kept = [{ quest: "TheNote", id: "bow.1" }];
    same(g.shows().plot, kept, "before it's even lent");
    g.does("kill", "beast"); g.say("bori", "Let me see.");
    same(g.shows().plot, kept);
    g.say("bori", "I killed it.");
    same(g.shows().plot, []);
};
parts.engine["the world refuses: the quest stays as it was, and it's said"] = () => {
    const g = new Game("bori"); g.does("kill", "beast"); g.say("bori", "Let me see."); g.world.refuses = "pay";
    const was = JSON.stringify(g.engine.save());
    throws(() => g.say("bori", "I killed it."), "it won't pay");
    assert.strictEqual(JSON.stringify(g.engine.save()), was);
    g.world.refuses = null; g.say("bori", "I killed it."); assert.strictEqual(g.paid(), 20);
};
parts.engine["a gift by no one alive: the well itself, and something done"] = () => {
    const none = [["bestow", { who: null, to: "player", what: "nightEyes", quest: "BlackWell" }]];
    let g = new Game("blackWell", src => src.replace("'s door.\"\n", "'s door.\" { give nightEyes; drink = drunk }\n"));
    g.take("well");
    same(g.world.did, none);
    g = new Game("blackWell", src => src.replace("    greet\n", "    on search well { give nightEyes; drink = drunk }\n    greet\n"));
    g.does("search", "well");
    same(g.world.did, none);
};
parts.engine["a gift refused: the quest stays as it was"] = () => {
    const g = new Game("blackWell"); g.shows(); g.world.refuses = "bestow";
    const was = JSON.stringify(g.engine.save());
    throws(() => g.say("hermit", "I'll drink."), "it won't bestow");
    assert.strictEqual(JSON.stringify(g.engine.save()), was);
};
parts.engine["a quest saved before a quest could have abilities goes on"] = () => {
    const g = new Game("bori"); g.say("bori", "Let me see.");
    const old = g.engine.save(); delete old.quests.TheNote.quest.abilities;
    g.engine.load(old);
    g.say("bori", "I'll kill it.");
    assert.strictEqual(g.engine.save().quests.TheNote.quest.abilities, null);
};
parts.engine["what isn't on offer any more"] = () => {
    const g = new Game("bori"), id = g.shows().people[0].replies[0].id;
    g.engine.pick(id);
    throws(() => g.engine.pick(id), "isn't on offer any more");
    const kill = g.shows().people[0].replies[0].id;
    g.world.becomes("beast", "dead"); // while the player was reading
    throws(() => g.engine.pick(kill), "isn't on offer any more");
    throws(() => g.engine.pick("Nobody/1/reply0.0"), 'no quest gave "Nobody/1/reply0.0"');
};
parts.engine["a quest with a mistake is never started"] = () => { const q = Qdl.read(loader.quest("bori").replace(/^ {2}tempter .*\n/gm, "")), w = new Pretend(q); throws(() => new QuestEngine(w.host()).start(q, w.cast), "no tempter"); };
parts.engine["a part nobody plays, a part there isn't, a quest begun twice"] = () => {
    const q = Qdl.read(loader.quest("bori")), w = new Pretend(q), e = new QuestEngine(w.host()), { bow, ...rest } = w.cast;
    throws(() => e.start(q, rest), "nobody plays bow");
    throws(() => e.start(q, { ...w.cast, wolf: bow }), "no part called wolf");
    e.start(q, w.cast);
    throws(() => e.start(q, w.cast), "has begun already");
};
parts.engine["a report missing a part, or with a word there isn't"] = () => {
    const g = new Game("bori"), r = g.world.report("kill", "beast"), { area, ...rest } = r;
    assert.strictEqual(area, null);
    throws(() => g.engine.happened(rest), "a report with no area");
    throws(() => g.engine.happened({ ...r, word: "polish" }), 'a report of "polish"');
};
parts.engine["an answer the quest has no word for"] = () => { const g = new Game("bori"); g.world.answers["beast.1 fate"] = "asleep"; throws(() => g.shows(), 'the game said "asleep"'); };
parts.engine["a save that isn't whole"] = () => {
    const g = new Game("bori"), saved = g.engine.save(), bad = change => { const s = JSON.parse(JSON.stringify(saved)); change(s.quests.TheNote); return () => g.engine.load(s); };
    throws(() => g.engine.load({}), "nothing there to load");
    throws(bad(q => { delete q.facts.deal; }), 'nobody said what "deal" is');
    throws(bad(q => { q.facts.deal = "done"; }), 'deal is "done"');
    throws(bad(q => { q.facts.dug = 1; }), "a fact it doesn't have");
    throws(bad(q => { delete q.cast.bow; }), "nobody plays bow");
    same(g.engine.save(), saved, "a save refused changed the quests");
};
parts.engine["two quests with the same person, side by side"] = () => {
    const a = Qdl.read(loader.quest("bori")), b = Qdl.read(loader.quest("oneDose")), w = new Pretend(a), v = new Pretend(b);
    Object.assign(w.answers, v.answers); v.cast.healer.id = "bori.1";
    const e = new QuestEngine(w.host());
    e.start(a, w.cast); e.start(b, v.cast);
    const p = e.shows().people.filter(p => p.who === "bori.1");
    same(p.map(p => p.quest), ["TheNote", "OneDose"]);
    e.pick(p[1].replies[0].id);
    same(e.shows().journal, [{ quest: "OneDose", line: "The child lived.", over: "done" }]);
    assert.strictEqual(e.shows().people[0].line, NOTE);
};
// What the checker proved is what the engine plays: anything tapped, anything happening, thousands of times over, and never
// a situation with no rule, or a quest that can't go on.
parts.engine["played at random, every quest, and nothing breaks"] = () => {
    let seed = 7; const roll = n => { seed = (seed * 48271) % 2147483647; return seed % n; };
    for (const n of loader.quests()) for (let game = 0; game < 60; ++game) {
        const g = new Game(n);
        for (let step = 0; step < 60; ++step) {
            const all = g.engine.shows();
            if (Object.values(g.engine.quests)[0].over) break;
            const moves = [...all.people.flatMap(p => p.replies), ...all.crumbs, ...all.scenes].map(x => () => g.engine.pick(x.id));
            const q = Object.values(g.engine.quests)[0];
            for (const o of q.quest.rules[q.rule].ons) moves.push(() => g.engine.happened(g.world.report(o.word, o.on, { with: o.with, at: o.at })));
            const often = roll(12) === 0; // someone dies now and then; a shield goes up and down all the time
            for (const [f, v] of Object.entries(g.quest.facts)) if (v.kind === "world" && (v.both || often)) moves.push(() => g.world.becomes(f, v.values[v.both ? roll(2) : 1]));
            assert(moves.length, `${n}: nothing to do at ${JSON.stringify(q.facts)}`);
            moves[roll(moves.length)]();
        }
        g.again();
    }
};

const want = process.argv[2];
if (want && !parts[want]) { console.error(`test: no part "${want}" (${Object.keys(parts).join(", ")})`); process.exit(2); }
let bad = 0, good = 0;
for (const [part, tests] of Object.entries(parts)) {
    if (want && part !== want) continue;
    for (const [name, test] of Object.entries(tests)) try { test(); good++; } catch (e) { bad++; console.log(`FAIL ${part}: ${name}\n     ${e.stack.split("\n").slice(0, e.code === "ERR_ASSERTION" ? 12 : 6).join("\n     ")}`); }
}
console.log(bad ? `${bad} failed, ${good} passed` : `all ${good} passed`);
process.exit(bad ? 1 : 0);
