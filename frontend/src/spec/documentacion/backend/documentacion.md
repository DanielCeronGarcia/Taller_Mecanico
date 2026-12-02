---
name: fastapi-documentation
description: Documenta endpoints, esquemas, autenticación y comportamiento operativo de FastAPI en este backend. Úsalo al agregar o mejorar documentación de la API; no para desarrollo general sin trabajo de documentación.
metadata:
  short-description: Documenta módulos y endpoints FastAPI
---

# Documentación de FastAPI

Para consultar el mapa completo de documentos y su orden de lectura, vuelva al [orquestador](../../orquestador/ORQUESTADOR.md).

> Referencia del proyecto: versión 0.4.0. Revisar `docs/CHANGELOG.md` cuando cambie.

## Objetivo

Generar documentación de la API que permita al frontend consumir el servicio de forma segura sin leer código de implementación. Tratar el esquema OpenAPI generado como contrato y mantenerlo alineado con el comportamiento real.

## Contexto del repositorio

La API inicia en `backend/app/main.py` y expone rutas desde `backend/app/api/routes.py` bajo `/api/v1`. Los modelos de solicitud y respuesta pertenecen a `backend/app/schemas/schemas.py`; las utilidades de autenticación están en `backend/app/core/security.py` y `backend/app/api/deps.py`. Conservar el modelo de autorización JWT y los nombres de roles existentes.

## Documentación de endpoints

Para cada operación pública o modificada, definir un `summary` conciso y una `description` útil en español. Agrupar operaciones relacionadas con `tags`; usar nombres de dominio como `Autenticación`, `Usuarios`, `Clientes`, `Vehículos`, `Talleres` o `Auditoría`.

Documentar el efecto de negocio, el rol requerido, las restricciones de entrada y los resultados relevantes. No exponer detalles internos de base de datos, contraseñas, contenido interno de tokens, trazas de error ni rutas exclusivas de implementación.

```python
@router.post(
    "/customers",
    response_model=CustomerOut,
    status_code=status.HTTP_201_CREATED,
    tags=["Clientes"],
    summary="Registra un cliente",
    description="Requiere el rol Administrador o Recepcionista.",
    responses={409: {"description": "Ya existe un cliente con esos datos."}},
)
```

Usar modelos de respuesta explícitos para respuestas exitosas. Declarar los errores no predeterminados que el cliente debe manejar (por ejemplo, 400, 401, 403, 404, 409 y 422) con descripciones precisas. No documentar códigos que el endpoint no puede devolver.

## Esquemas y ejemplos

Usar modelos Pydantic separados para entrada y salida. Los modelos de salida deben excluir `password_hash`, credenciales sin procesar, identificadores internos que no formen parte del contrato y cualquier otro campo sensible. Agregar descripciones de campos y ejemplos realistas no sensibles cuando aclaren formatos o reglas de negocio.

```python
class CustomerCreate(BaseModel):
    email: EmailStr = Field(description="Correo de contacto único", examples=["cliente@example.com"])
```

Describir las reglas de validación donde se declaran: roles permitidos, campos obligatorios, rangos, requisitos de formato y restricciones de unicidad. Mantener los ejemplos válidos según el esquema.

## Autenticación y autorización

Indicar cómo se autentica el cliente, cómo envía `Authorization: Bearer <token>` y cómo obtiene el token en el endpoint de inicio de sesión. Para cada operación protegida, indicar los roles permitidos y si el recurso se limita al usuario actual. Documentar los fallos de autorización como `401` para autenticación ausente o inválida y `403` para acceso autenticado pero no autorizado, cuando coincida con la implementación.

Para cambios de vehículos, documentar que solo Administrador y Recepcionista pueden actualizar, suspender o reactivar registros. La visibilidad de botones en Vue es una ayuda de UX; la restricción obligatoria se mantiene en la dependencia de la API.

## Documentación de la aplicación

Mantener actualizados los metadatos de FastAPI en `main.py`: título, versión, descripción, contacto y licencia solo cuando se conozcan. Mantener `/docs` para Swagger UI y `/openapi.json`; habilitar ReDoc únicamente si se admite de forma intencional. Si el comportamiento de la API requiere más contexto que OpenAPI, agregar una guía breve en `docs/` con configuración, variables de entorno solo por nombre (nunca valores), flujo de autenticación y un ejemplo de solicitud de extremo a extremo.

## Lista de verificación

- [ ] Cada endpoint modificado tiene resumen, descripción en español, etiqueta adecuada y modelo correcto de respuesta exitosa.
- [ ] Los estados y roles documentados coinciden con la implementación de la ruta y sus dependencias.
- [ ] Los esquemas describen reglas de validación importantes y no exponen secretos ni campos internos.
- [ ] Los ejemplos son realistas, seguros y validan correctamente.
- [ ] `cd backend; pytest tests -q` pasa después de cambios relacionados con documentación.
- [ ] Revisar `http://localhost:8000/docs` localmente cuando cambien rutas o esquemas.

## Flujo para cambios generados por IA

1. Inspeccionar la ruta, los esquemas, las dependencias y las pruebas actuales antes de escribir documentación.
2. Actualizar de forma conjunta los metadatos OpenAPI, la documentación de rutas y los metadatos de campos Pydantic cuando cambie el contrato.
3. Agregar o ajustar pruebas de contratos de respuesta observables y comportamiento de autorización cuando cambie el código.
4. Ejecutar las pruebas del backend, revisar la documentación generada e informar limitaciones no documentadas en vez de inventar comportamiento.
