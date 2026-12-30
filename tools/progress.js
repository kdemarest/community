// A project's progress (progress.html): its progress.json, with each job's open questions for Ken read from the file they are in, so they are
// never counted or written twice. A project is a folder beside this one that has a progress.json; Community's own when none is named. Any
// project's list is shown here until Lens has the shared page (dev/HANDOFF-work-list.md), and then all of this goes. The form of a
// question, and the page he answers on, are Lens's (lens/decide.js).
//   progress(project)           its list, each job that names a file of questions given asks: [{ id, ask }]: those still open
//   report(project)             for Go's pin (lens/bridge/pins.json): { line, problems }
//   questionsAt(project, file)  the address of the page of cards for a file of questions a job names
//   openChat(project, item, whose)  Lens brings the chat doing a job (whose: chat), or checking it (checker), to the front
//   paper(project, file)        the text of one of its notes (.md)
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { ROOT } = require("./model.js");
const DEV = path.join(ROOT, ".."), LENS = path.join(DEV, "lens"), OURS = path.basename(ROOT); // no project named: ours

const known = () => fs.readdirSync(DEV).filter(d => fs.existsSync(path.join(DEV, d, "progress.json")));
function folder(project = OURS) {
    if (!known().includes(project)) throw new Error(`play: no project "${project}" with a progress.json in ${DEV} (they are ${known().join(", ")})`);
    return path.join(DEV, project);
}
const read = project => JSON.parse(fs.readFileSync(path.join(folder(project), "progress.json"), "utf8"));

function progress(project) {
    const { sheet, cards } = require(path.join(LENS, "bridge", "decisions.js")), now = read(project), at = folder(project);
    for (const job of now.jobs.filter(j => j.questions)) {
        const s = sheet(fs.readFileSync(path.join(at, job.questions), "utf8"));
        if (s.faults.length) throw new Error(`progress: ${job.questions}, line ${s.faults[0].line}: ${s.faults[0].what}`);
        job.asks = cards(s).map(c => ({ id: c.id, ask: c.ask }));
    }
    const lost = now.jobs.find(j => j.plan && !fs.existsSync(path.join(at, j.plan)));
    if (lost) throw new Error(`progress: "${lost.title}": no plan ${lost.plan}`);
    const idle = now.jobs.find(j => j.state === "ken" && !(j.asks || []).length && !j.you); // a job with no file of questions has none
    if (idle) throw new Error(`progress: "${idle.title}" waits for Ken, but has no open question, and doesn't say what he is to do (you)`);
    return now;
}

function report(project) {
    const { jobs, problems } = progress(project), count = (...states) => jobs.filter(j => states.includes(j.state)).length;
    return { line: `${count("now", "checking")} being worked on, ${count("ken")} waiting for you, ${count("next")} next`, problems };
}

function questionsAt(project, file) {
    if (!read(project).jobs.some(j => j.questions === file)) throw new Error(`play: no job in ${project || OURS}'s progress.json has its questions in ${file}`);
    return execFileSync(process.execPath, [path.join(LENS, "decide.js"), path.join(folder(project), file)], { encoding: "utf8" }).trim();
}

async function openChat(project, item, whose) {
    const job = read(project).jobs.find(j => j.item === Number(item)), chat = job && ["chat", "checker"].includes(whose) && job[whose];
    if (!chat) throw new Error(`play: job ${item} of ${project || OURS} has no ${whose}`);
    const token = fs.readFileSync(path.join(os.homedir(), ".local/share/lens/token"), "utf8").trim();
    const r = await (await fetch("http://127.0.0.1:8077/api/go-open", { method: "POST", headers: { "Content-Type": "application/json", "x-lens-token": token }, body: JSON.stringify({ row: `chat:${chat.id}` }) })).json();
    if (r.error) throw new Error(`play: Lens can't open ${chat.name}: ${r.error}`);
    return { opened: chat.name };
}

function paper(project, file) {
    const at = folder(project), full = path.resolve(at, file || "");
    if (!full.startsWith(at + path.sep) || !full.endsWith(".md")) throw new Error(`play: a paper is a note (.md) in ${at}, not ${file}`);
    if (!fs.existsSync(full)) throw new Error(`play: no ${full}`);
    return fs.readFileSync(full, "utf8");
}

module.exports = { openChat, paper, progress, questionsAt, report };
