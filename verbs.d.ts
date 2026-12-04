// community's verbs, for the author. Generated from verbs.js by node tools/verbs.js: don't edit.
// Every way to read or change the world is one of these. Queries read and change nothing; actions
// change the world, and each is recorded.
// Call them on the world handle w: w.give('delphine', 'player', 'hornOfJurgen'). A refused call throws
// VerbRefused with the reason, and changes nothing.

/** A person's id, such as "delphine", "player" or "Dawson.child.Q". The dead keep theirs. */
type PersonId = string;
/** A thing's id, such as "hornOfJurgen": anything that can be carried, given or dropped. */
type ThingId = string;
/** A place's id: a venue ("garden.4"), a home ("Waller-21") or a spot within one ("bedroomSleepingGiantInn"). */
type PlaceId = string;
type Relation = 'self' | 'spouse' | 'mother' | 'father' | 'child' | 'twin' | 'sibling' | 'household' | 'coworker';
type GameTime = { day: number, hour: number, minute: number };

interface World {

    // ---- Queries: read the world, change nothing ----

    /**
     * Whether a person carries a thing.
     * @example w.has('player', 'hornOfJurgen')
     */
    has(who: PersonId, thing: ThingId): boolean;

    /**
     * How many gold coins a person carries.
     * @example w.gold('player') >= 10
     */
    gold(who: PersonId): number;

    /**
     * Whether a person or thing is in a place (a carried thing is where its holder is).
     * @example w.isAt('delphine', 'bedroomSleepingGiantInn')
     */
    isAt(who: PersonId | ThingId, place: PlaceId): boolean;

    /**
     * The place a person or thing is in: the smallest one around them, or null when outdoors.
     * @example w.whereIs('brynjolf')
     */
    whereIs(who: PersonId | ThingId): PlaceId | null;

    /**
     * Whether a person is alive.
     * @example w.isAlive('esbern')
     */
    isAlive(who: PersonId): boolean;

    /**
     * A person's job, such as "farmer", "priest" or "child".
     * @example w.job('delphine') === 'bartender'
     */
    job(who: PersonId): string;

    /**
     * What `other` is to `who`: "mother" means other is who's mother. Family first, then the home and the workplace they share; null for none.
     * @example w.relation('player', 'delphine')
     */
    relation(who: PersonId, other: PersonId): Relation | null;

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

    // ---- Actions: change the world, each one recorded ----

    /**
     * Hand a thing you carry to someone.
     * Refused when: either is dead; from and to are the same person; from doesn't carry the thing.
     * @example w.give('delphine', 'player', 'hornOfJurgen')
     */
    give(from: PersonId, to: PersonId, thing: ThingId): void;

    /**
     * Give someone gold coins.
     * Refused when: either is dead; from and to are the same person; from has fewer coins than the amount.
     * @example w.pay('player', 'delphine', 10)
     */
    pay(from: PersonId, to: PersonId, amount: number): void;

    /**
     * Pick up a thing no one carries.
     * Refused when: who is dead; someone carries the thing (to get it from them, they give it).
     * @example w.take('player', 'madesiRing')
     */
    take(who: PersonId, thing: ThingId): void;

    /**
     * Put down a thing you carry, where you stand.
     * Refused when: who is dead; who doesn't carry the thing.
     * @example w.drop('player', 'hornOfJurgen')
     */
    drop(who: PersonId, thing: ThingId): void;

    /**
     * Walk to a place and stay there, instead of the daily routine, until resume().
     * Refused when: who is dead; who is the player (the player moves themselves).
     * @example w.goTo('delphine', 'bedroomSleepingGiantInn')
     */
    goTo(who: PersonId, place: PlaceId): void;

    /**
     * Go back to the daily routine after goTo().
     * Refused when: who is dead; who is already following their routine.
     * @example w.resume('delphine')
     */
    resume(who: PersonId): void;

    /**
     * Say something aloud, to someone or to whoever hears.
     * Refused when: who or to is dead; to is who.
     * @example w.say('delphine', 'Welcome to the Sleeping Giant.', 'player')
     */
    say(who: PersonId, text: string, to?: PersonId): void;
}

declare const w: World;
