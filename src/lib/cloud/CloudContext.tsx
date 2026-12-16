import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useStore } from '../progress/ProgressContext'
import type * as FB from './firebase'
import { afterSignOut, createSync, loadMeta, type SyncEngine, type SyncState } from './sync'
import { importOrReload } from '../newVersion'

type Status = 'loading' | 'signedOut' | 'signedIn'

type Cloud = {
  status: Status
  user: FB.CloudUser | null
  sync: SyncState
  /** Loads Firebase (once) and gives its functions. */
  fb: () => Promise<typeof FB>
  engine: SyncEngine | null
  signOut: (removeOwnLearners: boolean) => Promise<void>
}

const Ctx = createContext<Cloud | null>(null)

let fbModule: Promise<typeof FB> | null = null
// A failed download is not remembered, so the next sign-in tries again (or reloads into a new version).
const loadFb = () =>
  (fbModule ??= importOrReload(() => import('./firebase')).catch((e: unknown) => {
    fbModule = null
    throw e
  }))

export function CloudProvider({ children }: { children: ReactNode }) {
  const store = useStore()
  const [status, setStatus] = useState<Status>(() => (loadMeta().wanted ? 'loading' : 'signedOut'))
  const [user, setUser] = useState<FB.CloudUser | null>(null)
  const [sync, setSync] = useState<SyncState>({ phase: 'idle', lastSync: null })
  const [engine, setEngine] = useState<SyncEngine | null>(null)
  const engineRef = useRef<SyncEngine | null>(null)
  const watching = useRef(false)

  const fb = useCallback(async () => {
    const m = await loadFb()
    if (!watching.current) {
      watching.current = true
      let uid: string | null = null
      m.onUser((u) => {
        setUser(u)
        if (u && u.uid === uid && engineRef.current) return // same person, e.g. their name was just set
        uid = u?.uid ?? null
        engineRef.current?.stop()
        engineRef.current = null
        if (u) {
          const e = createSync(store, m, u.uid, setSync)
          engineRef.current = e
          setEngine(e)
          setStatus('signedIn')
        } else {
          setEngine(null)
          setStatus('signedOut')
        }
      })
    }
    return m
  }, [store])

  // Someone signed in on this device before (or is coming back from Google): reconnect.
  useEffect(() => {
    if (loadMeta().wanted) void fb()
  }, [fb])

  const signOut = useCallback(
    async (removeOwn: boolean) => {
      const m = await loadFb()
      const e = engineRef.current
      const uid = user?.uid
      if (e) {
        await e.flush().catch(() => {})
        e.stop()
      }
      engineRef.current = null
      await m.signOut()
      if (uid) afterSignOut(store, uid, removeOwn)
    },
    [store, user],
  )

  return <Ctx.Provider value={{ status, user, sync, fb, engine, signOut }}>{children}</Ctx.Provider>
}

export function useCloud(): Cloud {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCloud must be used inside <CloudProvider>')
  return c
}
