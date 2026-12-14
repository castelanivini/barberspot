<template>
<main class="auth-layout">
    <aside class="auth-art">
      <a class="wordmark" href="/" aria-label="Barberspot, início"><Scissors :size="24" /> BARBER<span>SPOT</span></a>
      <div class="auth-art-content">
        <div class="art-stamp" aria-hidden="true"><Scissors :size="124" :stroke-width="1" /></div>
        <p>Seu próximo corte<br>começa aqui.</p>
      </div>
      <span class="art-footer"><Clock3 :size="16" /> Agenda aberta 24 horas</span>
    </aside>
    <section class="auth-panel">
      <div class="auth-content">
        <a class="wordmark mobile-brand" href="/" aria-label="Barberspot, início"><Scissors :size="21" /> BARBER<span>SPOT</span></a>
        <h1>{{ authMode === 'login' ? 'Entre na sua conta' : 'Crie sua conta' }}</h1>
        <p class="muted">{{ authMode === 'login' ? 'Acesse a agenda do Barberspot.' : 'Preencha seu cadastro para reservar um horário.' }}</p>
        <form class="form" @submit.prevent="submitAuth">
          <ProfileFields v-if="authMode === 'register'" v-model="form" />
          <label v-else>E-mail<input v-model.trim="form.email" type="email" autocomplete="email" required placeholder="voce@exemplo.com"></label>
          <label>Senha<input v-model="form.password" type="password" :autocomplete="authMode === 'login' ? 'current-password' : 'new-password'" required minlength="8" maxlength="128" :placeholder="authMode === 'login' ? 'Sua senha' : 'Pelo menos 8 caracteres'"></label>
          <button class="primary" :disabled="busy">{{ authMode === 'login' ? 'Entrar' : 'Criar conta' }} <ArrowRight :size="18" /></button>
        </form>
        <p class="auth-switch">
          {{ authMode === 'login' ? 'Primeira vez aqui?' : 'Já tem uma conta?' }}
          <button class="text-button" :disabled="busy" @click="$router.push(authMode === 'login' ? '/cadastro' : '/entrar')">{{ authMode === 'login' ? 'Criar uma conta' : 'Entrar' }}</button>
        </p>
      </div>
    </section>
  </main>
</template>

<script>
import { useSnackbar } from '../stores/snackbar.js'
import { useSession } from '../stores/session.js'
import { actionMixin } from '../mixins/action.js'
import { api } from '../api.js'
import { ArrowRight, Clock3, Scissors } from 'lucide-vue-next'
import ProfileFields from '../components/ProfileFields.vue'

export default {
  name: 'AuthView',
  components: { ArrowRight, Clock3, Scissors, ProfileFields },
  mixins: [actionMixin],

  data() {
    return { form: {} }
  },

  computed: {
    authMode() { return this.$route.name },
    session() { return useSession() },
  },

  methods: {
    submitAuth() {
      this.perform(async () => {
        if (this.authMode === 'register') {
          if (!this.form.photo) throw new Error('Adicione uma foto de perfil.')
          // O cadastro não cria sessão. O login é uma requisição separada.
          await api.post('/register', this.form)
          useSnackbar().show('Conta criada. Entre com seu e-mail e senha.')
          return this.$router.replace('/entrar')
        }
        await this.session.login(this.form)
        await this.$router.replace('/')
      })
    },
  },
}
</script>
