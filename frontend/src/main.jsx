import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// A tab opened before a deploy asks for page files that no longer exist: reload to get the new ones.
// Once per build, so a page that keeps failing cannot reload for ever.
window.addEventListener('vite:preloadError', () => {
  if (sessionStorage.getItem('reloadedBuild') === import.meta.url) return
  sessionStorage.setItem('reloadedBuild', import.meta.url)
  window.location.reload()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
