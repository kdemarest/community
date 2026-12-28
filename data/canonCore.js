Module.add('canonCore',function() {

// What every game shares that quests draw on, as data (Ken, 11 Dec 2026: "take the world as written and
// transform it into data"): the gods, the kinds of mana, the lineages and peoples, home life, and the
// dungeon kinds vox builds. Read from vox's guidance/Core Canon.md and js/story.js by Claude, by hand:
// a copy, since vox's are prose and drawing plans. Read against Core Canon.md as of dbc76c8ec057400a (tools/arch.js says when that has
// changed: read it again, and change this). Every entry has an id, unique among every id the canon has (Canon.refIndex),
// and refs: the ids of what it touches, so code can find what goes with what (axes.js, cards.js).
// kind says what sort of entry it is within its list.

let e = (id,kind,name,text,refs) => ({ id, kind, name, text, refs });

Canon.Core = {
	gods: [
		e('solarus','Elder God','Solarus, the Sun','Light, duty, hope, bravery, guarding. He made humans, and left twelve of them entombed as statues, the Twelve. He took up the earth\'s light after Ilargia\'s death. Now speared and dark, his heart is in Balgur\'s keeping. His altars still heal, and mark where a fallen hero returns.', ['solarMana','humans','theTwelve','balgur']),
		e('ilargia','Elder God','Ilargia, the Moon','Peace, kindness, love, silver, cold. She once gave the world its light. Balgur tricked Jerdh into killing her, and one shard of her heart survives, with her children inside the moon.', ['lunarMana','elves','lunars','jerdh','balgur']),
		e('balgur','Elder God','Balgur, the Burning Eye','Jealousy, anger, betrayal, imprisonment, domination, war, fire. Chained in the earth\'s core in molten iron, his power is greatest deepest: his minions grow stronger the further down one goes. His children are the demons.', ['balgurMana','demons','solarus','jerdh']),
		e('jerdh','Elder God','Jerdh, the Earth','Earth, water, stone, hiding. Balgur\'s quiet brother, the planet itself. Tricked into killing Ilargia, he chose sleep out of guilt, and wakes once in a thousand years. The seasons follow his sleep; his children stray to other gods.', ['jerdhMana','dwarves','gnomes','goblins','kobolds','ogres','trolls','ilargia','balgur']),
		e('pyutra','Incarnation','Pyutra','Rot, decay, entropy, disease and poison. She was made to enforce the Elder Pact.', ['oozes']),
		e('viviu','Incarnation','Viviu','Birth, growth, love, water. She can only create.', []),
		e('logiko','Incarnation','Logiko','Reason and law.', ['boig']),
		e('boig','Incarnation','Boig','Insanity, Logiko\'s counterweight. His minions are made of paper, and the minds he takes act against themselves.', ['paperMinions','logiko']),
		e('victri','Incarnation','Victri','War, born when Balgur was chained.', ['balgur']),
		e('lapurra','Incarnation','Lapurra','Theft.', []),
		e('morrella','Ascendant','Morrella','A mortal who rose through grief at death: the weeping goddess of tragedy, undeath and second chances. She cannot break the Pact, but she can raise the dead without their minds; the undead hunger to live again, and hunt their living kin to do it.', ['undead']),
		e('theTwelve','the Twelve','the Twelve','Twelve statues of humanity that awoke when Solarus became the earth\'s guardian, the progenitors of humans: the Family of eight and four more. Human faiths draw on them most.', ['solarus','humans','wisdom','mercy','leadership','nurture','ignorance','hope','greed','beauty','loyalty','cunning','creativity','prosperity']),
		e('wisdom','one of the Twelve','Wisdom','The grandfather of the Family.', ['theTwelve']),
		e('mercy','one of the Twelve','Mercy','The grandmother of the Family.', ['theTwelve']),
		e('leadership','one of the Twelve','Leadership','The father of the Family.', ['theTwelve']),
		e('nurture','one of the Twelve','Nurture','The mother of the Family.', ['theTwelve']),
		e('ignorance','one of the Twelve','Ignorance','The baby of the Family.', ['theTwelve']),
		e('hope','one of the Twelve','Hope','The child of the Family.', ['theTwelve']),
		e('greed','one of the Twelve','Greed','The son of the Family.', ['theTwelve']),
		e('beauty','one of the Twelve','Beauty','The daughter of the Family.', ['theTwelve']),
		e('loyalty','one of the Twelve','Loyalty','The dog.', ['theTwelve']),
		e('cunning','one of the Twelve','Cunning','The cat.', ['theTwelve']),
		e('creativity','one of the Twelve','Creativity','The uncle.', ['theTwelve']),
		e('prosperity','one of the Twelve','Prosperity','The cow.', ['theTwelve']),
		e('thirteenth','rumoured','the Thirteenth','Some say the Twelve had a thirteenth: curses, secrets, the deep of night.', ['theTwelve'])
	],
	mana: [
		e('solarMana','mana','Solarus\'s mana','Gold, liquid sunlight. It makes lush oases; solar fonts gather it and crystallize it, rarer the deeper one goes. Captured, it is a town\'s sun, and glass is needed to hold it.', ['solarus']),
		e('lunarMana','mana','Ilargia\'s mana','Blue-grey, liquid moonlight.', ['ilargia']),
		e('balgurMana','mana','Balgur\'s mana','Red flecked with black, liquid darkness. It makes fiery hellscapes; dark fonts gather it, commoner deeper, open portals, spawn monsters, and can crack open even inside a town. Crystallized solar mana stops one up.', ['balgur','demons','solarMana']),
		e('jerdhMana','mana','Jerdh\'s mana','Brown and grey.', ['jerdh']),
		e('oldMana','mana','the old gods\' lingering mana','It makes the eerie, haunted places.', [])
	],
	// kind 'people': the peoples with fixed bodies (Core Canon.md, Peoples); 'creature': the other lineages.
	lineages: [
		e('humans','people','humans','Sun Children, made by Solarus. About 1.5 tall. In the deep, refugees and their children; their old ways were surface ways: wood, livestock, grain, little iron.', ['solarus','theTwelve']),
		e('dwarves','people','dwarves','Earth Children, from Jerdh\'s will. About 1.2 tall; they resist cold, see in very low light, dig fast and swim well, and sleep in a trance, transa. Long memories of slavery run through every dwarven culture.', ['jerdh']),
		e('gnomes','people','gnomes','Earth Children. Small; four hours\' sleep, live to about 128, most need glasses by adulthood. They settle by hot vents. Once one people with the goblins, the halflings, who split over tools.', ['jerdh','goblins']),
		e('goblins','people','goblins','Earth Children. Short, grey or sallow, long noses, tall ears, big feet; they breed fast and could live to 200. The halflings who refused tools.', ['jerdh','gnomes']),
		e('kobolds','people','kobolds','Earth Children. Tall, thin and light tan, with snouts.', ['jerdh']),
		e('ogres','people','ogres','Large Earth Children.', ['jerdh']),
		e('trolls','people','trolls','Large Earth Children, who regenerate.', ['jerdh']),
		e('elves','people','elves (Ilargians)','Moon Children, living only inside the moon. Known through the Deep Ways, their ruins, legends and what comes down from the moon; seeing one is a late-game event.', ['ilargia']),
		e('lunars','creature','Lunars','Ilargia\'s other children, bitter at their fall and few since her light went out. Cold-adapted, they patrol the frozen surface hovering and glowing; harmed by sunlight and fire; their themes are madness, illusion and cold.', ['ilargia']),
		e('demons','creature','demons and imps','Deep Children, Balgur\'s. Light harms them, and they fear to cross flowing water. They come on the night wind and through dark fonts.', ['balgur','balgurMana']),
		e('undead','creature','the undead','Not Children: Morrella\'s raised dead, and the wraiths, which bottle souls.', ['morrella']),
		e('constructs','creature','constructs','Not Children: made by gnomes and others.', ['gnomes']),
		e('oozes','creature','oozes','Not Children.', ['pyutra']),
		e('animals','creature','animals','Not Children: the beasts of the deep.', []),
		e('warped','creature','the warped','Not Children: beasts twisted by the Flux.', []),
		e('insects','creature','insects','Not Children, the ants among them, whose only sentient member is the queen.', []),
		e('planars','creature','planars','Not Children: from other realms.', []),
		e('paperMinions','creature','Boig\'s paper minions','Not Children: Boig\'s minions, made of paper.', ['boig'])
	],
	// Home life (Axes.md, 15): simple to build, rich to play.
	home: [
		e('house','home','a house','A home of one\'s own in a town, to keep, furnish and come back to.', []),
		e('marriage','home','a marriage','Courting someone of the town, and marrying into their family and its ties.', []),
		e('raisingChildren','home','children','Raising a child, one\'s own or taken in.', []),
		e('companion','home','a companion','Someone who travels with the player, with a mind and a life of their own.', [])
	],
	// The dungeon kinds vox builds (js/story.js, StoryPlans): where a quest can happen, not an axis to draw.
	dungeons: [
		e('crypt','dungeon','the crypt','Tombs, shrines, an ossuary, a library; fallen into ruin.', ['undead','morrella']),
		e('sewer','dungeon','the sewer','Sluice gates and channels.', ['oozes']),
		e('cistern','dungeon','the cistern','A town\'s stored water, and what lives in it.', ['viviu']),
		e('cave','dungeon','the cave','Natural caves with chambers.', ['animals','jerdh']),
		e('deepHalls','dungeon','the Deep Halls','Old halls of the deep.', ['dwarves','elves']),
		e('mines','dungeon','the mines','Dug, not built.', ['dwarves'])
	]
};

return {};

});
