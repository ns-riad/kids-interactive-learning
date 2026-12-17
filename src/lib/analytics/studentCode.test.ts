import { describe, expect, it } from 'vitest'
// @ts-expect-error plain JavaScript helper for the admin scripts
import { studentCode as scriptCode } from '../../../scripts/analytics/studentCode.mjs'
import { isStudentCode, studentCode } from './studentCode'

describe('student code', () => {
  it('has the KG-XXXX-XX shape and is stable', () => {
    const c = studentCode('kmg1x2abc')
    expect(isStudentCode(c)).toBe(true)
    expect(studentCode('kmg1x2abc')).toBe(c)
  })
  it('differs between learners', () => {
    const codes = new Set(Array.from({ length: 5000 }, (_, i) => studentCode(`k${i.toString(36)}x${(i * 7919).toString(36)}`)))
    expect(codes.size).toBeGreaterThan(4990)
  })
  it('matches the admin script version', () => {
    for (const id of ['k1', 'kmg1x2abc', 'kzz9ab12', 'a'.repeat(40)]) expect(scriptCode(id)).toBe(studentCode(id))
  })
})
