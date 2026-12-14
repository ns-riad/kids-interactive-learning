/**
 * Bangla word bank: EDIT HERE to add words.
 * Each word has a category (fish, fruit, flower...), so quizzes can ask things like
 * "Which fish starts with ক?". Pictures are an emoji or a crop of a book page.
 *
 * id: short and stable (used in quiz history), written in English letters.
 */
import type { Bi } from '../../lib/types'
import type { Pic } from '../curriculum/types'

export type WordCategory =
  | 'fish' | 'fruit' | 'flower' | 'bird' | 'animal' | 'food' | 'vegetable'
  | 'thing' | 'home' | 'nature' | 'body' | 'person' | 'work' | 'vehicle'

export const categories: Record<WordCategory, Bi> = {
  fish: { bn: 'মাছ', en: 'Fish' },
  fruit: { bn: 'ফল', en: 'Fruit' },
  flower: { bn: 'ফুল', en: 'Flower' },
  bird: { bn: 'পাখি', en: 'Bird' },
  animal: { bn: 'প্রাণী', en: 'Animal' },
  food: { bn: 'খাবার', en: 'Food' },
  vegetable: { bn: 'সবজি', en: 'Vegetable' },
  thing: { bn: 'জিনিস', en: 'Thing' },
  home: { bn: 'ঘরবাড়ি', en: 'Home' },
  nature: { bn: 'প্রকৃতি', en: 'Nature' },
  body: { bn: 'শরীর', en: 'Body' },
  person: { bn: 'মানুষ', en: 'People' },
  work: { bn: 'কাজ', en: 'Work' },
  vehicle: { bn: 'যানবাহন', en: 'Vehicle' },
}

export type Word = {
  id: string
  bn: string
  en: string
  /** The letter the word is filed under (usually its first letter). */
  letter: string
  cat: WordCategory
  pic: Pic
}

/** Crop of a Class 1 Bangla page (printed page number, box in percent). */
const b1 = (page: number, x: number, y: number, w: number, h: number): Pic => ({ crop: { page, x, y, w, h } })
const em = (emoji: string): Pic => ({ emoji })

export const bnWords: Word[] = [
  // ক
  { id: 'kol', bn: 'কল', en: 'tap', letter: 'ক', cat: 'home', pic: b1(26, 10, 21, 28, 12.6) },
  { id: 'kola', bn: 'কলা', en: 'banana', letter: 'ক', cat: 'fruit', pic: b1(27, 15.5, 11.5, 14, 8.5) },
  { id: 'koi', bn: 'কই', en: 'climbing perch', letter: 'ক', cat: 'fish', pic: em('🐟') },
  { id: 'kodom', bn: 'কদম', en: 'kadam flower', letter: 'ক', cat: 'flower', pic: em('🌼') },
  { id: 'kak', bn: 'কাক', en: 'crow', letter: 'ক', cat: 'bird', pic: em('🐦‍⬛') },
  { id: 'kokil', bn: 'কোকিল', en: 'cuckoo (koel)', letter: 'ক', cat: 'bird', pic: em('🐦') },
  { id: 'kabab', bn: 'কাবাব', en: 'kebab', letter: 'ক', cat: 'food', pic: em('🍢') },
  { id: 'kathal', bn: 'কাঁঠাল', en: 'jackfruit', letter: 'ক', cat: 'fruit', pic: em('🍈') },
  { id: 'kumra', bn: 'কুমড়া', en: 'pumpkin', letter: 'ক', cat: 'vegetable', pic: em('🎃') },
  { id: 'kukur', bn: 'কুকুর', en: 'dog', letter: 'ক', cat: 'animal', pic: em('🐕') },
  { id: 'kolom', bn: 'কলম', en: 'pen', letter: 'ক', cat: 'thing', pic: em('🖊️') },
  // খ
  { id: 'khoi', bn: 'খই', en: 'puffed rice', letter: 'খ', cat: 'food', pic: b1(26, 10, 34.6, 28, 12.6) },
  { id: 'khor', bn: 'খড়', en: 'straw', letter: 'খ', cat: 'nature', pic: b1(27, 39.5, 11.5, 21, 9.5) },
  { id: 'khorgosh', bn: 'খরগোশ', en: 'rabbit', letter: 'খ', cat: 'animal', pic: em('🐇') },
  { id: 'khejur', bn: 'খেজুর', en: 'date fruit', letter: 'খ', cat: 'fruit', pic: em('🌴') },
  // গ
  { id: 'gom', bn: 'গম', en: 'wheat', letter: 'গ', cat: 'food', pic: b1(26, 10, 48.6, 28, 12.6) },
  { id: 'goyna', bn: 'গয়না', en: 'jewellery', letter: 'গ', cat: 'thing', pic: b1(27, 62, 12, 22, 19) },
  { id: 'goru', bn: 'গরু', en: 'cow', letter: 'গ', cat: 'animal', pic: em('🐄') },
  { id: 'golap', bn: 'গোলাপ', en: 'rose', letter: 'গ', cat: 'flower', pic: em('🌹') },
  // ঘ
  { id: 'ghor', bn: 'ঘর', en: 'house', letter: 'ঘ', cat: 'home', pic: b1(26, 10, 62.6, 28, 12.6) },
  { id: 'ghori', bn: 'ঘড়ি', en: 'clock', letter: 'ঘ', cat: 'thing', pic: b1(27, 14.5, 26, 13, 10) },
  { id: 'ghuri', bn: 'ঘুড়ি', en: 'kite', letter: 'ঘ', cat: 'thing', pic: em('🪁') },
  // ঙ (never at the start of a word)
  { id: 'langol', bn: 'লাঙল', en: 'plough', letter: 'ঙ', cat: 'work', pic: b1(26, 3.5, 75, 34, 16) },
  { id: 'bang', bn: 'ব্যাঙ', en: 'frog', letter: 'ঙ', cat: 'animal', pic: b1(27, 42, 25, 16, 11) },
]

const byId = new Map(bnWords.map((w) => [w.id, w]))
export const bnWord = (id: string): Word => {
  const w = byId.get(id)
  if (!w) throw new Error(`Unknown word id: ${id}`)
  return w
}
export const wordsForLetter = (letter: string) => bnWords.filter((w) => w.letter === letter)
