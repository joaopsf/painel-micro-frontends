// Ícones de traço com currentColor. O módulo tem os dele: não importa nada do painel.
const CAMINHOS = {
  abrir: 'M7 17 17 7M9 7h8v8',
  baixar: 'M12 4v11m0 0-4-4m4 4 4-4M5 19h14',
  cadeado: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z',
  alerta: 'M12 9v4m0 3.5v.5M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z',
  reiniciar: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4',
} as const

export type NomeDoIcone = keyof typeof CAMINHOS

export function Icone({ nome, tamanho = 18 }: { nome: NomeDoIcone; tamanho?: number }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={CAMINHOS[nome]} />
    </svg>
  )
}
