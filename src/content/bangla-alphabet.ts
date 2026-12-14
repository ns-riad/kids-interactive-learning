/**
 * Bangla alphabet — EDIT HERE to change words or pictures.
 * letter: the letter · word: a Bangla word with that letter · wordEn: English meaning
 * pic: an emoji used as the picture (replace with an image path later if you like)
 * say / display: optional — see LetterItem below
 * To use a recorded voice, add public/audio/bn/<letter>.mp3 (e.g. public/audio/bn/অ.mp3).
 */
export type LetterItem = {
  letter: string
  word: string
  wordEn: string
  pic: string
  /** How the letter's name is spoken, when it differs from the letter (e.g. ং → অনুস্বার). */
  say?: string
  /** How the letter is shown on its own, e.g. signs that sit on a dotted circle: ◌ং */
  display?: string
}

export const banglaVowels: LetterItem[] = [
  { letter: 'অ', word: 'অজগর', wordEn: 'python', pic: '🐍' },
  { letter: 'আ', word: 'আম', wordEn: 'mango', pic: '🥭' },
  { letter: 'ই', word: 'ইঁদুর', wordEn: 'mouse', pic: '🐭' },
  { letter: 'ঈ', word: 'ঈগল', wordEn: 'eagle', pic: '🦅' },
  { letter: 'উ', word: 'উট', wordEn: 'camel', pic: '🐪' },
  { letter: 'ঊ', word: 'ঊর্মি', wordEn: 'wave', pic: '🌊' },
  { letter: 'ঋ', word: 'ঋষি', wordEn: 'sage', pic: '🧘' },
  { letter: 'এ', word: 'একতারা', wordEn: 'ektara', pic: '🪕' },
  { letter: 'ঐ', word: 'ঐরাবত', wordEn: 'elephant', pic: '🐘' },
  { letter: 'ও', word: 'ওল', wordEn: 'yam', pic: '🍠' },
  { letter: 'ঔ', word: 'ঔষধ', wordEn: 'medicine', pic: '💊' },
]

export const banglaConsonants: LetterItem[] = [
  { letter: 'ক', word: 'কলা', wordEn: 'banana', pic: '🍌' },
  { letter: 'খ', word: 'খরগোশ', wordEn: 'rabbit', pic: '🐇' },
  { letter: 'গ', word: 'গরু', wordEn: 'cow', pic: '🐄' },
  { letter: 'ঘ', word: 'ঘড়ি', wordEn: 'clock', pic: '⏰' },
  { letter: 'ঙ', word: 'ব্যাঙ', wordEn: 'frog', pic: '🐸' },
  { letter: 'চ', word: 'চশমা', wordEn: 'glasses', pic: '👓' },
  { letter: 'ছ', word: 'ছাতা', wordEn: 'umbrella', pic: '☂️' },
  { letter: 'জ', word: 'জাহাজ', wordEn: 'ship', pic: '🚢' },
  { letter: 'ঝ', word: 'ঝুড়ি', wordEn: 'basket', pic: '🧺' },
  { letter: 'ঞ', word: 'ইঞ্জিন', wordEn: 'engine', pic: '🚂' },
  { letter: 'ট', word: 'টমেটো', wordEn: 'tomato', pic: '🍅' },
  { letter: 'ঠ', word: 'ঠোঁট', wordEn: 'lips', pic: '👄' },
  { letter: 'ড', word: 'ডাব', wordEn: 'green coconut', pic: '🥥' },
  { letter: 'ঢ', word: 'ঢোল', wordEn: 'drum', pic: '🥁' },
  { letter: 'ণ', word: 'হরিণ', wordEn: 'deer', pic: '🦌' },
  { letter: 'ত', word: 'তরমুজ', wordEn: 'watermelon', pic: '🍉' },
  { letter: 'থ', word: 'থালা', wordEn: 'plate', pic: '🍽️' },
  { letter: 'দ', word: 'দরজা', wordEn: 'door', pic: '🚪' },
  { letter: 'ধ', word: 'ধান', wordEn: 'paddy', pic: '🌾' },
  { letter: 'ন', word: 'নৌকা', wordEn: 'boat', pic: '⛵' },
  { letter: 'প', word: 'পাখি', wordEn: 'bird', pic: '🐦' },
  { letter: 'ফ', word: 'ফুল', wordEn: 'flower', pic: '🌸' },
  { letter: 'ব', word: 'বই', wordEn: 'book', pic: '📖' },
  { letter: 'ভ', word: 'ভালুক', wordEn: 'bear', pic: '🐻' },
  { letter: 'ম', word: 'মাছ', wordEn: 'fish', pic: '🐟' },
  { letter: 'য', word: 'যমজ', wordEn: 'twins', pic: '👯' },
  { letter: 'র', word: 'রকেট', wordEn: 'rocket', pic: '🚀' },
  { letter: 'ল', word: 'লেবু', wordEn: 'lemon', pic: '🍋' },
  { letter: 'শ', word: 'শসা', wordEn: 'cucumber', pic: '🥒' },
  { letter: 'ষ', word: 'ষাঁড়', wordEn: 'bull', pic: '🐂' },
  { letter: 'স', word: 'সূর্য', wordEn: 'sun', pic: '☀️' },
  { letter: 'হ', word: 'হাঁস', wordEn: 'duck', pic: '🦆' },
  { letter: 'ড়', say: 'ড-এ শূন্য ড়', word: 'পাহাড়', wordEn: 'hill', pic: '⛰️' },
  { letter: 'ঢ়', say: 'ঢ-এ শূন্য ঢ়', word: 'আষাঢ়', wordEn: 'rainy month', pic: '🌧️' },
  { letter: 'য়', say: 'অন্তঃস্থ য়', word: 'ময়ূর', wordEn: 'peacock', pic: '🦚' },
  { letter: 'ৎ', say: 'খণ্ড ত', word: 'শরৎ', wordEn: 'autumn', pic: '🍂' },
  { letter: 'ং', say: 'অনুস্বার', display: '◌ং', word: 'রং', wordEn: 'colour', pic: '🎨' },
  { letter: 'ঃ', say: 'বিসর্গ', display: '◌ঃ', word: 'দুঃখ', wordEn: 'sad', pic: '😢' },
  { letter: 'ঁ', say: 'চন্দ্রবিন্দু', display: '◌ঁ', word: 'চাঁদ', wordEn: 'moon', pic: '🌙' },
]
