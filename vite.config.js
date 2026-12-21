import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Multi-page: the portfolio plus standalone case studies, each a real HTML
    // file so Netlify serves it directly (ahead of the SPA catch-all redirect).
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('index.html', import.meta.url)),
        charli: fileURLToPath(new URL('charli/index.html', import.meta.url)),
      },
    },
  },
})
