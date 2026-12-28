# Plan: every death, and everything made or destroyed

[The handoff](status.html?md=HANDOFF-reports.md) · [The shape agreed with vox](status.html?md=vox%20needs.md) · [Modules](status.html?md=Modules.md) · [Status](status.html)

Community's half. **Built, 28 Dec 2026** ([the report](status.html?md=reports/2026-12-28-reports.md)). The six decisions at the end went as recommended (the Community Claude, 28 Dec), and what building settled is after them.

**Goal:** the stories stay true to what happened in Ken's game. Vox tells community of every death, and of everything made or destroyed, and community acts rightly on it.

## What changes in the game

- **Someone falls off a cliff:** they're dead, and nobody says you killed them. Today you're blamed.
- **Your follower kills the bandit:** he's dead, and it isn't your deed.
- **A treasure burns:** it's gone. Nobody has it, nobody can be sent to fetch it, and the quest it belonged to goes on from there. Today it's still lying where it was.
- **Three of five bandits are dead:** people who speak of them know that two are left.
- **You dig salt, or kill a rat:** a quest that counts such things hears of it. Nothing else changes.

## How it goes

- Vox tells one sentence, in the shape agreed: what happened, by whom, to whom, with what, how, where and when.
- The door checks which game, the clock and the pack, as it does for every tell.
- The sim changes the world: the dead, a group's number, a thing gone.
- Then those who care are told: the quest, the traveller's deeds, the town, and the Author of an AI-written quest.
- Vox gets back "ok". Anything wrong is refused before anything has changed, except a pack that disagrees, which can only be seen afterwards, as now.

## The parts, and what each owns

- **`reports.js`, the one new file, in the sim:** what a report is. Its shape and its three words, why one is refused, what it changes in the world, and how a death or an end is said in plain words. It knows no page, no quest and no server.
- **`world.js`:** where what's gone is kept. A destroyed thing moves to a list of its own, whole, as the dead do now. So everything that looks through the world's things stops finding it, its id is never used again, and a second report of its end can be refused.
- **`staging.js`:** a group's record says how many are left, and whether the traveller killed any.
- **`verbs.js`:** the new verb `happened(report)`, for the game alone.
  - `fate` takes a thing too, and can say `destroyed`.
  - `has` and `isAt` say no of a thing that's gone. `whereIs` refuses, and says how it ended.
- **`tools/simDoor.js`:** `happened`, as one more act it takes.
- **`tools/play.js`:** what follows from a death or an end. One path for all of them, a kill picked on our own menu included, so the page and vox can't differ.
- **`tools/questHost.js`:** its `killed` becomes `happened(report)`, passed to the quest engine as it came. That's the call Modules already has.
- **`tools/live.js`:** the Author is told what's gone, and who killed whom. Today it's told "The traveller has killed them", whoever did.

**Reused as they are:** the quest engine and its language, the deeds, what the town knows, saving and /undo. The talk page doesn't change.

## What's true in the world

- **Where someone fell is vox's to say.** If the sim had them elsewhere, the report wins, and what they carried of ours lies there.
- **A cause is only shown.** "Fall" or "burned" is said as vox said it. Nothing is decided by it.
- **Saved games still open.** One from before this has nothing gone, which is so.

## Steps

**k1. The world: `reports.js`, `world.js`, `staging.js`, `verbs.js`**
- Test (`tools/verbs.js --test`):
  - deaths by the traveller, a follower, a beast and no one, here and in an Area left behind, with what they carried lying there
  - a group killed down to none, and the one who speaks for it
  - a thing ended in the traveller's hands, in someone else's, lying, and on a plinth
  - all of it saved and loaded
  - each refusal, with the world just as it was before

**k2. What follows: the door, play, the quest and the Author**
- Test (`tools/simDoor.js --test`, `tools/questHost.js --test`, `tools/play.js --test`), in the generated town, with no names or ids written in:
  - only the traveller's kills are deeds
  - Bori's beast killed by you with the bow, by a follower, and by a fall
  - the bow destroyed before and after it's lent
  - an AI-written quest whose thing burns, with a stand-in for the Author
  - a pack that disagrees

**k3. Once, at the end:** the longer checks (`tools/game.js --check`, `tools/visitors.js --check`, `tools/tomes.js --check`, `tools/quests.js`, `tools/talkcheck.js`), `jslint community`, and copies of Ken's two saved games opened by the new code, never the real ones.

**k4. The documents:** "vox needs.md" and the handoff say it's built, and what vox should know; Modules, Staging and Join; a report.

## How it fails: loudly

- **Refused, saying why:**
  - a field missing or one too many, or a word that isn't one of the three
  - an id community doesn't know, or someone or something it promised that the traveller hasn't come to yet
  - one dead or gone already
  - a number left for one who isn't of a group, or none for one who is
  - a time after the clock
- **An AI-written quest waiting on something that can't be asked any more:** its Author is told so. The report itself still stands.

## Left out, until something needs it

- Any word but the three. The quest language has more (`mine`, `take`), and each needs only its word here when vox tells it.
- A record of what vox makes: no id, no list.
- A quest rule about a thing being whole or gone (e6).
- Bringing back a destroyed thing.
- The traveller's own death, as agreed with vox.
- A way to destroy things on our own page.

## Decisions

**e1. What do we keep of what isn't ours: a rat killed, salt dug, a plank burned?**
- Recommended: nothing. The quest hears of it, and that's all: no deed, no entry in the sim's log.
- Why: the sim's log is saved with the game. A thousand such reports in it took the saved game from 391 KB to 861 KB, and each save from 67 to 133 thousandths of a second. And rats would push the real deeds out of the few the Author is shown.

**e2. Who in town knows?**
- Recommended: as for your kills and thefts now. What happens in the home settlement, everyone there knows, with the cause: "Sambor died (fall)." Of a death elsewhere, they know that the person is dead, but not how.
- The same for a thing of ours destroyed there.

**e3. An AI-written quest is under way, and one of its people, foes or things dies or is destroyed. Is its Author called at once?**
- Recommended: yes, for the next step, whoever did it.
- Why: otherwise a quest waiting for a treasure that burned waits for ever.
- What it costs: one call each time, about $0.09 (38 such steps so far cost $3.34). A kill on our own page would call it too, which today it does only if the step was waiting for that kill.
- The other way: no call, and the Author learns of it whenever something else moves the quest on.

**e4. You kill four bandits, and your follower the last. Whose deed is it?**
- Recommended: yours, if you killed any of them: "The traveller fought the bandits at the ford, and they are all dead." If you killed none, it's no deed of yours.

**e5. Do we still take the old way of telling a kill (`fight` with `kill`)?**
- Recommended: both, until vox writes in the handoff that it has changed over. Then the old way is refused.
- Why: vox's own check of the join runs against this folder. Refusing now would break it before vox has had a chance to change.

**e6. A thing that a quest of the quest language still needs is destroyed. What then?**
- Recommended: nothing new in the language. The Compass says it's gone, and a reply that would hand it over is refused, saying why. Bori's quest can still be finished with your own weapon.
- Why: vox is already told what can't be lost while a quest needs it, so this should be rare, and no quest has a rule for it. When one wants it, it's one line here: a thing is whole, or gone.

## What building it settled

- **One call for all that is lost at once** (asked for with the go-ahead). Each death or end is noted with the quest, and saved with it. The Author is called once nothing more has been lost for five seconds, and is told of all of it. If its step was waiting for that very death, that is the same call.
- **A thing destroyed at home** is known to the town as something that happened there, not on the page of whoever held it.
- **A group killed at home** is known to the town too.
- **A game taken up again:** the town forgot how someone killed had died, since the dead were left out of what it knows. Mended (`tools/chat.js`).
- **A quest whose `on` shows words** would have shown nothing here. It's refused at the start now, as a scene is.

**One thing to tell vox, not a choice:** whoever steps forward to speak for a group is one of it. So a report of their death says how many are left, like any other of the group.
