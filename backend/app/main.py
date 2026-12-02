from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router
from app.core.config import get_settings
from app.core.security import hash_password
import jwt
from sqlalchemy import inspect, select, text
from app.db import Base, SessionLocal, engine
from app.models import AuditLog, Role, RoleCatalog, User


def seed_admin() -> None:
    settings = get_settings()
    with SessionLocal() as db:
        exists = db.query(User).filter(User.email == settings.first_admin_email.lower()).first()
        if not exists:
            db.add(User(email=settings.first_admin_email.lower(), username="administrador", full_name="Administrador inicial", first_name="Administrador", paternal_surname="Inicial", maternal_surname="", phone="0000000000", password_hash=hash_password(settings.first_admin_password), role="Administrador"))
            db.commit()
        elif not exists.username and not db.query(User).filter(User.username == "administrador").first():
            exists.username = "administrador"
            db.commit()


def migrate_development_schema() -> None:
    """Añade columnas nuevas en instalaciones locales existentes sin borrar datos."""
    columns = {column["name"] for column in inspect(engine).get_columns("users")}
    additions = {"first_name": "VARCHAR(60)", "paternal_surname": "VARCHAR(60)", "maternal_surname": "VARCHAR(60)", "phone": "VARCHAR(20)", "username": "VARCHAR(40)", "age": "INTEGER"}
    with engine.begin() as connection:
        for name, definition in additions.items():
            if name not in columns:
                connection.execute(text(f"ALTER TABLE users ADD COLUMN {name} {definition}"))
        connection.execute(text("UPDATE users SET first_name = COALESCE(first_name, full_name), paternal_surname = COALESCE(paternal_surname, ''), maternal_surname = COALESCE(maternal_surname, ''), phone = COALESCE(phone, '0000000000')"))
    workshop_columns = {column["name"] for column in inspect(engine).get_columns("workshops")} if inspect(engine).has_table("workshops") else set()
    if workshop_columns:
        with engine.begin() as connection:
            if "photo_filename" not in workshop_columns:
                connection.execute(text("ALTER TABLE workshops ADD COLUMN photo_filename VARCHAR(255)"))
            if "is_active" not in workshop_columns:
                connection.execute(text("ALTER TABLE workshops ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT 1"))
    customer_columns = {column["name"] for column in inspect(engine).get_columns("customers")} if inspect(engine).has_table("customers") else set()
    customer_additions = {"workshop_id": "INTEGER", "is_active": "BOOLEAN NOT NULL DEFAULT 1"}
    if customer_columns:
        with engine.begin() as connection:
            for name, definition in customer_additions.items():
                if name not in customer_columns:
                    connection.execute(text(f"ALTER TABLE customers ADD COLUMN {name} {definition}"))
    vehicle_columns = {column["name"] for column in inspect(engine).get_columns("vehicles")} if inspect(engine).has_table("vehicles") else set()
    if vehicle_columns:
        with engine.begin() as connection:
            # Conserva registros existentes; las asociaciones técnicas antiguas permanecen
            # como dato histórico y los vehículos nuevos se relacionan con clientes.
            additions = {"customer_id": "INTEGER", "version": "VARCHAR(80)", "photo_filename": "VARCHAR(255)"}
            for name, definition in additions.items():
                if name not in vehicle_columns:
                    connection.execute(text(f"ALTER TABLE vehicles ADD COLUMN {name} {definition}"))


def seed_roles() -> None:
    with SessionLocal() as db:
        base_roles = {"ADMINISTRADOR": "Administrador", "RECEPCIONISTA": "Recepcionista", "ASESOR": "Asesor", "TECNICO": "Técnico", "CLIENTE": "Cliente"}
        for technical_name, display_name in base_roles.items():
            catalog_role = db.scalar(select(RoleCatalog).where(RoleCatalog.name == technical_name))
            if catalog_role:
                catalog_role.name = display_name
                for user in db.scalars(select(User).where(User.role == technical_name)):
                    user.role = display_name
            elif not db.scalar(select(RoleCatalog).where(RoleCatalog.name == display_name)):
                db.add(RoleCatalog(name=display_name))
        db.commit()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    migrate_development_schema()
    seed_roles()
    seed_admin()
    yield


settings = get_settings()
app = FastAPI(
    title="API Taller Mecánico",
    version="0.4.0",
    description="API para la gestión operativa de talleres mecánicos.",
    lifespan=lifespan,
    docs_url="/docs" if settings.api_docs_enabled else None,
    redoc_url="/redoc" if settings.api_docs_enabled else None,
    openapi_url="/openapi.json" if settings.api_docs_enabled else None,
)
app.add_middleware(CORSMiddleware, allow_origins=get_settings().origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
tag_names = {"auth": "Autenticación", "users": "Usuarios", "roles": "Roles", "dashboard": "Dashboard", "workshops": "Talleres", "customers": "Clientes", "vehicle-customers": "Vehículos", "vehicles": "Vehículos", "postal-codes": "Códigos postales", "consultas": "Consultas"}
for route in router.routes:
    parts = route.path.removeprefix("/api/v1/").split("/")
    if hasattr(route, "tags") and parts[0] in tag_names:
        route.tags = list(route.tags or []) + [tag_names[parts[0]]]
app.include_router(router)


@app.middleware("http")
async def audit_requests(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Content-Security-Policy"] = "frame-ancestors 'none'"
    if request.url.path.startswith("/api/"):
        # AUTOMATICO describe el origen de una auditoría sin usuario; no es un rol asignable.
        actor_email, actor_role = None, "AUTOMATICO"
        token = request.headers.get("authorization", "").removeprefix("Bearer ")
        if token:
            try:
                claims = jwt.decode(token, get_settings().jwt_secret, algorithms=[get_settings().jwt_algorithm])
                actor_email, actor_role = claims.get("sub"), claims.get("role")
            except jwt.PyJWTError:
                pass
        with SessionLocal() as db:
            db.add(AuditLog(actor_email=actor_email, actor_role=actor_role, method=request.method, path=request.url.path, status_code=response.status_code))
            db.commit()
    return response


@app.get("/health")
def health():
    return {"status": "ok"}
