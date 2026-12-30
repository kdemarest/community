# Plan: how everyone around a person feels about PLAYER

[Status](status.html) · [Influence](status.html?md=Influence.md) · [Clean-up plan](status.html?md=plan-cleanup.md) · [What the AI is sent](status.html?md=Talk%20Prompt.md)

Ken, 28 Dec 2026: "Think of this hierarchy: how I feel, how my family feels, how my associates feel, how my community feels, how my species feels; all tinted by who I am, what I know, my culture's norms, and the pressures, if any, of the current situation." **A plan only: nothing is built.** Its part on sanctions waits for [the ladder of permits](status.html?md=Permits.md), which Ken is designing. It is built after the rebuild (plan-rebuild.md), and speaks of "the town" where it must be any settlement: to be put right before it's built.

**In short**
- **Nobody gets a new number.** Each person already keeps one feeling about PLAYER, -10 to 10. How a family or a town feels is worked out from its people's feelings whenever it's asked. Nothing is stored, so nothing goes stale.
- **A town feels as its leaders do.**
- **A sanction is a feeling of -5 or lower** from any of the six Ken named.
- **Someone with a quest opens with it, unless PLAYER is under a sanction.** The game decides that, and tells the AI which it is.
- **The AI is told one short line more,** and a longer one gets shorter.
- **One gap found:** today nobody feels anything when PLAYER kills someone (fs2).

## How each group feels

Each group's feeling is the average of those in it who have any feeling about PLAYER. Someone who has none isn't counted: they go along with those who do. If nobody has one, the group is left out.

- **You:** your own feeling, as now
- **Your family:** your household and your kin
- **Your associates:** those you work with, your friends, and your guild, if they aren't family
- **Your community:** its leaders. They are whoever holds an office, and the three most respected people besides. The game already works out respect (work, wealth, marriage, age), and picks the head of each household by it.
- **Your species:** the leaders of every other settlement of your species that the game has made so far

**Tried on the real town** (26 people, no AI):
- **Leaders:** the five office holders, then Bori, Dobromir and Rudó. Dobromir is the one the town's own story has after the headman's place, so respect picks well.
- **In the goblin camp,** which has no offices, the most respected is the priest. Their culture says priests rule.
- **Associates will mostly be silent.** 23 of the 26 have none, because in so small a town nearly everyone they know is kin. It costs nothing to have, and matters more in a bigger place.

**The tint needs no code.** The AI is already told who the person is, what they know, their people's norms, and where they are, how they are and what is going on. It does the tinting.

## Sanctions

- PLAYER is under a sanction from **you, your family, your associates, your community, your government** or **your species** when that one's feeling is -5 or lower. That's Ken's own mark on the scale: "-5 or worse prompts fighting".
- **Your government** is the office holders alone. A settlement with no offices has none.
- **It ends as it began:** when the feelings mend, by gifts, talk or a quest done.

## What the AI is told

**Added,** after the line that says how they feel themselves. Only the groups that feel something are in it, so for a new PLAYER there is no line at all:
- "Others' feelings about PLAYER, on the same scale: your family 3 (Jagna most), your community -2 (Lutobor most)."
- One name each, so the AI needn't invent who it was. What people say becomes true.

**Under a sanction,** in place of "If something troubles you, tell PLAYER...":
- "PLAYER is under a sanction from your family and your government. Answer them as that calls for, but don't bring up your troubles or your quest."

**Shortened,** for someone with a quest:
- **Now:** "Unless PLAYER is under a sanction from you, your family, your associates, your community, your government or your species, make an effort to start your talk with the quest..."
- **Then:** "Make an effort to start your talk with the quest..." It's left out under a sanction.

**Already done by the clean-up:** the form of address, in Ken's words ("what you know, how you feel, and how your community feels"). This plan gives the AI the community's feeling, which that line leans on.

## The parts

**`sim/influence.js` owns all of it,** and stays small. Three calls:
- `standing(world, person)`: their own feeling, each group's with who feels it most, and one overall number
- `sanctions(world, person)`: which of the six, as a list; empty for none
- `killed(world, dead, area)`: what a killing does to feelings (fs2)

**Who uses them**
- `talk/context.js`: the lines above. The town's story troubles ("Open with it...") follow the same rule.
- `talk/instructions.js` and `talk/conversation.js`: whether they open with the quest
- `game/questHost.js`: under a sanction, a quest's set line waits under the Quest button instead of being said as PLAYER comes up
- `game/ends.js`: the one path every death takes, so it calls `killed` for all of them
- `game/menu.js` and `talk.html`: the pop-up (fs5)
- `persuade`, the verb: the overall number

**Reused:** `Mind.feeling` and `Mind.feel`, the one way to read and change a feeling; `Knowledge.circle`, which already lists household, kin, work and friends; `respect`; the office holders; the page's pop-up.

**Removed:** today's "standing" adds a word from each person someone trusts, by a sum of its own with two limits of its own. That's a second way for others' feelings to count, so it goes. The overall number is the plain average of your own feeling and each group's.

## Steps

- **s1. The feelings and the sanctions** (`influence.js`, `persuade`)
  - Check: in several generated towns, with nobody named, set a few feelings and read back each group, the leaders and the sanctions. PLAYER is never counted, though they lodge in a household. An empty office is no fault.
- **s2. Killing** (fs2)
  - Check: a killing told by the menu and one told by vox change the same feelings by the same amounts. A death PLAYER didn't cause changes none.
- **s3. What the AI is told, and who opens with a quest**
  - Check: the whole text sent, for a new PLAYER, a liked one, and one under a sanction. The quest's first words are said, or wait under the button.
- **s4. The pop-up on the page** (fs5)
- **s5. Once, at the end:** `talkcheck` with the stand-in AIs, `jslint community`, the yardstick (`tools/arch.js`), `Talk Prompt.md` written afresh, and `Influence.md` brought up to date. No paid AI calls.

## How it fails: loudly

- Asked about someone who doesn't exist or has no mind, it stops and names them.
- An office held by someone who isn't there stops it, naming the office.
- A group with no feeling is null, never 0. Zero means its people disagree, or truly are neutral.

## Left out, for Ken to ask for

- **A leader declaring PLAYER an outlaw,** as an act with a date and terms. It could come with the quests that need it.
- **Guards who act on a sanction,** or shops that refuse. vox would have to know of it; nothing is asked of vox now.
- **Feelings after a theft, a beating or a threat.** Today they change only through talk.
- **How a species feels about PLAYER's own species.** PLAYER has none until the game's opening gives them one.
- **Word travelling between settlements.** Leaders far off feel only what they felt themselves.

## Questions for Ken

~~fs2. What should killing someone do to how people feel about PLAYER?~~ answered 28 Dec: they lose what they felt for the dead (as recommended)
   Recommend: They lose what they felt for the dead
   Choices: Nothing, as now
   Why: Today a killing changes nobody's feelings. People hear of it, but the widow still feels 0 about PLAYER until they talk. So without this, almost nothing would ever bring a sanction.
   - **How it would work:** in the settlement where it happened, each person's feeling about PLAYER drops by as much as they cared for the dead. A wife who felt 8 for her husband drops 8. Someone who hated him by 4 warms by 4.
   - **The leaders of the dead person's settlement** drop by 5 at least, whatever they felt: one of their own was killed. Unless they liked PLAYER, that puts PLAYER under a sanction from the community and the government.
   - **Why I like it:** it needs no table of guesses. The feelings are there already, and the 5 is your own mark for a fight.
   - **In play:** kill a villager, and the town stops coming to you with its troubles until you mend it.

~~fs4. Under a sanction, can PLAYER still do the quest?~~ answered 28 Dec: yes, if PLAYER brings it up (as recommended). And: "I was considering making a number of different kinds of sanctions", a ladder of permits, designed in [Permits](status.html?md=Permits.md)
   Recommend: Yes, if PLAYER brings it up
   Choices: No, not until the sanction lifts
   Why: You said a person shouldn't start with their quest while PLAYER is under a sanction. This is about what happens if PLAYER asks.
   - **Yes:** they don't mention it, but the Quest button is there and works, and typing about it works too. A quest already begun can always be finished.
   - **No:** a sanction means more, but one bad moment could leave a quest stuck halfway.

~~fs1. When is PLAYER under a sanction?~~ answered 28 Dec: when a feeling is -5 or lower (community's Claude)

~~fs3. Who counts as the town's leaders?~~ answered 28 Dec: office holders and the 3 most respected (community's Claude; Ken: "social leaders and authority leaders")

~~fs5. Should a tap on the face show how everyone around them feels?~~ answered 28 Dec: yes, a small pop-up (community's Claude)

~~fs6. The choices that only concern how it's worked out: all as I'd have them?~~ answered 28 Dec: yes, all three (community's Claude)
