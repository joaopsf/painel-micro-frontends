import { createRouter, type RouterHistory } from 'vue-router'
import { sessao } from './estado/sessao.ts'

export function criarRoteador(historico: RouterHistory) {
  const roteador = createRouter({
    history: historico,
    routes: [
      { path: '/entrar', name: 'entrar', component: () => import('./paginas/Entrar.vue'), meta: { publica: true } },
      { path: '/', name: 'inicio', component: () => import('./paginas/Inicio.vue') },
      { path: '/clientes', name: 'clientes', component: () => import('./paginas/Clientes.vue') },
      { path: '/clientes/:id', name: 'cliente', component: () => import('./paginas/Cliente.vue'), props: true },
      { path: '/relatorios', name: 'relatorios', component: () => import('./paginas/Relatorios.vue') },
      { path: '/:qualquer(.*)', redirect: '/' },
    ],
    scrollBehavior: () => ({ top: 0 }),
  })

  roteador.beforeEach((para) => {
    if (!para.meta.publica && !sessao.value) return { name: 'entrar', query: { voltar: para.fullPath } }
    if (para.name === 'entrar' && sessao.value) return { name: 'inicio' }
    return true
  })

  return roteador
}
