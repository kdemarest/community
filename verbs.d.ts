// community's verbs, for the author. Generated from verbs.js by node tools/verbs.js: don't edit.
// Every way to read or change the world is one of these. Queries read and change nothing; actions
// change the world, and each is recorded.
// Call them on the world handle w: w.give('jagna', 'player', 'foundersLamp'). A refused call throws
// VerbRefused with the reason, and changes nothing.

/** A person's id, such as "jagna", "player" or "Dawson.child.Q". The dead keep theirs. */
type PersonId = string;
/** A thing's id, such as "foundersLamp": anything that can be carried, given or dropped. */
type ThingId = string;
/** A place's id: a venue ("garden.4"), a home ("Waller-21") or a spot within one ("innBedroom"). */
type PlaceId = string;
/** A culture of the world's id, such as "saltmeadow", or a faction's whose culture is written (canonWorld.js, cultures and factions). */
type CultureId = string;
/** A kind of vox's entities, such as "goblin archer" or "man" (vox/js/entities.js, Natures): what someone is, body and all. Only a kind of one of the world's peoples has a mind yet. */
type EntityKind = string;
/** A quest's id, such as "theKeepersSecret". */
type QuestId = string;
/** An Area's id: a settlement's ("ebbingMereSettlement"), one of the world's places ("ebbingMere"), or a quest's new Area ("area8a"). */
type AreaId = string;
/** The id of something the world has promised (its register, Staging.md): a quest's thing, person or group, such as "t2a", staged or made real. */
type PromisedId = string;
/** A Legacy's id, such as "airMage" (Canon.legacies). */
type LegacyId = string;
/** An item kind's id, such as "crowbar": the specific thing, whose use is its broad class (itemKinds.json; vox holds the master table). */
type ItemKindId = string;
/** A job's id, as the sim knows jobs (dataAspect.js), such as "fisher" or "miner". */
type JobId = string;
/** A guild's id, from the world's canon (its guilds). */
type GuildId = string;
type Relation = 'self' | 'spouse' | 'mother' | 'father' | 'child' | 'twin' | 'sibling' | 'household' | 'coworker';
type GameTime = { day: number, hour: number, minute: number };
type QuestState = { stage: number | null, status: 'waiting' | 'running' | 'complete' | 'failed' };
type Gender = 'male' | 'female';
type Skill = 'unskilled' | 'skilled' | 'excellent' | 'epic';
type Mood = { mood: number, word: 'miserable' | 'unhappy' | 'uneasy' | 'content' | 'happy' | 'cheerful', needs: { food: number, rest: number, joy: number } };
type Area = { id: AreaId, name: string, kind: string, from: AreaId | null, layer: string | null, shows: string | null, light: string | null, settlement: { culture: string, kind: string, population: number, fortune: string } | null, off: AreaId[], largo: { kind: string, words: string, letsOnto: string[] } | null };
type Staged = ({ uid: PromisedId, type: 'person', parent: AreaId, at: PlaceId | null, on: string | null, name: string | null, who: string, kind: string | null, newKind: null, people: string | null, difficulty: 'easy' | 'fair' | 'hard' | 'deadly' | null } | { uid: PromisedId, type: 'group', parent: AreaId, name: string, who: string, kind: string, newKind: null, people: string | null, difficulty: 'easy' | 'fair' | 'hard' | 'deadly', many: boolean } | { uid: PromisedId, type: 'thing', parent: AreaId | PromisedId, at: PlaceId | null, by: string | null, on: string | null, name: string, kind: string | null, words: string | null })[];
type Resident = { id: PersonId, name: string, kind: string | null, people: string | null, job: string, works: string | null, household: string | null, at: PlaceId | null, on: string | null }[];
type Place = { id: PlaceId, kind: string, household: string | null, in: PlaceId | null, by: PlaceId | null, words: string | null }[];
type Report = { word: 'kill' | 'make' | 'destroy', by: Told | null, on: Told, with: Told | null, how: string | null, n: number, area: AreaId | null, time: { day: number, hour: number }, left: number | null };
type Told = { id: string | number | null, uid: PersonId | ThingId | PromisedId | null, kind: string | null, name: string };
type Doing = { activity: 'sleep' | 'rise' | 'eat' | 'work' | 'shop' | 'visit' | 'drink' | 'rest' | 'play' | 'school' | 'pray' | 'beg' | 'perform' | 'errand' | 'idle', at: string | null, until: number | null };

interface World {

    // ---- Queries: read the world, change nothing ----

    /**
     * Whether a person carries a thing. A thing a quest makes (its makes) and hasn't made yet is carried by no one.
     * @example w.has('player', 'foundersLamp')
     */
    has(who: PersonId, thing: ThingId): boolean;

    /**
     * How much salt a person carries, in whole measures (salt is money; the town names its measure: measure).
     * @example w.salt('player') >= 10
     */
    salt(who: PersonId): number;

    /**
     * Whether a person or thing is in a place, or in an Area (a carried thing is where its holder is; one gone for good is nowhere).
     * @example w.isAt('jagna', 'innBedroom') || w.isAt('player', 'area8a')
     */
    isAt(who: PersonId | ThingId, place: PlaceId | AreaId): boolean;

    /**
     * The place a person or thing is at: the smallest one around them (a spot, a room, a building); out in the open, the id of the Area they are in.
     * Refused when: the thing is gone for good.
     * @example w.whereIs('jarosz')
     */
    whereIs(who: PersonId | ThingId): PlaceId | AreaId;

    /**
     * Whether two are close enough to hand something over, open it, or talk: in the same building of the same Area, or both out in the open of it. Giving, paying, taking, opening, closing, persuading and talking all need it.
     * Refused when: either is a thing gone for good.
     * @example w.inReach('player', 'jagna')
     */
    inReach(who: PersonId | ThingId, other: PersonId | ThingId): boolean;

    /**
     * Whether a person is alive.
     * @example w.isAlive('lutobor')
     */
    isAlive(who: PersonId): boolean;

    /**
     * What a person is doing now, and where: by their daily routine (until is the hour it ends), or an errand they were sent on with goTo (until is null: until resume()). On an errand, someone breaks off to eat or sleep when a need runs low (activity eat or sleep, until null), then goes back. at is a place's id, or the person or thing they walk to; null when not yet known.
     * Refused when: who is dead.
     * @example w.doing('jarosz')
     */
    doing(who: PersonId): Doing;

    /**
     * How a person feels: their mood (0 to 100, 50 is even) in a word, and their needs (each 0, empty, to 100, full). Thoughts move the mood; low needs bring bad ones.
     * Refused when: who is dead.
     * @example w.mood('jarosz').word === 'miserable'
     */
    mood(who: PersonId): Mood;

    /**
     * A person's job, in words: "farmer", "farm hand", "priest"; a minor's is "baby" (under 2), "toddler" (2 and 3), "child" (to 12) or "teen".
     * @example w.job('jagna') === 'farm hand'
     */
    job(who: PersonId): string;

    /**
     * An amount of salt, as it is said: "1 salt", "10 salt". Use it in any line that names a price.
     * @example w.measure(10)
     */
    measure(amount: number): string;

    /**
     * A person's full name, as people say it: "Jagna Waller".
     * @example w.name('jagna')
     */
    name(who: PersonId): string;

    /**
     * A person's age in years.
     * @example w.age('jagna') >= 18
     */
    age(who: PersonId): number;

    /**
     * A person's gender.
     * @example w.gender('jagna') === 'female'
     */
    gender(who: PersonId): Gender;

    /**
     * How good a person is at their job.
     * Refused when: who is a child, or has no trade.
     * @example w.skill('dobromir') === 'excellent'
     */
    skill(who: PersonId): Skill;

    /**
     * Whether a door, chest or the like is open.
     * Refused when: the thing doesn't open.
     * @example w.isOpen('jagnasRoomDoor')
     */
    isOpen(thing: ThingId): boolean;

    /**
     * Where a quest stands: its stage (null until it starts) and whether it is waiting to start, running, complete or failed.
     * @example w.quest('aRingInTheWrongPocket').status === 'complete'
     */
    quest(quest: QuestId): QuestState;

    /**
     * What `other` is to `who`: "mother" means other is who's mother. Family first, then the home and the workplace they share; null for none.
     * @example w.relation('player', 'jagna')
     */
    relation(who: PersonId, other: PersonId): Relation | null;

    /**
     * How who feels about other, from -100 (hatred) to 100 (love); 0 when they have no feelings about them.
     * @example w.feeling('jagna', 'jarosz') < 0
     */
    feeling(who: PersonId, other: PersonId): number;

    /**
     * How someone or something stands: a person or a group 'killed' (dead, however they died), 'subdued' (beaten, and at the traveller's mercy) or null (neither); a thing 'destroyed' (gone for good) or null. Met, or only promised yet.
     * @example w.fate('f3aevil') !== null
     */
    fate(who: PersonId | ThingId | PromisedId): 'killed' | 'subdued' | 'destroyed' | null;

    /**
     * Who belongs to a guild.
     * @example w.members('openHandsLodge').includes('player')
     */
    members(guild: GuildId): PersonId[];

    /**
     * Who holds an office of the town now, or null when no one does.
     * @example w.officeHolder('headman') === 'player'
     */
    officeHolder(office: string): PersonId | null;

    /**
     * The game's day (from 0) and time of day.
     * @example w.time().hour >= 20
     */
    time(): GameTime;

    /**
     * The manual: help() lists its topics, help('verbs') every verb, help('give') one verb in full.
     * Refused when: there is no such topic.
     * @example w.help('give')
     */
    help(topic?: string): string;

    /**
     * The level of one of the traveller's Legacies: 0 when they haven't it, else 1 and up.
     * @example w.legacyLevel('player', 'airMage') >= 1
     */
    legacyLevel(who: PersonId, legacy: LegacyId): number;

    // ---- Actions: change the world, each one recorded ----

    /**
     * Hand a thing you carry to someone.
     * Refused when: either is dead; from and to are the same person; from doesn't carry the thing; a quest still needs the thing (world.qdl); to is out of from's reach (inReach).
     * @example w.give('jagna', 'player', 'foundersLamp')
     */
    give(from: PersonId, to: PersonId, thing: ThingId): void;

    /**
     * Give someone salt (money).
     * Refused when: either is dead; from and to are the same person; from carries less salt than the amount; a quest is under way in which from pays the traveller, and this is talk, and no trade (world.qdl); to is out of from's reach (inReach).
     * @example w.pay('player', 'jagna', 10)
     */
    pay(from: PersonId, to: PersonId, amount: number): void;

    /**
     * Pick up a thing no one carries.
     * Refused when: who is dead; someone carries the thing (to get it from them, they give it); the thing is a fixture (its item kind isn't carried); the thing is out of reach (inReach).
     * @example w.take('player', 'dobromirRing')
     */
    take(who: PersonId, thing: ThingId): void;

    /**
     * Put down a thing you carry, where you stand.
     * Refused when: who is dead; who doesn't carry the thing; a quest still needs the thing (world.qdl).
     * @example w.drop('player', 'foundersLamp')
     */
    drop(who: PersonId, thing: ThingId): void;

    /**
     * Walk to a place, a person or a thing, and stay there, instead of the daily routine, until resume(). A person is followed as they walk; so is a carried thing's holder.
     * Refused when: who is dead; who is the player, and the caller isn't (the player moves themselves); to is who; to is dead; to is in another Area (only the traveller journeys).
     * @example w.goTo('jagna', 'innBedroom')
     */
    goTo(who: PersonId, to: PlaceId | PersonId | ThingId): void;

    /**
     * Go back to the daily routine after goTo() or follow(); one following the traveller beyond their settlement goes home.
     * Refused when: who is dead; who is already following their routine.
     * @example w.resume('jagna')
     */
    resume(who: PersonId): void;

    /**
     * Open a door, chest or the like.
     * Refused when: who is dead; the thing doesn't open; it is open already; the thing is out of reach (inReach).
     * @example w.open('player', 'jagnasRoomDoor')
     */
    open(who: PersonId, thing: ThingId): void;

    /**
     * Close a door, chest or the like.
     * Refused when: who is dead; the thing doesn't close; it is closed already; the thing is out of reach (inReach).
     * @example w.close('player', 'jagnasRoomDoor')
     */
    close(who: PersonId, thing: ThingId): void;

    /**
     * Try to talk someone round: the sim rolls, and returns whether it worked. It works (100 - difficulty + standing) times in 100, where standing is how the target stands toward the player (influence.js: their feeling, and a word from those they trust); others persuade at (100 - difficulty). A player who fails is after the target from then on (an aim).
     * Refused when: either is dead; who and target are the same person; target is out of who's reach (inReach).
     * @example w.persuade('player', 'jarosz', 50)
     */
    persuade(who: PersonId, target: PersonId, difficulty: number): boolean;

    /**
     * Go along with the traveller: where they travel, who goes too, until resume().
     * Refused when: either is dead; leader isn't the traveller (only the traveller is followed, for now); who is the traveller; who isn't of the home settlement (for now); who already follows them; leader is out of who's reach (inReach).
     * @example w.follow('jagna', 'player')
     */
    follow(who: PersonId, leader: PersonId): void;

    /**
     * The traveller hires a hireling, an adventurer for hire with their Legacy: its price (Hirelings.price, 1 salt), and they follow the traveller until dismissed. A visiting one becomes one of the home settlement's own hirelings from then on.
     * Refused when: either is dead; by isn't the traveller (only the traveller hires); who is no hireling; who is hired already; by carries less than the price; who is out of by's reach (inReach).
     * @example w.hire('player', 'jagna')
     */
    hire(by: PersonId, who: PersonId): void;

    /**
     * The traveller dismisses a hireling they hired: they stop following and go back to their settlement and their day, for hire again.
     * Refused when: either is dead; by isn't the traveller; who isn't a hireling the traveller hired.
     * @example w.dismiss('player', 'jagna')
     */
    dismiss(by: PersonId, who: PersonId): void;

    /**
     * Let time pass, in hours: the traveller waits, and the world goes on.
     * Refused when: an actor other than the traveller (only the traveller makes time pass).
     * @example w.wait(2)
     */
    wait(hours: number): void;

    /**
     * The traveller goes to an Area, and those following them go too. The journey takes hours (2 within a largo, 8 to another), unless the game walked it (its clock says the hours). A settlement there is built when first come to.
     * Refused when: who is dead; who isn't the traveller (others follow them); who is there already; the settlement there isn't built and its culture has no kit yet (tools/kit.js needKit writes it).
     * @example w.travel('player', 'area8a')
     */
    travel(who: PersonId, to: AreaId): void;

    /**
     * Fight a person or a group in your Area; outcome says how it ends (chosen, until the game has combat). Killed, a person is dead (raise() brings them back). Subdued, they are at your mercy from then on: to talk with, or kill (fate says which).
     * Refused when: either is dead; who is the target; the target is out of who's reach (inReach; a group, in another Area); the target is subdued already, and the outcome isn't kill; who is subdued; kill, and the target is plot: a quest needs them (World.plot).
     * @example w.fight('player', 'jarosz', 'subdue')
     */
    fight(who: PersonId, target: PersonId | PromisedId, outcome: 'kill' | 'subdue' | 'flee' | 'lose'): void;

    /**
     * Bring someone dead back to life, with their household, work, kin and mind (Ken, 12 Dec 2026: "we might raise them at any moment!").
     * Refused when: who isn't dead.
     * @example w.raise('jarosz')
     */
    raise(who: PersonId): void;

    /**
     * Get a thing someone has, by a way done rather than said (buy, bribe, steal, force...): it works, as chosen (Ken, 12 Dec 2026, d1). Its holder hands it over.
     * Refused when: who is dead; who has it already; no one has it (take it); a quest still needs it (world.qdl); its holder is dead; it is out of who's reach (inReach).
     * @example w.acquire('player', 't1a', 'buy')
     */
    acquire(who: PersonId, thing: ThingId, how: string): void;

    /**
     * A trade agreed: who buys something partner makes for the price (it is made), or sells with a thing they carry for it. No gift: salt and thing change hands.
     * Refused when: either is dead; who trades with themselves; neither or both of buy and sell; the buyer carries less salt than the price; who doesn't carry what they sell; a quest still needs what they sell (world.qdl); partner is out of who's reach (inReach).
     * @example w.trade('player', 'Rudó.blacksmith.w', 4, 'a crowbar')
     */
    trade(who: PersonId, partner: PersonId, price: number, buy?: string, sell?: ThingId): void;

    /**
     * Make a thing of your own work, at once, into your hands (a stand-in until making takes time at a workplace: the Activities kit). thing is its new id; name, what it is called; kind, its item kind, once judged (tools/things.js).
     * Refused when: who is dead; something already has the id.
     * @example w.craft('Rudó.blacksmith.w', 'crowbar', 'an iron crowbar')
     */
    craft(who: PersonId, thing: ThingId, name: string, kind?: ItemKindId): void;

    /**
     * Make a tome, into someone's hands: a book of one trade at a level, such as "Fisher II", a fitting reward. Given to a worker of its trade, it stands on a glowing plinth where they work, and every worker of that trade in their settlement is that many steps more skilled while it stands there. thing is its new id.
     * Refused when: holder is dead; something already has the id; no tome teaches the job (only trades that make food, gear, buildings or potions have tomes).
     * @example w.makeTome('player', 'netBook', 'fisher', 2)
     */
    makeTome(holder: PersonId, thing: ThingId, job: JobId, level: number): void;

    /**
     * Change how you feel about someone, with why: forgive (up), make peace (up), take a side (up for one, down for the other), fall out (down). by is the change, from -100 to 100.
     * Refused when: who is dead; about is who; who is the traveller (the player's feelings are their own).
     * @example w.feel('jagna', 'jarosz', 30, 'he said sorry for the fence')
     */
    feel(who: PersonId, about: PersonId, by: number, why: string): void;

    /**
     * Change your own mind: add or drop an opinion (add "topic: stance"; remove the topic, or the opinion as it stands), a goal or a limit (what you won't do), its words as they are; or your fear: overcome it (remove it), or come to fear something (one of the fears the world knows; one at most).
     * Refused when: who is dead, or the traveller; neither add nor remove; an opinion added without "topic: stance"; removing what isn't there.
     * @example w.changeMind('jagna', 'goals', 'see the Underlake', 'marry')
     */
    changeMind(who: PersonId, part: 'opinions' | 'goals' | 'limits' | 'fear', add?: string, remove?: string): void;

    /**
     * Take up a job, giving up the one you had, at the workplace for it in your settlement; your day follows the new job.
     * Refused when: who is dead, the traveller or a child; a child's job; it is their job already; their settlement has no workplace for it.
     * @example w.takeUpJob('jagna', 'fisher')
     */
    takeUpJob(who: PersonId, job: JobId): void;

    /**
     * Name someone to an office of the town: they hold it from now on, in place of whoever held it. by is who names them; how one comes to the office is the town's (its offices' how).
     * Refused when: by or who is dead; who holds it already; who is a child.
     * @example w.appoint('jagna', 'player', 'headman')
     */
    appoint(by: PersonId, who: PersonId, office: string): void;

    /**
     * Marry someone: to moves into who's home.
     * Refused when: either is dead, or the traveller (who has no home in the sim yet); either is under the marrying age; either is married (a widow or widower may marry again); they are kin; they live in different settlements.
     * @example w.marry('jagna', 'jarosz')
     */
    marry(who: PersonId, to: PersonId): void;

    /**
     * End your marriage: you are no longer married. Where each lives is theirs to change (moveIn); children keep their parents.
     * Refused when: who is dead; who isn't married (a late spouse's death ended it already).
     * @example w.separate('jagna')
     */
    separate(who: PersonId): void;

    /**
     * Take up a habit: drinking, praying, visiting kin, shopping, playing, begging. It fills the hours you took your ease.
     * Refused when: who is dead, or the traveller; they have taken it up already.
     * @example w.takeUpHabit('jagna', 'pray')
     */
    takeUpHabit(who: PersonId, habit: 'drink' | 'pray' | 'visit' | 'shop' | 'play' | 'beg'): void;

    /**
     * Give up a habit: drinking, praying, visiting kin, shopping, playing, begging. Those hours you take your ease at home instead.
     * Refused when: who is dead, or the traveller; they have given it up already.
     * @example w.giveUpHabit('jagna', 'drink')
     */
    giveUpHabit(who: PersonId, habit: 'drink' | 'pray' | 'visit' | 'shop' | 'play' | 'beg'): void;

    /**
     * Join a guild of the world: you are its member from now on.
     * Refused when: who is dead; they belong to it already.
     * @example w.joinGuild('player', 'openHandsLodge')
     */
    joinGuild(who: PersonId, guild: GuildId): void;

    /**
     * Leave a guild you belong to, or be put out of it.
     * Refused when: who is dead; they don't belong to it.
     * @example w.leaveGuild('player', 'openHandsLodge')
     */
    leaveGuild(who: PersonId, guild: GuildId): void;

    /**
     * Move into another home: come home, move in with someone, leave your family's house; or leave for another settlement, to live in a home there. One who moves to another settlement works there: their job, if it has a workplace for it, or job.
     * Refused when: who is dead, or the traveller; it is their home already; another settlement with no workplace for their job, and no job given that it has; a child moving alone to another settlement.
     * @example w.moveIn('jagna', 'Waller-21')
     */
    moveIn(who: PersonId, home: PlaceId, job?: JobId): void;

    /**
     * The traveller takes up a Legacy, at its first level.
     * Refused when: who isn't the traveller (only the traveller has Legacies, for now); they have it already.
     * @example w.gainLegacy('player', 'airMage')
     */
    gainLegacy(who: PersonId, legacy: LegacyId): void;

    /**
     * Make a new thing, carried by someone (real, or promised and not met yet), or lying in an Area, in the open of it or at a place there (at: a building of its settlement, or a spot), beside something (by: the id of a spot or a thing lying there, or words: "his smelter"), on something (on: the roof, a wall indoors...): what a quest needs that the world doesn't have. name is what it is called, when its id won't do; kind, its item kind, as the game builds it (judged: tools/things.js). It is promised, and real once the traveller is where it is (Staging.md): at once, where they are.
     * Refused when: something already has the id; neither or both of holder and area; at, by or on without an area; at a place not in the area; by a spot or thing not in the area, or one word that is no id there; the holder is dead; a quest makes a thing its makes doesn't list.
     * @example w.make('smokedEel', 'Dawson.child.Q')
     */
    make(thing: ThingId, holder?: PersonId, name?: string, area?: AreaId, kind?: ItemKindId, at?: PlaceId, by?: string, on?: 'floor' | 'wallIndoors' | 'wallOutdoors' | 'ceiling' | 'roof'): void;

    /**
     * Make a spot that matters, by its id, so a quest can say a thing or someone is at it: out in the open of an Area (a plaza, a landing, a ledge over the ford), or in a place there (in: a building or another spot: the font in the chapel). words say what it is, as people would; by, the id of the building or spot it lies beside. It is there at once: a spot is part of the place, never promised.
     * Refused when: something already has the id; in or by a place not in the Area.
     * @example w.makeSpot('archersLedge', 'area5a', 'a ledge high over the ford, reached by a crack in the wall')
     */
    makeSpot(spot: PlaceId, area: AreaId, words: string, in_?: PlaceId, by?: PlaceId): void;

    /**
     * Move something promised to another holder, or to an Area: a change of its parent (Staging.md). A thing staged or real moves to someone or to an Area, and is made real if that is where the traveller is; a staged person or group moves to an Area.
     * Refused when: neither or both of holder and area; what is an Area; a holder for what isn't a thing; a holder for a fixture; the holder is dead; what is a real person (they go by their own life) or a real group (vox's); a staged person into the traveller's Area (making a person real isn't built yet).
     * @example w.move('t2a', 'player')
     */
    move(what: PromisedId, holder?: PersonId, area?: AreaId): void;

    /**
     * Bring someone new into the world, who isn't in it yet, of a culture of the world and from a place where it lives: in the home settlement, a visitor lodging at the tavern or the field; in another settlement, one come to stay; where no one lives, someone met there (a goblin archer at a ford). who is what they are, as people would know them; entity what they are as vox shows them (a goblin archer: of the goblins, so of a goblin culture); secret what they hide; hold the quest card whose quest keeps them there while it lasts. Where no one lives, place is the spot they wait at and on what they are on (a creature on the ceiling); in a settlement, where they are comes from their day.
     * Refused when: someone already has the id; a child's is no job; an entity kind with no mind yet (not of a people); a culture not of the entity's people; a people living only in factions, none with its culture written (tools/faction.js); no place of the world is home to the culture or people; in a settlement, nowhere to sleep (no tavern, no field); place or on in a settlement; a place not in the Area.
     * @example w.makePerson('ambrus', 'a grave-fence from the Stair Camps', 'area5a', 'trader')
     */
    makePerson(person: PersonId, who: string, at: AreaId, job?: JobId, entity?: EntityKind, culture?: CultureId, secret?: string, hold?: number, place?: PlaceId, on?: 'floor' | 'wallIndoors' | 'wallOutdoors' | 'ceiling' | 'roof'): void;

    /**
     * Move a quest on to a stage. Stages stick: a quest never goes back.
     * Refused when: the quest isn't running; it has no such stage; it is at or past that stage; the stage's when doesn't hold; an actor sets only the stages that list one of its aliases in setBy.
     * @example w.setStage('theKeepersSecret', 10)
     */
    setStage(quest: QuestId, stage: number): void;

    /**
     * Say something aloud, to someone or to whoever hears.
     * Refused when: who or to is dead; to is who.
     * @example w.say('jagna', 'Welcome to the Pod Stropnikiem.', 'player')
     */
    say(who: PersonId, text: string, to?: PersonId): void;
}

declare const w: World;

// ---- Quests ----
// A quest is a JS object in Quest.Data, shaped like Skyrim's. Stages stick: each moment, a running
// quest jumps to the highest stage above its own whose when holds, and it never goes back. So a stage
// is a fact about the world ("the player has the ring"), and anyone may bring it about at any time.
// Write each when so that it holds only once the quest has truly got there: if it could hold earlier
// too, add q.stage >= n or q.reached(n). Functions get w (the verbs) and q (this quest).

/** Your quest, as its functions see it: each alias's id by name, and where the quest stands. */
interface QuestView {
    /** Each alias's id, by the alias's name: q.giver. */
    [alias: string]: any;
    id: QuestId;
    /** The current stage. */
    stage: number;
    /** Outside a topic, no one. */
    speaker: PersonId | null;
    /** Whether the quest has been at this stage. */
    reached(stage: number): boolean;
    /** Game minutes since the quest reached this stage (throws if it hasn't). */
    minutesSince(stage: number): number;
}
/** In a topic, q also says who the player is talking with. */
interface TopicView extends QuestView {
    speaker: PersonId;
}
/** A condition only asks (has, isAt, quest...); an action in one throws. */
type Condition = (w: World, q: QuestView) => boolean;
type Effect = (w: World, q: QuestView) => void;
type Text = string | ((w: World, q: QuestView) => string);
type TopicCondition = (w: World, q: TopicView) => boolean;
type TopicEffect = (w: World, q: TopicView) => void;
type TopicText = string | ((w: World, q: TopicView) => string);
/** A line: text, said by the topic's person; or said by the player or another alias. */
type Line = string | { who: 'player' | string; text: string };
/** Whether an id fits an alias: q holds the aliases filled before this one. */
type AliasTest = (w: World, id: string, q: QuestView) => boolean;

interface Stage {
    /** The stage is reached by itself as soon as this holds (and the quest is below it). */
    when?: Condition;
    /** What happens as the stage is reached. */
    do?: Effect;
    /** A line for the player's journal, kept. */
    log?: Text;
    /** What the player should do now; shown until the next stage with an objective. */
    objective?: Text;
    /** The alias the map marks for the objective. */
    marker?: string;
    /** Reaching this stage completes the quest. */
    complete?: true;
    /** Reaching this stage fails the quest. Give it a high number, so it wins the jump. */
    fail?: true;
    /** The aliases whose minds may set this stage in conversation (setStage), when its when holds. */
    setBy?: string[];
}

/**
 * Something a person says about the quest. A choice (player) is offered to the player; a greet is said
 * when the player starts talking; a goodbye when they leave; a topic with none of these is a reply,
 * reached by another topic's then. Its lines are said, then do runs, then stage is set (if the quest
 * hasn't passed it), then then, next or end decides what comes after: next's choices, or the
 * person's other choices again.
 */
interface Topic {
    /** The alias who says it, or 'anyone' (every person: small talk). */
    who: string;
    /** The stages at which it is offered. Left out: while the quest runs. */
    at?: number | number[];
    /** What the player says to choose it. */
    player?: TopicText;
    greet?: true;
    goodbye?: true;
    /** Offered only while this holds. */
    if?: TopicCondition;
    say?: Line | Line[] | ((w: World, q: TopicView) => Line | Line[]);
    do?: TopicEffect;
    /** The stage it moves the quest to. */
    stage?: number;
    /** The reply that follows at once: a topic id, or a function choosing one. */
    then?: string | ((w: World, q: TopicView) => string);
    /** The choices offered right after it, instead of the person's others. Topics named in a next are offered only there. */
    next?: string[];
    /** Said only once. */
    once?: true;
    /** The person ends the conversation after it. */
    end?: true;
}

/** What the player does that is fun (happenings.js, Happen.activities). */
type QuestActivity = 'explore' | 'find' | 'fight' | 'sneak' | 'solve' | 'persuade' | 'trade' | 'carry' | 'protect' | 'heal' | 'make' | 'gather' | 'learn' | 'standing' | 'choose';

interface Quest {
    title: string;
    /** For the people in it and for the author: what it is about, in a sentence or two. */
    summary?: string;
    /** What it asks of the player (scored by the rubric, rubric.js). Every quest that isn't endless names them. */
    activities?: QuestActivity[];
    /** It starts when this holds and its aliases fill. Left out: at once. */
    start?: (w: World) => boolean;
    /** It starts again after it ends. */
    repeat?: true;
    /** It never ends: talk that is always there (small talk). */
    endless?: true;
    /** The ids of the things it makes with w.make, which must be listed here. Until made, w.has says no one carries them. */
    makes?: ThingId[];
    /** The aliases of the people it helps: when it completes, they like the player better (influence.js). */
    grateful?: string[];
    /** The cast: a fixed id, or a test that picks one when the quest starts. A list of tests is tried in order. */
    aliases?: { [name: string]: string | { person: AliasTest | AliasTest[] } | { thing: AliasTest | AliasTest[] } | { place: AliasTest | AliasTest[] } };
    /** By number. Stage 0, the start, may be left out. */
    stages: { [stage: number]: Stage };
    topics?: { [id: string]: Topic };
}

declare const Quest: { Data: { [id: string]: Quest } };

/** A daily routine is a list of packages, as Skyrim's AI packages. For each hour, the first package that covers it and whose conditions hold wins: exceptions go on top. Every hour needs a package with no condition. */
type Activity = 'sleep' | 'rise' | 'eat' | 'work' | 'shop' | 'visit' | 'drink' | 'rest' | 'play' | 'school' | 'pray' | 'beg' | 'perform' | 'errand';
/** Where: a kind of place, found for each person (their home, their work, the tavern nearest home...). A town without one leaves them at home. */
type PlaceKind = 'home' | 'work' | 'eatery' | 'tavern' | 'shop' | 'temple' | 'school' | 'entertainment' | 'host' | 'kin';
type RoutineCondition = 'restDay' | 'restDayOff' | 'nightWatch';
interface Package {
    /** Whole hours, 0 to 24. to before from runs past midnight: from 22 to 6. */
    from: number;
    to: number;
    do: Activity;
    /** One kind, or several with weights ({ home: 2, tavern: 1 }), picked each time the package begins. Left out: the activity's own place. */
    at?: PlaceKind | { [kind in PlaceKind]?: number };
    /** The package counts only while the condition holds (if), or doesn't (unless). */
    if?: RoutineCondition;
    unless?: RoutineCondition;
}
declare const Routine: { Data: { [id: string]: Package[] }, forJob: { [job: string]: string } };
