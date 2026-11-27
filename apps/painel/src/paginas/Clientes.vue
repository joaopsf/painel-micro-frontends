<script setup lang="ts">
import Icone from '../componentes/Icone.vue'
import { CLIENTES } from '../dados/clientes.ts'
</script>

<template>
  <div>
    <div class="cabeca-pagina">
      <div>
        <h1>Clientes</h1>
        <p>Esta tela é do painel (Vue). O módulo de relatórios abre o cliente daqui pedindo pelo barramento.</p>
      </div>
    </div>
    <ul class="lista">
      <li v-for="c in CLIENTES" :key="c.id">
        <RouterLink :to="{ name: 'cliente', params: { id: c.id } }" class="cartao item">
          <span>
            <b>{{ c.nome }}</b>
            <small>{{ c.segmento }} · {{ c.cidade }}</small>
          </span>
          <span class="plano">{{ c.plano }}</span>
          <Icone nome="seta" :tamanho="16" />
        </RouterLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.lista {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
  gap: 0.6rem;
}
.item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  min-height: 4.2rem;
}
.item:hover {
  border-color: var(--mf-destaque);
}
.item > span:first-child {
  flex: 1;
  min-width: 0;
}
b,
small {
  display: block;
}
small {
  font-size: 0.82rem;
  color: var(--mf-texto-2);
}
.plano {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--mf-superficie-2);
  color: var(--mf-texto-2);
}
</style>
