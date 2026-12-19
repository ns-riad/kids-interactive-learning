import { CloudCheck, CloudOff, KeyRound, LogIn, LogOut, Mail, RefreshCw, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../../i18n/useT'
import { useCloud } from '../../lib/cloud/CloudContext'
import { markWanted } from '../../lib/cloud/sync'
import { authMessage } from './authMessage'

/**
 * Account and sign-in card. `need` says what signing in is for when it is required (live quiz hosting, the
 * admin page): the card then drops "(optional)" and explains that purpose instead of the family wording.
 */
export function AccountCard({ need }: { need?: string } = {}) {
  const { L } = useT()
  const cloud = useCloud()
  const card = 'rounded-[2rem] bg-white p-5 shadow'
  const h2 = 'flex items-center gap-2 text-2xl font-extrabold'

  if (cloud.status === 'loading') {
    return (
      <section className={card}>
        <h2 className={h2}>
          <RefreshCw className="animate-spin text-sky" /> {L('অ্যাকাউন্ট', 'Account')}
        </h2>
      </section>
    )
  }
  if (cloud.status === 'signedOut') return <SignIn need={need} />

  const s = cloud.sync
  const time = s.lastSync ? new Date(s.lastSync).toLocaleTimeString(L('bn-BD', 'en-GB'), { hour: 'numeric', minute: '2-digit' }) : null
  return (
    <section className={card}>
      <h2 className={h2}>
        {s.phase === 'error' ? <CloudOff className="text-berry" /> : <CloudCheck className="text-leaf" />} {L('অ্যাকাউন্ট', 'Account')}
      </h2>
      <p className="mt-2 text-lg">
        <b>{cloud.user?.name || cloud.user?.email}</b>
        {cloud.user?.name && <span className="block text-ink/60">{cloud.user.email}</span>}
      </p>
      <p className="mt-2 text-lg text-ink/70">
        {s.phase === 'syncing'
          ? L('মিলিয়ে নিচ্ছি...', 'Syncing...')
          : s.phase === 'error'
            ? L('এখন মেলানো গেল না। ইন্টারনেট এলে আবার চেষ্টা হবে।', 'Could not sync just now. It will try again when online.')
            : time
              ? L(`সব অগ্রগতি অ্যাকাউন্টে রাখা আছে (${time})।`, `All progress is saved to the account (${time}).`)
              : L('অ্যাকাউন্টে রাখা হচ্ছে।', 'Saving to the account.')}
      </p>
      {s.phase === 'error' && s.error && <p className="text-sm text-berry">{s.error}</p>}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button onClick={() => void cloud.engine?.syncNow()} className="lift flex w-full items-center justify-center gap-2 rounded-full bg-cream px-4 py-2 text-lg font-bold shadow">
          <RefreshCw size={18} /> {L('এখনই মেলাও', 'Sync now')}
        </button>
        <SignOutButton />
      </div>
      <p className="mt-3 text-sm text-ink/60">
        {L('যেকোনো ফোন বা কম্পিউটারে এই অ্যাকাউন্টে সাইন ইন করলে একই শিক্ষার্থী আর অগ্রগতি পাবেন।', 'Sign in with this account on any phone or computer to see the same learners and progress.')}
      </p>
    </section>
  )
}

function SignOutButton() {
  const { L } = useT()
  const cloud = useCloud()
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const go = async (removeOwn: boolean) => {
    setBusy(true)
    await cloud.signOut(removeOwn)
    setBusy(false)
    setAsking(false)
  }
  if (!asking) {
    return (
      <button onClick={() => setAsking(true)} className="lift flex w-full items-center justify-center gap-2 rounded-full bg-cream px-4 py-2 text-lg font-bold shadow">
        <LogOut size={18} /> {L('সাইন আউট', 'Sign out')}
      </button>
    )
  }
  return (
    <div className="col-span-full flex w-full flex-col gap-2 rounded-2xl bg-cream/70 p-3">
      <p className="text-lg">
        {L('অন্য পরিবারের শিক্ষার্থীরা এই ডিভাইস থেকে সরে যাবে। আপনার নিজের শিশুরা কি থাকবে?', 'Students from other families leave this device. Should your own children stay on it?')}
      </p>
      <div className="flex flex-wrap gap-2">
        <button disabled={busy} onClick={() => void go(false)} className="rounded-full bg-leaf px-4 py-2 text-lg font-bold text-white shadow disabled:opacity-50">
          {L('থাকুক (এটা বাড়ির ডিভাইস)', 'Keep them (home device)')}
        </button>
        <button disabled={busy} onClick={() => void go(true)} className="rounded-full bg-berry px-4 py-2 text-lg font-bold text-white shadow disabled:opacity-50">
          {L('সরিয়ে দাও (অন্যের ডিভাইস)', 'Remove them (shared device)')}
        </button>
        <button disabled={busy} onClick={() => setAsking(false)} className="rounded-full bg-white px-4 py-2 text-lg font-bold shadow">
          {L('থাক', 'Cancel')}
        </button>
      </div>
    </div>
  )
}

function SignIn({ need }: { need?: string }) {
  const { L } = useT()
  const cloud = useCloud()
  const [mode, setMode] = useState<'choose' | 'in' | 'up' | 'reset'>('choose')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const input = 'w-full rounded-2xl border-2 border-ink/15 px-3 py-2 text-lg'

  const run = async (fn: () => Promise<unknown>, done?: string) => {
    setBusy(true)
    setMsg(null)
    markWanted()
    try {
      await fn()
      if (done) setMsg({ ok: true, text: done })
    } catch (e) {
      setMsg({ ok: false, text: authMessage(e, L) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className={`rounded-[2rem] bg-white p-5 shadow ${need ? 'w-full' : 'md:col-span-2'}`}>
      <h2 className="flex items-center gap-2 text-2xl font-extrabold">
        <LogIn className="text-sky" /> {need ? L('সাইন ইন', 'Sign in') : L('সাইন ইন (ইচ্ছা হলে)', 'Sign in (optional)')}
      </h2>
      <p className="mt-1 text-lg text-ink/70">
        {need ??
          L(
            'সাইন ইন করলে শিশুর অগ্রগতি অ্যাকাউন্টে থাকে, অন্য ডিভাইসেও পাবেন, আর শিক্ষক হিসেবে ক্লাস খুলে পড়ানোর হিসাব রাখতে পারবেন। শিশুদের কোনো অ্যাকাউন্ট লাগে না। সাইন ইন না করলেও সব কিছু এই ডিভাইসে চলবে।',
            'Signing in keeps progress in your account and on your other devices, and lets you open a class as a teacher and keep a teaching log. Children never need an account. Without signing in, everything still works on this device.',
          )}
      </p>

      {mode === 'choose' && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            disabled={busy}
            onClick={() => void run(async () => (await cloud.fb()).signInGoogle())}
            className="lift flex items-center gap-2 rounded-full bg-ink px-5 py-2 text-lg font-bold text-white shadow disabled:opacity-50"
          >
            <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden>
              <path
                fill="#FFC107"
                d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
              />
              <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
            </svg>
            {L('Google দিয়ে সাইন ইন', 'Sign in with Google')}
          </button>
          <button onClick={() => setMode('in')} className="lift flex items-center gap-2 rounded-full bg-cream px-5 py-2 text-lg font-bold shadow">
            <Mail size={20} /> {L('ইমেইল দিয়ে', 'With email')}
          </button>
        </div>
      )}

      {mode !== 'choose' && (
        <form
          className="mt-3 flex max-w-md flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (mode === 'in') void run(async () => (await cloud.fb()).signInEmail(email.trim(), password))
            if (mode === 'up') void run(async () => (await cloud.fb()).signUpEmail(name.trim(), email.trim(), password))
            if (mode === 'reset')
              void run(async () => (await cloud.fb()).resetPassword(email.trim()), L('পাসওয়ার্ড বদলানোর লিংক ইমেইলে পাঠানো হয়েছে।', 'A link to set a new password was sent to your email.'))
          }}
        >
          {mode === 'up' && <input className={input} placeholder={L('আপনার নাম', 'Your name')} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}
          <input className={input} type="email" required placeholder={L('ইমেইল', 'Email')} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          {mode !== 'reset' && (
            <input
              className={input}
              type="password"
              required
              minLength={6}
              placeholder={L('পাসওয়ার্ড', 'Password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'up' ? 'new-password' : 'current-password'}
            />
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button disabled={busy} className="lift flex items-center gap-2 rounded-full bg-sky px-5 py-2 text-lg font-bold text-white shadow disabled:opacity-50">
              {mode === 'in' && (
                <>
                  <LogIn size={18} /> {L('সাইন ইন', 'Sign in')}
                </>
              )}
              {mode === 'up' && (
                <>
                  <UserPlus size={18} /> {L('অ্যাকাউন্ট খুলুন', 'Create account')}
                </>
              )}
              {mode === 'reset' && (
                <>
                  <KeyRound size={18} /> {L('লিংক পাঠাও', 'Send link')}
                </>
              )}
            </button>
            <button type="button" onClick={() => setMode('choose')} className="rounded-full px-3 py-2 text-lg underline">
              {L('ফিরে যাই', 'Back')}
            </button>
          </div>
          <div className="flex flex-wrap gap-x-4 text-base">
            {mode !== 'up' && (
              <button type="button" onClick={() => setMode('up')} className="underline">
                {L('নতুন অ্যাকাউন্ট খুলুন', 'Create a new account')}
              </button>
            )}
            {mode !== 'in' && (
              <button type="button" onClick={() => setMode('in')} className="underline">
                {L('আগের অ্যাকাউন্টে সাইন ইন', 'I have an account')}
              </button>
            )}
            {mode !== 'reset' && (
              <button type="button" onClick={() => setMode('reset')} className="underline">
                {L('পাসওয়ার্ড ভুলে গেছি', 'Forgot password')}
              </button>
            )}
          </div>
        </form>
      )}
      {msg && <p className={`mt-2 text-lg ${msg.ok ? 'text-leaf' : 'text-berry'}`}>{msg.text}</p>}
    </section>
  )
}
