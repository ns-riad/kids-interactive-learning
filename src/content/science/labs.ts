/**
 * Build it (docs/plans/science-corner.md, section 6): before running one of our own simulators, the child sets up
 * the bench by dragging each thing to its place. Two things on the tray do not belong, so the child has to think
 * about what the experiment needs. The drawings of the things are in src/science/lab/items.tsx.
 */
import type { Bi } from '../../lib/types'

export type LabZone = {
  id: string
  /** Centre of the drop place on the 360 x 220 bench. */
  x: number
  y: number
  label: Bi
  /** The thing that belongs here. */
  needs: string
}

export type LabSpec = {
  /** The own simulator this bench opens (src/content/science/sims.ts). */
  sim: string
  /** What the child is setting up, in one line. */
  goal: Bi
  zones: LabZone[]
  /** Things on the tray that are not needed. */
  distractors: string[]
  /** Lines drawn between two zones once both are filled (wires, a light beam). */
  links?: [string, string][]
}

const b = (bn: string, en: string): Bi => ({ bn, en })

export const LABS: LabSpec[] = [
  {
    sim: 'float-sink',
    goal: b('লবণ পানিতে ডিম ভাসানোর পরীক্ষা সাজাও।', 'Set up the salty water egg test.'),
    zones: [
      { id: 'bench', x: 180, y: 150, label: b('টেবিলে', 'On the bench'), needs: 'beaker' },
      { id: 'drop', x: 180, y: 60, label: b('পানিতে ছাড়বে', 'To drop in'), needs: 'egg' },
      { id: 'spoon', x: 70, y: 110, label: b('মেশাবে', 'To stir in'), needs: 'salt' },
    ],
    distractors: ['torch', 'magnet'],
  },
  {
    sim: 'circuit',
    goal: b('ব্যাটারি, সুইচ আর বাতি দিয়ে বর্তনী বানাও।', 'Build a circuit with a cell, a switch and a bulb.'),
    zones: [
      { id: 'cell', x: 70, y: 140, label: b('শক্তির উৎস', 'Power'), needs: 'battery' },
      { id: 'switch', x: 180, y: 60, label: b('চালু-বন্ধ', 'On and off'), needs: 'switch' },
      { id: 'bulb', x: 290, y: 140, label: b('আলো', 'Light'), needs: 'bulb' },
    ],
    distractors: ['eraser', 'feather'],
    links: [
      ['cell', 'switch'],
      ['switch', 'bulb'],
      ['bulb', 'cell'],
    ],
  },
  {
    sim: 'shadows',
    goal: b('টর্চ, বিড়াল আর দেয়াল দিয়ে ছায়া বানানোর ব্যবস্থা করো।', 'Arrange a torch, a cut-out cat and a screen to make a shadow.'),
    zones: [
      { id: 'light', x: 60, y: 120, label: b('আলোর উৎস', 'Light source'), needs: 'torch' },
      { id: 'middle', x: 180, y: 120, label: b('মাঝখানে', 'In between'), needs: 'cat' },
      { id: 'wall', x: 300, y: 120, label: b('পর্দা', 'Screen'), needs: 'screen' },
    ],
    distractors: ['salt', 'battery'],
    links: [
      ['light', 'middle'],
      ['middle', 'wall'],
    ],
  },
  {
    sim: 'magnets',
    goal: b('চুম্বক কোনটি টানে, পরীক্ষার জন্য সাজাও।', 'Set up a test of what a magnet pulls.'),
    zones: [
      { id: 'hand', x: 70, y: 110, label: b('পরীক্ষক', 'The tester'), needs: 'magnet' },
      { id: 'plateA', x: 210, y: 140, label: b('পরীক্ষার জিনিস ১', 'Test thing 1'), needs: 'nails' },
      { id: 'plateB', x: 300, y: 140, label: b('পরীক্ষার জিনিস ২', 'Test thing 2'), needs: 'clip' },
    ],
    distractors: ['thermometer', 'seeds'],
  },
  {
    sim: 'heat-water',
    goal: b('বরফ গরম করে তাপমাত্রা মাপার ব্যবস্থা করো।', 'Set up heating ice and measuring its temperature.'),
    zones: [
      { id: 'stand', x: 180, y: 78, label: b('স্ট্যান্ডের ওপর', 'On the stand'), needs: 'ice' },
      { id: 'under', x: 180, y: 170, label: b('নিচে তাপ', 'Heat below'), needs: 'burner' },
      { id: 'measure', x: 290, y: 78, label: b('মাপবে', 'To measure'), needs: 'thermometer' },
    ],
    distractors: ['magnet', 'ball'],
  },
  {
    sim: 'germination',
    goal: b('বীজ গজানোর পরীক্ষা সাজাও।', 'Set up a seed sprouting test.'),
    zones: [
      { id: 'tray', x: 180, y: 150, label: b('পাত্রে', 'In the dish'), needs: 'cotton' },
      { id: 'on', x: 180, y: 60, label: b('তুলার ওপর', 'On the cotton'), needs: 'seeds' },
      { id: 'water', x: 300, y: 110, label: b('ভেজাবে', 'To wet it'), needs: 'jug' },
    ],
    distractors: ['battery', 'salt'],
  },
  {
    sim: 'soil-drain',
    goal: b('কোন মাটি পানি ধরে, পরীক্ষাটি সাজাও।', 'Set up the which-soil-holds-water test.'),
    zones: [
      { id: 'top', x: 180, y: 60, label: b('স্ট্যান্ডের ওপর', 'On the stand'), needs: 'funnel' },
      { id: 'below', x: 180, y: 160, label: b('নিচে', 'Below'), needs: 'glass' },
      { id: 'pour', x: 300, y: 60, label: b('ঢালবে', 'To pour'), needs: 'jug' },
    ],
    distractors: ['bulb', 'egg'],
    links: [['top', 'below']],
  },
  {
    sim: 'rolling',
    goal: b('বল কত দূর গড়ায়, মাপার ব্যবস্থা করো।', 'Set up measuring how far a ball rolls.'),
    zones: [
      { id: 'start', x: 60, y: 130, label: b('শুরুর দাগে', 'At the start line'), needs: 'ball' },
      { id: 'along', x: 190, y: 160, label: b('পথ বরাবর', 'Along the lane'), needs: 'ruler' },
      { id: 'target', x: 300, y: 90, label: b('লক্ষ্য', 'Target'), needs: 'flag' },
    ],
    distractors: ['magnet', 'thermometer'],
  },
  {
    sim: 'lever',
    goal: b('তক্তা আর ঠেকনা দিয়ে পাথর তোলার লিভার বানাও।', 'Build a lever from a plank and a pivot to lift a stone.'),
    zones: [
      { id: 'ground', x: 180, y: 170, label: b('নিচে ঠেকনা', 'Pivot underneath'), needs: 'wedge' },
      { id: 'across', x: 180, y: 80, label: b('ওপরে আড়াআড়ি', 'Across the top'), needs: 'plank' },
      { id: 'end', x: 60, y: 80, label: b('এক মাথায় ভার', 'Load at one end'), needs: 'stone' },
    ],
    distractors: ['bulb', 'cotton'],
  },
]

export const labFor = (simId: string) => LABS.find((l) => l.sim === simId)

/** Progress key: the child set up this bench correctly. */
export const buildKey = (simId: string) => `sci:build:${simId}`
