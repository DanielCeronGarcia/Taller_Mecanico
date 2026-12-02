<script setup lang="ts">
import { ref } from 'vue'
import { api } from '../services/api'

const email = ref(''); const error = ref(''); const success = ref(''); const pending = ref(false)
async function submit() {
  error.value = ''; success.value = ''
  if (!/^\S+@\S+\.\S+$/.test(email.value)) { error.value = 'Ingrese un correo válido.'; return }
  pending.value = true
  try {
    const { data } = await api.post('/auth/password-recovery', { email: email.value })
    success.value = data.message
  } catch (e: any) { error.value = e.response?.data?.detail ?? 'No fue posible iniciar la recuperación. Intente de nuevo.' }
  finally { pending.value = false }
}
</script>

<template>
  <section class="auth-card"><p class="eyebrow">TALLER SERENO</p><h1>Recuperar contraseña</h1><p>Ingrese su correo para solicitar las instrucciones de recuperación.</p>
    <form @submit.prevent="submit" novalidate><label>Correo<input v-model.trim="email" type="email" autocomplete="email" required /></label><p v-if="error" class="error" role="alert">{{ error }}</p><p v-if="success" class="success" role="status">{{ success }}</p><button :disabled="pending">{{ pending ? 'Enviando…' : 'Solicitar recuperación' }}</button></form>
    <p class="account-link"><RouterLink to="/login">Volver a iniciar sesión</RouterLink></p>
  </section>
</template>
