import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import App from './App.vue'
import { sair } from './estado/sessao.ts'
import { criarRoteador } from './router.ts'

async function montar(caminho = '/') {
  const roteador = criarRoteador(createMemoryHistory())
  await roteador.push(caminho)
  await roteador.isReady()
  const app = mount(App, { global: { plugins: [roteador] }, attachTo: document.body })
  await flushPromises()
  return { app, roteador }
}

describe('guia "Teste em 1 minuto"', () => {
  beforeEach(() => {
    localStorage.clear()
    sair()
  })

  it('aparece na primeira visita, com os passos e o "Repare"', async () => {
    const { app } = await montar()
    expect(app.text()).toContain('Teste em 1 minuto')
    expect(app.findAll('.guia ol li')).toHaveLength(4)
    expect(app.text()).toContain('Repare:')
    expect(app.text()).not.toContain('Como testar')
    app.unmount()
  })

  it('fecha pelo ×, lembra no aparelho e volta pelo "Como testar"', async () => {
    const { app } = await montar()
    await app.find('[aria-label="Fechar o guia"]').trigger('click')
    expect(app.text()).not.toContain('Teste em 1 minuto')
    expect(localStorage.getItem('painel-micro-frontends:guia-fechado')).toBe('1')
    app.unmount()

    const { app: deNovo } = await montar()
    expect(deNovo.text()).not.toContain('Teste em 1 minuto')
    const comoTestar = deNovo.findAll('button').find((b) => b.text().includes('Como testar'))!
    await comoTestar.trigger('click')
    expect(deNovo.text()).toContain('Teste em 1 minuto')
    deNovo.unmount()
  })

  it('"Entendi" também fecha', async () => {
    const { app } = await montar()
    const entendi = app.findAll('button').find((b) => b.text() === 'Entendi')!
    await entendi.trigger('click')
    expect(app.text()).not.toContain('Teste em 1 minuto')
    app.unmount()
  })
})

describe('login e permissões no painel', () => {
  beforeEach(() => {
    localStorage.setItem('painel-micro-frontends:guia-fechado', '1')
    sair()
  })

  it('sem sessão, qualquer rota cai no login e volta pra ela depois de entrar', async () => {
    const { app, roteador } = await montar('/clientes')
    expect(roteador.currentRoute.value.fullPath).toBe('/entrar?voltar=/clientes')
    await app.find('input[value="carla"]').setValue(true)
    await app.find('form').trigger('submit')
    await vi.waitFor(() => expect(roteador.currentRoute.value.fullPath).toBe('/clientes'))
    app.unmount()
  })

  it('quem não tem "relatorios:ver" nem chega a buscar o módulo', async () => {
    const { app, roteador } = await montar('/')
    await app.find('input[value="carla"]').setValue(true)
    await app.find('form').trigger('submit')
    await roteador.push('/relatorios')
    await flushPromises()
    expect(app.text()).toContain('Sem acesso aos relatórios')
    expect(app.find('.fronteira').exists()).toBe(false)
    app.unmount()
  })
})
