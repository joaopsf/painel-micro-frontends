// Contrato entre o painel (host) e os módulos remotos.
// É a única coisa que os dois lados conhecem um do outro: o módulo não importa nada do painel e vice-versa.
export * from './versao.ts'
export * from './sessao.ts'
export * from './tema.ts'
export * from './eventos.ts'
export * from './barramento.ts'
export * from './modulo.ts'
