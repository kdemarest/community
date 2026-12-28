// Those a quest or a story puts somewhere, and who lives there, on the canon's town: people made in town and beyond it (the verb makePerson),
// a settlement with newcomers (its Mix), foes in any Area (Staging.md, s8), creatures new to the world, and a faction's people.
//   node tests/placed.js
const model = require("../tools/model.js");
const vox = require("../tools/vox.js");
const { tested } = require("./voxText.js");
const context = model.load();
const { Canon, Context, Pages, Sim, Visitors, Where } = context;
const runHours = (s, n) => { for (let i = 0; i < n; i++) s.step(60 * 1000); }; // a step of 60000 is an hour of game time
const toldOf = (world, p) => Object.fromEntries(Context.of(world, p.id).map(x => [x.id, x])); // what the AI playing them is told, by part
let checks = 0;
const must = (what, ok) => { if (!ok) throw new Error("placed: " + what); checks++; };
const ks = Sim.ofTown(), kw = ks.world, kv = kw.verbs, kt = kw.home;
// A settlement's background, as talk writes it when someone there is first talked with (talk/kept.js).
const background = (world, area) => Pages.make(world, { id: `${area.id}Settlement`, name: area.name, kind: "settlement", text: "a settlement", aspiration: "to get by", light: "dim", by: "author", area: area.id });

// Step 9: those a quest needs (the verb makePerson): in town, a visitor.
{
    const call_ = (verb, args) => context.Verbs.call(kw, verb, args, { role: "sim" });
    const call = { person: "strangerQ9", who: "a stranger from the deep road", at: kw.homeArea, job: "miner", secret: "you are not who you say you are" };
    const wrong = [
        [{ ...call, job: "wizard" }, "no job"],
        [{ ...call, at: "nowhere" }, "at"],
        [{ ...call, person: "Bad Id" }, "a new person's id"],
        [{ ...call, culture: "noSuchFolk" }, "no culture"]
    ];
    const refusals = wrong.map(([args]) => call_("makePerson", args).refused || "");
    must(`makePerson refuses a call it can't do (${refusals.map(r => r.slice(0, 80)).join("; ")})`,
        wrong.every(([, says], i) => refusals[i].includes(says)) && !kw.find("strangerQ9"));
    const others = Visitors.here(kt).length;
    const made = call_("makePerson", call);
    const came = kw.find("strangerQ9");
    must(`made in town, they come as a real visitor (${came && kv.name(came.id)}, from ${came && came.visit.fromName}, a ${came && came.jobType.name}), by the id given, apart from every other visitor's count`,
        made.ok && came && came.isVisitor && kt.personList.find(x => x === came) && came.jobType.id === "miner"
        && Visitors.here(kt).length === others + 1 && Visitors.cap(kt, "called") === Infinity);
    const said = toldOf(kw, came);
    must("their talk knows what they are and what they hide", said.home.text.includes(call.who) && said.self.text.includes(call.secret));
    came.visit.until = kv.time().day - 1;
    runHours(ks, 30);
    must("their stay over, they go", !kt.personList.find(x => x === came));

    // Beyond town: promised where the quest needs them (Staging.md, s7), made real when the player comes there: in
    // an Area no one lives in, placed there, holding what is made for them; in a settlement, one of its own.
    const area = Object.values(kw.areaHash).find(x => x.id !== kw.homeArea && !x.settlement);
    if (!area) throw new Error("visitors: the world has no Area beyond town without a settlement, to place someone in");
    const placed = call_("makePerson", { person: "fenceQ9", who: "a grave-fence", at: area.id, job: "trader", secret: "you sold the salt" });
    const thing = call_("make", { thing: "fencePackQ9", name: "a fence's pack", holder: "fenceQ9" });
    must(`made beyond town (${area.name}), they are promised there, holding what is made for them, nothing real yet${placed.ok ? "" : ": " + placed.refused}`,
        placed.ok && thing.ok && !kw.find("fenceQ9") && !kw.find("fencePackQ9") && kw.register.fencePackQ9.where.holder === "fenceQ9");
    ks.travel(area.id);
    const fence = kw.find("fenceQ9");
    must("PLAYER come there, they are there, keeping no day, and hold it",
        fence && Visitors.isPlaced(fence) && fence.area === area.id && kw.awayList.find(x => x === fence) && !kt.personList.find(x => x === fence)
        && kw.find("fencePackQ9").holder === fence);
    const fenceSaid = toldOf(kw, fence);
    must("their talk knows where they are, not the town", fenceSaid.place.text.includes(area.name) && fenceSaid.home.text.includes(area.name));
    // As vox shows them (tools/vox.js): a kind of one of the world's peoples, of one of that people's cultures.
    const archer = call_("makePerson", { person: "archerQ9", who: "a goblin archer keeping the ford", at: area.id, entity: "goblin archer" });
    const a9 = kw.find("archerQ9");
    must(`a goblin archer made there, where PLAYER is, is real at once, of a goblin culture (${a9 && a9.culture.id}), with a mind, there`, archer.ok && a9 && Canon.culture(a9.culture.id).people === "goblins" && a9.mind && a9.entity === "goblin archer" && a9.area === area.id);
    ks.travel(kw.homeArea);
    runHours(ks, 48);
    must("and stay there, days on", kw.awayList.find(x => x === fence) && fence.area === area.id);
    ks.travel(kw.homeArea);
}

// A settlement's newcomers (its Mix; Ken, 16 Dec 2026): forced to half, of an Outland and another culture.
const mixArea = Object.values(kw.areaHash).filter(a => a.settlement && a.settlement.kind !== "none" && Canon.World.kits[a.settlement.culture] && !kw.settlementHash[a.id]).sort((a, b) => b.settlement.population - a.settlement.population)[0];	// the largest not made yet
const sources = mixArea && [Canon.World.outlands[0].id, Canon.World.cultures.find(x => x.id !== mixArea.settlement.culture && Canon.World.kits[x.id]).id];
const rollMix = Sim.rollMix;
Sim.rollMix = () => ({ share: 50, from: sources });
const mixed = mixArea && ks.settle(mixArea.id, { culture: mixArea.settlement.culture, kind: mixArea.settlement.kind, population: mixArea.settlement.population, fortune: Canon.fortunes.find(f => f.id === mixArea.settlement.fortune), seed: ks.seedOf(mixArea.id) });
Sim.rollMix = rollMix;
const livingThere = mixed ? mixed.personList.list.filter(x => x.isAlive) : [];
const newcomers = livingThere.filter(x => x.culture.id !== mixed.cultureId);
must(`${mixArea && mixArea.name} made with half newcomers: ${newcomers.length} of ${livingThere.length} (${[...new Set(newcomers.map(x => x.culture.id))].join(", ")}), each of a source`,
    mixed && newcomers.length >= livingThere.length * 0.2 && newcomers.every(x => sources.includes(x.culture.id)));
must(`some came alone (${newcomers.filter(x => x.single).length}), and families are of one culture`,
    newcomers.some(x => x.single) && livingThere.every(x => (!x.spouse || x.spouse.culture === x.culture) && (!x.mother || x.mother.culture === x.culture) && (!x.single || !x.spouse)));
const nc = newcomers.find(x => x.mind && !x.isMinor);
if (mixArea) mixArea.light = "dim";	// its background gives it (talk/kept.js)
if (nc) background(kw, mixArea);
const ncTalk = nc && toldOf(kw, nc);
must(`a newcomer talks as one of their own people living among others ("${ncTalk && ncTalk.people.title}")`, ncTalk && ncTalk.people.cache === "person" && ncTalk.people.text.includes("a newcomer"));
must("every culture has its Mix", Canon.World.cultures.every(x => Canon.mix(x.id)));

// Promised in a settlement beyond town (Staging.md, s7): one of its own once the player comes there (the Mix's, built above).
{
    const home = mixArea;
    if (!home || !kw.settlementHash[home.id]) throw new Error("visitors: no settlement beyond town was built above (the Mix), to promise someone in");
    const stays = context.Verbs.call(kw, "makePerson", { person: "wellwifeQ9", who: "a well-keeper who settled there", at: home.id }, { role: "sim" });
    must(`promised in ${home.name}, where PLAYER isn't: nothing real${stays.ok ? "" : ": " + stays.refused}`, stays.ok && !kw.find("wellwifeQ9"));
    ks.travel(home.id);
    const ww = kw.find("wellwifeQ9"), there = kw.settlementHash[home.id];
    must(`PLAYER come to ${home.name}, they are one of its own (${ww && ww.jobType.id}), no visitor`,
        ww && there.personList.find(x => x === ww) && ww.settlement === there && !ww.visit && !ww.offStage);
    ks.travel(kw.homeArea);
}

// Foes (Staging.md, s8; Ken, 20 Dec 2026: "enemies should be able to exist in any area"): the same three, staged in town,
// in a settlement beyond it and where no one lives, are the same in each: promised till the player comes, then one with
// a mind a person, hostile and not one of the place's; a group, one of whom steps forward, and who fights for them all;
// what has no mind, fought as it is. Each subdued, then still there to be talked to, or killed.
{
    const { Staging, Influence } = context;
    const natures = vox.natures();
    const errors = Canon.checkFoeKinds(Canon.Data.quests.stories, natures, Canon.Data.town, vox.abilities);
    must(`the town's foes are each of a kind vox has, of its people${errors.length ? ": " + errors.join("; ") : ""}`, !errors.length);
    // Foes who are creatures new to the world (plan-new-creatures.md), each its story's: one with a mind, one without, and many. Their
    // texts are read by vox, or a stand-in for it till it can.
    {
        const { reads, vox: refused } = tested();
        if (refused) console.log(`     (vox can't read a creature yet, "${refused}": a stand-in reads them here)`);
        const stories = Canon.Data.quests.stories, sorts = { "one with a mind": f => f.culture !== "none" && f.many === "one", "one without": f => f.culture === "none" && f.many === "one", many: f => f.many === "many" };
        const camel = k => k.replace(/ (.)/g, (_, c) => c.toUpperCase()), were = [], check = () => Canon.checkFoeKinds(stories, natures, Canon.Data.town, reads);
        const text = (name, like) => `creature ${name} like ${camel(like)} { looks "something never seen before"; hp 7 }`;
        const picked = Object.entries(sorts).map(([sort, is]) => {
            const i = stories.findIndex(st => st.foes.some(is));
            if (i < 0) throw new Error(`visitors: no story of the town has a foe of the sort: ${sort}`);
            const j = stories[i].foes.findIndex(is), f = stories[i].foes[j];
            were.push([f, { ...f }]);
            return { sort, f, id: Sim.foeId(i, j, f.role), like: f.kind };
        });
        const names = ["paleOne", "netTaker", "pitHand"];
        picked.forEach(({ f, like }, n) => Object.assign(f, { kind: names[n], newKind: text(names[n], like) }));
        must(`a story's new creatures pass: ${picked.map(p => `${p.f.kind}, like a ${p.like}`).join("; ")}${check().map(e => "\n  " + e).join("")}`, !check().length);
        const s = Sim.ofTown(), w = s.world, gv = w.verbsFor({ role: "game" });
        picked.forEach(({ sort, f, id }) => {
            const area = w.register[id].where.area, mine = () => gv.staged(area).find(r => r.uid === id), first = mine();
            if (w.currentArea !== area) s.travel(area);
            const met = mine(), real = w.find(id), lives = real && gv.residents(area).find(r => r.id === id);
            must(`${sort}: told as ${first.kind}, before they are met and after, with its text to ask for`, first.kind === `${f.kind}@${id}` && first.newKind === null && met.kind === first.kind && gv.abilities(id) === f.newKind && (sort === "one with a mind" ? lives && lives.kind === first.kind && first.people === Canon.peopleOf(f.culture) : !real));
        });
        const speaks = picked[2], group = w.register[speaks.id];
        if (w.currentArea !== group.where.area) s.travel(group.where.area);
        must("one of many who steps forward to talk is of their kind", gv.residents(group.where.area).every(r => r.id !== speaks.id + "Speaker") && context.Staging.speaker(w, group).entity === group.what.kind);
        const kept = context.Save.read(context.Save.write(s)).world;
        must("saved and taken up again: its text is there to ask for", kept.verbsFor({ role: "game" }).abilities(speaks.id) === speaks.f.newKind);
        // What is wrong with one is said, for its writer to set right.
        const { f, like } = picked[0], good = f.newKind;
        const wrong = { "a name that isn't the foe's kind": text("other", like), "a creature like none there is": text(f.kind, "moon bat"), "two creatures": good + "\n" + text("other", like), "a thing besides": good + "\nthing emberClub like club { while held { darkSight 4 } }", "one of another people": text(f.kind, "goblin"), "no mind, where its foe has one": text(f.kind, "cave bear") };
        const said = Object.entries(wrong).map(([what, newKind]) => { f.newKind = newKind; const e = check(); return `${what}: ${e.length === 1 ? e[0] : JSON.stringify(e)}`; });
        must(`a text that is wrong is refused, one reason each:\n       ${said.join("\n       ")}`, said.every((x, n) => [/makes other/, /no creature "moonBat"/, /makes paleOne, other/, /brings emberClub too/, /goblins/, /no mind/][n].test(x)));
        were.forEach(([foe, was]) => { Object.keys(foe).forEach(k => delete foe[k]); Object.assign(foe, was); });
    }
    const wilds = Object.values(kw.areaHash).find(a => a.id !== kw.homeArea && !a.settlement && a.card !== null);
    if (!wilds) throw new Error("visitors: no Area of the town's cards has no settlement, to put a foe in");
    if (!wilds.light) wilds.light = "dark";
    const c = Canon.culture(Canon.culturesAway(Canon.Data.town)[0].id);
    const of = { wants: "You want to be left alone.", culture: c.id, job: "bum", difficulty: "fair", role: "foe" };
    const told = {};
    [kw.homeArea, mixArea.id, wilds.id].forEach((at, i) => {
        if (kw.currentArea !== (i === 0 ? wilds.id : kw.homeArea)) ks.travel(i === 0 ? wilds.id : kw.homeArea); // staged from elsewhere
        const why = { card: 0 }, where = { area: at }, id = x => x + "Q10" + "abc"[i];
        Staging.stage(kw, { id: id("lone"), type: "person", what: { ...of, name: "the lone foe", who: "someone with a grudge", people: c.people, entity: null }, where, why });
        Staging.stage(kw, { id: id("band"), type: "group", what: { ...of, name: "the band", who: "three with grudges", kind: "cutthroat", many: true }, where, why });
        Staging.stage(kw, { id: id("bear"), type: "group", what: { ...of, name: "the bear", who: "a bear", kind: "cave bear", many: false, culture: null, job: null }, where, why });
        const before = !kw.find(id("lone")) && kv.fate(id("lone")) === null;
        ks.travel(at);
        const lone = kw.find(id("lone")), pv = kw.verbsFor({ role: "actor", person: "player" });
        Where.standBy(kw, kw.player, lone); // the player goes to where they are (in a settlement, where they lodge)
        const here = Staging.foesIn(kw, at).filter(r => /Q10/.test(r.id)).map(r => r.id.slice(0, 4));
        const speaker = Staging.speaker(kw, kw.register[id("band")]);
        const meter = [lone, speaker].map(Influence.attitude), words = toldOf(kw, speaker).player.text;
        const homed = Staging.speaker(kw, kw.register[id("band")]) === speaker && [lone, speaker].every(x => kw.areaOf(x) === at && kv.inReach("player", x.id) && x.visit);
        pv.fight(speaker.id, "subdue"); // fighting the one who speaks is fighting them all
        const all = [id("band"), speaker.id].map(x => kv.fate(x)), after = toldOf(kw, speaker).player.text;
        pv.fight(lone.id, "subdue");
        pv.fight(id("bear"), "subdue");
        pv.fight(id("band"), "kill");
        told[at] = JSON.stringify({ before, here, meter, homed, all, precarious: /precarious/.test(words) && !/precarious/.test(after), mercy: /at their mercy/.test(after), lone: kv.fate(lone.id), bear: kv.fate(id("bear")), dead: !speaker.isAlive });
    });
    const want = JSON.stringify({ before: true, here: ["band", "bear"], meter: [-3, -3], homed: true, all: ["subdued", "subdued"], precarious: true, mercy: true, lone: "subdued", bear: "subdued", dead: true });
    must(`foes in town, in ${mixArea.name} (a settlement) and in ${wilds.name} (no one's) are the same: promised, met, talked with, fought, subdued, killed${Object.values(told).every(x => x === want) ? "" : ":\n" + JSON.stringify(told, null, 1)}`,
        Object.values(told).every(x => x === want));
    ks.travel(kw.homeArea);
    const stayer = kw.find("loneQ10a");
    runHours(ks, 24 * 12);
    must("a foe in town stays where the story has them, past any visitor's days", stayer.isAlive && kw.home.personList.find(x => x === stayer) && kw.areaOf(stayer) === kw.homeArea);
}

// A faction's people (Generation.md, rule 24): none made while its culture is only sketched, nor of a people only factions
// are of while none of theirs is written; once one is (here a made-up culture, standing in for tools/faction.js's), one of
// it made where it holds, named from it, and knowing its secret as its own.
{
    const call = (verb, args) => context.Verbs.call(kw, verb, args, { role: "sim" });
    const natures = vox.natures();
    const lacking = Canon.factionPeoples(Canon.World);
    const [kind, nature] = Object.entries(natures).find(([, n]) => n.people && lacking.includes(n.people)) || [];
    if (!kind) throw new Error(`visitors: vox has no creature of a people only factions are of (${lacking.join(", ")}), to make one of`);
    const f = Canon.World.factions.find(x => x.people === nature.people);
    const wilds = Object.values(kw.areaHash).find(a => a.id !== kw.homeArea && !a.settlement && a.card !== null);
    ks.travel(wilds.id);
    const sketched = call("makePerson", { person: "factionQ11", who: "one of " + f.name, at: wilds.id, entity: kind, culture: f.id });
    must(`one of ${f.name} isn't made while its culture is only sketched: "${sketched.refused}"`, !sketched.ok && /only its sketch/.test(sketched.refused));
    const anyOf = call("makePerson", { person: "factionQ11", who: "a " + kind, at: wilds.id, entity: kind });
    must(`nor a ${kind}, the ${nature.people} living only in factions: "${anyOf.refused}"`, !anyOf.ok && /live only in factions/.test(anyOf.refused));
    const words = (k, n) => Array.from({ length: n }, (_, i) => `${k}${i}x`);
    f.culture = { id: f.id, name: f.name, selfName: "s.", people: f.people, gods: "g.", spearing: "s.", government: "g.", family: "f.", norms: ["debt: a test's."], opinions: ["the gods: a test's."],
        superstitions: ["s."], sayings: ["a", "b", "c"], oaths: ["o."], address: ["a stranger: x", "a child: y"], language: "l.", names: "n.", speech: "s.", heroes: ["h", "i"], mysteries: ["m."],
        regard: ["r", "s"], men: words("Faman", 80), women: words("Fawoman", 80), families: words("Fafam", 60).map(x => [x, x]), refs: f.traces.map(t => t.id) };
    const made = call("makePerson", { person: "factionQ11", who: "one of " + f.name, at: wilds.id, entity: kind, culture: f.id });
    const q = kw.find("factionQ11");
    must(`once it is written, one of ${f.name} is made, of it, named from it, from where it holds${made.ok ? "" : ": " + made.refused}`, made.ok && q && q.culture.id === f.id && /^Fa(man|woman)\d+x$/.test(q.text.nameFirst || kv.name(q.id).split(" ")[0]) && f.places.includes(q.visit.from));
    const theirs = Context.of(kw, q.id).map(x => x.text).join("\n");
    must("and knows its secret and its traces' truth as its own", theirs.includes(f.secret) && f.traces.every(t => theirs.includes(t.truth)));
    delete f.culture;
    ks.travel(kw.homeArea);
}
console.log(`placed: ${checks} checks, all passed`);
