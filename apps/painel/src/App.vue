<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Avisos from './componentes/Avisos.vue'
import GuiaRapido from './componentes/GuiaRapido.vue'
import Icone from './componentes/Icone.vue'
import MenuSimular from './componentes/MenuSimular.vue'
import MenuUsuario from './componentes/MenuUsuario.vue'
import { avisar } from './estado/avisos.ts'
import { barramento } from './estado/barramento.ts'
import { pode, sessao } from './estado/sessao.ts'
import { alternarTema, tema } from './estado/tema.ts'
import { ligarPainelAoBarramento } from './modulos/ligar.ts'

// O guia aparece na primeira visita; depois de fechado, só volta pelo botão "Como testar".
const CHAVE_GUIA = 'painel-micro-frontends:guia-fechado'
const guiaAberto = ref(localStorage.getItem(CHAVE_GUIA) !== '1')
watch(guiaAberto, (aberto) => localStorage.setItem(CHAVE_GUIA, aberto ? '0' : '1'))

const roteador = useRouter()
const rota = useRoute()

const desligar = ligarPainelAoBarramento({ canal: barramento.painel, roteador, pode, avisar })
onBeforeUnmount(desligar)

watch(sessao, (atual) => {
  if (!atual) void roteador.push({ name: 'entrar' })
})
</script>

<template>
  <a class="pular" href="#conteudo">Pular pro conteúdo</a>
  <header class="topo">
    <div class="faixa conteudo">
      <RouterLink :to="{ name: 'inicio' }" class="logo">
        <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="var(--mf-destaque)" />
          <rect x="7" y="7" width="8" height="18" rx="2" fill="var(--mf-destaque-texto)" />
          <rect x="18" y="7" width="7" height="8" rx="2" fill="var(--mf-destaque-texto)" fill-opacity=".55" />
          <rect
            x="18"
            y="18"
            width="7"
            height="7"
            rx="2"
            fill="none"
            stroke="var(--mf-destaque-texto)"
            stroke-width="1.6"
            stroke-dasharray="2 1.6"
          />
        </svg>
        <span class="nome-logo">Painel</span>
      </RouterLink>
      <span class="descricao">Vue por fora, React por dentro</span>
      <div class="acoes">
        <button v-if="!guiaAberto" type="button" class="botao fino" @click="guiaAberto = true">
          <Icone nome="ajuda" :tamanho="16" />
          <span class="rotulo-encolhe">Como testar</span>
        </button>
        <MenuSimular />
        <button
          type="button"
          class="botao fino quadrado"
          :aria-label="tema === 'claro' ? 'Mudar pro tema escuro' : 'Mudar pro tema claro'"
          :aria-pressed="tema === 'escuro'"
          @click="alternarTema"
        >
          <Icone :nome="tema === 'claro' ? 'lua' : 'sol'" />
        </button>
        <MenuUsuario />
        <a class="autor" href="https://joaopaulo.omniahub.com.br" target="_blank" rel="noopener">por João Paulo ↗</a>
      </div>
    </div>
    <nav v-if="sessao" class="abas conteudo" aria-label="Seções do painel">
      <RouterLink :to="{ name: 'inicio' }" class="aba" exact-active-class="ativa">
        <Icone nome="inicio" :tamanho="16" />
        Início
      </RouterLink>
      <RouterLink :to="{ name: 'clientes' }" class="aba" :class="{ ativa: String(rota.name).startsWith('cliente') }">
        <Icone nome="clientes" :tamanho="16" />
        Clientes
      </RouterLink>
      <RouterLink :to="{ name: 'relatorios' }" class="aba" active-class="ativa">
        <Icone :nome="pode('relatorios:ver') ? 'relatorios' : 'cadeado'" :tamanho="16" />
        Relatórios
        <span class="selo-react">React</span>
      </RouterLink>
    </nav>
  </header>
  <main id="conteudo" class="conteudo" tabindex="-1">
    <GuiaRapido v-if="guiaAberto" @fechar="guiaAberto = false" />
    <RouterView />
  </main>
  <Avisos />
</template>

<style scoped>
.pular {
  position: absolute;
  left: 1rem;
  top: -3rem;
  z-index: 100;
  padding: 0.5rem 1rem;
  border-radius: 10px;
  background: var(--mf-destaque);
  color: var(--mf-destaque-texto);
}
.pular:focus {
  top: 0.5rem;
}
.topo {
  position: sticky;
  top: 0;
  z-index: 20;
  background: color-mix(in srgb, var(--mf-fundo) 88%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--mf-linha);
}
.faixa {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-top: 0.65rem;
  padding-bottom: 0.65rem;
}
.logo {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 800;
  font-size: 1.15rem;
  letter-spacing: -0.02em;
  text-decoration: none;
}
.descricao {
  font-size: 0.82rem;
  color: var(--mf-texto-2);
}
.acoes {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.45rem;
}
.autor {
  font-size: 0.78rem;
  color: var(--mf-texto-2);
  text-decoration: none;
  white-space: nowrap;
  margin-left: 0.3rem;
}
.autor:hover {
  color: var(--mf-destaque);
}
.abas {
  display: flex;
  gap: 0.25rem;
  overflow-x: auto;
  scrollbar-width: none;
}
.aba {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  padding: 0 0.85rem;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--mf-texto-2);
  border-bottom: 2px solid transparent;
  white-space: nowrap;
}
.aba:hover {
  color: var(--mf-texto);
}
.aba.ativa {
  color: var(--mf-texto);
  border-bottom-color: var(--mf-destaque);
}
.selo-react {
  font: 600 0.65rem/1.5 var(--mono);
  padding: 0 0.4rem;
  border-radius: 999px;
  background: var(--react-suave);
  color: var(--react);
}
main {
  padding-top: 1.25rem;
  padding-bottom: 3rem;
  outline: none;
}
@media (max-width: 820px) {
  .descricao {
    display: none;
  }
}
@media (max-width: 560px) {
  .autor {
    font-size: 0.72rem;
    margin-left: 0;
  }
  .faixa {
    gap: 0.4rem;
  }
  .acoes {
    gap: 0.25rem;
  }
}
@media (max-width: 420px) {
  .nome-logo {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
}
</style>
