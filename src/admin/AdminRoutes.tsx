/**
 * The site statistics dashboard at #/admin, for the administrator only (a uid listed in admins/{uid}).
 * Loaded on its own, like the live quiz, so learners never download it. One filter row on top (the
 * period and a compare switch) scopes every chart below it. The design is in
 * docs/archive/analytics-and-leaderboards.md, sections 9 and 17.
 */
import {
  Activity as ActivityIcon,
  BookOpen,
  ChevronDown,
  ChartLine,
  CircleHelp,
  Gauge,
  Home,
  Languages,
  LibraryBig,
  LoaderCircle,
  LogOut,
  Puzzle,
  RefreshCw,
  Server,
  ShieldAlert,
  Settings2,
  ShieldCheck,
  ToggleRight,
  Trophy,
  Users,
  UserSearch,
  Radio,
} from 'lucide-react'
import { Suspense, lazy, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AccountCard } from '../components/cloud/AccountCard'
import { useT } from '../i18n/useT'
import { useCloud } from '../lib/cloud/CloudContext'
import { useStore } from '../lib/progress/ProgressContext'
import './admin.css'
import { addDays, clearCache, dayOf, daysBetween, isAdmin, loadDaily, loadRolling, rangeOf, type Daily, type Rolling } from './data'
import { dateLabel, toBn } from './labels'
import { RangeContext, type Preset, type RangeCtx } from './shell'

import Overview from './tabs/Overview'
import Audience from './tabs/Audience'
import Students from './tabs/Students'
import ActivityLog from './tabs/ActivityLog'
import Learning from './tabs/Learning'
import Questions from './tabs/Questions'
import CreativeZone from './tabs/CreativeZone'
import Live from './tabs/Live'
import LibraryReview from './tabs/LibraryReview'
import Leaderboards from './tabs/Leaderboards'
import System from './tabs/System'
import Features from './tabs/Features'

// Books and content: loaded only when opened (it talks to GitHub, not to the statistics).
const Content = lazy(() => import('./content/Content'))

// ---------- the period every tab reads ----------

function useRangeState(preset: Preset, custom: { from: string; to: string }, compare: boolean, reloads: number) {
  const { lang } = useT()
  const [rolling, setRolling] = useState<Rolling | null>(null)
  const [all, setAll] = useState<{ key: string; days: Daily[] } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    loadRolling()
      .then((r) => setRolling(r))
      .catch((e: Error) => setError(e.message))
      .finally(() => setReady(true))
  }, [reloads])

  // The newest day the job has summed (yesterday when nothing is there yet).
  const end = rolling?.to ?? dayOf(Date.now() - 86_400_000)
  const { from, to, prevFrom } = useMemo(() => {
    if (preset === 'custom') {
      const n = daysBetween(custom.from, custom.to).length
      return { from: custom.from, to: custom.to, prevFrom: addDays(custom.from, -n) }
    }
    if (preset === 'all') return { from: '', to: end, prevFrom: null }
    const n = Number(preset)
    return { from: addDays(end, -(n - 1)), to: end, prevFrom: addDays(end, -(2 * n - 1)) }
  }, [preset, custom.from, custom.to, end])

  const loadFrom = preset === 'all' ? null : (prevFrom ?? from)
  const key = `${loadFrom}:${reloads}`
  useEffect(() => {
    if (!ready) return
    let live = true
    loadDaily(loadFrom)
      .then((days) => live && setAll({ key, days }))
      .catch((e: Error) => live && setError(e.message))
    return () => {
      live = false
    }
  }, [loadFrom, key, ready])

  return useMemo<RangeCtx>(() => {
    const days = all?.days ?? []
    const realFrom = preset === 'all' ? (days[0]?.date ?? end) : from
    const cur = rangeOf(days, realFrom, to)
    const prev = compare && prevFrom ? rangeOf(days, prevFrom, addDays(from, -1)) : null
    const n = cur.days.length
    return {
      preset,
      from: realFrom,
      to,
      cur,
      prev,
      compare: !!prev,
      rolling,
      loading: !all || all.key !== key,
      error,
      vsLabel: lang === 'bn' ? `আগের ${toBn(n)} দিনের তুলনায়` : `vs previous ${n} days`,
    }
  }, [all, preset, from, to, prevFrom, compare, rolling, key, error, end, lang])
}

// ---------- shell ----------

const TABS = [
  { path: 'overview', icon: Gauge, bn: 'সারসংক্ষেপ', en: 'Overview', el: <Overview /> },
  { path: 'audience', icon: Users, bn: 'কারা আসে', en: 'Audience', el: <Audience /> },
  { path: 'students', icon: UserSearch, bn: 'শিক্ষার্থী', en: 'Students', el: <Students /> },
  { path: 'activity', icon: ActivityIcon, bn: 'কার্যক্রম', en: 'Activity log', el: <ActivityLog /> },
  { path: 'learning', icon: BookOpen, bn: 'শেখা', en: 'Learning', el: <Learning /> },
  { path: 'questions', icon: CircleHelp, bn: 'প্রশ্ন', en: 'Questions', el: <Questions /> },
  { path: 'creative', icon: Puzzle, bn: 'সৃজনশীল অঞ্চল', en: 'Creative zone', el: <CreativeZone /> },
  { path: 'live', icon: Radio, bn: 'লাইভ কুইজ', en: 'Live quiz', el: <Live /> },
  { path: 'library', icon: ShieldCheck, bn: 'কুইজ পর্যালোচনা', en: 'Quiz review', el: <LibraryReview />, noRange: true },
  { path: 'leaderboards', icon: Trophy, bn: 'লিডারবোর্ড', en: 'Leaderboards', el: <Leaderboards /> },
  { path: 'features', icon: ToggleRight, bn: 'সাইটের অংশ', en: 'Site sections', el: <Features />, noRange: true },
  { path: 'system', icon: Server, bn: 'সিস্টেম', en: 'System', el: <System /> },
  { path: 'content', icon: LibraryBig, bn: 'বই ও কনটেন্ট', en: 'Books and content', el: <Content />, nested: true, noRange: true },
]

/**
 * The top bar shows groups, so it fits on one line: a group with more than one page shows its pages as a row of
 * small tabs above the page. Every page keeps its own address (old links still work).
 */
type Tab = (typeof TABS)[number]
const tab = (path: string) => TABS.find((t) => t.path === path)!
const GROUPS: { icon: Tab['icon']; bn: string; en: string; tabs: Tab[] }[] = [
  ...['overview', 'audience', 'students', 'activity', 'learning'].map((p) => ({ ...tab(p), tabs: [tab(p)] })),
  { icon: CircleHelp, bn: 'প্রশ্ন ও খেলা', en: 'Questions and games', tabs: [tab('questions'), tab('creative')] },
  ...['live', 'leaderboards', 'system'].map((p) => ({ ...tab(p), tabs: [tab(p)] })),
  { icon: Settings2, bn: 'সাইট পরিচালনা', en: 'Manage site', tabs: [tab('content'), tab('library'), tab('features')] },
]
const at = (pathname: string, t: Tab) => pathname === `/admin/${t.path}` || pathname.startsWith(`/admin/${t.path}/`)
const groupOf = (pathname: string) => GROUPS.find((g) => g.tabs.some((t) => at(pathname, t))) ?? GROUPS[0]

/** The pages of the open group, as small tabs above the page (only for a group with more than one). */
function SubTabs() {
  const { L } = useT()
  const { pathname } = useLocation()
  const g = groupOf(pathname)
  if (g.tabs.length < 2) return null
  return (
    <nav className="mb-4 flex flex-wrap gap-1.5" aria-label={L(g.bn, g.en)}>
      {g.tabs.map((t) => (
        <Link
          key={t.path}
          to={`/admin/${t.path}`}
          aria-current={at(pathname, t) ? 'page' : undefined}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors ${at(pathname, t) ? 'border-[var(--seq-600)] bg-[var(--seq-600)] font-semibold text-white' : 'border-[var(--border)] bg-white hover:bg-[var(--page-plane)]'}`}
        >
          <t.icon size={15} /> {L(t.bn, t.en)}
        </Link>
      ))}
    </nav>
  )
}

export default function AdminRoutes() {
  const cloud = useCloud()
  const store = useStore()
  const { L } = useT()
  const [admin, setAdmin] = useState<boolean | null>(null)

  useEffect(() => {
    if (store.get().settings.uiLang !== 'en') {
      store.updateSettings({ uiLang: 'en' })
    }
  }, [store])

  useEffect(() => {
    if (!cloud.user) return setAdmin(null)
    let live = true
    isAdmin(cloud.user.uid)
      .then((a) => live && setAdmin(a))
      .catch(() => live && setAdmin(false))
    return () => {
      live = false
    }
  }, [cloud.user])

  if (cloud.status === 'loading' || (cloud.user && admin === null)) return <Centered>{<LoaderCircle className="animate-spin text-[var(--text-secondary)]" />}</Centered>
  if (!cloud.user)
    return (
      <Centered>
        <div className="w-full max-w-md">
          <AccountCard need={L('পরিসংখ্যান দেখতে অ্যাডমিন অ্যাকাউন্টে সাইন ইন করুন।', 'Sign in with the administrator account to see the statistics.')} />
        </div>
      </Centered>
    )
  if (!admin)
    return (
      <Centered>
        <div className="admin-card max-w-md p-6 text-center">
          <ShieldAlert className="mx-auto mb-2 text-[var(--text-secondary)]" />
          <p className="font-semibold">{L('এই পাতাটি শুধু সাইটের পরিচালকের জন্য।', 'This page is for the site administrator only.')}</p>
          <Link to="/" className="mt-3 inline-flex items-center gap-1 text-sm text-[var(--series-1)] hover:underline">
            <Home size={14} /> {L('হোমে ফিরি', 'Back home')}
          </Link>
        </div>
      </Centered>
    )
  return <Dashboard />
}

function Centered({ children }: { children: ReactNode }) {
  return (
    <div className="admin-root relative flex items-center justify-center p-6">
      <div className="absolute top-3 right-3 flex gap-2">
        <AccountActions />
      </div>
      {children}
    </div>
  )
}

/** Language switch (the site's own setting) and, when signed in, sign out with the account shown. */
function AccountActions() {
  const { L, lang } = useT()
  const store = useStore()
  const cloud = useCloud()
  const [busy, setBusy] = useState(false)
  const btn = 'inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-2 py-1 text-xs hover:bg-[var(--page-plane)] disabled:opacity-50'
  return (
    <>
      <button onClick={() => store.updateSettings({ uiLang: lang === 'bn' ? 'en' : 'bn' })} className={btn} title={L('ভাষা বদলাও', 'Change language')} lang={lang === 'bn' ? 'en' : 'bn'}>
        <Languages size={14} /> {lang === 'bn' ? 'English' : 'বাংলা'}
      </button>
      {cloud.user && (
        <button
          disabled={busy}
          onClick={() => {
            setBusy(true)
            void cloud.signOut(false).finally(() => setBusy(false))
          }}
          className={btn}
          title={cloud.user.email}
        >
          <LogOut size={14} /> {L('সাইন আউট', 'Sign out')}
          <span className="hidden max-w-40 truncate text-[var(--text-secondary)] sm:inline">({cloud.user.email || cloud.user.name})</span>
        </button>
      )}
    </>
  )
}

/** Below the desktop width: one button naming the open tab, opening a grid of every tab (no sideways scroll). */
function MobileNav() {
  const { L } = useT()
  const { pathname } = useLocation()
  // Open only on the page it was opened on, so choosing a tab closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const setOpen = (o: boolean | ((o: boolean) => boolean)) => setOpenOn((typeof o === 'function' ? o(open) : o) ? pathname : null)
  const cur = groupOf(pathname)
  return (
    <nav className="mx-auto max-w-7xl px-4 pb-3 xl:hidden" aria-label={L('বিভাগ', 'Sections')}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="admin-sections"
        className="flex w-full items-center gap-2 rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm font-semibold hover:bg-[var(--page-plane)]"
      >
        <cur.icon size={16} className="text-[var(--series-1)]" />
        {L(cur.bn, cur.en)}
        <span className="ml-auto text-xs font-normal text-[var(--text-secondary)]">{L('সব বিভাগ', 'All sections')}</span>
        <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div id="admin-sections" className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {GROUPS.map((g) => (
            <Link
              key={g.en}
              to={`/admin/${g.tabs[0].path}`}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition-colors ${g === cur ? 'border-[var(--seq-600)] bg-[var(--seq-600)] font-semibold text-white' : 'border-[var(--border)] bg-white text-[var(--text-primary)] hover:bg-[var(--page-plane)]'}`}
            >
              <g.icon size={16} className="shrink-0" /> <span className="min-w-0 truncate">{L(g.bn, g.en)}</span>
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}

function Dashboard() {
  const { L, lang } = useT()
  const { pathname } = useLocation()
  // The Content tab manages books, not statistics: no period filter there.
  const showRange = !TABS.some((t) => 'noRange' in t && pathname.startsWith(`/admin/${t.path}`))
  const [preset, setPreset] = useState<Preset>('30')
  const yesterday = dayOf(Date.now() - 86_400_000)
  const [custom, setCustom] = useState({ from: addDays(yesterday, -13), to: yesterday })
  const [compare, setCompare] = useState(true)
  const [reloads, setReloads] = useState(0)
  const range = useRangeState(preset, custom, compare, reloads)

  const presets: { v: Preset; bn: string; en: string }[] = [
    { v: '7', bn: '৭ দিন', en: '7 days' },
    { v: '30', bn: '৩০ দিন', en: '30 days' },
    { v: '90', bn: '৯০ দিন', en: '90 days' },
    { v: 'all', bn: 'সব সময়', en: 'All time' },
    { v: 'custom', bn: 'নিজে বাছাই', en: 'Custom' },
  ]
  return (
    <RangeContext.Provider value={range}>
      <div className="admin-root">
        <header className="border-b border-[var(--border)] bg-[var(--surface-1)]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
            <Link to="/" className="flex items-center gap-2 font-semibold" title={L('সাইটে ফিরি', 'Back to the site')}>
              <ChartLine size={20} className="text-[var(--series-1)]" />
              {L('খেলাঘর পরিসংখ্যান', 'Khelaghor statistics')}
            </Link>
            <span className="text-xs text-[var(--text-secondary)]">
              {range.rolling?.to
                ? L(`সর্বশেষ হিসাব: ${dateLabel(range.rolling.to, lang, true)} (বাংলাদেশ সময়)`, `Summed up to ${dateLabel(range.rolling.to, lang, true)} (Bangladesh days)`)
                : L('দৈনিক হিসাব এখনো চলেনি', 'The daily job has not run yet')}
            </span>
            <button
              onClick={() => {
                clearCache()
                setReloads((n) => n + 1)
              }}
              className="ml-auto inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-2 py-1 text-xs hover:bg-[var(--page-plane)]"
            >
              <RefreshCw size={14} /> {L('আবার পড়ো', 'Reload')}
            </button>
            <AccountActions />
          </div>
          <MobileNav />
          <nav className="drop-nav mx-auto hidden max-w-7xl gap-1 px-4 xl:flex" aria-label={L('বিভাগ', 'Sections')}>
            {GROUPS.map((g) => (
              <Link
                key={g.en}
                to={`/admin/${g.tabs[0].path}`}
                aria-current={g === groupOf(pathname) ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-2 text-sm whitespace-nowrap transition-colors ${g === groupOf(pathname) ? 'border-[var(--series-1)] font-semibold text-[var(--text-primary)]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
              >
                <g.icon size={16} /> {L(g.bn, g.en)}
              </Link>
            ))}
          </nav>
        </header>

        {/* One filter row: it scopes every chart below. */}
        {showRange && (
          <div className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--page-plane)]/95 backdrop-blur">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-2 text-sm">
              <div role="radiogroup" aria-label={L('সময়কাল', 'Period')} className="inline-flex rounded-lg border border-[var(--border)] bg-white p-0.5">
                {presets.map((p) => (
                  <button
                    key={p.v}
                    role="radio"
                    aria-checked={preset === p.v}
                    onClick={() => setPreset(p.v)}
                    className={`rounded-md px-2.5 py-1 ${preset === p.v ? 'bg-[var(--seq-600)] text-white' : 'hover:bg-[var(--page-plane)]'}`}
                  >
                    {L(p.bn, p.en)}
                  </button>
                ))}
              </div>
              {preset === 'custom' && (
                <span className="inline-flex items-center gap-1">
                  <input
                    type="date"
                    value={custom.from}
                    max={custom.to}
                    onChange={(e) => e.target.value && setCustom((c) => ({ ...c, from: e.target.value }))}
                    className="rounded-lg border border-[var(--border)] bg-white px-2 py-1"
                  />
                  <span>–</span>
                  <input
                    type="date"
                    value={custom.to}
                    min={custom.from}
                    onChange={(e) => e.target.value && setCustom((c) => ({ ...c, to: e.target.value }))}
                    className="rounded-lg border border-[var(--border)] bg-white px-2 py-1"
                  />
                </span>
              )}
              {preset !== 'all' && (
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} className="accent-[var(--series-1)]" />
                  {L('আগের সময়ের সঙ্গে তুলনা', 'Compare with the period before')}
                </label>
              )}
              <span className="num ml-auto text-xs text-[var(--text-secondary)]">
                {range.from && `${dateLabel(range.from, lang, true)} – ${dateLabel(range.to, lang, true)}`}
                {range.loading && <LoaderCircle size={14} className="ml-1 inline animate-spin" />}
              </span>
            </div>
          </div>
        )}

        <main className="mx-auto max-w-7xl px-4 py-4">
          {range.error && (
            <p role="alert" className="admin-card mb-4 p-3 text-sm text-[var(--bad-text)]">
              {L('তথ্য পড়া গেল না: ', 'Could not read the data: ')}
              {range.error}
            </p>
          )}
          <SubTabs />
          <Suspense fallback={<LoaderCircle className="mx-auto mt-10 animate-spin text-[var(--text-secondary)]" />}>
            <div className={range.loading ? 'is-loading' : ''}>
              <Routes>
                <Route index element={<Navigate to="overview" replace />} />
                {TABS.map((t) => (
                  <Route key={t.path} path={'nested' in t ? `${t.path}/*` : t.path} element={t.el} />
                ))}
                <Route path="*" element={<Navigate to="overview" replace />} />
              </Routes>
            </div>
          </Suspense>
        </main>
      </div>
    </RangeContext.Provider>
  )
}
