import { createRouter, createWebHistory } from 'vue-router'
import { useSession } from './stores/session.js'
import AuthView from './views/AuthView.vue'
import AccountLayout from './layouts/AccountLayout.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/entrar', name: 'login', component: AuthView },
    { path: '/cadastro', name: 'register', component: AuthView },
    {
      path: '/', component: AccountLayout, meta: { protected: true },
      children: [
        { path: '', redirect: () => useSession().account?.role === 'user' ? '/perfil' : '/agenda' },
        { path: 'perfil', name: 'profile', component: () => import('./views/ProfileView.vue') },
        { path: 'agenda', name: 'agenda', component: () => import('./views/AgendaView.vue') },
        { path: 'profissionais', alias: '/contas', name: 'clients', meta: { admin: true }, component: () => import('./views/AccountsView.vue') },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// A API também verifica o papel da conta em cada requisição administrativa.
router.beforeEach(to => {
  const { account } = useSession()
  if (!account && to.meta.protected) return '/entrar'
  if (account && (!to.meta.protected || (to.meta.admin && account.role !== 'admin'))) return '/'
})
