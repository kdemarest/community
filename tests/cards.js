// Quest cards (sim/cards.js) drawn and cast onto the canon's town, 50 seeds, each checked (Cards.check).
//   node tests/cards.js
const { Canon, Cards, Pick, Sim } = require("../tools/model.js").load();
const world = Sim.ofTown().world, most = [];
for (let i = 0; i < 50; i++) {
    const rng = Pick.generatorFor("check " + i);
    most.push(Cards.check(world, Cards.cast(rng, world, Cards.draw(rng, Canon.World, Canon.Data))).mostRoles);
}
console.log(`cards: 50 draws cast and checked, all passed (most roles one person carried: ${Math.max(...most)})`);
