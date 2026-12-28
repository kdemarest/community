// The words vox's tables don't have, row by row, for tools/gameCatalog.js, which writes "Game Catalog.md": what kind of creature, room or thing
// each is, to whoever writes a quest. What a table says (health, what draws it, what it does) isn't said here again: the page takes it from vox.
// Each table's order is the page's, so a row's number stays as it is: a new one goes at the end of its group. A row vox has and this hasn't, or the
// other way round, stops the tool, naming it. A * at the end of a word's line: what it says isn't in the game yet (the page's °).

// By group, each vox's own kind (js/creatureKinds.js): what makes it itself.
const creatures = {
    "People who fight": {
        goblin: "Short, squat, vicious. Comes in bands.",
        "goblin archer": "A goblin by another name: it has no bow yet, and fights hand to hand.",
        "kobold miner": "Tall, thin, snouted. Digs other people's mines.",
        "kobold foreman": "Leads the kobolds. Waits in the last room of the deep halls.",
        cultist: "Up to something in a sewer, and keeps to itself.",
        smuggler: "Has a den, goods, and something to hide.",
        cutthroat: "A hired knife who hears well."
    },
    "The dead": {
        skeleton: "Lies as a heap of bones, and rises when someone comes too near.",
        "skeleton warrior": "Helmeted, and gives no warning.",
        "skeleton archer": "Sees farther than the others. It has no bow yet.",
        ghoul: "Blind, hungry, and guards its bones.",
        ghost: "Drifts through what stops the living, except water.",
        wraith: "A red ghost that sees farther.",
        "drowned one": "Waits in deep water to pull someone under.",
        "drowned priest": "A drowned one that was somebody. Harder to kill.",
        "barrow lord": "A tall helmeted skeleton, once a great man. Waits in a crypt's tomb."
    },
    Beasts: {
        "giant rat": "A shy thief of food.",
        "rat swarm": "Red, and many at once.",
        "rat king": "A rat three times the size. Waits in a sewer's lair.",
        "cave spider": "Lies in wait four blocks up a wall.",
        "cave bear": "Huge, sleepy, always hungry. The strongest thing in a cave.",
        "giant bat": "Nearly blind, and hears everything.",
        "pale bat": "Big and white. A whole flock circles high up in a flooded hall, and sends one down at a time to look.",
        "night hawk": "Brown, with white under its wings. A flock hunts a town by night and roosts on its roofs by day. It wants the chickens, and will take a person.",
        "giant frog": "Sits by the water and leaps.",
        "water snake": "Slides through shallow water after frogs and rats.",
        chicken: "The town's. Runs from anything."
    },
    "Under the water": {
        gar: "A long toothed fish that never leaves the water.",
        "cave lamprey": "Hangs from a wet ceiling like a question mark."
    },
    "Slimes, and stranger things": {
        "sewer ooze": "Glossy, blind and slow. Hangs from the ceiling, and holds whatever has stuck in it.",
        "giant slug": "Slow, dim and always eating.",
        "the thing beneath": "Something vast in a cistern's deepest water. Nobody has seen all of it.",
        myconid: "A walking mushroom that thinks a garden is its own.",
        "clockwork guardian": "A brass man still guarding a pump room, long after everyone left."
    },
    "People of the towns": {
        man: "Any human: the refugees and their children.",
        dwarf: "At home down here, and has been for ages.",
        gnome: "Small, clever and short of sleep. Looks like a little dwarf for now.",
        elf: "Lives only inside the moon. Meeting one is a once-in-a-game event."
    }
};

// Vox's stand-ins (js/flogueKinds.js): a body near its own, and what it is meant to do, which nothing in the game does yet.
const standIns = {
    "Giants and their like": {
        ogre: "slow and clumsy; throws rocks, and its slam puts out what is in PLAYER's hands",
        "ogre child": "throws rocks too",
        troll: "heals all the while; fire is its bane",
        "goblin mutant": "a goblin grown huge, quick, with an axe"
    },
    "More of the dead": {
        shade: "unseen until it strikes",
        shadow: "wraps itself in darkness",
        "ogre skeleton": "big bones, and rot in its touch",
        crawler: "half a dead man, dragging itself along"
    },
    "Things that crawl": {
        "soldier ant": "a hive with one mind",
        "ghost scorpion": "waits, and now and then isn't there",
        "deep spider": "sits still until someone is seven blocks off; its poison doesn't end",
        "deep centipede": "nearly blind; hunts by smell, and poisons",
        ambligryp: "holds on; hard to hurt",
        "red fiddler": "spits fire that goes on burning",
        "blue fiddler": "spits ice",
        "green fiddler": "spits sticky acid",
        "red scarab": "its bite leaves one weak to fire",
        "blue scarab": "its bite leaves one weak to frost",
        ethermite: "a glowing pack that can't be seen until it bites"
    },
    "More beasts and slimes": {
        dog: "a pet with a keen nose",
        mastiff: "a big dog",
        sheep: "a herd that bolts together",
        "spiny frog": "whoever hits it is pricked",
        viper: "the quickest thing there is, and it hangs back",
        "giant snail": "struck, it goes into its shell and nothing hurts it",
        "red ooze": "eats the dead, and grows"
    },
    "Made things and plants": {
        "solar centurion": "a winged guard left by the sun's people; calm until angered",
        tinnamaton: "a knee-high tin man, still as a statue until someone is near",
        brassamaton: "the same, and huge",
        arborian: "a walking tree; water heals it"
    },
    "The moon's children": {
        "lunar one": "hovers and glows; an enemy to everyone",
        "lunar reaper": "throws frost",
        "lunar moth": "small, cold and weak"
    },
    "Demons (light hurts them, and they won't cross running water)": {
        imp: "flies, hangs back, throws darts that blind",
        demon: "throws darts that slow",
        "avatar of Balgur": "the demon god's own shape; casts fire, rot and poison. Once in a game",
        daihundt: "a hound that hunts by smell and leaves no trail",
        daispine: "a horned skull bristling with spines",
        daibelade: "winged, all blades",
        daifahng: "a fanged grub",
        daicolasp: "nothing but claws",
        daimaul: "a hulk that pounds",
        daiskorsh: "always alight; water puts it out",
        daileesh: "a leech that heals by biting",
        dailectra: "a ghost of lightning that lights up the room",
        daiacrid: "spits acid, and bursts with it when it dies",
        daitox: "breathes a cloud of poison",
        daikay: "a flying skull whose bite rots",
        daitraum: "stuns",
        daishulk: "a ram-horned brute that throws one off a ledge",
        daibozle: "a ring of eyes that confuses",
        daisteria: "a face; look at it and panic",
        daiffury: "a jester's mask; its victims strike friend and foe",
        daiphant: "hunched and shaggy; slows",
        dailess: "an eye on tentacles; blinds",
        dairain: "a wraith of a snake; drains what is magic"
    }
};

// A shape of js/entityShapes.js, for a stand-in: what it looks like.
const shapes = {
    winged: "winged", upright: "like a man", squat: "squat", thin: "thin", four: "four-legged", spider: "many-legged", snake: "a snake", slug: "a slug", blob: "a blob",
    bat: "a bat", frog: "a frog", face: "a face in the air"
};

// A blow's form (js/blows.js, Attacks): how it comes, and how PLAYER sees it coming.
const blows = {
    swing: "swings slowly", leap: "crouches, then leaps", chomp: "shivers, then darts in", charge: "charges, and knocks PLAYER flat", touch: "engulfs",
    grab: "seizes and holds", lunge: "hangs still, then darts", latch: "drops onto a face and drinks", swoop: "swoops"
};
// A blow's damage type: what a stand-in's does.
const hurts = {
    cut: "cuts", chop: "chops", stab: "stabs", bash: "bashes", bite: "bites", claw: "claws", burn: "burns", corrode: "corrodes", rot: "rots", freeze: "freezes", shock: "shocks"
};
// What a kind does when it burns (js/dousing.js, OnFire).
const burning = { heedless: "Doesn't notice it is on fire.", bolt: "On fire, runs wild.", rage: "On fire, comes for whoever is there.", roll: "On fire, drops and rolls." };

// What a tactic is about that is no creature (js/tactics.js, about): the entry of the page it stands under, and that entry's words.
const tacticGroups = {
    undead: "The dead", ooze: "Oozes", demon: "Demons", construct: "Made things of metal", plant: "Walking mushrooms and trees", lunar: "The moon's children",
    creatures: "Any creature", stealth: "Not being seen or heard"
};
// Tactics that vox's stones teach, of something it hasn't built: id, and what is missing.
const tacticsNotYet = { "rat-warren": "no warrens yet" };

// Traps (js/traps.js, TrapKinds): how each looks and where it lies.
const traps = {
    "fire gout": "A plate in the floor that clicks, and a flame three blocks high. Lies before doors and at the foot of stairs.",
    "fireball shooter": "A nozzle in a wall that sees whoever comes down the hall. Sits where a hall turns.",
    "wall spear": "A six-sided button in the middle of a hall, and seven spears out of the wall. Weigh the button down and they stay out: that shuts the hall behind PLAYER."
};

// Rooms (js/purposes.js) with no words of their own there: what each is for.
const rooms = {
    vestibule: "a crypt's entrance hall", ossuary: "walls stacked with bones", guardroom: "arms, and a table for the watch", library: "shelves of books, and someone who still reads them",
    barracks: "rows of beds", shrine: "an altar on a step, for some god", treasury: "what was worth guarding", tomb: "where the one who matters lies", foyer: "a small room by the way out",
    outfall: "where a sewer's water leaves", junction: "where halls cross", sluice: "gates that hold back water", "rat nest": "chewed bedding and bones", "smugglers' den": "stolen goods and a table for cards",
    storeroom: "crates and barrels", lair: "where the worst of a sewer lives", gatehouse: "a cistern's way in", reservoir: "columns standing in dark water", "river vault": "a treasure room at the end of an underground river, with a quick way home",
    "pump room": "valve wheels, and what guards them", "filter beds": "pools that clean the water", "drowned hall": "a great hall under water", mouth: "a cave's way in", grotto: "a pool, dripping stone and glowing mushrooms",
    "mushroom garden": "a floor thick with glowing mushrooms", "bat roost": "a high room that never sleeps", camp: "bedrolls, a light, and whoever stopped here", "ore vein": "ore in the wall, and marks of tools",
    chasm: "a drop down the middle, and a way across", den: "bones and a bed of rags, where something big sleeps", adit: "a mine's way in", gallery: "a long mine tunnel",
    "tool store": "racks of tools", "ore face": "where the digging is", "winch room": "a winch over a shaft", "miners' bunks": "beds and a table", "deep working": "the lowest dig, and what it broke into"
};

// The things one carries (js/itemKinds.js), by group: what else it does, or with what, past its own brief there; "" for one whose brief says it all.
const things = {
    "To fight with": {
        club: "", "war hammer": "The hardest blow there is.", spear: "It sticks where it lands, makes a wound that bleeds, and knocks a flier down.",
        rock: "To the head, it stuns.", bow: "It can't be shot yet.*", helmet: ""
    },
    "To throw or pour": {
        "flask of naphtha": "Also taken from a trap.", "flask of pitch": "What it soaks burns longer than with naphtha.", "flask of water": "Puts out someone burning, washes off oil and salt, and can be drunk.",
        "empty flask": "", salt: "Blinds, bars and burns, as well as buys.", "bone meal": "PLAYER can draw arrows and signs with it."
    },
    "To shield with": {
        door: "Take one off its hinges with a wrench. It stops a whole blow, but the room it closed stays open.", "chest lid": "Stops half a blow, and can be held while crawling."
    },
    "To see by": {
        lantern: "", "oil lamp": "", "large oil lamp": "", candle: "", "gas lantern": "Taking it opens the pipe, and gas comes out.", torch: "", "little sun": "A small town lives by one.", "town sun": "A town lives by it.", "great sun": ""
    },
    "To work with": {
        pickaxe: "", shovel: "", hammer: "", wrench: "", crowbar: "", rope: "Nothing uses it yet. It is to be a vine PLAYER carries, to climb down or cross a gap by hand.*", "stalk plank": "Furniture breaks into planks."
    },
    "To open the way": { key: "", "iron key": "", lever: "", "drain lever": "", "gate wheel": "" },
    "To eat, trade or bait": {
        food: "Also bait.", honey: "From a comb.", "dead flesh": "Bait for a ghoul.", wax: "", gold: "", "gold ore": "", "rock salt": "A salt pan boils it into four times as much salt.", potion: "Does nothing until a quest says what it does."
    },
    "To read, remember or keep": {
        book: "", note: "", "bottled message": "", "small memorial": "", memorial: "It names the dead and the day they died.", "horse bit": "", crystal: ""
    },
    "To carry more": { backpack: "", sack: "" }
};

// The liquids (js/dataBlocks.js, isFluid): where each is, and what it's like. What each does is its own flags', on the page.
const liquids = {
    WATER: "Pools, floods, wells and rivers.",
    NAPHTHA: "Thin amber oil, in pools in caves and halls, or weeping from a crack.",
    PITCH: "Thick black oil. Under it nothing can be seen, and no light gets through.",
    LAVA: "Glows, and a flask of oil thrown at it bursts into flame. Nothing puts it in a place yet, and it doesn't burn who touches it yet.*"
};
// One liquid under several names, told once.
const sameLiquid = { SEWER_WATER: "WATER", CISTERN_WATER: "WATER", NAPHTHA_BURNING: "NAPHTHA", PITCH_BURNING: "PITCH" };

// What is dug, by what it yields and what digs it (js/blockDoes.js, digs): what that sort is called.
const digging = {
    "dirt": "Dirt", "polished stone": "Stone, ore and ice", "grimy bricks": "Brick", "sand": "Sand and gravel", "gold": "Gold in the wall", "rock salt": "Rock salt", "fine salt": "Fine salt"
};

// What lasts on someone (js/conditions.js): what it looks or feels like.
const conditions = {
    stunned: "Can't move, think or strike. PLAYER never is.", staggered: "A blow blocked leaves its owner off balance.", salted: "Only slugs and oozes.", damp: "Dripping.", oiled: "Dark, shining, and one spark from burning.",
    pitched: "Black and sticky. Unseen by eyes, and one spark from burning.", burning: "Alight, and lights others by touch.", bleeding: "Red drops. A stab does it.", rolling: "On the floor, putting the fire out.",
    blinded: "Salt in the eyes. It still hears and smells.", deafened: "Ears ringing after a blast.", clutching: "Hands over the eyes.", "rat bite": "Eat within five minutes of the bite and it never sets in. A full stomach cures it."
};

// A trap's, vent's or purpose's words that name what vox's code calls it: what we call it.
const says = [[/\blargo's\b/g, "hub's"], [/\blargo\b/g, "hub"], [/ \((js\/|community's|a placeholder)[^)]*\)/g, ""], [/\bthe Massive's hub, the masses round it\b/g, "the middle of a great hall, great blocks of rock round it"],
    [/\btimber\b/g, "stalk"], [/the main one the town's hub, its gates/g, "the main one the middle of the town, its gates"]];

// What someone may do in talk (community's talk/acts.js, the acts of the one who speaks), as said of them.
const inTalk = {
    craft: "make something of their own work on the spot", give: "hand PLAYER something they carry", pay: "pay PLAYER", fight: "attack PLAYER", feel: "forgive, make peace, take a side or fall out", changeMind: "change their mind, or get over a fear",
    takeUpJob: "take up other work", appoint: "name someone to an office that is theirs to give", marry: "marry someone", separate: "end their marriage", moveIn: "move house", takeUpHabit: "take up a habit", giveUpHabit: "give one up",
    joinGuild: "join a guild", leaveGuild: "leave it", makePerson: "bring in someone new, there and then, such as a cousin they send for"
};

// What a creature, a person or whoever holds a thing can be given more of, less of or none of (vox's Stats, by its own names).
const stats = {
    swimAsWalk: "swim as fast as it walks", sprintMore: "sprint faster", crawlAs: "crawl faster", leapMore: "leap further", jumpMore: "jump higher", leapAwry: "have some leaps go wrong",
    climbs: "climb ladders, wood, rock, masonry or anything", climbTimes: "climb faster", climbJumpTimes: "jump further along a wall", currentTimes: "feel a current less, or more", fallTimes: "fall further unhurt",
    noPush: "never be pushed back", noFloor: "never be knocked down", darkSight: "see in the dark", sightTimes: "see further, less far, or nothing", hearTimes: "hear further, less far, or nothing", waterSightTimes: "see further under water",
    sneakTimes: "be harder to see when low", stillHides: "be unseen while still", noSmell: "have no smell", noLife: "not be felt by the dead", reachMore: "reach further", throwTimes: "throw further",
    slotsMore: "carry more kinds of thing", pileTimes: "carry bigger piles", dryLight: "keep a light lit under water", hpMore: "have more health", healSooner: "start healing sooner", breathTimes: "hold a breath longer", stomachTimes: "stay fed longer",
    immune: "take no harm of a type", resists: "take half the harm of a type", weak: "take double the harm of a type", never: "never take a condition, or any illness"
};

module.exports = { creatures, standIns, shapes, blows, hurts, burning, tacticGroups, tacticsNotYet, traps, rooms, things, liquids, sameLiquid, digging, conditions, stats, inTalk, says };
