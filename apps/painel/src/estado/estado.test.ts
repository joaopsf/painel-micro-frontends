import type { RegistroDeEvento } from '@painel/contrato'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { barramento } from './barramento.ts'
import { CHAVE_SESSAO, entrar, lerGuardada, pode, sair, sessao } from './sessao.ts'
import { alternarTema, tema } from './tema.ts'

function gravarEventos() {
  const eventos: RegistroDeEvento[] = []
  const parar = barramento.espiar((r) => eventos.push(r))
  return { eventos, parar }
}

describe('login simulado', () => {
  it('entrar guarda a sessão, aplica as permissões do perfil e avisa o módulo', async () => {
    const { eventos, parar } = gravarEventos()
    entrar('bruno', Date.parse('2026-11-26T10:00:00Z'))
    await nextTick()

    expect(sessao.value?.usuario.nome).toBe('Bruno Lima')
    expect(sessao.value?.expiraEm).toBe('2026-11-26T18:00:00.000Z')
    expect(pode('relatorios:ver')).toBe(true)
    expect(pode('valores:ver')).toBe(false)
    expect(JSON.parse(sessionStorage.getItem(CHAVE_SESSAO)!).usuario.id).toBe('bruno')
    expect(eventos).toMatchObject([{ nome: 'sessao:mudou', origem: 'painel' }])

    sair()
    await nextTick()
    expect(sessionStorage.getItem(CHAVE_SESSAO)).toBeNull()
    expect(eventos.at(-1)).toMatchObject({ nome: 'sessao:mudou', dados: { sessao: null } })
    parar()
  })

  it('sessão vencida é ignorada ao abrir de novo', () => {
    entrar('ana', Date.parse('2026-11-26T10:00:00Z'))
    sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao.value))
    expect(lerGuardada(Date.parse('2026-11-26T17:59:00Z'))?.usuario.id).toBe('ana')
    expect(lerGuardada(Date.parse('2026-11-26T18:01:00Z'))).toBeNull()
    sessionStorage.setItem(CHAVE_SESSAO, '{quebrado')
    expect(lerGuardada(0)).toBeNull()
  })

  it('perfil desconhecido não entra', () => {
    expect(() => entrar('mallory')).toThrow('perfil desconhecido')
  })
})

describe('tema', () => {
  it('troca o data-tema do <html>, lembra a escolha e emite tema:mudou', async () => {
    const { eventos, parar } = gravarEventos()
    const antes = tema.value
    alternarTema()
    await nextTick()
    const depois = antes === 'claro' ? 'escuro' : 'claro'

    expect(document.documentElement.dataset.tema).toBe(depois)
    expect(localStorage.getItem('painel-micro-frontends:tema')).toBe(depois)
    expect(eventos).toEqual([expect.objectContaining({ nome: 'tema:mudou', dados: { tema: depois } })])
    parar()
  })
})
