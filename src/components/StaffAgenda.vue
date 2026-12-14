<template>
  <div class="dashboard">
    <section class="panel">
      <h2>Atendimentos do dia</h2>
      <div class="form filters">
        <label>Data<input type="date" v-model="date"></label>
        <label>Profissional
          <select v-model="filter">
            <option value="">Toda a equipe</option>
            <option v-for="person in schedules" :key="person.id" :value="person.id">{{ person.name }}</option>
          </select>
        </label>
      </div>
      <div class="summary">
        <strong>{{ daily.length }} {{ daily.length === 1 ? 'reserva' : 'reservas' }}</strong>
        <button type="button" class="underline" @click="date = today()">Hoje</button>
      </div>
      <p v-if="!daily.length" class="muted">{{ date ? 'Nenhum atendimento para esta seleção.' : 'Selecione uma data.' }}</p>
      <article v-for="item in daily" :key="item.id">
        <time :datetime="item.startsAt">{{ time(item.startsAt) }}</time>
        <div><strong>{{ item.client.name }}</strong><p class="muted">com {{ item.professional.name }}</p></div>
      </article>
    </section>
    <aside class="panel">
      <h2>Escala semanal</h2>
      <p v-if="!team.length" class="muted mt-4">Nenhum profissional cadastrado.</p>
      <section v-for="person in team" :key="person.id" class="shift">
        <div class="flex items-center justify-between gap-3">
          <h3>{{ person.name }}</h3>
          <button v-if="admin" class="underline" @click="editing = person">Editar</button>
        </div>
        <WeeklyHours :person="person" />
      </section>
    </aside>
    <ScheduleEditor v-if="editing" :person="editing" @close="editing = null" @saved="$emit('saved', $event)" />
  </div>
</template>

<script>
import { useSession } from '../stores/session.js'
import WeeklyHours from './WeeklyHours.vue'
import ScheduleEditor from './ScheduleEditor.vue'

const timeZone = 'America/Sao_Paulo'
const day = new Intl.DateTimeFormat('sv-SE', { timeZone })
const clock = new Intl.DateTimeFormat('pt-BR', { timeZone, timeStyle: 'short' })

export default {
  name: 'StaffAgenda',
  components: { WeeklyHours, ScheduleEditor },
  props: { schedules: Array, bookings: Array },
  emits: ['saved'],
  data() {
    const account = useSession().account
    return {
      date: day.format(new Date()), editing: null, admin: account.role === 'admin',
      filter: account.role === 'professional' ? account.id : '',
    }
  },
  computed: {
    team() { return this.schedules.filter(person => !this.filter || person.id === this.filter) },
    daily() {
      return this.bookings.filter(item =>
        (!this.filter || item.professional.id === this.filter) &&
        day.format(new Date(item.startsAt)) === this.date)
    },
  },
  methods: {
    today() { return day.format(new Date()) },
    time(value) { return clock.format(new Date(value)) },
  },
}
</script>

<style scoped>
.dashboard { display:grid; gap:1.25rem; margin-top:1.5rem; align-items:start; }
@media(min-width:960px) { .dashboard { grid-template-columns:minmax(0, 1fr) 25rem; } }
.filters { grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr)); }
.filters label, .panel { min-width:0; }
.filters select { appearance:auto; }
.summary, article { display:flex; align-items:center; gap:1rem; padding:1rem 0; }
.summary { justify-content:space-between; margin-top:.5rem; }
article, .shift { border-top:1px solid var(--border); }
.shift { display:grid; gap:.7rem; padding-top:1rem; margin-top:1rem; }
time { background:var(--ink); color:white; padding:.5rem .8rem; border-radius:.45rem; font-weight:bold; }
h2 { font:bold 1.6rem Georgia,serif; }
</style>
