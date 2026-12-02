<script setup lang="ts">
import { useAuthStore } from '../stores/auth'
const auth = useAuthStore()
</script>

<template>
  <section class="access-page">
    <article class="access-card">
      <span class="access-icon">✓</span>
      <div><p class="eyebrow">SESIÓN ACTIVA</p><h1>Bienvenido, {{ auth.user?.full_name }}</h1><p>Tu cuenta tiene el rol <strong>{{ auth.user?.role }}</strong>. El acceso se ha iniciado correctamente; los módulos disponibles se mostrarán aquí conforme se habiliten para este perfil.</p></div>
    </article>
  </section>
</template>

<style scoped>
.access-page { display: grid; min-height: 55vh; place-items: center; }.access-card { display: flex; width: min(100%, 720px); align-items: center; gap: 24px; padding: 36px; border: 1px solid #dce9f8; border-radius: 14px; background: #fff; box-shadow: 0 10px 30px #1d4e8010; }.access-card h1 { font-size: clamp(1.6rem, 3vw, 2.15rem); }.access-card p:last-child { max-width: 530px; margin-bottom: 0; }.access-icon { display: grid; width: 60px; height: 60px; flex: 0 0 auto; place-items: center; border-radius: 50%; color: #0d65c4; background: #e5f1ff; font-size: 1.7rem; font-weight: 900; }@media (max-width: 600px) { .access-card { align-items: flex-start; padding: 25px; }.access-icon { width: 46px; height: 46px; } }
</style>
