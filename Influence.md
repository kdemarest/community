# Influence (sketch, and a first form)

*Ken, 5 Dec 2026: "I also want to make sure that we have a decipherable influence model... it should be knowable who you need to help or impress or otherwise influence, in order to get what you are seeking with a third person. There's a lot to discuss there." This records the first form built (`influence.js`) and what's open.*

## The idea

To get something from someone, you often have to go through someone else: help them, impress them, win them over, so they put in a word. The model must be **decipherable**: the player can find out, by asking around and by Insight, who moves whom and why. Nothing is a hidden roll.

## Built (5 Dec 2026)

**Standing** (`Influence.standing(world, person)`): how a person stands toward the player, as a sum of readable reasons, as Crusader Kings shows an opinion:
- their own feeling toward the player (their relationship, m10, with its reasons);
- for each person they trust (relationship 30 or more) who likes the player (20 or more): that person's word, worth trust × liking / 200.

`persuade` (verbs.js) now succeeds (100 − difficulty + standing) times in 100 when the player persuades. Insight shows the Author the standing, part by part.

**Aims** (`Influence.aims(world)`): what the player is after, remembered:
- each running quest's current marker, when it's a person ("Find Lutobor");
- anyone the player tried and failed to talk round (a failed `persuade` records it).

**Levers** (`Influence.levers(world, person)`): what would move someone, read from their mind: whom they trust; what they want (goals); what they value (each value has a sentence: devout people trust those they see at the temple; the frugal respect a fair price); who owes them money; whom they can't stand. The lever kinds are taken in turn, so hints vary.

**The Influence choice** at the foot of every conversation: the person you're talking with gives one hint, on the first thing you're after that they can help with:
- if they know the target well (family, household, coworkers, or strong feelings either way), a lever no one has told you yet;
- otherwise, the name of someone who knows the target well, also never repeated.
- What you've been told is remembered per target (`world.influence.told`), so ten people don't all send you to the same boatwright. When someone has nothing new: "has nothing to tell you that you haven't heard."
- Asked about themselves, a person speaks plainly: "If you want my help, help me first. I want to make a pilgrimage."

## Not built yet: the open questions

1. **How the player earns liking.** *Built, 5 Dec 2026 (Ken, d2), a first form* (`Influence.earn`, `Influence.earnFor`):
   - finishing a quest for someone: +25 to each alias in the quest's `grateful` list (*The Keeper's Secret*: Jagna and Lutobor; *A Ring in the Wrong Pocket*: Jarosz; *Smoked eel for the pantry*: the giver);
   - a gift, a thing or coins given outside any quest (a quest's trade, as paying for a room, isn't one): +10, once a day each;
   - a talk: +2 once a day each, up to +10 in all.
   - Each gives its reason ("helped me (The Keeper's Secret)", "gave me 5 brzany", "we talk now and then"), which standing shows and Insight reads. Still to come: helping with a goal, keeping or breaking a promise, and the live conversations (phase 10), within bounds.
2. **Helping with a goal, as an event.** A lever says "help with that"; nothing yet notices when the player has. Goals may need conditions the sim can check (like quest stages), or the Author judges it.
3. **Chains.** To reach a noble you win her steward; to win the steward you settle his debt with the smith. The levers already chain (each hint can point at someone you must win first); a quest could be generated from a chain.
4. **Dark levers.** Secrets as leverage (blackmail), grudges (turn an enemy's enemy), bribes. Standing could go negative and the target's mind remembers coercion.
5. **The hint's words.** Today they are templates. The speaker's actor (phase 10) should say them in their voice, from the same lever, so the fact stays decipherable while the words vary.
6. **Knowledge** (phase 8): who knows what about whom should come from knowledge with scopes, not only from closeness. Gossips should know more, and lie sometimes.
7. **Many targets:** when the player is after several people, which one does a speaker talk about? Today the first they can help with.

## Where it leads: offices, and ruling

Ken, 5 Dec 2026: "ultimately we need a way for this to translate into a player being able to take offices, and eventually rule (but you know, very part time, requiring no actual work, only fun)."

- **Offices are levers too.** Each culture's government says how one comes to an office (`Generation.md`, rule 10; the world's cultures, `government`): elected by the households, appointed by whoever holds the next office up, won by a challenge, drawn by lot, inherited. The influence model then says who must be won: the voters, the appointer, those the appointer trusts.
- **A ladder,** as Flogue's notoriety had it: known, then trusted, then a voice on the council (breaking tie votes), then an office (warden of the water, keeper of the sun, master of the market), then leader with a steward who does the work.
- **Ruling without work:** the steward runs the days; the player decides a few things that matter (who gets the water, whether the refugees stay, what to do about the slavers' tithe), each a choice with readable consequences in minds, and a quest when it goes wrong. Holding an office is itself influence: people seek the player out, and their standing rises and falls with how the town fares.
- **Losing it:** standing is earned and spent; an office can be lost to a rival who won the same people over. That rival is a story.

## A related idea: the world is larger than its data

Ken, 5 Dec 2026: the world will always be far larger than our data can or should hold. A town threatened by another town doesn't need that town to exist; a quest for a sword in a dungeon doesn't need the sword or the dungeon to exist yet. They go into a queue of things to be placed, and later generation picks them off the queue as needed and puts them into the world. Ken called it **Backstage**, in the Flogue GDD (Quests, "Cast" and "Backstage"): "Entities, items and even entire areas are kept Backstage when a Quest has requirements that the existing world can not meet. When future areas are generated, the generator queries Backstage and amends the tileQuota or required area quota as needed to include as many Backstage items as possible." The GDD's quest struct is Quest, Cast, Backstage, Initiator, Dialog+Atoms+Journal, Completion or Failure; its items use it too (a Fresh Hand puts its owner Backstage, missing a hand). Ken, 5 Dec 2026: it needs a word, perhaps a Potential (a Potential sword, town, crypt); pre-make the thing and put it in the bag with a hint for vox (or community, as we test). To discuss. In community and vox, for now, it is faked: a quest's `makes` (quest.js) is a small version, things a quest brings into the world when it needs them.
