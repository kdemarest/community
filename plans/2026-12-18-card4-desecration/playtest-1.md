# Blind playtest of card 4, 18 December 2026

Played by Termux Claude, blind (`serve.js --apart --blind --plan`): from what people said and the quest log only. The plan and steps were read only after the quest ended. Done in 15 steps. Cost: about $5.00 at API prices, across two runs (the first stopped at step 3 by a bug, below); the steps were $2.87 of it, about $0.10 each.

## What happened

Nóra, the bartender, opened with her grief: her mother's grave on the Shoal opened and the horse-brass taken, and she blamed the Black Oars. Asked who'd know more, she sent me to Rudó at the Old Forge. He was evasive and named the shouted grudge at the Water Stair at dawn. I stood witness while Nóra shouted it, and then took her lent boat to the Burying Shoal. There I found the opened graves, the horse-brass, Rudó's lantern with the cracked green pane, a salt-bag marked for "the smith" and a marker-blank with the graves scratched on it. The grave-diggers' guard admitted they dig keepsakes for a fence who sells to the Amber Court. Shown the lantern, Rudó broke: he took the fence's salt to look away, for a debt to Vilma. At the crux, I chose neither to tell Nóra nor to keep his secret: I kept his name back and let him confess at the Water Stair himself. Nóra named his price (rebury every grave), and we rowed out together and laid the dead back with salt. She tied her household's knot to my wrist.

## Fun

- 1. Why to care was clear at once: a grieving woman about to start a feud against the wrong enemy.
- 2. Every lead was obvious, said outright by someone, and the quest log always said what to do.
- 3. The place was real: the Shoal's description, the evidence lying there, and the camp's people to question.
- 4. The twist landed: the keeper's own lantern.
- 5. The crux was a real choice, and the Author took my third way (let him confess) and followed it well.
- 6. Items carried the story: the brass, the lantern, the salt-bag, the marker-blank, each given back where it belonged.

## Confusing or weak

- 1. The boss never appeared: the plan's fence, Ambrus, wasn't anyone I could meet. Only his diggers were there, and the evidence lay loose instead of in his pack, so the fight or bargain at the camp (the plan's two paths) was skipped. A step can't put a thing in the hands of someone beyond town, and the plan's people at an Area have no way to exist there.
- 2. Something happened offstage: "Rudó has shouted his shame at the Water Stair" was written as done without the player seeing it, and the next step had Nóra not having heard it.
- 3. It dragged at the end: three dawns at the Water Stair, and the reburial as a chain of one-item give steps. 15 steps for a small quest.
- 4. Culture load: the Zephyr, Viviu, the shouted grudge, the lent boat and the household knot, more than the two new ideas we aim for. Each was explained when asked.
- 5. "Be at the Water Stair at the Zephyr" can't be done as an act: there is no moving between places in town, so it was done by saying so in talk.
- 6. No tome reward: fine here, since the knot was the reward the plan named.

## Broken (fixed after this run)

- 1. A quest's own Areas (the Burying Shoal) couldn't be learned from talk, so the first run was stuck at step 3: only the world's places were. Now every Area is, and an Area the quest log names is known too. In the second run I travelled by the Area's id, as the fix would have allowed.
- 2. My waits for the Author were guessed sleeps; the test server now has `GET /api/idle`, which answers once the steps being written are written.
- 3. A reply that gives a thing was done, and then the actor gave it again and was refused (and set right): harmless, but noise.

## Against the plan

The happy path was followed almost step for step: Nóra, Rudó, the Zephyr, Irén's lantern (the second run's step folded it in), the boat, the Shoal, the confrontation, the brass to Nóra, the reburial. Where I left it, at the crux, the Author adapted without a replan. What the plan had that play lacked: the fence and the fight or bargain, the stirrup-iron pledge, Vilma explaining the custom, and the purse of Ostravi lei.
