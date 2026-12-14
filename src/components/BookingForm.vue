<template>
  <section class="panel mt-6" aria-labelledby="reserve-title">
    <h2 id="reserve-title">Agendar horário</h2>
    <form class="form" @submit.prevent>
      <fieldset :disabled="busy" class="choices">
        <label>Profissional
          <select v-model="professionalId" required :class="{ placeholder: !professionalId }">
            <option value="" disabled>Selecione um profissional</option>
            <option v-for="person in schedules" :key="person.id" :value="person.id">{{ person.name }}</option>
          </select>
        </label>
        <label>Dia<input v-model="date" type="date" required></label>
      </fieldset>
      <template v-if="person">
        <p v-if="!person.opensAt" class="message">Este profissional ainda não tem escala definida.</p>
        <template v-else-if="date">
          <div class="schedule-info">
            <h3>Escolha o dia</h3>
            <span>Atendimento das {{ person.opensAt }} às {{ person.closesAt }}</span>
          </div>
          <div class="week">
            <button v-for="day in week" :key="day.date" type="button" :disabled="busy || !day.working"
              :aria-pressed="date === day.date" @click="date = day.date">
              {{ day.label }}<strong>{{ day.number }}</strong>
            </button>
          </div>
          <p v-if="!working" class="message">Sem atendimento neste dia. Escolha um dos dias destacados.</p>
          <p v-else-if="loading" role="status">Carregando horários…</p>
          <button v-else-if="failed" class="secondary" type="button" @click="load">Tentar novamente</button>
          <p v-else-if="!groups.length" class="message">Nenhum horário livre neste dia.</p>
          <section v-for="group in groups" :key="group.title">
            <h3>{{ group.title }}</h3>
            <div class="slots mt-2">
              <button v-for="time in group.times" :key="time" type="button"
                class="slot available" :disabled="busy" @click="selected = time">{{ time }}</button>
            </div>
          </section>
        </template>
      </template>
    </form>
    <VDialog :model-value="!!selected" :persistent="busy" max-width="440" aria-label="Confirmar agendamento" @update:model-value="selected = ''">
      <section class="panel grid gap-4">
        <h2>Confirmar agendamento</h2>
        <p>{{ schedules.find(item => item.id === professionalId)?.name }} · {{ date.split('-').reverse().join('/') }} às {{ selected }}</p>
        <button class="primary" :disabled="busy" @click="confirm">Confirmar reserva</button>
        <button class="secondary" :disabled="busy" @click="selected = ''">Voltar</button>
      </section>
    </VDialog>
  </section>
</template>

<script>
import { days } from './WeeklyHours.vue'
import { VDialog } from 'vuetify/components/VDialog'
import { api } from '../api.js'
import { actionMixin } from '../mixins/action.js'
import { useSnackbar } from '../stores/snackbar.js'

export default {
  name: 'BookingForm',
  components: { VDialog },
  emits: ['booked'],
  props: { schedules: { type: Array, required: true } },
  mixins: [actionMixin],
  data() {
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date())
    return {
      date: today, professionalId: '', selected: '', loading: false, failed: false, requestId: 0, available: [],
      periods: ['Madrugada', 'Manhã', 'Tarde', 'Noite'],
    }
  },
  computed: {
    person() { return this.schedules.find(item => item.id === this.professionalId) },
    week() {
      if (!this.date || !this.person) return []
      // A data do calendário é civil. UTC evita mudanças de dia pelo fuso do navegador.
      const start = new Date(this.date + 'T00:00:00Z')
      start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() || 7) - 1))
      return days.map((label, i) => {
        const date = start.toISOString().slice(0, 10)
        start.setUTCDate(start.getUTCDate() + 1)
        return { label, date, number: date.slice(8) + '/' + date.slice(5, 7), working: this.person.weekdays.includes(i + 1) }
      })
    },
    working() {
      return this.person?.opensAt && this.week.some(day => day.date === this.date && day.working)
    },
    groups() {
      if (!this.working) return []
      const visible = this.available.filter(time => time >= this.person.opensAt && time < this.person.closesAt)
      return this.periods.map((title, i) => ({
        title, times: visible.filter(time => Math.floor(Number(time.slice(0, 2)) / 6) === i),
      })).filter(group => group.times.length)
    },
  },
  watch: { date: 'load', professionalId: 'load' },
  methods: {
    async load() {
      this.selected = ''
      const id = ++this.requestId
      this.available = []
      this.failed = false
      if (!this.working) return
      this.loading = true
      try {
        const times = await api.get('/slots', { params: { professionalId: this.professionalId, date: this.date } })
        if (id === this.requestId) this.available = times
      } catch {
        if (id === this.requestId) this.failed = true
      } finally {
        if (id === this.requestId) this.loading = false
      }
    },
    confirm() {
      this.perform(async () => {
        try {
          await api.post('/bookings', { professionalId: this.professionalId, date: this.date, time: this.selected })
        } catch (error) {
          await this.load()
          throw error
        } finally {
          this.selected = ''
        }
        this.$emit('booked')
        useSnackbar().show('Agendamento confirmado.')
      })
    },
  },
}
</script>

<style scoped>
.choices {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 1rem;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.choices label { min-width: 0; }
.choices select, .choices input { height: 48px; font-size: 1rem; font-weight: 400; }
.choices select { appearance: auto; cursor: pointer; }
.choices select.placeholder { color: var(--muted); }
.choices option { color: var(--ink); }
.schedule-info { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:.5rem; border-top:1px solid var(--border); padding-top:1.25rem; }
.schedule-info span { color:var(--muted); font-size:.9rem; }
.week { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); gap:clamp(.16rem,1vw,.65rem); }
.week button { border:1px solid var(--border); border-radius:.6rem; padding:.7rem 0; font-size:clamp(.68rem,2.6vw,.9rem); }
.week strong { display:block; margin-top:.2rem; }
.week button:disabled { background:#eeebe3; color:#746e62; border-color:transparent; }
.week button:enabled:is(:hover,[aria-pressed=true]) { background:var(--ink); color:white; }
.message { background:#f2eee5; padding:1rem; border-radius:.6rem; }
.slots { grid-template-columns:repeat(auto-fill,minmax(76px,1fr)); gap:.6rem; }
.slot { min-height:44px; font-weight:600; }
</style>
