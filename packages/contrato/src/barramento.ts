import { ORIGEM_DO_EVENTO, VALIDADORES, type EventosDoModulo, type EventosDoPainel, type NomeDoEvento, type Origem } from './eventos.ts'

// Um lado do barramento: só emite os próprios eventos e só ouve os do outro lado.
// O tipo já impede o módulo de emitir "tema:mudou"; a checagem em tempo de execução cobre quem chega sem tipo.
export interface Canal<Emite, Ouve> {
  emitir<K extends keyof Emite & string>(nome: K, dados: Emite[K]): void
  ouvir<K extends keyof Ouve & string>(nome: K, ouvinte: (dados: Ouve[K]) => void): () => void
}

export type CanalDoPainel = Canal<EventosDoPainel, EventosDoModulo>
export type CanalDoModulo = Canal<EventosDoModulo, EventosDoPainel>

export interface RegistroDeEvento {
  nome: string
  origem: Origem
  dados: unknown
  quando: number
  recusado?: string
}

export interface CanalDoModuloControlado extends CanalDoModulo {
  // Remove os ouvintes desse módulo e ignora o que ele emitir depois.
  // Um módulo desmontado com um setTimeout pendente não consegue mais mexer no painel.
  encerrar(): void
}

export interface Barramento {
  painel: CanalDoPainel
  abrirCanalDoModulo(): CanalDoModuloControlado
  // Vê tudo o que passa, inclusive o que foi recusado. Serve pra depuração.
  espiar(ouvinte: (registro: RegistroDeEvento) => void): () => void
}

export interface OpcoesDoBarramento {
  // Um ouvinte com erro não pode derrubar os outros nem quem emitiu. O erro vem pra cá.
  aoErrar?: (erro: unknown, evento: string) => void
  agora?: () => number
}

type OuvinteSolto = (dados: unknown) => void

export function criarBarramento(opcoes: OpcoesDoBarramento = {}): Barramento {
  const ouvintes = new Map<string, Set<OuvinteSolto>>()
  const espioes = new Set<(registro: RegistroDeEvento) => void>()
  const aoErrar = opcoes.aoErrar ?? ((erro: unknown) => console.error(erro))
  const agora = opcoes.agora ?? Date.now

  function chamar<A>(fn: (arg: A) => void, arg: A, evento: string) {
    try {
      fn(arg)
    } catch (erro) {
      aoErrar(erro, evento)
    }
  }

  function registrar(registro: RegistroDeEvento) {
    for (const espiao of Array.from(espioes)) chamar(espiao, registro, registro.nome)
  }

  function emitir(nome: string, dados: unknown, origem: Origem, permitidos: readonly string[]) {
    const recusar = (motivo: string) => registrar({ nome, origem, dados, quando: agora(), recusado: motivo })
    if (!permitidos.includes(nome)) {
      recusar(nome in VALIDADORES ? `o ${origem} não pode emitir esse evento` : 'evento fora do contrato')
      return
    }
    if (!VALIDADORES[nome as NomeDoEvento](dados)) {
      recusar('dados fora do contrato')
      return
    }
    registrar({ nome, origem, dados, quando: agora() })
    // Copia antes de percorrer: um ouvinte pode se desinscrever durante a entrega.
    for (const ouvinte of Array.from(ouvintes.get(nome) ?? [])) chamar(ouvinte, dados, nome)
  }

  function ouvir(nome: string, ouvinte: OuvinteSolto): () => void {
    let lista = ouvintes.get(nome)
    if (!lista) {
      lista = new Set()
      ouvintes.set(nome, lista)
    }
    const daLista = lista
    daLista.add(ouvinte)
    return () => {
      daLista.delete(ouvinte)
    }
  }

  const todos = Object.keys(ORIGEM_DO_EVENTO) as NomeDoEvento[]
  const doPainel = todos.filter((nome) => ORIGEM_DO_EVENTO[nome] === 'painel')
  const doModulo = todos.filter((nome) => ORIGEM_DO_EVENTO[nome] === 'modulo')

  const painel: CanalDoPainel = {
    emitir: (nome, dados) => emitir(nome, dados, 'painel', doPainel),
    ouvir: (nome, ouvinte) => ouvir(nome, ouvinte as OuvinteSolto),
  }

  return {
    painel,
    abrirCanalDoModulo() {
      let aberto = true
      const desinscrever = new Set<() => void>()
      return {
        emitir(nome, dados) {
          if (aberto) emitir(nome, dados, 'modulo', doModulo)
        },
        ouvir(nome, ouvinte) {
          if (!aberto) return () => {}
          const sair = ouvir(nome, ouvinte as OuvinteSolto)
          desinscrever.add(sair)
          return () => {
            sair()
            desinscrever.delete(sair)
          }
        },
        encerrar() {
          aberto = false
          for (const sair of desinscrever) sair()
          desinscrever.clear()
        },
      }
    },
    espiar(ouvinte) {
      espioes.add(ouvinte)
      return () => {
        espioes.delete(ouvinte)
      }
    },
  }
}
