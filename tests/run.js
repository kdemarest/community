#!/usr/bin/env node
// Runs the tests a plan declares under "## Tests", by the command every project shares (dev/tools/tests/run.js, whose header says the rest).
//   node tests/run.js <plan>.md [<test> ...] [--yes "<Ken's words>"]
//   node tests/run.js --list [<test> ...]        what each does, what it could catch, and its time
const { ROOT } = require("../tools/model.js");

require("../../tools/tests/run.js").run({ root: ROOT, name: "community", list: require("./list.js") });
