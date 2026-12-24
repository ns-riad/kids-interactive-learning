import { KeyRound, Lock } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '../Page'
import { useT } from '../../i18n/useT'
import { useStoryAccess, verifyAndUnlockStoryPin } from '../../lib/site/features'

/**
 * Guards Story Books routes (`#/stories`, `#/stories/mine`, `#/stories/:id`) when `stories` is locked.
 * If the owner configured one or more access PINs, users can unlock with a valid PIN; otherwise it stays locked.
 */
export function StoryPinGate({ children }: { children: ReactNode }) {
  const { L } = useT()
  const { locked, hasPins } = useStoryAccess()
  const [pin, setPin] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState(false)

  if (!locked) return <>{children}</>

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!pin.trim() || checking) return
    setChecking(true)
    setError(false)
    try {
      const ok = await verifyAndUnlockStoryPin(pin)
      if (!ok) setError(true)
    } finally {
      setChecking(false)
    }
  }

  return (
    <Page title={L('গল্পসল্প', 'Story books')} backTo="/">
      <div className="mx-auto mt-8 max-w-md px-4">
        <div className="rounded-[2rem] bg-white p-6 text-center shadow-[0_10px_30px_rgba(0,0,0,0.08)] sm:p-8">
          <div className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-[#9d2b55]/10 text-[#9d2b55]">
            {hasPins ? <KeyRound size={32} /> : <Lock size={32} />}
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-ink">
            {hasPins ? L('পিন দিয়ে গল্পসল্প খুলুন', 'Enter PIN to open Story books') : L('গল্পসল্প এখন বন্ধ আছে', 'Story books is currently locked')}
          </h2>
          <p className="mt-2 text-sm text-ink/70">
            {hasPins
              ? L('অভিভাবক বা শিক্ষকের দেওয়া পিনটি লিখে গল্পের বই পড়তে শুরু করুন।', 'Enter the access PIN shared by your parent or teacher to start reading.')
              : L('এই অংশটি শীঘ্রই সবার জন্য খুলে দেওয়া হবে।', 'This section will open for everyone soon.')}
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
          ) : (
            <Link
              to="/"
              className="mt-6 inline-flex items-center justify-center rounded-2xl bg-ink px-5 py-2.5 text-sm font-extrabold text-white hover:bg-grape"
            >
              {L('হোমে ফিরে যাই', 'Back to home')}
            </Link>
          )}
        </div>
      </div>
    </Page>
  )
}
