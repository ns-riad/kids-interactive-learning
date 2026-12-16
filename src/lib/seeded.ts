/**
 * Runs a function with Math.random replaced by a seeded generator, so the same seed always gives the
 * same random choices. Used to rebuild a question in another language without changing the question.
 */
export function withSeed<T>(seed: number, fn: () => T): T {
  const original = Math.random
  let a = seed >>> 0
  Math.random = () => {
    // mulberry32
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  try {
    return fn()
  } finally {
    Math.random = original
  }
}

export const newSeed = () => Math.floor(Math.random() * 2 ** 32)
