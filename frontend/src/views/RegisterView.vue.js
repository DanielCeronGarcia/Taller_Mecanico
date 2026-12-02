import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../services/api';
const router = useRouter();
const form = ref({ username: '', first_name: '', paternal_surname: '', maternal_surname: '', age: '', email: '', password: '', phone: '' });
const confirmation = ref('');
const error = ref('');
const pending = ref(false);
async function submit() {
    error.value = '';
    const missing = Object.entries(form.value).filter(([, value]) => !value).map(([key]) => ({ username: 'nombre de usuario', first_name: 'nombre', paternal_surname: 'apellido paterno', maternal_surname: 'apellido materno', age: 'edad', email: 'correo', password: 'contraseña', phone: 'teléfono' }[key] ?? key));
    if (missing.length) {
        error.value = `Complete el campo: ${missing.join(', ')}.`;
        return;
    }
    if (!/^[a-zA-Z0-9._-]{3,40}$/.test(form.value.username)) {
        error.value = 'El nombre de usuario debe tener de 3 a 40 caracteres y solo puede usar letras, números, punto, guion o guion bajo.';
        return;
    }
    if (!/^\+?[0-9]{10,15}$/.test(form.value.phone)) {
        error.value = 'El teléfono debe contener entre 10 y 15 dígitos.';
        return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.value.email)) {
        error.value = 'Ingrese un correo electrónico válido.';
        return;
    }
    if (form.value.password.length < 8) {
        error.value = 'La contraseña debe tener al menos 8 caracteres.';
        return;
    }
    if (Number(form.value.age) < 1 || Number(form.value.age) > 120) {
        error.value = 'La edad debe estar entre 1 y 120.';
        return;
    }
    if (form.value.password !== confirmation.value) {
        error.value = 'Las contraseñas no coinciden.';
        return;
    }
    pending.value = true;
    try {
        await api.post('/auth/register', { ...form.value, age: Number(form.value.age) });
        await router.replace('/login');
    }
    catch (e) {
        error.value = e.response?.data?.detail ?? 'No fue posible crear la cuenta.';
    }
    finally {
        pending.value = false;
    }
}
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
__VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
    ...{ class: "auth-card" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "eyebrow" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h1, __VLS_intrinsicElements.h1)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.form, __VLS_intrinsicElements.form)({
    ...{ onSubmit: (__VLS_ctx.submit) },
    novalidate: true,
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    placeholder: "ejemplo.usuario",
    autocomplete: "username",
    minlength: "3",
    maxlength: "40",
    required: true,
});
(__VLS_ctx.form.username);
__VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    required: true,
});
(__VLS_ctx.form.first_name);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    required: true,
});
(__VLS_ctx.form.paternal_surname);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    required: true,
});
(__VLS_ctx.form.maternal_surname);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    type: "number",
    min: "1",
    max: "120",
    required: true,
});
(__VLS_ctx.form.age);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    type: "email",
    autocomplete: "email",
    required: true,
});
(__VLS_ctx.form.email);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    inputmode: "numeric",
    maxlength: "15",
    required: true,
});
(__VLS_ctx.form.phone);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    type: "password",
    autocomplete: "new-password",
    minlength: "8",
    required: true,
});
(__VLS_ctx.form.password);
__VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    type: "password",
    autocomplete: "new-password",
    minlength: "8",
    required: true,
});
(__VLS_ctx.confirmation);
if (__VLS_ctx.error) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "error" },
    });
    (__VLS_ctx.error);
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    disabled: (__VLS_ctx.pending),
});
(__VLS_ctx.pending ? 'Creando…' : 'Crear cuenta');
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "account-link" },
});
const __VLS_0 = {}.RouterLink;
/** @type {[typeof __VLS_components.RouterLink, typeof __VLS_components.RouterLink, ]} */ ;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({
    to: "/login",
}));
const __VLS_2 = __VLS_1({
    to: "/login",
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
__VLS_3.slots.default;
var __VLS_3;
/** @type {__VLS_StyleScopedClasses['auth-card']} */ ;
/** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
/** @type {__VLS_StyleScopedClasses['error']} */ ;
/** @type {__VLS_StyleScopedClasses['account-link']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            form: form,
            confirmation: confirmation,
            error: error,
            pending: pending,
            submit: submit,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
