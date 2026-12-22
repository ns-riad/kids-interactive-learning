import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createLocalStore, migrateV1 } from './localStore'
import { activeKid, totalStars } from './ProgressStore'
import { moduleProgress, preschoolGrade } from '../preschool'
import { lessonPath, teachLabel } from '../teaching'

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

  it('moves the old 7 to 10 age group into 4 to 6', () => {
    const mem = fakeBrowser()
    mem.set('khelaghor.progress.v2', JSON.stringify({ version: 2, profiles: [], activeId: null, kids: {}, settings: { ageBand: '7-10' } }))
    expect(createLocalStore().get().settings.ageBand).toBe('4-6')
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

  it('grades Pre-School games by right first time', () => {
    const store = createLocalStore()
    store.addProfile({ name: 'Inaya', avatar: 'cat', color: '#ff8a3d', classNo: 0 })
    store.playRound('math-count', true)
    store.playRound('math-count', true)
    store.playRound('math-count', false)
    store.markCompleted('bn-vowels:অ')
    const kid = activeKid(store.get())
    expect(kid.play?.['math-count']).toMatchObject({ rounds: 3, firstTry: 2, xp: 25 })
    expect(kid.xp).toBe(25)
    const g = preschoolGrade(kid)
    expect(g.tried).toBe(2)
    expect(g.grade).toBe('A-')
    const vowels = g.modules.find((m) => m.id === 'bangla')!.rows.find((r) => r.activity.id === 'bn-vowels')!
    expect(vowels.seen).toBe(1)
  })

  it('counts rhymes by rhyme and other subjects by activity on the home cards', () => {
    const store = createLocalStore()
    store.addProfile({ name: 'Inaya', avatar: 'cat', color: '#ff8a3d', classNo: 0 })
    store.markCompleted('rhyme:a')
    store.markCompleted('rhyme:b')
    for (let i = 0; i < 5; i++) store.playRound('math-count', true)
    const kid = activeKid(store.get())
    const rhymes = moduleProgress(kid, 'rhymes')
    expect(rhymes).toMatchObject({ unit: 'cards', done: 2 })
    expect(rhymes.total).toBeGreaterThan(1)
    const math = moduleProgress(kid, 'math')
    // 7 games, Bangla numbers, Trace numbers, the Math quiz and the Numbers quiz.
    expect(math).toMatchObject({ unit: 'activities', done: 1, total: 11 })
    expect(math.share).toBeCloseTo(0.5 / 11)
  })

  it('teaches Pre-School games next to lessons', () => {
    const tr = { L: (_bn: string, en: string) => en, N: String, pick: (b: { en: string }) => b.en }
    expect(lessonPath('pre:math-count')).toBe('/preschool/math/count')
    expect(lessonPath('c1-bangla:19')).toBe('/book/c1-bangla/19')
    expect(teachLabel('pre:math-count', tr)?.long).toBe('Pre-School, Math: Let’s count')
    expect(teachLabel('pre:nope', tr)).toBeUndefined()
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
