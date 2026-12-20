import { describe, expect, it } from 'vitest'
import { SCIENCE_CLASSES } from './index'
import { PHET_CREDIT, SIMS, phetUrl, simsForClass } from './sims'

const dash = String.fromCharCode(0x2014)
const texts = (o: unknown): string[] => (typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(texts) : o && typeof o === 'object' ? Object.values(o).flatMap(texts) : [])

describe('Science Lab simulations', () => {
  it('ids are unique, every class has simulations, and every text is in both languages without a long dash', () => {
    expect(new Set(SIMS.map((s) => s.id)).size).toBe(SIMS.length)
    for (const c of SCIENCE_CLASSES) expect(simsForClass(c).length).toBeGreaterThanOrEqual(3)
    for (const s of SIMS) {
      for (const b of [s.title, s.topic, s.blurb, ...s.tryThis]) expect(b.bn.trim() && b.en.trim()).toBeTruthy()
      expect(s.tryThis.length).toBeGreaterThan(0)
      for (const t of texts(s)) expect(t.includes(dash)).toBe(false)
    }
  })

  it('PhET pages open in Bangla only when translated, and the credit is their wording', () => {
    const density = SIMS.find((s) => s.id === 'density')!
    const magnet = SIMS.find((s) => s.id === 'magnet-compass')!
    if (density.kind !== 'phet' || magnet.kind !== 'phet') throw new Error('expected PhET simulations')
    expect(phetUrl(density, 'bn')).toBe('https://phet.colorado.edu/sims/html/density/latest/density_bn.html')
    expect(phetUrl(density, 'en')).toBe('https://phet.colorado.edu/sims/html/density/latest/density_en.html')
    expect(phetUrl(magnet, 'bn')).toMatch(/magnet-and-compass_en\.html$/)
    expect(PHET_CREDIT).toBe('Simulation by PhET Interactive Simulations, University of Colorado Boulder, licensed under CC BY-NC 4.0 (https://phet.colorado.edu).')
  })
})
