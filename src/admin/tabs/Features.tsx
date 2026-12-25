import { useEffect, useMemo, useState } from 'react'
import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Copy,
  Eye,
  EyeOff,
  FlaskConical,
  KeyRound,
  Library,
  Gamepad2,
  HelpCircle,
  Lock,
  Palette,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Trash2,
  Trophy,
  Unlock,
} from 'lucide-react'
import { loadFeatures, loadStoryPins, saveFeature, saveHidden, saveLocks, saveStoryPins, type StoryPinRecord } from '../data'
import { modules } from '../../content/activities'
import { books, lessonsOf } from '../../content/curriculum'
import { classNos, classTitle, subjectStyle } from '../../content/curriculum/subjects'
import { storyBooks, storyCategories } from '../../content/stories/shelf'
import { hashStoryPin, isPathLocked, setFeatures, setHidden, setLocks, setStoryPinHashes, type Locks } from '../../lib/site/features'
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

  const storyChildren: TreeNode[] = classNos.map((c) => {
    const classStories = storyBooks.filter((b) => b.ready && b.classes.includes(c))
    return {
      key: `stories.c${c}`,
      label: classTitle(c).en,
      subtitle: `${classStories.length} book${classStories.length === 1 ? '' : 's'}`,
      children: classStories.map((b) => ({
        key: `stories.c${c}.${b.id}`,
        label: b.title.en,
        subtitle: `${storyCategories[b.category].title.en}${b.title.bn !== b.title.en ? ` · ${b.title.bn}` : ''}`,
      })),
    }
  })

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
    {
      key: 'stories',
      label: 'Story books',
      subtitle: 'Story shelf, classes, and individual books',
      icon: 'stories',
      children: storyChildren,
    },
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
  const [hidden, setLocalHidden] = useState<Locks>({})
  const [storyPins, setLocalStoryPins] = useState<StoryPinRecord[]>([])
  const [newPin, setNewPin] = useState('')
  const [newPinLabel, setNewPinLabel] = useState('')
  const [pinBusy, setPinBusy] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    Promise.all([loadFeatures(), loadStoryPins()])
      .then(([d, pins]) => {
        const merged: Locks = { ...(d.locks ?? {}) }
        if (d.science === false) merged.science = true
        setLocalLocks(merged)
        setLocks(merged)
        const hiddenMap = d.hidden ?? {}
        setLocalHidden(hiddenMap)
        setHidden(hiddenMap)
        setFeatures({ science: !merged.science })
        setLocalStoryPins(pins)
        setStoryPinHashes(pins.filter((p) => p.active && p.hash).map((p) => p.hash))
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

  const toggleHide = async (key: string) => {
    setErr('')
    setSaving(`hide:${key}`)
    const next: Locks = { ...hidden }
    if (next[key]) delete next[key]
    else next[key] = true
    try {
      await saveHidden(next)
      setLocalHidden(next)
      setHidden(next)
    } catch (e) {
      setErr(String(e))
    } finally {
      setSaving(null)
    }
  }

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
  const activePinsCount = storyPins.filter((p) => p.active).length

  const generatePin = () => {
    const num = Math.floor(100000 + Math.random() * 900000)
    setNewPin(String(num))
  }

  const persistPins = async (next: StoryPinRecord[]) => {
    setErr('')
    setPinBusy(true)
    try {
      const hashes = await saveStoryPins(next)
      setLocalStoryPins(next)
      setStoryPinHashes(hashes)
    } catch (e) {
      setErr(String(e))
    } finally {
      setPinBusy(false)
    }
  }

  const addStoryPin = async (e: React.FormEvent) => {
    e.preventDefault()
    const clean = newPin.trim()
    if (clean.length < 4) {
      setErr('PIN must be at least 4 characters.')
      return
    }
    if (storyPins.some((p) => p.pin === clean)) {
      setErr('That PIN already exists.')
      return
    }
    const hash = await hashStoryPin(clean)
    const rec: StoryPinRecord = {
      id: `pin_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      pin: clean,
      label: newPinLabel.trim() || 'Guest reader',
      hash,
      active: true,
      createdAt: Date.now(),
    }
    await persistPins([rec, ...storyPins])
    setNewPin('')
    setNewPinLabel('')
  }

  const toggleStoryPin = async (id: string) => {
    await persistPins(storyPins.map((p) => (p.id === id ? { ...p, active: !p.active } : p)))
  }

  const removeStoryPin = async (id: string) => {
    await persistPins(storyPins.filter((p) => p.id !== id))
  }

  const copyPin = (id: string, pin: string) => {
    void navigator.clipboard?.writeText(pin)
    setCopiedId(id)
    setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1500)
  }

  const renderNode = (node: TreeNode, depth: number) => {
    const hasChildren = !!(node.children && node.children.length > 0)
    const isExpanded = q ? true : !!expanded[node.key]
    const ownLocked = !!locks[node.key]
    const inheritedLocked = parentLocked(node.key, locks)
    const effectiveLocked = isPathLocked(node.key, locks)
    const ownHidden = !!hidden[node.key]
    const inheritedHidden = parentLocked(node.key, hidden)
    const effectiveHidden = isPathLocked(node.key, hidden)
    const busy = saving === node.key || saving === `hide:${node.key}` || saving === '__all__'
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
            <button
              type="button"
              disabled={loading || busy || (inheritedHidden && !ownHidden)}
              onClick={() => toggleHide(node.key)}
              aria-label={effectiveHidden ? `Show ${node.label}` : `Hide ${node.label}`}
              title={
                inheritedHidden && !ownHidden
                  ? 'Hidden by parent section'
                  : effectiveHidden
                    ? 'Hidden from learners (click to show)'
                    : 'Visible to learners (click to hide)'
              }
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-colors ${
                effectiveHidden ? 'bg-amber-100 text-amber-900' : 'bg-ink/5 text-ink/60 hover:bg-ink/10 hover:text-ink'
              } ${loading || busy || (inheritedHidden && !ownHidden) ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              {effectiveHidden ? <EyeOff size={13} /> : <Eye size={13} />}
              <span className="hidden sm:inline">{effectiveHidden ? 'Hidden' : 'Visible'}</span>
            </button>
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

      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#9d2b55]/10 text-[#9d2b55]">
              <KeyRound size={20} />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-ink">Story books access PINs</h3>
              <p className="mt-0.5 text-xs text-ink/70">
                When Story books is locked, anyone with an active PIN below can unlock and read Story books without admin sign-in.
                {!locks.stories && ' (Currently Story books is open to everyone.)'}
              </p>
            </div>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${activePinsCount > 0 ? 'bg-leaf/15 text-leaf-deep' : 'bg-ink/10 text-ink/60'}`}>
            {activePinsCount === 0 ? 'No active PINs' : `${activePinsCount} active PIN${activePinsCount === 1 ? '' : 's'}`}
          </span>
        </div>

        <form onSubmit={addStoryPin} className="mt-4 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              maxLength={12}
              placeholder="PIN (4-12 chars)"
              aria-label="Story books PIN"
              className="w-36 rounded-full border border-ink/15 bg-cream/40 px-3.5 py-2 font-mono text-sm font-bold focus:border-tiger focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={generatePin}
              title="Generate 6-digit PIN"
              className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-white px-3 py-2 text-xs font-bold text-ink/75 hover:bg-cream"
            >
              <RefreshCw size={13} />
              Generate
            </button>
          </div>
          <input
            type="text"
            value={newPinLabel}
            onChange={(e) => setNewPinLabel(e.target.value)}
            maxLength={40}
            placeholder="Label (e.g. Family, Class 5)"
            aria-label="PIN label"
            className="min-w-[180px] flex-1 rounded-full border border-ink/15 bg-cream/40 px-3.5 py-2 text-sm font-medium focus:border-tiger focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={pinBusy || loading || newPin.trim().length < 4}
            className="inline-flex items-center gap-1.5 rounded-full bg-tiger px-4 py-2 text-sm font-extrabold text-white shadow-sm hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={16} />
            Add PIN
          </button>
        </form>

        {storyPins.length > 0 && (
          <div className="mt-4 divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10">
            {storyPins.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 bg-cream/20 px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className={`rounded-lg px-2.5 py-1 font-mono text-sm font-extrabold tracking-wider ${p.active ? 'bg-white text-ink shadow-xs' : 'bg-ink/10 text-ink/45 line-through'}`}>
                    {p.pin}
                  </span>
                  <span className="truncate text-sm font-semibold text-ink/80">{p.label}</span>
                  {!p.active && <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[11px] font-bold text-ink/55">Paused</span>}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyPin(p.id, p.pin)}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-white px-2.5 py-1 text-xs font-bold text-ink/75 hover:bg-cream"
                  >
                    {copiedId === p.id ? <Check size={13} className="text-leaf-deep" /> : <Copy size={13} />}
                    {copiedId === p.id ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={p.active}
                    aria-label={`Toggle PIN ${p.label}`}
                    disabled={pinBusy}
                    onClick={() => toggleStoryPin(p.id)}
                    className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${p.active ? 'bg-leaf' : 'bg-ink/20'}`}
                  >
                    <span className={`inline-block size-4 transform rounded-full bg-white shadow transition-transform ${p.active ? 'translate-x-5' : 'translate-x-1'}`} />
                  </button>
                  <button
                    type="button"
                    disabled={pinBusy}
                    onClick={() => removeStoryPin(p.id)}
                    aria-label={`Delete PIN ${p.label}`}
                    className="flex size-7 items-center justify-center rounded-full text-ink/45 hover:bg-berry/10 hover:text-berry"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
