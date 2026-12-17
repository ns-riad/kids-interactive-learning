/**
 * The same student code as src/lib/analytics/studentCode.ts, for the admin scripts (plain Node).
 * A unit test (src/lib/analytics/studentCode.test.ts) keeps the two in step.
 */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

export function studentCode(childId) {
  let h = 0x811c9dc5
  for (let i = 0; i < childId.length; i++) {
    h ^= childId.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  let n = (h >>> 0) >>> 2
  let s = ''
  for (let i = 0; i < 6; i++) {
    s = ALPHABET[n & 31] + s
    n >>>= 5
  }
  return `KG-${s.slice(0, 4)}-${s.slice(4)}`
}
