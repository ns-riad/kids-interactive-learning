/**
 * Every /play address. Loaded only when someone opens /play, so the live quiz (and Firebase)
 * never slows down the rest of the site. Old /play/bangla, /play/english, /play/math and
 * /play/rhymes links still go to the Pre-school pages.
 */
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Collection } from './pages/Collection'
import { SharedLibraries, SharedLibrary } from './pages/SharedLibraries'
import { Editor } from './pages/Editor'
import { HostConsole } from './pages/HostConsole'
import { Insights } from './pages/Insights'
import { Join } from './pages/Join'
import { Library } from './pages/Library'
import { PlayerGame } from './pages/PlayerGame'
import { PublicLibrary } from './pages/PublicLibrary'
import { PlayHome } from './pages/PlayHome'
import { Practice } from './pages/Practice'
import { PrintReport } from './pages/PrintReport'
import { ReportPage, Reports } from './pages/Reports'
import { Screen } from './pages/Screen'
import { SeriesListPage, SeriesPage } from './pages/Series'

function ToPreschool() {
  const { pathname } = useLocation()
  return <Navigate to={pathname.replace(/^\/play/, '/preschool')} replace />
}

export default function PlayRoutes() {
  return (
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
  )
}
