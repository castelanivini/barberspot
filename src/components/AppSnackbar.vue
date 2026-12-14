<template>
  <VSnackbar :key="snackbar.id" v-model="snackbar.open" location="bottom center"
    :timeout="snackbar.isError ? 6500 : 3500" color="#1a1916" rounded="lg">
    <div class="flex items-center gap-3" :role="snackbar.isError ? 'alert' : 'status'">
      <CircleAlert v-if="snackbar.isError" :size="20" class="shrink-0" />
      <CircleCheck v-else :size="20" class="shrink-0" />
      {{ snackbar.text }}
    </div>
    <template #actions>
      <button aria-label="Fechar aviso" class="grid size-10 place-items-center" @click="snackbar.open = false">
        <X :size="18" />
      </button>
    </template>
  </VSnackbar>
</template>

<script>
import { VSnackbar } from 'vuetify/components/VSnackbar'
import { CircleCheck, CircleAlert, X } from 'lucide-vue-next'
import { useSnackbar } from '../stores/snackbar.js'

export default {
  name: 'AppSnackbar',
  components: { VSnackbar, CircleCheck, CircleAlert, X },
  computed: {
    snackbar() { return useSnackbar() },
  },
}
</script>
