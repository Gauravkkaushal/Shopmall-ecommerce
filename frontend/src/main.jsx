import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// A tab opened before a deploy asks for page files that no longer exist: reload to get the new ones.
// A page that fails straight after loading would only fail again.
window.addEventListener('vite:preloadError', () => { if (performance.now() > 10_000) window.location.reload() })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
