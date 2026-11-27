import type { CanalDoModulo } from '@painel/contrato'
import { Component, type ReactNode } from 'react'
import { Icone } from './Icone.tsx'

interface Props {
  canal: CanalDoModulo
  children: ReactNode
}

// Erro de renderização dentro do módulo fica dentro do módulo: mostra o aviso aqui e conta pro painel.
// O painel tem o fallback dele pra quando o módulo nem carrega; este é pra quando carrega e quebra depois.
export class GuardaDeErro extends Component<Props, { erro: Error | null }> {
  state = { erro: null as Error | null }

  static getDerivedStateFromError(erro: Error) {
    return { erro }
  }

  componentDidCatch(erro: Error) {
    this.props.canal.emitir('aviso:mostrar', { texto: `O módulo de relatórios teve um erro: ${erro.message}`.slice(0, 200), tipo: 'erro' })
  }

  render() {
    if (!this.state.erro) return this.props.children
    return (
      <section className="relatorio vazio" role="alert">
        <Icone nome="alerta" tamanho={28} />
        <h2>O relatório teve um erro</h2>
        <p>O resto do painel continua funcionando.</p>
        <button type="button" className="botao" onClick={() => this.setState({ erro: null })}>
          <Icone nome="reiniciar" />
          Tentar de novo
        </button>
      </section>
    )
  }
}
