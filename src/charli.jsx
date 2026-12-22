import React from 'react'
import ReactDOM from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/anybody/wdth.css'
import '@fontsource-variable/jetbrains-mono'
import CharliPage from './pages/charli/CharliPage'
import './index.css'
import { ThemeProvider } from './context/ThemeProvider'

// Second Vite entry (charli/index.html → /charli/): a static case-study page for
// CHARLI, whose repo is private. Its own HTML shell gives it its own share card.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      {/* Same setting as the home page: reduced motion drops slides and scales. */}
      <MotionConfig reducedMotion="user">
        <CharliPage />
      </MotionConfig>
    </ThemeProvider>
  </React.StrictMode>,
)
