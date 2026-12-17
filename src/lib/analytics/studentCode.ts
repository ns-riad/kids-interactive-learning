/**
 * A short public code for a learner, such as KG-7Q4M-2X, made from the learner's id. It is the same
 * on every device and needs no storage. Crockford base32 leaves out I, L, O and U, so the code is
 * easy to read aloud and copy. 30 bits of a hash: about a billion codes.
 */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

/** FNV-1a, 32 bits. */
function hash(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

export function studentCode(childId: string): string {
  let n = hash(childId) >>> 2
  let s = ''
  for (let i = 0; i < 6; i++) {
    s = ALPHABET[n & 31] + s
    n >>>= 5
  }
  return `KG-${s.slice(0, 4)}-${s.slice(4)}`
}

export const isStudentCode = (s: string) => /^KG-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{2}$/.test(s)
