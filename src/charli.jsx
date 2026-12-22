import React from 'react'
import ReactDOM from 'react-dom/client'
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
      <CharliPage />
    </ThemeProvider>
  </React.StrictMode>,
)
