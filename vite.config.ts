import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// Use VITE_BASE for GitHub Pages, default to '/'
const base = process.env.VITE_BASE ?? '/'

export default defineConfig({
  base,
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
})
