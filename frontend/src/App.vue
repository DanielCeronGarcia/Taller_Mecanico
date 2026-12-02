<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
const auth = useAuthStore(); const router = useRouter()
const normalizedRole = computed(() => auth.user?.role.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleUpperCase('es-MX'))
const hasRole = (roles: string[]) => computed(() => roles.includes(normalizedRole.value ?? ''))
const hasFullAccess = hasRole(['ADMINISTRADOR', 'RECEPCIONISTA', 'SISTEMA'])
const canAccessWorkshop = hasRole(['ADMINISTRADOR', 'RECEPCIONISTA', 'ASESOR', 'TECNICO', 'CLIENTE', 'SISTEMA'])
const canAccessCustomers = hasRole(['ADMINISTRADOR', 'RECEPCIONISTA', 'ASESOR', 'SISTEMA'])
const canAccessVehicles = canAccessWorkshop
async function logout() { try { await auth.logout(); await router.push('/login') } catch { window.alert('No fue posible cerrar la sesión en el servidor. Compruebe su conexión e intente de nuevo.') } }
</script>

<template>
  <header v-if="auth.user" class="topbar">
    <RouterLink :to="hasFullAccess ? '/dashboard' : normalizedRole === 'ASESOR' ? '/clientes' : '/vehiculos'" class="brand" aria-label="Taller Sereno, inicio"><span class="brand-mark">TS</span><span>Taller<span>Sereno</span></span></RouterLink>
    <nav class="main-nav">
      <RouterLink v-if="hasFullAccess" to="/dashboard"><span>▦</span>Dashboard</RouterLink>
      <RouterLink v-if="canAccessWorkshop" to="/taller"><span>⌂</span>Taller</RouterLink>
      <RouterLink v-if="canAccessCustomers" to="/clientes"><span>♙</span>Clientes</RouterLink>
      <RouterLink v-if="canAccessVehicles" to="/vehiculos"><span>▱</span>Vehículos</RouterLink>
      <RouterLink v-if="hasFullAccess" to="/usuarios"><span>◉</span>Usuarios</RouterLink>
      <RouterLink v-if="hasFullAccess" to="/roles"><span>◇</span>Roles</RouterLink>
    </nav>
    <div class="user-menu"><span class="user-avatar">{{ auth.user.full_name.slice(0, 1).toUpperCase() }}</span><span class="user-data"><strong>{{ auth.user.full_name }}</strong><small>{{ auth.user.role }}</small></span><button class="logout" @click="logout">Salir</button></div>
  </header>
  <main><RouterView /></main>
</template>
