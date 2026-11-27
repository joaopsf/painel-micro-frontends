// Cadastro de exemplo. Os ids batem com os do módulo de relatórios porque, num produto real,
// os dois leriam da mesma API.
export interface Cliente {
  id: string
  nome: string
  segmento: string
  cidade: string
  contato: string
  desde: string
  plano: 'Essencial' | 'Profissional' | 'Empresa'
}

export const CLIENTES: Cliente[] = [
  {
    id: 'c-101',
    nome: 'Padaria Dois Irmãos',
    segmento: 'Alimentação',
    cidade: 'Belo Horizonte, MG',
    contato: 'Marcos',
    desde: '2021-03-10',
    plano: 'Essencial',
  },
  {
    id: 'c-102',
    nome: 'Clínica Vida Plena',
    segmento: 'Saúde',
    cidade: 'Contagem, MG',
    contato: 'Dra. Helena',
    desde: '2019-08-01',
    plano: 'Empresa',
  },
  {
    id: 'c-103',
    nome: 'Auto Peças Rocha',
    segmento: 'Varejo',
    cidade: 'Betim, MG',
    contato: 'Rogério',
    desde: '2022-01-17',
    plano: 'Profissional',
  },
  {
    id: 'c-104',
    nome: 'Escola Pequeno Saber',
    segmento: 'Educação',
    cidade: 'Belo Horizonte, MG',
    contato: 'Patrícia',
    desde: '2020-02-03',
    plano: 'Empresa',
  },
  {
    id: 'c-105',
    nome: 'Mercado Bom Preço',
    segmento: 'Varejo',
    cidade: 'Sete Lagoas, MG',
    contato: 'Seu Antônio',
    desde: '2018-11-20',
    plano: 'Profissional',
  },
  {
    id: 'c-106',
    nome: 'Studio Fit',
    segmento: 'Academia',
    cidade: 'Nova Lima, MG',
    contato: 'Juliana',
    desde: '2024-05-06',
    plano: 'Essencial',
  },
  {
    id: 'c-107',
    nome: 'Ótica Visão Clara',
    segmento: 'Varejo',
    cidade: 'Belo Horizonte, MG',
    contato: 'Fernando',
    desde: '2023-09-12',
    plano: 'Essencial',
  },
  {
    id: 'c-108',
    nome: 'Construtora Alicerce',
    segmento: 'Construção',
    cidade: 'Lagoa Santa, MG',
    contato: 'Eng. Ricardo',
    desde: '2017-06-28',
    plano: 'Empresa',
  },
]

export function acharCliente(id: string): Cliente | undefined {
  return CLIENTES.find((c) => c.id === id)
}
