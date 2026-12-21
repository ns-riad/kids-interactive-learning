/**
 * Simulations in the Science Lab (docs/plans/science-corner.md, section 6): our own simulators, and simulations by
 * PhET Interactive Simulations (University of Colorado Boulder) shown in a frame with their credit beside them.
 *
 * PhET's simulation files are licensed under CC BY-NC 4.0 (stated in each file): free for non-commercial use, with
 * the attribution near the point of use. We only show their pages in a frame and never copy their code; our own
 * simulators are written here from the science, in the spirit of PhET's design principles.
 */
import type { Bi } from '../../lib/types'
import type { ScienceClass } from './index'

type Base = {
  id: string
  /** The classes whose books cover the topic. */
  classes: ScienceClass[]
  title: Bi
  /** The book topic it belongs to, in a few words. */
  topic: Bi
  /** One line on what the child does. */
  blurb: Bi
  /** "Try this" prompts: open questions that steer exploring, PhET style. */
  tryThis: Bi[]
}
/** A simulator of our own (src/science/sims). */
export type OwnSim = Base & { kind: 'own' }
/** A PhET simulation, shown from phet.colorado.edu. `bn`: a Bangla translation exists. */
export type PhetSim = Base & { kind: 'phet'; slug: string; bn: boolean }
export type Sim = OwnSim | PhetSim

const b = (bn: string, en: string): Bi => ({ bn, en })

export const SIMS: Sim[] = [
  {
    kind: 'own',
    id: 'float-sink',
    classes: [3, 4, 5],
    title: b('ভাসে না ডোবে?', 'Float or sink?'),
    topic: b('পদার্থ ও পানি', 'Matter and water'),
    blurb: b('জিনিস পানিতে ছেড়ে দেখি, তারপর লবণ মিশিয়ে ডিম ভাসাই।', 'Drop things into water, then add salt to make an egg float.'),
    tryThis: [
      b('কাঠ, পেরেক আর পাথর ছেড়ে দেখো। কোনগুলো ভাসে?', 'Drop the wood, the nail and the stone. Which ones float?'),
      b('ডিমটি ডুবে যায়। শুধু লবণ বদলে কি ডিমটি ভাসাতে পারো?', 'The egg sinks. Can you make it float by changing only the salt?'),
      b('"ঘনত্ব দেখাও" চালু করো। যেগুলো ভাসে তাদের সংখ্যার মধ্যে মিল কী?', 'Turn on "Show density". What do the floating things have in common?'),
    ],
  },
  {
    kind: 'own',
    id: 'circuit',
    classes: [5],
    title: b('বাতি জ্বালাও', 'Light the bulb'),
    topic: b('বিদ্যুৎ', 'Electricity'),
    blurb: b('বর্তনীর ফাঁকে নানা জিনিস রেখে দেখি কোনটি বিদ্যুৎ চলতে দেয়।', 'Put things in a gap in the circuit to see which ones let electricity through.'),
    tryThis: [
      b('ফাঁকে প্রতিটি জিনিস রাখো। কোনগুলো বাতি জ্বালায়?', 'Put each thing in the gap. Which ones light the bulb?'),
      b('দুটি বাতি দিলে আলো কমে কেন? দুটি ব্যাটারি দিলে কী হয়?', 'Why are two bulbs dimmer? What do two cells do?'),
      b('পেনসিলের সিস দিয়ে বাতি কেমন জ্বলে?', 'How does the bulb glow with pencil lead in the gap?'),
    ],
  },
  {
    kind: 'own',
    id: 'shadows',
    classes: [3, 5],
    title: b('ছায়া বানাই', 'Shadow maker'),
    topic: b('আলো ও ছায়া', 'Light and shadow'),
    blurb: b('টর্চ আর দেয়ালের মাঝে বিড়াল সরিয়ে ছায়া বড়-ছোটো করি।', 'Move a cut-out cat between a torch and a wall to make its shadow grow and shrink.'),
    tryThis: [
      b('বিড়ালকে টর্চের কাছে আনো। ছায়ার কী হয়?', 'Move the cat close to the torch. What happens to the shadow?'),
      b('ছায়াকে ঠিক দ্বিগুণ লম্বা করতে পারো?', 'Can you make the shadow exactly twice as tall as the cat?'),
      b('পাতলা কাগজ আর স্বচ্ছ প্লাস্টিকের বিড়াল দিয়ে চেষ্টা করো।', 'Try a cat made of thin paper, then clear plastic.'),
    ],
  },
  {
    kind: 'own',
    id: 'magnets',
    classes: [3, 5],
    title: b('চুম্বকের খেলা', 'Magnet lab'),
    topic: b('চুম্বক', 'Magnets'),
    blurb: b('চুম্বক কোন জিনিস টানে, কত দূর থেকে টানে আর দুটি চুম্বক কী করে দেখি।', 'Find what a magnet pulls, from how far, and what two magnets do.'),
    tryThis: [
      b('সব জিনিস পরীক্ষা করে বাছাই করো: চুম্বক টানে, টানে না।', 'Test every thing and sort it: magnetic or not.'),
      b('ছোটো আর বড় চুম্বক কত দূর থেকে পেরেক টানে?', 'From how far do the small and big magnets pull the nail?'),
      b('দুটি চুম্বক: আগে ভাবো, তারপর ছেড়ে দাও। একটি উল্টে আবার দেখো।', 'Two magnets: guess, then let go. Flip one and try again.'),
    ],
  },
  {
    kind: 'own',
    id: 'heat-water',
    classes: [3, 4],
    title: b('পানি গরম ও ঠান্ডা', 'Heat and cool water'),
    topic: b('পদার্থের অবস্থা', 'States of matter'),
    blurb: b('বরফ গরম করে পানি, তারপর বাষ্প বানাই আর থার্মোমিটার ও লেখচিত্র দেখি।', 'Heat ice into water and then steam, and watch the thermometer and the graph.'),
    tryThis: [
      b('বরফকে ফুটন্ত পানি পর্যন্ত নাও। লেখচিত্রে সমান জায়গা কোথায়?', 'Take the ice all the way to boiling. Where is the graph flat?'),
      b('ঢাকনা দাও। ঢাকনার নিচে কী জমে?', 'Put the lid on. What collects under it?'),
      b('চুলা বন্ধ করো। পানি কত পর্যন্ত ঠান্ডা হয়?', 'Turn the stove off. How cool does the water get?'),
    ],
  },
  {
    kind: 'own',
    id: 'germination',
    classes: [4],
    title: b('বীজের টাইম-ল্যাপস', 'Seed time-lapse'),
    topic: b('বীজের অঙ্কুরোদগম', 'Seeds sprouting'),
    blurb: b('চারটি টবে পানি, বাতাস আর উষ্ণতা বদলে এক সপ্তাহ কয়েক সেকেন্ডে দেখি।', 'Change water, air and warmth in four pots and watch a week pass in seconds.'),
    tryThis: [
      b('একটি টবে পানি বন্ধ করো, বাকি সব একই রাখো। সপ্তাহ চালাও।', 'Turn off water in one pot and keep everything else the same. Play the week.'),
      b('বাতাস আর উষ্ণতার জন্যও ন্যায্য পরীক্ষা বানাও।', 'Make fair tests for air and warmth too.'),
      b('শুধু পানি পেলে বীজের কী হয়?', 'What happens to a seed that gets only water?'),
    ],
  },
  {
    kind: 'own',
    id: 'soil-drain',
    classes: [3],
    title: b('কোন মাটি পানি ধরে?', 'Which soil holds water?'),
    topic: b('মাটি', 'Soil'),
    blurb: b('বালু, দোআঁশ আর এঁটেল মাটিতে পানি ঢেলে দেখি কোনটি কত পানি ঝরায়।', 'Pour water on sand, garden soil and clay and see how much drips through each.'),
    tryThis: [
      b('তিনটিতে একই পরিমাণ পানি ঢালো। কোন গ্লাস আগে ভরে?', 'Pour the same amount on all three. Which glass fills first?'),
      b('শুধু এক মাটিতে বেশি পানি দিলে পরীক্ষাটি কি ন্যায্য থাকে?', 'If one soil gets more water, is the test still fair?'),
      b('গাছের জন্য কোন মাটি ভালো বলে মনে হয়? কেন?', 'Which soil seems best for plants? Why?'),
    ],
  },
  {
    kind: 'own',
    id: 'rolling',
    classes: [5],
    title: b('বল গড়াও', 'Roll the ball'),
    topic: b('ঘর্ষণ', 'Friction'),
    blurb: b('বরফ, মেঝে, কার্পেট, ঘাস আর বালুতে বল গড়িয়ে দেখি ঘর্ষণ কীভাবে থামায়।', 'Roll a ball on ice, a floor, carpet, grass and sand and see how friction stops it.'),
    tryThis: [
      b('একই জোরে পাঁচটি তলে গড়াও। কোথায় সবচেয়ে দূরে যায়?', 'Roll with the same push on all five. Where does it go furthest?'),
      b('ঘাসে বলকে লক্ষ্যে থামাতে কত জোর লাগে? মেঝেতে?', 'How hard a push stops it in the target on grass? On the floor?'),
      b('বালুতে কি লক্ষ্যে পৌঁছানো যায়?', 'Can you reach the target on sand at all?'),
    ],
  },
  {
    kind: 'own',
    id: 'lever',
    classes: [5],
    title: b('পাথর তোলো', 'Lift the stone'),
    topic: b('সরল যন্ত্র', 'Simple machines'),
    blurb: b('তক্তার নিচের ঠেকনা সরিয়ে দেখি অল্প ঠেলায় ভারী পাথর তোলা যায় কি না।', 'Move the pivot under a plank and see if a small push can lift a heavy stone.'),
    tryThis: [
      b('ঠেকনা মাঝখানে রাখো। কত জোর লাগে?', 'Put the pivot in the middle. How much push is needed?'),
      b('ঠেকনা পাথরের দিকে সরাও। দরকারি ঠেলার কী হয়?', 'Move the pivot towards the stone. What happens to the push needed?'),
      b('সবচেয়ে ভারী পাথর তুলতে ঠেকনা কোথায় রাখতে হবে?', 'Where must the pivot go to lift the heaviest stone?'),
    ],
  },
  {
    kind: 'phet',
    id: 'states-of-matter',
    slug: 'states-of-matter-basics',
    bn: true,
    classes: [3, 4],
    title: b('পদার্থের অবস্থা', 'States of matter'),
    topic: b('কঠিন, তরল ও বায়বীয়', 'Solid, liquid and gas'),
    blurb: b('কণাগুলো গরম আর ঠান্ডা করে দেখি কীভাবে বরফ পানি হয়, পানি বাষ্প হয়।', 'Heat and cool the particles to see ice turn to water and water to steam.'),
    tryThis: [
      b('পানিকে কঠিন থেকে বায়বীয় করো। কণাগুলোর চলন কীভাবে বদলায়?', 'Take water from solid to gas. How does the way the particles move change?'),
      b('তাপ বন্ধ করে ঠান্ডা করো। আগে কী হয়?', 'Turn off the heat and cool it. What happens first?'),
    ],
  },
  {
    kind: 'phet',
    id: 'magnet-compass',
    slug: 'magnet-and-compass',
    bn: false,
    classes: [3, 5],
    title: b('চুম্বক ও কম্পাস', 'Magnet and compass'),
    topic: b('চুম্বক', 'Magnets'),
    blurb: b('চুম্বক সরিয়ে দেখি কম্পাসের কাঁটা কোন দিকে ঘোরে।', 'Move a magnet and watch which way the compass needle turns.'),
    tryThis: [
      b('চুম্বক উল্টে দাও। কম্পাসের কাঁটার কী হয়?', 'Flip the magnet. What happens to the compass needle?'),
      b('চুম্বক দূরে সরালে টান কমে না বাড়ে?', 'Does the pull get weaker or stronger as the magnet moves away?'),
    ],
  },
  {
    kind: 'phet',
    id: 'buoyancy',
    slug: 'buoyancy-basics',
    bn: true,
    classes: [4, 5],
    title: b('প্লবতা', 'Buoyancy'),
    topic: b('ভাসা ও ডোবা', 'Floating and sinking'),
    blurb: b('ব্লক পানিতে রেখে দেখি পানি কতটা ঠেলে তোলে।', 'Put blocks in a pool and see how hard the water pushes up.'),
    tryThis: [
      b('একই মাপের দুটি ব্লক নাও, একটি হালকা, একটি ভারী। কোনটি ভাসে?', 'Take two blocks of the same size, one light and one heavy. Which one floats?'),
      b('তরল বদলে দাও। এখন কী হয়?', 'Change the liquid. What happens now?'),
    ],
  },
  {
    kind: 'phet',
    id: 'density',
    slug: 'density',
    bn: true,
    classes: [5],
    title: b('ঘনত্ব', 'Density'),
    topic: b('পদার্থের ধর্ম', 'Properties of matter'),
    blurb: b('ভর আর আয়তন বদলে দেখি কোন ব্লক ভাসে।', 'Change mass and volume and see which blocks float.'),
    tryThis: [
      b('ব্লকের আয়তন বাড়াও কিন্তু ভর একই রাখো। ভাসে না ডোবে?', 'Make a block bigger but keep its mass. Does it float or sink?'),
      b('রহস্য ব্লকগুলোর ঘনত্ব মেপে বলো এগুলো কী দিয়ে তৈরি।', 'Measure the mystery blocks and say what they are made of.'),
    ],
  },
  {
    kind: 'phet',
    id: 'circuits',
    slug: 'circuit-construction-kit-dc',
    bn: true,
    classes: [5],
    title: b('বর্তনী তৈরি', 'Build a circuit'),
    topic: b('বিদ্যুৎ', 'Electricity'),
    blurb: b('ব্যাটারি, তার আর বাল্ব জুড়ে বাতি জ্বালাই।', 'Join a battery, wires and a bulb to light it up.'),
    tryThis: [
      b('একটি ব্যাটারি আর একটি বাল্ব দিয়ে বাল্বটি জ্বালাও।', 'Light one bulb with one battery.'),
      b('আরেকটি বাল্ব যোগ করো। বাল্বগুলো কি আগের চেয়ে উজ্জ্বল?', 'Add a second bulb. Are the bulbs brighter than before?'),
      b('পয়সা, পেনসিলের সিস আর রাবার দিয়ে দেখো কোনটি বিদ্যুৎ চলতে দেয়।', 'Try a coin, a pencil lead and an eraser. Which ones let the current through?'),
    ],
  },
  {
    kind: 'phet',
    id: 'balancing',
    slug: 'balancing-act',
    bn: true,
    classes: [5],
    title: b('সাম্যের খেলা', 'Balancing act'),
    topic: b('লিভার ও বল', 'Levers and forces'),
    blurb: b('ঢেঁকির মতো তক্তায় ভার বসিয়ে সমান করি।', 'Balance weights on a plank, like a dheki.'),
    tryThis: [
      b('ভারী জিনিসটি মাঝের কাছে রাখো, হালকাটি দূরে। কি সমান হয়?', 'Put the heavy thing near the middle and the light one far out. Does it balance?'),
      b('অনুমান করো কোন দিকে হেলবে, তারপর খুঁটি সরিয়ে দেখো।', 'Guess which way it will tip, then remove the supports.'),
    ],
  },
  {
    kind: 'phet',
    id: 'forces-motion',
    slug: 'forces-and-motion-basics',
    bn: true,
    classes: [4, 5],
    title: b('বল ও গতি', 'Forces and motion'),
    topic: b('বল', 'Force'),
    blurb: b('দড়ি টানাটানি আর ঠেলা দিয়ে দেখি জিনিস কীভাবে চলে।', 'Play tug of war and push things to see how they move.'),
    tryThis: [
      b('দুই দলের টান সমান হলে কী হয়?', 'What happens when both teams pull equally hard?'),
      b('ভারী বাক্স আর হালকা বাক্স একই জোরে ঠেলো। কোনটি দ্রুত চলে?', 'Push a heavy box and a light box equally hard. Which one speeds up faster?'),
    ],
  },
  {
    kind: 'phet',
    id: 'friction',
    slug: 'friction',
    bn: true,
    classes: [5],
    title: b('ঘর্ষণ', 'Friction'),
    topic: b('বল ও শক্তি', 'Force and energy'),
    blurb: b('দুটি বই ঘষে দেখি ঘর্ষণে কীভাবে গরম হয়।', 'Rub two books together and see friction make heat.'),
    tryThis: [b('বই দুটি জোরে জোরে ঘষো। কণাগুলোর কী হয়?', 'Rub the books hard. What happens to the particles?')],
  },
  {
    kind: 'phet',
    id: 'energy-forms',
    slug: 'energy-forms-and-changes',
    bn: true,
    classes: [4, 5],
    title: b('শক্তির রূপ ও পরিবর্তন', 'Energy forms and changes'),
    topic: b('শক্তি', 'Energy'),
    blurb: b('সূর্য, পানি আর সাইকেল থেকে শক্তি এক রূপ থেকে আরেক রূপে যায়।', 'Follow energy from the sun, water or a bicycle as it changes form.'),
    tryThis: [
      b('পানি গরম করো। শক্তি কোথা থেকে কোথায় যায়?', 'Heat some water. Where does the energy come from and where does it go?'),
      b('সাইকেল চালিয়ে বাল্ব জ্বালাও।', 'Pedal the bicycle to light the bulb.'),
    ],
  },
  {
    kind: 'phet',
    id: 'gravity-orbits',
    slug: 'gravity-and-orbits',
    bn: true,
    classes: [4, 5],
    title: b('মহাকর্ষ ও কক্ষপথ', 'Gravity and orbits'),
    topic: b('পৃথিবী ও আকাশ', 'Earth and sky'),
    blurb: b('পৃথিবী সূর্যের চারপাশে আর চাঁদ পৃথিবীর চারপাশে কীভাবে ঘোরে দেখি।', 'See how the Earth goes round the Sun and the Moon round the Earth.'),
    tryThis: [b('মহাকর্ষ বন্ধ করে দাও। পৃথিবীর কী হয়?', 'Turn gravity off. What happens to the Earth?'), b('সূর্যকে আরও ভারী করো। কক্ষপথ কীভাবে বদলায়?', 'Make the Sun heavier. How does the orbit change?')],
  },
  {
    kind: 'phet',
    id: 'light-optics',
    slug: 'geometric-optics-basics',
    bn: true,
    classes: [5],
    title: b('আলো ও লেন্স', 'Light and lenses'),
    topic: b('আলো', 'Light'),
    blurb: b('লেন্স আর আয়নায় আলোর রেখা কীভাবে চলে দেখি।', 'See how rays of light travel through lenses and off mirrors.'),
    tryThis: [
      b('বস্তুটি লেন্সের কাছে আনো। ছবিটি বড় হয় না ছোট?', 'Move the object closer to the lens. Does the image get bigger or smaller?'),
      b('আয়না বেছে নিয়ে দেখো আলো কোন দিকে ফেরে।', 'Choose the mirror and see which way the light bounces.'),
    ],
  },
  {
    kind: 'phet',
    id: 'color-vision',
    slug: 'color-vision',
    bn: true,
    classes: [5],
    title: b('রঙ দেখা', 'Colour vision'),
    topic: b('আলো', 'Light'),
    blurb: b('লাল, সবুজ আর নীল আলো মিশিয়ে নতুন রঙ বানাই।', 'Mix red, green and blue light to make new colours.'),
    tryThis: [
      b('লাল আর সবুজ আলো একসাথে জ্বালাও। কোন রঙ দেখো?', 'Turn on red and green together. What colour do you see?'),
      b('তিনটি আলোই পুরো জোরে দাও। কী হয়?', 'Turn all three up fully. What happens?'),
    ],
  },
]

export const simById = (id: string) => SIMS.find((s) => s.id === id)
export const simsForClass = (c: ScienceClass) => SIMS.filter((s) => s.classes.includes(c))

/** The simulation's page on PhET, in Bangla when asked and translated. */
export const phetUrl = (s: PhetSim, lang: 'bn' | 'en') => `https://phet.colorado.edu/sims/html/${s.slug}/latest/${s.slug}_${lang === 'bn' && s.bn ? 'bn' : 'en'}.html`

/** PhET's required attribution, unchanged (a translation is allowed, so the Bangla page shows both). */
export const PHET_CREDIT = 'Simulation by PhET Interactive Simulations, University of Colorado Boulder, licensed under CC BY-NC 4.0 (https://phet.colorado.edu).'
export const PHET_CREDIT_BN = 'সিমুলেশন: PhET Interactive Simulations, ইউনিভার্সিটি অফ কলোরাডো বোল্ডার, CC BY-NC 4.0 লাইসেন্সে (https://phet.colorado.edu)।'

/** Progress key: the child ran an own simulator's challenge, or opened a PhET simulation. */
export const simKey = (id: string) => `sci:sim:${id}`
