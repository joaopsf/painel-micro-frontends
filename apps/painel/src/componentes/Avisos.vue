<script setup lang="ts">
import { avisos, dispensar } from '../estado/avisos.ts'
import Icone from './Icone.vue'
</script>

<template>
  <div class="avisos" role="status" aria-live="polite">
    <div v-for="a in avisos" :key="a.id" class="aviso" :class="a.tipo">
      <span>{{ a.texto }}</span>
      <button type="button" class="fechar" aria-label="Dispensar aviso" @click="dispensar(a.id)">
        <Icone nome="fechar" :tamanho="16" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.avisos {
  position: fixed;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 50;
  display: grid;
  gap: 0.5rem;
  width: min(26rem, calc(100vw - 2rem));
}
.aviso {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.55rem 0.5rem 0.55rem 0.9rem;
  border-radius: var(--mf-raio);
  background: var(--mf-texto);
  color: var(--mf-fundo);
  box-shadow: var(--sombra);
  font-size: 0.88rem;
  border-left: 4px solid var(--mf-destaque);
}
.aviso.sucesso {
  border-left-color: var(--mf-ok);
}
.aviso.erro {
  border-left-color: var(--mf-perigo);
}
.fechar {
  width: 36px;
  height: 36px;
  flex: none;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 8px;
  background: none;
  color: inherit;
  opacity: 0.75;
}
.fechar:hover {
  opacity: 1;
}
</style>
