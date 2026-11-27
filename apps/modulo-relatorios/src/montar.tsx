import { VERSAO_CONTRATO, type Desmontar, type ModuloRemoto, type PropsDoModulo } from '@painel/contrato'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import estilo from './estilo.css?inline'
import { GuardaDeErro } from './GuardaDeErro.tsx'
import { Relatorio } from './Relatorio.tsx'

// Isto é o que o Module Federation expõe ("./montar"). O painel lê nome e versão antes de montar.
export const nome = 'relatorios'
export const versaoContrato = VERSAO_CONTRATO

// O módulo desenha dentro de um Shadow DOM: o CSS dele não vaza pro painel e o do painel não entra aqui.
// O que atravessa são as CSS custom properties do tema (--mf-*), por herança.
export function montar(elemento: HTMLElement, props: PropsDoModulo): Desmontar {
  const sombra = elemento.shadowRoot ?? elemento.attachShadow({ mode: 'open' })
  const css = document.createElement('style')
  css.textContent = estilo
  const alvo = document.createElement('div')
  alvo.className = 'raiz'
  sombra.replaceChildren(css, alvo)

  const raiz = createRoot(alvo)
  raiz.render(
    <StrictMode>
      <GuardaDeErro canal={props.barramento}>
        <Relatorio canal={props.barramento} sessaoInicial={props.sessao} temaInicial={props.tema} />
      </GuardaDeErro>
    </StrictMode>,
  )
  props.barramento.emitir('modulo:pronto', { modulo: nome, versaoContrato })

  return () => {
    raiz.unmount()
    sombra.replaceChildren()
  }
}

export default { nome, versaoContrato, montar } satisfies ModuloRemoto
