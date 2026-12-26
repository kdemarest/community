# community: where things stand

[Talk with a resident](talk.html) · [The sim](index.html)

Kept by community's Claude; shown at `status.html` (tools/serve.js). Short lines; details live in Quests.md, Staging.md, Plan.md and the code. Updated 26 Dec 2026.

## Big picture

- **Integration with vox (the sim seam):** contract ready, joining not started
  - Built: verbs area, staged, residents; spots and `on`; largos; fixtures and words (5dce640)
  - Open: wn4, the join itself; needs an hh first
  - Open: pk1, vox sends the whole pack with each report, community replaces its copy
  - Open: vox's reports go through play's acts (deeds, kills, quests' checks)
- **Quests from anything (gq1, wn5):** "a f****** rock should be able to give you a quest"; needs its own hh
- **Largos and arteries:** community names no artery yet; waits for vox's Road plan (hh)

## Problems

- talkcheck can't run: Ocular's background browser never connects (its battery must be Unrestricted)

## Pending, small

- The journal's compaction: `world.verbLog` grows with every act; design once a long game shows it
- Creature kinds: Ken weighing, in vox's session, proposed kinds in place of a foe's newKind
- at2 (on hold): the AI proposing new item attributes
- Frog men in silly hats: a legacy ability as a verb that founds a people
- The Author and `area`/`staged`: left out, not needed yet
- utilities.js:23 still mentions jQuery, which is gone
