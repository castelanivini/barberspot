import { useSnackbar } from './stores/snackbar.js'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createVuetify } from 'vuetify'
import 'vuetify/styles'
import './style.css'
import App from './App.vue'
import { router } from './router.js'
import { useSession } from './stores/session.js'

const app = createApp(App)
app.use(createPinia())
app.use(createVuetify())

// Restaura a sessão antes da primeira decisão de navegação.
const session = useSession()
window.addEventListener('session-expired', () => {
  if (!session.account) return
  session.account = null
  useSnackbar().show('Sua sessão expirou. Entre novamente.', true)
  router.replace('/entrar')
})
session.restore().catch(error => {
  if (error.status !== 401) useSnackbar().show(error.message, true)
}).finally(() => {
  app.use(router)
  app.mount('#app')
})
