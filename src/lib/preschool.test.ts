import { describe, expect, it } from 'vitest'
import { activities } from '../content/activities'
import { findQuestion, findRound, firstWordGroups, firstWords } from '../content/first-words'
import { withSeed } from './seeded'
import { activityGrade, activityShare, moduleProgress, preschoolGrade } from './preschool'
import { emptyKid } from './progress/ProgressStore'
import { activityOfTeach, lessonPath, preTeachId } from './teaching'

const byId = (id: string) => activities.find((a) => a.id === id)!

describe('Pre-School registry', () => {
  it('has unique ids and paths', () => {
    expect(new Set(activities.map((a) => a.id)).size).toBe(activities.length)
    expect(new Set(activities.map((a) => a.path)).size).toBe(activities.length)
  })

  it('lists the sorting game and first words with their ages and pages', () => {
    expect(byId('math-sort')).toMatchObject({ module: 'math', path: '/preschool/math/sort', ages: ['1-3', '4-6'] })
    expect(byId('bn-words')).toMatchObject({ module: 'bangla', path: '/preschool/bangla/words', ages: ['1-3'] })
    expect(byId('en-words')).toMatchObject({ module: 'english', path: '/preschool/english/words', ages: ['1-3'] })
    for (const id of ['math-sort', 'bn-words', 'en-words']) {
      expect(activityOfTeach(preTeachId(id))?.id).toBe(id)
      expect(lessonPath(preTeachId(id))).toBe(byId(id).path)
    }
  })

  it('grades sorting rounds like other games', () => {
    const kid = { ...emptyKid(), play: { 'math-sort': { rounds: 4, firstTry: 3, xp: 30, lastAt: 1 } } }
    const g = activityGrade(kid, byId('math-sort'))
    expect(g).toMatchObject({ rounds: 4, firstTry: 3, share: 0.75, tried: true, seen: null })
    expect(activityShare(g)).toBeCloseTo(0.4)
    expect(preschoolGrade(kid).rounds).toBe(4)
  })

  it('counts first words as cards plus find-the-picture rounds', () => {
    const half = Math.floor(firstWords.length / 2)
    const completed = Object.fromEntries(firstWords.slice(0, half).map((w) => [`bn-words:${w.id}`, 1]))
    const kid = { ...emptyKid(), completed, play: { 'bn-words': { rounds: 10, firstTry: 8, xp: 80, lastAt: 1 } } }
    const g = activityGrade(kid, byId('bn-words'))
    expect(g).toMatchObject({ seen: half, total: firstWords.length, rounds: 10, share: 0.8, grade: expect.any(String) })
    expect(activityShare(g)).toBeCloseTo((half / firstWords.length + 1) / 2)
    // English words are counted apart.
    expect(activityGrade(kid, byId('en-words')).seen).toBe(0)
    // Bangla still counts activities started (it has more than one card activity).
    expect(moduleProgress(kid, 'bangla').unit).toBe('activities')
  })
})

describe('first words', () => {
  it('has unique ids, Bangla and English, and a picture for every word', () => {
    expect(new Set(firstWords.map((w) => w.id)).size).toBe(firstWords.length)
    for (const w of firstWords) {
      expect(w.bn).toMatch(/^[ঀ-৿]+$/)
      expect(w.en).toMatch(/^[A-Za-z ]+$/)
      expect(Boolean(w.emoji) !== Boolean(w.swatch)).toBe(true)
      expect(firstWordGroups.some((g) => g.id === w.group)).toBe(true)
    }
    for (const g of firstWordGroups) expect(firstWords.filter((w) => w.group === g.id).length).toBeGreaterThanOrEqual(4)
  })

  it('builds find rounds from one group with the answer once', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const { answer, choices } = withSeed(seed, () => findRound(4))
      expect(choices).toHaveLength(4)
      expect(choices.filter((c) => c.id === answer.id)).toHaveLength(1)
      expect(new Set(choices.map((c) => c.group))).toEqual(new Set([answer.group]))
    }
  })

  it('asks natural questions', () => {
    const w = (id: string) => firstWords.find((x) => x.id === id)!
    expect(findQuestion(w('bol'))).toEqual({ bn: 'বল কোথায়?', en: 'Where is the ball?' })
    expect(findQuestion(w('ma'))).toEqual({ bn: 'মা কোথায়?', en: 'Where is Mum?' })
    expect(findQuestion(w('lal'))).toEqual({ bn: 'লাল কোনটি?', en: 'Which one is red?' })
    expect(findQuestion(w('dat')).en).toBe('Where are the teeth?')
  })
})
