<script setup lang="ts">
// Caixa "Teste em 1 minuto": diz pra quem chega pelo link o que o app faz e o que testar.
// Quem decide se ela aparece é o App (lembra no aparelho e reabre pelo "Como testar").
defineEmits<{ fechar: [] }>()
</script>

<template>
  <section class="guia" aria-labelledby="guia-titulo">
    <div class="cabeca">
      <h2 id="guia-titulo">Teste em 1 minuto</h2>
      <button type="button" class="fechar" aria-label="Fechar o guia" @click="$emit('fechar')">×</button>
    </div>
    <p class="oque">
      Este painel é Vue. A tela de Relatórios é um app React publicado em outra pasta e carregado na hora, por Module Federation. Os dois só
      se conhecem por um contrato: sessão, tema e eventos.
    </p>
    <ol>
      <li>Entre como <b>Ana</b> e abra <b>Relatórios</b>: o painel mostra o esqueleto enquanto busca o módulo.</li>
      <li>Troque o <b>tema</b> no topo: o módulo muda junto, sem recarregar.</li>
      <li>Clique em <b>Abrir</b> num cliente do relatório: o módulo pede e o painel navega.</li>
      <li>
        Em <b>Simular</b>, ligue <b>Módulo fora do ar</b> e abra Relatórios de novo: o aviso fica só no espaço do módulo. Desligue e clique
        em <b>Tentar de novo</b>.
      </li>
    </ol>
    <p class="reparar">
      <b>Repare:</b> com o relatório aberto, troque pra <b>Bruno</b> no menu do usuário. Os valores em reais e o exportar somem na hora,
      porque o módulo recebe a sessão nova pelo barramento. Tudo o que passa aparece em <b>Barramento</b>, embaixo.
    </p>
    <button type="button" class="botao primario" @click="$emit('fechar')">Entendi</button>
  </section>
</template>

<style scoped>
.guia {
  background: var(--destaque-suave);
  border: 1px solid var(--destaque-borda);
  border-radius: var(--mf-raio);
  padding: 1rem 1.1rem 1.1rem;
  margin-bottom: 1.25rem;
}
.cabeca {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
h2 {
  font-size: 1rem;
}
.fechar {
  width: 44px;
  height: 44px;
  margin: -0.5rem -0.5rem -0.5rem 0;
  border: 0;
  background: none;
  font-size: 1.5rem;
  line-height: 1;
  color: var(--mf-texto-2);
  border-radius: 10px;
}
.fechar:hover {
  color: var(--mf-texto);
}
.oque {
  color: var(--mf-texto-2);
  font-size: 0.92rem;
}
ol {
  margin: 0.7rem 0 0 1.25rem;
  display: grid;
  gap: 0.35rem;
  font-size: 0.92rem;
}
.reparar {
  margin: 0.7rem 0 0.9rem;
  font-size: 0.88rem;
  color: var(--mf-texto-2);
}
</style>
