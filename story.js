/* Story, history and game data. Tokens: {cap} {c0}..{c3} are replaced by party names. */
const Story = {
  WHO: {
    narrator: ['Letter to Rebecca', 'Your journal'], agent: ['Thaddeus Pell', 'Emigration agent'], merchant: ['Matt Brooks', 'Storekeeper'],
    guide: ['Running Water', 'Shoshone guide'], trader: ['Elk Woman', 'Lakota trader'], holland: ['Mr. Holland', 'Fellow emigrant'],
    eliza: ['Eliza Holland', 'Age eleven'], officer: ['Lt. Brandt', 'U.S. Army, Fort Kearny'], factor: ['Mr. McKay', 'Hudson’s Bay Company'],
    boatman: ['Captain Doyle', 'Columbia River boatman'], c0: [], c1: [], c2: [], c3: [], cap: []
  },

  intro: [
    { who: 'narrator', text: `**Independence, Missouri. April 12, 1848.** The spring grass is up, and the whole town smells of wet canvas, tar and oxen. Hard years and unpaid debts have taken the farm. Letters from the **Willamette Valley** in Oregon promise rich soil, mild winters and land for any family willing to claim it.` },
    { who: 'narrator', text: `Tomorrow you could begin the longest journey of your life: **two thousand miles** by wagon, at fifteen miles on a good day. Your sister Rebecca is staying behind. She made you promise to write. *“Tell me everything,”* she said. So you will.` },
    { who: 'agent', text: `Welcome, Captain {cap}. I register every wagon that leaves Independence. Cholera, broken axles and early snow turn back more families than any fight ever has. Before I stamp your papers, tell me your trade. Out there, a skill can be worth more than money.` }
  ],
  preShop: [
    { who: 'merchant', text: `Morning, Captain! Matt Brooks, outfitter to half the wagons in Missouri. A wagon holds about **2,400 pounds** and not an ounce more. The old hands say to carry about two hundred pounds of flour for every grown traveler, and to spend your money wisely: prices climb at every fort.` },
    { who: 'c0', text: `Matt’s right. Don’t forget **medicine**, Captain. I have seen what river water does to people who have no laudanum or quinine.` }
  ],
  depart: [
    { who: 'narrator', text: `*Dear Rebecca,* the wagon is loaded and the oxen are lowing in the cool dawn. {c3} keeps looking back at you on the porch of the boarding house. I told {c3} that Oregon is only a long way, not a far way. I wonder if that is true. *Pray for dry roads.*` }
  ],

  jobs: [
    { id: 'banker', title: 'Banker', cash: 1500, parts: 2, ammo: 15, food: 300, icon: '💰' },
    { id: 'blacksmith', title: 'Blacksmith', cash: 650, parts: 6, ammo: 20, food: 400, icon: '🔨' },
    { id: 'carpenter', title: 'Carpenter', cash: 800, parts: 5, ammo: 22, food: 350, icon: '🪚' },
    { id: 'farmer', title: 'Farmer', cash: 450, parts: 3, ammo: 25, food: 600, icon: '🌾' },
    { id: 'physician', title: 'Physician', cash: 900, parts: 2, ammo: 12, food: 350, icon: '⚕️' },
    { id: 'trapper', title: 'Trapper', cash: 500, parts: 2, ammo: 50, food: 500, icon: '🦫' }
  ],
  jobBlurb: {
    banker: 'Counts every penny. Money opens many doors.', blacksmith: 'Hands that mend iron and wheels.', carpenter: 'Builds and repairs what the trail breaks.',
    farmer: 'Knows how to make food last.', physician: 'Trained to treat the sick.', trapper: 'Knows the wilds and the rifle.'
  },

  milestones: [
    { id: 'start', at: 0, name: 'Independence, Missouri' },
    { id: 'kansas', at: 102, name: 'Kansas River Crossing' },
    { id: 'blue', at: 185, name: 'Big Blue River' },
    { id: 'kearny', at: 319, name: 'Fort Kearny' },
    { id: 'courthouse', at: 500, name: 'Courthouse & Jail Rock' },
    { id: 'chimney', at: 550, name: 'Chimney Rock' },
    { id: 'laramie', at: 640, name: 'Fort Laramie' },
    { id: 'indrock', at: 830, name: 'Independence Rock' },
    { id: 'southpass', at: 932, name: 'South Pass' },
    { id: 'hall', at: 1288, name: 'Fort Hall' },
    { id: 'snake', at: 1400, name: 'Snake River Crossing' },
    { id: 'dalles', at: 1760, name: 'The Dalles' },
    { id: 'willamette', at: 2000, name: 'Willamette Valley, Oregon' }
  ],

  /* ---------- landmark chapters ---------- */
  beats: {
    kansas: {
      chapter: 'Chapter II: The First River', scene: { kind: 'river', ferry: true, flow: 1 }, river: true,
      pages: [
        { who: 'narrator', text: `**The Kansas River.** After a week of mud and mosquitoes you reach the first big water. The far bank is a long way off. Wagons crowd the ford, and families sit on the grass arguing about whether to pay for the ferry.` },
        { who: 'boatman', name: 'Ferryman', role: 'Kansas River ferry', portrait: 'boatman', text: `Eight dollars a wagon, friend, and I’ll have you across before supper. Or you can float her yourself. Lots do. Lots lose a barrel or two. And a few lose the whole wagon.` }
      ],
      choices: [
        { label: 'Pay the ferry', sub: '$8 · safe', icon: '⛴️', cost: { cash: 8 }, fx: { cash: -8 }, clean: 1, text: `The ferrymen pole your wagon across without a drop spilled. Money well spent.` },
        { label: 'Float the wagon across', sub: 'Free · steer around the logs', icon: '🌊', minigame: 'ford', flow: 1 },
        { label: 'Camp and wait for the water to fall', sub: '2 days · −20 lbs food', icon: '⛺', fx: { days: 2, food: -20, stamina: 10 }, clean: 1, text: `Two days later the river has dropped a foot. The crossing is easy, though the delay stings.` }
      ],
      note: { title: 'History Note: Kansas River Ferries', text: `The land along the Kansas River was home to the **Kanza (Kaw) people**. As emigrants poured through, ferries run by local families and traders charged a toll to carry wagons over. A wagon train had to leave in **spring**, once the prairie grass was tall enough to feed the oxen, but early enough to cross the mountains before snow.` },
      quiz: { q: 'Why did most wagon trains leave Missouri in the spring?', opts: ['The roads were dry only in spring', 'Grass for the animals had grown, and they had to cross the mountains before winter', 'Oregon land was given out only in summer'], a: 1, why: 'Oxen lived on prairie grass, so travelers had to wait for it to grow, yet reach Oregon before the mountain snows.' },
      letter: `*Dear Rebecca,* we crossed the Kansas today. The river is as wide as a town street and the color of chocolate milk. Mind you, {c2} was not amused.`
    },

    blue: {
      chapter: 'Chapter II: Strangers on the Trail', scene: { kind: 'river', flow: .8 }, river: true,
      pages: [
        { who: 'narrator', text: `**The Big Blue River.** On the far bank a wagon sits tilted at a bad angle, one wheel off. A man in a gray cap is hammering at an axle while a girl holds the oxen. His wife sits on the wagon tongue, looking at the sky.` },
        { who: 'holland', text: `Afternoon. Name’s Holland, from Illinois. Snapped the axle clean in the ford. Worse, I traded my spare for flour at Independence. Fool. We’re stuck unless someone has a part to sell.` },
        { who: 'eliza', text: `Papa says we’ll miss the Fourth of July at Independence Rock. {c3}, do you think we’ll catch up to you?` }
      ],
      choices: [
        { label: 'Help repair the axle', sub: '−1 spare part · 1 day', icon: '🔧', cost: { parts: 1 }, fx: { parts: -1, days: 1 }, flag: 'helped', badge: 'neighbor', text: `By dusk the Hollands’ wagon rolls again. Mrs. Holland presses a loaf of corn bread into your hands. Eliza gives {c3} a pressed prairie flower. *“Out here,”* Mr. Holland says, *“a man remembers who stopped.”*` },
        { label: 'Sell him a spare part', sub: '+$25 · −1 part', icon: '💵', cost: { parts: 1 }, fx: { parts: -1, cash: 25 }, flag: 'sold', text: `Holland pays, grudgingly. The wagon rolls on, but nobody waves as you part.` },
        { label: 'Wish them luck and drive on', sub: 'No cost', icon: '👋', fx: {}, flag: 'ignored', text: `You ford the river. When you look back, Eliza is still watching your wagon. {c3} does not meet your eyes for the rest of the day.` }
      ],
      note: { title: 'History Note: Disease, Not Raids', text: `Hollywood movies show wagon trains under attack, but historians estimate that roughly **one traveler in ten** did not survive the trail. **Disease**, especially cholera and dysentery from bad water, killed far more people than conflict did, followed by accidents such as drowning and wagon wrecks. Most travelers met Native nations as traders, guides and neighbors.` },
      quiz: { q: 'What caused the most deaths on the Oregon Trail?', opts: ['Attacks by outlaws', 'Disease such as cholera and dysentery', 'Buffalo stampedes'], a: 1, why: 'Contaminated water and crowded camps spread disease; it was the leading cause of death on the trail.' },
      letter: `*Dear Rebecca,* we met a family named Holland today, and their daughter Eliza already follows {c3} around like a shadow. Out here, a stranger with a broken axle is everyone’s problem.`
    },

    kearny: {
      chapter: 'Chapter III: Along the Platte', scene: { kind: 'kearny' }, fort: { mod: 1.25 }, mail: true,
      pages: [
        { who: 'narrator', text: `**Fort Kearny.** Past the Big Blue the land flattens into endless grass, and the **Platte River** appears: wide, braided and shallow, often described as “a mile wide and an inch deep.” At its edge sits the new army post of Fort Kearny, its sod walls still raw.` },
        { who: 'officer', text: `Welcome, Captain {cap}. We are here to keep an eye on the road and help emigrants. I can sell you a few supplies, though at army prices, and take your letters east. One piece of advice: **the Platte makes the easiest road west**, but don’t trust the water. It looks clean and it is not.` }
      ],
      choices: [],
      note: { title: 'History Note: The Platte River Road', text: `Wagons followed the broad, flat valley of the **Platte River** for hundreds of miles. Grass, firewood (from cottonwoods) and level ground made it the natural highway west. **Fort Kearny**, built along the Platte in 1848, gave emigrants a place to rest, buy supplies and send mail.` },
      quiz: { q: 'Why did wagon trains follow the Platte River valley?', opts: ['It was flat with water and grass for animals', 'It was the only place with forts', 'It had no rivers to cross'], a: 0, why: 'Level ground, grass and water made the Platte the easiest natural route across the plains.' },
      letter: `*Dear Rebecca,* we stopped at the new army fort and the lieutenant has promised that this letter will reach Independence. Everything here is sod and sky. Maeve says the sky is bigger than the whole of Missouri.`
    },

    courthouse: {
      chapter: 'Chapter IV: Rock and Sky', scene: { kind: 'courthouse' },
      pages: [
        { who: 'narrator', text: `**Courthouse and Jail Rock.** A great flat-topped butte rises out of the plain, with a smaller rock beside it. Emigrants named it after the courthouse they left behind. For days you have watched it grow from a smudge on the horizon.` },
        { who: 'c3', text: `Captain, may I climb it? Mr. Holland’s Eliza says you can see all the way to Oregon from the top!` },
        { who: 'narrator', text: `Far off, a dark river of **bison** moves across the grass. The sound reaches you like distant thunder.` }
      ],
      choices: [
        { label: 'Let them climb the rock', sub: 'Risky · lifts spirits', icon: '🧗', roll: { chance: .7, ok: { fx: { hp: 5 }, text: `The view is stunning. Everyone returns sunburnt and grinning, and the rest of the day goes lighter.` }, bad: { fx: { hurt: 18 }, text: `A loose stone gives way. No one falls far, but {c3} comes back with a twisted ankle and a scraped chin.` } } },
        { label: 'Ride out to hunt bison', sub: 'Uses ammunition', icon: '🎯', minigame: 'hunt' },
        { label: 'Rest in its shadow', sub: '1 day · +10% stamina', icon: '⛺', fx: { days: 1, food: -10, stamina: 10, hp: 3 }, text: `The oxen graze while the family naps in the shade of the rock.` }
      ],
      note: { title: 'History Note: Landmarks as Road Signs', text: `There were no road maps. Emigrants steered by **rivers, rock formations, guidebooks and the deep ruts** left by earlier wagons. Spotting a landmark such as Courthouse Rock told a train how far it had come, and every traveler wrote about it in diaries and letters.` },
      quiz: { q: 'How did emigrants know where to go?', opts: ['Paved road signs', 'Rivers, landmarks, guidebooks and wagon ruts', 'A telegraph guide'], a: 1, why: 'Without maps or roads, travelers used natural landmarks and followed the paths already worn by earlier wagons.' },
      letter: `*Dear Rebecca,* I wish you could have seen the buffalo. They moved like a brown sea, and the ground itself trembled. {c1} says there were more than all the cattle in Missouri.`
    },

    chimney: {
      chapter: 'Chapter IV: Rock and Sky', scene: { kind: 'chimney' },
      pages: [
        { who: 'narrator', text: `**Chimney Rock.** For two days you have seen it: a needle of stone pointing at the sky, visible from thirty miles away. It rises about three hundred feet above its sloping base, as if the plains were trying to write a single letter.` },
        { who: 'c0', text: `By my reckoning we’re about a third of the way to Oregon. The hard part comes next: the mountains, the dry country. We must watch our oxen and our food.` }
      ],
      choices: [
        { label: 'Sketch the rock for Rebecca', sub: '1 day · morale', icon: '✏️', fx: { days: 1, food: -10, hp: 5 }, journal: `I drew Chimney Rock for you, Rebecca, and it looks nothing like the real thing. It is far too tall for paper.`, text: `You spend an hour on the sketch. Even badly drawn, the rock looks proud. Everyone feels better for the pause.` },
        { label: 'Check the wagon and oxen', sub: '1 day · +15% stamina', icon: '🔍', fx: { days: 1, food: -10, stamina: 15 }, text: `You grease the axles and let the oxen graze. The team looks fresher already.` },
        { label: 'Keep moving', sub: 'No delay', icon: '➡️', fx: {}, text: `The spire slides slowly past, and you are already watching the next horizon.` }
      ],
      note: { title: 'History Note: Pace of the Trail', text: `Oxen walk about **two miles an hour**. A wagon train covered roughly **10 to 20 miles a day**, so the whole 2,000-mile journey took **four to six months**. Most people walked beside the wagons, which had no springs and rode very roughly.` },
      quiz: { q: 'About how many miles did a wagon train travel on a typical day?', opts: ['10 to 20 miles', '50 to 60 miles', '100 miles'], a: 0, why: 'Oxen walk slowly, so wagon trains averaged only 10 to 20 miles a day.' },
      letter: `*Dear Rebecca,* a third of the way! The rock stands alone in the plain like a lighthouse on a green sea. {c2} says it’s the loneliest and most beautiful thing she has ever seen.`
    },

    laramie: {
      chapter: 'Chapter V: Trading Post at Fort Laramie', scene: { kind: 'laramie' }, fort: { mod: 1.5 },
      pages: [
        { who: 'narrator', text: `**Fort Laramie.** At last, civilization of a sort. The trading post sits at the meeting of two rivers, its adobe walls bright in the sun. Outside the walls, **Lakota** lodges stand in neat rows. Their people have traded here for years: robes, meat and moccasins for cloth, tools and powder.` },
        { who: 'holland', if: 'helped', text: `Captain {cap}! I never forgot that axle. We got here a week ago and I’ve been waiting to settle up. Take this: **sixty pounds of flour**. No arguments.`, fx: { food: 60 } },
        { who: 'trader', text: `Welcome, travelers. The road ahead is long. If you want dried meat and strong moccasins, I trade fairly. I have seen many wagons pass, each one with more than the last. The grass grows thin where so many oxen eat.` },
        { who: 'narrator', text: `Along the road to the fort you passed a graveyard of furniture: iron stoves, rocking chairs, a broken piano. Families abandoned heavy things so their weakened oxen could climb the mountains ahead.` }
      ],
      choices: [
        { label: 'Trade with Elk Woman', sub: '−4 ammo · +100 lbs food', icon: '🤝', cost: { ammo: 4 }, fx: { ammo: -4, food: 100, hp: 4 }, text: `Elk Woman weighs your powder, nods, and hands over a bundle of dried bison meat and two pairs of well-sewn moccasins. A fair deal for both sides.` },
        { label: 'Lighten the wagon', sub: 'Leave heavy goods · +25% stamina', icon: '🪑', fx: { stamina: 25 }, flag: 'lightened', text: `You leave behind a walnut chest your mother treasured. It hurts, but the oxen step lighter at once.` },
        { label: 'Have the smith rebuild a wheel', sub: '$20 · +1 spare part', icon: '🛞', cost: { cash: 20 }, fx: { cash: -20, parts: 1 }, text: `The post’s blacksmith charges dearly but does honest work. You leave with a spare wheel lashed to the wagon bed.` }
      ],
      note: { title: 'History Note: A Crowded Road', text: `Trade at Fort Laramie went both ways, and Native nations such as the **Lakota, Cheyenne and Arapaho** supplied food and goods to travelers. But thousands of wagons and livestock also ate the grass and used up wood and water, changing the land that Native peoples relied on. In 1851 the **Treaty of Fort Laramie** tried, and failed, to keep the peace. Emigrants threw away heavy goods here to spare their oxen.` },
      quiz: { q: 'Why did emigrants discard heavy belongings such as stoves and furniture?', opts: ['Forts charged a fee to store them', 'Their weakened oxen could not haul heavy loads up the mountains', 'The law required it'], a: 1, why: 'By Fort Laramie the oxen were tired and the land climbed toward the Rockies, so families lightened the load.' },
      letter: `*Dear Rebecca,* at Fort Laramie I saw people from half the world: soldiers, traders, trappers, and Lakota families who have lived here far longer than any of us. I learned more in one afternoon than in a year of school.`
    },

    indrock: {
      chapter: 'Chapter VI: The Great Register', scene: { kind: 'indrock' }, dateCheck: true,
      pages: [
        { who: 'narrator', text: `**Independence Rock.** A giant granite whale surfaces from the sagebrush. Thousands of emigrants have scratched or painted their names on its sides, earning it the nickname “the Register of the Desert.” By tradition, wagons try to reach it by **July 4**. Any later, and the mountain snow comes too soon.` },
        { who: 'c1', text: `Look, Captain, there are names from years back! “Oregon bound.” And I can see fresh paint on a few. We’re among friends.` }
      ],
      choices: [
        { label: 'Carve your family name', sub: '1 day · morale', icon: '🪨', fx: { days: 1, food: -10, hp: 6 }, journal: `We carved the family name on Independence Rock today. A thousand strangers’ names stand beside ours.`, text: `You chip the date and the family name into the granite. For a moment it feels as if the rock itself is a promise.` },
        { label: 'Celebrate with fiddle and dancing', sub: '−30 lbs food · big morale', icon: '🎻', fx: { food: -30, hp: 10 }, text: `{c1} pulls out a fiddle and the camp dances until the stars come out. For one night nobody is thinking about snow.` },
        { label: 'Press on without delay', sub: 'No cost', icon: '➡️', fx: {}, text: `You nod to the rock and move along. There will be time to celebrate in Oregon.` }
      ],
      note: { title: 'History Note: The July 4 Rule', text: `Emigrants measured their progress by the calendar. Reaching Independence Rock by **July 4** meant they had time to cross the **Rocky Mountains and the Blue Mountains before the first heavy snow** in October. Those who dawdled risked the fate of the Donner Party, trapped in the Sierra Nevada in the winter of 1846–47.` },
      quiz: { q: 'Why did wagon trains aim to reach Independence Rock by July 4?', opts: ['A big holiday dance was held there', 'To cross the mountains before winter snow', 'The ferry stopped running after July'], a: 1, why: 'Late travelers risked being trapped by early snow in the mountains.' },
      letter: `*Dear Rebecca,* we have scratched our name into stone! If you ever travel this road, look for “{cap} and family, 1848.” I hope they stay there long after we are gone.`
    },

    southpass: {
      chapter: 'Chapter VII: Over the Divide', scene: { kind: 'southpass' },
      pages: [
        { who: 'narrator', text: `**South Pass.** You expected a hard climb. Instead the land rises so gently that you hardly notice, until a worn sign marks the **Continental Divide.** Behind you, creeks flow toward the Atlantic. Ahead, every drop of water runs to the Pacific.` },
        { who: 'c2', text: `We’ve crossed the Rockies and I never felt them. It’s the loveliest broad road I could imagine! But the dry country starts here. Be careful with the water.` },
        { who: 'narrator', text: `Here the trail splits. The **Sublette Cutoff** crosses a waterless desert but saves almost 50 miles. The main road swings south to Fort Bridger: longer, but with water and grass.` }
      ],
      choices: [
        { label: 'Take the Sublette Cutoff', sub: 'Shorter · dry desert risk', icon: '🏜️', roll: { chance: .55, ok: { fx: { days: -2, stamina: -5 }, text: `A brutal day and a night march, but you reach the Green River with the oxen alive. You have saved two days.` }, bad: { fx: { food: -60, stamina: -30, hp: -8 }, text: `The desert is worse than the guidebook said. Oxen stumble, barrels run dry, and you lose a day’s food to the dust. You make it, but barely.` } } },
        { label: 'Follow the main road via Fort Bridger', sub: '+3 days · safe', icon: '🛤️', fx: { days: 3, food: -20, stamina: 5 }, text: `The long way is safer. Grass, water and a fresh breeze. The oxen recover as you roll along.` }
      ],
      note: { title: 'History Note: South Pass', text: `**South Pass** in Wyoming is a wide, gentle opening in the Rocky Mountains, about 7,400 feet high, and no steeper than a country hill. It let heavy wagons cross the Continental Divide without climbing a mountain. Without it, the Oregon Trail, and the westward movement of hundreds of thousands of people, would have been nearly impossible.` },
      quiz: { q: 'What made South Pass so important to wagon travel?', opts: ['It was the highest peak on the trail', 'It was a wide, gentle gap through the Rockies', 'It had the best trading post'], a: 1, why: 'South Pass offered wagons a gradual way over the Continental Divide.' },
      letter: `*Dear Rebecca,* today we crossed the backbone of America and hardly knew it. {c0} says that every raindrop on this side runs to the Pacific. I told {c3} the water was going home to Oregon before us.`
    },

    hall: {
      chapter: 'Chapter VIII: Crossroads in the Snake Country', scene: { kind: 'hall' }, fort: { mod: 1.8 },
      pages: [
        { who: 'narrator', text: `**Fort Hall.** The stockade stands in the sagebrush like a ship in an ocean of gray-green. A British flag flaps above it. This post belongs not to the United States but to the **Hudson’s Bay Company**, a fur-trading firm of Great Britain.` },
        { who: 'factor', text: `Good day, Captain. Welcome to Fort Hall. The Oregon Treaty of ’46 settled the border, so you Americans are free to go where you like. I will sell you what I can at a fair price. And I’ll give you word of the trail: there’s trouble in the Walla Walla country, the Whitman mission, a bad business.` },
        { who: 'narrator', text: `In November 1847, after a measles epidemic had killed many **Cayuse** children, a deadly attack at the Whitman mission started a war between the Cayuse and Oregon settlers. Volunteers are marching. The road ahead is tense, and cautious families are hiring guides.` }
      ],
      choices: [
        { label: 'Hire a guide', sub: '$30 · safer crossings', icon: '🧭', cost: { cash: 30 }, fx: { cash: -30 }, flag: 'guided', text: `Running Water, a Shoshone guide who knows every ford of the Snake, agrees to ride with you. *“I will show you the safe places,”* he says. *“The river is not angry. It is only strong.”*` },
        { label: 'Go on without a guide', sub: 'Save your money', icon: '🚶', fx: {}, text: `You trust your own eyes and the trail ruts. Eliza’s family told you the river is easy in late summer. You hope they’re right.` }
      ],
      note: { title: 'History Note: Whose Land Was It?', text: `Before 1846, **Britain and the United States jointly claimed Oregon**, and the Hudson’s Bay Company ran the fur trade there. The **Oregon Treaty (1846)** set the border at the 49th parallel. But Native nations such as the Cayuse, Nez Perce and Shoshone had lived here for thousands of years. Disease, especially measles, and the flood of settlers led to the Cayuse War of 1847–1850.` },
      quiz: { q: 'Which organization ran Fort Hall in 1848?', opts: ['The U.S. Army', 'The Hudson’s Bay Company', 'The Mormon Church'], a: 1, why: 'Fort Hall was a Hudson’s Bay Company trading post, a reminder that Britain and the U.S. had both claimed Oregon.' },
      letter: `*Dear Rebecca,* the British flag flies over Fort Hall. I never imagined I’d see it out here. There’s talk of war with the Cayuse ahead, and the tension weighs on everyone. I pray we pass through in peace.`
    },

    snake: {
      chapter: 'Chapter IX: The Snake River', scene: { kind: 'snake', flow: 1.6 }, river: true, dangerous: true,
      pages: [
        { who: 'narrator', text: `**The Snake River.** A black canyon splits the plain. For days the trail has run along the rim, with the river a silver ribbon far below, unreachable. The oxen bawl for water. Now at last the trail leads down to the famous **Three Island Crossing**, where three rocky islands dot the churning current.` },
        { who: 'guide', if: 'guided', text: `This is the place. Keep to the shallow line between the islands and do not let the oxen stop. If you stop, the river will take the wagon.` },
        { who: 'holland', if: 'helped', text: `Captain! We’ll ford alongside you, a team on each side. Let’s get everyone across together.` },
        { who: 'narrator', text: `You may ford here, risk the current, or avoid the crossing and follow the dry south bank, where grass is scarce and water harder to reach.` }
      ],
      choices: [
        { label: 'Ford at Three Island Crossing', sub: 'Steer between the rocks', icon: '🌊', minigame: 'ford', flow: 1.6, helpers: 'snake' },
        { label: 'Take the ferry', sub: '$25 · safe', icon: '⛴️', cost: { cash: 25 }, fx: { cash: -25 }, clean: 1, text: `A ferryman poles your wagon over the shallows for twenty-five dollars. The oxen swim behind. All cross safely.` },
        { label: 'Stay on the south bank', sub: '+3 days · −40 food · −15% stamina', icon: '🏜️', fx: { days: 3, food: -40, stamina: -15 }, clean: 1, text: `The south road is dusty, dry and endless. But no one drowns.` }
      ],
      note: { title: 'History Note: The Snake River Canyon', text: `The **Snake River** carved a deep canyon that kept water out of reach for miles. Emigrants often had to choose between the **hard, dry south road** and a dangerous **ford at Three Island Crossing**, where wagons had to cross a swift, chest-deep channel. Many families lost goods, oxen or lives in the water.` },
      quiz: { q: 'Why was the Snake River stretch so difficult?', opts: ['Deep canyon walls kept water out of reach, and the crossing was swift and dangerous', 'The trail was flooded with mud', 'Wagons were not allowed to cross'], a: 0, why: 'The canyon made drinking water hard to reach, and the crossing was fast and deep.' },
      letter: `*Dear Rebecca,* the river nearly took us. I will not tell you how close. I will tell you that {c1} held the oxen’s heads in the water and never let go. We are across, and I never loved dry land so much.`
    },

    dalles: {
      chapter: 'Chapter X: The Last Obstacle', scene: { kind: 'dalles' }, river: true,
      pages: [
        { who: 'narrator', text: `**The Dalles.** The Columbia River, wide as a lake, thunders through basalt cliffs. On the horizon floats the white cone of **Mount Hood.** After 1,700 miles you can smell fir trees and rain. One mountain barrier remains: the Cascades, between you and the Willamette.` },
        { who: 'boatman', text: `Two ways down, Captain. Raft your wagon down the Columbia, fifty dollars, wild water, and the Cascades rapids at the end. Or take the **Barlow Road**, over Mount Hood’s shoulder. It’s steep as a barn roof, but they say folks come through alive. Toll is ten dollars.` }
      ],
      choices: [
        { label: 'Raft down the Columbia', sub: '$50 · fast but wild', icon: '🛶', cost: { cash: 50 }, roll: { chance: .65, ok: { fx: { cash: -50, days: -2, stamina: 10 }, text: `The raft runs the white water and spins through the Cascades rapids. Everyone is soaked, shivering and alive.` }, bad: { fx: { cash: -50, food: -100, parts: -1, hurt: 20 }, text: `The raft hits a rock. Barrels tumble into the river, and {c3} is pulled out half-drowned. You’re alive, but poorer.` } } },
        { label: 'Take the Barlow Road', sub: '$10 toll · +4 days · hard climb', icon: '⛰️', cost: { cash: 10 }, fx: { cash: -10, days: 4, stamina: -25, food: -30 }, text: `Laurel Hill is so steep the wagons are lowered by ropes. It takes days, but every wagon, and every person, makes it down into the green valley.` },
        { label: 'Rest first, then decide', sub: '2 days · restore health', icon: '⛺', fx: { days: 2, food: -20, hp: 10, stamina: 15 }, text: `Two days of rest by the great river restore your spirits. The decision will not get easier, but you will be stronger when you make it.`, then: 'repeat' }
      ],
      note: { title: 'History Note: The Barlow Road', text: `Until 1846, travelers had to **raft their wagons down the dangerous Columbia River**. That year **Samuel Barlow** opened a toll road over the shoulder of Mount Hood, the first land route for wagons over the Cascades. It was steep and expensive but saved lives, and by 1848 hundreds of wagons were using it.` },
      quiz: { q: 'What was the Barlow Road?', opts: ['A toll road that let wagons cross the Cascades without rafting the Columbia', 'A railroad', 'A trail through the desert'], a: 0, why: 'The Barlow Road, opened in 1846, was the first wagon road over the Cascade Mountains.' },
      letter: `*Dear Rebecca,* I can see Mount Hood from here, snow white against blue. Only the last mountains stand between us and the valley. {c3} asks every hour if we are there yet.`
    },

    willamette: { chapter: 'Epilogue', scene: { kind: 'willamette' }, ending: true }
  },

  /* ---------- trail events ---------- */
  events: [
    { id: 'wheel', w: 2, scene: { broken: true }, who: 'cap', text: `A loud crack sounds under the wagon bed! The wheel has shattered on a jagged shelf of limestone.`,
      choices: [{ label: 'Fit a spare part', sub: '−1 spare part', icon: '🔧', cost: { parts: 1 }, fx: { parts: -1 }, text: `A bit of grease, a few oaths, and the wagon rolls again.` },
        { label: 'Hew a new wheel from timber', sub: '2 days · −10% stamina', icon: '🪓', fx: { days: 2, stamina: -10, food: -20 }, text: `It takes two long days with an axe and a borrowed drawknife, but the wheel holds.` }] },
    { id: 'sick', w: 2, who: 'c0', when: g => g.comps.some(c => !c.dead), text: `Dangerous cramps and fever strike {sick} after drinking from a stagnant pool. Strength drains by the hour.`,
      choices: [{ label: 'Give medicine', sub: '−1 vial of medicine', icon: '💊', cost: { med: 1 }, fx: { med: -1, cure: 1, badge: 'healer' }, text: `The medicine takes hold. By morning the fever has broken.` },
        { label: 'Nurse with broth and rest', sub: '2 days · risky', icon: '🍲', roll: { chance: .6, ok: { fx: { days: 2, food: -20, cure: 1 }, text: `Two days of warm broth and cool cloths do the trick.` }, bad: { fx: { days: 2, food: -20, hurtSick: 30 }, text: `Rest isn’t enough this time. The fever lingers, and the sick one weakens.` } } }] },
    { id: 'pawnee', w: 1.5, who: 'trader', name: 'Pawnee hunters', role: 'Returning from the hunt', text: `A band of Pawnee hunters, returning with fresh bison, meets your train. They offer dried meat in exchange for powder and lead, and share news of the water ahead.`,
      choices: [{ label: 'Trade 5 boxes ammo for 120 lbs food', sub: 'Fair trade', icon: '🤝', cost: { ammo: 5 }, fx: { ammo: -5, food: 120, hp: 3 }, text: `Both sides come away satisfied. The meat is a welcome change from salt pork.` },
        { label: 'Wave and continue', sub: 'No cost', icon: '👋', fx: {}, text: `You exchange greetings and drive on.` }] },
    { id: 'storm', w: 1.5, scene: { time: 'storm' }, who: 'cap', text: `A thunderstorm rolls across the plain. Lightning splits the sky, and the oxen bawl and strain at their yokes. They are about to bolt!`,
      choices: [{ label: 'Hold the lead oxen’s heads', sub: 'Risky', icon: '🐂', roll: { chance: .65, ok: { fx: { stamina: -5 }, text: `You and {c1} talk the team down. The storm passes with nothing worse than a soaking.` }, bad: { fx: { stamina: -20, food: -40, parts: -1 }, text: `The team lurches, the wagon tips, and barrels roll. Nobody is hurt, but you lose supplies.` } } },
        { label: 'Circle the wagons and wait it out', sub: '1 day', icon: '⛺', fx: { days: 1, food: -10 }, text: `You chock the wheels, tie the oxen to the wagons and wait. By dawn the sky is clean and cold.` }] },
    { id: 'water', w: 1.2, who: 'c1', text: `The only water for miles is a white-crusted pool. {c1} sniffs it and shakes his head. *“Alkali, Captain. Drink that and the stock will sicken.”*`,
      choices: [{ label: 'Dig for fresh water', sub: '1 day', icon: '⛏️', fx: { days: 1, food: -10, stamina: 5 }, text: `Three feet down you strike clear water. Dirty work, but worth the day.` },
        { label: 'Push on thirsty', sub: '−15% stamina', icon: '🥵', fx: { stamina: -15, hp: -3 }, text: `You skip the pool. A dry, dusty afternoon follows. At last, you find a clean stream.` }] },
    { id: 'oxen', w: 1, when: g => g.oxenCount > 2, who: 'cap', text: `At dawn you count the oxen. A yoke is gone. The picket rope was chewed through in the night.`,
      choices: [{ label: 'Search for them', sub: '1 day', icon: '🔍', roll: { chance: .7, ok: { fx: { days: 1, food: -10 }, text: `You find them half a mile off, grazing without a care.` }, bad: { fx: { days: 1, food: -10, oxen: -1 }, text: `After a long day, you find one ox. The other is gone for good.` } } },
        { label: 'Leave them and move on', sub: 'Lose a yoke', icon: '➡️', fx: { oxen: -1 }, text: `You can’t afford the time. The team is smaller, and the wagon drags a little heavier.` }] },
    { id: 'wreck', w: 1, who: 'narrator', text: `An abandoned wagon sits by the road, its canvas torn. Beside it is a small wooden cross with a name and a date scratched in. A reminder of how thin the line is between a family and a grave.`,
      choices: [{ label: 'Take what is useful and leave a prayer', sub: '+1 spare part · +20 lbs food', icon: '🕊️', fx: { parts: 1, food: 20 }, text: `You salvage a wheel rim and a bag of meal. {c0} says a quiet prayer for the family who lies here.` },
        { label: 'Leave it undisturbed', sub: 'Respect', icon: '🙏', fx: { hp: 2 }, text: `You stand a moment in silence and move on. Somehow the road feels lighter.` }] },
    { id: 'fiddle', w: 1.2, who: 'c1', text: `Another wagon train has camped by the river, and someone is playing a fiddle. Children dance between the fires. They invite you to join.`,
      choices: [{ label: 'Join the dance', sub: '+morale · −10 lbs food', icon: '🎻', fx: { hp: 8, food: -10 }, text: `A few songs and a lot of laughter. For one evening, nobody thinks about the trail.` },
        { label: 'Keep to your own fire', sub: 'Rest', icon: '🔥', fx: { hp: 2 }, text: `You listen to the distant fiddle from your own wagon. It helps you sleep.` }] },
    { id: 'mountainman', w: 1, who: 'guide', name: 'A mountain man', role: 'Trapper on the road', portrait: 'boatman', text: `A weathered trapper in buckskin leads a pack mule along the road. *“Go easy on the oxen,”* he says. *“More wagons fail from tired stock than from rivers. Rest them, and they’ll carry you.”*`,
      choices: [{ label: 'Thank him and rest the oxen', sub: '1 day · +15% stamina', icon: '🙏', fx: { days: 1, food: -10, stamina: 15 }, text: `You take his advice. The oxen lean into their yokes with new energy.` },
        { label: 'Keep going', sub: 'No cost', icon: '➡️', fx: {}, text: `You nod and move on. The trail won’t wait.` }] }
  ],

  badges: [
    { id: 'pathfinder', title: 'Great Pathfinder', desc: 'Reached Chimney Rock.', icon: '🧭' },
    { id: 'river_master', title: 'River Master', desc: 'Crossed three rivers without losing supplies.', icon: '⚓' },
    { id: 'sharpshooter', title: 'Plains Sharpshooter', desc: 'Brought home 150+ lbs of game in one hunt.', icon: '🎯' },
    { id: 'healer', title: 'Pioneer Healer', desc: 'Cured a sick traveler on the trail.', icon: '💊' },
    { id: 'iron_yoke', title: 'Iron Yoke', desc: 'Kept your oxen strong for 1,000 miles.', icon: '🐂' },
    { id: 'sole_survivor', title: 'Sole Survivor', desc: 'Pressed on after all your companions were lost.', icon: '🕯️' },
    { id: 'historian', title: 'Parchment Historian', desc: 'Visited every landmark to the Pacific.', icon: '📜' },
    { id: 'bountiful', title: 'Bountiful Harvest', desc: 'Arrived with 400+ lbs of food remaining.', icon: '🌽' },
    { id: 'neighbor', title: 'Good Neighbor', desc: 'Helped the Holland family on the Big Blue.', icon: '🤝' },
    { id: 'scholar', title: 'Frontier Scholar', desc: 'Answered 9 of the 11 history challenges correctly.', icon: '🎓' }
  ],

  endings: {
    1: { title: 'The Pioneer Dynasty', text: `Every member of your party survived the 2,000-mile journey. You claim 640 acres in the Willamette Valley. Within five years your homestead flourishes with apple orchards, healthy cattle and a busy mill. Rebecca’s reply arrives the next spring: *“Save me a room. I am coming.”*` },
    2: { title: 'The Sole Survivor’s Burden', text: `You reached the green valley alone. Your companions rest beneath wooden crosses along the Platte and the Snake. You build a quiet cabin among the firs, and every spring you plant flowers for those who did not finish the road.` },
    3: { title: 'Gold Rush Fever', text: `Word arrives that gold has been found at Sutter’s Mill in California. By late autumn, half the valley is on the move. You follow, trading the plow for the pan and joining a rush that will change the West forever.` },
    4: { title: 'The Town Founders', text: `Your skills prove invaluable. Neighbors and newcomers alike turn to you for help, and within a few years you help found one of the valley’s first schools and meetinghouses. People will remember your name on the town charter.` },
    5: { title: 'The Lost Expedition', text: `Early snow caught your party in the mountains. Supplies ran out and the trail went silent. Your story joins the many that history never finished, a reminder of how fragile every journey west truly was.` },
    6: { title: 'Frontier Merchants', text: `Seeing the endless stream of wagons, you open a supply post at the end of the trail. By next summer the post is a bustling business, and you carry hundreds of emigrants over their final hard miles.` },
    7: { title: 'Rescued and Adopted', text: `With the oxen gone and the wagon abandoned, local people shared food and shelter, and guided your weary family to the settlements. You owe your lives to their kindness, and you will not forget it.` },
    8: { title: 'The Prairie Ghost', text: `You never really settled down. The road got into your blood, and you spent the next years guiding other wagons west. Around campfires, travelers still speak of the captain who knew every ford.` }
  },
  epilogue: `**What happened next?** The Oregon Trail carried an estimated 400,000 settlers, miners and farmers west between the 1840s and 1860s. For the Native nations whose homelands lay along the way, the changes were profound: disease, lost hunting grounds and broken treaties. The trail ended when railroads crossed the continent in 1869, but its story is still being told today.`
};

/* campfire conversations (one line per visit, per companion) and region flavor */
Story.camp = [
  ['I keep a ledger of every cough and blister. Not because I’m gloomy. Because knowing is how we stay ahead of trouble.', 'Back home I treated colds and broken arms. Out here I treat the road itself. It’s a hard patient.', 'If anything goes wrong, Captain, come to me first. Promise me that.'],
  ['My pa used to say the grass is the true road west. The wheels only follow where the oxen can eat.', 'I play the fiddle badly, but I play it loudly. That counts for something on a long trail.', 'Whatever lies ahead, I’d rather face it with this crew than any other.'],
  ['I never knew there could be this much sky. I want to remember all of it, every color, every cloud.', 'I’ve been writing in my own diary. Not as good as yours, I’m sure, but it’s honest.', 'When we get there I’ll plant a garden. Roses, I think. I’ll name each one after a place on this road.'],
  ['Are we nearly there yet? No? That’s all right. I like the wagon. It’s like a little house that moves.', 'I counted the stars last night. I got to four hundred before I fell asleep.', 'When we get to Oregon, can I have a dog? A big one, like in the stories?']
];
Story.mood = {
  start: ['The prairie opens wide and green.', 'Wild flowers nod beside the road, and the oxen settle into a steady walk.'],
  kansas: ['The land rolls like the sea.', 'Grass taller than the oxen sways on both sides of the road.'],
  blue: ['Creeks, cottonwoods and mosquitoes.', 'The trail climbs gently away from the Blue, and the horizon stretches on forever.'],
  kearny: ['The Platte unrolls like a silver road.', 'The Platte shimmers beside you, wide and shallow, for days on end.'],
  courthouse: ['Rocks begin to rise from the plain.', 'The land changes. Rock towers and bluffs break the flat horizon.'],
  chimney: ['A sky full of hawks.', 'Past Chimney Rock the ground grows stony, and the wind never rests.'],
  laramie: ['Sagebrush and red rock.', 'The air smells of sage. Far ahead, mountains hold up the sky.'],
  indrock: ['The Sweetwater winds beside you.', 'Granite domes rise like sleeping animals as you follow the Sweetwater west.'],
  southpass: ['The high, windy country.', 'Dry, open land stretches in every direction. Water is scarce and precious.'],
  hall: ['A land of lava and sagebrush.', 'Black rock and gray-green sage. The wind carries the smell of juniper.'],
  snake: ['Dust and canyons.', 'You follow the rim of the Snake River canyon, with the river far below.'],
  dalles: ['Fir trees and drizzle. Oregon, at last.', 'The air turns damp and green. The scent of fir fills the wagon.']
};
