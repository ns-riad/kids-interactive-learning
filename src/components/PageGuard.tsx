import { Component, type ErrorInfo, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { Home, LoaderCircle, RotateCw } from 'lucide-react'
import { isMissingCodeError, reloadForNewVersion } from '../lib/newVersion'

/** The page language is kept on <html lang>, so these work outside the app's providers too. */
const isBn = () => document.documentElement.lang !== 'en'

type State = { error: unknown }

/**
 * Catches an error in a page so the site never turns blank. A code file missing after a new version was
 * published triggers one automatic reload into the new version; anything else shows a friendly card.
 */
class Guard extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: unknown): State {
    return { error }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (isMissingCodeError(error)) reloadForNewVersion()
    else console.error(error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    const bn = isBn()
    const update = isMissingCodeError(this.state.error)
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <div role="alert" className="w-full max-w-md rounded-[2rem] bg-white p-6 text-center shadow-xl">
          <p className="text-2xl font-extrabold">
            {update ? (bn ? 'খেলাঘরের নতুন সংস্করণ এসেছে' : 'A new version of Khelaghor is ready') : bn ? 'কিছু একটা ঠিকমতো খোলেনি' : 'Something did not open properly'}
          </p>
          <p className="mt-2 text-lg text-ink/70">
            {update ? (bn ? 'একবার নতুন করে খুললেই চলবে।' : 'Reload once to open it.') : bn ? 'আবার চেষ্টা করো, অথবা হোমে ফিরে যাও।' : 'Try again, or go back home.'}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button onClick={() => window.location.reload()} className="lift flex items-center justify-center gap-2 rounded-full bg-tiger px-4 py-3 text-lg font-bold text-white shadow">
              <RotateCw size={20} /> {bn ? 'আবার খুলি' : 'Reload'}
            </button>
            <a href="#/" onClick={() => this.setState({ error: null })} className="lift flex items-center justify-center gap-2 rounded-full border-2 border-ink/10 bg-white px-4 py-3 text-lg font-bold shadow-sm">
              <Home size={20} /> {bn ? 'হোম' : 'Home'}
            </a>
          </div>
        </div>
      </div>
    )
  }
}

/** One guard per page: moving to another page starts with a clean slate. */
export function PageGuard({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const section = pathname.split('/')[1] ?? ''
  return <Guard key={section}>{children}</Guard>
}

/** Shown while a part of the site that loads on demand (such as the live quiz) is downloading. */
export function PageLoading() {
  const bn = isBn()
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 text-ink/60" role="status">
      <LoaderCircle size={40} className="animate-spin text-tiger" />
      <p className="text-lg font-bold">{bn ? 'খুলছে…' : 'Opening…'}</p>
    </div>
  )
}
