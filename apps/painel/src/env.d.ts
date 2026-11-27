/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Origens extras de onde o painel aceita carregar módulos, separadas por vírgula (ex.: https://cdn.exemplo.com).
  readonly VITE_ORIGENS_LIBERADAS?: string
}
