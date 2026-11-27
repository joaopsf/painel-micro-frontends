import { createApp } from 'vue'
import { createWebHashHistory } from 'vue-router'
import App from './App.vue'
import './estilo.css'
import { criarRoteador } from './router.ts'

// Hash na URL porque o GitHub Pages não sabe redirecionar rotas do painel pro index.html.
createApp(App).use(criarRoteador(createWebHashHistory())).mount('#app')
