export type Permissao = 'relatorios:ver' | 'relatorios:exportar' | 'clientes:ver' | 'valores:ver'

export interface Usuario {
  id: string
  nome: string
  email: string
  cargo: string
}

// O que o módulo recebe do login. Não vai token: quem fala com a API em nome da pessoa é o painel.
export interface Sessao {
  usuario: Usuario
  permissoes: readonly Permissao[]
  expiraEm: string
}

export function pode(sessao: Sessao | null, permissao: Permissao): boolean {
  return sessao !== null && sessao.permissoes.includes(permissao)
}
