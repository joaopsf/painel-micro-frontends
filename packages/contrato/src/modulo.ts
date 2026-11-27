import type { CanalDoModulo } from './barramento.ts'
import type { Sessao } from './sessao.ts'
import type { Tema } from './tema.ts'

// Tudo o que o painel entrega ao montar um módulo.
export interface PropsDoModulo {
  barramento: CanalDoModulo
  sessao: Sessao | null
  tema: Tema
}

export type Desmontar = () => void

// O que um módulo remoto expõe. "montar" recebe um elemento do DOM, não um componente:
// o painel é Vue e o módulo é React, então a fronteira entre os dois é o DOM.
export interface ModuloRemoto {
  nome: string
  versaoContrato: string
  montar(elemento: HTMLElement, props: PropsDoModulo): Desmontar
}

// O que chega pela rede é unknown até provar o contrário.
export function ehModuloRemoto(valor: unknown): valor is ModuloRemoto {
  if (typeof valor !== 'object' || valor === null) return false
  const v = valor as Record<string, unknown>
  return typeof v.nome === 'string' && typeof v.versaoContrato === 'string' && typeof v.montar === 'function'
}
