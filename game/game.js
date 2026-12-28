// A game: the sim, saved and taken up again, with what is played on it: the talk (talk/conversation.js), the player's acts, the quest,
// the menu, the journal and /undo. The one that joins them; a server (tools/serve.js), a tool or a test calls only this.
//   const game = Game({ quest, newGame, models, files, reads })
//     quest     a game played with a quest of the quest language (its file's name in qdl/quests; game/questHost.js), and none of the town's
//               quest cards; null (left out): the town's own
//     newGame   start it over, whatever was saved; else it is taken up where it was, if there is one
//     models    { Actor, ask, needKit }: the real ones (MODELS), or stand-ins (tools/fakeModels.js)
//     files     { saves, notes, kinds }: the folder of its save, <the town's seed>[-<quest>].json; the journal's folder; the item kinds'
//               file. A test's or a playtest's own; left out: the real ones (FILES)
//     reads     what reads a quest's abilities (game/questHost.js); left out: vox
//   game.view()                          the menu (game/menu.js)
//   game.people(), game.find(who)        who can be talked with at home; one of them, by id or first name
//   game.act({ act, ... })               the player does something (game/player.js); a promise of the menu, with came: { person, silence } after
//                                        coming up to a group
//   game.commands(person)                the slash commands (game/commands.js); game.command(line), one done from the menu: the menu
//   game.pick(person, id, after)         a reply given to a quest, in its set words, with no AI: { line, said, once, did, view }: what they
//                                        had said and what was answered, what is said once, and what they did
//   game.talk(person, talk, { say | greet, does, command, undone }, onText)     a turn of talk. greet: they speak first; does: a reply's act, or a
//                                        button pressed, done as it is said; command: a slash command, done first; undone: what game.undo
//                                        gave. A promise of { picked } when what was said meant a set reply of the quest's, done as pick
//                                        does it (its return); else { picked: null, text, taps, replies, acts (in words), refused, correction,
//                                        fight, gone, buttons, retries, cost, seconds, keeping }
//   game.tap(person, talk, name, answer) a name tapped, and what was written for it shown: { taps, retries, cost, seconds, keeping }
//   game.bye(person, talk)               goodbye: what the talk leaves behind in them (talk/leaving.js)
//   game.undo(person, { reason, talk, said })   the last turn of talk taken back, and nothing more: { facts, undone }: how many facts kept
//                                        were taken back, and what to tell them with the next turn
//   game.note(text, person, talk)        /note, in the journal (game/journal.js)
//   game.prompt(person)                  all the AI playing someone is sent
//   game.idle(), game.close()            what talk set going is done; the running AI ends
//   game.world, game.M, game.resumed
const fs = require("fs");
const path = require("path");
const model = require("../tools/model.js");
const { Actor } = require("../tools/actor.js");
const { ask } = require("../tools/claude.js");
const { needKit } = require("../tools/kit.js");
const { Things, FILE } = require("../tools/things.js");
const { Conversation } = require("../talk/conversation.js");
const { About } = require("./about.js");
const { Buttons } = require("./buttons.js");
const { Commands } = require("./commands.js");
const { Ends } = require("./ends.js");
const { Enact } = require("./enact.js");
const { Journal } = require("./journal.js");
const { Learn } = require("./learn.js");
const { Menu } = require("./menu.js");
const { Player } = require("./player.js");
const { QuestHost } = require("./questHost.js");
const { stageThings } = require("./stories.js");

const HOUR = 11; // a new game begins late in its first morning: most people at work, where one would find them
const MODELS = { Actor, ask, needKit };
const FILES = { saves: path.join(model.ROOT, ".cache", "game"), notes: path.join(model.ROOT, ".cache", "notes"), kinds: FILE };
const log = text => console.log(`${new Date().toISOString()} ${text}`);
const dollars = x => `$${x.toFixed(4)} at API prices`;

function Game({ quest = null, newGame = false, models = MODELS, files = FILES, reads } = {}) {
    const M = model.load(), { Canon, Save, Sim } = M;
    const file = path.join(files.saves, `${Canon.Data.town.seed}${quest ? `-${quest}` : ""}.json`), resumed = !newGame && fs.existsSync(file);
    const sim = resumed ? Save.read(fs.readFileSync(file, "utf8")) : Sim.ofTown({ withCards: !quest }), world = sim.world;
    if (resumed) log(`game resumed from ${file}: day ${sim.clock.day}, hour ${sim.clock.now.hour}`);
    else {
        sim.advance(HOUR - sim.clock.now.hour);
        world.game = { id: new Date().toISOString(), turns: 0 };
    }
    // Written beside, then moved over the last, so a crash as it is written leaves the last save whole.
    function save() {
        fs.mkdirSync(files.saves, { recursive: true });
        fs.writeFileSync(`${file}.new`, Save.write(sim));
        fs.renameSync(`${file}.new`, file);
    }

    // Things made or bought are judged first: could it exist in this world, and which item kind it is (tools/things.js).
    const things = Things({ ask: models.ask, world: M.Context.worldText(), file: files.kinds });
    Object.assign(world.itemKinds, things.kinds());
    async function judged(words) {
        const j = await things.judge(words);
        if (j.cost) log(`judged "${words}": ${j.ok ? `${j.fresh ? "a new item kind" : "the item kind"}, ${j.kind.id}` : `couldn't exist: ${j.why}`}; ${dollars(j.cost)}`);
        if (j.ok) world.itemKinds[j.kind.id] = j.kind;
        return j;
    }

    let host = null; // the quest's, once it is made below: what is made before it asks for it when it is needed
    const theQuest = () => host;
    const talk = Conversation({ world, M, models, matterOf: id => host ? host.matter(id) : null });
    const visit = {}; // person id -> what was done in this talk with them, in words (Goodbye)
    const did = (id, words) => { (visit[id] = visit[id] || []).push(words); };
    const about = About({ world, M, kept: talk.kept }), ends = Ends({ world, M, about, kept: talk.kept, quest: theQuest });
    const buttons = Buttons({ world, M, about, did }), enact = Enact({ world, M, about, buttons, judged, did }), learn = Learn({ world, M, about });
    const people = () => about.folk(world.homeArea).map(p => ({ id: p.id, name: p.text.called, age: p.age, job: p.text.job }));
    // A settlement is built as the player first comes, from its culture's kit, written first if there is none.
    const kitFor = async area => { const s = area.settlement; if (s && !world.settlementHash[area.id] && !Canon.World.kits[s.culture]) await models.needKit(Canon, s.culture); };
    const player = Player({ world, M, about, ends, kitFor }), commands = Commands({ world, M, about, acts: player.acts, judged });
    const view = Menu({ world, M, about, player, buttons, people, quest: theQuest });
    const journal = Journal({ dir: files.notes, world, M, prompt: talk.prompt, view });

    if (!resumed && !quest) stageThings(world, M);
    if (quest) {
        host = QuestHost({ world, M, quest, seen: talk.kept.seen, reads });
        if (!resumed) host.begin();
    }
    if (!resumed) save();

    // What follows anything done: the player knows of what they carry, the quest looks at the world again, and it is saved.
    function settle() {
        about.remember();
        if (host) host.check();
        save();
    }
    let last = null; // the last turn of talk, for /undo: { person, sim, on, visit, facts, late, answer }; gone once anything else is done
    let keeping = null; // the last keeping of what was said: { got }, null till it is done
    const said = () => Object.values(world.knowledge.facts).filter(f => f.kind === "said").length;

    // A reply of the quest's given, tapped or meant by what was typed (typed: those words).
    function answer(id, replyId, { after, typed = null }) {
        if (!host) throw new Error("play: this game has no quest to answer");
        const them = world.personAnywhere(id, true), p = host.shows().people.find(x => x.who === id), r = p && p.replies.find(x => x.id === replyId);
        if (!r) throw new Error(`play: ${them.text.called} has no such reply to be given now: come up to them again`); // the world moved on since the page was drawn
        about.before(them);
        about.remember();
        world.verbs.meet(id);
        const { once, did: done } = host.pick(replyId);
        done.map(words => `${them.text.called} ${words.replace(/\byou\b/g, "PLAYER")}`).forEach(words => { did(id, words); about.deed(`Talking with ${them.text.called}: ${words}.`); });
        settle();
        journal.said(id, "quest", { after, line: p.line, said: r.say, typed, once, did: done });
        log(`quest, with ${id}: "${r.say}"${typed ? ` (they typed: "${typed}")` : ""}${done.length ? `: ${done.join("; ")}` : ""}`);
        return { line: p.line, said: r.say, once, did: done, view: view() };
    }

    async function turn(id, lines, { say = null, greet = false, does = null, command = null, undone }, onText) {
        await talk.ready(id);
        last = { person: id, late: keeping && !keeping.got ? keeping : null, sim: Save.snapshot(sim), on: { ...buttons.on }, visit: [...(visit[id] || [])], answer: null, facts: said() };
        const matter = host && host.matter(id); // its replies as they are offered now: what is said may mean one
        const note = command ? await commands.run(command, id) : does ? enact.reply(id, does) : null;
        const a = await (greet ? talk.greet(id, lines, onText, { undone }) : talk.say(id, lines, say, onText, { note, undone }));
        if (a.picked !== null) {
            const r = matter.replies[a.picked];
            last.answer = `{"picks": ${a.picked + 1}}, taking PLAYER's words to mean "${r.say}"`;
            return { picked: answer(id, r.id, { after: lines.length, typed: say }), retries: a.retries, cost: a.cost, seconds: a.seconds };
        }
        last.answer = a.text;
        const e = await enact.acts(id, a.acts, does && does.button || null), unfit = buttons.turnOn(id, a.button);
        if (unfit) log(`${unfit}: not shown`);
        if (e.done.length) log(`talk with ${id} did: ${e.done.join("; ")}`);
        let correction = null, cost = a.cost;
        if (e.refused) { // set right in one more line
            log(`talk with ${id} REFUSED: ${e.refused}`);
            const c = await talk.correct(id, [...lines, ...(greet ? [] : [{ who: "player", text: say }]), { who: "them", text: a.text }], e.refused);
            correction = c.text;
            cost += c.cost;
        }
        const learned = learn(a.text, id);
        if (learned.length) log(`learned ${learned.join(", ")}`);
        settle();
        journal.said(id, greet ? "greeting" : "say", { after: lines.length, said: say, command, does, answer: a.text, acts: e.done, refused: e.refused, correction, cost, seconds: a.seconds });
        log(`${greet ? "greeting" : "talk"} ${id}: ${a.seconds.toFixed(1)} s, ${dollars(cost)}${a.retries ? `; asked again ${a.retries}x` : ""}`);
        return { picked: null, text: a.text, taps: a.taps, replies: enact.offered(id, a.replies), acts: e.done, refused: e.refused, correction, fight: e.fight, gone: e.gone, buttons: buttons.of(id), retries: a.retries, cost, seconds: a.seconds, keeping: saved(a.keeping) };
    }
    // What was said, once it is kept, is in the save too.
    function saved(job) {
        const mine = keeping = { got: null };
        return job.then(k => { mine.got = k; save(); return k; });
    }

    return {
        world, M, resumed, save, view, people, buttons: buttons.of,
        prompt: talk.prompt,
        find(who) {
            const all = about.folk(world.homeArea), p = world.personAnywhere(who, true) || all.find(x => x.nameFirst.toLowerCase() === String(who).toLowerCase());
            if (!p || !p.mind) throw new Error(`play: no one "${who}" (ids, or first names: ${all.map(x => x.nameFirst).join(", ")})`);
            return p;
        },
        async act({ act, ...args }) {
            last = null;
            if (!player.acts[act]) throw new Error(`play: no act "${act}" (${Object.keys(player.acts).join(", ")})`);
            about.remember();
            const came = await player.acts[act](args);
            settle();
            return act === "approach" ? { ...view(), came } : view();
        },
        commands: commands.list,
        async command(line) {
            last = null;
            await commands.run(line, null);
            settle();
            return view();
        },
        pick(id, replyId, after) {
            last = null;
            return answer(id, replyId, { after });
        },
        async talk(id, lines, q, onText) {
            world.game.turns++;
            try { return await turn(id, lines, q, onText); }
            catch (e) {
                log(`talk ${id} FAILED: ${e.message}`);
                journal.said(id, "failed", { after: lines.length, said: q.say || null, command: q.command, does: q.does, answer: last && last.answer, error: e.message });
                throw e;
            }
        },
        async tap(id, lines, name, text) {
            const a = await talk.tap(id, lines, name, text);
            learn(text, id);
            save();
            journal.said(id, "tap", { after: lines.length, said: name, answer: text, cost: a.cost, seconds: a.seconds });
            log(`chose ${name} with ${id}: ${a.seconds.toFixed(1)} s, ${dollars(a.cost)}`);
            return { ...a, keeping: saved(a.keeping) };
        },
        async bye(id, lines) {
            last = null;
            const done = visit[id] || []; // nothing was done, in most talks
            delete visit[id];
            buttons.forget(id);
            const r = await talk.bye(id, lines, done);
            save();
            if (r.memory !== null) journal.said(id, "bye", { remembers: r.memory, feeling: r.feeling, cost: r.cost });
            return r;
        },
        async undo(id, { reason = null, talk: lines = null, said: words = null } = {}) {
            if (!last || last.person !== id || !last.answer) throw new Error("play: /undo takes back only the last answer, in this talk, before anything else is done (the menu, a command, another undo, the server restarted)");
            const was = last;
            last = null;
            await talk.settled(); // what that turn set going is done, then taken back with the rest
            const kept = was.late && was.late.got, facts = said() - was.facts - (kept ? kept.kept.length : 0);
            was.sim.restore();
            if (kept) talk.kept.again(kept); // what they said before it was still being kept as it began
            Object.keys(buttons.on).forEach(k => delete buttons.on[k]);
            Object.assign(buttons.on, was.on);
            visit[id] = was.visit;
            talk.fresh();
            save();
            const undone = { answer: was.answer, reason };
            journal.note({ kind: "undo", text: reason, person: id, talk: lines, said: words, answer: was.answer });
            journal.said(id, "undo", undone);
            log(`UNDO with ${id}${reason ? ` (${reason})` : ""}: the sim put back, ${facts} fact(s) kept taken back`);
            return { facts, undone };
        },
        note(text, person = null, lines = null) {
            if (typeof text !== "string" || !text.trim()) throw new Error("play: /note needs what to note: /note <text>");
            log(`noted: ${text.trim().slice(0, 80)}`);
            return journal.note({ kind: "note", text: text.trim(), person, talk: lines });
        },
        idle: talk.settled,
        close: talk.close
    };
}

module.exports = { Game, MODELS, FILES };
