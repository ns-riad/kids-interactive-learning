/**
 * Every /play address. Loaded only when someone opens /play, so the live quiz (and Firebase)
 * never slows down the rest of the site. Old /play/bangla, /play/english, /play/math and
 * /play/rhymes links still go to the Pre-school pages.
 */
import { lazy, Suspense, type ComponentType } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { PageLoading } from '../components/PageGuard'
import { importOrReload } from '../lib/newVersion'
import { Collection } from './pages/Collection'
import { Join } from './pages/Join'
import { PlayerGame } from './pages/PlayerGame'
import { PlayHome } from './pages/PlayHome'

// Players need only the pages above, so a phone joining a game does not download the editor, the host console,
// reports or exports. Each grown-up page comes in its own file when first opened.
const page = <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) => lazy(() => importOrReload(load).then((m) => ({ default: m[name] })))
const Editor = page(() => import('./pages/Editor'), 'Editor')
const HostConsole = page(() => import('./pages/HostConsole'), 'HostConsole')
const Insights = page(() => import('./pages/Insights'), 'Insights')
const Library = page(() => import('./pages/Library'), 'Library')
const PublicLibrary = page(() => import('./pages/PublicLibrary'), 'PublicLibrary')
const Practice = page(() => import('./pages/Practice'), 'Practice')
const PrintReport = page(() => import('./pages/PrintReport'), 'PrintReport')
const Reports = page(() => import('./pages/Reports'), 'Reports')
const ReportPage = page(() => import('./pages/Reports'), 'ReportPage')
const Screen = page(() => import('./pages/Screen'), 'Screen')
const SeriesListPage = page(() => import('./pages/Series'), 'SeriesListPage')
const SeriesPage = page(() => import('./pages/Series'), 'SeriesPage')
const SharedLibraries = page(() => import('./pages/SharedLibraries'), 'SharedLibraries')
const SharedLibrary = page(() => import('./pages/SharedLibraries'), 'SharedLibrary')

function ToPreschool() {
  const { pathname } = useLocation()
  return <Navigate to={pathname.replace(/^\/play/, '/preschool')} replace />
}

export default function PlayRoutes() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route index element={<PlayHome />} />
        <Route path="join" element={<Join />} />
        <Route path="join/:pin" element={<Join />} />
        <Route path="game/:id" element={<PlayerGame />} />
        <Route path="me" element={<Collection />} />
        <Route path="shared" element={<SharedLibraries />} />
        <Route path="shared/:code" element={<SharedLibrary />} />
        <Route path="create" element={<Editor />} />
        <Route path="edit/:id" element={<Editor />} />
        <Route path="library" element={<Library />} />
        <Route path="host/:id" element={<HostConsole />} />
        <Route path="screen/:id" element={<Screen />} />
        <Route path="reports" element={<Reports />} />
        <Route path="insights" element={<Insights />} />
        <Route path="public" element={<PublicLibrary />} />
        <Route path="reports/:id" element={<ReportPage />} />
        <Route path="print/:id" element={<PrintReport />} />
        <Route path="practice/:id" element={<Practice />} />
        <Route path="series" element={<SeriesListPage />} />
        <Route path="series/:id" element={<SeriesPage />} />
        {['bangla', 'bangla/*', 'english', 'english/*', 'math', 'math/*', 'rhymes', 'rhymes/*'].map((p) => (
          <Route key={p} path={p} element={<ToPreschool />} />
        ))}
        <Route path="*" element={<Navigate to="/play" replace />} />
      </Routes>
    </Suspense>
  )
}
