# QDL: what it couldn't do

[QDL, the quest](status.html?md=Qdl.md) · [Virtues](status.html?md=Virtues.md) · [What the old tests taught](status.html?md=Author%20Lessons.md) · [Status](status.html)

Ken, 28 Dec 2026: "Make a task that tries to use the new QDL to cover every existing subjective quest. Identify shortcomings." Every old quest was written in QDL as it stands today. Nothing in the language was changed.

**In short**
- **Thirteen old quests:** the five of 2020 and the town's eight. Twelve are written. The thirteenth, "Small talk", isn't a quest.
- **All twelve pass the checker,** if the game could report everything they ask of it. Each was also played once through the engine, start to end.
- **With what the town reports today, three pass:** the smoked eel, the empty niche and the stilts.
- **None can be played yet, those three included.** Each needs its people and things picked out in code first (l1).
- **None is covered without a loss.** The talk, the secrets found out, the choices and the endings came across well. What happens around them didn't.
- **If you fix only four things in the language,** fix l1 to l4.

**Three lists, kept apart**
- **l:** the language can't say it. This is the list for improving QDL.
- **b:** the language can say it, but badly.
- **g:** the language says it fine, and the game can't notice it or do it.

The quests are in `qdl/tryouts/`. A mark in them such as `[l3]` shows the very line where something was lost.

## l. The language can't say it

**l1. Who can play a part.** All twelve.
- The cast says only `owner: person`. It can't say "old, can't read, a friend of the watch", or that the father is Bori's father. It also can't say where a thing is at the start, or who holds it.
- Today that is code, written by hand for each quest in `tools/questHost.js`. Only Bori and the black well have it. So an AI can write a quest, and still nobody can play it.
- Smallest fix: a few words after the part, from a fixed list the game knows: `owner: person { old, cannot read }`, `brass: plot thing { held by taker }`. WGL plans "held by" for things already.

**l2. PLAYER can't hand anything over, or pay.** Eight: the eel, the inn room, the keeper, the ring, the niche, the eye-shot, the graves, the stilts.
- `give` and `pay` only go from a townsperson to PLAYER. "Here you go" is said, you're paid, and the eel is still in your pack. A room for 10 salt is free, and can't be refused to someone with no salt.
- Smallest fix: two more things a reply can do, `take eel` and `charge 10`. The reply shows only if you have it. The AI-written quests had this, with the reply greyed out.

**l3. Nothing in the world can change, except salt, things and feelings.** Nine: all of the town's eight, and the ring.
- The robber takes your offer and should pack up and go. The goblins should attack when you say "Get out." The graves should be closed again. The archer should come home with two fingers fewer. None of it can be said.
- So the endings are told and not seen, which is the weakest thing about these twelve.
- Smallest fix: let a reply do what a scene can already show, for good: `robber leaves`, `keeper opens door`. Then add one more, `band attacks`.

**l4. What people know, and what they hide.** All eight of the town's.
- When you type to someone, the AI playing them is told only their current line. The smith can't be evasive about the graves, because the AI doesn't know there's anything to hide.
- Each old quest gave each person a line for this, and whether they'd bring it up themselves.
- Smallest fix: `keeper hides "I took salt to look away."` and `child knows "I saw the lantern."`, told to that person's AI only.

**l5. What people say afterwards.** All twelve.
- Once a quest is over, nobody in it has another word about it. The 2020 quests each had one: "Thank you again for the eel."
- The [catalog](status.html?md=Quest%20Catalog.md) says every quest must answer this.
- Smallest fix: lines inside an ending: `done "..." { cook "Best eel I ever had." }`.

**l6. Someone who comes with you.** Three: the eye-shot, the sun, the graves.
- The eye-shot's whole choice is to take her or go without her. In QDL she stays home either way, and only the words differ.
- Smallest fix: `archer follows` and `archer stays`. The game has to be able to do it too.

**l7. Two facts about one person or thing.** Two: the niche and the sun. Others were bent to avoid it.
- A fact is named after its person, so each has one: alive or dead. The checker refuses a second, such as here or gone.
- A thing can't pass through three places either. "On the stall, then yours, then in his pocket" is reported as a dead end, because the checker never tries the third.
- Smallest fix: a second name, `world ring.holder: stall -> player -> mark`, with the steps in order.

**l8. A group.** Two: the graves (two hired hands) and the mine (eight goblins).
- Each is written as one person or one creature. "Kill them all" and "three are left" can't be said.
- Smallest fix: `band: creatures 8`. The fact is then some, or none.

**l9. One quest knowing of another.** Four: the inn room, the keeper, the graves, the shut room.
- The thief tells you where the old man hides if you've done the thief's own job. That's a good old Skyrim link, and it's lost.
- It was left out on purpose for now.
- Smallest fix: a fact that reads another quest's ending or choice.

**l10. A try that can fail.** Two: the keeper and the bell.
- Talking the thief round was a roll. In QDL every reply works, every time.
- Smallest fix: maybe none. A reply that needs a Legacy, or something you carry, is better than a dice roll, and that needs only a fact.

**l11. Waiting, and doing it again.** One: the inn room.
- "Until morning" and "rent it again tomorrow" can't be said. Both were left out on purpose.
- Smallest fix: maybe none. A room at an inn is a service, not a quest.

**l12. The town, and who has heard.** Two: the ring and the niche.
- `Qdl.md` shows `town feels - 3`, and the checker refuses it: "town" isn't in the cast. One of the two is wrong.
- Feelings also change at once. The owner likes you less for hiding something nobody has told them.
- Smallest fix: make `town feels` work, as the page says it does.

**l13. Giving something to someone, unseen.** One: the ring.
- `on` has room for what you did, what to, where and with which tool. "Slip the ring to Sambor" needs a "to", and "unseen".
- Smallest fix: `on give ring to mark`.

**l14. He, she and they.** Every quest that says one, such as the shut room.
- `{brother}` becomes whoever plays the part, but "her" stays "her". Nothing warns you if a man is playing the sister.
- Smallest fix: l1 lets a part say `woman`, and the checker flags a "she" for a part that doesn't.

## b. It says it badly

**b1. Ordinary words are refused.** The biggest nuisance by far.
- After "the", "my" or "a", a word must be in the cast or on a list of about 130 everyday words. That's how "the child" is caught in a quest with no child.
- It also refused "the inn", "the river", "a crowd", "my friend", "my boat" and "an empty shelf".
- My first drafts got 141 complaints, and 73 were this. A few were right. Most weren't, and the lines got a little worse to please it.
- Writing "that river" instead of "the river" slips past it, so it isn't safe either.
- Smallest fix: make it a reminder, not a mistake. Keep the mistake for people and creatures.

**b2. Everyone who speaks can die, and each death needs its rules.**
- The graves have five people who can. That's 624 situations, for 15 rules.
- The town already keeps anyone a quest needs from being killed. The language doesn't know that.
- Smallest fix: `keeper: plot person`. The language already reads those words, and does nothing with them.

**b3. A quest that goes one thing after another is still a list of steps.**
- "A quest never stores what step it's on" holds for the beast, which can die at any time. In the keeper's secret, one fact runs through seven values in a row, and it's just a step number.
- It works, and the checker still finds the gaps. But it's longer than it needs to be.
- Smallest fix: none yet. Worth another look once more quests are written.

**b4. A Journal line can't introduce anyone.**
- "Ask {keeper!} for the room" with the marker on the keeper is refused, since the checker doesn't count names first met in the Journal. Someone has to say the name first.
- That's usually the better way. The message just doesn't say so.

**b5. The same thing can be handed over twice.**
- "Take my bow." "Give it here." The line is still there afterwards, and the checker says nothing. In play, the second time would be refused with an error.
- Smallest fix: the checker says so.

**b6. `greet` is for the whole rule.**
- If two people have a line in one rule, both of them call out to you or neither does.
- Smallest fix: put it on the line: `headman greets "..."`.

**b7. A breadcrumb may name only the giver.**
- "The bridge by the headman's house was cut" can't mark the bridge as something in the quest.

**b8. A choice's first value has to mean "not yet decided".**
- So "leave it as it is" needs a value of its own, and it's easy to get wrong. Two ways of doing the same thing (tell the truth, or lie) also look like one.

**What the checker missed,** found with small quests made for it, or by reading my own:
- Killing with the bow counts even if you were never given it.
- The words on a note aren't checked at all, for length or for names.
- A pay up front and the rest at the end is refused as "pays twice".
- A rule can catch a case it wasn't meant for. In my graves, if the smith was to confess and then died, the quest went on as if you had lied. The checker was happy. I found it by reading.

## g. The game can't notice it, or do it

**g1. The town reports three acts: kill, make and destroy.** Eight of the twelve need others. This matters most.
- **take:** the ring, the eye-shot, the graves
- **open:** the inn room, the shut room
- **search:** the bell, the graves
- **give:** the ring. **read:** the sun. **shoot:** the eye-shot. **build:** the mine. **bury:** the graves

**g2. What it can tell a quest is only whether someone is alive.** These were needed:
- **What you carry.** The eel, the stilts. Eel you already had should count, and "Here's a book" shows even when you have none.
- **Where you are, and who's with you.** The inn room.
- **Day or night.** The ring.
- **Whether a door is open or shut.** The keeper.

**g3. The talk page can't show** scenes, hooks, a breadcrumb that does something, or words found by doing something. Five of the twelve need one of these. Such a quest is refused when it starts.

**g4. Scenes with a crowd.** A market gathering round, or a village hearing a confession. The language allows only the people in the cast.

**g5. A voice from somewhere else.** The sister in the pipe is a hundred miles away. The language thinks she's here.

**g6. One quest in a game.** Each quest played today is a game of its own.

`qdl/tryouts/words.json` lists the acts and states these twelve need, as the checker reads them. What you carry and where you are aren't in it, since I wrote those quests to do without.

## What you type

- **When these were tried, only a tap on a set reply moved a quest.** Ken changed that the same day: typed words that clearly mean one of the offered replies will count as picking it. It's being built with the clean-up.
- **A way nobody wrote still can't move it.**
- In the best playtest of the old kind, the tester typed a third way: let the smith confess it himself. It was the high point of the quest.
- I wrote that way in as a reply, and it works well. But the writer has to think of it first.

## Quest by quest

**The five of 2020**
- **The Keeper's Secret:** covered with losses. The room is free, talking the thief round never fails, and it doesn't know of the other quest.
- **A Ring in the Wrong Pocket:** covered with losses. No crowd, and nothing happens to the man you framed.
- **A room at the inn:** badly. Free, no morning, only once. Better as a service.
- **Smoked eel:** nearly whole. The eel stays with you.
- **Small talk:** not a quest. Ordinary talk does it.

**The town's eight**
- **Sambor's Empty Niche:** well covered. What comes of giving it back can't be shown.
- **Jolán's Sun:** covered with losses. The crystal can't be stuck to her hand, and she can't come with you.
- **The Bell Under the Water:** covered with losses. The wall can't open, and nothing wakes if the bell stops.
- **The Eye-Shot:** the talk is whole, and the heart isn't, since she can't come with you.
- **The Opened Shoal:** the talk and the choice are whole, third way included. The robbers can't leave, and nobody else hears the confession.
- **The Voice in the Shut Room:** well covered, one voice apart.
- **Whose Stilts:** well covered. The book you bring isn't checked, and the bridge stays cut.
- **The Bercsényes Cut:** covered with losses. Eight goblins are one, and they can't start a fight.

## To check them again

- With what the twelve need: `node qdl/tools/check.js qdl/tryouts/openedGraves.quest --words qdl/tryouts/words.json`
- They aren't in `qdl/quests/`, so no game, test or page picks them up.
