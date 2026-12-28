// The buttons beside a talk (game/buttons.js): hire me, follow me, go home, with stand-in AIs.
//   node tests/buttons.js
const fake = require("../tools/fakeModels.js");
const { Bench } = require("./bench.js");

const bench = Bench("buttons"), { ok, refuses } = bench;
bench.run(async () => {
    const seen = { asked: [] }; // everything the AI playing them was sent
    const Actor = () => { const a = fake.Actor(); return { ...a, send: (text, ...x) => { seen.asked.push(text); return a.send(text, ...x); }, clear: () => a.clear() }; };
    const play = bench.game({ newGame: true, models: { ...fake, Actor } }), world = play.world, me = world.player, ids = id => play.buttons(id).map(b => b.id).join();
    const say = async (id, text, does) => { const r = await play.talk(id, [], { say: text, does }); await r.keeping; return r; };
    const people = play.view().talk;
    const hireling = people.map(p => world.find(p.id)).find(p => p.hireling && p.settlement === world.home);
    const folk = people.map(p => world.find(p.id)).filter(p => !p.hireling && !p.visit && p.age >= 18 && p.settlement === world.home);
    if (!hireling || folk.length < 2) throw new Error("buttons: the town has no hireling, or fewer than two others grown, to talk with");
    const [one, other] = folk;
    ok(people.every(p => p.buttons.map(b => b.id).join() === (world.find(p.id).hireling ? "hire" : "")), "at first: hire me on each one for hire, and nothing on anyone else");
    // Hired in talk: the salt paid, and they follow; without the salt, grey.
    me.salt = 0;
    ok(/costs/.test(play.buttons(hireling.id)[0].refused), "hire me without the salt is refused, saying why");
    await refuses(() => say(hireling.id, "I'll hire you.", { button: "hire" }), /costs/, "hire me pressed without the salt");
    me.salt = 3;
    let r = await say(hireling.id, "Would you come with me?");
    ok(!r.gone && ids(hireling.id) === "hire" && !hireling.following, "one for hire never follows for nothing");
    await say(hireling.id, "I'll hire you.", { button: "hire" });
    ok(me.salt === 2 && hireling.hireling.hired && hireling.following === me.id && ids(hireling.id) === "", "hired: the salt paid, they follow, and are told; hire me is gone");
    // Follow me: only once they turn it on, and nothing till it is pressed.
    await refuses(() => say(one.id, "Follow me.", { button: "follow" }), /no button/, "follow me, not turned on");
    r = await say(one.id, "Would you come with me?");
    ok(ids(one.id) === "follow" && !one.following && !r.acts.length, "follow me turned on: shown, and nothing done");
    await say(one.id, "Fine weather.");
    ok(ids(one.id) === "follow" && ids(other.id) === "", "it stays, and only on them");
    await say(one.id, "Perhaps not after all.");
    ok(ids(one.id) === "", "taken back");
    await say(one.id, "Would you come with me?");
    await play.undo(one.id);
    ok(ids(one.id) === "", "/undo puts it out again");
    const again = () => world.find(one.id); // the sim put back: its people anew
    await say(one.id, "Would you come with me?");
    await play.bye(one.id, [{ who: "player", text: "Goodbye." }]);
    ok(ids(one.id) === "", "Goodbye puts it out");
    await say(one.id, "Would you come with me?");
    await say(one.id, "Follow me.", { button: "follow" });
    ok(again().following === world.player.id && ids(one.id) === "" && play.view().company.some(p => p.id === one.id), "pressed: they follow, and are on the menu");
    // Go home, away from home: turned on by them, done once they have answered.
    const away = Object.values(world.areaHash).find(a => a.id !== world.homeArea && !a.settlement);
    await play.act({ act: "travel", to: away.id });
    ok([one.id, hireling.id].every(id => world.areaOf(world.find(id)) === away.id && play.view().talk.some(p => p.id === id)), "both come along");
    await say(one.id, "Are you needed at home?");
    ok(ids(one.id) === "home" && world.areaOf(again()) === away.id, "go home turned on: shown, and nothing done");
    r = await say(one.id, "You can go home now.", { button: "home" });
    ok(r.gone && r.acts.some(x => /goes home/.test(x)) && !again().following && world.areaOf(again()) === world.homeArea, "pressed: they answer, then are home");
    await say(hireling.id, "Are you needed at home?");
    await say(hireling.id, "You can go home now.", { button: "home" });
    const h = world.find(hireling.id);
    ok(!h.following && !h.hireling.hired && world.areaOf(h) === world.homeArea && ids(h.id) === "hire", "one hired, sent home: for hire again");
    ok(["hired", "goes with", "sent"].every(w => world.playerRecord.deeds.some(d => d.text.includes(w))), "each is a deed");
    const { asked } = seen;
    ok(asked.some(x => /\(As they say it, they hire you/.test(x)) && asked.some(x => /they send you home: say goodbye/.test(x)), "they are told, as each is pressed");
});
