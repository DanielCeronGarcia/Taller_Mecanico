---
name: orquestador
description: Mantiene y valida el mapa de documentos Markdown de este repositorio. Úsalo al crear, mover, renombrar, eliminar o auditar documentación del proyecto.
metadata:
  short-description: Orquesta la documentación Markdown
---

# Orquestador de documentación

## Objetivo

Mantener `frontend/src/spec/orquestador/ORQUESTADOR.md` como índice completo, navegable y confiable de la documentación Markdown del repositorio.

## Antes de modificar documentación

1. Leer el orquestador y las guías directamente afectadas.
2. Inventariar los archivos Markdown con `rg --files -g '*.md'`.
3. Comparar el inventario con las rutas enlazadas desde el orquestador.
4. Verificar cada enlace relativo antes de declarar el trabajo terminado.

## Reglas de mantenimiento

- Cuando se cree, mueva, renombre o elimine un `.md`, actualizar el índice en el mismo cambio.
- Para cada entrada, indicar el propósito operativo del documento, no solo su nombre.
- Mantener un solo documento de referencia por tema. Si una guía se replica en otra ruta, declarar la fuente de verdad y mantener las copias sincronizadas o sustituirlas por un enlace.
- No convertir el orquestador en una especificación funcional: enlazar el caso de uso correspondiente para reglas de negocio, permisos y validaciones.
- Mantener los enlaces de regreso al orquestador en las guías especializadas cuando ayuden a la navegación.

## Versionado

El orquestador, `README.md`, el historial de cambios y los metadatos públicos de la aplicación deben mostrar la misma versión de entrega. Para cambios funcionales compatibles, incrementar la versión menor y registrar el cambio en `docs/CHANGELOG.md`.

## Validación final

- [ ] Todos los Markdown, salvo el propio orquestador, aparecen una vez en el índice o están justificados como contenido generado.
- [ ] Todas las rutas relativas del índice existen.
- [ ] Las guías especializadas enlazan al orquestador cuando corresponda.
- [ ] La versión documental coincide con `docs/CHANGELOG.md`, `frontend/package.json` y `backend/app/main.py`.
- [ ] No hay documentación duplicada con instrucciones divergentes.
