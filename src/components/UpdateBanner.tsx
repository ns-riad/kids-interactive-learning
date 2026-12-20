import { RotateCw, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { useSyncExternalStore } from 'react'
import { useT } from '../i18n/useT'
import { isNewVersionReady, subscribeNewVersion, updateNow } from '../lib/newVersion'

/**
 * Shown on every page once a newer version of the site has taken over (src/lib/newVersion.ts). It stays until the
 * page is updated: a tab left open for days must not keep running old code. It does not reload by itself here, so a
 * child in the middle of a quiz or a drawing finishes first; home and other safe pages update on their own.
 */
export function UpdateBanner() {
  const { L } = useT()
  const ready = useSyncExternalStore(subscribeNewVersion, isNewVersionReady, () => false)
  if (!ready) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(var(--topbar-h,4rem)+0.5rem)] z-50 flex justify-center px-3">
      <motion.div
        role="status"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="pointer-events-auto flex max-w-full items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-4 text-white shadow-xl"
      >
        <Sparkles size={20} className="shrink-0 text-sun" />
        <span className="leading-tight font-bold">
          <span className="sm:hidden">{L('নতুন সংস্করণ এসেছে', 'New version ready')}</span>
          <span className="hidden sm:inline">{L('খেলাঘরের নতুন সংস্করণ এসেছে', 'A new version of Khelaghor is ready')}</span>
        </span>
        <button onClick={updateNow} className="lift flex shrink-0 items-center gap-1.5 rounded-full bg-tiger px-4 py-2 font-bold text-white shadow">
          <RotateCw size={18} /> {L('হালনাগাদ', 'Update')}
        </button>
      </motion.div>
    </div>
  )
}
