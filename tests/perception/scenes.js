// Scenes in the shape vox will send (perception.js), for tools/perceive.js. Ken's four examples
// (NPC Minds.md, d3: an angry bear two metres away, the player naked, a dungeon of seven traps in three
// rooms, a vast hall where undead groan), set in Delkus.
const trap = (text, room, metres, direction) => ({ what: "thing", text: "the floor of the " + room, sense: "sight", metres, direction, certainty: 0.9, hidden: true,
    cues: [{ tag: "trap", text, weight: 1 }], gist: { danger: 1 } });

module.exports = {
    beast: {
        title: "A cave beast, two metres away",
        where: "a side passage off the Moonroad", light: "dim",
        percepts: [
            { what: "creature", text: "a great tusked beast, hackles up, growling", vague: "something big, breathing", sense: "sight", metres: 2, direction: "ahead", certainty: 1,
                cues: [{ tag: "beast", text: "a sow, and her young are behind her: that is why she stands", weight: 1 },
                    { tag: "threat", text: "she will charge at the next step forward", weight: 2 },
                    { tag: "wound", text: "a crossbow bolt in her shoulder, old and festering", weight: 1 }],
                gist: { danger: 3 } },
            { what: "sound", text: "squealing, small and high", sense: "hearing", metres: 6, direction: "ahead, beyond her", certainty: 0.6, cues: [{ tag: "beast", text: "her young, three or four", weight: 1 }], gist: {} },
            { what: "place", text: "a crack in the wall", sense: "sight", metres: 3, direction: "behind, to the left", certainty: 0.5, hidden: true,
                cues: [{ tag: "exit", text: "too narrow for her: a way out", weight: 1 }], gist: {} },
            { what: "smell", text: "musk and rot", sense: "smell", metres: 2, direction: "ahead", certainty: 1, cues: [{ tag: "track", text: "her den: she has been here many nights", weight: 1 }], gist: { danger: 1 } }
        ]
    },
    naked: {
        title: "The player, naked in the market",
        where: "the Targ, Lanternfall's market, at midday", light: "bright",
        percepts: [
            { id: "player", what: "person", text: "a stranger with no clothes on", sense: "sight", metres: 8, direction: "ahead", certainty: 1,
                cues: [{ tag: "new", text: "not from here: no one in Lanternfall goes bare", weight: 2 },
                    { tag: "purse", text: "no purse, no tools, not even boots: robbed, or mad", weight: 1 },
                    { tag: "hurt", text: "shivering, arms wrapped tight", weight: 1 },
                    { tag: "wound", text: "rope marks on both wrists", weight: 1 },
                    { tag: "oddity", text: "came in by no gate: the Gatewarden would have stopped them", weight: 1 },
                    { tag: "manners", text: "no shame in it, as if they don't know our ways", weight: 1 },
                    { tag: "dress", text: "not a stitch, and soft hands: no labourer", weight: 1 },
                    { tag: "sickness", text: "lips blue with cold; an hour more and they'll sicken", weight: 1 },
                    { tag: "charity", text: "someone should give them a cloak, and no one has", weight: 1 },
                    { tag: "worth", text: "nothing on them worth a grain of salt", weight: 1 }],
                gist: { danger: 1 } },
            { what: "person", text: "a guard, walking fast", sense: "sight", metres: 25, direction: "to the left", certainty: 1,
                cues: [{ tag: "guard", text: "coming for the stranger", weight: 1 }, { tag: "armed", text: "hand on the cudgel", weight: 2 }], gist: {} },
            { what: "sound", text: "laughter and whistling from the stalls", sense: "hearing", metres: 10, direction: "around", certainty: 1,
                cues: [{ tag: "mood", text: "it could turn ugly", weight: 1 }, { tag: "company", text: "the Lnicka girls, giggling behind their hands", weight: 1 }], gist: {} },
            { what: "person", text: "a boy, close behind the stranger", sense: "sight", metres: 9, direction: "ahead", certainty: 0.7, hidden: true,
                cues: [{ tag: "nerves", text: "eyes on the crowd's purses, not the stranger", weight: 1 }, { tag: "purse", text: "lifting a purse while all eyes are elsewhere", weight: 1 }],
                gist: { watched: 2 } }
        ]
    },
    traps: {
        title: "The old waystation: three rooms, seven traps",
        where: "an Ezkarran waystation on the Moonroad, long abandoned", light: "dim",
        percepts: [
            { what: "place", text: "three rooms in a row, dust thick on the floors", sense: "sight", metres: 4, direction: "ahead", certainty: 1,
                cues: [{ tag: "track", text: "something walked here, lightly, not long ago", weight: 1 }, { tag: "craft", text: "the old makers' stonework, every joint true", weight: 1 }], gist: {} },
            trap("a tripwire across the doorway", "first room", 3, "ahead"),
            trap("a pressure stone, cleaner than the rest", "first room", 5, "ahead"),
            trap("a deadfall over the arch", "second room", 9, "ahead"),
            trap("a pit under rotten boards", "second room", 11, "ahead, to the right"),
            trap("holes in the walls at knee height: darts", "second room", 12, "ahead"),
            trap("a second tripwire, low, behind the first", "third room", 16, "ahead"),
            trap("a lid on the chest that springs a blade", "third room", 18, "ahead, to the left"),
            { what: "thing", text: "bones in the second room", sense: "sight", metres: 10, direction: "ahead", certainty: 0.8,
                cues: [{ tag: "wound", text: "the skull is crushed: the deadfall", weight: 1 }, { tag: "valuable", text: "a ring still on one finger", weight: 1 }], gist: { death: 2, danger: 1 } },
            { what: "air", text: "stale air", sense: "smell", metres: 15, direction: "ahead", certainty: 0.7, cues: [{ tag: "air", text: "bad air in the third room: don't linger", weight: 2 }], gist: { danger: 1 } },
            { what: "place", text: "the ceiling", sense: "sight", metres: 9, direction: "above", certainty: 0.6, hidden: true, cues: [{ tag: "rock", text: "cracked over the second room; a blow could bring it down", weight: 1 }], gist: { danger: 1 } }
        ]
    },
    undead: {
        title: "A vast hall where the dead groan below",
        where: "the great hall of Bellhollow, empty for a hundred years", light: "dark",
        percepts: [
            { what: "sound", text: "groaning, from below", vague: "a low moaning, far below", sense: "hearing", metres: 35, direction: "below", certainty: 0.6,
                cues: [{ tag: "threat", text: "many voices: a dozen or more, and coming no closer, yet", weight: 2 },
                    { tag: "grief", text: "they are calling names", weight: 1 }],
                gist: { danger: 2, death: 1 } },
            { what: "smell", text: "grave-rot", sense: "smell", metres: 12, direction: "ahead", certainty: 0.8, cues: [{ tag: "sickness", text: "the sweet rot that comes with Morrella's dead", weight: 1 }], gist: { death: 2 } },
            { what: "place", text: "the hall, vast and black", sense: "touch", metres: 1, direction: "around", certainty: 1,
                cues: [{ tag: "exit", text: "the way back is the only way out you know", weight: 1 }, { tag: "wind", text: "a draught from the left: another way out", weight: 1 }], gist: {} },
            { what: "thing", text: "a bell, fallen, its mouth to the floor", vague: "a great dark shape", sense: "sight", metres: 20, direction: "ahead", certainty: 0.5,
                cues: [{ tag: "writing", text: "names cut round its lip", weight: 1 }, { tag: "worth", text: "bell-bronze, more than a town's salt", weight: 1 }], gist: {} }
        ]
    }
};
