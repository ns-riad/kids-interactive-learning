import { useEffect, useMemo, useState } from 'react'
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FlaskConical,
  Library,
  Gamepad2,
  HelpCircle,
  Lock,
  Palette,
  Radio,
  Search,
  Trophy,
  Unlock,
} from 'lucide-react'
import { loadFeatures, saveFeature, saveLocks } from '../data'
import { modules } from '../../content/activities'
import { books, lessonsOf } from '../../content/curriculum'
import { classNos, classTitle, subjectStyle } from '../../content/curriculum/subjects'
import { isPathLocked, setFeatures, setLocks, type Locks } from '../../lib/site/features'
import { ACTIVE_BANDS, BANDS, PER_BAND } from '../../thinking/bands'
import { GAMES } from '../../thinking/ladder'

type TreeNode = {
  key: string
  label: string
  subtitle?: string
  icon?: 'books' | 'creative' | 'science' | 'stories' | 'quizzes' | 'liveQuiz' | 'drawings' | 'leaderboards' | 'achievements' | 'gradebook'
  children?: TreeNode[]
}

function buildTree(): TreeNode[] {
  const classNodes: TreeNode[] = classNos.map((c) => {
    const classKey = `books.c${c}`
    if (c === 0) {
      return {
        key: classKey,
        label: classTitle(0).en,
        subtitle: `${modules.length} sections`,
        children: modules.map((m) => ({
          key: `${classKey}.${m.id}`,
          label: m.title.en,
          subtitle: m.title.bn,
        })),
      }
    }
    const classBooks = books.filter((b) => b.classNo === c)
    return {
      key: classKey,
      label: classTitle(c).en,
      subtitle: `${classBooks.length} books`,
      children: classBooks.map((b) => {
        const lessons = lessonsOf(b)
        const bookKey = `${classKey}.${b.id}`
        return {
          key: bookKey,
          label: subjectStyle[b.subject].title.en,
          subtitle: `${b.title.en} (${lessons.length} chapters)`,
          children: lessons.map((l) => ({
            key: `${bookKey}.${l.no}`,
            label: `${l.no}. ${l.title.en}`,
            subtitle: l.title.bn !== l.title.en ? l.title.bn : undefined,
          })),
        }
      }),
    }
  })

  const gameNodes: TreeNode[] = GAMES.map((g) => ({
    key: `creative.${g.id}`,
    label: g.title.en,
    subtitle: `${ACTIVE_BANDS * PER_BAND} levels`,
    children: BANDS.slice(0, ACTIVE_BANDS).map((band, bandIdx) => {
      const from = bandIdx * PER_BAND + 1
      const to = (bandIdx + 1) * PER_BAND
      return {
        key: `creative.${g.id}.band-${bandIdx}`,
        label: `${band.title.en} (Levels ${from}-${to})`,
        subtitle: band.title.bn,
      }
    }),
  }))

  const scienceChildren: TreeNode[] = [
    { key: 'science.class.3', label: 'Class 3 experiments' },
    { key: 'science.class.4', label: 'Class 4 experiments' },
    { key: 'science.class.5', label: 'Class 5 experiments' },
    { key: 'science.extra', label: 'Extra fun experiments', subtitle: 'Home experiments beyond the textbook' },
    { key: 'science.sims', label: 'Simulations', subtitle: 'Interactive & PhET sims' },
  ]

  return [
    {
      key: 'books',
      label: 'Textbooks & Pre-School',
      subtitle: 'Classes, subjects, and chapters',
      icon: 'books',
      children: classNodes,
    },
    {
      key: 'creative',
      label: 'Creative zone',
      subtitle: 'Thinking games and level bands',
      icon: 'creative',
      children: gameNodes,
    },
    {
      key: 'science',
      label: 'Science Lab',
      subtitle: 'Experiments by class, extra fun, and simulations',
      icon: 'science',
      children: scienceChildren,
    },
    { key: 'stories', label: 'Story books', subtitle: 'Story shelf by class (preview, coming soon)', icon: 'stories' },
    { key: 'quizzes', label: 'All quizzes', subtitle: 'Subject & chapter quiz browser', icon: 'quizzes' },
    { key: 'liveQuiz', label: 'Live quiz', subtitle: 'Classroom game host & join', icon: 'liveQuiz' },
    { key: 'drawings', label: 'My drawings', subtitle: 'Saved coloring & freehand art', icon: 'drawings' },
    { key: 'leaderboards', label: 'Leaderboards', subtitle: 'Weekly rankings & ratings', icon: 'leaderboards' },
    { key: 'achievements', label: 'Achievements', subtitle: 'Stickers & medals', icon: 'achievements' },
    { key: 'gradebook', label: 'Gradebook', subtitle: 'Marks & mastery table', icon: 'gradebook' },
  ]
}

const ICONS: Record<NonNullable<TreeNode['icon']>, typeof BookOpen> = {
  books: BookOpen,
  creative: Gamepad2,
  science: FlaskConical,
  stories: Library,
  quizzes: HelpCircle,
  liveQuiz: Radio,
  drawings: Palette,
  leaderboards: Trophy,
  achievements: Award,
  gradebook: ClipboardList,
}

function filterNodes(nodes: TreeNode[], q: string): TreeNode[] {
  if (!q) return nodes
  const out: TreeNode[] = []
  for (const n of nodes) {
    const selfMatch = n.label.toLowerCase().includes(q) || (n.subtitle?.toLowerCase().includes(q) ?? false) || n.key.toLowerCase().includes(q)
    const filteredChildren = n.children ? filterNodes(n.children, q) : undefined
    if (selfMatch || (filteredChildren && filteredChildren.length > 0)) {
      out.push({
        ...n,
        children: selfMatch && (!filteredChildren || filteredChildren.length === 0) ? n.children : filteredChildren,
      })
    }
  }
  return out
}

function collectBranchKeys(nodes: TreeNode[]): string[] {
  const keys: string[] = []
  for (const n of nodes) {
    if (n.children && n.children.length > 0) {
      keys.push(n.key, ...collectBranchKeys(n.children))
    }
  }
  return keys
}

function parentLocked(key: string, locks: Locks): boolean {
  const parts = key.split('.')
  for (let i = 1; i < parts.length; i++) {
    if (locks[parts.slice(0, i).join('.')]) return true
  }
  return false
}

function countLockedDescendants(node: TreeNode, locks: Locks): number {
  if (!node.children) return 0
  let count = 0
  for (const c of node.children) {
    if (locks[c.key]) count++
    count += countLockedDescendants(c, locks)
  }
  return count
}

export default function FeaturesTab() {
  const tree = useMemo(() => buildTree(), [])
  const allBranchKeys = useMemo(() => collectBranchKeys(tree), [tree])

  const [locks, setLocalLocks] = useState<Locks>({})
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    loadFeatures()
      .then((d) => {
        const merged: Locks = { ...(d.locks ?? {}) }
        if (d.science === false) merged.science = true
        setLocalLocks(merged)
        setLocks(merged)
        setFeatures({ science: !merged.science })
      })
      .catch((e) => setErr(String(e)))
      .finally(() => setLoading(false))
  }, [])

  const q = query.trim().toLowerCase()
  const visibleTree = useMemo(() => filterNodes(tree, q), [tree, q])

  const toggleExpand = (key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const expandAll = () => {
    const next: Record<string, boolean> = {}
    for (const k of allBranchKeys) next[k] = true
    setExpanded(next)
  }

  const collapseAll = () => setExpanded({})

  const toggleLock = async (key: string) => {
    setErr('')
    setSaving(key)
    const next: Locks = { ...locks }
    const nextLocked = !next[key]
    if (nextLocked) next[key] = true
    else delete next[key]

    try {
      if (key === 'science') {
        await saveFeature('science', !nextLocked)
        setFeatures({ science: !nextLocked })
      }
      await saveLocks(next)
      setLocalLocks(next)
      setLocks(next)
    } catch (e) {
      setErr(String(e))
    } finally {
      setSaving(null)
    }
  }

  const unlockAll = async () => {
    setErr('')
    setSaving('__all__')
    try {
      if (locks.science) {
        await saveFeature('science', true)
        setFeatures({ science: true })
      }
      await saveLocks({})
      setLocalLocks({})
      setLocks({})
    } catch (e) {
      setErr(String(e))
    } finally {
      setSaving(null)
    }
  }

  const lockedCount = Object.values(locks).filter(Boolean).length

  const renderNode = (node: TreeNode, depth: number) => {
    const hasChildren = !!(node.children && node.children.length > 0)
    const isExpanded = q ? true : !!expanded[node.key]
    const ownLocked = !!locks[node.key]
    const inheritedLocked = parentLocked(node.key, locks)
    const effectiveLocked = isPathLocked(node.key, locks)
    const busy = saving === node.key || saving === '__all__'
    const Icon = node.icon ? ICONS[node.icon] : null
    const subLockedCount = hasChildren ? countLockedDescendants(node, locks) : 0

    return (
      <div key={node.key} className={depth === 0 ? 'border-b border-ink/10 last:border-b-0' : ''}>
        <div
          className={`flex items-center justify-between gap-3 py-2.5 pr-4 transition-colors hover:bg-cream/50 ${depth === 0 ? 'bg-white' : ''}`}
          style={{ paddingLeft: `${12 + depth * 22}px` }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {hasChildren ? (
              <button
                type="button"
                onClick={() => toggleExpand(node.key)}
                aria-expanded={isExpanded}
                aria-label={isExpanded ? `Collapse ${node.label}` : `Expand ${node.label}`}
                className="flex size-7 shrink-0 items-center justify-center rounded-lg text-ink/60 hover:bg-ink/10 hover:text-ink"
              >
                {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>
            ) : (
              <span className="size-7 shrink-0" />
            )}

            {Icon && (
              <span className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${effectiveLocked ? 'bg-berry/10 text-berry' : 'bg-leaf/10 text-leaf-deep'}`}>
                <Icon size={17} />
              </span>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {hasChildren ? (
                  <button type="button" onClick={() => toggleExpand(node.key)} className="truncate text-left text-sm font-bold text-ink hover:underline">
                    {node.label}
                  </button>
                ) : (
                  <span className="truncate text-sm font-semibold text-ink">{node.label}</span>
                )}
                {subLockedCount > 0 && !effectiveLocked && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                    {subLockedCount} locked inside
                  </span>
                )}
                {inheritedLocked && !ownLocked && (
                  <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[11px] font-bold text-ink/60">Locked by parent</span>
                )}
              </div>
              {node.subtitle && <div className="truncate text-xs text-ink/55">{node.subtitle}</div>}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span className={`hidden items-center gap-1 text-xs font-bold sm:inline-flex ${effectiveLocked ? 'text-berry' : 'text-leaf-deep'}`}>
              {effectiveLocked ? <Lock size={13} /> : <Unlock size={13} />}
              {effectiveLocked ? 'Locked' : 'Open'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={ownLocked}
              aria-label={`Lock ${node.label}`}
              disabled={loading || busy || (inheritedLocked && !ownLocked)}
              onClick={() => toggleLock(node.key)}
              title={inheritedLocked && !ownLocked ? 'Unlock the parent section first' : ownLocked ? 'Click to unlock' : 'Click to lock'}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-tiger/40 ${
                effectiveLocked ? 'bg-berry' : 'bg-ink/20'
              } ${loading || busy || (inheritedLocked && !ownLocked) ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            >
              <span
                className={`inline-block size-5 transform rounded-full bg-white shadow transition-transform ${
                  effectiveLocked ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="border-t border-ink/5 bg-cream/20">{node.children!.map((child) => renderNode(child, depth + 1))}</div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold">Site sections &amp; access locks</h2>
            <p className="mt-1 text-sm text-ink/70">
              Turn the lock switch on to lock any class, book, chapter, game, level band, or corner for learners. Signed-in admins can still preview
              locked areas.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${lockedCount > 0 ? 'bg-berry/10 text-berry' : 'bg-leaf/15 text-leaf-deep'}`}>
              {lockedCount === 0 ? 'All sections open' : `${lockedCount} lock rule${lockedCount === 1 ? '' : 's'} active`}
            </span>
            {lockedCount > 0 && (
              <button
                type="button"
                disabled={saving === '__all__'}
                onClick={unlockAll}
                className="rounded-full border border-ink/15 px-3 py-1 text-xs font-bold text-ink/75 hover:bg-cream disabled:opacity-50"
              >
                Unlock all
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink/45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search class, book, chapter, game, or corner..."
              className="w-full rounded-full border border-ink/15 bg-cream/40 py-2 pr-4 pl-9 text-sm font-medium focus:border-tiger focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={expandAll}
            className="rounded-full border border-ink/15 bg-white px-3.5 py-2 text-xs font-bold text-ink/75 hover:bg-cream"
          >
            Expand all
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="rounded-full border border-ink/15 bg-white px-3.5 py-2 text-xs font-bold text-ink/75 hover:bg-cream"
          >
            Collapse all
          </button>
        </div>
      </div>

      {err && <div className="rounded-2xl bg-berry/10 px-4 py-3 text-sm font-bold text-berry">{err}</div>}

      <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
        {loading ? (
          <div className="p-6 text-sm text-ink/60">Loading site lock settings...</div>
        ) : visibleTree.length === 0 ? (
          <div className="p-6 text-sm text-ink/60">No sections match "{query}".</div>
        ) : (
          visibleTree.map((node) => renderNode(node, 0))
        )}
      </div>
    </div>
  )
}
