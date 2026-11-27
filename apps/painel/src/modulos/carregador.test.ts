import { afterEach, describe, expect, it, vi } from 'vitest'
import { carregarModulo, resolverUrlDoModulo } from './carregador.ts'

const modulo = (versaoContrato = '2.1.0') => ({ nome: 'relatorios', versaoContrato, montar: () => () => {} })
const opcoes = (buscar: () => Promise<unknown>) => ({ buscar, versaoDoPainel: '2.1.0', tempoLimiteMs: 5000 })

describe('carregador de módulo remoto', () => {
  afterEach(() => vi.useRealTimers())

  it('módulo na mesma versão: pronto, sem aviso', async () => {
    const r = await carregarModulo(opcoes(async () => modulo()))
    expect(r).toMatchObject({ tipo: 'pronto' })
    expect(r).not.toHaveProperty('aviso')
  })

  it('aceita o módulo dentro de "default" (namespace de import)', async () => {
    const r = await carregarModulo(opcoes(async () => ({ default: modulo() })))
    expect(r.tipo).toBe('pronto')
  })

  it('minor mais nova monta, com aviso', async () => {
    const r = await carregarModulo(opcoes(async () => modulo('2.3.0')))
    expect(r).toMatchObject({ tipo: 'pronto', aviso: expect.stringContaining('2.3.0') })
  })

  it('major diferente: incompatível, e não monta', async () => {
    const r = await carregarModulo(opcoes(async () => modulo('1.4.0')))
    expect(r).toEqual({
      tipo: 'incompativel',
      versaoDoModulo: '1.4.0',
      motivo: 'o painel fala o contrato 2.x e o módulo foi publicado com o 1.x',
    })
  })

  it('erro de rede vira "fora do ar" com o detalhe', async () => {
    const r = await carregarModulo(opcoes(() => Promise.reject(new Error('Failed to fetch remoteEntry.js'))))
    expect(r).toEqual({ tipo: 'falhou', motivo: 'fora-do-ar', detalhe: 'Failed to fetch remoteEntry.js' })
  })

  it('sem resposta no tempo limite: "tempo esgotado", mesmo que a promessa nunca termine', async () => {
    vi.useFakeTimers()
    const pendente = carregarModulo(opcoes(() => new Promise(() => {})))
    await vi.advanceTimersByTimeAsync(5000)
    expect(await pendente).toMatchObject({ tipo: 'falhou', motivo: 'tempo-esgotado' })
  })

  it('arquivo que não é módulo: "formato inválido"', async () => {
    const r = await carregarModulo(opcoes(async () => ({ montar: 'não é função' })))
    expect(r).toMatchObject({ tipo: 'falhou', motivo: 'formato-invalido' })
  })
})

describe('URL do módulo', () => {
  const base = 'https://joaopsf.github.io/painel-micro-frontends/'

  it('resolve caminho relativo à base do painel', () => {
    expect(resolverUrlDoModulo('modulo-relatorios/remoteEntry.js', base)).toBe(
      'https://joaopsf.github.io/painel-micro-frontends/modulo-relatorios/remoteEntry.js',
    )
  })

  it('recusa origem que não foi liberada e aceita a que foi', () => {
    expect(() => resolverUrlDoModulo('https://outro.site/remoteEntry.js', base)).toThrow('origem não liberada')
    expect(resolverUrlDoModulo('https://cdn.exemplo.com/r.js', base, ['https://cdn.exemplo.com'])).toBe('https://cdn.exemplo.com/r.js')
  })

  it('recusa protocolo estranho', () => {
    expect(() => resolverUrlDoModulo('data:text/javascript,alert(1)', base)).toThrow('protocolo')
  })
})
