import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// While developing, the page is served by Vite on port 5173 and the
// Spring Boot server runs on port 8650. Calls to /api are passed through.
// The address is 127.0.0.1 and not "localhost" because the server listens on
// 127.0.0.1 only, and "localhost" can also mean the IPv6 address ::1.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8650',
    },
  },
  test: {
    environment: 'node',
  },
})
