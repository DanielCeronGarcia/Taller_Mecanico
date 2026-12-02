<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../services/api'

const route = useRoute()
const password = ref('')
const confirmation = ref('')
const error = ref('')
const success = ref('')
const pending = ref(false)

async function submit() {
  error.value = ''
  const token = typeof route.query.token === 'string' ? route.query.token : ''
  if (!token) { error.value = 'El enlace de recuperación no es válido.'; return }
  if (password.value.length < 8 || password.value.length > 128) { error.value = 'La contraseña debe tener entre 8 y 128 caracteres.'; return }
  if (password.value !== confirmation.value) { error.value = 'Las contraseñas no coinciden.'; return }
  pending.value = true
  try {
    const { data } = await api.post('/auth/password-reset', { token, password: password.value })
    success.value = data.message
    password.value = ''
    confirmation.value = ''
  } catch (e: any) { error.value = e.response?.data?.detail ?? 'No fue posible cambiar la contraseña.' }
  finally { pending.value = false }
}
</script>

<template>
  <section class="auth-card">
    <p class="eyebrow">TALLER SERENO</p><h1>Nueva contraseña</h1>
    <form v-if="!success" @submit.prevent="submit">
      <label>Nueva contraseña<input v-model="password" type="password" autocomplete="new-password" minlength="8" maxlength="128" required /></label>
      <label>Confirmar contraseña<input v-model="confirmation" type="password" autocomplete="new-password" minlength="8" maxlength="128" required /></label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button :disabled="pending">{{ pending ? 'Guardando…' : 'Cambiar contraseña' }}</button>
    </form>
    <p v-if="success" class="success" role="status">{{ success }}</p>
    <p class="account-link"><RouterLink to="/login">Volver a iniciar sesión</RouterLink></p>
  </section>
</template>
