#!/usr/bin/env node
// What community promises vox, the game: every id, shape and verb vox builds on, printed from the model itself, so vox reads this and never
// our files (Modules.md; Ken, 28 Dec 2026). vox's check (vox/tools/community.js) compares it with vox's own tables, and copies the verbs.
//   node tools/contract.js [--json]     prints it: a summary, or with --json all of it, one JSON object:
//     areaKinds     [id]: the kinds of Area there are (Canon.Core.dungeons, and "largo")
//     largoKinds    { id: { letsOnto: [kind of Area, in words] } }
//     largoPlaces   [{ id, name, areaKind, largoKind }]: the world's places that are hubs
//     layers        [words]
//     peoples       [id]: the peoples of towns, and the hostile ones, who live in factions
//     lineages      [id]
//     shapes        the fields of what a story gives of an Area, sorted: { away, things, foes: on a quest card; areaStory, thingStory: in
//                   the story written for it }
//     venues, jobs  [id]: the kinds of workplace, and of work
//     verbs         { id: { kind: query | action, summary, args: [{ id, type, optional }], refuses: [words] ([] for one never refused), callers: [who may] } } (sim/verbs.js)
//     routines      { data: { id: [package] }, forJob: { job: routine }, activityPlaces: { activity: place, or null }, places: [id] }
//     itemKinds     [row]: the kinds of thing community proposes, for vox to take in (data/itemKinds.json; tools/things.js says each field)
//     itemUses      [word]: the broad classes a kind of thing is of
//     feelings      { least, most }: how anyone feels about anyone, in whole numbers: the one scale, wherever a feeling is told, set or shown
const fs = require("fs");
const model = require("./model.js");
const { FILE, USES } = require("./things.js");

// vox's word: a hub is told as a largo, here and by the verb area (sim/verbsAsk.js), till vox's side changes too (Ken, 28 Dec 2026).
const voxWord = word => word === "hub" ? "largo" : word;

// The fields all of these have, sorted; loud for none, or for two that differ.
function fieldsOf(list, what) {
    const each = [...new Set(list.map(x => Object.keys(x).map(voxWord).sort().join()))];
    if (each.length !== 1) throw new Error(`contract: ${what}: ${each.length ? `their fields differ: ${each.join(" | ")}` : "the town's cards have none"}`);
    return each[0].split(",");
}

function contract() {
    const { Canon, JobTypeHash, Mind, Routine, VenueTypeHash, Verbs } = model.load({ production: true });
    const cards = Canon.Data.quests.cards, ids = o => Object.keys(o);
    return {
        areaKinds: [...Canon.Core.dungeons.map(d => d.id), voxWord("hub")],
        largoKinds: Object.fromEntries(Object.entries(Canon.hubKinds).map(([id, k]) => [id, { letsOnto: k.letsOnto }])),
        largoPlaces: Canon.World.places.filter(p => p.areaKind === "hub").map(({ id, name, areaKind, hubKind }) => ({ id, name, areaKind: voxWord(areaKind), largoKind: hubKind })),
        layers: Canon.layers,
        peoples: [...Canon.Core.lineages.filter(l => l.kind === "people").map(l => l.id), ...Canon.hostilePeoples],
        lineages: Canon.Core.lineages.map(l => l.id),
        shapes: {
            away: fieldsOf(cards.flatMap(c => c.away), "away places"), things: fieldsOf(cards.flatMap(c => c.things), "things"), foes: fieldsOf(cards.flatMap(c => c.foes), "foes"),
            areaStory: ids(Canon.areaStoryShape).sort(), thingStory: ids(Canon.thingStoryShape).sort()
        },
        venues: ids(VenueTypeHash), jobs: ids(JobTypeHash),
        verbs: Object.fromEntries(Object.entries(Verbs.hash).map(([id, v]) => [id, { kind: v.kind, summary: v.summary, args: v.args.map(a => ({ id: a.id, type: a.type, optional: !!a.optional })), refuses: v.refuses || [], callers: v.callers }])),
        routines: { data: Routine.Data, forJob: Routine.forJob, activityPlaces: Object.fromEntries(Object.entries(Routine.activityHash).map(([id, a]) => [id, a.at])), places: ids(Routine.placeHash) },
        itemKinds: JSON.parse(fs.readFileSync(FILE, "utf8")),
        itemUses: USES,
        feelings: { least: Mind.feelings.least, most: Mind.feelings.most }
    };
}

module.exports = { contract };

if (require.main === module) {
    const c = contract();
    if (process.argv.includes("--json")) console.log(JSON.stringify(c));
    else for (const [k, x] of Object.entries(c)) console.log(`${k}: ${Array.isArray(x) ? `${x.length}: ${x.map(y => typeof y === "string" ? y : y.id).join(", ")}` : k === "verbs" ? `${Object.keys(x).length}: ${Object.keys(x).join(", ")}` : JSON.stringify(x).slice(0, 400)}`);
}
