<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { entrar, PERFIS, sair, sessao } from '../estado/sessao.ts'
import Icone from './Icone.vue'

const aberto = ref(false)
const raiz = ref<HTMLElement | null>(null)
const botao = ref<HTMLButtonElement | null>(null)

const iniciais = computed(() =>
  (sessao.value?.usuario.nome ?? '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join(''),
)

function trocar(id: string) {
  entrar(id)
  aberto.value = false
  botao.value?.focus()
}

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
  <div v-if="sessao" ref="raiz" class="menu">
    <button
      ref="botao"
      type="button"
      class="gatilho botao fino"
      aria-haspopup="true"
      :aria-expanded="aberto"
      aria-controls="painel-usuario"
      :aria-label="`Usuário: ${sessao.usuario.nome}. Trocar ou sair`"
      @click="aberto = !aberto"
    >
      <span class="avatar" aria-hidden="true">{{ iniciais }}</span>
      <span class="nome">{{ sessao.usuario.nome.split(' ')[0] }}</span>
    </button>
    <div v-show="aberto" id="painel-usuario" class="painel" role="group" aria-label="Trocar de usuário">
      <p class="quem">
        <b>{{ sessao.usuario.nome }}</b>
        <small>{{ sessao.usuario.cargo }} · {{ sessao.permissoes.length }} permissões</small>
      </p>
      <p class="dica">Trocar de usuário (login simulado)</p>
      <button
        v-for="p in PERFIS"
        :key="p.id"
        type="button"
        class="opcao"
        :aria-current="p.id === sessao.usuario.id ? 'true' : undefined"
        @click="trocar(p.id)"
      >
        <Icone nome="entrar" :tamanho="16" />
        <span>
          <b>{{ p.nome }}</b>
          <small>{{ p.resumo }}</small>
        </span>
      </button>
      <button type="button" class="opcao sair" @click="sair">
        <Icone nome="sair" :tamanho="16" />
        <b>Sair</b>
      </button>
    </div>
  </div>
</template>

<style scoped>
.menu {
  position: relative;
}
.gatilho {
  padding-left: 0.3rem;
}
.avatar {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 0.75rem;
  font-weight: 700;
  background: var(--mf-destaque);
  color: var(--mf-destaque-texto);
}
.painel {
  position: absolute;
  right: 0;
  top: calc(100% + 0.5rem);
  z-index: 30;
  width: min(19rem, calc(100vw - 2rem));
  background: var(--mf-superficie);
  border: 1px solid var(--linha-forte);
  border-radius: var(--mf-raio);
  box-shadow: var(--sombra);
  padding: 0.6rem;
  display: grid;
  gap: 0.15rem;
}
.quem {
  padding: 0.3rem 0.5rem 0.6rem;
  border-bottom: 1px solid var(--mf-linha);
  margin-bottom: 0.3rem;
}
.quem b,
.quem small,
.opcao b,
.opcao small {
  display: block;
}
small {
  font-size: 0.76rem;
  color: var(--mf-texto-2);
}
.dica {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--mf-texto-2);
  padding: 0.2rem 0.5rem;
}
.opcao {
  display: flex;
  gap: 0.6rem;
  align-items: flex-start;
  text-align: left;
  min-height: 44px;
  padding: 0.5rem;
  border: 0;
  border-radius: 10px;
  background: none;
  font-size: 0.88rem;
}
.opcao .icone {
  margin-top: 0.15rem;
}
.opcao:hover {
  background: var(--mf-superficie-2);
}
.opcao[aria-current='true'] {
  background: var(--destaque-suave);
}
.sair {
  align-items: center;
  border-top: 1px solid var(--mf-linha);
  border-radius: 0 0 10px 10px;
  margin-top: 0.3rem;
}
@media (max-width: 560px) {
  .nome {
    display: none;
  }
  .painel {
    position: fixed;
    left: 1rem;
    right: 1rem;
    top: 4rem;
    width: auto;
  }
}
</style>
