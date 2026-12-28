// A death, or a thing gone for good, whoever did it (plan-reports.md): one path for a kill picked on the menu and for what the game (vox)
// tells, so the two can't differ. The verb that does it may refuse; then those who care are told: the quest, the player's record,
// and those of the town, who all know of what happens at home.
//   const ends = Ends({ world, M, about, kept, quest })     quest: () => the quest's host (game/questHost.js), or null
//   ends.befalls(report, change)     report: as the game tells it (sim/reports.js); change: what does it in the sim
//   ends.noun(id, kind, name)        one of the sim's own, as a report names it
//   ends.whoAt(id, areaId)           someone as a deed says them: by name at home; away from it, by what they are and where too
const { cap } = require("./about.js");

function Ends({ world, M, about, kept, quest }) {
    const { Canon, PlayerRecord, Reports } = M, { deed, here, nameOf } = about;
    // Where what happened to a thing at home is kept, as everyone there knows it: the page of the place the settlement lies in.
    const townPage = Canon.World.places.find(p => p.name === Canon.Data.town.place).id;
    const isHome = report => report.area === world.homeArea, byPlayer = report => !!report.by && report.by.uid === world.player.id;

    function whoAt(id, at) {
        const p = world.personAnywhere(id, true), name = p.text.called;
        if (at === world.homeArea) return name;
        const area = at ? world.area(at) : null, s = area && area.settlement, foe = about.foe(id).plays; // at null: in none of the sim's Areas
        return `${name}${foe ? ` (${foe})` : ""}, ${p.text.job}${s ? ` of ${Canon.culture(s.culture).name} ${s.kind}` : ""}${area ? ` at ${area.name}` : ""}`;
    }
    // Each gives what follows, once it has happened; ended: how, in words.
    function thingEnds(report, t) {
        const name = nameOf(t);
        return ended => {
            const away = report.area && !isHome(report) ? ` at ${world.area(report.area).name}` : "";
            if (byPlayer(report)) deed(`PLAYER destroyed ${name}${report.how ? ` (${report.how})` : ""}${away}.`, null, report.area || here(), report.time);
            if (isHome(report)) kept.seen(townPage, `${cap(name)} was ${ended}.`);
        };
    }
    // person: one the sim knows, or null for one of a group (group) it only counts. The last of a group takes whoever spoke for it along.
    function someoneDies(report, { person, group }) {
        const over = !!group && report.left === 0, theirs = byPlayer(report), speaker = over && group.speaker ? world.find(group.speaker) : null;
        const dying = [...new Set([person, speaker])].filter(p => p && p.isAlive);
        return ended => {
            if (theirs) dying.forEach(p => PlayerRecord.killed(world, p.id, p.diedAt));
            if (over) {
                const { name, many } = group.what, where = report.area || group.where.area;
                if (group.felled) deed(`PLAYER fought ${name} at ${world.area(where).name}, and ${theirs ? "killed them" : "they are all dead"}.`, isHome(report) ? townPage : null, where, report.time);
                else if (isHome(report)) kept.seen(townPage, `${cap(name)} ${many ? `are all dead, the last of them ${ended}` : `is dead: ${ended}`}.`);
                return;
            }
            for (const p of dying) {
                if (theirs) deed(`PLAYER killed ${whoAt(p.id, report.area)}.`, isHome(report) ? p.id : null, report.area || here(), report.time);
                else if (isHome(report)) kept.seen(p.id, `${p.text.called} ${ended.startsWith("died") ? ended : `was ${ended}`}.`);
            }
        };
    }
    return {
        whoAt,
        noun: (id, kind, name) => ({ id, uid: id, kind, name }),
        befalls(report, change) {
            const x = Reports.about(world, report), host = quest();
            const then = !x ? null : x.thing ? thingEnds(report, x.thing) : someoneDies(report, x); // as they stand before it
            if (x) change(); // none of the sim's: a quest may count such things, and nothing of it is kept here
            if (host) host.happened(report);
            if (then) then(Reports.ended(world, report));
        }
    };
}

module.exports = { Ends };
