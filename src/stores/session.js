import { defineStore } from 'pinia'
import { api } from '../api.js'

export const useSession = defineStore('session', {
  state: () => ({ account: null }),
  actions: {
    async restore() {
      // O cookie HttpOnly fica no navegador. Só o perfil vai para a store.
      this.account = (await api.get('/me')).account
    },
    async login({ email, password }) {
      this.account = await api.post('/login', { email, password })
    },
    async logout() {
      await api.post('/logout')
      this.account = null
    },
    async update(fields) {
      this.account = (await api.patch('/me', fields)).account
    },
  },
})
