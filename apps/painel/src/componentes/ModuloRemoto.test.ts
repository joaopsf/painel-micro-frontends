import { criarBarramento, type ModuloRemoto, type PropsDoModulo, type Sessao } from '@painel/contrato'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { Resultado } from '../modulos/carregador.ts'
import ModuloRemotoVue from './ModuloRemoto.vue'

const sessao: Sessao = {
  usuario: { id: 'ana', nome: 'Ana', email: 'a@exemplo.com', cargo: 'Gerente' },
  permissoes: ['relatorios:ver'],
  expiraEm: '2099-01-01T00:00:00.000Z',
}

function moduloFalso() {
  const recebido: { props?: PropsDoModulo; elemento?: HTMLElement } = {}
  const desmontar = vi.fn<(...args: unknown[]) => void>()
  const modulo: ModuloRemoto = {
    nome: 'relatorios',
    versaoContrato: '2.1.0',
    montar(elemento, props) {
      recebido.props = props
      recebido.elemento = elemento
      elemento.innerHTML = '<p class="de-dentro">conteúdo do módulo</p>'
      return desmontar
    },
  }
  return { modulo, recebido, desmontar }
}

function adiado<T>() {
  let resolver!: (v: T) => void
  const promessa = new Promise<T>((r) => (resolver = r))
  return { promessa, resolver }
}

const montar = (carregar: () => Promise<Resultado>, barramento = criarBarramento()) =>
  mount(ModuloRemotoVue, { props: { nome: 'relatórios', carregar, sessao, tema: 'escuro', barramento }, attachTo: document.body })

describe('ModuloRemoto (onde o painel encaixa o módulo)', () => {
  it('mostra o esqueleto enquanto busca e depois monta com sessão, tema e um canal do barramento', async () => {
    const { modulo, recebido } = moduloFalso()
    const resposta = adiado<Resultado>()
    const tela = montar(() => resposta.promessa)

    expect(tela.find('[aria-busy="true"]').exists()).toBe(true)
    expect(tela.text()).toContain('Carregando o módulo de relatórios')

    resposta.resolver({ tipo: 'pronto', modulo })
    await flushPromises()

    expect(tela.find('[aria-busy="true"]').exists()).toBe(false)
    expect(tela.find('.de-dentro').text()).toBe('conteúdo do módulo')
    expect(recebido.props).toMatchObject({ sessao, tema: 'escuro' })
    expect(typeof recebido.props?.barramento.emitir).toBe('function')
    expect(tela.text()).toContain('contrato 2.1.0')
    tela.unmount()
  })

  it('fora do ar: fallback com "Tentar de novo", e a segunda tentativa monta', async () => {
    const { modulo } = moduloFalso()
    const carregar = vi
      .fn<() => Promise<Resultado>>()
      .mockResolvedValueOnce({ tipo: 'falhou', motivo: 'fora-do-ar', detalhe: 'Failed to fetch' })
      .mockResolvedValueOnce({ tipo: 'pronto', modulo })
    const tela = montar(carregar)
    await flushPromises()

    const alerta = tela.find('[role="alert"]')
    expect(alerta.text()).toContain('O módulo de relatórios está fora do ar')
    expect(alerta.text()).toContain('O resto do painel continua funcionando')
    expect(alerta.text()).toContain('Failed to fetch')

    await tela.find('button').trigger('click')
    await flushPromises()
    expect(carregar).toHaveBeenCalledTimes(2)
    expect(tela.find('[role="alert"]').exists()).toBe(false)
    expect(tela.find('.de-dentro').exists()).toBe(true)
    tela.unmount()
  })

  it('contrato incompatível: explica a versão e não chama montar', async () => {
    const tela = montar(async () => ({ tipo: 'incompativel', versaoDoModulo: '1.4.0', motivo: 'o painel fala o contrato 2.x' }))
    await flushPromises()
    expect(tela.find('[role="alert"]').text()).toContain('Versão do módulo incompatível')
    expect(tela.text()).toContain('contrato 1.4.0')
    expect(tela.find('[data-testid="alvo-do-modulo"]').exists()).toBe(false)
    tela.unmount()
  })

  it('minor mais nova monta e mostra o aviso', async () => {
    const { modulo } = moduloFalso()
    const tela = montar(async () => ({ tipo: 'pronto', modulo, aviso: 'o módulo usa o contrato 2.3.0' }))
    await flushPromises()
    expect(tela.find('[role="note"]').text()).toContain('2.3.0')
    expect(tela.find('.de-dentro').exists()).toBe(true)
    tela.unmount()
  })

  it('módulo que quebra ao montar fica contido no fallback', async () => {
    const quebrado: ModuloRemoto = {
      nome: 'relatorios',
      versaoContrato: '2.1.0',
      montar: () => {
        throw new Error('createRoot falhou')
      },
    }
    const tela = montar(async () => ({ tipo: 'pronto', modulo: quebrado }))
    await flushPromises()
    expect(tela.find('[role="alert"]').text()).toContain('quebrou ao abrir')
    expect(tela.text()).toContain('createRoot falhou')
    tela.unmount()
  })

  it('ao sair da tela, desmonta o módulo e fecha o canal dele', async () => {
    const barramento = criarBarramento()
    const { modulo, recebido, desmontar } = moduloFalso()
    const tela = montar(async () => ({ tipo: 'pronto', modulo }), barramento)
    await flushPromises()

    const ouvinte = vi.fn<(...args: unknown[]) => void>()
    recebido.props!.barramento.ouvir('tema:mudou', ouvinte)
    const abrir = vi.fn<(...args: unknown[]) => void>()
    barramento.painel.ouvir('cliente:abrir', abrir)

    tela.unmount()
    expect(desmontar).toHaveBeenCalledOnce()
    barramento.painel.emitir('tema:mudou', { tema: 'claro' })
    recebido.props!.barramento.emitir('cliente:abrir', { clienteId: 'c-101' })
    expect(ouvinte).not.toHaveBeenCalled()
    expect(abrir).not.toHaveBeenCalled()
  })

  it('resposta que chega depois de sair da tela é ignorada', async () => {
    const { modulo } = moduloFalso()
    const montarEspiao = vi.spyOn(modulo, 'montar')
    const resposta = adiado<Resultado>()
    const tela = montar(() => resposta.promessa)
    tela.unmount()
    resposta.resolver({ tipo: 'pronto', modulo })
    await flushPromises()
    expect(montarEspiao).not.toHaveBeenCalled()
  })
})
