import { onMounted, ref } from 'vue';
import { api } from '../services/api';
const emptyForm = () => ({ name: '', email: '', phone: '', workshop_id: '' });
const customers = ref([]);
const workshops = ref([]);
const form = ref(emptyForm());
const editForm = ref({ name: '', email: '', phone: '' });
const editing = ref(null);
const error = ref('');
const success = ref('');
const saving = ref(false);
function validCustomer(data) { return data.name.trim().length >= 3 && /^\S+@\S+\.\S+$/.test(data.email) && /^\+?\d{10,15}$/.test(data.phone); }
async function load() { try {
    customers.value = (await api.get('/customers')).data;
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudieron cargar los clientes.';
} }
async function loadWorkshops() { try {
    workshops.value = (await api.get('/workshops', { params: { active_only: true } })).data.filter(workshop => workshop.is_active);
    if (form.value.workshop_id && !workshops.value.some(workshop => workshop.id === form.value.workshop_id))
        form.value.workshop_id = '';
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudieron cargar los talleres.';
} }
async function submit() { error.value = ''; success.value = ''; if (!validCustomer(form.value) || !form.value.workshop_id) {
    error.value = 'Complete los datos del cliente y seleccione un taller.';
    return;
} ; saving.value = true; try {
    await api.post('/customers', form.value);
    success.value = 'Cliente registrado correctamente.';
    form.value = emptyForm();
    await load();
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudo registrar el cliente.';
}
finally {
    saving.value = false;
} }
function openEdit(customer) { error.value = ''; success.value = ''; editing.value = customer; editForm.value = { name: customer.name, email: customer.email, phone: customer.phone }; }
function closeEdit() { editing.value = null; }
async function updateCustomer() { if (!editing.value || !validCustomer(editForm.value)) {
    error.value = 'Revise nombre, correo y teléfono (10 a 15 dígitos).';
    return;
} ; saving.value = true; error.value = ''; try {
    await api.patch(`/customers/${editing.value.id}`, editForm.value);
    success.value = 'Datos del cliente actualizados.';
    closeEdit();
    await load();
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudo actualizar el cliente.';
}
finally {
    saving.value = false;
} }
async function suspend(customer) { if (!window.confirm(`¿Suspender a ${customer.name}? El registro se conservará.`))
    return; error.value = ''; success.value = ''; try {
    await api.patch(`/customers/${customer.id}/suspend`);
    success.value = 'Cliente suspendido.';
    await load();
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudo suspender el cliente.';
} }
async function activate(customer) { error.value = ''; success.value = ''; try {
    await api.patch(`/customers/${customer.id}/activate`);
    success.value = 'Cliente activado.';
    await load();
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudo activar el cliente.';
} }
onMounted(async () => { await Promise.all([load(), loadWorkshops()]); });
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['danger']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-title']} */ ;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "eyebrow" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h1, __VLS_intrinsicElements.h1)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "grid" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.form, __VLS_intrinsicElements.form)({
    ...{ onSubmit: (__VLS_ctx.submit) },
    ...{ class: "card" },
    novalidate: true,
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    required: true,
    minlength: "3",
});
(__VLS_ctx.form.name);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    type: "email",
    required: true,
});
(__VLS_ctx.form.email);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    inputmode: "numeric",
    placeholder: "5512345678",
    required: true,
});
(__VLS_ctx.form.phone);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.select, __VLS_intrinsicElements.select)({
    value: (__VLS_ctx.form.workshop_id),
    required: true,
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
    value: "",
});
for (const [workshop] of __VLS_getVForSourceType((__VLS_ctx.workshops))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
        key: (workshop.id),
        value: (workshop.id),
    });
    (workshop.name);
}
if (!__VLS_ctx.workshops.length) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "hint" },
    });
}
if (__VLS_ctx.error) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "error" },
        role: "alert",
    });
    (__VLS_ctx.error);
}
if (__VLS_ctx.success) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "success" },
    });
    (__VLS_ctx.success);
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    disabled: (__VLS_ctx.saving || !__VLS_ctx.workshops.length),
});
(__VLS_ctx.saving ? 'Guardando…' : 'Guardar cliente');
__VLS_asFunctionalElement(__VLS_intrinsicElements.article, __VLS_intrinsicElements.article)({
    ...{ class: "card customer-list" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
if (!__VLS_ctx.customers.length) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
}
else {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.table, __VLS_intrinsicElements.table)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.thead, __VLS_intrinsicElements.thead)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.tr, __VLS_intrinsicElements.tr)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.tbody, __VLS_intrinsicElements.tbody)({});
    for (const [customer] of __VLS_getVForSourceType((__VLS_ctx.customers))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.tr, __VLS_intrinsicElements.tr)({
            key: (customer.id),
            ...{ class: ({ suspended: !customer.is_active }) },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
        __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
        (customer.name);
        __VLS_asFunctionalElement(__VLS_intrinsicElements.br, __VLS_intrinsicElements.br)({});
        __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
        (customer.email);
        (customer.phone);
        __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
        (customer.workshop_name ?? 'Sin taller');
        __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
            ...{ class: "status" },
            ...{ class: (customer.is_active ? 'active' : 'inactive') },
        });
        (customer.is_active ? 'Activo' : 'Suspendido');
        __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (...[$event]) => {
                    if (!!(!__VLS_ctx.customers.length))
                        return;
                    __VLS_ctx.openEdit(customer);
                } },
        });
        if (customer.is_active) {
            __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
                ...{ onClick: (...[$event]) => {
                        if (!!(!__VLS_ctx.customers.length))
                            return;
                        if (!(customer.is_active))
                            return;
                        __VLS_ctx.suspend(customer);
                    } },
                ...{ class: "danger" },
            });
        }
        else {
            __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
                ...{ onClick: (...[$event]) => {
                        if (!!(!__VLS_ctx.customers.length))
                            return;
                        if (!!(customer.is_active))
                            return;
                        __VLS_ctx.activate(customer);
                    } },
                ...{ class: "secondary" },
            });
        }
    }
}
if (__VLS_ctx.editing) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ onClick: (__VLS_ctx.closeEdit) },
        ...{ class: "modal-backdrop" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.form, __VLS_intrinsicElements.form)({
        ...{ onSubmit: (__VLS_ctx.updateCustomer) },
        ...{ class: "modal-card" },
        novalidate: true,
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "modal-title" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "eyebrow" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
    (__VLS_ctx.editing.name);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (__VLS_ctx.closeEdit) },
        type: "button",
        ...{ class: "close" },
        'aria-label': "Cerrar",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        required: true,
    });
    (__VLS_ctx.editForm.name);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        type: "email",
        required: true,
    });
    (__VLS_ctx.editForm.email);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        inputmode: "numeric",
        required: true,
    });
    (__VLS_ctx.editForm.phone);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        value: (__VLS_ctx.editing.workshop_name ?? 'Sin taller'),
        disabled: true,
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
    if (__VLS_ctx.error) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
            ...{ class: "error" },
            role: "alert",
        });
        (__VLS_ctx.error);
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "modal-actions" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (__VLS_ctx.closeEdit) },
        type: "button",
        ...{ class: "secondary" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        disabled: (__VLS_ctx.saving),
    });
    (__VLS_ctx.saving ? 'Actualizando…' : 'Guardar cambios');
}
/** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
/** @type {__VLS_StyleScopedClasses['grid']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['hint']} */ ;
/** @type {__VLS_StyleScopedClasses['error']} */ ;
/** @type {__VLS_StyleScopedClasses['success']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['customer-list']} */ ;
/** @type {__VLS_StyleScopedClasses['status']} */ ;
/** @type {__VLS_StyleScopedClasses['danger']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-backdrop']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-card']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-title']} */ ;
/** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
/** @type {__VLS_StyleScopedClasses['close']} */ ;
/** @type {__VLS_StyleScopedClasses['error']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            customers: customers,
            workshops: workshops,
            form: form,
            editForm: editForm,
            editing: editing,
            error: error,
            success: success,
            saving: saving,
            submit: submit,
            openEdit: openEdit,
            closeEdit: closeEdit,
            updateCustomer: updateCustomer,
            suspend: suspend,
            activate: activate,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
