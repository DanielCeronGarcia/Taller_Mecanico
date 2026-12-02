<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { api } from '../services/api'
import { useAuthStore } from '../stores/auth'

interface Customer { id: number; name: string; email: string }
interface Vehicle { id: number; brand: string; model: string; year: number; color: string; version: string | null; license_plate: string; serial_number: string; customer_id: number | null; customer_name: string | null; photo_filename: string | null; is_active: boolean }
interface VehicleForm { brand: string; model: string; year: number; color: string; version: string; license_plate: string; serial_number: string; customer_id: number | '' }
const emptyForm = (): VehicleForm => ({ brand: '', model: '', year: new Date().getFullYear(), color: '', version: '', license_plate: '', serial_number: '', customer_id: '' })
const vehicles = ref<Vehicle[]>([]); const customers = ref<Customer[]>([]); const form = ref<VehicleForm>(emptyForm()); const editing = ref<Vehicle | null>(null); const editForm = ref<VehicleForm>(emptyForm()); const photo = ref<File | null>(null); const editPhoto = ref<File | null>(null)
const error = ref(''); const success = ref(''); const saving = ref(false)
const selectedVehicle = ref<Vehicle | null>(null)
const auth = useAuthStore()
const canManageVehicles = computed(() => ['ADMINISTRADOR', 'RECEPCIONISTA'].includes(auth.user?.role.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleUpperCase('es-MX') ?? ''))
watch(() => form.value.serial_number, value => { if (value.length > 17) form.value.serial_number = value.slice(0, 17) })
async function load() { try { vehicles.value = (await api.get('/vehicles')).data } catch (e: any) { error.value = e.response?.data?.detail ?? 'No se pudieron cargar los vehículos.' } }
async function loadCustomers() { try { customers.value = (await api.get('/vehicle-customers')).data } catch (e: any) { error.value = e.response?.data?.detail ?? 'No se pudieron cargar los clientes.' } }
function valid(data: VehicleForm) { return Boolean(data.brand.trim() && data.model.trim() && data.color.trim() && data.version.trim() && data.license_plate.trim().length >= 4 && data.serial_number.trim().length >= 8 && data.serial_number.trim().length <= 17 && data.customer_id && data.year >= 1900 && data.year <= 2100) }
function selectPhoto(event: Event, editingPhoto = false) { const file = (event.target as HTMLInputElement).files?.[0]; error.value = ''; if (!file) return; if (!file.type.startsWith('image/')) { error.value = 'Seleccione únicamente una imagen.'; return }; if (file.size > 15 * 1024 * 1024) { error.value = 'La foto no puede superar 15 MB.'; return }; if (editingPhoto) editPhoto.value = file; else photo.value = file }
function payload(data: VehicleForm, selectedPhoto: File | null) { const body = new FormData(); Object.entries(data).forEach(([key, value]) => body.append(key, String(value))); if (selectedPhoto) body.append('photo', selectedPhoto); return body }
async function submit() { error.value = ''; success.value = ''; if (!valid(form.value)) { error.value = 'Complete todos los campos; el número de serie debe tener entre 8 y 17 caracteres.'; return }; saving.value = true; try { await api.post('/vehicles', payload(form.value, photo.value)); success.value = 'Vehículo registrado correctamente.'; form.value = emptyForm(); photo.value = null; await load() } catch (e: any) { error.value = e.response?.data?.detail ?? 'No se pudo registrar el vehículo.' } finally { saving.value = false } }
function openEdit(vehicle: Vehicle) { if (!canManageVehicles.value) return; if (!vehicle.is_active) { if (window.confirm(`¿Activar nuevamente ${vehicle.brand} ${vehicle.model}?`)) activate(vehicle); return }; error.value = ''; success.value = ''; editing.value = vehicle; editPhoto.value = null; editForm.value = { brand: vehicle.brand, model: vehicle.model, year: vehicle.year, color: vehicle.color, version: vehicle.version ?? '', license_plate: vehicle.license_plate, serial_number: vehicle.serial_number, customer_id: vehicle.customer_id ?? '' } }
function closeEdit() { editing.value = null }
async function update() { if (!editing.value) return; if (!editForm.value.customer_id) { error.value = 'Seleccione un cliente propietario.'; return }; if (editForm.value.serial_number.trim().length < 8 || editForm.value.serial_number.trim().length > 17) { error.value = 'Corrija el VIN: debe tener entre 8 y 17 caracteres.'; return }; if (!valid(editForm.value)) { error.value = 'Complete los campos del vehículo con datos válidos.'; return }; saving.value = true; error.value = ''; try { await api.patch(`/vehicles/${editing.value.id}`, payload(editForm.value, editPhoto.value)); success.value = 'Vehículo actualizado correctamente.'; closeEdit(); await load() } catch (e: any) { error.value = typeof e.response?.data?.detail === 'string' ? e.response.data.detail : 'Revise los datos del vehículo e intente nuevamente.' } finally { saving.value = false } }
async function suspend(vehicle: Vehicle) { if (!window.confirm(`¿Suspender ${vehicle.brand} ${vehicle.model}? El registro se conservará.`)) return; error.value = ''; success.value = ''; try { await api.patch(`/vehicles/${vehicle.id}/suspend`); success.value = 'Vehículo suspendido correctamente.'; await load() } catch (e: any) { error.value = e.response?.data?.detail ?? 'No se pudo suspender el vehículo.' } }
async function activate(vehicle: Vehicle) { error.value = ''; success.value = ''; try { await api.patch(`/vehicles/${vehicle.id}/activate`); success.value = 'Vehículo activado correctamente.'; await load() } catch (e: any) { error.value = e.response?.data?.detail ?? 'No se pudo activar el vehículo.' } }
onMounted(async () => { await Promise.all([load(), loadCustomers()]) })
</script>

<template>
  <section>
    <p class="eyebrow">OPERACIÓN DEL TALLER</p>
    <h1>Vehículos</h1>
    <p>Registre los vehículos y asígnelos al cliente propietario.</p>

    <div class="grid">
      <form class="card" @submit.prevent="submit" novalidate>
        <h2>Registrar vehículo</h2>
        <div class="form-columns">
          <label>Marca<input v-model.trim="form.brand" placeholder="Toyota" required /></label>
          <label>Modelo<input v-model.trim="form.model" placeholder="Corolla" required /></label>
          <label>Versión<input v-model.trim="form.version" placeholder="XLE" required /></label>
          <label>Año<input v-model.number="form.year" type="number" min="1900" max="2100" required /></label>
          <label>Color<input v-model.trim="form.color" placeholder="Blanco" required /></label>
        </div>
        <label>Placas<input v-model.trim="form.license_plate" maxlength="20" placeholder="ABC-123-A" required /></label>
        <label>Número de serie (VIN)<input v-model.trim="form.serial_number" maxlength="17" placeholder="1HGBH41JXMN109186" required /></label>
        <label>Cliente propietario<select v-model="form.customer_id" required><option value="">Seleccione un cliente</option><option v-for="customer in customers" :key="customer.id" :value="customer.id">{{ customer.name }} · {{ customer.email }}</option></select></label>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <p v-if="success" class="success">{{ success }}</p>
        <button :disabled="saving || !customers.length">{{ saving ? 'Guardando…' : '+ Registrar vehículo' }}</button>
      </form>

      <article class="card vehicle-summary">
        <span>▱</span><h2>Foto del vehículo</h2>
        <p>Cada vehículo se asocia a un cliente y su número de serie se valida para evitar duplicados.</p>
        <label class="photo-input">Foto del vehículo (opcional, máximo 15 MB)<input type="file" accept="image/*" @change="selectPhoto" /><small v-if="photo">{{ photo.name }}</small></label>
        <small>Solo se aceptan fotos de imagen menores a 15 MB.</small>
      </article>
    </div>

    <article class="card vehicles-table">
      <h2>Vehículos registrados</h2>
      <table>
        <thead><tr><th>Vehículo</th><th>Placas</th><th>Número de serie</th><th>Cliente</th><th>Foto</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody>
          <tr v-for="vehicle in vehicles" :key="vehicle.id" :class="{ suspended: !vehicle.is_active }">
            <td><strong>{{ vehicle.brand }} {{ vehicle.model }}</strong><br><small>{{ vehicle.version || 'Sin versión' }} · {{ vehicle.year }} · {{ vehicle.color }}</small></td>
            <td>{{ vehicle.license_plate }}</td><td class="serial">{{ vehicle.serial_number }}</td>
            <td>{{ vehicle.customer_name || 'Sin cliente asignado' }}</td><td>{{ vehicle.photo_filename ? 'Adjunta' : 'Sin foto' }}</td>
            <td><span class="status" :class="vehicle.is_active ? 'active' : 'inactive'">{{ vehicle.is_active ? 'Activo' : 'Suspendido' }}</span></td>
            <td>
              <button type="button" @click="selectedVehicle = vehicle">Ver detalle</button>
              <template v-if="canManageVehicles">
                <button @click="openEdit(vehicle)">{{ vehicle.is_active ? 'Editar' : 'Activar' }}</button>
                <button v-if="vehicle.is_active" class="danger" @click="suspend(vehicle)">Suspender</button>
              </template>
              <span v-else>Solo consulta</span>
            </td>
          </tr>
          <tr v-if="!vehicles.length"><td colspan="7">Aún no hay vehículos registrados.</td></tr>
        </tbody>
      </table>
    </article>

    <div v-if="selectedVehicle" class="modal-backdrop" @click.self="selectedVehicle = null">
      <section class="modal-card vehicle-detail" role="dialog" aria-modal="true" aria-labelledby="vehicle-detail-title">
        <div class="modal-title"><div><p class="eyebrow">DETALLE DEL VEHÍCULO</p><h2 id="vehicle-detail-title">{{ selectedVehicle.brand }} {{ selectedVehicle.model }}</h2></div><button type="button" class="close" aria-label="Cerrar detalle" @click="selectedVehicle = null">×</button></div>
        <dl class="detail-grid">
          <div><dt>Marca</dt><dd>{{ selectedVehicle.brand }}</dd></div><div><dt>Modelo</dt><dd>{{ selectedVehicle.model }}</dd></div>
          <div><dt>Versión</dt><dd>{{ selectedVehicle.version || 'Sin versión' }}</dd></div><div><dt>Año</dt><dd>{{ selectedVehicle.year }}</dd></div>
          <div><dt>Color</dt><dd>{{ selectedVehicle.color }}</dd></div><div><dt>Placas</dt><dd>{{ selectedVehicle.license_plate }}</dd></div>
          <div><dt>Número de serie (VIN)</dt><dd>{{ selectedVehicle.serial_number }}</dd></div><div><dt>Cliente propietario</dt><dd>{{ selectedVehicle.customer_name || 'Sin cliente asignado' }}</dd></div>
          <div><dt>Estado</dt><dd>{{ selectedVehicle.is_active ? 'Activo' : 'Suspendido' }}</dd></div><div><dt>Foto</dt><dd>{{ selectedVehicle.photo_filename ? 'Adjunta' : 'Sin foto' }}</dd></div>
        </dl>
        <div class="modal-actions"><button type="button" @click="selectedVehicle = null">Cerrar</button></div>
      </section>
    </div>

    <div v-if="editing && canManageVehicles" class="modal-backdrop" @click.self="closeEdit">
      <form class="modal-card" role="dialog" aria-modal="true" aria-labelledby="edit-vehicle-title" @submit.prevent="update" novalidate>
        <div class="modal-title"><div><p class="eyebrow">EDITAR VEHÍCULO</p><h2 id="edit-vehicle-title">{{ editing.brand }} {{ editing.model }}</h2></div><button type="button" class="close" aria-label="Cerrar" @click="closeEdit">×</button></div>
        <div class="form-columns">
          <label>Marca<input v-model.trim="editForm.brand" required /></label><label>Modelo<input v-model.trim="editForm.model" required /></label>
          <label>Versión<input v-model.trim="editForm.version" required /></label><label>Año<input v-model.number="editForm.year" type="number" min="1900" max="2100" required /></label>
          <label>Color<input v-model.trim="editForm.color" required /></label>
        </div>
        <label>Placas<input v-model.trim="editForm.license_plate" maxlength="20" required /></label>
        <label>Número de serie (VIN)<input v-model.trim="editForm.serial_number" :readonly="editing.serial_number.trim().length >= 8 && editing.serial_number.trim().length <= 17" aria-describedby="vin-help" required /><small id="vin-help">{{ editing.serial_number.trim().length < 8 || editing.serial_number.trim().length > 17 ? 'Este VIN anterior no es válido. Corrígelo con el número real del vehículo (entre 8 y 17 caracteres).' : 'El VIN se asigna al registrar el vehículo y no puede modificarse.' }}</small></label>
        <label>Cliente propietario<select v-model="editForm.customer_id" required><option value="">Seleccione un cliente</option><option v-for="customer in customers" :key="customer.id" :value="customer.id">{{ customer.name }} · {{ customer.email }}</option></select></label>
        <label class="photo-input">Reemplazar foto (opcional, máximo 15 MB)<input type="file" accept="image/*" @change="event => selectPhoto(event, true)" /><small v-if="editPhoto">{{ editPhoto.name }}</small></label>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div class="modal-actions"><button type="button" class="secondary" @click="closeEdit">Cancelar</button><button :disabled="saving">{{ saving ? 'Actualizando…' : 'Guardar cambios' }}</button></div>
      </form>
    </div>
  </section>
</template>

<style scoped>
.detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin: 22px 0; }.detail-grid div { padding: 12px; background: #f4f8fd; border-radius: 10px; }.detail-grid dt { color: #637b96; font-size: .8rem; font-weight: 700; }.detail-grid dd { margin: 5px 0 0; color: #183b62; overflow-wrap: anywhere; } @media (max-width: 600px) { .detail-grid { grid-template-columns: 1fr; } }
.modal-card { max-height: calc(100dvh - 40px); overflow-y: auto; overscroll-behavior: contain; }
.form-columns { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }.vehicle-summary { display: grid; place-content: center; justify-items: center; gap: 10px; min-height: 360px; padding: 28px; border: 2px dashed #a9c8ed; border-radius: 12px; color: #47749f; background: #f5f9ff; text-align: center; }.vehicle-summary::before { color: #2c80dc; font-size: 4rem; line-height: 1; content: '▱'; }.vehicle-summary > span, .vehicle-summary p { display: none; }.vehicle-summary h2 { margin: 0; color: #285a8f; font-size: 0; }.vehicle-summary h2::after { font-size: 1.05rem; content: 'Foto del vehículo'; }.vehicle-summary .photo-input { display: grid; width: auto; justify-items: center; margin: 6px auto 0; padding: 10px 14px; border: 0; border-radius: 7px; color: #fff; background: #126dcc; cursor: pointer; font-size: .85rem; }.vehicle-summary .photo-input input { display: none; }.vehicle-summary .photo-input small { overflow: hidden; max-width: 220px; color: #e5f1ff; text-overflow: ellipsis; white-space: nowrap; }.vehicle-summary > small { color: #6380a0; }.vehicles-table { margin-top: 24px; overflow: auto; }.serial { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: .8rem; }.suspended { opacity: .65; }.status { display: inline-block; padding: 4px 9px; border-radius: 999px; font-size: .75rem; font-weight: 750; }.active { color: #0c65bf; background: #e7f2ff; }.inactive { color: #9b4d5b; background: #fdebed; }.danger { background: #b45461; border-color: #b45461; }.danger:hover { background: #943d4b; }.modal-backdrop { position: fixed; inset: 0; z-index: 10; display: grid; place-items: center; padding: 20px; background: #13284480; }.modal-card { width: min(100%, 600px); background: #fff; border-radius: 12px; padding: 28px; box-shadow: 0 24px 64px #1328324d; }.modal-title { display: flex; align-items: start; justify-content: space-between; gap: 16px; }.modal-title h2 { margin: 0; }.close { min-width: 35px; padding: 0; font-size: 1.65rem; line-height: 35px; background: #edf4fd; border-color: #edf4fd; color: #1b65bb; box-shadow: none; }.secondary { background: #eff3f8; border-color: #dce5ef; color: #42607d; box-shadow: none; }.modal-actions { display: flex; justify-content: end; gap: 10px; }@media (max-width: 600px) { .form-columns { grid-template-columns: 1fr; } }
.vehicle-summary::before { content: none; }
.vehicle-summary > span { display: grid; width: 66px; height: 66px; place-items: center; margin: 0; border-radius: 0; color: #2c80dc; background: transparent; font-size: 0; }
.vehicle-summary > span::after { font-size: 4rem; line-height: 1; content: '▧'; }
.vehicles-table .danger { font-size: 0; }
.vehicles-table .danger::after { font-size: .78rem; content: 'Suspender'; }
.vehicles-table .inactive { font-size: 0; }
.vehicles-table .inactive::after { font-size: .75rem; content: 'Suspendido'; }
</style>
