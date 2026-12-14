<template>
  <VDialog model-value :persistent="busy" max-width="510" aria-label="Editar escala" @update:model-value="$emit('close')">
    <section class="panel">
      <h2>Editar escala</h2>
      <p class="muted">{{ person.name }}</p>
      <form class="form" @submit.prevent="save">
        <strong>Dias de atendimento</strong>
        <div class="grid grid-cols-7 gap-1">
          <button v-for="(day, i) in days" :key="day" type="button" class="slot"
            :aria-pressed="hours.weekdays.includes(i + 1)" :class="{ mine: hours.weekdays.includes(i + 1) }"
            @click="toggle(i + 1)">{{ day }}</button>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <label>Início<input v-model="hours.opensAt" type="time" step="1800" required></label>
          <label>Fim<input v-model="hours.closesAt" type="time" step="1800" required></label>
        </div>
        <p v-if="!hours.weekdays.length">Escolha ao menos um dia.</p>
        <p v-else-if="hours.opensAt >= hours.closesAt">O fim deve ser depois do início.</p>
        <button class="primary" :disabled="busy || !hours.weekdays.length || hours.opensAt >= hours.closesAt">Salvar escala</button>
        <button class="secondary" type="button" :disabled="busy" @click="$emit('close')">Cancelar</button>
      </form>
    </section>
  </VDialog>
</template>

<script>
import { VDialog } from 'vuetify/components/VDialog'
import { days } from './WeeklyHours.vue'
import { api } from '../api.js'
import { actionMixin } from '../mixins/action.js'
import { useSnackbar } from '../stores/snackbar.js'

export default {
  name: 'ScheduleEditor',
  components: { VDialog },
  mixins: [actionMixin],
  props: { person: Object },
  emits: ['close', 'saved'],
  data() {
    const { weekdays, opensAt, closesAt } = this.person
    return { days, hours: { weekdays: [...weekdays], opensAt: opensAt || '09:00', closesAt: closesAt || '18:00' } }
  },
  methods: {
    toggle(day) {
      const list = this.hours.weekdays
      this.hours.weekdays = list.includes(day) ? list.filter(i => i !== day) : [...list, day].sort()
    },
    save() {
      this.perform(async () => {
        const person = await api.put('/admin/professionals/' + this.person.id + '/schedule', this.hours)
        this.$emit('saved', person)
        this.$emit('close')
        useSnackbar().show('Escala atualizada.')
      })
    },
  },
}
</script>
