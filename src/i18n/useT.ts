import { useProgress } from '../lib/progress/ProgressContext'
import type { Bi } from '../lib/types'
import { strings, type StringKey } from './strings'

/** Returns t('key') for interface strings and pick({bn,en}) for content text. */
export function useT() {
  const { settings } = useProgress()
  const lang = settings.uiLang
  return {
    lang,
    t: (key: StringKey) => strings[key][lang],
    pick: (b: Bi) => b[lang],
  }
}
