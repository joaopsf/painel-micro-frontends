import type { Tema } from '@painel/contrato'
import { ref, watch } from 'vue'
import { barramento } from './barramento.ts'

const CHAVE = 'painel-micro-frontends:tema'

function inicial(): Tema {
  try {
    const guardado = localStorage.getItem(CHAVE)
    if (guardado === 'claro' || guardado === 'escuro') return guardado
  } catch {
    // sem acesso ao armazenamento: segue a preferência do sistema
  }
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro'
}

export const tema = ref<Tema>(inicial())

// O tema chega no módulo por dois caminhos:
// 1. CSS: as custom properties --mf-* mudam no <html> e o Shadow DOM do módulo herda;
// 2. evento: "tema:mudou", pra o que o módulo decide em JavaScript.
export function aplicarTema(atual: Tema) {
  document.documentElement.dataset.tema = atual
  document.documentElement.style.colorScheme = atual === 'escuro' ? 'dark' : 'light'
}

aplicarTema(tema.value)
watch(tema, (atual) => {
  aplicarTema(atual)
  try {
    localStorage.setItem(CHAVE, atual)
  } catch {
    // tudo bem não lembrar
  }
  barramento.painel.emitir('tema:mudou', { tema: atual })
})

export function alternarTema() {
  tema.value = tema.value === 'claro' ? 'escuro' : 'claro'
}
