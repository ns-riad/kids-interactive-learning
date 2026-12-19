/**
 * Codes for team libraries (Phase 7): 8 letters and digits without look-alikes (no 0, O, 1, I), so a code can be read
 * out in a staff room or written on a board. Knowing the code is what lets a colleague join.
 */
export const LIBRARY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const LIBRARY_CODE_LEN = 8
export const LIBRARY_MAX_MEMBERS = 100
export const LIBRARY_NAME_LEN = 60

export function newLibraryCode(rand: () => number = Math.random): string {
  let s = ''
  for (let i = 0; i < LIBRARY_CODE_LEN; i++) s += LIBRARY_ALPHABET[Math.floor(rand() * LIBRARY_ALPHABET.length)]
  return s
}

/** Upper case, with spaces and dashes dropped. */
export const cleanLibraryCode = (s: string) => s.toUpperCase().replace(/[\s-]/g, '').slice(0, LIBRARY_CODE_LEN)

export const isLibraryCode = (s: string) => new RegExp(`^[${LIBRARY_ALPHABET}]{${LIBRARY_CODE_LEN}}$`).test(s)
