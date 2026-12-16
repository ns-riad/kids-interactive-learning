import { describe, expect, it } from 'vitest'
import { achievements, tierOf } from '../content/achievements'
import { emptyKid, type KidProgress } from './progress/ProgressStore'
import { activityTimes, weekStart, weeklyGoal, weeksReached } from './weeklyGoal'

// Local times, so the tests pass in any time zone. 2026-12-12 is a Saturday.
const at = (d: number, h = 10) => new Date(2026, 11, d, h).getTime()
const quiz = (t: number, lessonId: string | null = null) => ({ at: t, lessonId, asked: 5, firstTry: 4, xp: 40 })
const lesson = (doneAt: number) => ({ stars: 1, best: 0, last: 0, attempts: 0, doneAt })

describe('weekStart', () => {
  it('starts the week on Saturday at midnight', () => {
    const sat = new Date(2026, 11, 12).getTime()
    expect(weekStart(at(12))).toBe(sat) // Saturday
    expect(weekStart(at(15))).toBe(sat) // Tuesday
    expect(weekStart(at(18, 23))).toBe(sat) // Friday night
    expect(weekStart(at(19, 0))).toBe(new Date(2026, 11, 19).getTime()) // next Saturday
    expect(new Date(weekStart(at(1))).getDay()).toBe(6)
  })
})

describe('weeklyGoal', () => {
  it('counts quizzes, lessons read and games of this week only', () => {
    const kid: KidProgress = {
      ...emptyKid(),
      log: [quiz(at(10)), quiz(at(13), 'a'), quiz(at(15))],
      lessons: { a: { ...lesson(at(13)), attempts: 1 }, b: lesson(at(14)), old: lesson(at(5)) },
      play: { g1: { rounds: 4, firstTry: 3, xp: 30, lastAt: at(16) }, g2: { rounds: 0, firstTry: 0, xp: 0, lastAt: at(16) } },
    }
    // This week (Sat 12 to Fri 18): quiz on 13 (its lesson finish is the same moment), quiz on 15,
    // lesson b read on 14, game g1 on 16. The quiz on the 10th belongs to last week.
    const g = weeklyGoal(kid, at(17))
    expect(g.done).toBe(4)
    expect(g.reached).toBe(true)
    expect(g.daysLeft).toBe(2) // Thursday and Friday
  })

  it('resets on Saturday', () => {
    const kid: KidProgress = { ...emptyKid(), log: [quiz(at(14)), quiz(at(15)), quiz(at(16))] }
    expect(weeklyGoal(kid, at(18, 20)).reached).toBe(true)
    const next = weeklyGoal(kid, at(19, 8))
    expect(next.done).toBe(0)
    expect(next.reached).toBe(false)
    expect(next.daysLeft).toBe(7)
  })

  it('a lesson read and later quizzed counts twice; a quizzed lesson once', () => {
    const kid: KidProgress = { ...emptyKid(), log: [quiz(at(15), 'x'), quiz(at(16), 'y')], lessons: { x: lesson(at(14)), y: { ...lesson(at(16)), attempts: 1 } } }
    expect(activityTimes(kid)).toHaveLength(3)
  })

  it('works for progress saved before games were kept', () => {
    const kid = { ...emptyKid() }
    delete kid.play
    expect(weeklyGoal(kid, at(15)).done).toBe(0)
  })
})

describe('weeksReached', () => {
  it('counts the weeks that reached the goal', () => {
    const kid: KidProgress = {
      ...emptyKid(),
      // Week of 5 Dec: 3 (reached); week of 12 Dec: 2 (not); week of 19 Dec: 3 (reached).
      log: [quiz(at(5)), quiz(at(7)), quiz(at(11)), quiz(at(12)), quiz(at(18)), quiz(at(19)), quiz(at(20)), quiz(at(25))],
    }
    expect(weeksReached(kid)).toBe(2)
    expect(weeksReached(emptyKid())).toBe(0)
  })

  it('gives the weekly medal', () => {
    const kid: KidProgress = { ...emptyKid(), log: [quiz(at(5)), quiz(at(7)), quiz(at(11))] }
    const medal = (k: KidProgress) => achievements(k, 1, 0).find((a) => a.id === 'weekly')!
    expect(tierOf(medal(emptyKid()))).toBe(0)
    expect(medal(kid).value).toBe(1)
    expect(tierOf(medal(kid))).toBe(1)
  })
})
