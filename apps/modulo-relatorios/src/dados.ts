import { somarDias, type Fatura } from './relatorio.ts'

// Faturas de exemplo. Num produto real viriam da mesma API que o painel usa;
// os ids dos clientes batem com os do cadastro do painel por isso.
const CLIENTES = [
  { id: 'c-101', nome: 'Padaria Dois Irmãos', mensal: 89000, atrasa: 0.05 },
  { id: 'c-102', nome: 'Clínica Vida Plena', mensal: 420000, atrasa: 0.2 },
  { id: 'c-103', nome: 'Auto Peças Rocha', mensal: 156000, atrasa: 0.45 },
  { id: 'c-104', nome: 'Escola Pequeno Saber', mensal: 310000, atrasa: 0.1 },
  { id: 'c-105', nome: 'Mercado Bom Preço', mensal: 238000, atrasa: 0 },
  { id: 'c-106', nome: 'Studio Fit', mensal: 64000, atrasa: 0.6 },
  { id: 'c-107', nome: 'Ótica Visão Clara', mensal: 112000, atrasa: 0.15 },
  { id: 'c-108', nome: 'Construtora Alicerce', mensal: 590000, atrasa: 0.3 },
]

// Sorteio com semente: os mesmos números a cada visita, sem depender de Math.random.
function sorteador(semente: number) {
  let s = semente
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

export function gerarFaturas(hoje: string): Fatura[] {
  const faturas: Fatura[] = []
  CLIENTES.forEach((c, i) => {
    const sorte = sorteador(i + 7)
    // Uma fatura a cada 15 dias no último ano, com valor variando 20% pra cima ou pra baixo.
    for (let n = 0; n < 26; n++) {
      const vencimento = somarDias(hoje, -(n * 15 + i * 2))
      const valor = Math.round((c.mensal / 2) * (0.8 + sorte() * 0.4))
      const atrasou = sorte() < c.atrasa
      faturas.push({
        id: `${c.id}-${n}`,
        clienteId: c.id,
        clienteNome: c.nome,
        valor,
        vencimento,
        pagaEm: atrasou ? null : somarDias(vencimento, -Math.floor(sorte() * 3)),
      })
    }
  })
  return faturas
}
