import { criarBarramento, type Permissao, type Sessao } from '@painel/contrato'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { gerarFaturas } from './dados.ts'
import { montar } from './montar.tsx'
import { Relatorio } from './Relatorio.tsx'

const HOJE = '2026-11-26'
const faturas = gerarFaturas(HOJE)
const sessaoCom = (...permissoes: Permissao[]): Sessao => ({
  usuario: { id: 'u1', nome: 'Ana', email: 'ana@exemplo.com', cargo: 'Gerente' },
  permissoes,
  expiraEm: '2026-11-27T00:00:00.000Z',
})
const GERENTE = sessaoCom('relatorios:ver', 'relatorios:exportar', 'valores:ver', 'clientes:ver')

const linhas = () => within(screen.getByRole('table')).getAllByRole('row').length - 1

function montarRelatorio(sessao: Sessao | null, baixar = vi.fn<(...args: unknown[]) => void>()) {
  const barramento = criarBarramento()
  const canal = barramento.abrirCanalDoModulo()
  render(<Relatorio canal={canal} sessaoInicial={sessao} temaInicial="claro" hoje={HOJE} faturas={faturas} baixar={baixar} />)
  return { barramento, baixar }
}

describe('relatório (componente React do módulo)', () => {
  it('"Abrir" pede ao painel pelo barramento pra abrir o cliente', async () => {
    const { barramento } = montarRelatorio(GERENTE)
    const abrir = vi.fn<(...args: unknown[]) => void>()
    barramento.painel.ouvir('cliente:abrir', abrir)
    await userEvent.click(screen.getByRole('button', { name: 'Abrir cliente Studio Fit' }))
    expect(abrir).toHaveBeenCalledWith({ clienteId: 'c-106' })
  })

  it('sem "valores:ver" esconde os reais e sem "exportar" tira o botão', () => {
    montarRelatorio(sessaoCom('relatorios:ver'))
    expect(screen.queryByText(/R\$ \d/)).not.toBeInTheDocument()
    expect(screen.getAllByLabelText('valor oculto').length).toBeGreaterThan(10)
    expect(screen.queryByRole('button', { name: /Exportar/ })).not.toBeInTheDocument()
    expect(screen.getByText('Exportar exige permissão')).toBeInTheDocument()
  })

  it('sem "relatorios:ver" mostra que não tem acesso, mesmo se o host esquecer de barrar', () => {
    montarRelatorio(sessaoCom('clientes:ver'))
    expect(screen.getByRole('heading', { name: 'Sem acesso aos relatórios' })).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('troca de sessão e de tema pelo barramento, sem remontar', () => {
    const { barramento } = montarRelatorio(GERENTE)
    const tabela = screen.getByRole('table')
    expect(screen.getAllByText(/R\$ \d/).length).toBeGreaterThan(0)

    act(() => barramento.painel.emitir('sessao:mudou', { sessao: sessaoCom('relatorios:ver') }))
    expect(screen.getByRole('table')).toBe(tabela)
    expect(screen.queryByText(/R\$ \d/)).not.toBeInTheDocument()

    act(() => barramento.painel.emitir('tema:mudou', { tema: 'escuro' }))
    expect(screen.getByText('tema recebido: escuro')).toBeInTheDocument()

    act(() => barramento.painel.emitir('sessao:mudou', { sessao: null }))
    expect(screen.getByRole('heading', { name: 'Sessão encerrada' })).toBeInTheDocument()
  })

  it('exporta CSV e avisa o painel', async () => {
    const { barramento, baixar } = montarRelatorio(GERENTE)
    const aviso = vi.fn<(...args: unknown[]) => void>()
    barramento.painel.ouvir('aviso:mostrar', aviso)
    await userEvent.click(screen.getByRole('button', { name: /Exportar CSV/ }))
    expect(baixar).toHaveBeenCalledWith('recebiveis-90-dias.csv', expect.stringContaining('Cliente;Faturado'))
    expect(aviso).toHaveBeenCalledWith({ texto: 'Relatório exportado com 8 clientes.', tipo: 'sucesso' })
  })

  it('período e filtro de atraso mudam as linhas', async () => {
    montarRelatorio(GERENTE)
    expect(linhas()).toBe(8)
    await userEvent.click(screen.getByRole('switch', { name: 'Só quem está em atraso' }))
    const soAtrasados = linhas()
    expect(soAtrasados).toBeLessThan(8)
    await userEvent.click(screen.getByRole('radio', { name: '12 meses' }))
    expect(linhas()).toBeGreaterThanOrEqual(soAtrasados)
  })
})

describe('montar (o que o Module Federation expõe)', () => {
  it('desenha dentro de um Shadow DOM com o próprio CSS, avisa que está pronto e limpa ao desmontar', async () => {
    const barramento = criarBarramento()
    const pronto = vi.fn<(...args: unknown[]) => void>()
    barramento.painel.ouvir('modulo:pronto', pronto)
    const elemento = document.createElement('div')
    document.body.append(elemento)

    let desmontar: (() => void) | undefined
    await act(async () => {
      desmontar = montar(elemento, { barramento: barramento.abrirCanalDoModulo(), sessao: GERENTE, tema: 'claro' })
    })

    const sombra = elemento.shadowRoot!
    expect(sombra.querySelector('style')).not.toBeNull()
    expect(within(sombra as unknown as HTMLElement).getByRole('heading', { name: 'Recebíveis por cliente' })).toBeInTheDocument()
    expect(elemento.querySelector('h2')).toBeNull()
    expect(pronto).toHaveBeenCalledWith({ modulo: 'relatorios', versaoContrato: '2.1.0' })

    act(() => desmontar?.())
    expect(sombra.childNodes).toHaveLength(0)
    elemento.remove()
  })
})
