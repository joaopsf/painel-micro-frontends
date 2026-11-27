import type { Permissao, Sessao } from '@painel/contrato'
import { pode as podeNaSessao } from '@painel/contrato'
import { shallowRef, watch } from 'vue'
import { barramento } from './barramento.ts'

// Login simulado: três pessoas com permissões diferentes, sem senha.
// Num produto real a sessão viria do back-end (cookie httpOnly) e o painel só leria o "quem sou eu".
export interface Perfil {
  id: string
  nome: string
  email: string
  cargo: string
  permissoes: Permissao[]
  resumo: string
}

export const PERFIS: Perfil[] = [
  {
    id: 'ana',
    nome: 'Ana Souza',
    email: 'ana@exemplo.com',
    cargo: 'Gerente financeira',
    permissoes: ['relatorios:ver', 'relatorios:exportar', 'valores:ver', 'clientes:ver'],
    resumo: 'Vê tudo e exporta.',
  },
  {
    id: 'bruno',
    nome: 'Bruno Lima',
    email: 'bruno@exemplo.com',
    cargo: 'Analista',
    permissoes: ['relatorios:ver', 'clientes:ver'],
    resumo: 'Vê o relatório sem os valores em reais e não exporta.',
  },
  {
    id: 'carla',
    nome: 'Carla Mendes',
    email: 'carla@exemplo.com',
    cargo: 'Atendimento',
    permissoes: ['clientes:ver'],
    resumo: 'Só clientes. Relatórios ficam fechados.',
  },
]

export const CHAVE_SESSAO = 'painel-micro-frontends:sessao'
const CHAVE = CHAVE_SESSAO
const DURACAO_MS = 8 * 60 * 60 * 1000

// Sessão vencida é como não ter sessão.
export function lerGuardada(agora: number): Sessao | null {
  try {
    const bruto = sessionStorage.getItem(CHAVE)
    if (!bruto) return null
    const sessao = JSON.parse(bruto) as Sessao
    return Date.parse(sessao.expiraEm) > agora ? sessao : null
  } catch {
    return null
  }
}

// shallowRef: a sessão vai pro módulo como objeto comum, não como proxy reativo do Vue.
export const sessao = shallowRef<Sessao | null>(lerGuardada(Date.now()))

watch(sessao, (atual) => {
  if (atual) sessionStorage.setItem(CHAVE, JSON.stringify(atual))
  else sessionStorage.removeItem(CHAVE)
  barramento.painel.emitir('sessao:mudou', { sessao: atual })
})

export function entrar(perfilId: string, agora = Date.now()): Sessao {
  const perfil = PERFIS.find((p) => p.id === perfilId)
  if (!perfil) throw new Error(`perfil desconhecido: ${perfilId}`)
  const nova: Sessao = {
    usuario: { id: perfil.id, nome: perfil.nome, email: perfil.email, cargo: perfil.cargo },
    permissoes: [...perfil.permissoes],
    expiraEm: new Date(agora + DURACAO_MS).toISOString(),
  }
  sessao.value = nova
  return nova
}

export function sair() {
  sessao.value = null
}

export function pode(permissao: Permissao): boolean {
  return podeNaSessao(sessao.value, permissao)
}
