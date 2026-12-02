# Sistema de Gestión — Taller Mecánico

**Versión:** 0.4.0 · **Estado:** desarrollo

Monorepo con una API FastAPI y un cliente Vue 3 + TypeScript para administrar usuarios, clientes, talleres y vehículos.

## Inicio rápido

1. Inicie MySQL: `docker compose up -d`.
2. Cree `backend/.env` con las variables de entorno necesarias. Para el contenedor incluido, use una URL con el formato `mysql+pymysql://taller:<contraseña>@127.0.0.1:3306/taller_mecanico`.
3. En `backend/`, cree un entorno virtual, instale `pip install -r requirements.txt` y ejecute `uvicorn app.main:app --reload --port 8002`.
4. En `frontend/`, ejecute `npm install` y `npm run dev`.

La API queda disponible en `http://127.0.0.1:8002`, su documentación interactiva en `/docs` y el frontend, por defecto, en `http://127.0.0.1:5173`.

## Configuración

No incluya secretos en el repositorio. Configure al menos `DATABASE_URL`, `JWT_SECRET`, `FIRST_ADMIN_EMAIL` y `FIRST_ADMIN_PASSWORD` en `backend/.env`. Para el cliente, `VITE_API_URL` permite cambiar la URL de la API; si se omite, usa el servidor local del puerto 8002.

## Estructura

```text
Taller_Mecanico/
├── backend/       # API, seguridad, persistencia y pruebas
├── frontend/      # Vistas Vue, rutas, estado y servicios HTTP
├── docs/          # Casos de uso, pruebas y notas de versión
├── skills/        # Guías reutilizables de documentación
└── docker-compose.yml
```

## Acceso y permisos

La API es la fuente de verdad: las rutas privadas requieren JWT y validan permisos en el backend. Los roles asignables son Administrador, Recepcionista, Asesor, Técnico y Cliente.

| Funcionalidad | Roles con modificación | Otros roles |
| --- | --- | --- |
| Clientes | Según las reglas de la API | Acceso según rol |
| Vehículos | Administrador y Recepcionista | Consulta cuando la ruta lo permita |
| Usuarios, roles y auditoría | Administrador | Sin acceso |

Para editar un vehículo, use el modal de **Vehículos**. Marca, modelo, versión, año, color, placas y cliente propietario son obligatorios y nunca se aceptan como valores nulos; las placas deben ser únicas y el VIN queda inmutable después del registro. Consulte [el caso de uso de actualización](docs/caso-uso-actualizar-vehiculo.md) y el [orquestador de documentación](frontend/src/spec/orquestador/ORQUESTADOR.md) antes de modificar un flujo.

## Calidad

Ejecute `python -m pytest tests -q` desde `backend/` y `npm run build` desde `frontend/` antes de integrar cambios. Los comandos, criterios y pruebas cubiertas se detallan en [docs/pruebas.md](docs/pruebas.md).
