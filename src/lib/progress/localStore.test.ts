import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createLocalStore, migrateV1 } from './localStore'
import { activeKid, totalStars } from './ProgressStore'

/** A tiny in-memory localStorage and window, enough for the store. */
function fakeBrowser() {
  const mem = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k),
  })
  vi.stubGlobal('window', { addEventListener: () => {} })
  return mem
}

describe('upgrade from version 1', () => {
  it('keeps the stars, seen items and settings in a first profile', () => {
    const data = migrateV1({ stars: { 'bn-vowels': 4, 'math-count': 2 }, completed: { 'bn-vowels:অ': true }, settings: { uiLang: 'en', breakMinutes: 15 } }, 1)
    expect(data.version).toBe(2)
    expect(data.profiles).toHaveLength(1)
    expect(data.activeId).toBe(data.profiles[0].id)
    const kid = activeKid(data)
    expect(totalStars(kid)).toBe(6)
    expect(kid.completed['bn-vowels:অ']).toBe(true)
    expect(data.settings).toMatchObject({ uiLang: 'en', breakMinutes: 15, openAllLessons: false })
  })

  it('happens when the store loads old data', () => {
    const mem = fakeBrowser()
    mem.set('khelaghor.progress.v1', JSON.stringify({ version: 1, stars: { rhymes: 3 }, completed: {}, settings: {} }))
    const store = createLocalStore()
    expect(totalStars(activeKid(store.get()))).toBe(3)
  })
})

describe('local store', () => {
  beforeEach(() => {
    fakeBrowser()
  })

  it('keeps each child’s progress apart', () => {
    const store = createLocalStore()
    const a = store.addProfile({ name: 'Inaya', avatar: 'cat', color: '#ff8a3d', classNo: 1 })
    store.addStar('x', 2)
    const b = store.addProfile({ name: 'Rafi', avatar: 'dog', color: '#4aa8ff', classNo: 2 })
    expect(store.get().activeId).toBe(b)
    expect(totalStars(activeKid(store.get()))).toBe(0)
    store.setActive(a)
    expect(totalStars(activeKid(store.get()))).toBe(2)
  })

  it('moves a card only on the first try, and records the lesson result', () => {
    const store = createLocalStore()
    store.addProfile({ name: 'Inaya', avatar: 'cat', color: '#ff8a3d', classNo: 1 })
    store.answer('c1-bangla:19:pic-kol', false, true)
    store.answer('c1-bangla:19:pic-kol', true, false)
    store.answer('c1-bangla:19:pic-kola', true, true)
    let kid = activeKid(store.get())
    expect(kid.cards['c1-bangla:19:pic-kol']).toMatchObject({ box: 1, lapses: 1, seen: 1 })
    expect(kid.cards['c1-bangla:19:pic-kola'].box).toBe(1)
    expect(kid.xp).toBe(15)
    store.finishQuiz('c1-bangla:19', { asked: 2, firstTry: 1, xp: 15 })
    kid = activeKid(store.get())
    expect(kid.lessons['c1-bangla:19']).toMatchObject({ stars: 1, best: 0.5, attempts: 1 })
    expect(kid.log).toHaveLength(1)
  })
})
