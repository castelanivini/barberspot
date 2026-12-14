<template>
  <header class="agenda-header">
    <h1>Agenda</h1>
    <span><Clock3 :size="16" /> Horário de Brasília</span>
  </header>
  <p v-if="busy" role="status">Carregando agenda…</p>
  <button v-else-if="failed" class="secondary mt-6" @click="load">Tentar novamente</button>
  <template v-else>
    <StaffAgenda v-if="staff" :schedules="schedules" :bookings="bookings" @saved="updateSchedule" />
    <template v-else>
      <BookingForm v-if="schedules.length" :schedules="schedules" @booked="load" />
      <p v-else class="panel mt-6">Nenhum profissional cadastrado.</p>
      <section class="panel list-panel">
        <h2>Meus agendamentos</h2>
        <p v-if="!bookings.length" class="muted booking-empty"><CalendarDays :size="22" /> Nenhum horário agendado.</p>
        <ul v-else class="bookings">
          <li v-for="booking in bookings" :key="booking.id">
            <strong>{{ formatDate(booking.startsAt) }}</strong>
            <span>{{ booking.professional.name }}</span>
          </li>
        </ul>
      </section>
    </template>
  </template>
</template>

<script>
import { Clock3, CalendarDays } from 'lucide-vue-next'
import StaffAgenda from '../components/StaffAgenda.vue'
import BookingForm from '../components/BookingForm.vue'
import { useSession } from '../stores/session.js'
import { api } from '../api.js'
import { actionMixin } from '../mixins/action.js'

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo', dateStyle: 'medium', timeStyle: 'short',
})

export default {
  name: 'AgendaView',
  components: { StaffAgenda, BookingForm, Clock3, CalendarDays },
  mixins: [actionMixin],
  data() { return { schedules: [], bookings: [], failed: false } },
  computed: {
    staff() { return ['admin', 'professional'].includes(useSession().account?.role) },
  },
  mounted() { this.load() },
  methods: {
    updateSchedule(person) {
      this.schedules = this.schedules.map(item => item.id === person.id ? person : item)
    },
    formatDate(value) { return dateFormat.format(new Date(value)) },
    load() {
      this.perform(async () => {
        this.failed = true
        const [schedules, bookings] = await Promise.all([
          api.get('/professionals'), api.get(this.staff ? '/staff/bookings' : '/me/bookings'),
        ])
        this.schedules = schedules
        this.bookings = bookings
        this.failed = false
      })
    },
  },
}
</script>

<style scoped>
.agenda-header { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:1rem; }
.agenda-header { border-bottom:2px solid var(--ink); padding-bottom:1.25rem; }
.agenda-header span, .booking-empty { display:flex; align-items:center; gap:.55rem; color:var(--muted); }
.list-panel h2 { font: bold 1.5rem Georgia,serif; }
.booking-empty { padding:1rem 0 .25rem; }
</style>
