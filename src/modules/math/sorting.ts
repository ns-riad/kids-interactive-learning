/**
 * Colour and shape sorting (Pre-School Math): rounds and levels, without any screen code.
 * A round is a few baskets and items; every item belongs in exactly one basket.
 * Levels go from two colour baskets (ages 1 to 3) to three kinds (fruit, animal, vehicle).
 * Rounds hold no text in one language: names are Bi and picked when drawn, so a language switch
 * changes every word at once without changing the round.
 */
import type { AgeBand, Bi } from '../../lib/types'

export type SortMode = 'colour' | 'shape' | 'kind'

export type ColourId = 'red' | 'blue' | 'yellow' | 'green' | 'orange' | 'purple'
export const sortColours: Record<ColourId, { name: Bi; hex: string }> = {
  red: { name: { bn: 'লাল', en: 'red' }, hex: '#e53935' },
  blue: { name: { bn: 'নীল', en: 'blue' }, hex: '#1e6fe0' },
  yellow: { name: { bn: 'হলুদ', en: 'yellow' }, hex: '#f5c000' },
  green: { name: { bn: 'সবুজ', en: 'green' }, hex: '#2e9e4f' },
  orange: { name: { bn: 'কমলা', en: 'orange' }, hex: '#ff7a1a' },
  purple: { name: { bn: 'বেগুনি', en: 'purple' }, hex: '#8e44ad' },
}

export type SortShapeId = 'circle' | 'square' | 'triangle' | 'star' | 'heart'
export const sortShapes: Record<SortShapeId, Bi> = {
  circle: { bn: 'বৃত্ত', en: 'circle' },
  square: { bn: 'বর্গ', en: 'square' },
  triangle: { bn: 'ত্রিভুজ', en: 'triangle' },
  star: { bn: 'তারা', en: 'star' },
  heart: { bn: 'হার্ট', en: 'heart' },
}

export type KindId = 'fruit' | 'animal' | 'vehicle'
export const sortKinds: Record<KindId, { name: Bi; items: { emoji: string; name: Bi }[] }> = {
  fruit: {
    name: { bn: 'ফল', en: 'fruit' },
    items: [
      { emoji: '🍎', name: { bn: 'আপেল', en: 'apple' } },
      { emoji: '🍌', name: { bn: 'কলা', en: 'banana' } },
      { emoji: '🍇', name: { bn: 'আঙুর', en: 'grapes' } },
      { emoji: '🥭', name: { bn: 'আম', en: 'mango' } },
      { emoji: '🍉', name: { bn: 'তরমুজ', en: 'watermelon' } },
      { emoji: '🍊', name: { bn: 'কমলা', en: 'orange' } },
      { emoji: '🍍', name: { bn: 'আনারস', en: 'pineapple' } },
    ],
  },
  animal: {
    name: { bn: 'প্রাণী', en: 'animal' },
    items: [
      { emoji: '🐱', name: { bn: 'বিড়াল', en: 'cat' } },
      { emoji: '🐶', name: { bn: 'কুকুর', en: 'dog' } },
      { emoji: '🐄', name: { bn: 'গরু', en: 'cow' } },
      { emoji: '🐘', name: { bn: 'হাতি', en: 'elephant' } },
      { emoji: '🐯', name: { bn: 'বাঘ', en: 'tiger' } },
      { emoji: '🐰', name: { bn: 'খরগোশ', en: 'rabbit' } },
      { emoji: '🐐', name: { bn: 'ছাগল', en: 'goat' } },
    ],
  },
  vehicle: {
    name: { bn: 'যানবাহন', en: 'vehicle' },
    items: [
      { emoji: '🚗', name: { bn: 'গাড়ি', en: 'car' } },
      { emoji: '🚌', name: { bn: 'বাস', en: 'bus' } },
      { emoji: '🚲', name: { bn: 'সাইকেল', en: 'bicycle' } },
      { emoji: '🚂', name: { bn: 'রেলগাড়ি', en: 'train' } },
      { emoji: '✈️', name: { bn: 'উড়োজাহাজ', en: 'aeroplane' } },
      { emoji: '⛵', name: { bn: 'নৌকা', en: 'boat' } },
      { emoji: '🛺', name: { bn: 'অটোরিকশা', en: 'auto rickshaw' } },
    ],
  },
}

export type SortBasket = { id: string; name: Bi; colour?: ColourId; shape?: SortShapeId; kind?: KindId }
export type SortItem = { id: string; basket: string; name: Bi; colour?: ColourId; shape?: SortShapeId; emoji?: string }
export type SortRound = { level: number; mode: SortMode; baskets: SortBasket[]; items: SortItem[] }

/** The levels, easiest first. Level numbers shown to children start at 1 (index + 1). */
export const sortLevels: { mode: SortMode; baskets: number; items: number }[] = [
  { mode: 'colour', baskets: 2, items: 4 },
  { mode: 'colour', baskets: 3, items: 6 },
  { mode: 'shape', baskets: 2, items: 4 },
  { mode: 'shape', baskets: 3, items: 6 },
  { mode: 'kind', baskets: 2, items: 6 },
  { mode: 'kind', baskets: 3, items: 6 },
]

/** What the child is asked to do, per sorting mode. */
export const sortPrompts: Record<SortMode, Bi> = {
  colour: { bn: 'একই রঙের ঝুড়িতে রাখো', en: 'Put each one in the basket of the same colour' },
  shape: { bn: 'একই আকারের ঝুড়িতে রাখো', en: 'Put each one in the basket of the same shape' },
  kind: { bn: 'কোনটি কোন দলের? ঠিক ঝুড়িতে রাখো', en: 'Which group is it? Put it in the right basket' },
}

/** First level for an age band: the little ones start with two colours, ages 4 to 6 with shapes. */
export const startLevel = (age: AgeBand | null) => (age === '1-3' ? 0 : age === '4-6' ? 2 : 0)

/** Clean rounds (no wrong basket) in a row that move a child up one level. */
export const CLEAN_TO_LEVEL_UP = 2

/** The level after a finished round, given clean rounds in a row at this level (this one included). */
export const levelAfter = (level: number, cleanInARow: number) => (cleanInARow >= CLEAN_TO_LEVEL_UP ? Math.min(level + 1, sortLevels.length - 1) : level)

/** True when the item belongs in that basket. */
export const fits = (item: SortItem, basketId: string) => item.basket === basketId

const keysOf = <K extends string>(r: Record<K, unknown>) => Object.keys(r) as K[]

/** Builds one round of a level. `rand` defaults to Math.random. */
export function makeSortRound(level: number, rand: () => number = Math.random): SortRound {
  const lv = sortLevels[Math.max(0, Math.min(level, sortLevels.length - 1))]
  const pick = <T>(arr: T[]) => arr[Math.floor(rand() * arr.length)]
  const shuffle = <T>(arr: T[]) => {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  // Each basket gets at least one item: deal the items round-robin over the baskets.
  const owners = shuffle(Array.from({ length: lv.items }, (_, i) => i % lv.baskets))
  let baskets: SortBasket[]
  let items: SortItem[]

  if (lv.mode === 'colour') {
    const cs = shuffle(keysOf(sortColours)).slice(0, lv.baskets)
    baskets = cs.map((c) => ({ id: c, name: sortColours[c].name, colour: c }))
    items = owners.map((b, i) => {
      const colour = cs[b]
      const shape = pick(keysOf(sortShapes))
      const cn = sortColours[colour].name
      const sn = sortShapes[shape]
      return { id: `i${i}`, basket: colour, colour, shape, name: { bn: `${cn.bn} ${sn.bn}`, en: `${cn.en} ${sn.en}` } }
    })
  } else if (lv.mode === 'shape') {
    const ss = shuffle(keysOf(sortShapes)).slice(0, lv.baskets)
    baskets = ss.map((s) => ({ id: s, name: sortShapes[s], shape: s }))
    items = owners.map((b, i) => {
      const shape = ss[b]
      // Any colour, so the colour gives no hint.
      const colour = pick(keysOf(sortColours))
      const cn = sortColours[colour].name
      const sn = sortShapes[shape]
      return { id: `i${i}`, basket: shape, colour, shape, name: { bn: `${cn.bn} ${sn.bn}`, en: `${cn.en} ${sn.en}` } }
    })
  } else {
    const ks: KindId[] = lv.baskets === 2 ? shuffle<KindId>(['fruit', 'animal']) : shuffle(keysOf(sortKinds)).slice(0, lv.baskets)
    baskets = ks.map((k) => ({ id: k, name: sortKinds[k].name, kind: k }))
    const pools = ks.map((k) => shuffle(sortKinds[k].items))
    items = owners.map((b, i) => {
      const it = pools[b].pop()!
      return { id: `i${i}`, basket: ks[b], emoji: it.emoji, name: it.name }
    })
  }
  return { level, mode: lv.mode, baskets, items }
}
