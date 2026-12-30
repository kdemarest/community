# Second check: the quest language's gaps (28 Dec 2026)

By lens-community-7, who built none of it, on `dev/community-gaps` as it stood at 14:50. Nothing in the copy or the live folder was changed but this page. **Not ready to go live: c1 to c4 first.** All four are gaps where a value enters; none came from two acts upsetting each other.

## What doesn't hold

Each was played in a game, by a quest the checker (`qdl/check.js`, with the town's words) had passed without a mistake.

- **c1. Someone dead before the game began, brought back, breaks the game for good.** `{ father rises }`, for a part by `kin` (Bori's father, the Brine Cut's husband). The reply works and is saved. Then the next day's turn throws, `sim/settlement.js:187`, `person.household` undefined, every time. With `father rises; father lives with keeper`, or `keeper marries father`, the menu itself throws (`game/questDoes.js:43`). Such people have no home. No quest we have does this.
- **c2. "You" is taken after acts that mean nothing for you.** `thief lives with you` passes the checker, and the menu throws (`sim/homes.js:50`). `lives at you`, `marries you`, `opens you`, `picks up you` pass, and are grey for ever. Cause: the checker holds what follows an act to the town's list only for names in the cast (`deed`, `parts.includes( to )`), and no row says whether "you" may follow.
- **c3. A thing destroyed breaks the menu**, if a reply has someone open, close, pick up or destroy it, and the quest has no fact for it: `Where.areaOf: ... lies in no Area` (from `game/questDoes.js:161` and `:135`). It isn't a refusal, so it isn't shown grey. The same fault as v8, by another door. `moves to` it, and `puts down`, are refused properly.
- **c4. Three kinds of "on" break when watched for:**
  - `on struckBy at lair`: the menu throws (`game/questDoes.js:203`, a name of nobody)
  - `on open at lair` and `on open key` (a kind): the button shows, and throws when pressed (`game/questHost.js:163`, `game/about.js:20`)
  - `on open cup`: a button that can only fail, since nothing in the town opens. The report's k3 says doors aren't there yet; the checker doesn't, and passes it.
- **c5. Small: reasons not in a player's words.** "You is out of Jagna's reach (... in the open of the Ebbing Mere, you at bloomery.c ...): go to them first." "You has no home in the sim to marry into, yet." "Home: no home has the id "the tree"."
- **c6. Small: `moves to before` can be refused** for one who had been following you, when you aren't by them. The checker reminds of that for `follows`, not for `before`.

## Tests

- **`tests/verbs/run.js` fails now**, in the copy and live alike, on "around: in a crypt". Vox has moved since the builder ran it. It stops at the first failure, so four of its six parts aren't reached. With that one check let through, in a scratch copy, all the rest pass.
- `tools/gameCatalog.js --check` fails too, as the list already says.

## What holds

- **I ran, and they passed:** the language's 182; questDoes, questPlays, questHost, questEdges, questRoam; save, simDoor, game, buttons, visitors, placed, newCreatures; `tools/arch.js`; the checker on all ten quests.
- **Every act, by and to people and things in every state** (dead, away, attacking, following, not met, a visitor, a child, a hireling, whole groups, things held, lost and destroyed): 1,827 pairs, one act at a time. But for c1 to c3: what is offered works, what is grey is refused, what was tried but not done left the town as it was wherever I compared (one in seven), and the town went on for three hours after each that was done. `before` put people back, but for c6; a visitor goes back to a new bed in the same place.
- **The rows are data, as the report says:** the acts in `qdl/acts.json`, the town's way to do each in `data/questWords.json`. The reader, checker, engine and town go by them.
- **The rules the report says weren't kept (its k8) are truly there:** parts put in the world round the verbs, `game/` using `tools/vox.js`, and the states written twice with nothing to check that they agree.

## What I didn't look at

- **The talk page.** I started its tests and they were stopped before the end. Only the builder has run them (130 checks).
- **That each mending's test fails without it:** the builder's word.
- Every line of the changed documents; a real AI; Vox's game; the look on Ken's phone.
- Merging with the live folder. `tools/serve.js` differs only by the copy's additions. The rest must be compared on the day.

## Wanted

1. c1 to c4, each at one point: whoever rises has a home, or is refused; each act's row says if "you" may follow, and the checker holds to it; a thing gone is a refusal; an `on` the town can't offer is caught by the checker.
2. A test that tries each act once on each sort of person and thing. Mine is in `~/.cache/check1/gaps/probe/acts.js`, and the small quests in `small.js` beside it.
