<template>
<div v-if="session.account" class="shell">
    <header class="site-header">
      <div class="header-inner">
        <a class="wordmark" href="/" aria-label="Barberspot, início"><Scissors :size="23" /> BARBER<span>SPOT</span></a>
        <nav aria-label="Menu principal">
          <button :disabled="busy" :aria-current="$route.name === 'agenda' ? 'page' : undefined" @click="$router.push({ name: 'agenda' })"><CalendarDays :size="17" /> Agenda</button>
          <button v-if="session.account.role === 'admin'" :disabled="busy" :aria-current="$route.name === 'clients' ? 'page' : undefined" @click="$router.push({ name: 'clients' })"><UsersRound :size="17" /> Profissionais</button>
          <button :disabled="busy" :aria-current="$route.name === 'profile' ? 'page' : undefined" @click="$router.push({ name: 'profile' })"><UserRound :size="17" /> Perfil</button>
        </nav>
        <button class="icon-button sign-out" title="Sair da conta" aria-label="Sair da conta" :disabled="busy" @click="signOut"><LogOut :size="19" /></button>
      </div>
    </header>
    <main class="page">
      <RouterView />
    </main>
  </div>
</template>

<script>
import { useSession } from '../stores/session.js'
import { actionMixin } from '../mixins/action.js'
import { CalendarDays, LogOut, Scissors, UserRound, UsersRound } from 'lucide-vue-next'

export default {
  name: 'AccountLayout',
  components: { CalendarDays, LogOut, Scissors, UserRound, UsersRound },
  mixins: [actionMixin],

  computed: {
    session() { return useSession() },
  },
  methods: {
    signOut() {
      this.perform(async () => {
        await this.session.logout()
        await this.$router.replace('/entrar')
      })
    },
  },
}
</script>
