import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { ProgressProvider } from './lib/progress/ProgressContext'
import { createLocalStore } from './lib/progress/localStore'

// Phase 1: a Firebase-backed store with the same interface adds sign-in and sync across devices.
const store = createLocalStore()
document.documentElement.lang = store.get().settings.uiLang
store.subscribe(() => {
  document.documentElement.lang = store.get().settings.uiLang
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProgressProvider store={store}>
      <App />
    </ProgressProvider>
  </StrictMode>,
)
