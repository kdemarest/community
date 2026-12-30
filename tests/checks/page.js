#!/usr/bin/env node
// Checks one part of talk.html end to end in Ocular, against the stand-in AIs, spending nothing: the page and its server as they run. Each part
// is a game of its own, with its own server and its own hidden page, both closed after, pass or fail; what they share is in tests/page/ocular.js.
//   check:page-<part>, a row each in tests/checks.json: talk, menu, acts, quest. PAGE_SHOT=<file's beginning> keeps pictures of some
const { PORTS, whole } = require("../page/ocular.js");

const part = process.argv[2];
if (!PORTS[part]) throw new Error(`page: no part "${part}" (there are ${Object.keys(PORTS).join(", ")})`);
whole(require(`../page/${part}.js`));
