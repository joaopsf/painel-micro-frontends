<script setup lang="ts">
import HistoricoDoBarramento from '../componentes/HistoricoDoBarramento.vue'
import Icone from '../componentes/Icone.vue'
import ModuloRemoto from '../componentes/ModuloRemoto.vue'
import { pode, sessao } from '../estado/sessao.ts'
import { tema } from '../estado/tema.ts'
import { carregarPelaFederacao } from '../modulos/federacao.ts'

const carregar = () => carregarPelaFederacao('relatorios')
</script>

<template>
  <div>
    <div class="cabeca-pagina">
      <div>
        <h1>Relatórios</h1>
        <p>O cabeçalho é do painel. O que está dentro da borda tracejada é o módulo React, buscado agora pela rede.</p>
      </div>
    </div>

    <div v-if="!pode('relatorios:ver')" class="cartao sem-acesso" role="alert">
      <Icone nome="cadeado" :tamanho="28" />
      <h2>Sem acesso aos relatórios</h2>
      <p>
        {{ sessao?.usuario.nome }} não tem a permissão <code>relatorios:ver</code>. O painel nem busca o módulo: não faz sentido baixar
        código que a pessoa não pode usar.
      </p>
    </div>
    <ModuloRemoto v-else nome="relatórios" :carregar="carregar" :sessao="sessao" :tema="tema" />

    <HistoricoDoBarramento />
  </div>
</template>

<style scoped>
.sem-acesso {
  display: grid;
  justify-items: center;
  text-align: center;
  gap: 0.5rem;
  padding: 2.5rem 1rem;
  color: var(--mf-texto-2);
}
.sem-acesso h2 {
  color: var(--mf-texto);
  font-size: 1.1rem;
}
.sem-acesso p {
  max-width: 32rem;
}
code {
  font: 0.85rem var(--mono);
}
</style>
