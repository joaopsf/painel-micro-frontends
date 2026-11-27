import { criarBarramento, type Permissao } from '@painel/contrato'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { ligarPainelAoBarramento } from './ligar.ts'

const Vazio = { template: '<div />' }

async function preparar(permissoes: Permissao[]) {
  const roteador = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/relatorios', name: 'relatorios', component: Vazio },
      { path: '/clientes/:id', name: 'cliente', component: Vazio },
    ],
  })
  await roteador.push('/relatorios')
  const barramento = criarBarramento()
  const avisar = vi.fn<(...args: unknown[]) => void>()
  const desligar = ligarPainelAoBarramento({ canal: barramento.painel, roteador, pode: (p) => permissoes.includes(p), avisar })
  return { roteador, modulo: barramento.abrirCanalDoModulo(), avisar, desligar }
}

describe('painel atendendo pedidos do módulo', () => {
  it('"cliente:abrir" navega pro cliente e marca que veio do módulo', async () => {
    const { roteador, modulo } = await preparar(['clientes:ver'])
    modulo.emitir('cliente:abrir', { clienteId: 'c-108' })
    await vi.waitFor(() => expect(roteador.currentRoute.value.fullPath).toBe('/clientes/c-108?de=relatorios'))
  })

  it('sem "clientes:ver" o painel recusa e avisa; quem decide é o painel, não o módulo', async () => {
    const { roteador, modulo, avisar } = await preparar([])
    modulo.emitir('cliente:abrir', { clienteId: 'c-108' })
    await Promise.resolve()
    expect(roteador.currentRoute.value.name).toBe('relatorios')
    expect(avisar).toHaveBeenCalledWith('Você não tem permissão pra abrir clientes.', 'erro')
  })

  it('"aviso:mostrar" vira aviso do painel, e desligar para de ouvir', async () => {
    const { modulo, avisar, desligar } = await preparar([])
    modulo.emitir('aviso:mostrar', { texto: 'Relatório exportado.', tipo: 'sucesso' })
    desligar()
    modulo.emitir('aviso:mostrar', { texto: 'de novo', tipo: 'info' })
    expect(avisar).toHaveBeenCalledTimes(1)
    expect(avisar).toHaveBeenCalledWith('Relatório exportado.', 'sucesso')
  })
})
