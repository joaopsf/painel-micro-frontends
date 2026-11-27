import { criarBarramento, type Sessao, type Tema } from '@painel/contrato'
import { montar } from './montar.tsx'

// Página do módulo rodando sozinho, sem o painel. É o que o time do módulo usa no dia a dia:
// um host mínimo que cumpre o mesmo contrato. Fica publicada em /modulo-relatorios/.
const TOKENS: Record<Tema, Record<string, string>> = {
  claro: { '--mf-fundo': '#f3f4f1', '--mf-superficie': '#fff', '--mf-texto': '#15181d', '--mf-linha': '#dfe1da' },
  escuro: {
    '--mf-fundo': '#0e1215',
    '--mf-superficie': '#161b20',
    '--mf-superficie-2': '#1d2329',
    '--mf-texto': '#e8ebee',
    '--mf-texto-2': '#9aa4ae',
    '--mf-linha': '#2a323a',
    '--mf-destaque': '#3fd0bd',
    '--mf-destaque-texto': '#04211e',
    '--mf-ok': '#4ade80',
    '--mf-perigo': '#fb8b5c',
  },
}

const sessao: Sessao = {
  usuario: { id: 'dev', nome: 'Dev do módulo', email: 'dev@exemplo.com', cargo: 'Time de relatórios' },
  permissoes: ['relatorios:ver', 'relatorios:exportar', 'valores:ver'],
  expiraEm: new Date(Date.now() + 8 * 3600_000).toISOString(),
}

let tema: Tema = matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro'
const barramento = criarBarramento()
barramento.espiar((r) => console.info('[barramento]', r.origem, r.nome, r.dados, r.recusado ?? ''))

const app = document.getElementById('app')!
app.style.cssText = 'max-width: 960px; margin: 0 auto; padding: 1rem; font-family: system-ui, sans-serif'
const topo = document.createElement('p')
topo.style.cssText = 'display:flex;gap:1rem;align-items:center;flex-wrap:wrap;font-size:.85rem;margin:0 0 1rem'
topo.innerHTML = '<b>Módulo de relatórios rodando sozinho.</b> <a href="../">Abrir no painel</a>'
const trocar = document.createElement('button')
trocar.type = 'button'
trocar.textContent = 'Trocar tema'
trocar.style.cssText =
  'min-height:44px;padding:0 1rem;border-radius:10px;border:1px solid currentColor;background:none;color:inherit;font:inherit'
topo.append(trocar)
const lugar = document.createElement('div')
app.replaceChildren(topo, lugar)

function pintar() {
  document.body.style.margin = '0'
  document.body.style.minHeight = '100vh'
  for (const [nome, valor] of Object.entries({ ...TOKENS.claro, ...TOKENS[tema] })) document.body.style.setProperty(nome, valor)
  document.body.style.background = 'var(--mf-fundo)'
  document.body.style.color = 'var(--mf-texto)'
}
trocar.addEventListener('click', () => {
  tema = tema === 'claro' ? 'escuro' : 'claro'
  pintar()
  barramento.painel.emitir('tema:mudou', { tema })
})
pintar()
montar(lugar, { barramento: barramento.abrirCanalDoModulo(), sessao, tema })
