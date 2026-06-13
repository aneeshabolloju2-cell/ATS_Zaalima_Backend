import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/login': 'http://localhost:5050',
      '/register': 'http://localhost:5050',
      '/forgot-password': 'http://localhost:5050',
      '/reset-password': 'http://localhost:5050',
      '/jobs': 'http://localhost:5050',
    }
  }
})
