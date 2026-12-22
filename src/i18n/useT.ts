import { useLocation } from 'react-router-dom'
import { toBnDigits } from '../content/numbers'
import { useProgress } from '../lib/progress/ProgressContext'
import type { Bi } from '../lib/types'
import { strings, type StringKey } from './strings'

/**
 * t('key') for interface strings, pick({bn,en}) for content text,
 * L('বাংলা', 'English') for one-off text, N(5) for a number in the interface language.
 */
export function useT() {
  const { settings } = useProgress()
  const { pathname } = useLocation()
  return forLang(pathname.startsWith('/admin') ? 'en' : settings.uiLang)
}

// One set of functions per language, so they keep their identity between renders: pages that load data in an
// effect depending on L would otherwise load again on every render.
const cache = new Map<'bn' | 'en', ReturnType<typeof make>>()
const forLang = (lang: 'bn' | 'en') => {
  let v = cache.get(lang)
  if (!v) cache.set(lang, (v = make(lang)))
  return v
}
const make = (lang: 'bn' | 'en') => ({
  lang,
  t: (key: StringKey) => strings[key][lang],
  pick: (b: Bi) => b[lang],
  L: (bn: string, en: string) => (lang === 'bn' ? bn : en),
  N: (n: number) => (lang === 'bn' ? toBnDigits(n) : String(n)),
})
