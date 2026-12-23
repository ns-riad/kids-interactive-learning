import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { ProgressProvider } from './lib/progress/ProgressContext'
import { createLocalStore } from './lib/progress/localStore'
import { CloudProvider } from './lib/cloud/CloudContext'
import { startRegistry } from './lib/analytics/registry'
import { startActivity } from './lib/analytics/activity'
import { startRating } from './lib/rating/live'
import { startHoverEffects } from './lib/hoverEffects'
import { applyTheme } from './lib/themes'
import { applyTextSize } from './lib/textSize'
import { watchNewVersion } from './lib/newVersion'

// Progress lives on the device; CloudProvider copies it to a grown-up's account when they sign in.
const store = createLocalStore()
document.documentElement.lang = store.get().settings.uiLang
applyTheme(store.get().settings.theme)
applyTextSize()
store.subscribe(() => {
  const s = store.get().settings
  document.documentElement.lang = s.uiLang
  applyTheme(s.theme)
})
// Records every learner (nickname, class, optional age and place) for the site's statistics, as the privacy page says.
startRegistry(store)
// Records what each visit does (pages, lessons, answers, games) for the same statistics.
startActivity(store)
// Keeps each learner's learning rating up to date and on the live leaderboard (docs/plans/learning-rating.md).
startRating(store)

startHoverEffects()

// A newly published version takes over at once on pages where a reload loses nothing: the home page, the live
// quiz start page and the join page (so a player never joins a game with an older join form).
watchNewVersion(() => /^#?\/?$|^#\/play\/?$|^#\/play\/join(\/|$)/.test(location.hash))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProgressProvider store={store}>
      <CloudProvider>
        <App />
      </CloudProvider>
    </ProgressProvider>
  </StrictMode>,
)
