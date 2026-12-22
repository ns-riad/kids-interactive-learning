/** Numbers 0–20 in Bangla and English. EDIT HERE. */
export type NumberItem = { value: number; bnDigit: string; bnWord: string; enWord: string }

const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']
const bnDigitMap: Record<string, string> = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' }
export const toBnDigits = (n: number) => String(n).replace(/\d/g, (d) => bnDigits[Number(d)])

/** Parse a positive integer typed with English or Bangla digits, or return null. */
export function parsePageNumber(raw: string): number | null {
  const ascii = raw.trim().replace(/[০-৯]/g, (d) => bnDigitMap[d])
  if (!/^\d+$/.test(ascii)) return null
  return Number(ascii)
}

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

/** The digits a child traces in Pre-School (Trace numbers): Bangla ০ to ৯, then English 0 to 9. */
export const traceDigits: { digit: string; value: number; lang: 'bn' | 'en' }[] = [
  ...Array.from({ length: 10 }, (_, v) => ({ digit: bnDigits[v], value: v, lang: 'bn' as const })),
  ...Array.from({ length: 10 }, (_, v) => ({ digit: String(v), value: v, lang: 'en' as const })),
]
