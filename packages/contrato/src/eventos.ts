import type { Sessao } from './sessao.ts'
import type { Tema } from './tema.ts'

// Eventos que o painel emite e o módulo ouve.
export interface EventosDoPainel {
  'tema:mudou': { tema: Tema }
  'sessao:mudou': { sessao: Sessao | null }
}

// Eventos que o módulo emite e o painel ouve.
export interface EventosDoModulo {
  'modulo:pronto': { modulo: string; versaoContrato: string }
  'cliente:abrir': { clienteId: string }
  'aviso:mostrar': { texto: string; tipo: 'info' | 'sucesso' | 'erro' }
}

export type MapaDeEventos = EventosDoPainel & EventosDoModulo
export type NomeDoEvento = keyof MapaDeEventos
export type Origem = 'painel' | 'modulo'

// Quem pode emitir cada evento. O painel não finge ser o módulo e o módulo não troca o tema.
export const ORIGEM_DO_EVENTO: { [K in NomeDoEvento]: Origem } = {
  'tema:mudou': 'painel',
  'sessao:mudou': 'painel',
  'modulo:pronto': 'modulo',
  'cliente:abrir': 'modulo',
  'aviso:mostrar': 'modulo',
}

// O que vem do outro lado passou por um limite de deploy e pode ser de outra versão.
// Por isso cada evento tem uma checagem em tempo de execução, além do tipo.
const ehTexto = (v: unknown): v is string => typeof v === 'string' && v.length > 0
const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

export const VALIDADORES: { [K in NomeDoEvento]: (dados: unknown) => boolean } = {
  'tema:mudou': (d) => ehObjeto(d) && (d.tema === 'claro' || d.tema === 'escuro'),
  'sessao:mudou': (d) =>
    ehObjeto(d) && (d.sessao === null || (ehObjeto(d.sessao) && ehObjeto(d.sessao.usuario) && Array.isArray(d.sessao.permissoes))),
  'modulo:pronto': (d) => ehObjeto(d) && ehTexto(d.modulo) && ehTexto(d.versaoContrato),
  'cliente:abrir': (d) => ehObjeto(d) && ehTexto(d.clienteId) && /^[\w-]{1,40}$/.test(d.clienteId),
  'aviso:mostrar': (d) =>
    ehObjeto(d) && ehTexto(d.texto) && d.texto.length <= 200 && (d.tipo === 'info' || d.tipo === 'sucesso' || d.tipo === 'erro'),
}
