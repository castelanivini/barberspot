<template>
  <header class="view-heading">
    <h1>Profissionais</h1>
    <button class="primary" @click="open()">Novo profissional</button>
  </header>
  <p v-if="busy" role="status">Carregando…</p>
  <button v-else-if="!accounts" class="secondary mt-6" @click="load">Tentar novamente</button>
  <p v-else-if="!accounts.length" class="panel mt-6">Nenhum profissional cadastrado.</p>
  <div v-else class="clients-grid">
    <button v-for="person in accounts" :key="person.id" class="panel client-card text-left" @click="open(person)">
      <img :src="person.photo" alt="" width="54" height="54">
      <span class="grid gap-1"><strong>{{ person.name }}</strong>{{ person.email }}<span class="underline">Editar</span></span>
    </button>
  </div>
  <VDialog v-model="editing" max-width="520" :persistent="busy" aria-label="Dados do profissional">
    <section class="panel">
      <h2>{{ selectedId ? 'Editar profissional' : 'Novo profissional' }}</h2>
      <form class="form" @submit.prevent="save">
        <ProfileFields v-model="form" />
        <label v-if="!selectedId">Senha inicial<input v-model="form.password" type="password" autocomplete="new-password" required minlength="8" maxlength="128"></label>
        <div class="form-actions">
          <button type="button" class="secondary" :disabled="busy" @click="editing = false">Cancelar</button>
          <button class="primary" :disabled="busy">Salvar</button>
        </div>
      </form>
    </section>
  </VDialog>
</template>

<script>
import { VDialog } from 'vuetify/components/VDialog'
import ProfileFields from '../components/ProfileFields.vue'
import { api } from '../api.js'
import { actionMixin } from '../mixins/action.js'
import { useSnackbar } from '../stores/snackbar.js'

const path = '/admin/professionals'
export default {
  name: 'AccountsView',
  components: { VDialog, ProfileFields },
  mixins: [actionMixin],
  data() { return { accounts: null, editing: false, selectedId: null, form: {} } },
  mounted() { this.load() },
  methods: {
    load() {
      this.perform(async () => { this.accounts = await api.get(path) })
    },
    open(person = {}) {
      const { id, name, email, age, photo } = person
      this.selectedId = id
      this.form = { name, email, age, photo }
      this.editing = true
    },
    save() {
      this.perform(async () => {
        if (this.selectedId) await api.patch(path + '/' + this.selectedId, this.form)
        else await api.post(path, this.form)
        this.editing = false
        useSnackbar().show('Profissional salvo.')
        this.accounts = await api.get(path)
      })
    },
  },
}
</script>
