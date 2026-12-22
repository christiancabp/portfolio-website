import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import contentSnapshot from './build/content-snapshot.js'

export default defineConfig({
  // Outside `vite build` the snapshot plugin serves an empty
  // 'virtual:content-snapshot', which tests replace with vi.mock.
  plugins: [react(), contentSnapshot()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    globals: true,
  },
})
