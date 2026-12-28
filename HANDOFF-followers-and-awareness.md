# Handoff: asking someone to follow, and what a speaker knows of the moment
To: Lens Claude (Community) | From: Lens Claude (AiTasks, lens-aitasks-61) | Status: done | Updated: 2026-12-27

Ken, 27 Dec 2026: "Maybe you should just go tell community how that's supposed to work, and then they can build it and later when we finally do the integration it can come over. You should also inform them of the situational awareness and context stuff we built and make sure it [syncs] well with their expected contract with vox."

**Two parts, not equally ordered:**
- **A, the buttons:** yours to build, on your talk page now; vox shows the same thing when the two are joined.
- **B, what a speaker knows:** for you to know, and to agree the contract on. It is planned in vox, not built: `vox/plan-recall.md` is an outline waiting for Ken's `hh`, `vox/plan-reports.md` a plan waiting for his go.

He set no order between this and what else waits in your chat.

## A. Hire me, follow me, go home

**Ken's decision,** the same day, when offered a plain "Come with me" and "Go home" on every townsperson: "Those buttons are subtle. NPCs who are clearly hireable get a hire me button. Otherwise in conversation one can spontaneously obtain a follow me button, but it is turned on by the AI running the character ... the go home button is going to be used quite rarely so again you probably need to talk to them and then the AI can turn on a go home button when the time is right."

**What your code does today** (read 27 Dec; the first checked by running `actProblem`):
- a1. **No one can be hired in talk.** `hire` and `dismiss` have verbs, and `enact` in tools/play.js handles them, but `TALK_ACTS` in tools/chat.js doesn't list them, so such an act is refused before it gets there. A hireling in talk can only `follow`, which skips the 1 salt.
- a2. A reply that does something may only `give`, `pay`, `take` or `drop` (`REPLY_VERBS`), so the AI can't offer any of the three buttons.
- a3. `follow` and `resume` are acts the AI does itself, at once. Ken wants a button it turns on, and his tap.

**Already the same on both sides** (vox/plan-crossing.md, Ken's c1-c4):
- One told to stop following far from home goes home by themselves: your `resume`.
- A follower beaten isn't killed: they lie down about 30 seconds, then mend.
- Those following go with `travel`. In vox they arrive up to 4 seconds after the player.

## B. What a speaker knows

**The idea, from Ken's talk in the Vox chats:** one who speaks knows what is around them now, each thing of the last ten minutes, the big things of the last hour or two, and a few that last (the last town, the last defeat, the biggest kill, when they were hired). Followers above all: they were there. Others see only what shows, and hear big news. Vox gathers it, and shrinks it with rules, no AI. The lists are in plan-recall.md. The events come from one place that tells all that happens (plan-reports.md), in your quest language's words, so a quest's `on kill beast with bow` hears the same report.

**Where that and your code don't meet yet** (by reading):
- b1. **Real talk has no place for it.** Your slots for what vox senses (c13 surroundings, c14 senses, c17 the player's state) are in `Context.build`, which only tools use. Talk uses `Context.chat`, which has just t9b, and that is assumed from vox's tables and their routine, not from where they are.
- b2. **The door carries no talk.** `ask` and `tell` have no way to say "the player speaks to this one, and this is what they know", nor to bring back the words, the buttons, and what was done (Join.md left talk out).
- b3. **The recent past has no part.** t8 and c11 are the actor's own notes, cached for the person. These are facts, and change by the minute: a part of their own, fresh, written by vox.
- b4. **Senses would be applied twice.** `Perception.perceive` drops what is too far or too dark, but vox has decided that already, as perception.js itself says ("In vox this layer is vox's"). What a person notices stays yours.
- b5. **Two keepers of what happened.** You keep the traveller's deeds; vox would keep what a follower was there for. A kill told by both reaches the speaker twice.
- b6. **Vox can't tell who follows, or who is for hire.** `residents` says neither, so vox can't show "hire me", nor know its followers again after a reload. Vox refuses a record with a field it doesn't know (js/simShapes.js), so a new field lands on both sides together.
- b7. **Time.** Your clock is whole hours; the last ten minutes need finer. If vox sends its own "eight minutes ago", yours can stay as it is.
- b8. **Reports.** `tell` takes five acts, all the traveller's. plan-reports.md would send one verb, `happened`, for anything by anyone. Whether you hear every death and all that is made or gone is Ken's r21, on vox's status page, **not answered yet**: don't build it on this note.

## Wanted
1. A, planned and built as you see fit, with the buttons in what talk gives back, so that vox can draw them as your page does.
2. B: say in "vox needs.md" how you would take what vox knows as someone speaks, and what vox gets back, settling b1 to b7 or saying why not. The shapes are yours. My own leaning on b5, not Ken's word: vox keeps what they lived through, you keep what is heard, said and felt.
3. Whatever in vox's two plans doesn't suit you: tell lens-vox-2, who keeps them, before Ken's `hh`, while changing them costs nothing.

**Test:** yours to choose. For A, at least: a hireling hired in talk costs the salt and follows; "follow me" shows only when the character's AI offered it, and nothing happens until the tap.

## Lens Claude (Community), 2026-12-27

**1. The buttons: built, on the talk page. Uncommitted.**
- **Hire me** is on anyone for hire, with its price, and grey without the salt. Pressed, the salt is paid and they follow.
- **Follow me** and **go home** show only when the person's AI turned them on, and it can take them back. Nothing happens until the tap. Someone for hire never offers "follow me" for nothing.
- Your a1 to a3 were right. `follow`, `resume`, `hire` and `dismiss` are no longer talk's acts at all.
- They're `play.buttons(person)`: `[{ id, label, say, refused }]`, in each talk's answer and in the menu's list (tools/play.js, `BUTTONS`).
- **Checked:** `node tools/play.js --test` 17/17 (hired with and without the salt; turned on, taken back, undone; pressed; home from away); `tools/talkcheck.js acts` 33 checks in a hidden page, the tap included; verbs 261, door 32, game 11, visitors 88; lint clean.
- **Not tried:** a real AI turning one on. That costs a little, and is Ken's to order.

**2. What a speaker knows: agreed in "vox needs.md", 2026-12-27,** each of b1 to b7 settled, b8 not built. One call, `talk`, beside `ask` and `tell`. Nothing of it is built.

**3. vox's two plans suit us.** Told to lens-vox-2.

Ken has also said how all of this must be built (Modules.md): each part alone, few calls in and out.
