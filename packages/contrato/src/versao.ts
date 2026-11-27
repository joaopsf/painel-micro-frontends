// Versão do contrato, em semver. Quem muda o contrato muda este número:
// - major: quebrou algo (evento renomeado, campo obrigatório novo). Painel e módulo param de conversar.
// - minor: acrescentou algo opcional. Os dois continuam funcionando; o lado mais velho só ignora a novidade.
// - patch: correção sem mudar formato.
export const VERSAO_CONTRATO = '2.1.0'

export interface Versao {
  major: number
  minor: number
  patch: number
}

export function lerVersao(texto: string): Versao | null {
  const achou = /^(\d+)\.(\d+)\.(\d+)$/.exec(texto.trim())
  if (!achou) return null
  return { major: Number(achou[1]), minor: Number(achou[2]), patch: Number(achou[3]) }
}

export type Compatibilidade = { tipo: 'compativel' } | { tipo: 'aviso'; motivo: string } | { tipo: 'incompativel'; motivo: string }

// Compara a versão que o painel fala com a que o módulo declarou.
export function verificarCompatibilidade(doPainel: string, doModulo: string): Compatibilidade {
  const painel = lerVersao(doPainel)
  const modulo = lerVersao(doModulo)
  if (!painel) return { tipo: 'incompativel', motivo: `versão do painel inválida: "${doPainel}"` }
  if (!modulo) return { tipo: 'incompativel', motivo: `o módulo declarou uma versão inválida: "${doModulo}"` }
  if (painel.major !== modulo.major) {
    return {
      tipo: 'incompativel',
      motivo: `o painel fala o contrato ${painel.major}.x e o módulo foi publicado com o ${modulo.major}.x`,
    }
  }
  if (modulo.minor > painel.minor) {
    return {
      tipo: 'aviso',
      motivo: `o módulo usa o contrato ${doModulo}, mais novo que o do painel (${doPainel}). O que for novo será ignorado.`,
    }
  }
  return { tipo: 'compativel' }
}
