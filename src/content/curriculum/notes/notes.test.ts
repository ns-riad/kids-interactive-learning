import { describe, expect, it } from 'vitest'
import { bookById, lessonsOf } from '../index'
import { teacherNotes } from './index'

const bookIds = ['c1-bangla', 'c1-english', 'c2-bangla', 'c2-english', 'c3-bangla', 'c3-english'] as const
const longDash = String.fromCharCode(0x2014)

describe('teacher notes', () => {
  for (const id of bookIds) {
    it(`${id}: every lesson has a Bangla and an English note without the long dash`, () => {
      const book = bookById(id)!
      for (const l of lessonsOf(book)) {
        const notes = l.content?.teacherNotes
        expect(notes?.bn.trim(), `${l.id} bn`).toBeTruthy()
        expect(notes?.en.trim(), `${l.id} en`).toBeTruthy()
        expect(notes!.bn.includes(longDash), `${l.id} bn`).toBe(false)
        expect(notes!.en.includes(longDash), `${l.id} en`).toBe(false)
      }
    })

    it(`${id}: the notes map only names lessons that exist`, () => {
      const nos = new Set(lessonsOf(bookById(id)!).map((l) => l.no))
      for (const no of Object.keys(teacherNotes[id] ?? {})) expect(nos.has(Number(no)), `${id}:${no}`).toBe(true)
    })
  }
})
