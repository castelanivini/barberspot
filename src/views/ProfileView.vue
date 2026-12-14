<template>
  <header class="view-heading"><h1>Meu perfil</h1></header>
  <div class="profile-content">
    <section class="panel">
      <header class="profile-heading">
        <img :src="session.account.photo" alt="" width="64" height="64">
        <div><h2>{{ session.account.name }}</h2><p class="muted">{{ session.account.email }}</p></div>
      </header>
      <div class="switcher" aria-label="Configurações do perfil">
        <button :aria-pressed="section === 'profile'" :disabled="busy" @click="section = 'profile'">Dados pessoais</button>
        <button :aria-pressed="section === 'password'" :disabled="busy" @click="section = 'password'">Senha</button>
      </div>
      <form v-if="section === 'profile'" class="form" @submit.prevent="save">
        <ProfileFields v-model="form" />
        <div class="form-actions">
          <button class="secondary" type="button" :disabled="busy || !changed" @click="reset">Descartar alterações</button>
          <button class="primary" :disabled="busy || !changed">Salvar alterações <Check :size="18" /></button>
        </div>
      </form>
      <PasswordForm v-else />
    </section>
  </div>
</template>

<script>
import { useSnackbar } from '../stores/snackbar.js'
import { Check } from 'lucide-vue-next'
import ProfileFields from '../components/ProfileFields.vue'
import PasswordForm from '../components/PasswordForm.vue'
import { useSession } from '../stores/session.js'
import { actionMixin } from '../mixins/action.js'

export default {
  name: 'ProfileView',
  components: { Check, ProfileFields, PasswordForm },
  mixins: [actionMixin],

  data() {
    // Apenas os campos editáveis são enviados ao PATCH.
    const { name, email, age, photo } = useSession().account
    return { section: 'profile', form: { name, email, age, photo } }
  },

  computed: {
    session() { return useSession() },
    changed() { return Object.keys(this.form).some(key => this.form[key] !== this.session.account[key]) },
  },

  methods: {
    reset() {
      const { name, email, age, photo } = this.session.account
      this.form = { name, email, age, photo }
    },
    save() {
      this.perform(async () => {
        await this.session.update(this.form)
        this.reset()
        useSnackbar().show('Perfil atualizado.')
      })
    },
  },
}
</script>

<style scoped>
.profile-content { max-width: 44rem; margin: 1.6rem auto; }
.profile-heading { display:flex; align-items:center; gap:1rem; padding-bottom:1.4rem; overflow-wrap:anywhere; }
.profile-heading img { border-radius:50%; width:64px; height:64px; object-fit:cover; }
</style>
