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
  const lang = settings.uiLang
  return {
    lang,
    t: (key: StringKey) => strings[key][lang],
    pick: (b: Bi) => b[lang],
    L: (bn: string, en: string) => (lang === 'bn' ? bn : en),
    N: (n: number) => (lang === 'bn' ? toBnDigits(n) : String(n)),
  }
}
