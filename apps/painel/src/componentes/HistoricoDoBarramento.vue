<script setup lang="ts">
import { historico } from '../estado/barramento.ts'

const hora = (ms: number) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

function resumo(dados: unknown): string {
  if (typeof dados !== 'object' || dados === null) return String(dados)
  const d = dados as Record<string, unknown>
  if ('sessao' in d) {
    const s = d.sessao as { usuario?: { nome?: string }; permissoes?: string[] } | null
    return s ? `${s.usuario?.nome ?? '?'} · ${s.permissoes?.length ?? 0} permissões` : 'sem sessão'
  }
  return JSON.stringify(d)
}
</script>

<template>
  <section class="historico" aria-labelledby="historico-titulo">
    <h2 id="historico-titulo">
      Barramento
      <small>o que atravessou a fronteira, do mais novo pro mais velho</small>
    </h2>
    <p v-if="historico.length === 0" class="vazio">Nada ainda. Troque o tema ou clique em algo no relatório.</p>
    <ol v-else aria-live="polite">
      <li v-for="r in historico" :key="r.id" :class="{ recusado: r.recusado }">
        <time>{{ hora(r.quando) }}</time>
        <span class="direcao" :class="r.origem">{{ r.origem === 'painel' ? 'painel → módulo' : 'módulo → painel' }}</span>
        <code class="nome">{{ r.nome }}</code>
        <span class="dados">{{ r.recusado ? `recusado: ${r.recusado}` : resumo(r.dados) }}</span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.historico {
  margin-top: 1.5rem;
}
h2 {
  font-size: 0.95rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.6rem;
  align-items: baseline;
}
small {
  font-weight: 400;
  font-size: 0.78rem;
  color: var(--mf-texto-2);
}
.vazio {
  margin-top: 0.5rem;
  font-size: 0.85rem;
  color: var(--mf-texto-2);
}
ol {
  list-style: none;
  margin-top: 0.6rem;
  max-height: 15rem;
  overflow: auto;
  border: 1px solid var(--mf-linha);
  border-radius: var(--mf-raio);
  background: var(--mf-superficie);
}
li {
  display: grid;
  grid-template-columns: 4.6rem 8.4rem 7.8rem minmax(0, 1fr);
  gap: 0.6rem;
  align-items: center;
  padding: 0.45rem 0.75rem;
  font-size: 0.8rem;
  border-bottom: 1px solid var(--mf-linha);
}
li:last-child {
  border-bottom: 0;
}
time {
  font-family: var(--mono);
  color: var(--mf-texto-2);
}
.direcao {
  font-weight: 600;
  font-size: 0.74rem;
  padding: 0.05rem 0.45rem;
  border-radius: 999px;
  justify-self: start;
}
.direcao.painel {
  background: var(--destaque-suave);
  color: var(--mf-destaque);
}
.direcao.modulo {
  background: var(--react-suave);
  color: var(--react);
}
.nome {
  font-family: var(--mono);
}
.dados {
  color: var(--mf-texto-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.recusado .dados {
  color: var(--mf-perigo);
}
@media (max-width: 640px) {
  li {
    grid-template-columns: auto 1fr;
    gap: 0.15rem 0.6rem;
  }
  .nome,
  .dados {
    grid-column: 1 / -1;
  }
}
</style>
