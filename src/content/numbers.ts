/** Numbers 0–20 in Bangla and English. EDIT HERE. */
export type NumberItem = { value: number; bnDigit: string; bnWord: string; enWord: string }

const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']
export const toBnDigits = (n: number) => String(n).replace(/\d/g, (d) => bnDigits[Number(d)])

const bnWords = [
  'শূন্য', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ',
  'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ', 'বিশ',
]
const enWords = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
]

export const numbers: NumberItem[] = bnWords.map((bnWord, value) => ({
  value,
  bnDigit: toBnDigits(value),
  bnWord,
  enWord: enWords[value],
}))

/** Objects used in counting games. */
export const countables = ['🍎', '🐟', '🦆', '⭐', '🌸', '🥭', '🐞', '🎈', '🚗', '🍌']
