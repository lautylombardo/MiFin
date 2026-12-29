import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Same origin for the frontend and the API, so CORS is not needed (DEC-032).
    proxy: {
      '/api': {
        target: 'https://localhost:7183',
        // The ASP.NET Core development certificate is self-signed.
        secure: false,
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    // Long forms take almost the default 5 seconds, even without other programs running.
    testTimeout: 15_000,
  },
})
