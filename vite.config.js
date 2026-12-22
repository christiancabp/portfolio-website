import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import contentSnapshot from './build/content-snapshot.js'

export default defineConfig({
  plugins: [react(), tailwindcss(), contentSnapshot()],
  build: {
    // Multi-page: the portfolio plus standalone case studies, each a real HTML
    // file so Netlify serves it directly (there is no SPA catch-all; unknown paths get public/404.html).
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('index.html', import.meta.url)),
        charli: fileURLToPath(new URL('charli/index.html', import.meta.url)),
      },
    },
  },
})
