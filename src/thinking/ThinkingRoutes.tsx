/** Thinking-game ladders under /explore/<game>, available with the app so first navigation needs no extra download. */
import { Route, Routes, useParams } from 'react-router-dom'
import { FreeMirror } from './pages/FreeMirror'
import { LadderPage } from './pages/LadderPage'
import { PlayLevel } from './pages/PlayLevel'

export default function ThinkingRoutes() {
  return (
    <Routes>
      <Route path="symmetry/free" element={<FreeMirror />} />
      <Route path=":game" element={<LadderPage />} />
      <Route path=":game/:level" element={<FreshLevel />} />
    </Routes>
  )
}

/** A new level page (fresh puzzle, no leftover result card) for every game and level. */
function FreshLevel() {
  const { game, level } = useParams()
  return <PlayLevel key={`${game}/${level}`} />
}
