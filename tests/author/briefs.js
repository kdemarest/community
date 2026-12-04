// The author tests' briefs (Plan.md, phase 2): what each model is asked to write. tools/author.js
// sends each brief, with the typed verbs, one example quest and the town (seed 42), to each model,
// then checks what comes back by machine: it loads, its types hold, it validates, and the automatic
// player finishes it (tools/quests.js). Opus then judges the quests that pass, side by side.
//
// The briefs use seed 42's people as the sim made them. Brynjolf, Delphine, Madesi and Brand-Shei are
// siblings there, which the quests in questData.js don't know.
//
// id: the quest id the model must use. text: the brief, as a person would give it.
module.exports = [
    {
        id: "brothersDebt",
        text: "Brand-Shei says his brother Brynjolf has owed him 40 gold for four years, and asks the player to get it back. " +
            "Brynjolf has only 10 gold. Let the player settle it more than one way: talk Brynjolf round, pay it themselves, " +
            "or another way that fits the people involved."
    },
    {
        id: "lostToy",
        text: "One of the town's small children has lost a toy somewhere in town. The player finds where it lies, picks it up " +
            "and brings it back to the child. Choose the child, the toy and the place from the town."
    },
    {
        id: "letterToUna",
        text: "Nuala Fifield, the guard captain, wants a letter carried to her mother-in-law, Una Fifield, and waits for an answer. " +
            "Una's answer depends on what the player tells her about Nuala."
    },
    {
        id: "templeVigil",
        text: "The priest asks the player to keep a vigil at the temple: come after dark and stay until dawn. " +
            "The quest's stages should follow the time of day, and leaving the temple too early should fail the vigil."
    }
];
