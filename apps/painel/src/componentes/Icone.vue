<script setup lang="ts">
// Ícones de traço com currentColor, sem biblioteca.
const CAMINHOS = {
  inicio: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  clientes:
    'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM21 19v-1a4 4 0 0 0-3-3.9M15.5 3.1a3.5 3.5 0 0 1 0 6.8',
  relatorios: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  sol: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  lua: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z',
  simular: 'M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7 15h10',
  sair: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11',
  entrar: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3',
  reiniciar: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4',
  cadeado: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z',
  alerta: 'M12 9v4m0 3.5v.5M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z',
  desligado: 'M3 3l18 18M8.5 8.5A5 5 0 0 0 6 13a4 4 0 0 0 .5 8H17M20.5 18.5A4 4 0 0 0 17.5 13 6 6 0 0 0 10 6.1',
  voltar: 'M19 12H5M11 18l-6-6 6-6',
  ajuda: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.5',
  fechar: 'M6 6l12 12M18 6 6 18',
  seta: 'M5 12h14M13 6l6 6-6 6',
  pulso: 'M3 12h4l3-8 4 16 3-8h4',
} as const

withDefaults(defineProps<{ nome: keyof typeof CAMINHOS; tamanho?: number }>(), { tamanho: 18 })
</script>

<template>
  <svg
    :width="tamanho"
    :height="tamanho"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
    class="icone"
  >
    <path :d="CAMINHOS[nome]" />
  </svg>
</template>

<style scoped>
.icone {
  flex: none;
}
</style>
