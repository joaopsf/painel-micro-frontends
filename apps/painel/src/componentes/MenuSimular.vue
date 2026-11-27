<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { simulacao } from '../estado/simulacao.ts'
import Icone from './Icone.vue'

const aberto = ref(false)
const raiz = ref<HTMLElement | null>(null)
const botao = ref<HTMLButtonElement | null>(null)

const CHAVES = [
  { campo: 'foraDoAr', titulo: 'Módulo fora do ar', texto: 'O painel busca o remoteEntry num endereço que não existe.' },
  { campo: 'redeLenta', titulo: 'Rede lenta', texto: 'Espera 2,5s antes de buscar, pra ver o esqueleto.' },
  { campo: 'contratoAntigo', titulo: 'Módulo com contrato 1.x', texto: 'Finge que o módulo publicado declara a versão 1.4.0.' },
] as const

const ligadas = () => CHAVES.filter((c) => simulacao[c.campo]).length

function fora(e: PointerEvent) {
  if (aberto.value && raiz.value && !raiz.value.contains(e.target as Node)) aberto.value = false
}
function tecla(e: KeyboardEvent) {
  if (e.key === 'Escape' && aberto.value) {
    aberto.value = false
    botao.value?.focus()
  }
}
onMounted(() => {
  document.addEventListener('pointerdown', fora)
  document.addEventListener('keydown', tecla)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', fora)
  document.removeEventListener('keydown', tecla)
})
</script>

<template>
  <div ref="raiz" class="menu">
    <button
      ref="botao"
      type="button"
      class="gatilho botao fino"
      :class="{ ligado: ligadas() > 0 }"
      aria-haspopup="true"
      :aria-expanded="aberto"
      aria-controls="painel-simular"
      @click="aberto = !aberto"
    >
      <Icone nome="simular" />
      <span class="rotulo-encolhe">Simular</span>
      <span v-if="ligadas() > 0" class="contador" :aria-label="`${ligadas()} ligada(s)`">{{ ligadas() }}</span>
    </button>
    <div v-show="aberto" id="painel-simular" class="painel" role="group" aria-label="Simular problemas no módulo">
      <p class="dica">Vale na próxima vez que o módulo carregar (abra Relatórios ou clique em Tentar de novo).</p>
      <label v-for="c in CHAVES" :key="c.campo" class="chave">
        <input v-model="simulacao[c.campo]" type="checkbox" role="switch" :aria-checked="simulacao[c.campo]" />
        <span>
          <b>{{ c.titulo }}</b>
          <small>{{ c.texto }}</small>
        </span>
      </label>
    </div>
  </div>
</template>

<style scoped>
.menu {
  position: relative;
}
.gatilho {
  position: relative;
}
.gatilho.ligado {
  border-color: var(--mf-perigo);
  color: var(--mf-perigo);
}
.contador {
  min-width: 1.2rem;
  height: 1.2rem;
  border-radius: 999px;
  background: var(--mf-perigo);
  color: #fff;
  font-size: 0.7rem;
  display: inline-grid;
  place-items: center;
}
.painel {
  position: absolute;
  right: 0;
  top: calc(100% + 0.5rem);
  z-index: 30;
  width: min(20rem, calc(100vw - 2rem));
  background: var(--mf-superficie);
  border: 1px solid var(--linha-forte);
  border-radius: var(--mf-raio);
  box-shadow: var(--sombra);
  padding: 0.75rem;
  display: grid;
  gap: 0.25rem;
}
.dica {
  font-size: 0.78rem;
  color: var(--mf-texto-2);
  padding: 0 0.25rem 0.25rem;
}
.chave {
  display: flex;
  gap: 0.7rem;
  align-items: flex-start;
  padding: 0.55rem 0.4rem;
  border-radius: 10px;
  cursor: pointer;
}
.chave:hover {
  background: var(--mf-superficie-2);
}
.chave b {
  display: block;
  font-size: 0.88rem;
}
.chave small {
  display: block;
  font-size: 0.78rem;
  color: var(--mf-texto-2);
}
.chave input {
  appearance: none;
  flex: none;
  margin: 0.1rem 0 0;
  width: 2.3rem;
  height: 1.35rem;
  border-radius: 999px;
  background: var(--linha-forte);
  position: relative;
  cursor: pointer;
  transition: background 0.15s;
}
.chave input::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: calc(1.35rem - 6px);
  height: calc(1.35rem - 6px);
  border-radius: 50%;
  background: #fff;
  transition: transform 0.15s;
}
.chave input:checked {
  background: var(--mf-perigo);
}
.chave input:checked::after {
  transform: translateX(0.95rem);
}
@media (max-width: 560px) {
  .painel {
    position: fixed;
    left: 1rem;
    right: 1rem;
    top: 4rem;
    width: auto;
  }
}
</style>
