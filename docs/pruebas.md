# Pruebas

## Comandos

Ejecute las pruebas del backend desde `backend/` con el mismo intérprete donde se instalaron las dependencias:

```powershell
python -m pytest tests -q
```

Para validar el cliente, ejecute desde `frontend/`:

```powershell
npm test
npm run build
```

`npm run build` aplica el chequeo estricto de TypeScript y crea el paquete de producción. Ejecute `npm test` cuando existan pruebas Vitest afectadas; agregue una prueba para cada nueva regla de interfaz reutilizable.

## Cobertura actual

- **Unitarias de esquemas:** normalización de nombres, teléfono inválido y rechazo de roles fuera del catálogo.
- **Integración de autenticación y clientes:** rutas privadas sin sesión, alta correcta, duplicidad, permisos de Recepcionista y denegación a Técnico.
- **Integración de vehículos:** asociación a cliente obligatoria, prevención de placas/VIN duplicados al registro, rechazo de campos vacíos o nulos, VIN inmutable durante la actualización, suspensión, reactivación y actualización permitida solo para Administrador o Recepcionista.

## Criterios para cambios

Al modificar una ruta, cubra al menos el caso exitoso, una validación inválida y un acceso no autorizado cuando aplique. Para cambios en Vue, compruebe carga, vacío, error y la visibilidad de acciones por rol. No dependa únicamente de las guardas del frontend: la prueba de permisos debe alcanzar la API.
