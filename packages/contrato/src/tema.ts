export type Tema = 'claro' | 'escuro'

// Nomes das CSS custom properties que o painel define e o módulo usa.
// Custom properties atravessam o Shadow DOM por herança, então o módulo pinta com as cores do painel
// sem receber nenhuma folha de estilo dele.
export const TOKENS_TEMA = [
  '--mf-fundo',
  '--mf-superficie',
  '--mf-superficie-2',
  '--mf-texto',
  '--mf-texto-2',
  '--mf-linha',
  '--mf-destaque',
  '--mf-destaque-texto',
  '--mf-ok',
  '--mf-perigo',
  '--mf-raio',
  '--mf-fonte',
] as const

export type TokenTema = (typeof TOKENS_TEMA)[number]
