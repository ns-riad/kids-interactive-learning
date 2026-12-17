import { describe, expect, it } from 'vitest'
import { emptyKid, type KidProgress, type Profile } from './ProgressStore'
import { backupFileName, importBackup, makeBackup, parseBackup } from './backup'

const profile: Profile = { id: 'k1', name: 'Inaya', avatar: 'cat', color: '#ff8a3d', classNo: 1, createdAt: 5 }
const lesson = (stars: number, doneAt: number) => ({ stars, best: stars / 3, last: stars / 3, attempts: 1, doneAt })
const progress = (over: Partial<KidProgress> = {}): KidProgress => ({ ...emptyKid(), ...over })

describe('progress backup', () => {
  it('survives a round trip through a file', () => {
    const p = progress({ xp: 120, stars: { a: 2 }, lessons: { 'c1-bangla:1': lesson(3, 10) }, log: [{ at: 10, lessonId: 'c1-bangla:1', asked: 5, firstTry: 5, xp: 50 }] })
    const b = makeBackup(profile, p, Date.UTC(2026, 11, 15))
    const back = parseBackup(JSON.stringify(b))
    expect(back.profile).toEqual(profile)
    expect(back.progress).toEqual(p)
    expect(backupFileName(b)).toBe('khelaghor-Inaya-2026-12-15.json')
  })

  it('refuses files that are not a backup', () => {
    expect(() => parseBackup('hello')).toThrow('not-json')
    expect(() => parseBackup('{"a":1}')).toThrow('not-backup')
    expect(() => parseBackup(JSON.stringify({ ...makeBackup(profile, progress(), 0), version: 2 }))).toThrow('newer-version')
    expect(() => parseBackup(JSON.stringify({ ...makeBackup(profile, progress(), 0), profile: { ...profile, id: '../x' } }))).toThrow('not-backup')
  })

  it('keeps only known fields and a short name', () => {
    const b = parseBackup(JSON.stringify({ ...makeBackup({ ...profile, name: 'x'.repeat(80), avatar: 'griffin' as Profile['avatar'] }, progress(), 0), extra: 1 }))
    expect(b.profile.name).toHaveLength(40)
    expect(b.profile.avatar).toBe('cat')
    expect(Object.keys(b.progress).sort()).toEqual(Object.keys(emptyKid()).sort())
  })

  it('merges into a learner already on the device, keeping their name', () => {
    const local = { profile: { ...profile, name: 'Ina' }, progress: progress({ xp: 50, lessons: { 'c1-bangla:2': lesson(1, 20) } }) }
    const file = makeBackup(profile, progress({ xp: 120, lessons: { 'c1-bangla:1': lesson(3, 10), 'c1-bangla:2': lesson(3, 30) } }), 0)
    const out = importBackup(file, local)
    expect(out.profile.name).toBe('Ina')
    expect(out.progress.xp).toBe(120)
    expect(Object.keys(out.progress.lessons).sort()).toEqual(['c1-bangla:1', 'c1-bangla:2'])
    expect(out.progress.lessons['c1-bangla:2'].stars).toBe(3)
  })

  it('adds a new learner as they were', () => {
    const file = makeBackup(profile, progress({ xp: 7 }), 0)
    expect(importBackup(file, undefined)).toEqual({ profile, progress: file.progress })
  })
})
