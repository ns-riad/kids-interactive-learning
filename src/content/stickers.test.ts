import { describe, expect, it } from 'vitest'
import { achievements, bestStreak, tierOf } from './achievements'
import { albums, STICKER_COUNT, stickerPath, stickersUnlocked, starsToNext } from './stickers'
import { emptyKid } from '../lib/progress/ProgressStore'

// The sticker book before albums: 30 stickers, one every 5 stars.
const ORIGINAL = ['🐯', '🦚', '🐘', '🦋', '🌈', '🚀', '🦄', '🐬', '🌻', '🍉', '🐢', '🦁', '🎈', '🏆', '🐙', '🌟', '🦜', '🚂', '🐼', '🎨', '🐝', '🍭', '🦒', '⛵', '🐠', '🌙', '🦉', '🎠', '🐧', '👑']

describe('sticker book', () => {
  it('keeps the first 30 stickers where they were', () => {
    ORIGINAL.forEach((s, i) => {
      expect(stickerPath[i].sticker).toBe(s)
      expect(stickerPath[i].at).toBe((i + 1) * 5)
    })
    for (const stars of [0, 4, 5, 37, 150]) expect(stickersUnlocked(stars)).toBe(Math.min(30, Math.floor(stars / 5)))
  })

  it('has 180 different stickers, each album a little dearer', () => {
    expect(STICKER_COUNT).toBe(180)
    expect(new Set(stickerPath.map((s) => s.sticker)).size).toBe(180)
    albums.forEach((a, i) => {
      expect(a.stickers).toHaveLength(15)
      if (i > 0) expect(a.cost).toBeGreaterThanOrEqual(albums[i - 1].cost)
    })
  })

  it('counts stars to the next sticker and stops when full', () => {
    expect(starsToNext(0)).toBe(5)
    expect(starsToNext(150)).toBe(6) // first farm sticker
    expect(starsToNext(stickerPath.at(-1)!.at)).toBeNull()
  })
})

describe('achievements', () => {
  it('starts with no medals and climbs tiers', () => {
    const kid = emptyKid()
    expect(achievements(kid, 1, 0).every((a) => tierOf(a) === 0)).toBe(true)
    kid.stars = { a: 120 }
    expect(tierOf(achievements(kid, 1, 0).find((a) => a.id === 'stars')!)).toBe(2)
  })

  it('has one class medal per book of the class, or per Pre-School subject', () => {
    expect(achievements(emptyKid(), 1, 0).filter((a) => a.group === 'class')).toHaveLength(3)
    expect(achievements(emptyKid(), 0, 0).filter((a) => a.group === 'class')).toHaveLength(4)
  })

  it('finds the longest run of days', () => {
    const kid = emptyKid()
    const day = 86_400_000
    kid.log = [0, 1, 2, 5, 6].map((d) => ({ at: 1_700_000_000_000 + d * day, lessonId: null, asked: 5, firstTry: 5, xp: 50 }))
    expect(bestStreak(kid)).toBe(3)
  })
})
