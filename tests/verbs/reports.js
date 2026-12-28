// What the game says happened (the verb happened; sim/reports.js; plan-reports.md), on the same town: deaths by anyone or no one,
// a group killed down to none, things gone for good, and each refusal, after which the world is just as it was.
module.exports = function ({ context, sim, world, check, refuses, come }) {
    const { Around, Canon, JobTypeHash, Reports, Save, Staging, Tomes, Where } = context;
    const w = world.verbs, gv = world.verbsFor({ role: "game" }), me = world.player, home = world.homeArea, wilds = "drownedChapel";
    const now = () => { const t = w.time(); return { day: t.day, hour: t.hour }; };
    const noun = (uid, kind, name = kind) => ({ id: 7, uid, kind, name });
    const report = (word, on, more = {}) => ({ word, by: null, on: typeof on === "string" ? noun(on, "human") : on, with: null, how: null, n: 1, area: null, time: now(), left: null, ...more });
    const mine = noun(me.id, "human", "you"), rat = noun(null, "giant rat");
    const folk = () => world.home.personList.list.filter(p => p.isAlive && p !== me && !p.isMinor && !p.visit && !p.hireling && !p.hardcoded);

    // Deaths of one: by no one, by one of the town, by a beast, by the player.
    const [one, two, three, four, holder] = folk();
    const letter = Staging.stage(world, { id: "rLetter", type: "thing", what: { name: "a sealed letter" }, where: { holder: one.id }, why: { by: "a test" } });
    const at = one.at;
    gv.happened(report("kill", one.id, { how: "fall", area: home }));
    check("happened: one who fell is dead, by no one", gv.fate(one.id) === "killed" && world.find(one.id).death === "died (fall)" && one.diedAt === home);
    check("happened: what they carried of the sim's lies where they fell", !letter.real.holder && letter.real.area === home && letter.real.at === at);
    gv.happened(report("kill", two.id, { by: noun(three.id, "human"), with: noun(null, "axe"), how: "slash", area: home }));
    check("happened: one killed by another of the town", two.death === `killed by ${w.name(three.id)} with an axe (slash)`);
    Staging.stage(world, { id: "rRing", type: "thing", what: { name: "a ring" }, where: { holder: three.id }, why: { by: "a test" } });
    gv.happened(report("kill", three.id, { by: noun(null, "cave bear"), area: wilds }));
    check("happened: killed in an Area PLAYER isn't in, and the sim didn't have them in: there, and what they carried with them, at no place of it", three.death === "killed by a cave bear" && three.diedAt === wilds && gv.whereIs("rRing") === wilds && world.find("rRing").at === null);
    gv.happened(report("kill", four.id, { by: mine, with: noun("rLetter", "letter", "it"), area: home }));
    check("happened: killed by PLAYER", four.death === "killed by PLAYER with it");
    world.raise(four.id);
    check("raised, one lives again", gv.fate(four.id) === null);
    const before = Save.write(sim).length;
    gv.happened(report("kill", rat, { by: mine }));
    check("happened: a creature of the game's own: nothing of the sim's changes but its log", Save.write(sim).length > before && world.verbLog.pop().verb === "happened" && Save.write(sim).length === before);

    // A group with minds, one of whom has stepped forward: killed one at a time, and the last with whoever is left.
    come(wilds);
    const c = Canon.culture(Canon.culturesAway(Canon.Data.town)[0].id);
    const group = id => Staging.stage(world, { id, type: "group", what: { name: "the band", who: "five with grudges", kind: "cutthroat", many: true, wants: "You want to be left alone.", culture: c.id, job: "bum", difficulty: "fair", role: "foe" }, where: { area: wilds }, why: { by: "a test" } });
    const band = group("rBand"), speaker = Staging.speaker(world, band);
    gv.happened(report("kill", "rBand", { by: mine, left: 3 }));
    check("happened: one of a group dead: the group stands, and how many are left is kept", gv.fate("rBand") === null && band.left === 3 && speaker.isAlive && gv.staged(wilds).some(r => r.uid === "rBand"));
    check("around: people there know how many are left", /the band[^.]*\(3 of them left alive\)/.test(Around.of(world, world.find("hermitQ")).text));
    gv.happened(report("kill", "rBand", { how: "fire", left: 0 }));
    check("happened: the last of it dead: the group is killed, whoever spoke for it with it, and it is no longer there", gv.fate("rBand") === "killed" && band.death === "died (fire)" && band.felled && gv.fate(speaker.id) === "killed" && !gv.staged(wilds).some(r => r.uid === "rBand"));
    const second = group("rBand2"), spokesman = Staging.speaker(world, second);
    gv.happened(report("kill", spokesman.id, { by: noun(null, "giant rat"), left: 2 }));
    check("happened: the one who spoke for a group dead, the others not", gv.fate(spokesman.id) === "killed" && gv.fate("rBand2") === null && second.left === 2 && !second.felled);

    // Things gone for good: lying, held by the player, by someone else, and on a plinth.
    const thing = (id, where) => Staging.stage(world, { id, type: "thing", what: { name: `the ${id}` }, where, why: { by: "a test" } });
    thing("rCup", { area: wilds });
    thing("rNet", { area: wilds });
    thing("rCoin", { holder: me.id });
    come(home);
    thing("rKey", { holder: holder.id });
    w.goTo(four.id, "rKey");
    const gone = id => !world.itemList.find(t => t.id === id) && ![me, holder].some(p => p.inventory.find(t => t.id === id));
    gv.happened(report("destroy", noun("rCup", "cup"), { by: mine, how: "smashed", area: wilds }));
    gv.happened(report("destroy", noun("rCoin", "coin"), { how: "melted", area: home }));
    gv.happened(report("destroy", noun("rKey", "key"), { by: rat, how: "eaten", area: home }));
    check("happened: a thing gone for good, lying, carried by PLAYER or by someone: out of the world, and its fate says so", ["rCup", "rCoin", "rKey"].every(id => gone(id) && gv.fate(id) === "destroyed") && gv.fate("rNet") === null);
    check("destroyed: told as one of its Area's no longer", !gv.staged(wilds).some(r => r.uid === "rCup") && gv.staged(wilds).some(r => r.uid === "rNet"));
    check("destroyed: no one has it, and it is nowhere", !w.has(me.id, "rCoin") && !w.has(holder.id, "rKey") && !w.isAt("rCup", wilds));
    check("destroyed: who was on their way to it goes back to their day", four.destination === null);
    refuses("where a destroyed thing is", () => gv.whereIs("rCup"), "the rCup (rCup) is gone for good: destroyed by PLAYER (smashed), day ");
    refuses("to take it", () => gv.take(me.id, "rCup"), "gone for good");
    refuses("to give it", () => gv.give(me.id, holder.id, "rCoin"), "gone for good");
    refuses("to go to it", () => w.goTo(holder.id, "rKey"), "gone for good");
    refuses("to reach it", () => w.inReach(me.id, "rCup"), "gone for good");
    refuses("to move it", () => w.move("rCup", me.id), "gone for good");
    refuses("its id for another", () => w.make("rCup", me.id), "already has the id");
    const smith = world.home.personList.list.find(p => p.isAlive && !p.isMinor && !p.visit && p.venue && Tomes.taught(p.jobType));
    w.makeTome(me.id, "rTome", smith.jobType.id, 2);
    Where.standBy(world, me, smith);
    w.give(me.id, smith.id, "rTome");
    const lifted = world.home.tomeLevel(smith.jobType.id);
    gv.happened(report("destroy", noun("rTome", "book"), { how: "burned", area: home }));
    check(`destroyed: a tome burned on its plinth teaches the ${JobTypeHash[smith.jobType.id].id}s no more`, lifted === 2 && world.home.tomeLevel(smith.jobType.id) === 0);
    gv.happened(report("make", noun(null, "rock salt"), { by: mine, how: "dug", n: 4, area: wilds }));
    check("happened: a thing made is the game's own: the sim gets no thing by it", !world.itemList.find(t => t.name === "rock salt"));

    // Saved and loaded, all of it.
    const text = Save.write(sim), back = Save.read(text), bv = back.world.verbsFor({ role: "game" });
    check("save and load keep the dead, how many are left, and what is gone", Save.write(back) === text && bv.fate("rCup") === "destroyed" && bv.fate(one.id) === "killed" && back.world.register.rBand2.left === 2 && back.world.goneList.find(t => t.id === "rKey").gone.why === "destroyed by a giant rat (eaten)");

    // Refused, and nothing changed by it.
    thing("rFar", { area: "testWilds" });
    const no = (what, r, says) => {
        const was = Save.write(sim);
        refuses(`happened: ${what}`, () => gv.happened(r), says);
        world.verbLog.pop(); // the refusal itself, recorded
        if (Save.write(sim) !== was) throw new Error(`verbs test: refused (${what}), and yet the world changed`);
    };
    const dead = report("kill", holder.id), { left, ...short } = dead;
    no(`a field missing (left ${left})`, short, "has no left");
    no("one too many", { ...dead, blood: 3 }, "has blood, which it hasn't");
    no("a noun without its kind", { ...dead, by: { id: 1, uid: null, name: "x" } }, "by has no kind");
    no("a word it hasn't", { ...dead, word: "mine" }, "no word \"mine\"");
    no("on no one", { ...dead, on: null }, "never null");
    no("a uid the sim doesn't know", report("kill", "nobodyQ"), "on: the sim has no one and nothing by the uid \"nobodyQ\"");
    no("done by a uid the sim doesn't know", { ...dead, by: noun("nobodyQ", "human") }, "by: the sim has no one");
    no("one only promised yet", report("destroy", "rFar"), "only promised yet");
    no("the dead again", report("kill", one.id), "is dead already: died (fall)");
    no("a group dead again", report("kill", "rBand", { left: 0 }), "is dead already");
    no("a thing gone already", report("destroy", "rCup"), "gone for good");
    no("left, on one of no group", { ...dead, left: 2 }, "of no group");
    no("left, on a creature of the game's own", report("kill", rat, { left: 2 }), "of no group");
    no("no left, on one of a group", report("kill", "rBand2"), "say how many of it are left");
    no("a thing killed", report("kill", "rNet"), "only the living are killed");
    no("a person destroyed", report("destroy", holder.id), "only a thing is destroyed");
    no("a thing made that is the sim's", report("make", "rNet"), "its uid null");
    no("PLAYER's own death", report("kill", me.id), "isn't told");
    no("a time after the clock", { ...dead, time: { day: now().day + 1, hour: 0 } }, "is after the clock's");
    no("an Area there isn't", { ...dead, area: "noSuchArea" }, "one of the sim's Areas");
    no("two deaths in one", { ...dead, n: 2 }, "told by itself");
    refuses("happened: not an actor's to say", () => world.verbsFor({ role: "actor", person: holder.id }).happened(dead), "not a verb for an actor");
    check("the report's words are the three agreed with vox", Reports.words.join() === "kill,make,destroy");
};
