import { ehModuloRemoto, verificarCompatibilidade, type ModuloRemoto } from '@painel/contrato'

// Tudo o que pode acontecer ao buscar um módulo remoto. A tela decide o que mostrar a partir disto.
export type Resultado =
  | { tipo: 'pronto'; modulo: ModuloRemoto; aviso?: string }
  | { tipo: 'incompativel'; versaoDoModulo: string; motivo: string }
  | { tipo: 'falhou'; motivo: 'fora-do-ar' | 'tempo-esgotado' | 'formato-invalido'; detalhe: string }

export interface OpcoesDoCarregador {
  // Quem de fato busca o código (Module Federation em produção, uma função falsa nos testes).
  buscar: () => Promise<unknown>
  versaoDoPainel: string
  tempoLimiteMs: number
}

class TempoEsgotado extends Error {}

function comTempoLimite<T>(promessa: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolver, rejeitar) => {
    const relogio = setTimeout(() => rejeitar(new TempoEsgotado(`sem resposta em ${ms / 1000}s`)), ms)
    promessa.then(
      (valor) => {
        clearTimeout(relogio)
        resolver(valor)
      },
      (erro: unknown) => {
        clearTimeout(relogio)
        rejeitar(erro)
      },
    )
  })
}

// O que chega pode ser o próprio módulo ou um namespace com "default".
function extrairModulo(valor: unknown): ModuloRemoto | null {
  if (ehModuloRemoto(valor)) return valor
  if (typeof valor === 'object' && valor !== null && 'default' in valor && ehModuloRemoto(valor.default)) return valor.default
  return null
}

export async function carregarModulo({ buscar, versaoDoPainel, tempoLimiteMs }: OpcoesDoCarregador): Promise<Resultado> {
  let bruto: unknown
  try {
    bruto = await comTempoLimite(buscar(), tempoLimiteMs)
  } catch (erro) {
    if (erro instanceof TempoEsgotado) return { tipo: 'falhou', motivo: 'tempo-esgotado', detalhe: erro.message }
    return { tipo: 'falhou', motivo: 'fora-do-ar', detalhe: erro instanceof Error ? erro.message : String(erro) }
  }

  const modulo = extrairModulo(bruto)
  if (!modulo)
    return { tipo: 'falhou', motivo: 'formato-invalido', detalhe: 'o arquivo carregou, mas não expõe nome, versaoContrato e montar' }

  const compat = verificarCompatibilidade(versaoDoPainel, modulo.versaoContrato)
  if (compat.tipo === 'incompativel') return { tipo: 'incompativel', versaoDoModulo: modulo.versaoContrato, motivo: compat.motivo }
  return compat.tipo === 'aviso' ? { tipo: 'pronto', modulo, aviso: compat.motivo } : { tipo: 'pronto', modulo }
}

// A URL do módulo vem de um arquivo publicado (modulos.json), então ela é dado de fora.
// Só aceita endereço da mesma origem do painel ou de uma origem liberada; senão, qualquer um que
// mexesse no arquivo faria o painel executar código de outro lugar.
export function resolverUrlDoModulo(url: string, basePainel: string, origensLiberadas: readonly string[] = []): string {
  const base = new URL(basePainel)
  const final = new URL(url, base)
  if (final.protocol !== 'https:' && final.protocol !== 'http:') throw new Error(`protocolo não aceito: ${final.protocol}`)
  if (final.origin !== base.origin && !origensLiberadas.includes(final.origin)) {
    throw new Error(`origem não liberada pro painel: ${final.origin}`)
  }
  return final.href
}
