import { federation } from '@module-federation/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// O módulo é publicado numa pasta própria, ao lado do painel: /modulo-relatorios/.
// No GitHub Pages tudo fica dentro de /painel-micro-frontends/.
const base = process.env.GITHUB_PAGES ? '/painel-micro-frontends/modulo-relatorios/' : '/modulo-relatorios/'

export default defineConfig({
  base,
  plugins: [
    react(),
    federation({
      name: 'modulo_relatorios',
      filename: 'remoteEntry.js',
      exposes: { './montar': './src/montar.tsx' },
      // Nada compartilhado: o painel é Vue, então não há React pra reaproveitar do host.
      // Se um dia houver dois módulos React na mesma tela, react e react-dom entram aqui como singleton.
      shared: {},
      dts: false,
      manifest: true,
    }),
  ],
  server: { port: 5174, strictPort: true, origin: 'http://localhost:5174' },
  preview: { port: 5174, strictPort: true },
  build: { target: 'esnext' },
})
