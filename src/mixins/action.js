import { useSnackbar } from '../stores/snackbar.js'
// Cada componente recebe seu próprio estado de envio e mensagens.
export const actionMixin = {
  data() {
    return { busy: false }
  },

  methods: {
    async perform(action) {
      if (this.busy) return
      this.busy = true
      try {
        await action()
      } catch (failure) {
        if (failure.code !== 'UNAUTHENTICATED') {
          useSnackbar().show(Object.values(failure.fields ?? {}).flat()[0] ?? failure.message, true)
        }
      } finally {
        this.busy = false
      }
    },
  },
}
