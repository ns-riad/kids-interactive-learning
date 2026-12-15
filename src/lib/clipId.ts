/**
 * A stable file name for a spoken sentence, so any text can have a recorded clip.
 * The voice script (scripts/generate-voices.mjs) uses the same function, so a clip made
 * there is found here without listing it anywhere.
 */
export function textClip(text: string): string {
  const s = text.normalize('NFC').trim()
  let h = 0x811c9dc5 // FNV-1a, 32 bit
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return `t-${h.toString(16).padStart(8, '0')}`
}

/** What a voice should actually say: drops the dotted circle that shows a vowel sign, and "...". */
export function spoken(text: string): string {
  return text
    .replace(/◌[ঀ-৿]/g, '')
    .replace(/\.\.\.|…/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
