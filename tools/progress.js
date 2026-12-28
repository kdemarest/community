// Community's progress (progress.html): progress.json, with each job's open questions for Ken read from the file they are in, so they are
// never counted or written twice. The form of a question, and the page he answers on, are Lens's (lens/decide.js).
//   progress()        progress.json, each job that names a file of questions given asks: [{ id, ask }]: those still open
//   report()          for Go's pin (lens/bridge/pins.json): { line, problems }
//   questionsAt(file) the address of the page of cards for a file of questions a job names
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { ROOT } = require("./model.js");
const LENS = path.join(ROOT, "..", "lens");

const read = () => JSON.parse(fs.readFileSync(path.join(ROOT, "progress.json"), "utf8"));

function progress() {
    const { sheet, cards } = require(path.join(LENS, "bridge", "decisions.js")), now = read();
    for (const job of now.jobs.filter(j => j.questions)) {
        const s = sheet(fs.readFileSync(path.join(ROOT, job.questions), "utf8"));
        if (s.faults.length) throw new Error(`progress: ${job.questions}, line ${s.faults[0].line}: ${s.faults[0].what}`);
        job.asks = cards(s).map(c => ({ id: c.id, ask: c.ask }));
    }
    const lost = now.jobs.find(j => j.plan && !fs.existsSync(path.join(ROOT, j.plan)));
    if (lost) throw new Error(`progress: "${lost.title}": no plan ${lost.plan}`);
    const idle = now.jobs.find(j => j.state === "ken" && !(j.asks || []).length); // a job with no file of questions has none
    if (idle) throw new Error(`progress: "${idle.title}" waits for Ken, but has no open question`);
    return now;
}

function report() {
    const { jobs, problems } = progress(), count = (...states) => jobs.filter(j => states.includes(j.state)).length;
    return { line: `${count("now", "checking")} being worked on, ${count("ken")} waiting for you, ${count("next")} next`, problems };
}

function questionsAt(file) {
    if (!read().jobs.some(j => j.questions === file)) throw new Error(`play: no job in progress.json has its questions in ${file}`);
    return execFileSync(process.execPath, [path.join(LENS, "decide.js"), path.join(ROOT, file)], { encoding: "utf8" }).trim();
}

module.exports = { progress, questionsAt, report };
