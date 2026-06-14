import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/login': 'http://localhost:5000',
      '/register': 'http://localhost:5000',
      '/forgot-password': 'http://localhost:5000',
      '/reset-password': 'http://localhost:5000',
      '/jobs': 'http://localhost:5000',
      '/api': 'http://localhost:5000',
    }
  }
})
