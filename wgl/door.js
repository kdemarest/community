// DRAFT: the way a place goes from community to vox (Ken, 28 Dec 2026), standing alone. Vox asks and is answered, as for everything else the
// sim tells it (../Join.md): one more question, place { area }, in the same envelope and at the same addresses as ../game/simDoor.js, so vox's own
// caller (vox/js/simDoor.js) speaks to it unchanged. Joined for good, this is one more verb in the sim's list, and this file goes.
//
//   const door = Door({ words, places });   words: what vox can build (vox/words.js, all()); places: { area's name: its text }
//   door.ask({ game, asks })                -> { answers: [ the place as plain data ] }; a place that breaks a rule is refused, never sent
//   await door.listen(port)                 the same over HTTP, for vox's page (0: any free port) -> the server; its address, address(server)
"use strict";
const http = require("http");
const { Wgl } = require("./tools/load.js").language();

const GAME = { game: "wgl-draft", player: "traveller", home: "home", here: "home", clock: { day: 0, hour: 8 } };	// a pretend game: vox's caller joins one first

function Door({ words, places }) {
    const fail = why => { throw new Error(`wgl door: ${why}`); };
    function place(area) {
        if (typeof places[area] !== "string") fail(`no place ${JSON.stringify(area)}: there are ${Object.keys(places).join(", ")}`);
        const is = Wgl.read(places[area]), wrong = Wgl.check(is, words);
        if (wrong.length) fail(`${area} isn't sent: ${wrong.map(w => `line ${w.line}: ${w.why}`).join("; ")}`);
        return is;
    }
    function ask({ game, asks }) {
        if (game !== GAME.game) fail(`the call is for game ${game}, not ${GAME.game}`);
        return { answers: asks.map(({ verb, args }) => verb === "place" ? place(args.area) : fail(`no question ${verb}: only place { area }`)) };
    }
    const listen = port => new Promise((ok, no) => {
        const server = http.createServer((req, res) => {
            const chunks = [];
            req.on("data", c => chunks.push(c)).on("end", () => {
                let status = 200, out;
                try {
                    out = req.url === "/api/sim/game" ? GAME : req.url === "/api/sim/ask" ? ask(JSON.parse(Buffer.concat(chunks).toString("utf8"))) : fail(`nothing at ${req.url}`);
                } catch (e) { status = 400; out = { error: e.message }; }
                res.writeHead(status, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "http://127.0.0.1:8093" });
                res.end(JSON.stringify(out));
            });
        }).on("error", no).listen(port, "127.0.0.1", () => ok(server));
    });
    return { ask, listen, address: server => `http://127.0.0.1:${server.address().port}` };
}
module.exports = Door;
