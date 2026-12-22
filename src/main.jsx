import React from 'react'
import ReactDOM from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/anybody/wdth.css'
import '@fontsource-variable/jetbrains-mono'
import App from './App'
import './index.css'
import { ThemeProvider } from './context/ThemeProvider'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      {/* "user": with reduced motion on, motion's slides, scales and rotations
          apply instantly; only opacity still fades. */}
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </ThemeProvider>
  </React.StrictMode>,
)
