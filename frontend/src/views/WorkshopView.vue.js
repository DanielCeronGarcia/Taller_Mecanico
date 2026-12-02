import { onMounted, ref } from 'vue';
import { api } from '../services/api';
const blank = () => ({ name: '', rfc: '', email: '', street_and_number: '', neighborhood: '', postal_code: '', state: '', municipality: '' });
const form = ref(blank());
const neighborhoods = ref([]);
const workshops = ref([]);
const photo = ref(null);
const error = ref('');
const success = ref('');
const saving = ref(false);
const selectedWorkshop = ref(null);
const editing = ref(null);
const editForm = ref(blank());
const editPhoto = ref(null);
async function load() { try {
    workshops.value = (await api.get('/workshops')).data;
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudieron cargar los talleres.';
} }
async function lookupPostalCode() { if (!/^\d{5}$/.test(form.value.postal_code)) {
    neighborhoods.value = [];
    return;
} ; error.value = ''; try {
    const { data } = await api.get(`/postal-codes/${form.value.postal_code}`);
    form.value.state = data.state;
    form.value.municipality = data.municipality;
    form.value.neighborhood = '';
    neighborhoods.value = data.neighborhoods;
}
catch (e) {
    neighborhoods.value = [];
    form.value.state = '';
    form.value.municipality = '';
    form.value.neighborhood = '';
    error.value = e.response?.data?.detail ?? 'No fue posible consultar el código postal. Intente nuevamente.';
} }
function selectPhoto(event) { const file = event.target.files?.[0]; error.value = ''; if (!file)
    return; if (!file.type.startsWith('image/')) {
    error.value = 'Seleccione únicamente una imagen.';
    return;
} ; if (file.size > 15 * 1024 * 1024) {
    error.value = 'La imagen no puede superar 15 MB.';
    return;
} ; photo.value = file; }
function selectEditPhoto(event) { const file = event.target.files?.[0]; error.value = ''; if (!file)
    return; if (!file.type.startsWith('image/')) {
    error.value = 'Seleccione únicamente una imagen.';
    return;
} ; if (file.size > 15 * 1024 * 1024) {
    error.value = 'La imagen no puede superar 15 MB.';
    return;
} ; editPhoto.value = file; }
async function submit() { error.value = ''; success.value = ''; if (Object.values(form.value).some(value => !value)) {
    error.value = 'Complete todos los campos requeridos.';
    return;
} ; if (!/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/i.test(form.value.rfc)) {
    error.value = 'El RFC no tiene un formato válido.';
    return;
} ; saving.value = true; try {
    const data = new FormData();
    Object.entries(form.value).forEach(([key, value]) => data.append(key, key === 'rfc' ? value.toUpperCase() : value));
    if (photo.value)
        data.append('photo', photo.value);
    await api.post('/workshops', data);
    success.value = 'Taller registrado correctamente.';
    form.value = blank();
    photo.value = null;
    await load();
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudo registrar el taller.';
}
finally {
    saving.value = false;
} }
function openEdit(workshop) { error.value = ''; editPhoto.value = null; editing.value = workshop; editForm.value = { name: workshop.name, rfc: workshop.rfc, email: workshop.email, street_and_number: workshop.street_and_number ?? '', neighborhood: workshop.neighborhood ?? '', postal_code: workshop.postal_code ?? '', state: workshop.state, municipality: workshop.municipality }; }
function closeEdit() { editing.value = null; editPhoto.value = null; }
async function updateWorkshop() { if (!editing.value)
    return; error.value = ''; saving.value = true; try {
    const payload = new FormData();
    Object.entries(editForm.value).forEach(([key, value]) => payload.append(key, key === 'rfc' ? value.toUpperCase() : value));
    if (editPhoto.value)
        payload.append('photo', editPhoto.value);
    const { data } = await api.patch(`/workshops/${editing.value.id}`, payload);
    const index = workshops.value.findIndex(workshop => workshop.id === data.id);
    if (index >= 0)
        workshops.value[index] = data;
    if (selectedWorkshop.value?.id === data.id)
        selectedWorkshop.value = data;
    success.value = 'Taller actualizado correctamente.';
    closeEdit();
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudo actualizar el taller.';
}
finally {
    saving.value = false;
} }
async function changeStatus(workshop, action) { const label = action === 'suspend' ? 'suspender' : 'activar'; if (!window.confirm(`¿Desea ${label} el taller ${workshop.name}?`))
    return; error.value = ''; saving.value = true; try {
    const { data } = await api.patch(`/workshops/${workshop.id}/${action}`);
    const index = workshops.value.findIndex(item => item.id === data.id);
    if (index >= 0)
        workshops.value[index] = data;
    if (selectedWorkshop.value?.id === data.id)
        selectedWorkshop.value = data;
    await load();
    success.value = `Taller ${action === 'suspend' ? 'suspendido' : 'activado'} correctamente.`;
}
catch (e) {
    error.value = e.response?.data?.detail ?? `No se pudo ${label} el taller.`;
}
finally {
    saving.value = false;
} }
onMounted(load);
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['photo-placeholder']} */ ;
/** @type {__VLS_StyleScopedClasses['upload-button']} */ ;
/** @type {__VLS_StyleScopedClasses['actions']} */ ;
/** @type {__VLS_StyleScopedClasses['status']} */ ;
/** @type {__VLS_StyleScopedClasses['status']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-modal']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-modal']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-modal']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-modal']} */ ;
/** @type {__VLS_StyleScopedClasses['current-photo']} */ ;
/** @type {__VLS_StyleScopedClasses['upload-button']} */ ;
/** @type {__VLS_StyleScopedClasses['current-photo']} */ ;
/** @type {__VLS_StyleScopedClasses['workshop-layout']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-modal']} */ ;
/** @type {__VLS_StyleScopedClasses['edit-fields']} */ ;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "eyebrow" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h1, __VLS_intrinsicElements.h1)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.form, __VLS_intrinsicElements.form)({
    ...{ onSubmit: (__VLS_ctx.submit) },
    ...{ class: "workshop-layout" },
    novalidate: true,
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.article, __VLS_intrinsicElements.article)({
    ...{ class: "card workshop-form" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    required: true,
});
(__VLS_ctx.form.name);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    maxlength: "13",
    placeholder: "XAXX010101000",
    required: true,
});
(__VLS_ctx.form.rfc);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    type: "email",
    required: true,
});
(__VLS_ctx.form.email);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    required: true,
});
(__VLS_ctx.form.street_and_number);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    ...{ onInput: (__VLS_ctx.lookupPostalCode) },
    inputmode: "numeric",
    maxlength: "5",
    required: true,
});
(__VLS_ctx.form.postal_code);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.select, __VLS_intrinsicElements.select)({
    value: (__VLS_ctx.form.neighborhood),
    disabled: (!__VLS_ctx.neighborhoods.length),
    required: true,
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
    value: "",
});
(__VLS_ctx.neighborhoods.length ? 'Seleccione una colonia' : 'Ingrese un código postal válido');
for (const [neighborhood] of __VLS_getVForSourceType((__VLS_ctx.neighborhoods))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
        key: (neighborhood),
        value: (neighborhood),
    });
    (neighborhood);
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    required: true,
});
(__VLS_ctx.form.state);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    required: true,
});
(__VLS_ctx.form.municipality);
if (__VLS_ctx.error) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "error" },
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
    disabled: (__VLS_ctx.saving),
});
(__VLS_ctx.saving ? 'Registrando…' : '+ Registrar taller');
__VLS_asFunctionalElement(__VLS_intrinsicElements.aside, __VLS_intrinsicElements.aside)({
    ...{ class: "photo-placeholder" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
    ...{ class: "upload-button" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    ...{ onChange: (__VLS_ctx.selectPhoto) },
    type: "file",
    accept: "image/*",
});
if (__VLS_ctx.photo) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
    (__VLS_ctx.photo.name);
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.article, __VLS_intrinsicElements.article)({
    ...{ class: "card workshop-list" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.table, __VLS_intrinsicElements.table)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.thead, __VLS_intrinsicElements.thead)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.tr, __VLS_intrinsicElements.tr)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.th, __VLS_intrinsicElements.th)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.tbody, __VLS_intrinsicElements.tbody)({});
for (const [workshop] of __VLS_getVForSourceType((__VLS_ctx.workshops))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.tr, __VLS_intrinsicElements.tr)({
        key: (workshop.id),
        ...{ class: ({ suspended: !workshop.is_active }) },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
    (workshop.name);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
    (workshop.rfc);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
    (workshop.email);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
    (workshop.municipality);
    (workshop.state);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
    (workshop.photo_filename ? 'Adjunta' : 'Sin foto');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "status" },
        ...{ class: (workshop.is_active ? 'active' : 'inactive') },
    });
    (workshop.is_active ? 'Activo' : 'Suspendido');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({
        ...{ class: "actions" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.selectedWorkshop = workshop;
            } },
        type: "button",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.openEdit(workshop);
            } },
        type: "button",
        disabled: (__VLS_ctx.saving),
    });
    if (workshop.is_active) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (...[$event]) => {
                    if (!(workshop.is_active))
                        return;
                    __VLS_ctx.changeStatus(workshop, 'suspend');
                } },
            type: "button",
            ...{ class: "danger" },
            disabled: (__VLS_ctx.saving),
        });
    }
    else {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (...[$event]) => {
                    if (!!(workshop.is_active))
                        return;
                    __VLS_ctx.changeStatus(workshop, 'activate');
                } },
            type: "button",
            ...{ class: "secondary" },
            disabled: (__VLS_ctx.saving),
        });
    }
}
if (!__VLS_ctx.workshops.length) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.tr, __VLS_intrinsicElements.tr)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({
        colspan: "7",
    });
}
if (__VLS_ctx.selectedWorkshop) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.selectedWorkshop))
                    return;
                __VLS_ctx.selectedWorkshop = null;
            } },
        ...{ class: "modal-backdrop" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.article, __VLS_intrinsicElements.article)({
        ...{ class: "detail-modal" },
        role: "dialog",
        'aria-modal': "true",
        'aria-labelledby': "workshop-detail-title",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "modal-heading" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "eyebrow" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({
        id: "workshop-detail-title",
    });
    (__VLS_ctx.selectedWorkshop.name);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.selectedWorkshop))
                    return;
                __VLS_ctx.selectedWorkshop = null;
            } },
        type: "button",
        ...{ class: "close-button" },
        'aria-label': "Cerrar detalle",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dl, __VLS_intrinsicElements.dl)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedWorkshop.rfc);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedWorkshop.email);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedWorkshop.street_and_number || 'No registrada');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedWorkshop.neighborhood || 'No registrada');
    (__VLS_ctx.selectedWorkshop.postal_code ? `, ${__VLS_ctx.selectedWorkshop.postal_code}` : '');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedWorkshop.municipality);
    (__VLS_ctx.selectedWorkshop.state);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedWorkshop.photo_filename ? 'Adjunta' : 'Sin foto registrada');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "modal-actions" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.selectedWorkshop))
                    return;
                __VLS_ctx.selectedWorkshop = null;
            } },
        type: "button",
    });
}
if (__VLS_ctx.editing) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ onClick: (__VLS_ctx.closeEdit) },
        ...{ class: "modal-backdrop" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.form, __VLS_intrinsicElements.form)({
        ...{ onSubmit: (__VLS_ctx.updateWorkshop) },
        ...{ class: "detail-modal edit-modal" },
        novalidate: true,
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "modal-heading" },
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
        ...{ class: "close-button" },
        'aria-label': "Cerrar edición",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "edit-fields" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        required: true,
    });
    (__VLS_ctx.editForm.name);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        maxlength: "13",
        required: true,
    });
    (__VLS_ctx.editForm.rfc);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        type: "email",
        required: true,
    });
    (__VLS_ctx.editForm.email);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        required: true,
    });
    (__VLS_ctx.editForm.street_and_number);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        required: true,
    });
    (__VLS_ctx.editForm.neighborhood);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        inputmode: "numeric",
        maxlength: "5",
        required: true,
    });
    (__VLS_ctx.editForm.postal_code);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        required: true,
    });
    (__VLS_ctx.editForm.state);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        required: true,
    });
    (__VLS_ctx.editForm.municipality);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "current-photo" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    (__VLS_ctx.editPhoto ? `Nueva foto: ${__VLS_ctx.editPhoto.name}` : __VLS_ctx.editing.photo_filename ? 'Se conservará la foto actual.' : 'Sin foto actual.');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
        ...{ class: "upload-button" },
    });
    (__VLS_ctx.editing.photo_filename ? 'Cambiar foto' : 'Agregar foto');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        ...{ onChange: (__VLS_ctx.selectEditPhoto) },
        type: "file",
        accept: "image/*",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
    if (__VLS_ctx.error) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
            ...{ class: "error" },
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
    (__VLS_ctx.saving ? 'Guardando…' : 'Guardar cambios');
}
/** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
/** @type {__VLS_StyleScopedClasses['workshop-layout']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['workshop-form']} */ ;
/** @type {__VLS_StyleScopedClasses['error']} */ ;
/** @type {__VLS_StyleScopedClasses['success']} */ ;
/** @type {__VLS_StyleScopedClasses['photo-placeholder']} */ ;
/** @type {__VLS_StyleScopedClasses['upload-button']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['workshop-list']} */ ;
/** @type {__VLS_StyleScopedClasses['status']} */ ;
/** @type {__VLS_StyleScopedClasses['actions']} */ ;
/** @type {__VLS_StyleScopedClasses['danger']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-backdrop']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-modal']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
/** @type {__VLS_StyleScopedClasses['close-button']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-backdrop']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-modal']} */ ;
/** @type {__VLS_StyleScopedClasses['edit-modal']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
/** @type {__VLS_StyleScopedClasses['close-button']} */ ;
/** @type {__VLS_StyleScopedClasses['edit-fields']} */ ;
/** @type {__VLS_StyleScopedClasses['current-photo']} */ ;
/** @type {__VLS_StyleScopedClasses['upload-button']} */ ;
/** @type {__VLS_StyleScopedClasses['error']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            form: form,
            neighborhoods: neighborhoods,
            workshops: workshops,
            photo: photo,
            error: error,
            success: success,
            saving: saving,
            selectedWorkshop: selectedWorkshop,
            editing: editing,
            editForm: editForm,
            editPhoto: editPhoto,
            lookupPostalCode: lookupPostalCode,
            selectPhoto: selectPhoto,
            selectEditPhoto: selectEditPhoto,
            submit: submit,
            openEdit: openEdit,
            closeEdit: closeEdit,
            updateWorkshop: updateWorkshop,
            changeStatus: changeStatus,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
