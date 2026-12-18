/** The Content section's shared state: draft branches (content/<id>) and recent runs of the book workflow. */
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { bookPaths, branchesWith, getToken, readJson, runs as listRuns, type BuildReport, type Run } from './github'

// ---------- shared state: draft branches and workflow runs ----------

export type DraftInfo = { id: string; branch: string; report: BuildReport | null }
type RepoState = {
  hasToken: boolean
  drafts: DraftInfo[]
  runs: Run[]
  loading: boolean
  error: unknown
  reload: () => void
  tokenChanged: () => void
}
export const RepoContext = createContext<RepoState | null>(null)
export const useRepo = () => useContext(RepoContext)!

export function useRepoState(): RepoState {
  const [hasToken, setHasToken] = useState(() => !!getToken())
  const [drafts, setDrafts] = useState<DraftInfo[]>([])
  const [runs, setRuns] = useState<Run[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [tick, setTick] = useState(0)
  const reload = useCallback(() => setTick((n) => n + 1), [])
  const tokenChanged = useCallback(() => {
    setHasToken(!!getToken())
    setTick((n) => n + 1)
  }, [])

  useEffect(() => {
    if (!hasToken) return
    let live = true
    setLoading(true)
    Promise.all([
      branchesWith('content/').then((bs) =>
        Promise.all(
          bs.map(async (b) => ({
            id: b.name.slice('content/'.length),
            branch: b.name,
            report: await readJson<BuildReport>(bookPaths(b.name.slice('content/'.length)).report, b.name).catch(() => null),
          })),
        ),
      ),
      listRuns().catch(() => [] as Run[]),
    ])
      .then(([d, r]) => {
        if (!live) return
        setDrafts(d)
        setRuns(r)
        setError(null)
      })
      .catch((e) => live && setError(e))
      .finally(() => live && setLoading(false))
    return () => {
      live = false
    }
  }, [hasToken, tick])

  // While a build runs, look again every 15 seconds.
  const active = runs.some((r) => r.status !== 'completed')
  useEffect(() => {
    if (!active) return
    const t = setInterval(() => setTick((n) => n + 1), 15000)
    return () => clearInterval(t)
  }, [active])

  return { hasToken, drafts, runs, loading, error, reload, tokenChanged }
}
