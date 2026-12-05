# Flogue Canon (sketch)

*A sketch, 5 Dec 2026, from Ken's notes in conversation. A session of its own will read every Flogue document and flesh this out; until then it records what is known and what the canon needs, so `tools/canon.js` can be given a real brief.*

The town's canon (`canon.js`, `canonData.js`) is Kettlewater for now, which Opus wrote with no brief: fine for testing (Ken, 5 Dec 2026), and better than the Aripog-era attempts. The game's world is **Flogue**, and the canon will be written from it.

## Sources to read (the fleshing-out session)

- Google Drive, folder **Flogue Design** (Will's): **Flogue GDD** (about 200 KB, edited Nov 2025), **Flogue Feature And Issue List** (a sheet).
- Ken's Drive: **Flogue Tech Tree** (a sheet), **Flogue Area Maker** (copied as `vox/archy.md`).
- `flogue/` (the roguelike's code: its data files name monsters, items, places), `vox/reference/dataMonsters.flogue.js`.
- `vox/design.md` and `vox/Decisions.md`: what vox already decided about towns, dungeons, monsters and light.

## What is known

- **The surface is frozen**, an icy night above. Almost no one lives there.
- **Everyone has been forced underground.** Towns are in caverns; vox's towns hang a magic sun from the cavern's ceiling by day (`vox/README.md`, `js/sun.js`).
- **A few valleys are milder**, still habitable on the surface, and precious.
- **Wood is rare.** Ordinary timber is probably a recovery project: an expedition to the frozen surface, against the frost.
- **An ongoing refugee problem.** People keep arriving from places that failed.
- **Past civilizations** left ruins, and the dungeons are (some of) them. vox's dungeons: a single main path with offshoots, chasms, underground rivers, traps, the undead and the mindless, goblins, cultists, smugglers, cutthroats.
- Magic exists: magic suns, teleporters home from a dungeon, treasures like the golden owl (sight in the dark).

## What the canon needs that it doesn't have yet

Today's shape (`Canon.shape`) is one world, one region, one culture, one settlement. Flogue needs:

1. **Layers of place:** the frozen surface, the mild valleys, the inhabited deep (towns, roads, markets), the abandoned deep (ruins, the old civilizations' works). Each with its dangers, what it yields and who goes there.
2. **Several peoples and cultures.** At least the town's own, the refugees' (one or more), and the old civilizations (known only through ruins). Maybe other races; the GDD will say.
3. **Norms** per culture, on a dozen or so dimensions (`Flogue Cultures.md`).
4. **Opinion sets and superstitions** per culture, shared, so each person stores only where they differ (`Flogue Cultures.md`).
5. **A lexicon:** the culture's words for money, units, titles, foods, with exact spellings, so every model uses the same ones.
6. **History as layers:** the old civilizations, the freeze (when, why, what people believe about why), the going-under, the refugee waves, the present.

## Money (open, d2)

The sim counts whole coins and calls them gold. Two ways:
- **One coin, as Skyrim does.** Simplest: the sim, the quests and the prose all say one word; the culture names it. A quest's "pay 20" needs no conversion.
- **Several coins** (Kettlewater has nails, harts, sovereigns). Richer, and a refugee paying in a foreign coin is a story; but every price must be converted, and models will get it wrong.

Ken's idea for words: **respell familiar ones** (a "nale", a "haart"; "sovereign" is common enough to keep). Reads as foreign but stays readable. A risk: models (and readers) may "correct" a respelling to the real word, so the lexicon must give the spelling and a check should catch the real word in prose.

*Leaning:* one coin for the sim and quests, named by the culture (respelled); other cultures' coins as things, exchanged at a money-changer, for flavor and quests.

## Questions for the fleshing-out session

1. Why did the surface freeze, and what do different people believe about it?
2. Who are the refugees, where from, and how does the town treat them (norms)?
3. Which past civilizations, and what can be found of them?
4. What is light worth underground? Fuel, the magic suns, who makes them.
5. What does the deep yield (ore, fungus, water, game), and what must come from the valleys or the surface (wood, grain)?
6. How do towns connect: roads, tunnels, rivers, teleporters?
