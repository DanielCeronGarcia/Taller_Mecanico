import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import LoginView from '../views/LoginView.vue';
import CustomersView from '../views/CustomersView.vue';
import RolesView from '../views/RolesView.vue';
import UsersView from '../views/UsersView.vue';
import RegisterView from '../views/RegisterView.vue';
import PasswordRecoveryView from '../views/PasswordRecoveryView.vue';
import PasswordResetView from '../views/PasswordResetView.vue';
import DashboardView from '../views/DashboardView.vue';
import WorkshopView from '../views/WorkshopView.vue';
import AccessView from '../views/AccessView.vue';
import VehiclesView from '../views/VehiclesView.vue';
const router = createRouter({ history: createWebHistory(), routes: [
        { path: '/', redirect: '/dashboard' },
        { path: '/login', component: LoginView },
        { path: '/crear-cuenta', component: RegisterView },
        { path: '/dashboard', component: DashboardView, meta: { requiresAuth: true, roles: ['ADMINISTRADOR', 'RECEPCIONISTA', 'SISTEMA'] } },
        { path: '/acceso', component: AccessView, meta: { requiresAuth: true } },
        { path: '/taller', component: WorkshopView, meta: { requiresAuth: true, roles: ['ADMINISTRADOR', 'RECEPCIONISTA', 'ASESOR', 'TECNICO', 'CLIENTE', 'SISTEMA'] } },
        { path: '/recuperar-contrasena', component: PasswordRecoveryView },
        { path: '/restablecer-contrasena', component: PasswordResetView },
        { path: '/clientes', component: CustomersView, meta: { requiresAuth: true, roles: ['ADMINISTRADOR', 'RECEPCIONISTA'] } },
        { path: '/vehiculos', component: VehiclesView, meta: { requiresAuth: true, roles: ['ADMINISTRADOR', 'RECEPCIONISTA', 'ASESOR', 'TECNICO', 'CLIENTE', 'SISTEMA'] } },
        { path: '/roles', component: RolesView, meta: { requiresAuth: true, roles: ['ADMINISTRADOR', 'RECEPCIONISTA', 'SISTEMA'] } },
        { path: '/usuarios', component: UsersView, meta: { requiresAuth: true, roles: ['ADMINISTRADOR', 'RECEPCIONISTA', 'SISTEMA'] } }
    ] });
router.beforeEach(async (to) => {
    const auth = useAuthStore();
    const normalizedRole = () => auth.user?.role.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleUpperCase('es-MX');
    const isFullAccess = () => ['ADMINISTRADOR', 'RECEPCIONISTA', 'SISTEMA'].includes(normalizedRole() ?? '');
    const defaultRoute = () => isFullAccess() ? '/dashboard' : normalizedRole() === 'ASESOR' ? '/clientes' : ['TECNICO', 'CLIENTE'].includes(normalizedRole() ?? '') ? '/vehiculos' : '/acceso';
    if (to.path === '/login' && auth.isAuthenticated) {
        try {
            if (!auth.user)
                await auth.loadUser();
            return { path: defaultRoute() };
        }
        catch {
            auth.clearSession();
        }
    }
    if (!to.meta.requiresAuth)
        return true;
    if (!auth.isAuthenticated)
        return { path: '/login', query: { redirect: to.fullPath } };
    try {
        if (!auth.user)
            await auth.loadUser();
    }
    catch {
        auth.clearSession();
        return { path: '/login' };
    }
    if (to.meta.roles && (!auth.user || !to.meta.roles.includes(normalizedRole())))
        return { path: defaultRoute() };
    return true;
});
export default router;
