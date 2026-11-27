import { criarBarramento, type RegistroDeEvento } from '@painel/contrato'
import { shallowRef } from 'vue'

// Um barramento só pro painel inteiro. Cada módulo montado ganha um canal próprio, que é fechado ao desmontar.
export const barramento = criarBarramento({
  aoErrar: (erro, evento) => console.error(`[barramento] erro num ouvinte de "${evento}"`, erro),
})

// Últimos eventos, pra mostrar na tela o que atravessa a fronteira.
export const historico = shallowRef<(RegistroDeEvento & { id: number })[]>([])
let sequencia = 0
barramento.espiar((registro) => {
  historico.value = [{ ...registro, id: ++sequencia }, ...historico.value].slice(0, 30)
})
