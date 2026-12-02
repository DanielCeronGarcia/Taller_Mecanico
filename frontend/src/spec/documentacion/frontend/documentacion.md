---
name: vue-documentation
description: Documenta componentes, vistas, rutas, estado y consumo de API de Vue 3 en este frontend. Úsalo al agregar o mejorar documentación de Vue; no para cambios generales de UI sin documentación.
metadata:
  short-description: Documenta el frontend Vue 3
---

# Documentación de Vue 3

Para consultar el mapa completo de documentos y su orden de lectura, vuelva al [orquestador](../../orquestador/ORQUESTADOR.md).

> Referencia del proyecto: versión 0.4.0. Revisar `docs/CHANGELOG.md` cuando cambie un flujo visible.

## Objetivo

Crear documentación útil para que otra persona pueda entender, usar y modificar el frontend sin deducir su comportamiento desde la implementación. Documentar contratos observables y decisiones relevantes; no repetir detalles triviales de Vue ni comentarios obsoletos.

## Contexto del repositorio

Este frontend usa Vue 3, TypeScript, Vite, Vue Router, Pinia y Axios. Las pantallas están en `frontend/src/views/`, las rutas y guardas en `frontend/src/router/index.ts`, el estado de autenticación en `frontend/src/stores/auth.ts` y el cliente HTTP en `frontend/src/services/api.ts`. La documentación transversal se mantiene en `docs/`.

## Componentes y vistas

Documentar cada componente reutilizable con una descripción breve de su responsabilidad, sus `props`, eventos emitidos, ranuras y estados visibles. Preferir tipos e interfaces explícitos como fuente de contrato; agregar comentarios solo cuando expliquen restricciones de negocio o efectos no evidentes.

```ts
interface CustomerFormProps {
  initialValue?: Customer
  submitting?: boolean
}

const emit = defineEmits<{
  submit: [payload: CustomerCreate]
  cancel: []
}>()
```

Para una vista, documentar su propósito, datos requeridos, permisos, flujos de carga, estado vacío, errores y la navegación que desencadena. No duplicar el contenido de los textos de la interfaz salvo que sea un mensaje importante de negocio.

## Rutas y permisos

Al crear o cambiar una ruta, actualizar una tabla o sección en `docs/` que incluya: URL, vista, autenticación requerida, roles permitidos y comportamiento ante acceso denegado. Reflejar exactamente los metadatos de `frontend/src/router/index.ts`; no asumir permisos solo por el nombre de una pantalla.

Explicar las redirecciones relevantes, en especial el parámetro `redirect` al iniciar sesión y la ruta predeterminada por rol. Mantener los roles normalizados de acuerdo con la guarda actual y verificar que frontend y API representen la misma política.

En `VehiclesView.vue`, documentar que las acciones de editar, suspender y activar se muestran únicamente a Administrador y Recepcionista. Los perfiles con consulta ven el listado sin controles de modificación; la API debe conservar la misma regla.

## Estado y datos remotos

Documentar los stores de Pinia por nombre, estado, getters, acciones y efectos persistentes. Para `auth`, especificar que el token se guarda como `access_token` en `localStorage`, que `loadUser()` consulta `/auth/me` y que `logout()` elimina sesión local.

Para cada operación remota, documentar método HTTP, ruta relativa, cuerpo, respuesta, errores que se muestran al usuario y qué vista o store la consume. Mantener la URL base y el encabezado Bearer centralizados en `src/services/api.ts`; no documentar ni almacenar tokens reales.

## UX, accesibilidad y seguridad

Documentar estados de carga, éxito, vacío y error para flujos asíncronos. Indicar etiquetas, validaciones, mensajes de error y navegación por teclado cuando afecten el uso de formularios o controles. Nunca considerar una guarda de ruta como control de seguridad: la API debe aplicar autorización.

No incluir contraseñas, tokens, datos personales reales ni valores de variables de entorno. Mencionar únicamente nombres de configuración, por ejemplo `VITE_API_URL`.

## Documentación de cambios

Cuando un cambio afecte la experiencia, actualizar el documento relevante de `docs/` con el objetivo, alcance, permisos, pasos principales y capturas solo si aclaran una modificación visual significativa. Mantener ejemplos TypeScript coherentes con `strict` y evitar ejemplos que no compilen.

## Lista de verificación

- [ ] Las rutas, roles y redirecciones documentados coinciden con `src/router/index.ts`.
- [ ] Los componentes reutilizables describen contrato, eventos y estados visibles.
- [ ] Los endpoints y errores documentados coinciden con el backend y el cliente Axios.
- [ ] Se documentan carga, vacío y error en los flujos modificados.
- [ ] No se exponen secretos, tokens ni datos reales de usuarios.
- [ ] `cd frontend; npm run build` y, cuando existan pruebas afectadas, `npm test` pasan.

## Flujo para cambios generados por IA

1. Revisar la vista, ruta, store, servicio y documentación existentes antes de escribir.
2. Actualizar contratos TypeScript, documentación de comportamiento y ejemplos al mismo tiempo.
3. Comprobar permisos contra las guardas y contra la documentación de la API.
4. Ejecutar la compilación, revisar la interfaz cuando cambie un flujo y reportar límites no documentados sin inventar comportamiento.
