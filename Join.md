# wn4: joining community's sim to vox (hh plan, 26 Dec 2026)

Ken: "jp1-jp5 go, jd1-jd5 as recommended" (26 Dec 2026). **Community's side built** (tools/simDoor.js, tools/serve.js; `node tools/simDoor.js --test`); vox's side was ordered 27 Dec 2026, switched off until Ken says. The door's final shape is in "vox needs.md", 2026-12-26 and 2026-12-27 (jn1-jn4: who and where the traveller is, what is real of what was promised, `give`, and the places of an Area).

## What exists
- **vox's seam** (`vox/js/sim.js`): the only door to the sim. It asks `area`, `staged`, `residents`, `fate`, `whereIs` and tells `travel`, `fight … kill`, `take`, `drop`, as caller `game`, and checks each record whole. Today it talks to a hand-written stand-in (`js/simWorld.js`). Its questions answer at once (vox's note: at the join, an area's records are fetched before it's built).
- **community's sim** runs in Node, in `tools/serve.js` (port 8091): the world, the game's save (`tools/chat.js`), the traveller's acts (`tools/play.js`, which record deeds, kills and the quests' checks), and talk through the models. It can't move into vox's page: talk needs Node, and both use `Module.add('verbs')`.
- **vox's save** is in the browser (localStorage); **the sim's** is community's file.

## The shape
vox's page asks community's server over HTTP. The sim keeps one home: community's save (vox's k4.8). vox keeps its own save (blocks, the pack's looks) and remembers which sim game it belongs to.

## Parts
1. **community: `tools/simDoor.js`** (new, small): the sim's side of the door. It owns three things, and nothing else:
   - `ask(asks)`: a batch of `{ verb, args }`, each run by `Verbs.call` as caller `game`. Refuses loudly a verb that isn't a query the game may call.
   - `tell(report)`: one report `{ act, args, clock, pack }`, run through play's own acts (travel, take, drop, give, fight; and since 28 Dec 2026 `happened`, for every death and thing made or gone, plan-reports.md), so deeds, kills and quest checks happen as on the menu. Refuses any other act.
   - The game check: each call names its game; the wrong one is refused, naming both.
2. **community: `tools/serve.js`**: two routes, `POST /api/sim/ask` and `POST /api/sim/tell`, handing straight to simDoor. The CORS header for vox's page (127.0.0.1:8093) on those two only.
3. **vox: its seam** (vox's Claude builds it; community only says what it answers):
   - before building an area, one `ask` batch for everything its build reads (the area, those off it, staged, residents, fates), then answers its own sync asks from that;
   - tells sent in order, one at a time; a failed tell stops play with the error on screen;
   - the stand-in stays, for Test Boxes.

## How they connect
- vox → `/api/sim/ask` `{ game, asks: [{ verb, args }] }` → `{ answers: [...] }` (records in s11's shapes, as now).
- vox → `/api/sim/tell` `{ game, act, args, clock, pack }` → `{ ok: true }` or an error.
- vox → `GET /api/sim/game` → `{ game, clock }`: the game id vox saves, and the clock vox's starts from (built so; /api/newgame stays the menu's).

## Reused
Verbs.call and the verbs' own checks; play's acts; the save; serve.js; vox's seam, record checks and stand-in; the shapes vox already reads.

## Steps
- **jp1** simDoor.js `ask`, with its tests (a world from tools/game.js's builder, no server): a batch answered; an action, or a verb not the game's, refused.
- **jp2** simDoor.js `tell` through play's acts, with tests: a take records it and the traveller holds it; a kill marks the fate and the deed; an unknown act refused.
- **jp3** the game check and `pack` (jd1), with tests: wrong game refused; a pack that disagrees refused (or replaced, by jd1).
- **jp4** serve.js routes and CORS; one end-to-end run on a spare port with the models faked (`serve.js start --port 8096 --fake`): ask, tell, ask again sees the change. Then stop it.
- **jp5** tell vox (lens-vox) the door's shape, in "vox needs.md" and by message. vox builds its side when Ken orders it.
- At the end, once: verbs --test, game --check, visitors --check.

## Decisions
- **jd1, the pack (pk1):** vox sends its whole pack (the sim's things, by uid) with every report. Recommend: community **checks** it against what the traveller holds and fails loudly on a difference, since every take and drop is told anyway; a difference means a lost report. (pk1 as first proposed: community replaces its copy, which would hide that.)
- **jd2, the clock:** recommend each report carries vox's hour, and the sim waits up to it before acting (so routines run). vox's clock is the clock (vox's z1).
- **jd3, reports through play's acts:** recommend yes (as proposed before): what vox reports happens exactly as on the menu.
- **jd4, getting there:** recommend CORS on community's two routes. The other way: vox's server passes `/sim/*` on to 8091 (no CORS, but code in vox's server).
- **jd5, without community's server:** recommend vox, in a game with the sim, stops with "community's server isn't answering: node community/tools/serve.js start". Never a quiet fall back to the stand-in.

## Fails loudly
Built as: travel, take, drop and fight reported by the game are facts (the game caller: no reach, no plot armour), still through play's acts; travel adds no journey hours (the game walked it). Every refusal names what was asked and why: an unknown verb or act, a verb not the game's, the wrong game, a pack that disagrees, a record of the wrong shape (vox's checks), the server down (jd5).

## Left out (YAGNI), for Ken to ask for
- Talking with people inside vox (talk.html stays the way to talk). Its shape is agreed since (27 Dec 2026, "vox needs.md", what a speaker knows), not built.
- Residents' deaths, subduing told from vox. (`give` was left out here, and built 27 Dec 2026: vox's jn3, from Ken's i4.)
- The sim's code in the browser; save slots; vox playing the sim offline.
- Time finer than hours.
