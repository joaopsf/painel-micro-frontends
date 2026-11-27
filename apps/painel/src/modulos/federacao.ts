import { createInstance } from '@module-federation/runtime'
import { VERSAO_CONTRATO, type ModuloRemoto } from '@painel/contrato'
import { simulacao } from '../estado/simulacao.ts'
import { carregarModulo, resolverUrlDoModulo, type Resultado } from './carregador.ts'

// O painel não declara remotes no build. Ele lê modulos.json em tempo de execução e registra o remote
// na hora: trocar a URL de um módulo (ou voltar uma versão) não exige publicar o painel de novo.
interface EntradaDoManifesto {
  nome: string
  url: string
  exposto: string
}

const federacao = createInstance({ name: 'painel', remotes: [] })

const ORIGENS_LIBERADAS = (import.meta.env.VITE_ORIGENS_LIBERADAS ?? '')
  .split(',')
  .map((o: string) => o.trim())
  .filter(Boolean)

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function lerManifesto(id: string): Promise<EntradaDoManifesto> {
  const resposta = await fetch(`${import.meta.env.BASE_URL}modulos.json`, { cache: 'no-cache' })
  if (!resposta.ok) throw new Error(`modulos.json respondeu ${resposta.status}`)
  const manifesto = (await resposta.json()) as Record<string, EntradaDoManifesto | undefined>
  const entrada = manifesto[id]
  if (!entrada) throw new Error(`o módulo "${id}" não está no modulos.json`)
  return entrada
}

export function carregarPelaFederacao(id: string): Promise<Resultado> {
  // Lê a simulação na hora de buscar: "tentar de novo" depois de desligar o "fora do ar" já pega a URL certa.
  const { foraDoAr, redeLenta, contratoAntigo } = simulacao
  return carregarModulo({
    versaoDoPainel: VERSAO_CONTRATO,
    tempoLimiteMs: 10_000,
    async buscar() {
      if (redeLenta) await esperar(2500)
      const entrada = await lerManifesto(id)
      // "Fora do ar" aponta pra um endereço que não existe: o erro que aparece é o de verdade.
      const caminho = foraDoAr ? entrada.url.replace('remoteEntry.js', 'fora-do-ar/remoteEntry.js') : entrada.url
      const url = resolverUrlDoModulo(caminho, new URL(import.meta.env.BASE_URL, location.href).href, ORIGENS_LIBERADAS)
      federacao.registerRemotes([{ name: entrada.nome, entry: url, type: 'module' }], { force: true })
      const modulo = await federacao.loadRemote<ModuloRemoto>(`${entrada.nome}/${entrada.exposto.replace(/^\.\//, '')}`)
      if (!modulo) throw new Error(`não deu pra carregar ${url}`)
      // Simula um deploy do módulo feito com a versão 1 do contrato.
      return contratoAntigo ? { ...modulo, versaoContrato: '1.4.0' } : modulo
    },
  })
}
