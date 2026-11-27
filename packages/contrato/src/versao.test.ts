import { describe, expect, it } from 'vitest'
import { ehModuloRemoto } from './modulo.ts'
import { pode, type Sessao } from './sessao.ts'
import { lerVersao, verificarCompatibilidade } from './versao.ts'

describe('versão do contrato', () => {
  it('lê semver e recusa o resto', () => {
    expect(lerVersao('2.1.0')).toEqual({ major: 2, minor: 1, patch: 0 })
    expect(lerVersao('v2.1')).toBeNull()
    expect(lerVersao('2.1.0-beta')).toBeNull()
  })

  it('mesma major e minor igual ou menor: compatível', () => {
    expect(verificarCompatibilidade('2.1.0', '2.1.0')).toEqual({ tipo: 'compativel' })
    expect(verificarCompatibilidade('2.3.0', '2.0.4')).toEqual({ tipo: 'compativel' })
  })

  it('módulo com minor mais novo funciona, mas avisa', () => {
    const r = verificarCompatibilidade('2.1.0', '2.4.0')
    expect(r.tipo).toBe('aviso')
  })

  it('major diferente não monta, nos dois sentidos', () => {
    const velho = verificarCompatibilidade('2.1.0', '1.9.0')
    const novo = verificarCompatibilidade('2.1.0', '3.0.0')
    expect(velho).toEqual({ tipo: 'incompativel', motivo: 'o painel fala o contrato 2.x e o módulo foi publicado com o 1.x' })
    expect(novo.tipo).toBe('incompativel')
  })

  it('versão ilegível é incompatível', () => {
    expect(verificarCompatibilidade('2.1.0', 'latest').tipo).toBe('incompativel')
  })
})

describe('sessão e módulo', () => {
  const sessao: Sessao = {
    usuario: { id: 'u1', nome: 'Bruno', email: 'b@exemplo.com', cargo: 'Analista' },
    permissoes: ['relatorios:ver'],
    expiraEm: '2026-12-01T00:00:00.000Z',
  }

  it('pode() olha as permissões e trata sem sessão como sem permissão', () => {
    expect(pode(sessao, 'relatorios:ver')).toBe(true)
    expect(pode(sessao, 'relatorios:exportar')).toBe(false)
    expect(pode(null, 'relatorios:ver')).toBe(false)
  })

  it('reconhece o formato de um módulo remoto', () => {
    expect(ehModuloRemoto({ nome: 'x', versaoContrato: '2.1.0', montar: () => () => {} })).toBe(true)
    expect(ehModuloRemoto({ default: {} })).toBe(false)
    expect(ehModuloRemoto(null)).toBe(false)
  })
})
