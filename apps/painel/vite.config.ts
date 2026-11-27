import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// No GitHub Pages o painel mora em /painel-micro-frontends/ e o módulo em /painel-micro-frontends/modulo-relatorios/.
// No desenvolvimento, o proxy deixa o módulo (rodando na 5174) no mesmo caminho relativo que terá em produção.
export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/painel-micro-frontends/' : '/',
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: { '/modulo-relatorios': { target: 'http://localhost:5174', changeOrigin: true } },
  },
  build: { target: 'es2022' },
})
