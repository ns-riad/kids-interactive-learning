import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { ProgressProvider } from './lib/progress/ProgressContext'
import { createLocalStore } from './lib/progress/localStore'
import { CloudProvider } from './lib/cloud/CloudContext'

// Progress lives on the device; CloudProvider copies it to a grown-up's account when they sign in.
const store = createLocalStore()
document.documentElement.lang = store.get().settings.uiLang
store.subscribe(() => {
  document.documentElement.lang = store.get().settings.uiLang
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProgressProvider store={store}>
      <CloudProvider>
        <App />
      </CloudProvider>
    </ProgressProvider>
  </StrictMode>,
)
