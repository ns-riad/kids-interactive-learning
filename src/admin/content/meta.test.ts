import { describe, expect, it } from 'vitest'
import type { Book, LessonContent, QuizItem } from '../../content/curriculum/types'
import { parseRunTitle, type JobStep, type Run } from './github'
import { checkDraft, guessFromFileName, newQuestionId, stageOf } from './meta'

const run = (status: Run['status'], conclusion: Run['conclusion'] = null): Run => ({ id: 1, display_title: 'Book c5-bangla (r1)', status, conclusion, html_url: '', created_at: '', updated_at: '' })
const step = (name: string, status: string, conclusion: string | null = null): JobStep => ({ name, status, conclusion, number: 1 })
const q = (id: string, choices = ['a', 'b', 'c']): QuizItem => ({ id, prompt: { bn: 'প্রশ্ন', en: 'Q' }, choices: choices.map((text) => ({ text })), answer: 0 })

describe('content section helpers', () => {
  it('guesses class and subject from NCTB file names', () => {
    expect(guessFromFileName('8. NCTB_Class_05_Bangla 09.10.25 copy_compressed.pdf')).toEqual({ classNo: 5, subject: 'bangla' })
    expect(guessFromFileName('Class 4 Elementary Science.pdf')).toEqual({ classNo: 4, subject: 'science' })
    expect(guessFromFileName('Bangladesh and Global Studies.pdf').subject).toBe('bgs')
    expect(guessFromFileName('2. Math_G4_Bangla_AY-2026_(in-25)      24.09.25_compressed.pdf')).toEqual({ classNo: 4, subject: 'math' })
    expect(guessFromFileName('5. BGS Class Four, BV outline 25.09.25_compressed.pdf')).toEqual({ classNo: 4, subject: 'bgs' })
    expect(guessFromFileName('6. Elementary Science TB BV Class IV for 29-09-2025_compressed.pdf')).toEqual({ classNo: 4, subject: 'science' })
    expect(guessFromFileName('4. Islam-4 BV outline 23.09.25_compressed.pdf').subject).toBe('religion')
    expect(guessFromFileName('notes.pdf')).toEqual({ classNo: undefined, subject: undefined })
  })

  it('reads the book and request back from a run name', () => {
    expect(parseRunTitle('Book c5-bangla (r1abc)')).toEqual({ bookId: 'c5-bangla', request: 'r1abc' })
    expect(parseRunTitle('Deploy to GitHub Pages')).toBeNull()
  })

  it('follows the workflow steps through the stages', () => {
    expect(stageOf(null, [])).toEqual({ stage: 'queue', failed: false })
    expect(stageOf(run('in_progress'), [step('Set up job', 'completed', 'success'), step('Install tools', 'in_progress')]).stage).toBe('prepare')
    expect(stageOf(run('in_progress'), [step('Get the PDF', 'completed', 'success'), step('Build the book', 'in_progress')]).stage).toBe('build')
    expect(stageOf(run('completed', 'success'), [])).toEqual({ stage: 'done', failed: false })
    expect(stageOf(run('completed', 'failure'), [step('Build the book', 'completed', 'failure')])).toEqual({ stage: 'build', failed: true })
  })

  it('blocks publishing what the site tests would reject', () => {
    const book = {
      id: 'c5-bangla',
      lang: 'bn',
      lastPage: 20,
      toc: [
        { no: 1, start: 1, title: { bn: 'এক', en: 'One' } },
        { no: 2, start: 1, title: { bn: 'দুই', en: 'দুই' } },
      ],
    } as unknown as Book
    const five = ['1', '2', '3', '4', '5'].map((n) => q(`c5-bangla:1:${n}`))
    const lessons: Record<number, LessonContent> = { 1: { steps: [], quiz: five }, 2: { steps: [], quiz: [q('c5-bangla:2:1', ['x', 'x'])] } }
    const checks = checkDraft(book, lessons)
    const errors = checks.filter((c) => c.level === 'error').map((c) => c.en)
    expect(errors).toEqual(['Chapter 2 must start after chapter 1', 'Chapter 2: the quiz needs at least 5 questions (has 1)', 'Chapter 2: a question repeats a choice'])
    expect(checks.filter((c) => c.level === 'warning').map((c) => c.en)).toEqual(['Chapter 2: no English title yet'])
  })

  it('makes question ids that stay unique in a lesson', () => {
    expect(newQuestionId('c5-bangla', 3, [q('c5-bangla:3:admin-2')])).toBe('c5-bangla:3:admin-3')
  })
})
