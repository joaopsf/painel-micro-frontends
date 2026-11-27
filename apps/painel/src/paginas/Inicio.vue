<script setup lang="ts">
import { VERSAO_CONTRATO } from '@painel/contrato'
import Icone from '../componentes/Icone.vue'
import { CLIENTES } from '../dados/clientes.ts'
import { pode, sessao } from '../estado/sessao.ts'

const base = import.meta.env.BASE_URL
</script>

<template>
  <div>
    <div class="cabeca-pagina">
      <div>
        <h1>Olá, {{ sessao?.usuario.nome.split(' ')[0] }}</h1>
        <p>{{ CLIENTES.length }} clientes na carteira. Os relatórios ficam num módulo separado.</p>
      </div>
      <RouterLink v-if="pode('relatorios:ver')" :to="{ name: 'relatorios' }" class="botao primario">
        <Icone nome="relatorios" />
        Abrir relatórios
      </RouterLink>
    </div>

    <section class="mapa cartao" aria-labelledby="titulo-mapa">
      <h2 id="titulo-mapa">Como esta tela é montada</h2>
      <div class="caixas">
        <div class="caixa painel">
          <span class="tag">host</span>
          <b>Painel</b>
          <span>Vue 3 + TypeScript</span>
          <code>{{ base }}</code>
          <small>Login, tema, menu, rotas e o lugar onde o módulo entra.</small>
        </div>
        <div class="ponte" aria-hidden="true">
          <span>contrato {{ VERSAO_CONTRATO }}</span>
          <svg viewBox="0 0 120 40" preserveAspectRatio="none">
            <path
              d="M4 14h108m-8-7 8 7-8 7M116 28H8m8-7-8 7 8 7"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span>sessão · tema · eventos</span>
        </div>
        <div class="caixa modulo">
          <span class="tag">remote</span>
          <b>Módulo de relatórios</b>
          <span>React 19 + TypeScript</span>
          <code>{{ base }}modulo-relatorios/remoteEntry.js</code>
          <small>Build e publicação próprios. Carregado na hora, pela URL que está em <code>modulos.json</code>.</small>
        </div>
      </div>
      <ul class="pontos">
        <li>O módulo não importa nada do painel. Os dois só dependem do pacote <code>@painel/contrato</code>.</li>
        <li>Se o módulo cair, só o espaço dele mostra o aviso. Menu, clientes e login seguem funcionando.</li>
        <li>O painel confere a versão do contrato antes de montar e recusa uma major diferente.</li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.mapa h2 {
  font-size: 1rem;
  margin-bottom: 1rem;
}
.caixas {
  display: grid;
  grid-template-columns: 1fr 9rem 1fr;
  align-items: stretch;
  gap: 0.75rem;
}
.caixa {
  position: relative;
  display: grid;
  gap: 0.2rem;
  align-content: start;
  padding: 1rem;
  border-radius: var(--mf-raio);
  border: 1.5px solid var(--mf-linha);
}
.caixa.painel {
  background: var(--destaque-suave);
  border-color: var(--destaque-borda);
}
.caixa.modulo {
  border-style: dashed;
  border-color: var(--react);
  background: var(--react-suave);
}
.tag {
  justify-self: start;
  font: 600 0.68rem/1.6 var(--mono);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--mf-texto-2);
}
.caixa b {
  font-size: 1.05rem;
}
.caixa > span:not(.tag) {
  font-size: 0.88rem;
  color: var(--mf-texto-2);
}
.caixa code {
  font: 0.75rem/1.5 var(--mono);
  overflow-wrap: anywhere;
}
.caixa small {
  margin-top: 0.4rem;
  font-size: 0.82rem;
  color: var(--mf-texto-2);
}
.ponte {
  display: grid;
  align-content: center;
  justify-items: center;
  text-align: center;
  gap: 0.25rem;
  font: 0.7rem/1.4 var(--mono);
  color: var(--mf-texto-2);
}
.ponte svg {
  width: 100%;
  height: 2.2rem;
  color: var(--linha-forte);
}
.pontos {
  margin: 1.1rem 0 0 1.1rem;
  display: grid;
  gap: 0.35rem;
  font-size: 0.9rem;
}
.pontos code {
  font: 0.8rem var(--mono);
}
@media (max-width: 720px) {
  .caixas {
    grid-template-columns: 1fr;
  }
  .ponte svg {
    transform: rotate(90deg);
    width: 3rem;
    height: 3rem;
  }
}
</style>
