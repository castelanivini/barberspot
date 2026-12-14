<template>
    <form class="form" @submit.prevent="changePassword">
      <label>Senha atual<input v-model="fields.currentPassword" type="password" autocomplete="current-password" required maxlength="128"></label>
      <label>Nova senha<input v-model="fields.newPassword" type="password" autocomplete="new-password" required minlength="8" maxlength="128"></label>
      <small>Use pelo menos 8 caracteres. Você precisará entrar novamente em todos os dispositivos.</small>
      <div class="form-actions"><button class="primary" :disabled="busy">Alterar senha</button></div>
    </form>
</template>

<script>
import { useSnackbar } from '../stores/snackbar.js'
import { api } from '../api.js'
import { useSession } from '../stores/session.js'
import { actionMixin } from '../mixins/action.js'

export default {
  name: 'PasswordForm',
  mixins: [actionMixin],

  data() {
    return { fields: {} }
  },

  computed: {
    session() { return useSession() },
  },

  methods: {
    changePassword() {
      this.perform(async () => {
        const result = await api.patch('/me/password', this.fields)
        // A API revogou todas as sessões, inclusive a deste navegador.
        this.session.account = null
        useSnackbar().show(result.msg)
        await this.$router.replace('/entrar')
      })
    },
  },
}
</script>
