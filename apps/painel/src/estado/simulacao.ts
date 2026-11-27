import { reactive } from 'vue'

// Chaves do menu "Simular". Vale até recarregar a página, de propósito: ninguém fica preso num "fora do ar".
export const simulacao = reactive({
  foraDoAr: false,
  redeLenta: false,
  contratoAntigo: false,
})
