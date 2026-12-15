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
  // Vowel lessons 10 to 15 and lessons 8, 17 (pictures from the book)
  { id: 'ashok', bn: 'অশোক', en: 'ashoka flower', letter: 'অ', cat: 'flower', pic: b1(15, 9.5, 18.5, 28, 13.5) },
  { id: 'am', bn: 'আম', en: 'mango', letter: 'আ', cat: 'fruit', pic: b1(15, 11, 32, 24.5, 15) },
  { id: 'it', bn: 'ইট', en: 'brick', letter: 'ই', cat: 'thing', pic: b1(16, 9.5, 22, 28, 12.5) },
  { id: 'igol', bn: 'ঈগল', en: 'eagle', letter: 'ঈ', cat: 'bird', pic: b1(16, 9.5, 36.5, 25, 16) },
  { id: 'ut', bn: 'উট', en: 'camel', letter: 'উ', cat: 'animal', pic: b1(17, 11, 19.5, 24, 13.5) },
  { id: 'urmi', bn: 'ঊর্মি', en: 'wave', letter: 'ঊ', cat: 'nature', pic: b1(17, 9, 35, 35, 13.5) },
  { id: 'ritu', bn: 'ঋতু', en: 'season', letter: 'ঋ', cat: 'nature', pic: em('🌦️') },
  { id: 'ektara', bn: 'একতারা', en: 'ektara (one-string instrument)', letter: 'এ', cat: 'thing', pic: b1(20, 8.5, 18.5, 17.5, 14) },
  { id: 'oirabot', bn: 'ঐরাবত', en: 'elephant', letter: 'ঐ', cat: 'animal', pic: b1(20, 8.5, 32.5, 24.5, 15) },
  { id: 'olkopi', bn: 'ওলকপি', en: 'kohlrabi', letter: 'ও', cat: 'vegetable', pic: b1(21, 15, 18, 21.5, 13.5) },
  { id: 'oushodh', bn: 'ঔষধ', en: 'medicine', letter: 'ঔ', cat: 'thing', pic: b1(21, 15, 31, 22, 13) },
  { id: 'ata', bn: 'আতা', en: 'custard apple', letter: 'আ', cat: 'fruit', pic: b1(11, 9.5, 64.5, 19, 17) },
  { id: 'togor', bn: 'টগর', en: 'crape jasmine', letter: 'ট', cat: 'flower', pic: b1(11, 36, 65.5, 21, 14) },
  { id: 'doyel', bn: 'দোয়েল', en: 'magpie robin', letter: 'দ', cat: 'bird', pic: b1(11, 64.5, 65, 24.5, 17) },
  { id: 'tota', bn: 'তোতা', en: 'parrot', letter: 'ত', cat: 'bird', pic: em('🦜') },
  { id: 'dalim', bn: 'ডালিম', en: 'pomegranate', letter: 'ড', cat: 'fruit', pic: em('🍎') },
  { id: 'pata', bn: 'পাতা', en: 'leaf', letter: 'প', cat: 'nature', pic: b1(24, 10.5, 66.5, 23.5, 16.5) },
  { id: 'banger-chata', bn: 'ব্যাঙের ছাতা', en: 'mushroom', letter: 'ব', cat: 'nature', pic: b1(24, 38, 66.5, 22.5, 16.5) },
  { id: 'bang-itol', bn: 'ব্যাঙ', en: 'frog', letter: 'ব', cat: 'animal', pic: b1(24, 64, 66.5, 23.5, 16.5) },
  { id: 'shapla', bn: 'শাপলা', en: 'water lily', letter: 'শ', cat: 'flower', pic: em('🪷') },
  { id: 'surjomukhi', bn: 'সূর্যমুখী', en: 'sunflower', letter: 'স', cat: 'flower', pic: em('🌻') },
  { id: 'joba', bn: 'জবা', en: 'hibiscus', letter: 'জ', cat: 'flower', pic: em('🌺') },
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
