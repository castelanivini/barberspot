import { defineStore } from 'pinia'

export const useSnackbar = defineStore('snackbar', {
  state: () => ({ open: false, text: '', isError: false, id: 0 }),
  actions: {
    show(text, isError = false) {
      // Reinicia o tempo de exibição mesmo quando a mensagem se repete.
      this.id++
      this.text = text
      this.isError = isError
      this.open = true
    },
  },
})
