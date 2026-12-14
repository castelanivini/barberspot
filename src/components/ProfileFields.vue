<template>
  <label>Nome<input :value="modelValue.name" @input="update('name', $event.target.value)" autocomplete="name" required maxlength="120" placeholder="Seu nome completo"></label>
  <label>E-mail<input :value="modelValue.email" @input="update('email', $event.target.value.trim())" type="email" autocomplete="email" required maxlength="254" placeholder="voce@exemplo.com"></label>
  <label>Idade<input :value="modelValue.age" @input="update('age', $event.target.valueAsNumber)" type="number" required min="1" max="120" placeholder="Ex. 25"></label>
  <label>
    Foto de perfil
    <span class="photo-field">
      <img v-if="modelValue.photo" :src="modelValue.photo" alt="Prévia da foto">
      <Camera v-else :size="20" aria-hidden="true" />
      <input type="file" accept="image/jpeg,image/png,image/webp" @change="setPhoto">
    </span>
    <small>JPG, PNG ou WebP · até 2 MB</small>
  </label>
  <p v-if="uploadError" class="notice error" role="alert">{{ uploadError }}</p>
</template>

<script>
import { Camera } from 'lucide-vue-next'

export default {
  name: 'ProfileFields',
  components: { Camera },

  props: { modelValue: { type: Object, required: true } },
  emits: ['update:modelValue'],

  data() {
    return { uploadError: '', selection: 0 }
  },

  methods: {
    update(key, value) {
      this.$emit('update:modelValue', { ...this.modelValue, [key]: value })
    },

    setPhoto(event) {
      const current = ++this.selection
      const file = event.target.files[0]
      this.uploadError = ''
      if (!file) return
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
        this.uploadError = 'Escolha uma imagem JPG, PNG ou WebP de até 2 MB.'
        event.target.value = ''
        return
      }
      const reader = new FileReader()
      reader.onload = () => { if (current === this.selection) this.update('photo', reader.result) }
      reader.onerror = () => { if (current === this.selection) this.uploadError = 'Não foi possível ler a foto.' }
      reader.readAsDataURL(file)
    },
  },
}
</script>
