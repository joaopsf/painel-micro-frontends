// Regras do relatório de recebíveis. Funções puras: o componente só chama.

export interface Fatura {
  id: string
  clienteId: string
  clienteNome: string
  // Em centavos, pra não somar dinheiro com ponto flutuante.
  valor: number
  vencimento: string // AAAA-MM-DD
  pagaEm: string | null
}

export type Periodo = 30 | 90 | 365
export type Filtro = 'todos' | 'atrasados'

export interface LinhaDoRelatorio {
  clienteId: string
  clienteNome: string
  faturado: number
  recebido: number
  emAtraso: number
  emAberto: number
  faturasAtrasadas: number
}

export interface Relatorio {
  linhas: LinhaDoRelatorio[]
  totais: { faturado: number; recebido: number; emAtraso: number; inadimplencia: number }
}

const DIA = 24 * 60 * 60 * 1000

export function diaDe(data: Date): string {
  return data.toISOString().slice(0, 10)
}

export function somarDias(dia: string, dias: number): string {
  return diaDe(new Date(Date.parse(`${dia}T00:00:00Z`) + dias * DIA))
}

// Entram as faturas que venceram nos últimos N dias, contando hoje.
// Atrasada: não paga e vencida antes de hoje. Vencendo hoje e não paga ainda está em aberto, não em atraso.
export function montarRelatorio(faturas: readonly Fatura[], hoje: string, periodo: Periodo, filtro: Filtro = 'todos'): Relatorio {
  const inicio = somarDias(hoje, -(periodo - 1))
  const porCliente = new Map<string, LinhaDoRelatorio>()

  for (const f of faturas) {
    if (f.vencimento < inicio || f.vencimento > hoje) continue
    let linha = porCliente.get(f.clienteId)
    if (!linha) {
      linha = {
        clienteId: f.clienteId,
        clienteNome: f.clienteNome,
        faturado: 0,
        recebido: 0,
        emAtraso: 0,
        emAberto: 0,
        faturasAtrasadas: 0,
      }
      porCliente.set(f.clienteId, linha)
    }
    linha.faturado += f.valor
    if (f.pagaEm !== null) linha.recebido += f.valor
    else if (f.vencimento < hoje) {
      linha.emAtraso += f.valor
      linha.faturasAtrasadas += 1
    } else linha.emAberto += f.valor
  }

  const todas = [...porCliente.values()]
  const totais = todas.reduce(
    (t, l) => ({ faturado: t.faturado + l.faturado, recebido: t.recebido + l.recebido, emAtraso: t.emAtraso + l.emAtraso }),
    { faturado: 0, recebido: 0, emAtraso: 0 },
  )
  const linhas = (filtro === 'atrasados' ? todas.filter((l) => l.emAtraso > 0) : todas).toSorted(
    (a, b) => b.emAtraso - a.emAtraso || b.faturado - a.faturado || a.clienteNome.localeCompare(b.clienteNome, 'pt-BR'),
  )
  return { linhas, totais: { ...totais, inadimplencia: totais.faturado === 0 ? 0 : totais.emAtraso / totais.faturado } }
}

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

// O Intl separa "R$" do número com espaço que não quebra; troca por espaço comum pra comparar e copiar sem surpresa.
export function formatarDinheiro(centavos: number): string {
  return moeda.format(centavos / 100).replace(/\s/g, ' ')
}

export function formatarPorcentagem(fracao: number): string {
  return `${(fracao * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`
}

export const BOM = String.fromCharCode(0xfeff)
const valorCsv = (centavos: number) => (centavos / 100).toFixed(2).replace('.', ',')
const textoCsv = (t: string) => `"${t.replace(/"/g, '""')}"`

// CSV no jeito que o Excel em português abre sem configurar nada: ponto e vírgula, vírgula decimal e BOM.
export function gerarCsv(linhas: readonly LinhaDoRelatorio[]): string {
  const cabecalho = ['Cliente', 'Faturado', 'Recebido', 'Em atraso', 'Em aberto', 'Faturas atrasadas']
  const corpo = linhas.map((l) =>
    [
      textoCsv(l.clienteNome),
      valorCsv(l.faturado),
      valorCsv(l.recebido),
      valorCsv(l.emAtraso),
      valorCsv(l.emAberto),
      String(l.faturasAtrasadas),
    ].join(';'),
  )
  return BOM + [cabecalho.join(';'), ...corpo].join('\r\n')
}
