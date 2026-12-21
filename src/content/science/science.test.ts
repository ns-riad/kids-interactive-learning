import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { scenes } from '../../science/scenes'
import { SCIENCE_CLASSES, catalogue, lessonOf, loadClass } from '.'
import { simById } from './sims'
import type { Experiment } from './types'

const all = async () => (await Promise.all(SCIENCE_CLASSES.map((c) => loadClass(c)))).flat()

/** Every text of an experiment, in both languages. */
function texts(e: Experiment): string[] {
  const qs = [e.predict, ...e.explain]
  return [e.title, e.question, e.result, ...e.materials, ...e.safety.notes, ...e.steps.map((s) => s.say), ...qs.flatMap((q) => [q.prompt, ...q.choices, ...(q.why ? [q.why] : [])])].flatMap((b) => [
    b.bn,
    b.en,
  ])
}

describe('Science corner content', () => {
  it('has six book experiments and three extra experiments per class that match the catalogue', async () => {
    const list = await all()
    expect(list.map((e) => e.id)).toEqual(catalogue.map((e) => e.id))
    for (const c of SCIENCE_CLASSES) {
      expect(list.filter((e) => e.classNo === c && e.source)).toHaveLength(6)
      expect(list.filter((e) => e.classNo === c && !e.source)).toHaveLength(3)
    }
    for (const e of list) {
      const info = catalogue.find((x) => x.id === e.id)!
      expect(e.classNo).toBe(info.classNo)
      expect(e.title).toEqual(info.title)
      expect(e.source ?? e.near, e.id).toEqual({ bookId: info.bookId, page: info.page })
      expect(!!info.extra, e.id).toBe(!e.source)
      expect(lessonOf(info), e.id).toBeDefined()
      if (e.extraOf)
        expect(
          catalogue.find((x) => x.id === e.extraOf && !x.extra),
          e.id,
        ).toBeDefined()
      if (e.sim) expect(simById(e.sim), e.id).toBeDefined()
    }
  })

  it('gives every experiment steps, a prediction, a result and explain questions in both languages', async () => {
    for (const e of await all()) {
      expect(e.steps.length, e.id).toBeGreaterThanOrEqual(4)
      expect(e.predict.choices.length, e.id).toBe(3)
      expect(e.explain.length, e.id).toBeGreaterThanOrEqual(3)
      for (const q of [e.predict, ...e.explain]) {
        expect(new Set(q.choices.map((c) => c.en)).size, q.prompt.en).toBe(q.choices.length)
        expect(new Set(q.choices.map((c) => c.bn)).size, q.prompt.bn).toBe(q.choices.length)
      }
      expect(e.materials.length, e.id).toBeGreaterThan(0)
      expect(e.safety.notes.length, e.id).toBeGreaterThan(0)
      for (const t of texts(e)) {
        expect(t.trim(), e.id).not.toBe('')
        expect(t, e.id).not.toContain(String.fromCharCode(0x2014))
      }
    }
  })

  it('draws every step of every experiment', async () => {
    for (const e of await all()) {
      const Scene = scenes[e.scene]
      expect(Scene, e.id).toBeDefined()
      for (const lang of ['bn', 'en'] as const) {
        const L = (bn: string, en: string) => (lang === 'bn' ? bn : en)
        for (const step of e.steps) {
          const svg = renderToStaticMarkup(createElement('svg', null, createElement(Scene, { s: step.scene, L, N: String })))
          expect(svg.length, e.id).toBeGreaterThan(100)
          expect(svg, e.id).not.toContain('NaN')
        }
      }
    }
  })
})
