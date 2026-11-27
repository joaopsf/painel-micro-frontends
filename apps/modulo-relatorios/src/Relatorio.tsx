import { pode, VERSAO_CONTRATO, type CanalDoModulo, type Sessao, type Tema } from '@painel/contrato'
import { useEffect, useId, useMemo, useState } from 'react'
import { gerarFaturas } from './dados.ts'
import { Icone } from './Icone.tsx'
import {
  diaDe,
  formatarDinheiro,
  formatarPorcentagem,
  gerarCsv,
  montarRelatorio,
  type Fatura,
  type Filtro,
  type Periodo,
} from './relatorio.ts'

export interface PropsDoRelatorio {
  canal: CanalDoModulo
  sessaoInicial: Sessao | null
  temaInicial: Tema
  hoje?: string
  faturas?: readonly Fatura[]
  baixar?: (nomeDoArquivo: string, conteudo: string) => void
}

const PERIODOS: { valor: Periodo; rotulo: string }[] = [
  { valor: 30, rotulo: '30 dias' },
  { valor: 90, rotulo: '90 dias' },
  { valor: 365, rotulo: '12 meses' },
]

function baixarNoNavegador(nomeDoArquivo: string, conteudo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = nomeDoArquivo
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Sessão e tema chegam na montagem e depois pelo barramento. O módulo não remonta quando trocam.
function useDoPainel(canal: CanalDoModulo, sessaoInicial: Sessao | null, temaInicial: Tema) {
  const [sessao, setSessao] = useState(sessaoInicial)
  const [tema, setTema] = useState(temaInicial)
  useEffect(() => {
    const sairSessao = canal.ouvir('sessao:mudou', (dados) => setSessao(dados.sessao))
    const sairTema = canal.ouvir('tema:mudou', (dados) => setTema(dados.tema))
    return () => {
      sairSessao()
      sairTema()
    }
  }, [canal])
  return { sessao, tema }
}

export function Relatorio({ canal, sessaoInicial, temaInicial, hoje, faturas, baixar = baixarNoNavegador }: PropsDoRelatorio) {
  const { sessao, tema } = useDoPainel(canal, sessaoInicial, temaInicial)
  const [periodo, setPeriodo] = useState<Periodo>(90)
  const [filtro, setFiltro] = useState<Filtro>('todos')
  // A data de hoje é lida uma vez, na montagem, e não a cada renderização.
  const [diaDaMontagem] = useState(() => diaDe(new Date()))
  const dia = hoje ?? diaDaMontagem
  const todas = useMemo(() => faturas ?? gerarFaturas(dia), [faturas, dia])
  const relatorio = useMemo(() => montarRelatorio(todas, dia, periodo, filtro), [todas, dia, periodo, filtro])
  const idTitulo = useId()

  const verValores = pode(sessao, 'valores:ver')
  const podeExportar = pode(sessao, 'relatorios:exportar')
  const dinheiro = (centavos: number) => (verValores ? formatarDinheiro(centavos) : null)
  const maiorFaturado = Math.max(1, ...relatorio.linhas.map((l) => l.faturado))

  const rodape = (
    <footer className="fronteira" aria-label="O que o módulo recebeu do painel">
      <span>contrato {VERSAO_CONTRATO}</span>
      <span>tema recebido: {tema}</span>
      <span>sessão: {sessao ? `${sessao.usuario.nome} (${sessao.usuario.cargo})` : 'nenhuma'}</span>
    </footer>
  )

  // O painel já esconde o menu de quem não pode ver. O módulo confere de novo: ele pode ser aberto por outro host.
  if (!pode(sessao, 'relatorios:ver')) {
    return (
      <section className="relatorio vazio" aria-labelledby={idTitulo} data-tema={tema}>
        <Icone nome="cadeado" tamanho={28} />
        <h2 id={idTitulo}>{sessao ? 'Sem acesso aos relatórios' : 'Sessão encerrada'}</h2>
        <p>{sessao ? `${sessao.usuario.nome} não tem a permissão "relatorios:ver".` : 'Entre de novo no painel pra ver o relatório.'}</p>
        {rodape}
      </section>
    )
  }

  function exportar() {
    baixar(`recebiveis-${periodo}-dias.csv`, gerarCsv(relatorio.linhas))
    canal.emitir('aviso:mostrar', { texto: `Relatório exportado com ${relatorio.linhas.length} clientes.`, tipo: 'sucesso' })
  }

  const kpis = [
    { rotulo: 'Faturado', valor: dinheiro(relatorio.totais.faturado) },
    { rotulo: 'Recebido', valor: dinheiro(relatorio.totais.recebido), classe: 'ok' },
    { rotulo: 'Em atraso', valor: dinheiro(relatorio.totais.emAtraso), classe: 'perigo' },
    { rotulo: 'Inadimplência', valor: formatarPorcentagem(relatorio.totais.inadimplencia), classe: 'perigo' },
  ]

  return (
    <section className="relatorio" aria-labelledby={idTitulo} data-tema={tema}>
      <header className="cabeca">
        <div>
          <h2 id={idTitulo}>Recebíveis por cliente</h2>
          <p className="sub">Faturas que venceram no período. Quem deve mais aparece primeiro.</p>
        </div>
        {podeExportar ? (
          <button type="button" className="botao primario" onClick={exportar}>
            <Icone nome="baixar" />
            Exportar CSV
          </button>
        ) : (
          <p className="trava">
            <Icone nome="cadeado" tamanho={16} />
            Exportar exige permissão
          </p>
        )}
      </header>

      <div className="controles">
        <fieldset className="segmentos">
          <legend className="so-leitor">Período</legend>
          {PERIODOS.map((p) => (
            <label key={p.valor} className={periodo === p.valor ? 'ativo' : undefined}>
              <input type="radio" name="periodo" value={p.valor} checked={periodo === p.valor} onChange={() => setPeriodo(p.valor)} />
              {p.rotulo}
            </label>
          ))}
        </fieldset>
        <label className="chave">
          <input
            type="checkbox"
            role="switch"
            aria-checked={filtro === 'atrasados'}
            checked={filtro === 'atrasados'}
            onChange={(e) => setFiltro(e.currentTarget.checked ? 'atrasados' : 'todos')}
          />
          Só quem está em atraso
        </label>
      </div>

      <dl className="kpis">
        {kpis.map((k) => (
          <div key={k.rotulo} className={k.classe}>
            <dt>{k.rotulo}</dt>
            <dd>{k.valor ?? <Oculto />}</dd>
          </div>
        ))}
      </dl>

      {!verValores && (
        <p className="nota" role="note">
          <Icone nome="cadeado" tamanho={14} /> Valores em reais ocultos: falta a permissão "valores:ver".
        </p>
      )}

      {relatorio.linhas.length === 0 ? (
        <p className="nada">Nenhum cliente em atraso nesse período.</p>
      ) : (
        <table className="tabela">
          <caption className="so-leitor">Recebíveis por cliente nos últimos {periodo} dias</caption>
          <thead>
            <tr>
              <th scope="col">Cliente</th>
              <th scope="col">Faturado</th>
              <th scope="col">Recebido</th>
              <th scope="col">Em atraso</th>
              <th scope="col">
                <span className="so-leitor">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {relatorio.linhas.map((l) => (
              <tr key={l.clienteId}>
                <th scope="row">
                  <span className="nome">{l.clienteNome}</span>
                  <span className="barra" aria-hidden="true" style={{ width: `${(l.faturado / maiorFaturado) * 100}%` }}>
                    <span className="pago" style={{ width: `${(l.recebido / Math.max(1, l.faturado)) * 100}%` }} />
                    <span className="atraso" style={{ width: `${(l.emAtraso / Math.max(1, l.faturado)) * 100}%` }} />
                  </span>
                </th>
                <td data-rotulo="Faturado">{dinheiro(l.faturado) ?? <Oculto />}</td>
                <td data-rotulo="Recebido">{dinheiro(l.recebido) ?? <Oculto />}</td>
                <td data-rotulo="Em atraso" className={l.emAtraso > 0 ? 'perigo' : undefined}>
                  {dinheiro(l.emAtraso) ?? <Oculto />}
                  {l.faturasAtrasadas > 0 && (
                    <small>
                      {l.faturasAtrasadas} {l.faturasAtrasadas === 1 ? 'fatura' : 'faturas'}
                    </small>
                  )}
                </td>
                <td className="acao">
                  <button
                    type="button"
                    className="botao"
                    aria-label={`Abrir cliente ${l.clienteNome}`}
                    onClick={() => canal.emitir('cliente:abrir', { clienteId: l.clienteId })}
                  >
                    <Icone nome="abrir" />
                    <span aria-hidden="true">Abrir</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {rodape}
    </section>
  )
}

function Oculto() {
  return (
    <span className="oculto" aria-label="valor oculto">
      R$ ••••
    </span>
  )
}
