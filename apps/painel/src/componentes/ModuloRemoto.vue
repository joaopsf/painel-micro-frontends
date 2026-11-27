<script setup lang="ts">
import type { Barramento, CanalDoModuloControlado, Desmontar, Sessao, Tema } from '@painel/contrato'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { barramento as barramentoDoPainel } from '../estado/barramento.ts'
import type { Resultado } from '../modulos/carregador.ts'
import Icone from './Icone.vue'

const props = withDefaults(
  defineProps<{
    nome: string
    carregar: () => Promise<Resultado>
    sessao: Sessao | null
    tema: Tema
    barramento?: Barramento
  }>(),
  { barramento: () => barramentoDoPainel },
)

type Falha = { titulo: string; texto: string; detalhe: string; incompativel?: boolean }
type Estado = { fase: 'carregando' } | { fase: 'pronto'; versao: string; aviso?: string } | { fase: 'falhou'; falha: Falha }

const estado = shallowRef<Estado>({ fase: 'carregando' })
const alvo = ref<HTMLElement | null>(null)
const tentativa = ref(0)
let desmontar: Desmontar | null = null
let canal: CanalDoModuloControlado | null = null
let saiu = false

function falhaDe(r: Exclude<Resultado, { tipo: 'pronto' }>): Falha {
  if (r.tipo === 'incompativel') {
    return {
      titulo: 'Versão do módulo incompatível',
      texto: `O módulo foi publicado com o contrato ${r.versaoDoModulo}. Pra não quebrar a tela, o painel não abriu.`,
      detalhe: r.motivo,
      incompativel: true,
    }
  }
  const textos = {
    'fora-do-ar': [
      'O módulo de relatórios está fora do ar',
      'Não deu pra buscar o código do módulo. O resto do painel continua funcionando.',
    ],
    'tempo-esgotado': ['O módulo demorou demais pra responder', 'Pode ser a rede. O resto do painel continua funcionando.'],
    'formato-invalido': ['O módulo respondeu num formato inesperado', 'O arquivo chegou, mas não é um módulo que o painel saiba montar.'],
  } as const
  const [titulo, texto] = textos[r.motivo]
  return { titulo, texto, detalhe: r.detalhe }
}

function limpar() {
  try {
    desmontar?.()
  } catch (erro) {
    console.error('[painel] erro ao desmontar o módulo', erro)
  }
  desmontar = null
  canal?.encerrar()
  canal = null
}

async function tentar() {
  limpar()
  const minha = ++tentativa.value
  estado.value = { fase: 'carregando' }
  const resultado = await props.carregar()
  // Se a pessoa saiu da tela ou clicou de novo enquanto carregava, esta resposta não vale mais.
  if (saiu || minha !== tentativa.value) return
  if (resultado.tipo !== 'pronto') {
    estado.value = { fase: 'falhou', falha: falhaDe(resultado) }
    return
  }

  estado.value = { fase: 'pronto', versao: resultado.modulo.versaoContrato, aviso: resultado.aviso }
  await nextTick()
  if (saiu || minha !== tentativa.value || !alvo.value) return
  canal = props.barramento.abrirCanalDoModulo()
  try {
    desmontar = resultado.modulo.montar(alvo.value, { barramento: canal, sessao: props.sessao, tema: props.tema })
  } catch (erro) {
    limpar()
    estado.value = {
      fase: 'falhou',
      falha: {
        titulo: 'O módulo carregou, mas quebrou ao abrir',
        texto: 'O erro ficou contido aqui. O resto do painel continua funcionando.',
        detalhe: erro instanceof Error ? erro.message : String(erro),
      },
    }
  }
}

const rotulo = computed(() => (estado.value.fase === 'pronto' ? `contrato ${estado.value.versao}` : 'carregando…'))

onMounted(tentar)
onBeforeUnmount(() => {
  saiu = true
  limpar()
})
</script>

<template>
  <section class="fronteira" :aria-label="`Módulo ${nome}`">
    <div class="etiqueta" aria-hidden="true">
      <span class="ponto" :class="estado.fase"></span>
      Módulo React · publicado à parte · {{ estado.fase === 'falhou' ? 'indisponível' : rotulo }}
    </div>

    <div v-if="estado.fase === 'carregando'" class="esqueleto" role="status" aria-busy="true">
      <span class="so-leitor">Carregando o módulo de relatórios…</span>
      <div class="linha titulo"></div>
      <div class="linha curta"></div>
      <div class="kpis">
        <div v-for="n in 4" :key="n" class="bloco"></div>
      </div>
      <div v-for="n in 6" :key="n" class="linha tabela"></div>
    </div>

    <div v-else-if="estado.fase === 'falhou'" class="falha" role="alert">
      <div class="desenho" aria-hidden="true">
        <Icone :nome="estado.falha.incompativel ? 'alerta' : 'desligado'" :tamanho="34" />
      </div>
      <h2>{{ estado.falha.titulo }}</h2>
      <p>{{ estado.falha.texto }}</p>
      <button type="button" class="botao primario" @click="tentar">
        <Icone nome="reiniciar" />
        Tentar de novo
      </button>
      <details>
        <summary>Detalhe técnico</summary>
        <code>{{ estado.falha.detalhe }}</code>
      </details>
    </div>

    <template v-else>
      <p v-if="estado.aviso" class="aviso-versao" role="note">
        <Icone nome="alerta" :tamanho="16" />
        {{ estado.aviso }}
      </p>
      <div :key="tentativa" ref="alvo" class="alvo" data-testid="alvo-do-modulo"></div>
    </template>
  </section>
</template>

<style scoped>
.fronteira {
  position: relative;
  border: 1.5px dashed var(--linha-forte);
  border-radius: calc(var(--mf-raio) + 4px);
  padding: 1.6rem 1.1rem 1.1rem;
  background: var(--mf-superficie);
}
.etiqueta {
  position: absolute;
  top: -0.7rem;
  left: 0.9rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.1rem 0.6rem;
  font: 600 0.7rem/1.6 var(--mono);
  color: var(--mf-texto-2);
  background: var(--mf-fundo);
  border: 1px solid var(--linha-forte);
  border-radius: 999px;
  max-width: calc(100% - 1.8rem);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ponto {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--aviso);
  flex: none;
}
.ponto.pronto {
  background: var(--mf-ok);
}
.ponto.falhou {
  background: var(--mf-perigo);
}

.esqueleto {
  display: grid;
  gap: 0.7rem;
}
.esqueleto .linha,
.esqueleto .bloco {
  border-radius: 8px;
  background: linear-gradient(90deg, var(--mf-superficie-2) 0%, var(--linha) 50%, var(--mf-superficie-2) 100%);
  background-size: 200% 100%;
  animation: brilho 1.3s ease-in-out infinite;
}
.linha.titulo {
  height: 1.4rem;
  width: 45%;
}
.linha.curta {
  height: 0.8rem;
  width: 70%;
}
.linha.tabela {
  height: 2.2rem;
}
.kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.6rem;
  margin: 0.3rem 0;
}
.bloco {
  height: 4rem;
}
@keyframes brilho {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: -100% 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .esqueleto .linha,
  .esqueleto .bloco {
    animation: none;
  }
}

.falha {
  display: grid;
  justify-items: center;
  text-align: center;
  gap: 0.6rem;
  padding: 2rem 0.5rem 1rem;
}
.desenho {
  width: 4.5rem;
  height: 4.5rem;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: var(--mf-perigo);
  background: var(--perigo-suave);
  margin-bottom: 0.3rem;
}
.falha h2 {
  font-size: 1.15rem;
}
.falha p {
  color: var(--mf-texto-2);
  max-width: 34rem;
}
.falha .botao {
  margin-top: 0.4rem;
}
details {
  margin-top: 0.4rem;
  font-size: 0.8rem;
  color: var(--mf-texto-2);
  max-width: 100%;
}
summary {
  cursor: pointer;
  min-height: 32px;
  display: inline-flex;
  align-items: center;
}
code {
  display: block;
  margin-top: 0.3rem;
  font-family: var(--mono);
  overflow-wrap: anywhere;
}
.aviso-versao {
  display: flex;
  gap: 0.5rem;
  align-items: flex-start;
  padding: 0.6rem 0.8rem;
  margin-bottom: 1rem;
  border-radius: 10px;
  background: var(--aviso-suave);
  font-size: 0.85rem;
}

@media (max-width: 560px) {
  .fronteira {
    padding: 1.5rem 0.75rem 0.85rem;
  }
  .kpis {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
