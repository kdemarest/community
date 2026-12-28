// What people say is kept (Ken, 11 Dec 2026: one truth). After each reply a keeper lists the new, specific facts in it, each on the page
// it is about (sim/pages.js), or a new page for something nothing had named. Each is true from then on, a fact like any other
// (sim/knowledge.js, kind said): everyone whose reach holds its page has it, so the next person agrees; a fact about a page beyond the
// speaker's reach is checked against that page too, and is theirs alone. One the world contradicts, past squaring, is kept as the
// speaker's mistake, with a cause a player could follow: only the speaker believes it.
//   const kept = Kept({ world, M, ask })
//   kept.keep(person, reply)        a promise of { kept: [{ page, pageId, fact, by, mistaken }], made: [the pages made for them], cost, seconds }
//   kept.again({ kept, made })      those facts and pages once more, after /undo put the sim back to before they were kept
//   kept.seen(pageId, fact)         what many saw PLAYER do, or what everyone hears of: true for all whose reach holds the page
//   kept.background(person)         where they live or stand is a settlement beyond the town, first talked in: its background is written,
//                                   its page and its light; returns the cost (0: written already, or none needed)
//   kept.keeperPrompt(person, reply)   what the keeper is sent: { system, user }, to read (tools/talk.js --keeper)
const { asked, json } = require("../tools/asked.js");
const { KEEP, RECHECK, BACKGROUND } = require("./instructions.js");
const { plain } = require("./marks.js");

const KEEPER = "haiku"; // a small judgement, every turn: cheap
const WRITER = "sonnet";
const words = x => typeof x === "string" && !!x.trim();
const isMistake = m => m === null || !!m && typeof m.truth === "string" && typeof m.source === "string";

function Kept({ world, M, ask }) {
    const { Knowledge, Pages, Reach, Context, Canon } = M;
    const know = (page, fact, by, mistaken) => Knowledge.add(world, { text: fact, about: [page], kind: "said", scope: mistaken ? "self" : "page",
        holders: by === "seen" ? {} : { [by]: { from: "their own", day: world.clock.day, sure: 1 } }, by, mistaken });

    function keeperPrompt(person, reply) {
        const pages = Pages.all(world).map(p => `${p.id}: ${p.name} (${p.kind})`).join("\n"), name = person.text.called;
        return { system: `${KEEP}\n\nThe pages (id: name, page kind):\n${pages}\n\n------\nWhat ${name} was given, written to them:\n\n${Context.text(Context.of(world, person.id))}`,
            user: JSON.stringify({ speaker: name, said: plain(reply), answer: "the JSON list of new facts, as your instructions say; [] if nothing new" }) };
    }
    function factsIn(text) {
        const list = json(text);
        if (!Array.isArray(list) || !list.every(f => f && words(f.fact) && words(f.about) && isMistake(f.mistaken))) throw new Error("the facts aren't [{ about, fact, mistaken: null | { truth, source } }]");
        list.forEach(f => { if (!f.about.startsWith("new:") && !Pages.of(world, f.about)) throw new Error(`"${f.about}" is no page's id: ${f.fact}`); });
        return list;
    }
    async function keep(person, reply) {
        const sent = keeperPrompt(person, reply);
        const got = await asked({ what: "the keeper of what was said", read: factsIn, ask: wrong => ask(KEEPER, sent.system,
            wrong ? JSON.stringify({ ...JSON.parse(sent.user), yourLastAnswer: wrong.text.slice(0, 200), wrong: `${wrong.why}. You are the keeper, not the speaker. Answer with the JSON list only, [] if nothing new` }) : sent.user,
            { role: "tool", reason: wrong ? "keep what was said: retry" : "keep what was said", person: person.id }) });
        const made = [], facts = got.value.map(f => {
            const named = f.about.startsWith("new:") ? f.about.slice(4).trim() : null;
            const page = !named ? Pages.of(world, f.about) : Pages.all(world).find(p => p.name.toLowerCase() === named.toLowerCase());
            if (!page) made.push(Pages.make(world, { name: named, kind: "said", by: person.id, area: person.settlement.areaId }));
            return { page: page || made[made.length - 1], fact: f.fact, mistaken: f.mistaken };
        });
        let { cost, seconds } = got;
        // About a page beyond the speaker's reach, which they weren't given: checked against it too.
        const far = facts.filter(f => !f.mistaken && f.page.text && !Reach.has(world, person, f.page.id));
        if (far.length) {
            const claims = far.map((f, i) => `${i + 1}. ${f.fact}\n   What the world says of ${f.page.name}: ${f.page.text}`).join("\n");
            const checked = await asked({ what: "the check of what was said beyond home", ask: () => ask(KEEPER, RECHECK, claims, { role: "tool", reason: "check what was said beyond home", person: person.id }), read: text => {
                const list = json(text);
                if (!Array.isArray(list) || list.length !== far.length || !list.every(isMistake)) throw new Error(`it doesn't give one null or { truth, source } for each fact (${far.length})`);
                return list;
            } });
            far.forEach((f, i) => { f.mistaken = checked.value[i]; });
            cost += checked.cost;
            seconds += checked.seconds;
        }
        facts.forEach(f => know(f.page.id, f.fact, person.id, f.mistaken));
        return { kept: facts.map(f => ({ page: f.page.name, pageId: f.page.id, fact: f.fact, by: person.id, mistaken: f.mistaken })), made, cost, seconds };
    }
    function again({ kept, made }) {
        made.forEach(p => { world.knowledge.pages[p.id] = p; });
        kept.forEach(f => know(f.pageId, f.fact, f.by, f.mistaken));
    }

    function seen(pageId, fact) {
        if (!Pages.of(world, pageId)) throw new Error(`kept: something seen, on "${pageId}", no page's id`);
        know(pageId, fact, "seen", null);
    }

    async function background(person) {
        const id = person.area || person.settlement.areaId, place = world.area(id), s = place.settlement;
        if (!s || Object.values(world.knowledge.pages).some(p => p.kind === "settlement" && p.area === id)) return 0;
        const built = world.settlementHash[id];
        if (!built) throw new Error(`kept: ${place.name}'s settlement isn't built yet (Sim.settle, on entering it)`);
        const story = world.stories.find(st => st.settlements.some(x => x.area === id));
        if (!story) throw new Error(`kept: no story says who lives in ${place.name} (${id})`);
        const area = story.areas.find(a => a.area === id), c = Canon.culture(built.cultureId);
        const brief = [
            `The quest: ${story.title}. What people see: ${story.surface} The truth: ${story.truth}`,
            `The place: ${area ? area.name : place.name}${area && area.shows ? `. What one finds there: ${area.shows}` : ""}`,
            `The settlement: a ${s.kind} of ${s.population} ${c.name.replace(/^the /i, "")}, ${s.fortune}.`,
            ...(story.foes.length ? [`The quest's foes there: ${story.foes.map(f => `${f.name}: ${f.who}`).join(" ")}`] : []),
            `Their culture: ${c.name}, ${c.people}. Their home: ${c.home}\nTheir light: ${c.light}`,
            `The town nearby: ${Canon.Data.settlement.name}, of ${Canon.townCulture().name}.`
        ].join("\n\n");
        const { value: b, cost, seconds } = await asked({ what: "a settlement's background", ask: () => ask(WRITER, BACKGROUND, brief, { role: "author", reason: "a settlement's background", quest: story.title }), read: text => {
            const x = json(text);
            if (!x || ![x.name, x.summary, x.aspiration].every(words) || !["bright", "dim", "dark"].includes(x.light)) throw new Error("it isn't { name, summary, aspiration, light: bright, dim or dark }");
            return x;
        } });
        Pages.make(world, { id: `${id}Settlement`, name: b.name.trim(), kind: "settlement", text: b.summary.trim(), aspiration: b.aspiration.trim(), light: b.light, by: "author", area: id });
        world.lightArea(id, b.light);
        console.log(`${new Date().toISOString()} background of ${place.name}: ${b.name} (${b.light}): ${b.summary} It wants: ${b.aspiration} (${seconds.toFixed(0)} s, $${cost.toFixed(4)} at API prices)`);
        return cost;
    }
    return { keep, again, seen, background, keeperPrompt };
}

module.exports = { Kept };
