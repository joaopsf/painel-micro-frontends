import { describe, expect, it } from 'vitest'
import { gerarFaturas } from './dados.ts'
import { BOM, formatarDinheiro, gerarCsv, montarRelatorio, somarDias, type Fatura } from './relatorio.ts'

const HOJE = '2026-11-26'
const fatura = (id: string, cliente: string, valor: number, vencimento: string, pagaEm: string | null): Fatura => ({
  id,
  clienteId: cliente,
  clienteNome: cliente === 'a' ? 'Alfa' : 'Beta "B"',
  valor,
  vencimento,
  pagaEm,
})

describe('relatório de recebíveis', () => {
  const faturas = [
    fatura('1', 'a', 10000, '2026-11-20', '2026-11-19'),
    fatura('2', 'a', 5000, '2026-11-25', null), // vencida ontem: atraso
    fatura('3', 'a', 7000, HOJE, null), // vence hoje: em aberto
    fatura('4', 'b', 20000, '2026-10-01', null), // fora dos 30 dias
    fatura('5', 'b', 3000, '2026-11-27', null), // ainda não venceu: fora
    fatura('6', 'b', 4000, '2026-10-28', '2026-10-28'), // primeiro dia da janela de 30
  ]

  it('soma por cliente e separa recebido, atraso e em aberto', () => {
    const r = montarRelatorio(faturas, HOJE, 30)
    const alfa = r.linhas.find((l) => l.clienteId === 'a')
    expect(alfa).toMatchObject({ faturado: 22000, recebido: 10000, emAtraso: 5000, emAberto: 7000, faturasAtrasadas: 1 })
    expect(r.linhas.find((l) => l.clienteId === 'b')).toMatchObject({ faturado: 4000, recebido: 4000 })
  })

  it('a janela conta hoje e os N-1 dias antes', () => {
    expect(somarDias(HOJE, -29)).toBe('2026-10-28')
    expect(montarRelatorio(faturas, HOJE, 30).totais.faturado).toBe(26000)
    expect(montarRelatorio(faturas, HOJE, 90).totais.faturado).toBe(46000)
  })

  it('inadimplência é atraso sobre faturado, e zero sem faturas', () => {
    expect(montarRelatorio(faturas, HOJE, 30).totais.inadimplencia).toBeCloseTo(5000 / 26000)
    expect(montarRelatorio([], HOJE, 30).totais.inadimplencia).toBe(0)
  })

  it('"só atrasados" filtra as linhas mas não os totais', () => {
    const r = montarRelatorio(faturas, HOJE, 90, 'atrasados')
    expect(r.linhas.map((l) => l.clienteId)).toEqual(['b', 'a'])
    expect(r.totais.faturado).toBe(46000)
  })

  it('ordena por quem deve mais', () => {
    const r = montarRelatorio(gerarFaturas(HOJE), HOJE, 365)
    const atrasos = r.linhas.map((l) => l.emAtraso)
    expect(atrasos).toEqual(atrasos.toSorted((x, y) => y - x))
    expect(r.linhas).toHaveLength(8)
  })

  it('CSV abre no Excel em português e escapa aspas', () => {
    const csv = gerarCsv(montarRelatorio(faturas, HOJE, 90).linhas)
    const [cabecalho, primeira] = csv.slice(1).split('\r\n')
    expect(csv.startsWith(BOM)).toBe(true)
    expect(cabecalho).toBe('Cliente;Faturado;Recebido;Em atraso;Em aberto;Faturas atrasadas')
    expect(primeira).toBe('"Beta ""B""";240,00;40,00;200,00;0,00;1')
  })

  it('formata reais', () => {
    expect(formatarDinheiro(123456)).toBe('R$ 1.234,56')
  })
})
