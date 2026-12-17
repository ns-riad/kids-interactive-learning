import { describe, expect, it } from 'vitest'
import { districts, districtsByDivision } from '../../content/site/places'
import { emptyKid, emptyProgress, type Profile, type ProgressData } from '../progress/ProgressStore'
import { changeEvents, diff, toBackfill, toFields } from './registry'

const T = 1_800_000_000_000
const prof = (over: Partial<Profile> = {}): Profile => ({ id: 'k1', name: 'Inaya', avatar: 'cat', color: '#ff8a3d', classNo: 1, createdAt: T - 1000, ...over })
const data = (profiles: Profile[], resetAt?: number): ProgressData => ({
  ...emptyProgress(),
  profiles,
  kids: Object.fromEntries(profiles.map((p) => [p.id, { ...emptyKid(), xp: 40, resetAt }])),
})

describe('places', () => {
  it('lists the 64 districts of Bangladesh in 8 divisions, each once', () => {
    expect(districtsByDivision).toHaveLength(8)
    expect(districts).toHaveLength(64)
    expect(new Set(districts.map((d) => d.en)).size).toBe(64)
    expect(new Set(districts.map((d) => d.bn)).size).toBe(64)
  })
})

describe('student registry', () => {
  it('first run registers every learner with a backfill', () => {
    const { ops, known } = diff(null, data([prof(), prof({ id: 'k2', name: 'Rafi' })]), T, new Set())
    expect(ops.map((o) => o.events[0].type)).toEqual(['registered', 'registered'])
    expect(ops[0].backfill?.xp).toBe(40)
    expect(Object.keys(known)).toEqual(['k1', 'k2'])
  })

  it('a learner made now is "created"; one that arrives from an account is "seenOnDevice" with a backfill', () => {
    const prev = diff(null, data([]), T, new Set())
    const made = diff({ known: prev.known, pending: [] }, data([prof({ createdAt: T - 5000 })]), T, new Set())
    expect(made.ops[0].events[0].type).toBe('created')
    expect(made.ops[0].backfill).toBeUndefined()
    const synced = diff({ known: prev.known, pending: [] }, data([prof({ createdAt: T - 3 * 86400_000 })]), T, new Set())
    expect(synced.ops[0].events[0].type).toBe('seenOnDevice')
    expect(synced.ops[0].backfill).toBeDefined()
  })

  it('records renames, class changes, other edits and progress resets', () => {
    const first = diff(null, data([prof()]), T, new Set())
    const next = diff({ known: first.known, pending: [] }, data([prof({ name: 'Inu', classNo: 2, district: 'Dhaka', age: 5 })], T + 5), T + 10, new Set())
    expect(next.ops).toHaveLength(1)
    expect(next.ops[0].events.map((e) => e.type)).toEqual(['renamed', 'classChanged', 'edited', 'progressReset'])
    expect(next.ops[0].fields).toMatchObject({ nickname: 'Inu', classNo: 2, district: 'Dhaka', age: 5, country: 'BD' })
  })

  it('nothing changed: nothing to send', () => {
    const first = diff(null, data([prof()]), T, new Set())
    expect(diff({ known: first.known, pending: [] }, data([prof()]), T + 1, new Set()).ops).toEqual([])
  })

  it('a deliberate delete is recorded; a learner leaving on sign-out is not', () => {
    const first = diff(null, data([prof(), prof({ id: 'k2' })]), T, new Set())
    const after = diff({ known: first.known, pending: [] }, data([]), T + 1, new Set(['k1']))
    expect(after.ops.map((o) => [o.childId, o.events[0].type])).toEqual([['k1', 'deleted']])
  })

  it('edited lists only the fields that changed', () => {
    const a = toFields(prof())
    expect(changeEvents(a, { ...a, color: '#000' }, 1)).toEqual([{ type: 'edited', at: 1, fields: ['color'] }])
    // The leaderboard switch: learners known from before it existed count as shown.
    const { hidden: _h, ...old } = a
    void _h
    expect(changeEvents(old as typeof a, { ...a, hidden: false }, 1)).toEqual([])
    expect(changeEvents(a, { ...a, hidden: true }, 1)).toEqual([{ type: 'edited', at: 1, fields: ['hidden'] }])
  })

  it('backfill keeps asked and wrong counts per item', () => {
    const k = { ...emptyKid(), cards: { 'c1-math:3:sum-4': { box: 1, due: 0, lapses: 2, seen: 5, last: 0 } } }
    expect(toBackfill(k).items).toEqual({ 'c1-math:3:sum-4': [5, 2] })
  })
})
