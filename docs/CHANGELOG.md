# Historial de cambios

Este proyecto usa versionado semántico: `MAYOR.MENOR.PARCHE`.

## 0.4.0 — 2026-11-05

### Cambiado

- La actualización y respuesta de vehículos requieren versión y cliente propietario; no se admiten valores nulos para esos datos de negocio. La foto opcional se representa como cadena vacía cuando no existe.

## 0.3.0 — 2026-11-05

### Cambiado

- El VIN de un vehículo queda inmutable después de registrarlo. El modal lo muestra como campo de solo lectura y la API rechaza cambios directos con `422`.

## 0.2.0 — 2026-11-04

### Añadido

- Modal para actualizar los datos de un vehículo y su cliente propietario.
- Validación de campos obligatorios, VIN, año, cliente activo y duplicados de placas/VIN.
- Caso de uso y pruebas de autorización para la actualización de vehículos.

### Seguridad

- Solo Administrador y Recepcionista pueden actualizar, suspender o reactivar vehículos; los demás roles mantienen únicamente el acceso de consulta que ya tengan asignado.
