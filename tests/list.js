// Every test there is, for tests/run.js: { all(), get(name) }. A test is "check:<name>", a row of tests/checks.json; the shared code reads and checks the rows.
const { ROOT } = require("../tools/model.js");
const vox = require("../tools/vox.js");

module.exports = require("../../tools/tests/checks.js")(ROOT, (text, whose) => vox.reader().read(text, whose));
