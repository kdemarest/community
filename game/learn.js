// What the player learns from what they are told: the places of the world, where things are, and the stories' topics (Ken, 12-13 Dec
// 2026: places are "learned", from what people say or by going there; a thing is found only once someone has said where it is, once it
// has been carried, or while it is seen lying there).
//   const learn = Learn({ world, M, about })
//   learn(text, speaker)     what a reply the player saw names, on their record (sim/playerRecord.js); returns the newly learned, in words
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const word = text => new RegExp(`(?<![\\p{L}\\p{N}])${escape(text)}(?![\\p{L}\\p{N}])`, "iu");
const bare = text => text.replace(/^(the|a|an) /i, "");
// A thing as people say it: its whole name, or its last two words once owners and where it lies are dropped ("Sambor's mare's brass
// bit": "brass bit"); and with an owner, the owner's and its last word ("Sambor's bit").
function sayings(name) {
    const core = bare(name).replace(/^.*'s /, "").replace(/ (in|at|of|from|on|under) .*$/, ""), owner = name.match(/^(\S+'s) /);
    return [bare(name), core.split(" ").slice(-2).join(" "), ...(owner ? [`${owner[1]} ${core.split(" ").pop()}`] : [])].map(word);
}

function Learn({ world, M, about }) {
    const { PlayerRecord } = M, rec = world.playerRecord;
    // A place's name as people say it: "the Ebbing Mere" is said "Ebbing Mere" too; its capitals kept.
    const places = () => Object.values(world.areaHash).filter(a => a.id !== world.homeArea).map(a => ({ id: a.id, name: a.name, re: new RegExp(`\\b${escape(a.name.replace(/^the /i, ""))}\\b`) }));
    const topics = world.stories.map((st, i) => ({ card: i, topic: st.topic, re: new RegExp(`\\b${escape(bare(st.topic))}\\b`, "i") }));
    return (text, speaker) => {
        if (typeof text !== "string") throw new Error("learn: the text the player saw");
        text = text.replace(/[{}^]/g, ""); // as shown: tappable names are plain words on the screen
        const heard = places().filter(x => x.re.test(text) && !rec.learned.includes(x.id));
        // Where things are: a thing named, and who has it (by first name or whole), or the speaker has it, or it lies loose.
        const told = world.itemList.list.filter(t => t.name && !rec.known.includes(t.id) && t.holder !== world.player && sayings(t.name).some(re => re.test(text))
            && (!t.holder || t.holder.id === speaker || [t.holder.nameFirst, t.holder.text.called].some(n => word(n).test(text))));
        const spoken = topics.filter(x => x.re.test(text) && !rec.topics.includes(x.card));
        PlayerRecord.learned(world, heard.map(x => x.id));
        PlayerRecord.known(world, told.map(t => t.id));
        PlayerRecord.topics(world, spoken.map(x => x.card));
        return [...heard.map(x => x.name), ...spoken.map(x => x.topic), ...told.map(about.nameOf)];
    };
}

module.exports = { Learn };
