import { ref } from 'vue'

export interface Aviso {
  id: number
  texto: string
  tipo: 'info' | 'sucesso' | 'erro'
}

export const avisos = ref<Aviso[]>([])
let proximo = 1

export function avisar(texto: string, tipo: Aviso['tipo'] = 'info', duracaoMs = 4500) {
  const id = proximo++
  avisos.value = [...avisos.value.slice(-2), { id, texto, tipo }]
  setTimeout(() => dispensar(id), duracaoMs)
}

export function dispensar(id: number) {
  avisos.value = avisos.value.filter((a) => a.id !== id)
}
