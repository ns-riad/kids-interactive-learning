import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { BreakReminder } from './components/BreakReminder'
import { TeachingBar } from './components/TeachingBar'
import { CelebrationProvider } from './components/Celebrate'
import { LetterGallery } from './components/LetterGallery'
import { Page } from './components/Page'
import { VoiceNotice } from './components/VoiceNotice'
import { activities } from './content/activities'
import { banglaConsonants, banglaVowels } from './content/bangla-alphabet'
import { englishLetters } from './content/english-alphabet'
import { useT } from './i18n/useT'
import { BanglaNumbers } from './modules/bangla/BanglaNumbers'
import { HearAndFind, PictureToLetter } from './modules/letters/LetterQuizzes'
import { LetterTrace } from './modules/letters/LetterTrace'
import { NumberTrace } from './modules/math/NumberTrace'
import { AddGame, CountGame, OddOneOutGame, PatternsGame, PuzzleGame, ShapesGame } from './modules/math/MathGames'
import { RhymeList, RhymePlayer } from './modules/rhymes/Rhymes'
import { SortGame } from './modules/math/SortGame'
import { FirstWords } from './modules/words/FirstWords'
import { BookMap } from './pages/BookMap'
import { Explore } from './pages/Explore'
import { Gradebook } from './pages/Gradebook'
import { BookPageReader, LessonPlayer } from './pages/LessonPlayer'
import { ModuleHub } from './pages/ModuleHub'
import { Parents } from './pages/Parents'
import { Privacy } from './pages/Privacy'
import { PreSchool } from './pages/PreSchool'
import { PreschoolQuiz } from './pages/PreschoolQuiz'
import { MyProfile, Profiles } from './pages/Profiles'
import { Quizzes } from './pages/Quizzes'
import { Review } from './pages/Review'
import { Stickers } from './pages/Stickers'
import { DrawingPage, Drawings } from './pages/Drawings'
import { Teach } from './pages/Teach'
import { AboutDeveloper, WhatsNew } from './pages/SiteInfo'
import { StudentHome } from './pages/StudentHome'
import type { Lang } from './lib/types'
import ThinkingRoutes from './thinking/ThinkingRoutes'
import { PageGuard, PageLoading } from './components/PageGuard'
import { UpdateBanner } from './components/UpdateBanner'
import { RankUpToast } from './components/rating/RankUpToast'
import { Leaderboards } from './pages/Leaderboards'
import { Stories } from './pages/Stories'
import { RatingMethod } from './pages/RatingMethod'
import { importOrReload } from './lib/newVersion'
import { activity } from './lib/analytics/activity'

/** The live quiz, loaded only when someone opens /play. */
const PlayRoutes = lazy(() => importOrReload(() => import('./play/PlayRoutes')))
/** The site statistics, for the administrator only; loaded only when someone opens /admin. */
const AdminRoutes = lazy(() => importOrReload(() => import('./admin/AdminRoutes')))
/** The Science corner (experiments), loaded only when someone opens /science. */
const ScienceRoutes = lazy(() => importOrReload(() => import('./science/ScienceRoutes')))
// The story reader (page-flip and the marking tools) and My reading load when a book or the notebook is opened.
const StoryReader = lazy(() => importOrReload(() => import('./pages/StoryReader')))
const MyReading = lazy(() => importOrReload(() => import('./pages/MyReading')))

// Stable references so quiz callbacks don't rebuild every render.
const bnGroups = [banglaVowels, banglaConsonants]
const bnAll = [...banglaVowels, ...banglaConsonants]
const enGroups = [englishLetters]

/** Each new screen starts at the top (the hash router keeps the old scroll position otherwise). */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    activity.page(pathname)
  }, [pathname])
  return null
}

/** Old addresses still work: /bangla/vowels -> /preschool/bangla/vowels (/play/bangla/... is handled in src/play). */
function ToPreschool() {
  const { pathname } = useLocation()
  return <Navigate to={`/preschool${pathname.replace(/^\/play/, '')}`} replace />
}

/** Frame for a single activity: title from the registry, back to the originating hub, voice check. */
function Activity({ id, voice, children }: { id: string; voice?: Lang; children: ReactNode }) {
  const { pick, lang } = useT()
  const { state } = useLocation()
  const a = activities.find((x) => x.id === id)!
  const backTo = state?.from === '/explore' ? '/explore' : `/preschool/${a.module}`
  return (
    <Page title={pick(a.title)} backTo={backTo}>
      <VoiceNotice lang={voice ?? lang} />
      {children}
    </Page>
  )
}

export default function App() {
  return (
    <HashRouter>
      <CelebrationProvider>
        <BreakReminder />
        <ScrollToTop />
        <TeachingBar />
        <UpdateBanner />
        <RankUpToast />
        <PageGuard>
          <Routes>
            <Route path="/" element={<StudentHome />} />
            <Route path="/about" element={<AboutDeveloper />} />
            <Route path="/whats-new" element={<WhatsNew />} />
            <Route path="/profiles" element={<Profiles />} />
            <Route path="/book/:bookId" element={<BookMap />} />
            <Route path="/book/:bookId/page/:pageNo" element={<BookPageReader />} />
            <Route path="/book/:bookId/:no" element={<LessonPlayer />} />
            <Route path="/review" element={<Review />} />
            <Route path="/quizzes" element={<Quizzes />} />
            <Route path="/grades" element={<Gradebook />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/explore/*" element={<ThinkingRoutes />} />
            <Route path="/teach" element={<Teach />} />

            <Route path="/preschool" element={<PreSchool />} />

            <Route path="/preschool/bangla" element={<ModuleHub moduleId="bangla" />} />
            <Route
              path="/preschool/bangla/vowels"
              element={
                <Activity id="bn-vowels" voice="bn">
                  <LetterGallery items={banglaVowels} lang="bn" activityId="bn-vowels" />
                </Activity>
              }
            />
            <Route
              path="/preschool/bangla/consonants"
              element={
                <Activity id="bn-consonants" voice="bn">
                  <LetterGallery items={banglaConsonants} lang="bn" activityId="bn-consonants" />
                </Activity>
              }
            />
            {/* Bangla numbers moved to Math; old links still work. */}
            <Route path="/preschool/bangla/numbers" element={<Navigate to="/preschool/math/numbers" replace />} />
            <Route
              path="/preschool/bangla/trace"
              element={
                <Activity id="bn-trace" voice="bn">
                  <LetterTrace items={bnAll} lang="bn" activityId="bn-trace" />
                </Activity>
              }
            />
            <Route
              path="/preschool/bangla/find"
              element={
                <Activity id="bn-find" voice="bn">
                  <HearAndFind groups={bnGroups} lang="bn" activityId="bn-find" />
                </Activity>
              }
            />
            <Route
              path="/preschool/bangla/picture"
              element={
                <Activity id="bn-picture" voice="bn">
                  <PictureToLetter groups={bnGroups} lang="bn" activityId="bn-picture" />
                </Activity>
              }
            />
            <Route
              path="/preschool/bangla/words"
              element={
                <Activity id="bn-words" voice="bn">
                  <FirstWords lang="bn" activityId="bn-words" />
                </Activity>
              }
            />

            <Route path="/preschool/english" element={<ModuleHub moduleId="english" />} />
            <Route
              path="/preschool/english/letters"
              element={
                <Activity id="en-letters" voice="en">
                  <LetterGallery items={englishLetters} lang="en" activityId="en-letters" />
                </Activity>
              }
            />
            <Route
              path="/preschool/english/trace"
              element={
                <Activity id="en-trace" voice="en">
                  <LetterTrace items={englishLetters} lang="en" activityId="en-trace" />
                </Activity>
              }
            />
            <Route
              path="/preschool/english/find"
              element={
                <Activity id="en-find" voice="en">
                  <HearAndFind groups={enGroups} lang="en" activityId="en-find" />
                </Activity>
              }
            />
            <Route
              path="/preschool/english/picture"
              element={
                <Activity id="en-picture" voice="en">
                  <PictureToLetter groups={enGroups} lang="en" activityId="en-picture" />
                </Activity>
              }
            />
            <Route
              path="/preschool/english/words"
              element={
                <Activity id="en-words" voice="en">
                  <FirstWords lang="en" activityId="en-words" />
                </Activity>
              }
            />

            <Route path="/preschool/math" element={<ModuleHub moduleId="math" />} />
            <Route
              path="/preschool/math/numbers"
              element={
                <Activity id="bn-numbers" voice="bn">
                  <BanglaNumbers />
                </Activity>
              }
            />
            <Route
              path="/preschool/math/trace"
              element={
                <Activity id="math-trace">
                  <NumberTrace />
                </Activity>
              }
            />
            <Route
              path="/preschool/math/count"
              element={
                <Activity id="math-count">
                  <CountGame />
                </Activity>
              }
            />
            <Route
              path="/preschool/math/shapes"
              element={
                <Activity id="math-shapes">
                  <ShapesGame />
                </Activity>
              }
            />
            <Route
              path="/preschool/math/patterns"
              element={
                <Activity id="math-patterns">
                  <PatternsGame />
                </Activity>
              }
            />
            <Route
              path="/preschool/math/add"
              element={
                <Activity id="math-add">
                  <AddGame />
                </Activity>
              }
            />
            <Route
              path="/preschool/math/odd"
              element={
                <Activity id="math-odd">
                  <OddOneOutGame />
                </Activity>
              }
            />
            <Route
              path="/preschool/math/puzzle"
              element={
                <Activity id="math-puzzle">
                  <PuzzleGame />
                </Activity>
              }
            />
            <Route
              path="/preschool/math/sort"
              element={
                <Activity id="math-sort">
                  <SortGame />
                </Activity>
              }
            />

            <Route path="/preschool/quiz/:id" element={<PreschoolQuiz />} />
            <Route path="/preschool/rhymes" element={<RhymeList />} />
            <Route path="/preschool/rhymes/:id" element={<RhymePlayer />} />
            <Route
              path="/play/*"
              element={
                <Suspense fallback={<PageLoading />}>
                  <PlayRoutes />
                </Suspense>
              }
            />
            {['/bangla/*', '/english/*', '/math/*', '/rhymes/*', '/bangla', '/english', '/math', '/rhymes'].map((p) => (
              <Route key={p} path={p} element={<ToPreschool />} />
            ))}
            <Route
              path="/science/*"
              element={
                <Suspense fallback={<PageLoading />}>
                  <ScienceRoutes />
                </Suspense>
              }
            />
            <Route path="/leaderboards" element={<Leaderboards />} />
            <Route path="/stories" element={<Stories />} />
            <Route
              path="/stories/mine"
              element={
                <Suspense fallback={<PageLoading />}>
                  <MyReading />
                </Suspense>
              }
            />
            <Route
              path="/stories/:id"
              element={
                <Suspense fallback={<PageLoading />}>
                  <StoryReader />
                </Suspense>
              }
            />
            <Route path="/leaderboards/how" element={<RatingMethod />} />
            <Route path="/profile" element={<MyProfile />} />
            <Route path="/achievements" element={<Stickers />} />
            {/* Older links and installed shortcuts still open the achievements page. */}
            <Route path="/stickers" element={<Stickers />} />
            <Route path="/drawings" element={<Drawings />} />
            <Route path="/drawings/:bookId/:page" element={<DrawingPage />} />
            <Route path="/parents" element={<Parents />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route
              path="/admin/*"
              element={
                <Suspense fallback={<PageLoading />}>
                  <AdminRoutes />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PageGuard>
      </CelebrationProvider>
    </HashRouter>
  )
}
