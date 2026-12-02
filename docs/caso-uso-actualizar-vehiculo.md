# Caso de uso: Actualizar vehículo

**Actores autorizados:** Administrador y Recepcionista.  
**Propósito:** modificar los datos específicos de un vehículo asociado a un cliente activo.

## Precondiciones

- El actor tiene una sesión JWT válida y uno de los roles autorizados.
- El vehículo existe; para editarlo debe estar activo.
- El cliente propietario seleccionado existe y está activo; ninguno de los datos editables puede ser nulo o vacío.

## Flujo principal

1. El actor autorizado abre **Vehículos** y selecciona **Editar** en un vehículo activo.
2. La interfaz abre un modal con marca, modelo, versión, año, color, placas, VIN y cliente propietario precargados; el VIN se muestra solo para consulta.
3. El actor completa todos los campos obligatorios y guarda los cambios.
4. La interfaz envía `PATCH /api/v1/vehicles/{vehicle_id}` como formulario multipart.
5. La API valida el JWT, el rol, los datos, el cliente activo, la unicidad de placas y que el VIN permanezca sin cambios.
6. La interfaz cierra el modal, actualiza el listado y confirma el resultado.

## Reglas y flujos alternos

- Administrador y Recepcionista pueden editar, suspender o reactivar vehículos.
- Asesor, Técnico y Cliente conservan acceso de consulta, pero no ven acciones de modificación. La API devuelve `403` si intentan llamar una operación de cambio.
- Todos los campos del modal son obligatorios y no admiten valores nulos ni vacíos; el VIN se asigna al registrar el vehículo, no se puede editar y debe conservar entre 8 y 17 caracteres. El año debe estar entre 1900 y 2100.
- Placas duplicadas devuelven `409`; datos inválidos, cliente inactivo, campos faltantes o un intento de cambiar el VIN devuelven `422`.
- Una foto de reemplazo es opcional y debe ser una imagen de hasta 15 MB.

## Criterios de aceptación

- El modal muestra los valores actuales y no pierde cambios hasta que el actor guarda o cancela.
- El campo VIN es de solo lectura y un cambio enviado fuera de la interfaz es rechazado por la API.
- La respuesta de un vehículo siempre incluye versión, cliente propietario, `customer_id` y `photo_filename`; cuando no hay foto, este último se devuelve como cadena vacía, nunca como `null`.
- Una actualización exitosa refresca el listado y muestra confirmación.
- La restricción de roles se aplica tanto en la interfaz como en `PATCH /api/v1/vehicles/{vehicle_id}`.
