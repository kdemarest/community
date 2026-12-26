# Report: the thumbs up, the log of talks, and a bug (26 Dec 2026)

[Status](status.html)

## What was done

- **Log (b1):** every talk is logged as it goes, one line for each thing said: greetings, what you say, names tapped, `/undo`, thumbs up, goodbyes and failures (with the error, and their reply if it was written). It stays after "Start over" or a new game. It is on the phone only: `.cache/notes/talks.jsonl`. Talks before 18:16 on 26 Dec aren't in it.
- **Thumbs up (b2):** right of Goodbye. It keeps their last line with the talk, what they knew and the game at that moment, beside your notes (`.cache/notes/notes.jsonl`). It lights when kept, and goes out with their next line. No thumbs down, as you asked.
- **The talk box grows** with what you say, up to about six lines, then scrolls. Enter still sends.
- **Bug fixed:** `name: who: no person has the id "traveller"`. When someone's feeling about you changed, the change was saved, but the code telling you of it looked for a person called "traveller". It failed Bori's reply twice (18:09 and 18:13).

## What the bug left in this game

- Two of Bori's replies were lost. Her feelings, the bow and the quest's steps 2 and 3 were kept.
- Step 2 has the page's full words: four weak places (eye, mouth, ankle, hand), and that the rest is in H. M.'s book, in the grotto across the water.

## Tests

- Talk check: 78 of 78 pass. It now runs in three parts at once: 2 min 5 s; before, it stopped at a failed check after 3 min 29 s.
- Not checked in this draw: buying a thing someone carries (no one carries anything here).

## Files

tools/play.js, tools/serve.js, talk.html, tools/talkcheck.js, tools/fakeModels.js, README.md

## Waiting on Ken

Nothing: committed and pushed, with the earlier talk test fix (Ken, 26 Dec 2026).
