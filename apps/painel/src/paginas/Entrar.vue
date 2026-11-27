<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Icone from '../componentes/Icone.vue'
import { entrar, PERFIS } from '../estado/sessao.ts'

const escolhido = ref(PERFIS[0]!.id)
const roteador = useRouter()
const rota = useRoute()

function confirmar() {
  entrar(escolhido.value)
  const voltar = typeof rota.query.voltar === 'string' && rota.query.voltar.startsWith('/') ? rota.query.voltar : '/'
  void roteador.push(voltar)
}
</script>

<template>
  <form class="entrar cartao" aria-labelledby="titulo-entrar" @submit.prevent="confirmar">
    <h1 id="titulo-entrar">Entrar no painel</h1>
    <p class="sub">Login simulado: escolha quem vai usar. Cada pessoa tem permissões diferentes, e o módulo de relatórios respeita isso.</p>
    <fieldset>
      <legend class="so-leitor">Quem vai entrar</legend>
      <label v-for="p in PERFIS" :key="p.id" class="perfil" :class="{ marcado: escolhido === p.id }">
        <input v-model="escolhido" type="radio" name="perfil" :value="p.id" />
        <span class="avatar" aria-hidden="true">{{
          p.nome
            .split(' ')
            .map((n) => n[0])
            .join('')
        }}</span>
        <span class="texto">
          <b>{{ p.nome }}</b>
          <small>{{ p.cargo }} · {{ p.resumo }}</small>
          <span class="permissoes">
            <code v-for="perm in p.permissoes" :key="perm">{{ perm }}</code>
          </span>
        </span>
      </label>
    </fieldset>
    <button type="submit" class="botao primario">
      <Icone nome="entrar" />
      Entrar
    </button>
  </form>
</template>

<style scoped>
.entrar {
  max-width: 36rem;
  margin: 1rem auto;
  display: grid;
  gap: 1rem;
  padding: 1.5rem;
}
.sub {
  color: var(--mf-texto-2);
  font-size: 0.92rem;
  margin-top: -0.5rem;
}
fieldset {
  border: 0;
  display: grid;
  gap: 0.6rem;
}
.perfil {
  position: relative;
  display: flex;
  gap: 0.8rem;
  align-items: flex-start;
  padding: 0.8rem 0.9rem;
  border: 1.5px solid var(--mf-linha);
  border-radius: var(--mf-raio);
  cursor: pointer;
}
.perfil:hover {
  border-color: var(--linha-forte);
}
.perfil.marcado {
  border-color: var(--mf-destaque);
  background: var(--destaque-suave);
}
.perfil input {
  position: absolute;
  opacity: 0;
  inset: 0;
  margin: 0;
  cursor: pointer;
}
.perfil:has(input:focus-visible) {
  outline: 3px solid var(--mf-destaque);
  outline-offset: 2px;
}
.avatar {
  flex: none;
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 0.85rem;
  background: var(--mf-superficie-2);
  color: var(--mf-texto);
}
.marcado .avatar {
  background: var(--mf-destaque);
  color: var(--mf-destaque-texto);
}
.texto b,
.texto small {
  display: block;
}
small {
  color: var(--mf-texto-2);
  font-size: 0.82rem;
}
.permissoes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin-top: 0.4rem;
}
code {
  font: 0.7rem/1.6 var(--mono);
  padding: 0 0.4rem;
  border-radius: 6px;
  background: var(--mf-superficie-2);
  color: var(--mf-texto-2);
}
.botao {
  justify-self: start;
}
@media (max-width: 560px) {
  .entrar {
    padding: 1.1rem;
  }
  .botao {
    justify-self: stretch;
  }
}
</style>
