<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Icone from '../componentes/Icone.vue'
import { acharCliente } from '../dados/clientes.ts'

const props = defineProps<{ id: string }>()
const rota = useRoute()
const cliente = computed(() => acharCliente(props.id))
const veioDoModulo = computed(() => rota.query.de === 'relatorios')
const data = (dia: string) => new Date(`${dia}T12:00:00`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
</script>

<template>
  <div>
    <RouterLink :to="veioDoModulo ? { name: 'relatorios' } : { name: 'clientes' }" class="voltar">
      <Icone nome="voltar" :tamanho="16" />
      {{ veioDoModulo ? 'Voltar pros relatórios' : 'Todos os clientes' }}
    </RouterLink>

    <p v-if="veioDoModulo" class="origem" role="status">
      <Icone nome="pulso" :tamanho="16" />
      Aberto a pedido do módulo de relatórios: ele emitiu <code>cliente:abrir</code> e o painel navegou.
    </p>

    <article v-if="cliente" class="cartao ficha" aria-labelledby="nome-cliente">
      <h1 id="nome-cliente">{{ cliente.nome }}</h1>
      <dl>
        <div>
          <dt>Código</dt>
          <dd>
            <code>{{ cliente.id }}</code>
          </dd>
        </div>
        <div>
          <dt>Segmento</dt>
          <dd>{{ cliente.segmento }}</dd>
        </div>
        <div>
          <dt>Cidade</dt>
          <dd>{{ cliente.cidade }}</dd>
        </div>
        <div>
          <dt>Contato</dt>
          <dd>{{ cliente.contato }}</dd>
        </div>
        <div>
          <dt>Plano</dt>
          <dd>{{ cliente.plano }}</dd>
        </div>
        <div>
          <dt>Cliente desde</dt>
          <dd>{{ data(cliente.desde) }}</dd>
        </div>
      </dl>
    </article>
    <div v-else class="cartao">
      <h1>Cliente não encontrado</h1>
      <p>
        O código <code>{{ id }}</code> não está no cadastro do painel.
      </p>
    </div>
  </div>
</template>

<style scoped>
.voltar {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  color: var(--mf-texto-2);
}
.voltar:hover {
  color: var(--mf-destaque);
}
.origem {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-wrap: wrap;
  margin: 0.25rem 0 1rem;
  padding: 0.6rem 0.8rem;
  border-radius: 10px;
  background: var(--react-suave);
  color: var(--mf-texto);
  font-size: 0.88rem;
}
code {
  font: 0.82rem var(--mono);
}
.ficha h1 {
  margin-bottom: 1rem;
}
dl {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
  gap: 0.9rem 1.5rem;
}
dt {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--mf-texto-2);
}
dd {
  font-weight: 600;
}
</style>
