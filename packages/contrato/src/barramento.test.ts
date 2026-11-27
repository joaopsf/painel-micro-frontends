import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { criarBarramento, type RegistroDeEvento } from './barramento.ts'
import type { Sessao } from './sessao.ts'

const sessao: Sessao = {
  usuario: { id: 'u1', nome: 'Ana', email: 'ana@exemplo.com', cargo: 'Gerente' },
  permissoes: ['relatorios:ver'],
  expiraEm: '2026-12-01T00:00:00.000Z',
}

describe('barramento', () => {
  it('entrega do painel pro módulo e do módulo pro painel', () => {
    const b = criarBarramento()
    const modulo = b.abrirCanalDoModulo()
    const temaNoModulo = vi.fn<(...args: unknown[]) => void>()
    const abrirNoPainel = vi.fn<(...args: unknown[]) => void>()
    modulo.ouvir('tema:mudou', temaNoModulo)
    b.painel.ouvir('cliente:abrir', abrirNoPainel)

    b.painel.emitir('tema:mudou', { tema: 'escuro' })
    modulo.emitir('cliente:abrir', { clienteId: 'c-101' })

    expect(temaNoModulo).toHaveBeenCalledWith({ tema: 'escuro' })
    expect(abrirNoPainel).toHaveBeenCalledWith({ clienteId: 'c-101' })
  })

  it('os tipos só deixam cada lado emitir o que é dele', () => {
    const b = criarBarramento()
    const modulo = b.abrirCanalDoModulo()
    expectTypeOf(modulo.emitir).parameter(0).toEqualTypeOf<'modulo:pronto' | 'cliente:abrir' | 'aviso:mostrar'>()
    expectTypeOf(b.painel.emitir).parameter(0).toEqualTypeOf<'tema:mudou' | 'sessao:mudou'>()
    // @ts-expect-error: o módulo não troca o tema do painel
    modulo.emitir('tema:mudou', { tema: 'claro' })
    // @ts-expect-error: id precisa ser texto
    modulo.emitir('cliente:abrir', { clienteId: 101 })
  })

  it('recusa em tempo de execução o que o tipo não pegou (código de outro deploy)', () => {
    const b = criarBarramento()
    const modulo = b.abrirCanalDoModulo()
    const registros: RegistroDeEvento[] = []
    b.espiar((r) => registros.push(r))
    const ouvinteDoTema = vi.fn<(...args: unknown[]) => void>()
    modulo.ouvir('tema:mudou', ouvinteDoTema)
    const abrir = vi.fn<(...args: unknown[]) => void>()
    b.painel.ouvir('cliente:abrir', abrir)

    const semTipo = modulo as unknown as { emitir: (n: string, d: unknown) => void }
    semTipo.emitir('tema:mudou', { tema: 'claro' })
    semTipo.emitir('cliente:abrir', { clienteId: '<script>' })
    semTipo.emitir('cliente:apagar', { clienteId: 'c-1' })

    expect(ouvinteDoTema).not.toHaveBeenCalled()
    expect(abrir).not.toHaveBeenCalled()
    expect(registros.map((r) => r.recusado)).toEqual([
      'o modulo não pode emitir esse evento',
      'dados fora do contrato',
      'evento fora do contrato',
    ])
  })

  it('um ouvinte com erro não impede os outros nem quebra quem emitiu', () => {
    const aoErrar = vi.fn<(...args: unknown[]) => void>()
    const b = criarBarramento({ aoErrar })
    const modulo = b.abrirCanalDoModulo()
    const segundo = vi.fn<(...args: unknown[]) => void>()
    modulo.ouvir('sessao:mudou', () => {
      throw new Error('bug no módulo')
    })
    modulo.ouvir('sessao:mudou', segundo)

    expect(() => b.painel.emitir('sessao:mudou', { sessao })).not.toThrow()
    expect(segundo).toHaveBeenCalledWith({ sessao })
    expect(aoErrar).toHaveBeenCalledWith(expect.any(Error), 'sessao:mudou')
  })

  it('desinscrever para a entrega, mesmo no meio de uma', () => {
    const b = criarBarramento()
    const modulo = b.abrirCanalDoModulo()
    const vezes = vi.fn<(...args: unknown[]) => void>()
    const sair = modulo.ouvir('tema:mudou', () => {
      vezes()
      sair()
    })
    b.painel.emitir('tema:mudou', { tema: 'escuro' })
    b.painel.emitir('tema:mudou', { tema: 'claro' })
    expect(vezes).toHaveBeenCalledTimes(1)
  })

  it('encerrar o canal tira os ouvintes do módulo e ignora o que ele emitir depois', () => {
    const b = criarBarramento()
    const modulo = b.abrirCanalDoModulo()
    const outroModulo = b.abrirCanalDoModulo()
    const doModulo = vi.fn<(...args: unknown[]) => void>()
    const doOutro = vi.fn<(...args: unknown[]) => void>()
    const abrir = vi.fn<(...args: unknown[]) => void>()
    modulo.ouvir('tema:mudou', doModulo)
    outroModulo.ouvir('tema:mudou', doOutro)
    b.painel.ouvir('cliente:abrir', abrir)

    modulo.encerrar()
    b.painel.emitir('tema:mudou', { tema: 'escuro' })
    modulo.emitir('cliente:abrir', { clienteId: 'c-101' })
    modulo.ouvir('tema:mudou', doModulo)
    b.painel.emitir('tema:mudou', { tema: 'claro' })

    expect(doModulo).not.toHaveBeenCalled()
    expect(abrir).not.toHaveBeenCalled()
    expect(doOutro).toHaveBeenCalledTimes(2)
  })

  it('o espião vê origem e hora de cada evento', () => {
    const b = criarBarramento({ agora: () => 42 })
    const espiao = vi.fn<(...args: unknown[]) => void>()
    b.espiar(espiao)
    b.abrirCanalDoModulo().emitir('modulo:pronto', { modulo: 'relatorios', versaoContrato: '2.1.0' })
    expect(espiao).toHaveBeenCalledWith({
      nome: 'modulo:pronto',
      origem: 'modulo',
      dados: { modulo: 'relatorios', versaoContrato: '2.1.0' },
      quando: 42,
    })
  })
})
