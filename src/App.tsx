import type { ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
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
import { Home } from './pages/Home'
import { ModuleHub } from './pages/ModuleHub'
import { Parents } from './pages/Parents'
import { Stickers } from './pages/Stickers'
import type { Lang } from './lib/types'

// Stable references so quiz callbacks don't rebuild every render.
const bnGroups = [banglaVowels, banglaConsonants]
const bnAll = [...banglaVowels, ...banglaConsonants]
const enGroups = [englishLetters]

/** Frame for a single activity: title from the registry, back to its module, voice check. */
function Activity({ id, voice, children }: { id: string; voice?: Lang; children: ReactNode }) {
  const { pick, lang } = useT()
  const a = activities.find((x) => x.id === id)!
  return (
    <Page title={pick(a.title)} backTo={`/${a.module}`}>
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
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/bangla" element={<ModuleHub moduleId="bangla" />} />
          <Route path="/bangla/vowels" element={<Activity id="bn-vowels" voice="bn"><LetterGallery items={banglaVowels} lang="bn" activityId="bn-vowels" /></Activity>} />
          <Route path="/bangla/consonants" element={<Activity id="bn-consonants" voice="bn"><LetterGallery items={banglaConsonants} lang="bn" activityId="bn-consonants" /></Activity>} />
          <Route path="/bangla/numbers" element={<Activity id="bn-numbers" voice="bn"><BanglaNumbers /></Activity>} />
          <Route path="/bangla/trace" element={<Activity id="bn-trace" voice="bn"><LetterTrace items={bnAll} lang="bn" activityId="bn-trace" /></Activity>} />
          <Route path="/bangla/find" element={<Activity id="bn-find" voice="bn"><HearAndFind groups={bnGroups} lang="bn" activityId="bn-find" /></Activity>} />
          <Route path="/bangla/picture" element={<Activity id="bn-picture" voice="bn"><PictureToLetter groups={bnGroups} lang="bn" activityId="bn-picture" /></Activity>} />

          <Route path="/english" element={<ModuleHub moduleId="english" />} />
          <Route path="/english/letters" element={<Activity id="en-letters" voice="en"><LetterGallery items={englishLetters} lang="en" activityId="en-letters" /></Activity>} />
          <Route path="/english/trace" element={<Activity id="en-trace" voice="en"><LetterTrace items={englishLetters} lang="en" activityId="en-trace" /></Activity>} />
          <Route path="/english/find" element={<Activity id="en-find" voice="en"><HearAndFind groups={enGroups} lang="en" activityId="en-find" /></Activity>} />
          <Route path="/english/picture" element={<Activity id="en-picture" voice="en"><PictureToLetter groups={enGroups} lang="en" activityId="en-picture" /></Activity>} />

          <Route path="/math" element={<ModuleHub moduleId="math" />} />
          <Route path="/math/count" element={<Activity id="math-count"><CountGame /></Activity>} />
          <Route path="/math/shapes" element={<Activity id="math-shapes"><ShapesGame /></Activity>} />
          <Route path="/math/patterns" element={<Activity id="math-patterns"><PatternsGame /></Activity>} />
          <Route path="/math/add" element={<Activity id="math-add"><AddGame /></Activity>} />
          <Route path="/math/odd" element={<Activity id="math-odd"><OddOneOutGame /></Activity>} />
          <Route path="/math/puzzle" element={<Activity id="math-puzzle"><PuzzleGame /></Activity>} />

          <Route path="/rhymes" element={<RhymeList />} />
          <Route path="/rhymes/:id" element={<RhymePlayer />} />
          <Route path="/stickers" element={<Stickers />} />
          <Route path="/parents" element={<Parents />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </CelebrationProvider>
    </HashRouter>
  )
}
