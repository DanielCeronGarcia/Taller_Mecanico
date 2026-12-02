# Orquestador de documentación

**Versión documental:** 0.4.0 · **Última actualización:** 2026-11-05

Este archivo es el punto de entrada para la documentación Markdown del repositorio. Úsalo primero para localizar la guía adecuada; no sustituye los documentos enlazados ni inventa reglas que no estén definidas en ellos.

## Orden de consulta

1. [Guía de repositorio](../../../../AGENTS.md): estructura, comandos, estilo, pruebas y reglas de contribución generales.
2. [README](../../../../README.md): puesta en marcha, arquitectura de alto nivel, roles y alcance del sistema.
3. Documentación específica del cambio: caso de uso, pruebas, backend o frontend.
4. Skills reutilizables para documentar módulos FastAPI o Vue.

Cuando una instrucción sea contradictoria, priorizar `AGENTS.md` y después la guía más específica del área modificada.

## Índice completo

| Documento | Uso principal |
| --- | --- |
| [AGENTS.md](../../../../AGENTS.md) | Convenciones y flujo de contribución de todo el monorepo. |
| [README.md](../../../../README.md) | Configuración local, estructura y roles de negocio. |
| [Historial de cambios](../../../../docs/CHANGELOG.md) | Versiones entregadas y cambios funcionales relevantes. |
| [Caso de uso: registrar cliente](../../../../docs/caso-uso-registrar-cliente.md) | Flujo funcional, permisos y respuestas esperadas para el registro de clientes. |
| [Caso de uso: actualizar vehículo](../../../../docs/caso-uso-actualizar-vehiculo.md) | Permisos, validaciones y flujo del modal de actualización de vehículos. |
| [Pruebas incluidas](../../../../docs/pruebas.md) | Cobertura actual del backend y comando para ejecutarla. |
| [AGENTS.md de especificaciones](../agents/AGENTS.md) | Copia de las directrices generales dentro de `frontend/src/spec/`; aplica únicamente a ese árbol. |
| [Guía de documentación FastAPI](../documentacion/backend/documentacion.md) | Reglas de documentación de endpoints, esquemas, JWT y OpenAPI. |
| [Guía de documentación Vue](../documentacion/frontend/documentacion.md) | Reglas de documentación de vistas, rutas, Pinia, Axios y UX. |
| [Skill de documentación FastAPI](../../../../skills/fastapi-documentation/SKILL.md) | Skill reutilizable para cambios de documentación del backend. |
| [Skill de documentación Vue](../../../../skills/vue-documentation/SKILL.md) | Skill reutilizable para cambios de documentación del frontend. |
| [Skill Orquestador](../../../../skills/orquestador/SKILL.md) | Skill reutilizable para auditar y mantener este índice Markdown. |

## Mantenimiento

Al crear, mover, renombrar o eliminar un archivo `.md`, actualizar esta tabla en el mismo cambio. Verificar que las rutas relativas funcionen desde este directorio y que la descripción refleje el contenido actual.

Las guías de `frontend/src/spec/documentacion/` y los archivos equivalentes de `skills/` cubren el mismo dominio. Antes de modificar una de esas parejas, definir cuál será la fuente de verdad y sincronizar la otra, o reemplazar la duplicada por un enlace, para evitar que sus instrucciones diverjan.
