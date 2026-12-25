import { KeyRound, Lock, X } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '../Page'
import { useT } from '../../i18n/useT'
import { useStoryAccess, verifyAndUnlockStoryPin } from '../../lib/site/features'

function PinPromptCard({
  hasPins,
  onSuccess,
  onClose,
}: {
  hasPins: boolean
  onSuccess?: () => void
  onClose?: () => void
}) {
  const { L } = useT()
  const [pin, setPin] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!pin.trim() || checking) return
    setChecking(true)
    setError(false)
    try {
      const ok = await verifyAndUnlockStoryPin(pin)
      if (!ok) setError(true)
      else onSuccess?.()
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="relative rounded-[2rem] bg-white p-6 text-center shadow-[0_10px_30px_rgba(0,0,0,0.12)] sm:p-8">
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={L('বন্ধ করো', 'Close')}
          className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full text-ink/50 hover:bg-ink/10 hover:text-ink"
        >
          <X size={18} />
        </button>
      )}
      <div className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-[#9d2b55]/10 text-[#9d2b55]">
        {hasPins ? <KeyRound size={32} /> : <Lock size={32} />}
      </div>
      <h2 className="mt-4 text-xl font-extrabold text-ink">
        {hasPins ? L('পিন দিয়ে গল্পসল্প খুলুন', 'Enter PIN to open Story books') : L('এই বইটি এখন বন্ধ আছে', 'This section is currently locked')}
      </h2>
      <p className="mt-2 text-sm text-ink/70">
        {hasPins
          ? L('অভিভাবক বা শিক্ষকের দেওয়া পিনটি লিখে এই বই বা অংশটি খুলুন।', 'Enter the access PIN shared by your parent or teacher to unlock this book or section.')
          : L('এই অংশটি বিশেষ অনুমতির জন্য সংরক্ষিত বা শীঘ্রই খুলে দেওয়া হবে।', 'This content is reserved or will open for everyone soon.')}
      </p>

      {hasPins ? (
        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          <input
            type="password"
            inputMode="text"
            autoFocus
            value={pin}
            onChange={(e) => {
              setPin(e.target.value)
              if (error) setError(false)
            }}
            maxLength={16}
            placeholder={L('পিন লিখুন', 'Enter PIN')}
            aria-label={L('গল্পসল্পের পিন', 'Story books PIN')}
            className="w-full rounded-2xl border-2 border-ink/15 bg-cream/40 px-4 py-3 text-center font-mono text-lg font-extrabold tracking-widest text-ink focus:border-[#9d2b55] focus:bg-white focus:outline-none"
          />
          {error && (
            <p className="text-sm font-bold text-berry" role="alert">
              {L('পিনটি সঠিক নয়। আবার চেষ্টা করুন।', 'Incorrect PIN. Please try again.')}
            </p>
          )}
          <button
            type="submit"
            disabled={checking || !pin.trim()}
            className="w-full rounded-2xl bg-[#9d2b55] px-5 py-3 text-base font-extrabold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {checking ? L('যাচাই হচ্ছে...', 'Checking...') : L('খুলুন', 'Unlock')}
          </button>
        </form>
      ) : onClose ? (
        <button
          type="button"
          onClick={onClose}
          className="mt-6 inline-flex items-center justify-center rounded-2xl bg-ink px-5 py-2.5 text-sm font-extrabold text-white hover:bg-grape"
        >
          {L('ঠিক আছে', 'OK')}
        </button>
      ) : (
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-2xl bg-ink px-5 py-2.5 text-sm font-extrabold text-white hover:bg-grape"
        >
          {L('হোমে ফিরে যাই', 'Back to home')}
        </Link>
      )}
    </div>
  )
}

/**
 * Guards Story Books routes (`#/stories`, `#/stories/mine`, `#/stories/:id`) when `lockKey` is locked.
 */
export function StoryPinGate({ children, lockKey = 'stories' }: { children: ReactNode; lockKey?: string }) {
  const { L } = useT()
  const { locked, hasPins } = useStoryAccess(lockKey)

  if (!locked) return <>{children}</>

  return (
    <Page title={L('গল্পসল্প', 'Story books')} backTo="/">
      <div className="mx-auto mt-8 max-w-md px-4">
        <PinPromptCard hasPins={hasPins} />
      </div>
    </Page>
  )
}

/** Inline modal shown on the Story Books shelf when tapping a locked class or book. */
export function StoryPinModal({ open, onClose, onUnlocked }: { open: boolean; onClose: () => void; onUnlocked?: () => void }) {
  const { hasPins } = useStoryAccess()
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs" onClick={onClose}>
      <div className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <PinPromptCard
          hasPins={hasPins}
          onClose={onClose}
          onSuccess={() => {
            onClose()
            onUnlocked?.()
          }}
        />
      </div>
    </div>
  )
}
