import type { CanalDoPainel, Permissao } from '@painel/contrato'
import type { Router } from 'vue-router'
import type { Aviso } from '../estado/avisos.ts'

interface Dependencias {
  canal: CanalDoPainel
  roteador: Router
  pode: (permissao: Permissao) => boolean
  avisar: (texto: string, tipo: Aviso['tipo']) => void
}

// O que o painel faz quando um módulo pede algo. O módulo só pede; quem decide é o painel.
export function ligarPainelAoBarramento({ canal, roteador, pode, avisar }: Dependencias): () => void {
  const sairAbrir = canal.ouvir('cliente:abrir', ({ clienteId }) => {
    if (!pode('clientes:ver')) {
      avisar('Você não tem permissão pra abrir clientes.', 'erro')
      return
    }
    void roteador.push({ name: 'cliente', params: { id: clienteId }, query: { de: 'relatorios' } })
  })
  const sairAviso = canal.ouvir('aviso:mostrar', ({ texto, tipo }) => avisar(texto, tipo))
  return () => {
    sairAbrir()
    sairAviso()
  }
}
