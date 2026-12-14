<template>
  <div class="hours">
    <strong>{{ person.opensAt ? person.opensAt + ' às ' + person.closesAt : 'Horário não definido' }}</strong>
    <div class="days">
      <span v-for="(day, i) in days" :key="day" :class="{ active: person.weekdays.includes(i + 1) }">
        {{ day }}<span class="sr-only">{{ person.weekdays.includes(i + 1) ? ' atende' : ' folga' }}</span>
      </span>
    </div>
  </div>
</template>

<script>
export const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
export default {
  name: 'WeeklyHours',
  props: { person: { type: Object, required: true } },
  data() { return { days } },
}
</script>

<style scoped>
.hours { display:flex; flex-wrap:wrap; align-items:center; gap:.75rem 1.5rem; }
.days { display:grid; grid-template-columns:repeat(7,1fr); gap:4px; width:min(100%, 21rem); }
.days > span { text-align:center; font-size:.8rem; border-radius:.35rem; padding:.4rem 0; color:var(--muted); background:#eeeae2; text-decoration:line-through; }
.days .active { background:var(--ink); color:white; text-decoration:none; }
</style>
