import { describe, expect, it } from 'vitest'
import { autoVoiceOn, classOfId } from './autoVoice'
import { defaultSettings } from './progress/ProgressStore'

describe('auto voice', () => {
  it('reads the class from book, lesson and question ids', () => {
    expect(classOfId('c3-math:2')).toBe(3)
    expect(classOfId('c1-bangla')).toBe(1)
    expect(classOfId('pre:bn-vowels:1')).toBe(0)
    expect(classOfId('sci-x')).toBeUndefined()
  })
  it('always speaks for Pre-School and Class 1, and follows the switch for Class 2 to 5', () => {
    const off = { ...defaultSettings(), autoReadQuiz: false }
    expect(autoVoiceOn(off, 'quiz', 0)).toBe(true)
    expect(autoVoiceOn(off, 'quiz', 1)).toBe(true)
    expect(autoVoiceOn(off, 'quiz', 3)).toBe(false)
    expect(autoVoiceOn(defaultSettings(), 'quiz', 3)).toBe(true)
    // Older saved settings without the switch count as on.
    const old = { ...defaultSettings(), autoReadScience: undefined }
    expect(autoVoiceOn(old, 'science', undefined)).toBe(true)
  })
})
