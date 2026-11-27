// Junta os dois builds num dist só, do jeito que vai pro GitHub Pages:
//   dist/                     painel (Vue)
//   dist/modulo-relatorios/   módulo (React), com o remoteEntry.js
// Cada app continua com o próprio build; aqui só se decide onde cada um mora.
import { cpSync, existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const destino = join(raiz, 'dist')
const painel = join(raiz, 'apps/painel/dist')
const modulo = join(raiz, 'apps/modulo-relatorios/dist')

for (const [nome, pasta] of [
  ['painel', painel],
  ['módulo de relatórios', modulo],
]) {
  if (!existsSync(join(pasta, 'index.html'))) throw new Error(`faltou o build do ${nome} em ${pasta}`)
}
if (!existsSync(join(modulo, 'remoteEntry.js'))) throw new Error('o módulo foi construído sem remoteEntry.js')

rmSync(destino, { recursive: true, force: true })
cpSync(painel, destino, { recursive: true })
cpSync(modulo, join(destino, 'modulo-relatorios'), { recursive: true })
console.log('dist pronto: painel na raiz, módulo em /modulo-relatorios/')
