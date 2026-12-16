/**
 * Very first words for ages 1 to 3: family, body, colours, everyday things and animals. EDIT HERE.
 * Used by the Bangla and English "First words" activities (a picture gallery and a "find the picture" game).
 * A word's picture is an emoji, or a colour swatch for colour words.
 *
 * id: short and stable (used for "seen" marks), written in English letters.
 */
import type { Bi } from '../lib/types'

export type FirstWordGroup = 'family' | 'body' | 'colour' | 'thing' | 'animal'

export type FirstWord = {
  id: string
  group: FirstWordGroup
  bn: string
  en: string
  /** The picture: an emoji. Colour words have `swatch` instead. */
  emoji?: string
  swatch?: string
  /** English asks "Where is the ball?"; names of people go without "the" ("Where is Mum?"). */
  noThe?: true
}

export const firstWordGroups: { id: FirstWordGroup; title: Bi }[] = [
  { id: 'family', title: { bn: 'পরিবার', en: 'Family' } },
  { id: 'body', title: { bn: 'শরীর', en: 'My body' } },
  { id: 'colour', title: { bn: 'রং', en: 'Colours' } },
  { id: 'thing', title: { bn: 'চারপাশের জিনিস', en: 'Things around me' } },
  { id: 'animal', title: { bn: 'পশুপাখি', en: 'Animals' } },
]

export const firstWords: FirstWord[] = [
  // Family
  { id: 'ma', group: 'family', bn: 'মা', en: 'Mum', emoji: '👩', noThe: true },
  { id: 'baba', group: 'family', bn: 'বাবা', en: 'Dad', emoji: '👨', noThe: true },
  { id: 'bhai', group: 'family', bn: 'ভাই', en: 'brother', emoji: '👦' },
  { id: 'bon', group: 'family', bn: 'বোন', en: 'sister', emoji: '👧' },
  { id: 'dada', group: 'family', bn: 'দাদা', en: 'Grandpa', emoji: '👴', noThe: true },
  { id: 'dadi', group: 'family', bn: 'দাদি', en: 'Grandma', emoji: '👵', noThe: true },
  { id: 'babu', group: 'family', bn: 'বাবু', en: 'baby', emoji: '👶' },
  // Body
  { id: 'chokh', group: 'body', bn: 'চোখ', en: 'eye', emoji: '👁️' },
  { id: 'kan', group: 'body', bn: 'কান', en: 'ear', emoji: '👂' },
  { id: 'nak', group: 'body', bn: 'নাক', en: 'nose', emoji: '👃' },
  { id: 'mukh', group: 'body', bn: 'মুখ', en: 'mouth', emoji: '👄' },
  { id: 'dat', group: 'body', bn: 'দাঁত', en: 'teeth', emoji: '🦷' },
  { id: 'hat', group: 'body', bn: 'হাত', en: 'hand', emoji: '✋' },
  { id: 'pa', group: 'body', bn: 'পা', en: 'foot', emoji: '🦶' },
  { id: 'angul', group: 'body', bn: 'আঙুল', en: 'finger', emoji: '☝️' },
  // Colours
  { id: 'lal', group: 'colour', bn: 'লাল', en: 'red', swatch: '#e53935' },
  { id: 'nil', group: 'colour', bn: 'নীল', en: 'blue', swatch: '#1e6fe0' },
  { id: 'holud', group: 'colour', bn: 'হলুদ', en: 'yellow', swatch: '#ffcc00' },
  { id: 'sobuj', group: 'colour', bn: 'সবুজ', en: 'green', swatch: '#2e9e4f' },
  { id: 'komola', group: 'colour', bn: 'কমলা', en: 'orange', swatch: '#ff8a1f' },
  { id: 'beguni', group: 'colour', bn: 'বেগুনি', en: 'purple', swatch: '#8e44ad' },
  { id: 'golapi', group: 'colour', bn: 'গোলাপি', en: 'pink', swatch: '#ff6fae' },
  { id: 'kalo', group: 'colour', bn: 'কালো', en: 'black', swatch: '#222222' },
  { id: 'sada', group: 'colour', bn: 'সাদা', en: 'white', swatch: '#ffffff' },
  // Everyday things
  { id: 'bol', group: 'thing', bn: 'বল', en: 'ball', emoji: '⚽' },
  { id: 'jama', group: 'thing', bn: 'জামা', en: 'shirt', emoji: '👕' },
  { id: 'juta', group: 'thing', bn: 'জুতা', en: 'shoes', emoji: '👟' },
  { id: 'boi', group: 'thing', bn: 'বই', en: 'book', emoji: '📖' },
  { id: 'dudh', group: 'thing', bn: 'দুধ', en: 'milk', emoji: '🥛' },
  { id: 'pani', group: 'thing', bn: 'পানি', en: 'water', emoji: '💧' },
  { id: 'bhat', group: 'thing', bn: 'ভাত', en: 'rice', emoji: '🍚' },
  { id: 'chamoch', group: 'thing', bn: 'চামচ', en: 'spoon', emoji: '🥄' },
  { id: 'khelna', group: 'thing', bn: 'খেলনা', en: 'toy', emoji: '🧸' },
  { id: 'gari', group: 'thing', bn: 'গাড়ি', en: 'car', emoji: '🚗' },
  { id: 'bichana', group: 'thing', bn: 'বিছানা', en: 'bed', emoji: '🛏️' },
  { id: 'tupi', group: 'thing', bn: 'টুপি', en: 'cap', emoji: '🧢' },
  // Animals
  { id: 'biral', group: 'animal', bn: 'বিড়াল', en: 'cat', emoji: '🐱' },
  { id: 'kukur', group: 'animal', bn: 'কুকুর', en: 'dog', emoji: '🐶' },
  { id: 'goru', group: 'animal', bn: 'গরু', en: 'cow', emoji: '🐄' },
  { id: 'pakhi', group: 'animal', bn: 'পাখি', en: 'bird', emoji: '🐦' },
  { id: 'mach', group: 'animal', bn: 'মাছ', en: 'fish', emoji: '🐟' },
  { id: 'hash', group: 'animal', bn: 'হাঁস', en: 'duck', emoji: '🦆' },
  { id: 'murgi', group: 'animal', bn: 'মুরগি', en: 'hen', emoji: '🐔' },
  { id: 'chagol', group: 'animal', bn: 'ছাগল', en: 'goat', emoji: '🐐' },
]

/** The spoken question of the "find the picture" game, e.g. "বল কোথায়?" / "Where is the ball?". */
export function findQuestion(w: FirstWord): Bi {
  if (w.group === 'colour') return { bn: `${w.bn} কোনটি?`, en: `Which one is ${w.en}?` }
  const en = w.en === 'teeth' || w.en === 'shoes' ? `Where are the ${w.en}?` : `Where is ${w.noThe ? '' : 'the '}${w.en}?`
  return { bn: `${w.bn} কোথায়?`, en }
}

/**
 * One "find the picture" round: the answer and (n-1) other words of the same group, shuffled.
 * `rand` is Math.random by default (the game runs it under a seed so a language switch keeps the round).
 */
export function findRound(n = 4, rand: () => number = Math.random): { answer: FirstWord; choices: FirstWord[] } {
  const pick = <T>(arr: T[]) => arr[Math.floor(rand() * arr.length)]
  const shuffle = <T>(arr: T[]) => {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const answer = pick(firstWords)
  const others = shuffle(firstWords.filter((w) => w.group === answer.group && w.id !== answer.id)).slice(0, n - 1)
  return { answer, choices: shuffle([answer, ...others]) }
}
