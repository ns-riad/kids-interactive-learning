import { useEffect, type ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { BreakReminder } from './components/BreakReminder'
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
import { AddGame, CountGame, OddOneOutGame, PatternsGame, PuzzleGame, ShapesGame } from './modules/math/MathGames'
import { RhymeList, RhymePlayer } from './modules/rhymes/Rhymes'
import { BookMap } from './pages/BookMap'
import { Explore } from './pages/Explore'
import { LessonPlayer } from './pages/LessonPlayer'
import { ModuleHub } from './pages/ModuleHub'
import { Parents } from './pages/Parents'
import { PlayZone } from './pages/PlayZone'
import { Profiles } from './pages/Profiles'
import { Review } from './pages/Review'
import { Stickers } from './pages/Stickers'
import { StudentHome } from './pages/StudentHome'
import type { Lang } from './lib/types'

// Stable references so quiz callbacks don't rebuild every render.
const bnGroups = [banglaVowels, banglaConsonants]
const bnAll = [...banglaVowels, ...banglaConsonants]
const enGroups = [englishLetters]

/** Each new screen starts at the top (the hash router keeps the old scroll position otherwise). */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

/** Old addresses (before the Play zone) still work: /bangla/vowels -> /play/bangla/vowels. */
function ToPlay() {
  const { pathname } = useLocation()
  return <Navigate to={`/play${pathname}`} replace />
}

/** Frame for a single activity: title from the registry, back to its module, voice check. */
function Activity({ id, voice, children }: { id: string; voice?: Lang; children: ReactNode }) {
  const { pick, lang } = useT()
  const a = activities.find((x) => x.id === id)!
  return (
    <Page title={pick(a.title)} backTo={`/play/${a.module}`}>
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
        <Routes>
          <Route path="/" element={<StudentHome />} />
          <Route path="/profiles" element={<Profiles />} />
          <Route path="/book/:bookId" element={<BookMap />} />
          <Route path="/book/:bookId/:no" element={<LessonPlayer />} />
          <Route path="/review" element={<Review />} />
          <Route path="/explore" element={<Explore />} />

          <Route path="/play" element={<PlayZone />} />

          <Route path="/play/bangla" element={<ModuleHub moduleId="bangla" />} />
          <Route path="/play/bangla/vowels" element={<Activity id="bn-vowels" voice="bn"><LetterGallery items={banglaVowels} lang="bn" activityId="bn-vowels" /></Activity>} />
          <Route path="/play/bangla/consonants" element={<Activity id="bn-consonants" voice="bn"><LetterGallery items={banglaConsonants} lang="bn" activityId="bn-consonants" /></Activity>} />
          <Route path="/play/bangla/numbers" element={<Activity id="bn-numbers" voice="bn"><BanglaNumbers /></Activity>} />
          <Route path="/play/bangla/trace" element={<Activity id="bn-trace" voice="bn"><LetterTrace items={bnAll} lang="bn" activityId="bn-trace" /></Activity>} />
          <Route path="/play/bangla/find" element={<Activity id="bn-find" voice="bn"><HearAndFind groups={bnGroups} lang="bn" activityId="bn-find" /></Activity>} />
          <Route path="/play/bangla/picture" element={<Activity id="bn-picture" voice="bn"><PictureToLetter groups={bnGroups} lang="bn" activityId="bn-picture" /></Activity>} />

          <Route path="/play/english" element={<ModuleHub moduleId="english" />} />
          <Route path="/play/english/letters" element={<Activity id="en-letters" voice="en"><LetterGallery items={englishLetters} lang="en" activityId="en-letters" /></Activity>} />
          <Route path="/play/english/trace" element={<Activity id="en-trace" voice="en"><LetterTrace items={englishLetters} lang="en" activityId="en-trace" /></Activity>} />
          <Route path="/play/english/find" element={<Activity id="en-find" voice="en"><HearAndFind groups={enGroups} lang="en" activityId="en-find" /></Activity>} />
          <Route path="/play/english/picture" element={<Activity id="en-picture" voice="en"><PictureToLetter groups={enGroups} lang="en" activityId="en-picture" /></Activity>} />

          <Route path="/play/math" element={<ModuleHub moduleId="math" />} />
          <Route path="/play/math/count" element={<Activity id="math-count"><CountGame /></Activity>} />
          <Route path="/play/math/shapes" element={<Activity id="math-shapes"><ShapesGame /></Activity>} />
          <Route path="/play/math/patterns" element={<Activity id="math-patterns"><PatternsGame /></Activity>} />
          <Route path="/play/math/add" element={<Activity id="math-add"><AddGame /></Activity>} />
          <Route path="/play/math/odd" element={<Activity id="math-odd"><OddOneOutGame /></Activity>} />
          <Route path="/play/math/puzzle" element={<Activity id="math-puzzle"><PuzzleGame /></Activity>} />

          <Route path="/play/rhymes" element={<RhymeList />} />
          <Route path="/play/rhymes/:id" element={<RhymePlayer />} />
          {['/bangla/*', '/english/*', '/math/*', '/rhymes/*', '/bangla', '/english', '/math', '/rhymes'].map((p) => (
            <Route key={p} path={p} element={<ToPlay />} />
          ))}
          <Route path="/stickers" element={<Stickers />} />
          <Route path="/parents" element={<Parents />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </CelebrationProvider>
    </HashRouter>
  )
}
