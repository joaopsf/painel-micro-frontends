import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Separado do vite.config.ts: os testes não precisam do plugin de Module Federation.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/testes/preparar.ts'],
  },
})
