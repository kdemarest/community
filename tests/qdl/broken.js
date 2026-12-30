// Quests broken on purpose, each a good one of this folder with one thing changed, and what the checker must say
// (Qdl.md, "Mistakes the checker catches"). tests/checks/qdl.js runs them.
const TWIST = `  twist when deal hired, beast dead {
    true "The beast wears a collar. Someone keeps it."
    open "Who, and why that matters to this player."
  }
`;
const PLAIN_END = `  when deal hired, beast dead {
    journal "Tell {bori} the beast is dead."
    compass bori
    greet
    bori "Is it dead?"
    > "It's dead."  { pay 20; deal = paid }
  }
`;
const HANDS = `    scene again { guard swings at you harmless }
    on block guard    { blocks + 1; guard "Good." }
`;
module.exports = [
    // [ quest, what's wrong, the text cut, the text put there, what the checker says ]
    ["bori", "a case left out", PLAIN_END, "", "not handled: bori alive, beast dead, deal hired"],
    ["bori", "a misspelt value", "when deal paid", "when deal payed", 'deal is never "payed"'],
    ["bori", "a thing the quest doesn't have", 'bori "Is it dead yet?"', 'bori "Is the child safe?"', 'the child" isn\'t in the cast'],
    ["bori", "a talk that changes the world", "deal = hired }", "beast = dead }", "only the world changes beast"],
    ["bori", "the marker on something dead", 'journal "Tell {bori} the beast is dead."\n    compass bori', 'journal "Tell {bori} the beast is dead."\n    compass beast', "the compass points at the beast, already dead"],
    ["bori", "the Journal gone blank", '    journal "Tell {bori} the beast is dead."\n    compass bori\n', "", "the Journal goes blank"],
    ["bori", "paid twice", "{ pay 20; deal = paid }", "{ pay 20 }", "pays twice"],
    ["bori", "too long a line", '"Is it dead yet?"', '"Is it dead yet, or are you still going to stand there all day long while it hunts us?"', "over 16"],
    ["bori", "no tempter", /^ {2}tempter .*\n/gm, "", "no tempter"],
    ["bori", "a breadcrumb that says too much", '"{bori!} hasn\'t slept in days."', '"{bori!} is scared of the {beast!}."', "gives away the beast"],
    ["bori", "a breadcrumb that leads nowhere", '"{bori!} hasn\'t slept in days."', '"Nobody sleeps here."', "doesn't lead to a giver"],
    ["bori", "a thing that can be lost, with no rule for it", "bow:    plot thing", "bow:    thing", "the bow can be lost or sold"],
    ["bori", "a twist before anything's expected", "twist when deal hired, beast dead", "twist when deal unread", "before the Journal has said anything"],
    ["bori", "a twist after the end", "twist when deal hired, beast dead", "twist when deal paid", "already over"],
    ["bori", "two twists", TWIST, TWIST + TWIST, "2 twists: one is plenty"],
    ["boriRare", "a rare case with nothing written", /^ {2}else \{[\s\S]*?^ {2}\}\n/m, "", "not handled"],
    ["gold", "a count that nothing adds to", /^ {4}on mine[\s\S]*?\}\n/m, "", "nothing ever adds to dug"],
    ["oneDose", "a choice where nothing lasts", /; \w+ feels \+ 6; \w+ feels - 6/g, "", "changes nothing that lasts"],
    ["blackWell", "an answer no one can pick", '    > "No."\n        { drink = refused }\n', '    > "No."\n', "nobody can ever choose drink refused"],
    ["blackWell", "a gift the abilities don't have", "give nightEyes", "give owlEyes", 'the abilities give no "owlEyes" (they give nightEyes)'],
    ["blackWell", "a thing of its own given, and not in the cast", /gives nightEyes .*/, "thing nightEyes like potion { }", "nightEyes is a thing: it's given once it's in the cast"],
    ["blackWell", "a gift nobody gives", "give nightEyes; ", "", "nothing ever gives nightEyes"],
    ["blackWell", "a gift with a name of the cast's", "gives nightEyes", "gives well { harms 1 stab }  gives nightEyes", '"well" is both in the cast and what the abilities give'],
    ["blackWell", "a thing of its own that nobody plays", "gives nightEyes", "thing wellCup like potion { }  gives nightEyes", "there will never be a wellCup"],
    ["blackWell", "a thing of its own, a place in the cast", "gives nightEyes", "thing well like potion { }  gives nightEyes", "well is a thing here, and a place in the cast"],
    ["blackWell", "a creature of its own that nobody plays", "gives nightEyes", 'creature wellEel like gar { looks "an eel" }  gives nightEyes', "there will never be a wellEel"],
    ["blackWell", "a creature of its own, a person in the cast", "gives nightEyes", 'creature neighbor like dwarf { looks "a dwarf of salt" }  gives nightEyes', "neighbor is a creature here, and a person in the cast"],
    ["blackWell", "a creature given", /gives nightEyes .*/, 'creature nightEyes like gar { looks "an eel" }', "nightEyes is a creature: nobody can give one"],
    ["blackWell", "a choice between a gift that wears off and nothing", /for good(?=, picture)/, "for 60s", "changes nothing that lasts"],
    ["blackWell", "a choice made twice", '{ done "You drank from the black well." }', '{ journal "Go back to the hermit." compass hermit hermit "Again?" > "Yes." { drink = refused } }', "made a second time"],
    ["shield", "too much talk in a scene", "guard faces you", 'guard "Listen."\n      guard "I mean it."', "3 lines in one scene"],
    ["shield", "too many steps in a scene", "guard faces you", "guard faces you\n      guard points at shield\n      guard faces you\n      guard points at shield", "6 steps in one scene"],
    ["shield", "an act nobody can do", "guard faces you", "guard dances", 'no one can "dances"'],
    ["shield", "a thing that acts", "guard walks to you", "shield walks to you", "can't act in a scene"],
    ["shield", "a dead man acting", '  when guard dead { fail "The guard is dead." }\n', "", "the guard is dead, and can't be in this scene"],
    ["shield", "a lesson that can't be finished", HANDS, "    scene again { guard swings at you harmless }\n", "dead end"],
    ["bori", "a name written out", "{bori} is dead.", "Bori is dead.", '"Bori" is written out'],
    ["bori", "someone who speaks, and could die", /^ {2}(world bori:.*|when bori dead.*)\n/gm, "", "bori speaks, and the quest never says what happens if bori dies"],
    ["bori", "a state the game can't tell", "world beast: alive -> dead", "world beast: alive -> dead | asleep", "the game can't say whether a creature is alive or dead or asleep"],
    ["bori", "a thing spoken of before it's known", "{beast!} that killed my", "{beast} that killed my", "speaks of the beast before the player has heard of it"],
    ["bori", "the same, said plainly", "I want it dead. I'll pay 20 salt.", "I want it dead. Take the bow.", "speaks of the bow before the player has heard of it"],
    ["bori", "a Journal line with no compass", '    compass bori\n    greet\n    bori "Is it dead?"\n    > "It\'s dead."', '    greet\n    bori "Is it dead?"\n    > "It\'s dead."', "a Journal line with no compass"],
    ["bori", "a reply that's too long", '"I\'ll use my own."', '"No, I would rather use my own."', "over 6"],
    ["bori", "a rule that can never happen", "when deal hired, beast dead, kill byBow", "when deal hired, beast dead, kill byBow, bow unoffered", "this rule can never happen"],
    ["boriRare", "a case that isn't rare, left to revisit", /^ {2}when deal hired, beast dead \{[\s\S]*?^ {2}\}\n/m, "", "not written, and it isn't rare"],
    ["dontLook", "a marker that spoils the mystery", "compass none", "compass writer", "the compass points at the writer, whom the player hasn't heard of"],
    ["dontLook", "the note paying", "{ read note; deal = seeking }", "{ read note; pay 5; deal = seeking }", "nobody is here to pay"],
    ["dontLook", "no hook and no breadcrumb", /^ {4}breadcrumb note[\s\S]*?\}\n/m, "", "the player finds this only by asking"],
    ["gold", "an act the game doesn't have", "on mine goldOre", "on polish goldOre", 'the game has no act "polish"'],
    ["gold", "a kind of thing the game doesn't have", "on mine goldOre", "on mine moonOre", '"moonOre" is nobody in the cast'],
    ["gold", "a full count with no rule for it", /^ {2}when deal hired, dug full \{[\s\S]*?^ {2}\}\n/m, "", "not handled"],
    ["gold", "an \"on\" that can never happen", "{ dug + 1 }", "{ dug + 1 }\n    on mine goldOre { deal = paid }\n    on mine goldOre { deal = declined }", 'this "on" can never happen'],
    // What can't be read at all
    ["bori", "no end to the words", '"Bori is dead."'.replace("Bori", "{bori}"), '"{bori} is dead.', "line 35: words in quotes that never end"],
    ["bori", "a } missing", '    > "Not now."\n  }\n', '    > "Not now."\n', "a } is missing above it"],
    ["bori", "someone who isn't in the cast", "compass beast\n    bori \"Use", "compass wolf\n    bori \"Use", '"wolf" isn\'t in the cast'],
    ["bori", "a fact there isn't", "when deal paid", "when debt paid", 'no fact "debt"'],
    ["bori", "a thing that talks", 'bori "Is it dead yet?"', 'note "Is it dead yet?"', "the note is a thing, so it can't talk"],
    ["bori", "a name that's a word of the language", "guard:    person", "hook:     person", '"hook" is a word of the language'],
    ["bori", "a note with no words on it", /^ {2}text note.*\n/m, "", "the note has no text"],
    ["blackWell", "a gift, and no abilities", /^ {2}abilities \{[\s\S]*?^ {2}\}\n/m, "", '"nightEyes" isn\'t in the cast, and there are no abilities { }'],
    ["blackWell", "abilities twice", "  world hermit", "  abilities { }\n  world hermit", "a second abilities { }"],
    ["blackWell", "abilities that never end", /for good, picture goldenOwl \{(.*)\} \}\n {2}\}/, "for good, picture goldenOwl {$1 }\n  }", "a } is missing"],
    ["blackWell", "the old way, a number of the player's", "give nightEyes", "you darkSight + 4", 'no act "you"'],
    ["bori", "a kind of tempter there isn't", "tempter revenge", "tempter rage", '"rage" isn\'t a kind of tempter'],
];
