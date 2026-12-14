<template>
  <RouterView :key="$route.matched[0]?.path" />
  <AppSnackbar />
</template>

<script>
import AppSnackbar from './components/AppSnackbar.vue'

export default {
  components: { AppSnackbar },
}
</script>
