import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { initScroll } from './lib/scroll'
import { bindPointer } from './lib/pointer'

// Before the first render, so the loader can already pause the scroll.
initScroll()
bindPointer()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
