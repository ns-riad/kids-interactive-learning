/** Game PINs and safe player names. */

/** A 6-digit PIN that does not start with 0 (easy to read aloud and type). */
export function newPin(rand: () => number = Math.random): string {
  let s = String(1 + Math.floor(rand() * 9))
  for (let i = 0; i < 5; i++) s += Math.floor(rand() * 10)
  return s
}

export const cleanPin = (s: string) =>
  s
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6)) // Bangla digits typed on a Bangla keyboard
    .replace(/\D/g, '')
    .slice(0, 6)

export const isPin = (s: string) => /^[1-9]\d{5}$/.test(s)

const ADJ = ['Happy', 'Brave', 'Clever', 'Swift', 'Kind', 'Bright', 'Jolly', 'Calm', 'Lucky', 'Sunny', 'Merry', 'Bold']
const ANIMAL = ['Tiger', 'Dolphin', 'Parrot', 'Panda', 'Koala', 'Otter', 'Falcon', 'Rabbit', 'Turtle', 'Elephant', 'Kitten', 'Fox']

/** A friendly made-up name, so children need not type their real one. */
export function generatedName(rand: () => number = Math.random): string {
  const a = ADJ[Math.floor(rand() * ADJ.length)]
  const b = ANIMAL[Math.floor(rand() * ANIMAL.length)]
  return `${a} ${b} ${10 + Math.floor(rand() * 90)}`
}

// A short block list. It is a first line of defence; the host can always remove a player.
const BLOCKED = [
  // Only longer, unambiguous words: short ones would block real names (Iqbal, Skill, Essex).
  'fuck',
  'shit',
  'bitch',
  'bastard',
  'cunt',
  'asshole',
  'slut',
  'whore',
  'nigga',
  'nigger',
  'porn',
  'nazi',
  'chudi',
  'chod',
  'khanki',
  'harami',
  'kuttarbaccha',
  'চোদ',
  'মাগি',
  'খানকি',
  'হারামি',
  'কুত্তার',
]

/** Trims a typed name. Returns null if it is empty or not allowed. */
export function cleanNickname(raw: string): string | null {
  const s = raw.normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 20)
  if (s.length < 2) return null
  const flat = s.toLowerCase().replace(/[^a-zঀ-৿]/g, '')
  if (BLOCKED.some((w) => flat.includes(w))) return null
  return s
}

/** True when any word of a longer text holds a blocked word (words are checked one by one, so two words never join into one). */
export function hasBlockedWord(text: string): boolean {
  return text
    .normalize('NFC')
    .toLowerCase()
    .split(/[^a-zঀ-৿]+/)
    .some((t) => t.length > 2 && BLOCKED.some((w) => t.includes(w)))
}

/** The join link for a PIN; it opens the join page with the PIN filled in. */
export function joinUrl(pin: string, origin = location.origin, base = import.meta.env.BASE_URL): string {
  return `${origin}${base}#/play/join/${pin}`
}
