import { describe, expect, it } from 'vitest'
import { isMissingCodeError } from './newVersion'

describe('isMissingCodeError', () => {
  it('recognises the messages browsers give for a missing code file', () => {
    expect(isMissingCodeError(new TypeError('Failed to fetch dynamically imported module: https://x/assets/PlayRoutes-abc.js'))).toBe(true) // Chrome
    expect(isMissingCodeError(new TypeError('Importing a module script failed.'))).toBe(true) // Safari
    expect(isMissingCodeError(new TypeError('error loading dynamically imported module'))).toBe(true) // Firefox
    expect(isMissingCodeError(new Error('Unable to preload CSS for /assets/index.css'))).toBe(true)
  })
  it('leaves other errors alone', () => {
    expect(isMissingCodeError(new Error('Cannot read properties of undefined'))).toBe(false)
    expect(isMissingCodeError('permission-denied')).toBe(false)
  })
})
