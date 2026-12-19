import { describe, expect, it } from 'vitest'
import { byDate, currentVersion, releaseDate, releases, versionLabel } from './releases'

describe('releases', () => {
  it('lists versions newest first, each with notes in it and no later than the next version', () => {
    expect(currentVersion).toBe(releases[0].version)
    const nums = releases.map((r) => r.version.split('.').map(Number))
    for (let i = 1; i < nums.length; i++) expect(nums[i - 1][0] * 1000 + nums[i - 1][1]).toBeGreaterThan(nums[i][0] * 1000 + nums[i][1])
    for (const r of releases) {
      expect(r.notes.length).toBeGreaterThan(0)
      for (const n of r.notes) expect(n.date).toMatch(/^\d{4}-\d\d-\d\d$/)
    }
  })
  it('has unique note titles (they are the list keys)', () => {
    const titles = releases.flatMap((r) => r.notes.map((n) => n.title.en))
    expect(new Set(titles).size).toBe(titles.length)
  })
  it('takes the last updated date from the newest version', () => {
    const dates = [releases[0].date, ...releases[0].notes.map((n) => n.date)]
    expect(dates.every((d) => d <= releaseDate)).toBe(true)
  })
  it('groups notes by date, newest first, keeping their order within a day', () => {
    const n = (date: string, en: string) => ({ date, title: { en, bn: en }, body: { en, bn: en }, to: '/' })
    const days = byDate([n('2026-12-17', 'a'), n('2026-12-19', 'b'), n('2026-12-17', 'c'), n('2026-12-19', 'd')])
    expect(days.map((d) => [d.date, d.notes.map((x) => x.title.en).join('')])).toEqual([
      ['2026-12-19', 'bd'],
      ['2026-12-17', 'ac'],
    ])
  })
  it('writes the version in Bangla digits for Bangla', () => {
    expect(versionLabel('2.0', 'bn')).toBe('২.০')
    expect(versionLabel('2.10', 'en')).toBe('2.10')
  })
})
