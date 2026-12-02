import { computed, onMounted, ref, watch } from 'vue';
import { api } from '../services/api';
import { useAuthStore } from '../stores/auth';
const emptyForm = () => ({ brand: '', model: '', year: new Date().getFullYear(), color: '', version: '', license_plate: '', serial_number: '', customer_id: '' });
const vehicles = ref([]);
const customers = ref([]);
const form = ref(emptyForm());
const editing = ref(null);
const editForm = ref(emptyForm());
const photo = ref(null);
const editPhoto = ref(null);
const error = ref('');
const success = ref('');
const saving = ref(false);
const selectedVehicle = ref(null);
const auth = useAuthStore();
const canManageVehicles = computed(() => ['ADMINISTRADOR', 'RECEPCIONISTA'].includes(auth.user?.role.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleUpperCase('es-MX') ?? ''));
watch(() => form.value.serial_number, value => { if (value.length > 17)
    form.value.serial_number = value.slice(0, 17); });
async function load() { try {
    vehicles.value = (await api.get('/vehicles')).data;
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudieron cargar los vehículos.';
} }
async function loadCustomers() { try {
    customers.value = (await api.get('/vehicle-customers')).data;
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudieron cargar los clientes.';
} }
function valid(data) { return Boolean(data.brand.trim() && data.model.trim() && data.color.trim() && data.version.trim() && data.license_plate.trim().length >= 4 && data.serial_number.trim().length >= 8 && data.serial_number.trim().length <= 17 && data.customer_id && data.year >= 1900 && data.year <= 2100); }
function selectPhoto(event, editingPhoto = false) { const file = event.target.files?.[0]; error.value = ''; if (!file)
    return; if (!file.type.startsWith('image/')) {
    error.value = 'Seleccione únicamente una imagen.';
    return;
} ; if (file.size > 15 * 1024 * 1024) {
    error.value = 'La foto no puede superar 15 MB.';
    return;
} ; if (editingPhoto)
    editPhoto.value = file;
else
    photo.value = file; }
function payload(data, selectedPhoto) { const body = new FormData(); Object.entries(data).forEach(([key, value]) => body.append(key, String(value))); if (selectedPhoto)
    body.append('photo', selectedPhoto); return body; }
async function submit() { error.value = ''; success.value = ''; if (!valid(form.value)) {
    error.value = 'Complete todos los campos; el número de serie debe tener entre 8 y 17 caracteres.';
    return;
} ; saving.value = true; try {
    await api.post('/vehicles', payload(form.value, photo.value));
    success.value = 'Vehículo registrado correctamente.';
    form.value = emptyForm();
    photo.value = null;
    await load();
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudo registrar el vehículo.';
}
finally {
    saving.value = false;
} }
function openEdit(vehicle) { if (!canManageVehicles.value)
    return; if (!vehicle.is_active) {
    if (window.confirm(`¿Activar nuevamente ${vehicle.brand} ${vehicle.model}?`))
        activate(vehicle);
    return;
} ; error.value = ''; success.value = ''; editing.value = vehicle; editPhoto.value = null; editForm.value = { brand: vehicle.brand, model: vehicle.model, year: vehicle.year, color: vehicle.color, version: vehicle.version ?? '', license_plate: vehicle.license_plate, serial_number: vehicle.serial_number, customer_id: vehicle.customer_id ?? '' }; }
function closeEdit() { editing.value = null; }
async function update() { if (!editing.value)
    return; if (!editForm.value.customer_id) {
    error.value = 'Seleccione un cliente propietario.';
    return;
} ; if (editForm.value.serial_number.trim().length < 8 || editForm.value.serial_number.trim().length > 17) {
    error.value = 'Corrija el VIN: debe tener entre 8 y 17 caracteres.';
    return;
} ; if (!valid(editForm.value)) {
    error.value = 'Complete los campos del vehículo con datos válidos.';
    return;
} ; saving.value = true; error.value = ''; try {
    await api.patch(`/vehicles/${editing.value.id}`, payload(editForm.value, editPhoto.value));
    success.value = 'Vehículo actualizado correctamente.';
    closeEdit();
    await load();
}
catch (e) {
    error.value = typeof e.response?.data?.detail === 'string' ? e.response.data.detail : 'Revise los datos del vehículo e intente nuevamente.';
}
finally {
    saving.value = false;
} }
async function suspend(vehicle) { if (!window.confirm(`¿Suspender ${vehicle.brand} ${vehicle.model}? El registro se conservará.`))
    return; error.value = ''; success.value = ''; try {
    await api.patch(`/vehicles/${vehicle.id}/suspend`);
    success.value = 'Vehículo suspendido correctamente.';
    await load();
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudo suspender el vehículo.';
} }
async function activate(vehicle) { error.value = ''; success.value = ''; try {
    await api.patch(`/vehicles/${vehicle.id}/activate`);
    success.value = 'Vehículo activado correctamente.';
    await load();
}
catch (e) {
    error.value = e.response?.data?.detail ?? 'No se pudo activar el vehículo.';
} }
onMounted(async () => { await Promise.all([load(), loadCustomers()]); });
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['detail-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['photo-input']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['photo-input']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['danger']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-card']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-title']} */ ;
/** @type {__VLS_StyleScopedClasses['form-columns']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicles-table']} */ ;
/** @type {__VLS_StyleScopedClasses['danger']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicles-table']} */ ;
/** @type {__VLS_StyleScopedClasses['danger']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicles-table']} */ ;
/** @type {__VLS_StyleScopedClasses['inactive']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicles-table']} */ ;
/** @type {__VLS_StyleScopedClasses['inactive']} */ ;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "eyebrow" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h1, __VLS_intrinsicElements.h1)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "grid" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.form, __VLS_intrinsicElements.form)({
    ...{ onSubmit: (__VLS_ctx.submit) },
    ...{ class: "card" },
    novalidate: true,
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "form-columns" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    placeholder: "Toyota",
    required: true,
});
(__VLS_ctx.form.brand);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    placeholder: "Corolla",
    required: true,
});
(__VLS_ctx.form.model);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    placeholder: "XLE",
    required: true,
});
(__VLS_ctx.form.version);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    type: "number",
    min: "1900",
    max: "2100",
    required: true,
});
(__VLS_ctx.form.year);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    placeholder: "Blanco",
    required: true,
});
(__VLS_ctx.form.color);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    maxlength: "20",
    placeholder: "ABC-123-A",
    required: true,
});
(__VLS_ctx.form.license_plate);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    maxlength: "17",
    placeholder: "1HGBH41JXMN109186",
    required: true,
});
(__VLS_ctx.form.serial_number);
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.select, __VLS_intrinsicElements.select)({
    value: (__VLS_ctx.form.customer_id),
    required: true,
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
    value: "",
});
for (const [customer] of __VLS_getVForSourceType((__VLS_ctx.customers))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
        key: (customer.id),
        value: (customer.id),
    });
    (customer.name);
    (customer.email);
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
    disabled: (__VLS_ctx.saving || !__VLS_ctx.customers.length),
});
(__VLS_ctx.saving ? 'Guardando…' : '+ Registrar vehículo');
__VLS_asFunctionalElement(__VLS_intrinsicElements.article, __VLS_intrinsicElements.article)({
    ...{ class: "card vehicle-summary" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
    ...{ class: "photo-input" },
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
__VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.article, __VLS_intrinsicElements.article)({
    ...{ class: "card vehicles-table" },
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
for (const [vehicle] of __VLS_getVForSourceType((__VLS_ctx.vehicles))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.tr, __VLS_intrinsicElements.tr)({
        key: (vehicle.id),
        ...{ class: ({ suspended: !vehicle.is_active }) },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
    (vehicle.brand);
    (vehicle.model);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.br, __VLS_intrinsicElements.br)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
    (vehicle.version || 'Sin versión');
    (vehicle.year);
    (vehicle.color);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
    (vehicle.license_plate);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({
        ...{ class: "serial" },
    });
    (vehicle.serial_number);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
    (vehicle.customer_name || 'Sin cliente asignado');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
    (vehicle.photo_filename ? 'Adjunta' : 'Sin foto');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "status" },
        ...{ class: (vehicle.is_active ? 'active' : 'inactive') },
    });
    (vehicle.is_active ? 'Activo' : 'Suspendido');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.selectedVehicle = vehicle;
            } },
        type: "button",
    });
    if (__VLS_ctx.canManageVehicles) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (...[$event]) => {
                    if (!(__VLS_ctx.canManageVehicles))
                        return;
                    __VLS_ctx.openEdit(vehicle);
                } },
        });
        (vehicle.is_active ? 'Editar' : 'Activar');
        if (vehicle.is_active) {
            __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
                ...{ onClick: (...[$event]) => {
                        if (!(__VLS_ctx.canManageVehicles))
                            return;
                        if (!(vehicle.is_active))
                            return;
                        __VLS_ctx.suspend(vehicle);
                    } },
                ...{ class: "danger" },
            });
        }
    }
    else {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    }
}
if (!__VLS_ctx.vehicles.length) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.tr, __VLS_intrinsicElements.tr)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.td, __VLS_intrinsicElements.td)({
        colspan: "7",
    });
}
if (__VLS_ctx.selectedVehicle) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.selectedVehicle))
                    return;
                __VLS_ctx.selectedVehicle = null;
            } },
        ...{ class: "modal-backdrop" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
        ...{ class: "modal-card vehicle-detail" },
        role: "dialog",
        'aria-modal': "true",
        'aria-labelledby': "vehicle-detail-title",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "modal-title" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "eyebrow" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({
        id: "vehicle-detail-title",
    });
    (__VLS_ctx.selectedVehicle.brand);
    (__VLS_ctx.selectedVehicle.model);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.selectedVehicle))
                    return;
                __VLS_ctx.selectedVehicle = null;
            } },
        type: "button",
        ...{ class: "close" },
        'aria-label': "Cerrar detalle",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dl, __VLS_intrinsicElements.dl)({
        ...{ class: "detail-grid" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedVehicle.brand);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedVehicle.model);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedVehicle.version || 'Sin versión');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedVehicle.year);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedVehicle.color);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedVehicle.license_plate);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedVehicle.serial_number);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedVehicle.customer_name || 'Sin cliente asignado');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedVehicle.is_active ? 'Activo' : 'Suspendido');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.selectedVehicle.photo_filename ? 'Adjunta' : 'Sin foto');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "modal-actions" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.selectedVehicle))
                    return;
                __VLS_ctx.selectedVehicle = null;
            } },
        type: "button",
    });
}
if (__VLS_ctx.editing && __VLS_ctx.canManageVehicles) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ onClick: (__VLS_ctx.closeEdit) },
        ...{ class: "modal-backdrop" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.form, __VLS_intrinsicElements.form)({
        ...{ onSubmit: (__VLS_ctx.update) },
        ...{ class: "modal-card" },
        role: "dialog",
        'aria-modal': "true",
        'aria-labelledby': "edit-vehicle-title",
        novalidate: true,
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "modal-title" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "eyebrow" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({
        id: "edit-vehicle-title",
    });
    (__VLS_ctx.editing.brand);
    (__VLS_ctx.editing.model);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (__VLS_ctx.closeEdit) },
        type: "button",
        ...{ class: "close" },
        'aria-label': "Cerrar",
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "form-columns" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        required: true,
    });
    (__VLS_ctx.editForm.brand);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        required: true,
    });
    (__VLS_ctx.editForm.model);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        required: true,
    });
    (__VLS_ctx.editForm.version);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        type: "number",
        min: "1900",
        max: "2100",
        required: true,
    });
    (__VLS_ctx.editForm.year);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        required: true,
    });
    (__VLS_ctx.editForm.color);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        maxlength: "20",
        required: true,
    });
    (__VLS_ctx.editForm.license_plate);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        readonly: (__VLS_ctx.editing.serial_number.trim().length >= 8 && __VLS_ctx.editing.serial_number.trim().length <= 17),
        'aria-describedby': "vin-help",
        required: true,
    });
    (__VLS_ctx.editForm.serial_number);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({
        id: "vin-help",
    });
    (__VLS_ctx.editing.serial_number.trim().length < 8 || __VLS_ctx.editing.serial_number.trim().length > 17 ? 'Este VIN anterior no es válido. Corrígelo con el número real del vehículo (entre 8 y 17 caracteres).' : 'El VIN se asigna al registrar el vehículo y no puede modificarse.');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.select, __VLS_intrinsicElements.select)({
        value: (__VLS_ctx.editForm.customer_id),
        required: true,
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
        value: "",
    });
    for (const [customer] of __VLS_getVForSourceType((__VLS_ctx.customers))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.option, __VLS_intrinsicElements.option)({
            key: (customer.id),
            value: (customer.id),
        });
        (customer.name);
        (customer.email);
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.label, __VLS_intrinsicElements.label)({
        ...{ class: "photo-input" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
        ...{ onChange: (event => __VLS_ctx.selectPhoto(event, true)) },
        type: "file",
        accept: "image/*",
    });
    if (__VLS_ctx.editPhoto) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
        (__VLS_ctx.editPhoto.name);
    }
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
/** @type {__VLS_StyleScopedClasses['form-columns']} */ ;
/** @type {__VLS_StyleScopedClasses['error']} */ ;
/** @type {__VLS_StyleScopedClasses['success']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-summary']} */ ;
/** @type {__VLS_StyleScopedClasses['photo-input']} */ ;
/** @type {__VLS_StyleScopedClasses['card']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicles-table']} */ ;
/** @type {__VLS_StyleScopedClasses['serial']} */ ;
/** @type {__VLS_StyleScopedClasses['status']} */ ;
/** @type {__VLS_StyleScopedClasses['danger']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-backdrop']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-card']} */ ;
/** @type {__VLS_StyleScopedClasses['vehicle-detail']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-title']} */ ;
/** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
/** @type {__VLS_StyleScopedClasses['close']} */ ;
/** @type {__VLS_StyleScopedClasses['detail-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-backdrop']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-card']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-title']} */ ;
/** @type {__VLS_StyleScopedClasses['eyebrow']} */ ;
/** @type {__VLS_StyleScopedClasses['close']} */ ;
/** @type {__VLS_StyleScopedClasses['form-columns']} */ ;
/** @type {__VLS_StyleScopedClasses['photo-input']} */ ;
/** @type {__VLS_StyleScopedClasses['error']} */ ;
/** @type {__VLS_StyleScopedClasses['modal-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            vehicles: vehicles,
            customers: customers,
            form: form,
            editing: editing,
            editForm: editForm,
            photo: photo,
            editPhoto: editPhoto,
            error: error,
            success: success,
            saving: saving,
            selectedVehicle: selectedVehicle,
            canManageVehicles: canManageVehicles,
            selectPhoto: selectPhoto,
            submit: submit,
            openEdit: openEdit,
            closeEdit: closeEdit,
            update: update,
            suspend: suspend,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
