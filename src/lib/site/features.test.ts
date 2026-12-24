import { beforeEach, describe, expect, it } from 'vitest'
import { clearStoryPinUnlock, hashStoryPin, isPathLocked, setStoryPinHashes, verifyAndUnlockStoryPin } from './features'

describe('story book PIN access', () => {
  beforeEach(() => {
    clearStoryPinUnlock()
    setStoryPinHashes([])
  })

  it('hashes PINs deterministically after trimming whitespace', async () => {
    const a = await hashStoryPin('123456')
    const b = await hashStoryPin(' 123456 ')
    const c = await hashStoryPin('654321')
    expect(a).toHaveLength(64)
    expect(a).toBe(b)
    expect(a).not.toBe(c)
  })

  it('verifies valid PINs against active hashes and rejects invalid or empty ones', async () => {
    const h = await hashStoryPin('246810')
    setStoryPinHashes([h])

    expect(await verifyAndUnlockStoryPin('')).toBe(false)
    expect(await verifyAndUnlockStoryPin('000000')).toBe(false)
    expect(await verifyAndUnlockStoryPin(' 246810 ')).toBe(true)
  })

  it('evaluates hierarchical lock paths', () => {
    const locks = { stories: true, 'books.c3.c3-math': true }
    expect(isPathLocked('stories', locks)).toBe(true)
    expect(isPathLocked('stories.c1', locks)).toBe(true)
    expect(isPathLocked('books.c3.c3-math.2', locks)).toBe(true)
    expect(isPathLocked('books.c3.c3-bangla', locks)).toBe(false)
  })
})
