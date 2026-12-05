Module.add('canonData',function() {

// The canon, written by opus through node tools/canon.js on 2026-12-04.
// Change it by hand, or write it again with the tool. canon.js says what each field is, and checks it here.
Canon.Data = {
	"world": {
		"name": "the Brede",
		"summary": "The Brede is an old, worked-over world of river valleys, iron hills, salt coasts and slow kingdoms. Most people never travel more than three days from where they were born. Roads are mud for half the year. Lords rise and fall, but the plough, the forge and the loom stay the same. There are no dragons and no armies of the dead. There are wolves, hard winters, fevers, debts and the occasional thing nobody can explain. People believe the world was woven, the name meaning a braid, and that every life is a thread in it. They say a thread pulled hard enough frays the whole cloth. So they are careful with each other, and quick to notice who isn't.",
		"history": [
			"The Kindling: the faithful say the Patient Lamp lit the first fire in the dark, and people gathered around it and learned to speak.",
			"The Age of Hill Kings: a hundred petty chiefs built stone barrows and ring-forts across the hills, and their worn burial mounds still dot every valley.",
			"The Ashen Winter: a mountain in the far west burst, and for three years summer never came; half the people of the Brede starved, and the Lantern Way spread among the survivors.",
			"The Binding of Ostreval: the kings of Aubrenne united the river valleys through marriages and road-building, then raised the crown of Ostreval over them, nearly four hundred years ago.",
			"The Brothers' War: some sixty years ago two royal brothers split the kingdom for eleven years of burning, until the elder died of fever and the younger was crowned at a price no one has forgotten.",
			"The Quiet: forty-odd years of uneasy peace under the present line of Ostrevan kings, with taxes high, roads mended, and old grudges kept on low heat."
		],
		"magic": "Magic is real but rare enough that most people never knowingly see it. A few people are born with what is called 'the knack', perhaps one in several thousand. It is a small, stubborn gift: they find water or lost things, ease a fever with their hands, know when someone is lying, or make a fire take in the wet. It is never a fireball or a curse that kills. The knack runs unpredictably in families and fades with age or grief. People regard it warily. It is useful, but it is not quite proper. The Lantern Way teaches that the knack is a 'stray spark' of the Lamp and must not be sold, so knacky folk who take coin for it are called sparkmongers and distrusted. There are also old relics, charms and barrow-goods. Most are fakes, a few are not, and nobody is sure which.",
		"faith": "Most folk keep the Lantern Way, the worship of the Patient Lamp. The Lamp is a single, quiet god who lit the world and waits for people to keep its light. Beneath the Lamp are the Wicks, holy men and women of the past who 'burned for others', each with a day and a trade. Saint Hobb of the Furnace is honored by smiths and smelters. Saint Ysolde of the Nets keeps fisherfolk, and Saint Corra of the Stray keeps drovers and travelers. The priests are called Tenders. They wear grey with a brass lamp on a cord, keep the lamphouses, tend the sick and record births and deaths. The Way asks five things: keep a light for the stranger, rest on Lampday, give a tenth at harvest, speak truth under the lamp, and forgive small debts at year's end. Sins are spoken of as 'letting your wick gutter'."
	},
	"region": {
		"name": "the Brannock",
		"land": "The Brannock is a high country of rounded green hills, heather moor and dark pine woods at the northern edge of Ostreval. Rust-red streams run through it, colored by the iron in the ground, and scattered among the hills lie deep cold lakes left in the hollows. Bog iron is cut from the fens, and hill iron is mined from the ridges. Spring comes late and wet, with snowmelt floods in Thawmonth. Summer is short, bright and windy, good for hay and sheep. Autumn is long and golden, and the rains come by Russet. Winter is hard: snow on the passes from Frostfall to Lambing, the lakes frozen thick enough to walk, and wolves coming down from the high woods. Mist lies in the valleys most mornings of the year.",
		"neighbors": [
			"The Crown of Ostreval to the south, with its capital Aubrenne twelve days' ride away. It is distant, collects taxes, sends a royal assessor each autumn, and is respected more than loved.",
			"The river town of Varrowford, three days downstream, where Brannock iron and wool are sold. Its merchants drive hard bargains, and Kettlers call them 'eel-hands'.",
			"The Hollin clans of the high moors are herders who keep their own law and their own tongue. They trade wool, hides and cheese at the autumn fairs. Relations are civil but touchy, and cattle-theft cuts both ways.",
			"The Greywold, the great pine forest to the west, is home to charcoal-burners and trappers called Wold-folk. They are reclusive, and their charcoal feeds every furnace in the valley.",
			"The Dunmark lies across the northern ridge. It is a rival duchy that fought on the wrong side of the Brothers' War. Trade has resumed, but old men still spit when it is named.",
			"The Saltmere merchants of the eastern coast send the food caravans along the Salt Road with salt, grain, dried fish and news, and take iron and glass back."
		],
		"dangers": [
			"Wolves, especially in hard winters, and a grey pack on the high pasture that has grown bold.",
			"Ditch-men: brigands who rob carts on the Salt Road where it runs through the Narrows gorge.",
			"The fens, where bog-holes swallow cattle and the careless, and marsh fever rises in late summer.",
			"Bad air, flooding and rockfalls in the mines.",
			"Thin ice on the lakes in Thawmonth and early Frostfall.",
			"Sudden snow on the passes that traps travelers for days.",
			"Wild boar in the Greywold, and the occasional bear.",
			"Sparkmongers, false relic-sellers and cheats working the fairs."
		]
	},
	"culture": {
		"people": "The townsfolk call themselves Kettlers, after the lake. Outsiders in the wider valley call all of them Brannockers, or 'rust-necks' when being rude, because of the red dust from the mine and bloomery.",
		"money": "Ostrevan coin is used. The copper nail is the everyday coin, small and square-holed, and named for the iron nails once traded as money here. Twenty nails make one silver hart, which is stamped with a stag. Twelve harts make one gold sovereign, which few common folk ever hold. Prices: a farm hand or laborer earns about 1 hart a day and a skilled craftsman 2 to 3 harts, with wages paid on Tallyday. A loaf of black bread costs 1 nail and a mug of brown ale 1 nail. A bowl of kettle stew at the Drowned Bell costs 2 nails, and a full hot meal with bread and ale 4 nails. A bed at the inn is 6 nails a night. A good knife costs 2 harts, a pair of boots 5 harts, a fat sheep 3 harts, a milk cow 2 sovereigns and a riding horse 8 sovereigns. A month's rent on a small cottage is about 6 harts.",
		"units": "Distance: a span is a hand's width with the fingers spread, a foot is a foot, and a rod is about five long paces. A furrow is the length of a ploughed field, about two hundred paces, and a league is about three miles, roughly an hour's walk. People also say 'a morning's walk' or 'a day's ride'. Weight: an ounce, a pound, a stone (fourteen pounds) and a sack (eight stone, a man's carrying load). Iron is weighed in bars and blooms. Time: the lamphouse rings the bells. Dawn Bell, Mid-Morning Bell, Noon Bell, Low Bell (mid-afternoon), Dusk Bell and Night Bell divide the day. A candle is about one hour, the time a common tallow candle burns a thumb's width. Weeks are counted Sowday to Lampday, and years are counted from the crowning of the present king or 'since the Brothers' War'.",
		"calendar": "The days of the week are Sowday, Mendday, Haulday, Spinday, Forgeday, Tallyday (market and wage day) and Lampday (the rest day). The year has twelve months of thirty days, followed by the five Lamp Nights that belong to no month: Thawmonth, Seedmonth, Greening, Highsun, Haysel, Reaping, Russet, Smoke, Frostfall, Deepdark, Candlemonth and Lambing. Spring runs from Thawmonth to Greening, summer from Highsun to Reaping, autumn from Russet to Frostfall, and winter from Deepdark to Lambing. The feast days are: Kettlebreak, the day the lake ice first cracks, called by the oldest fisher and celebrated with a bonfire on the shore; First Furrow, on the 1st of Seedmonth, when the Tender blesses the ploughs; Saint Hobb's Day, on the 10th of Highsun, when the forges are cold for one day and smiths hold contests of skill; Haysel Fair, the last week of Haysel, a market with Hollin traders, horse sales and players at the Lantern Stage; Last Sheaf, the harvest home at the end of Reaping; Smoke Night, on the 1st of Smoke, a remembrance of the dead, when lamps are set on the water; and the Lamp Nights, five nights at year's end when every window keeps a light, small debts are forgiven and gifts are given on the last night.",
		"address": [
			"To a stranger: 'friend', 'wayfarer', or 'goodman' and 'goodwife'.",
			"To an elder: 'Uncle' or 'Auntie', even when unrelated, or 'Old Father' and 'Old Mother' for the very old.",
			"To a noble: 'my lord' or 'my lady', and 'your honor' to a lesser landholder. The ruler of the town is 'Warden' to their face, or 'Your Wardenship' at formal times.",
			"To a priest: 'Tender', or 'Tender Mother' and 'Tender Father' for the senior priest of a lamphouse.",
			"To kin: 'coz' for any cousin or close friend, 'brother' and 'sister', 'mam' and 'da'.",
			"To a child: 'sprout', 'duckling' or 'little wick'.",
			"To a guard or soldier: 'watchman', or 'Captain' for an officer.",
			"To a craftsman, by trade with respect: 'Master Smith', 'Mistress Brewer'."
		],
		"greetings": [
			"'Light on your road.' The answer is 'And oil in your lamp.'",
			"'Morning's kindled.' This is a common morning greeting. The answer is 'Kindled bright.'",
			"'Warm hearth to you.' This is used when entering someone's house.",
			"'How's your iron?' This means 'How are you?' The answers are 'Holding' or 'Sound', and 'Bit rusty' if not so well.",
			"'Keep your wick trimmed.' This is a farewell.",
			"'Go dry.' This is a farewell, especially to anyone going on or near the lake.",
			"'Till Tallyday.' This is a casual farewell between workmates.",
			"'Lamp keep you.' This is a solemn farewell, said to someone leaving on a long journey or to the dying."
		],
		"oaths": [
			"'By the Lamp!' is the common oath.",
			"'Lamp's mercy' expresses dismay or pity.",
			"'Under the lamp, I swear it' is a serious oath. Lying after it is a real sin.",
			"'On my hearth' is a solemn personal promise.",
			"'Drowned bell!' is mild surprise or annoyance and is very local.",
			"'Soot and slag!' is a curse, used by smiths and miners.",
			"'Rot your wick' is an insult.",
			"'Cold hearth on you' is a grave curse, wishing someone to die without kin. It is never said lightly.",
			"'Saint Hobb's hammer!' expresses astonishment."
		],
		"sayings": [
			"'Iron remembers the hammer.' Harm done is not forgotten.",
			"'Slow ore makes good iron.' Patience pays.",
			"'The Kettle keeps what it takes.' Some losses are for good.",
			"'Don't count fish still in the lake.'",
			"'Every lamp was dark once.' Don't scorn beginners or the fallen.",
			"'Mud washes, words don't.'",
			"'Pay on Tallyday, sleep on Lampday.' Settle your debts and rest easy.",
			"'Wolves don't read the Warden's law.' Some dangers ignore authority.",
			"'A short candle burns as bright.' This is said of children who die, or of a small person doing great work.",
			"'Ask the drover, not the cow.' Go to whoever is actually in charge.",
			"'Full kettle never boils quiet.' Busy households and towns are noisy, and that is fine.",
			"'Glass and promises: easy to make, easy to break.'",
			"'Smoke goes where the wind says.' You can't control everything.",
			"'A guest's cup is never empty, and a guest's eyes are never in the drawers.'"
		],
		"taboos": [
			"Never blow out another person's lamp or candle. Pinch it or let it burn. Blowing out a light is like wishing death.",
			"Don't swim or row on the Kettle after Dusk Bell, and never on Smoke Night.",
			"Never whistle underground. It is said to call the rock down.",
			"Don't speak the name of someone the lake has drowned while standing on the shore.",
			"Don't refuse water or a place by the fire to a stranger in bad weather.",
			"Don't light a forge, fire a bloomery or haul ore on Lampday, except in true need.",
			"Don't sell a knife or blade as a gift. The receiver pays one nail back, so the friendship is not cut.",
			"Don't take coin for the knack, and don't ask a knacky person to use it for profit.",
			"Don't sit in the Warden's chair at the Drowned Bell, the one by the hearth with the iron stag. It belonged to a dead Warden and stays empty.",
			"Don't step on the threshold stone of the lamphouse. Step over it."
		],
		"customs": [
			"Birth: a candle is lit when a child is born and must burn through the first night. On the seventh day the child is named at the lamphouse, and the Tender writes the name in the Lampbook. Neighbors bring a nail each for the cradle-purse.",
			"Marriage: weddings are held at the lamphouse. Each partner carries a lamp, and together they light a third from both, which the couple keep for life. They exchange iron rings forged at the smithy, and the feast follows at the bride's or groom's family hall, with dancing until the third candle. Marriages in Haysel and after Last Sheaf are thought luckiest.",
			"Death: the body is washed and laid out with a nail in its right hand, to 'pay what's owed'. A lamp burns in the window for seven nights. The dead are buried in the lamphouse yard or on Mourners' Rise above the lake. On Smoke Night their names are spoken and small lamps on bark boats are set on the Kettle.",
			"Hospitality: a guest is offered bread and salt and the seat nearest the fire. The first cup is always free. Refusing a host's bread without reason is an insult. A traveler who has eaten under your roof may not be harmed by your household for three days.",
			"Rest day: on Lampday most work stops. People go to the morning service at Dawn Bell or Mid-Morning Bell, then walk the lakeshore, visit family and play pins (a skittles game) in the Tally Cross. The Drowned Bell and the barracks keep working, as do domestics in the great houses, at a lighter pace. Animals are fed and milked, since 'the cow doesn't know what day it is'.",
			"Tallyday: wages are paid at Noon Bell, the market fills the Tally Cross, and quarrels are brought before the Warden's steward at the Palace gate.",
			"Lamp Nights: every window keeps a light all five nights. Debts under a hart are forgiven on the last night, and anyone who demands one is shamed.",
			"Contracts and promises are sealed with a handclasp over a lit flame, or by both parties pressing their thumbs into a lump of warm wax."
		],
		"food": [
			"Kettle stew: lake perch or pike with barley, leeks and turnips. It is the everyday meal.",
			"Smoked pike and eel, hung in the smokehouses along the shore.",
			"Black rye bread and oatcakes cooked on the griddle.",
			"Mutton, lamb at Lambing, and blood sausage after the autumn slaughter.",
			"Kettle Blue, a sharp blue-veined sheep's cheese, and soft Hollin goat cheese.",
			"Turnips, cabbages, leeks, beans, onions and apples from the gardens and farms.",
			"Hedge-berries, sloes, bilberries and hazelnuts in season.",
			"Slagcake, a dark, heavy treacle-and-oat cake eaten on Saint Hobb's Day and by miners.",
			"Honey cakes and spiced apples at the Lamp Nights.",
			"Brown ale from the town brewery, the ordinary drink at 1 nail a mug.",
			"Pale Haysel beer, a lighter summer brew.",
			"Sloe cordial, a strong sweet spirit sipped at weddings and wakes.",
			"Small beer for children and work crews.",
			"Salt, white flour and dried sea-fish, which arrive with the food caravan and are pricey."
		],
		"speech": "Kettlers talk short and plain, with long pauses. They distrust smooth talkers and fancy words. Sentences are clipped, and questions often end in 'then?', as in 'You're off, then?' People say 'aye' and 'nay', 'reckon' for think, 'middling' for so-so and 'proper' for good or true. Iron, fire and water color their speech. A good thing is 'bright' or 'sound', and a bad or false thing is 'slag' or 'cold'. A drunk or angry person is 'kettled' or 'boiling over'. To be safe is to be 'dry', and to be in trouble is to be 'in the fen'. Friends are 'coz'. People are slow to praise and quick to tease, and teasing is affection. They swear by the Lamp, and miners and smiths swear by slag and soot. Elders love a proverb, and the young roll their eyes at them. Nobles and palace folk speak in longer, more southern Aubrenne sentences, which commoners mimic behind their backs."
	},
	"settlement": {
		"name": "Kettlewater",
		"summary": "Kettlewater is a hill town of some eight hundred souls on the eastern shore of the Kettle, a deep, round, cold lake in a bowl of green hills in the Brannock. It lives by iron, wool and water. Ore comes from the Deep Mouth mine on Redridge and is smelted in the bloomery, whose red stack smokes day and night. Smiths, armorers and bowyers work the iron and the yew from the Greywold. Glassblowers use the fine white sand of the lake's north beach. Drovers and shepherds keep cattle and sheep on the high pastures, fishers work the lake, and farms and gardens fill the lower slopes. The town is grander than its size because of the Old Palace, a royal summer lodge built two centuries ago and now the seat of the Warden of Kettlewater, House Vesk. Royal patronage left behind a playhouse, a scriptorium and library, a school and an artists' studio. Houses are grey stone with dark slate roofs, many stained rust-red at the base. Lanes run steep and cobbled down to the water, and every house keeps a lamp niche by the door.",
		"history": [
			"About three hundred years ago, fisherfolk and bog-iron smelters settled the east shore of the Kettle. A Tender named Ammon Greaves built the first lamphouse of turf and timber.",
			"The Redridge iron was found by a shepherd named Dobb Harl whose sheep's hooves wore through to red rock. The Deep Mouth mine was opened, and the town grew rich on iron.",
			"Some two hundred years ago, King Corwen the Second of Ostreval chose the Kettle for his summer palace. He brought masons, glassblowers, players and scholars, and founded the Lantern Stage and the Hall of Leaves library.",
			"In the Great Slip, a wet spring brought down the lakeside cliff, and the old stone chapel and its bronze bell slid into the Kettle with the bell-ringer inside. The present lamphouse was built higher up the hill.",
			"When later kings stopped coming north, the crown granted the Palace and the town to House Vesk to keep as Wardens.",
			"During the Brothers' War, Dunmark troops besieged Kettlewater for a winter. Warden Edric Vesk held the town, but the old armory burned and a war chest of crown silver went missing in the chaos. It has never been found.",
			"About thirty years ago, miners broke into the Red Seam, the richest iron the Deep Mouth has ever given, and the town enjoyed a long good stretch.",
			"Three winters ago came the Hungry Winter: the passes closed for two months, the food caravan could not get through, and the old and the weak died. The Mercy House was enlarged afterwards.",
			"Last Russet, the old Warden, Aldous Vesk, died after a long illness. His heir, a young Warden recently returned from Aubrenne, now rules, and the town is still taking their measure."
		],
		"landmarks": [
			"The Kettle: the deep round lake, said to have no bottom in the middle. It is cold even in Highsun and full of perch, pike and eels.",
			"The Drowned Bell: the town's tavern and inn on the waterfront, with low beams, a great hearth and the empty Warden's chair. It is named for the chapel bell under the lake.",
			"The Old Palace: the Warden's seat on the southern bluff, with pale stone, tall glass windows from the town's own glassblowers, a walled garden and a long gallery of royal portraits gone dusty.",
			"The Lamphouse: the temple on the hillside, its brass lamp burning day and night in the tower window and visible from across the lake. Its stepped yard holds the graves of the town's families.",
			"Tally Cross: the cobbled market square with the old stone cross where wages are paid and pins are played on Lampday. The grocery and the peddlers' pitches face onto it.",
			"The Red Stack: the bloomery chimney at the north end of town, always smoking, with red dust on everything downwind.",
			"The Deep Mouth: the mine entrance on Redridge, with the shut and boarded Old Shaft beside it.",
			"The Watch House: the barracks of the Warden's Watch, near the Weir Bridge. It is squat and grey, with the stag banner over the gate.",
			"The Lantern Stage: the old royal playhouse, a timber-and-stone round with a leaking roof and a proud company of players.",
			"The Hall of Leaves: the library and scriptorium in a former monastery wing behind the Palace, where scribes copy deeds, letters and books for half the Brannock.",
			"The Mercy House: the town's hospital, run by Tenders and the town doctor, with a herb garden behind it.",
			"Glass Row: the lane of glassblowers' furnaces down by the north beach, where children collect broken colored glass called 'kettle-gems'.",
			"The Weir Bridge: an old stone bridge over the Rusty Beck where it leaves the lake. Fishers mend nets on its parapets.",
			"The Drovers' Stone: a standing stone on the high pasture where cattle are counted and herders meet, older than the town.",
			"Mourners' Rise: the grassy slope above the lake where lamps are launched on Smoke Night.",
			"Stillhouse: the estate of the noble House Marrow, a manor and farms on the western shore, rival in pride if not in rank to the Palace."
		],
		"troubles": [
			"The Red Seam is thinning and water is seeping into the lower galleries of the Deep Mouth. Miners fear layoffs, and the whole iron trade depends on the mine.",
			"A bold grey wolf pack has taken calves and sheep from the high pasture. The drovers want the Warden to pay a bounty, and the hunters want a better price for pelts.",
			"Ditch-men have robbed two carts in the Narrows. The last food caravan arrived late and short, so the price of flour and salt at the grocery has gone up a third.",
			"The new Warden has raised the bridge and market tolls to repair the Palace roof. Merchants grumble, and House Marrow of Stillhouse openly calls it a southern habit.",
			"The bloomery and the glassblowers are quarreling over charcoal from the Greywold, which grows dearer every season, and the Wold-folk are asking more.",
			"The perch catch has been poor two seasons running, and fishers blame the bloomery's red runoff into the lake.",
			"A cough fever has filled half the beds at the Mercy House, and the doctor and the Tenders disagree about its cause.",
			"The Lantern Stage's roof leaks badly, and without the Warden's patronage the players may have to go touring or disband."
		],
		"rumors": [
			"On still nights some people swear they hear the drowned bell ring under the Kettle, and that it rings before someone dies.",
			"A light has been seen moving inside the boarded Old Shaft beside the Deep Mouth, where no one is supposed to go.",
			"Edric Vesk's lost war chest of crown silver from the Brothers' War is still hidden somewhere in town. A stranger at the Drowned Bell has been asking old folk where the old armory stood.",
			"The new Warden has hardly been seen outside the Palace, and some say they are sicker than the old one was, or deep in debt to Aubrenne moneylenders.",
			"There is a locked book in the Hall of Leaves that only the head librarian may open, and it lists every knacky person born in the Brannock.",
			"One of the peddlers sells charms that actually work, and is said to have the knack and be selling it, which would be a sin.",
			"Someone is poisoning cattle on the high pasture, and it is not all the wolves' doing. Some blame the Hollin, and others blame House Marrow's herdsmen.",
			"Hunters found a paw print in the Greywold mud bigger than any wolf's, and a gutted boar hung up in a tree.",
			"The handsome lead player at the Lantern Stage is the unacknowledged child of House Marrow, and that is why Stillhouse wants the theater to fail.",
			"The doctor at the Mercy House cures some patients too quickly, and an old Tender is watching closely."
		]
	}
};

let errors = Canon.validate(Canon.Data);
if( errors.length ) throw new Error( 'The canon (canonData.js) has errors:\n  '+errors.join('\n  ') );

return {};

});
