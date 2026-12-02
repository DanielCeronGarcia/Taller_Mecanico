from datetime import datetime, timedelta, timezone
import hashlib
import secrets
import smtplib
from email.message import EmailMessage
from pathlib import Path
from uuid import uuid4
import unicodedata
import httpx
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pydantic import ValidationError
from sqlalchemy import func, or_, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.api.deps import get_current_user, require_exact_roles, require_roles
from app.core.security import create_access_token, hash_password, verify_password
from app.db import get_db
from app.models import AuditLog, Customer, PasswordReset, RevokedToken, Role, RoleCatalog, User, Vehicle, Workshop
from app.api.deps import bearer
from fastapi.security import HTTPAuthorizationCredentials
import jwt
from app.core.config import get_settings
from app.schemas.schemas import PasswordResetRequest
from app.schemas.schemas import AccountRegister, AuditOut, CustomerCreate, CustomerOut, CustomerUpdate, DashboardOut, LoginInput, PasswordRecoveryRequest, PostalCodeOut, RoleCreate, RoleOut, RoleUpdate, TokenResponse, UserCreate, UserOut, UserRoleUpdate, VehicleCreate, VehicleOut, VehicleUpdate, WorkshopOut, WorkshopUpdate
from app.services.customer_service import create_customer

router = APIRouter(prefix="/api/v1")


@router.post("/auth/login", response_model=TokenResponse)
def login(data: LoginInput, db: Session = Depends(get_db)):
    identifier = data.email.lower()
    user = db.scalar(select(User).where(or_(User.email == identifier, User.username == identifier)))
    if not user or not user.is_active or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Correo o contraseña incorrectos.")
    return TokenResponse(access_token=create_access_token(user.email, user.role))


@router.post("/auth/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register_account(data: AccountRegister, db: Session = Depends(get_db)):
    email = str(data.email).lower()
    username = data.username.lower()
    if db.scalar(select(User).where(or_(User.email == email, User.username == username))):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe un usuario con ese correo o nombre de usuario.")
    full_name = f"{data.first_name} {data.paternal_surname} {data.maternal_surname}"
    user = User(email=email, username=username, full_name=full_name, first_name=data.first_name, paternal_surname=data.paternal_surname, maternal_surname=data.maternal_surname, phone=data.phone, age=data.age, password_hash=hash_password(data.password), role="Cliente")
    try:
        db.add(user)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe un usuario con ese correo o nombre de usuario.")
    db.refresh(user)
    return user


@router.post("/auth/password-recovery", status_code=status.HTTP_202_ACCEPTED)
def request_password_recovery(data: PasswordRecoveryRequest, db: Session = Depends(get_db)):
    settings = get_settings()
    if not settings.smtp_host or not settings.smtp_from:
        raise HTTPException(status_code=503, detail="El servicio de correo no está configurado. Contacte al administrador.")
    user = db.scalar(select(User).where(User.email == str(data.email).lower(), User.is_active.is_(True)))
    if user:
        token = secrets.token_urlsafe(32)
        reset = PasswordReset(user_id=user.id, token_hash=hashlib.sha256(token.encode()).hexdigest(), expires_at=datetime.now(timezone.utc) + timedelta(minutes=30))
        db.add(reset)
        db.flush()
        message = EmailMessage()
        message['Subject'] = 'Recuperación de contraseña - Taller Sereno'
        message['From'] = settings.smtp_from
        message['To'] = user.email
        message.set_content(f"Abra el siguiente enlace para cambiar su contraseña. Caduca en 30 minutos:\n\n{settings.password_reset_base_url}?token={token}\n\nSi no solicitó este cambio, ignore este mensaje.")
        try:
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as smtp:
                if settings.smtp_starttls:
                    smtp.starttls()
                if settings.smtp_username:
                    smtp.login(settings.smtp_username, settings.smtp_password)
                smtp.send_message(message)
            db.commit()
        except (OSError, smtplib.SMTPException):
            db.rollback()
            raise HTTPException(status_code=503, detail="No fue posible enviar el correo. Intente más tarde.")
    return {"message": "Si el correo está registrado, recibirá las instrucciones de recuperación."}


@router.post("/auth/password-reset")
def reset_password(data: PasswordResetRequest, db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    digest = hashlib.sha256(data.token.encode()).hexdigest()
    result = db.execute(update(PasswordReset).where(PasswordReset.token_hash == digest, PasswordReset.used.is_(False), PasswordReset.expires_at > now).values(used=True))
    if result.rowcount != 1:
        raise HTTPException(status_code=400, detail="El enlace es inválido, ya fue utilizado o ha caducado.")
    reset = db.scalar(select(PasswordReset).where(PasswordReset.token_hash == digest))
    user = db.get(User, reset.user_id)
    if not user or not user.is_active:
        db.rollback()
        raise HTTPException(status_code=400, detail="El enlace no es válido.")
    user.password_hash = hash_password(data.password)
    db.execute(update(PasswordReset).where(PasswordReset.user_id == user.id).values(used=True))
    db.commit()
    return {"message": "Contraseña actualizada. Ya puede iniciar sesión."}


@router.get("/auth/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user


@router.post("/auth/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(credentials: HTTPAuthorizationCredentials = Depends(bearer), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    settings = get_settings()
    claims = jwt.decode(credentials.credentials, settings.jwt_secret, algorithms=[settings.jwt_algorithm], options={"require": ["exp", "jti", "sub", "iat"]})
    db.add(RevokedToken(jti=claims["jti"], expires_at=datetime.fromtimestamp(claims["exp"], timezone.utc)))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()


@router.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register_user(data: UserCreate, db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR))):
    email = str(data.email).lower()
    username = data.username.lower()
    if db.scalar(select(User).where(or_(User.email == email, User.username == username))):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe un usuario con ese correo o nombre de usuario.")
    role = db.scalar(select(RoleCatalog).where(RoleCatalog.name == data.role, RoleCatalog.is_active.is_(True)))
    if not role:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Seleccione un rol activo existente.")
    full_name = f"{data.first_name} {data.paternal_surname} {data.maternal_surname}"
    user = User(email=email, username=username, full_name=full_name, first_name=data.first_name, paternal_surname=data.paternal_surname, maternal_surname=data.maternal_surname, phone=data.phone, age=data.age, password_hash=hash_password(data.password), role=role.name)
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe un usuario con ese correo o nombre de usuario.")
    db.refresh(user)
    return user


@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR))):
    return list(db.scalars(select(User).order_by(User.full_name)))


@router.patch("/users/{user_id}/role", response_model=UserOut)
def change_user_role(user_id: int, data: UserRoleUpdate, db: Session = Depends(get_db), current_user: User = Depends(require_roles(Role.ADMINISTRADOR))):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado.")
    role = db.scalar(select(RoleCatalog).where(RoleCatalog.name == data.role, RoleCatalog.is_active.is_(True)))
    if not role:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Seleccione un rol activo existente.")
    if user.id == current_user.id and data.role.lower() != "administrador":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No puede cambiar su propio rol de Administrador.")
    user.role = role.name
    db.commit()
    db.refresh(user)
    return user


def role_out(db: Session, role: RoleCatalog) -> RoleOut:
    return RoleOut(id=role.id, name=role.name, is_active=role.is_active, updated_at=role.updated_at, assigned_users=db.scalar(select(func.count(User.id)).where(User.role == role.name)) or 0)


@router.get("/roles", response_model=list[RoleOut])
def list_roles(db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR))):
    return [role_out(db, role) for role in db.scalars(select(RoleCatalog).order_by(RoleCatalog.name))]


@router.post("/roles", response_model=RoleOut, status_code=status.HTTP_201_CREATED)
def create_role(data: RoleCreate, db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR))):
    name = " ".join(data.name.split())
    if db.scalar(select(RoleCatalog).where(RoleCatalog.name == name)):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe un rol con ese nombre.")
    role = RoleCatalog(name=name)
    db.add(role); db.commit(); db.refresh(role)
    return role_out(db, role)


@router.patch("/roles/{role_id}", response_model=RoleOut)
def update_role(role_id: int, data: RoleUpdate, db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR))):
    role = db.get(RoleCatalog, role_id)
    if not role:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Rol no encontrado.")
    name = " ".join(data.name.split())
    duplicate = db.scalar(select(RoleCatalog).where(RoleCatalog.name == name, RoleCatalog.id != role_id))
    if duplicate:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe un rol con ese nombre.")
    old_name = role.name; role.name = name
    for user in db.scalars(select(User).where(User.role == old_name)):
        user.role = name
    db.commit(); db.refresh(role)
    return role_out(db, role)


@router.patch("/roles/{role_id}/status", response_model=RoleOut)
def toggle_role(role_id: int, db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR))):
    role = db.get(RoleCatalog, role_id)
    if not role:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Rol no encontrado.")
    if role.name == Role.ADMINISTRADOR.value and role.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El rol Administrador no puede deshabilitarse.")
    role.is_active = not role.is_active
    db.commit(); db.refresh(role)
    return role_out(db, role)


@router.delete("/roles/{role_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_role(role_id: int, db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR))):
    role = db.get(RoleCatalog, role_id)
    if not role:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Rol no encontrado.")
    base_roles = {"Administrador", "Recepcionista", "Asesor", "Técnico", "Cliente"}
    if role.name in base_roles:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Los roles base del sistema no pueden eliminarse.")
    if db.scalar(select(func.count(User.id)).where(User.role == role.name)):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No puede eliminar un rol con usuarios asignados.")
    db.delete(role)
    db.commit()


@router.get("/dashboard", response_model=DashboardOut)
def dashboard(db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR))):
    return DashboardOut(users=db.scalar(select(func.count(User.id))) or 0, active_roles=db.scalar(select(func.count(RoleCatalog.id)).where(RoleCatalog.is_active.is_(True))) or 0, customers=db.scalar(select(func.count(Customer.id))) or 0)


@router.get("/postal-codes/{postal_code}", response_model=PostalCodeOut)
async def lookup_postal_code(postal_code: str, _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR, Role.TECNICO, Role.CLIENTE))):
    if not postal_code.isdigit() or len(postal_code) != 5:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="El código postal debe tener 5 dígitos.")
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            response = await client.get(
                "https://sepomex.kurenn.dev/api/v1/zip_codes",
                params={"zip_code": postal_code, "per_page": 200},
            )
        if response.status_code == 404:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Código postal no encontrado.")
        response.raise_for_status()
        zip_codes = response.json().get("zip_codes", [])
        if not zip_codes:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Código postal no encontrado.")
        first_zip_code = zip_codes[0]
        neighborhoods = sorted({item.get("d_asenta", "").strip() for item in zip_codes if item.get("d_asenta", "").strip()})
        return PostalCodeOut(
            state=first_zip_code.get("d_estado", ""),
            municipality=first_zip_code.get("d_mnpio", ""),
            neighborhoods=neighborhoods,
        )
    except httpx.HTTPError:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="No fue posible consultar el servicio de códigos postales.")


@router.post("/workshops", response_model=WorkshopOut, status_code=status.HTTP_201_CREATED)
async def create_workshop(
    name: str = Form(...), rfc: str = Form(...), email: str = Form(...), street_and_number: str = Form(...), neighborhood: str = Form(...), postal_code: str = Form(...), state: str = Form(...), municipality: str = Form(...), photo: UploadFile | None = File(None), db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR, Role.TECNICO, Role.CLIENTE))
):
    rfc = rfc.upper().strip()
    import re
    if not re.fullmatch(r"[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}", rfc):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="El RFC no tiene un formato válido.")
    if not postal_code.isdigit() or len(postal_code) != 5:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="El código postal debe tener 5 dígitos.")
    if db.scalar(select(Workshop).where((Workshop.rfc == rfc) | (Workshop.name == name.strip()))):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe un taller con ese RFC o nombre.")
    photo_filename = None
    if photo:
        if not (photo.content_type or "").startswith("image/"):
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="La foto debe ser una imagen.")
        content = await photo.read()
        if len(content) > 15 * 1024 * 1024:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="La foto no puede superar 15 MB.")
        extension = Path(photo.filename or "").suffix.lower() or ".img"
        upload_dir = Path("uploads/workshops"); upload_dir.mkdir(parents=True, exist_ok=True)
        photo_filename = f"{uuid4().hex}{extension}"
        (upload_dir / photo_filename).write_bytes(content)
    workshop = Workshop(name=name.strip(), rfc=rfc, email=email.lower().strip(), street_and_number=street_and_number.strip(), neighborhood=neighborhood.strip(), postal_code=postal_code, state=state.strip(), municipality=municipality.strip(), photo_filename=photo_filename)
    db.add(workshop)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe un taller con ese RFC.")
    db.refresh(workshop)
    return workshop


@router.get("/workshops", response_model=list[WorkshopOut])
def list_workshops(active_only: bool = False, db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR, Role.TECNICO, Role.CLIENTE))):
    query = select(Workshop)
    if active_only:
        query = query.where(Workshop.is_active.is_(True))
    return list(db.scalars(query.order_by(Workshop.created_at.desc())))


@router.patch("/workshops/{workshop_id}", response_model=WorkshopOut)
async def update_workshop(
    workshop_id: int, name: str = Form(...), rfc: str = Form(...), email: str = Form(...),
    street_and_number: str = Form(...), neighborhood: str = Form(...), postal_code: str = Form(...),
    state: str = Form(...), municipality: str = Form(...), photo: UploadFile | None = File(None),
    db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR, Role.TECNICO, Role.CLIENTE)),
):
    workshop = db.get(Workshop, workshop_id)
    if not workshop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Taller no encontrado.")
    try:
        data = WorkshopUpdate(name=name, rfc=rfc, email=email, street_and_number=street_and_number, neighborhood=neighborhood, postal_code=postal_code, state=state, municipality=municipality)
    except ValidationError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=exc.errors())
    duplicate = db.scalar(select(Workshop).where(Workshop.id != workshop_id, (Workshop.name == data.name.strip()) | (Workshop.rfc == data.rfc)))
    if duplicate:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe otro taller con ese RFC o nombre.")
    for field, value in data.model_dump().items():
        setattr(workshop, field, value.strip() if isinstance(value, str) else value)
    workshop.email = workshop.email.lower()
    if photo:
        if not (photo.content_type or "").startswith("image/"):
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="La foto debe ser una imagen.")
        content = await photo.read()
        if len(content) > 15 * 1024 * 1024:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="La foto no puede superar 15 MB.")
        extension = Path(photo.filename or "").suffix.lower() or ".img"
        upload_dir = Path("uploads/workshops"); upload_dir.mkdir(parents=True, exist_ok=True)
        photo_filename = f"{uuid4().hex}{extension}"
        (upload_dir / photo_filename).write_bytes(content)
        workshop.photo_filename = photo_filename
    db.commit()
    db.refresh(workshop)
    return workshop


@router.patch("/workshops/{workshop_id}/suspend", response_model=WorkshopOut)
def suspend_workshop(workshop_id: int, db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR, Role.TECNICO, Role.CLIENTE))):
    workshop = db.get(Workshop, workshop_id)
    if not workshop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Taller no encontrado.")
    workshop.is_active = False
    db.commit()
    db.refresh(workshop)
    return workshop


@router.patch("/workshops/{workshop_id}/activate", response_model=WorkshopOut)
def activate_workshop(workshop_id: int, db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR, Role.TECNICO, Role.CLIENTE))):
    workshop = db.get(Workshop, workshop_id)
    if not workshop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Taller no encontrado.")
    workshop.is_active = True
    db.commit()
    db.refresh(workshop)
    return workshop


@router.post("/customers", response_model=CustomerOut, status_code=status.HTTP_201_CREATED)
def register_customer(data: CustomerCreate, db: Session = Depends(get_db), user: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR))):
    return create_customer(db, data, user)


@router.get("/customers", response_model=list[CustomerOut])
def list_customers(db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR))):
    customers = list(db.scalars(select(Customer).order_by(Customer.created_at.desc())))
    workshops = {workshop.id: workshop.name for workshop in db.scalars(select(Workshop))}
    return [CustomerOut.model_validate(customer).model_copy(update={"workshop_name": workshops.get(customer.workshop_id)}) for customer in customers]


@router.patch("/customers/{customer_id}", response_model=CustomerOut)
def update_customer(customer_id: int, data: CustomerUpdate, db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR))):
    customer = db.get(Customer, customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cliente no encontrado.")
    email = str(data.email).lower()
    duplicate = db.scalar(select(Customer).where(Customer.id != customer_id, or_(Customer.email == email, Customer.phone == data.phone)))
    if duplicate:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe otro cliente con ese correo o teléfono.")
    customer.name, customer.email, customer.phone = data.name, email, data.phone
    db.commit()
    db.refresh(customer)
    workshop = db.get(Workshop, customer.workshop_id)
    return CustomerOut.model_validate(customer).model_copy(update={"workshop_name": workshop.name if workshop else None})


@router.patch("/customers/{customer_id}/suspend", response_model=CustomerOut)
def suspend_customer(customer_id: int, db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR))):
    customer = db.get(Customer, customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cliente no encontrado.")
    if not customer.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El cliente ya se encuentra suspendido.")
    customer.is_active = False
    db.commit()
    db.refresh(customer)
    workshop = db.get(Workshop, customer.workshop_id)
    return CustomerOut.model_validate(customer).model_copy(update={"workshop_name": workshop.name if workshop else None})


@router.patch("/customers/{customer_id}/activate", response_model=CustomerOut)
def activate_customer(customer_id: int, db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR))):
    customer = db.get(Customer, customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cliente no encontrado.")
    if customer.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El cliente ya se encuentra activo.")
    customer.is_active = True
    db.commit()
    db.refresh(customer)
    workshop = db.get(Workshop, customer.workshop_id)
    return CustomerOut.model_validate(customer).model_copy(update={"workshop_name": workshop.name if workshop else None})


def customer_or_error(db: Session, customer_id: int) -> Customer:
    customer = db.get(Customer, customer_id)
    if not customer or not customer.is_active:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Seleccione un cliente activo existente.")
    return customer


def vehicle_out(db: Session, vehicle: Vehicle) -> VehicleOut:
    customer = db.get(Customer, vehicle.customer_id) if vehicle.customer_id else None
    payload = {column.name: getattr(vehicle, column.name) for column in Vehicle.__table__.columns}
    payload.update(customer_name=customer.name if customer else None, photo_filename=vehicle.photo_filename or "")
    return VehicleOut.model_validate(payload)


@router.get("/vehicle-customers", response_model=list[CustomerOut])
def list_vehicle_customers(db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR, Role.TECNICO, Role.CLIENTE))):
    return [CustomerOut.model_validate(customer) for customer in db.scalars(select(Customer).where(Customer.is_active.is_(True)).order_by(Customer.name))]


@router.post("/vehicles", response_model=VehicleOut, status_code=status.HTTP_201_CREATED)
async def create_vehicle(brand: str = Form(...), model: str = Form(...), year: int = Form(...), color: str = Form(...), version: str = Form(...), license_plate: str = Form(...), serial_number: str = Form(...), customer_id: int = Form(...), photo: UploadFile | None = File(None), db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR, Role.TECNICO, Role.CLIENTE))):
    try:
        data = VehicleCreate(brand=brand, model=model, year=year, color=color, version=version, license_plate=license_plate, serial_number=serial_number, customer_id=customer_id)
    except ValidationError as validation_error:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=validation_error.errors(include_context=False))
    customer_or_error(db, data.customer_id)
    duplicate = db.scalar(select(Vehicle).where(or_(Vehicle.serial_number == data.serial_number, Vehicle.license_plate == data.license_plate)))
    if duplicate:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe un vehículo con ese número de serie o placas.")
    photo_filename = None
    if photo:
        if not (photo.content_type or "").startswith("image/"):
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="La foto debe ser una imagen.")
        content = await photo.read()
        if len(content) > 15 * 1024 * 1024:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="La foto no puede superar 15 MB.")
        extension = Path(photo.filename or "").suffix.lower() or ".img"
        upload_dir = Path("uploads/vehicles"); upload_dir.mkdir(parents=True, exist_ok=True)
        photo_filename = f"{uuid4().hex}{extension}"
        (upload_dir / photo_filename).write_bytes(content)
    vehicle = Vehicle(**data.model_dump(), photo_filename=photo_filename)
    db.add(vehicle)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe un vehículo con ese número de serie o placas.")
    db.refresh(vehicle)
    return vehicle_out(db, vehicle)


@router.get("/vehicles", response_model=list[VehicleOut])
def list_vehicles(db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA, Role.ASESOR, Role.TECNICO, Role.CLIENTE))):
    return [vehicle_out(db, vehicle) for vehicle in db.scalars(select(Vehicle).order_by(Vehicle.created_at.desc()))]


@router.patch("/vehicles/{vehicle_id}", response_model=VehicleOut)
async def update_vehicle(vehicle_id: int, brand: str = Form(...), model: str = Form(...), year: int = Form(...), color: str = Form(...), version: str = Form(...), license_plate: str = Form(...), serial_number: str = Form(...), customer_id: int = Form(...), photo: UploadFile | None = File(None), db: Session = Depends(get_db), _: User = Depends(require_exact_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA))):
    vehicle = db.get(Vehicle, vehicle_id)
    if not vehicle:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehículo no encontrado.")
    try:
        data = VehicleUpdate(brand=brand, model=model, year=year, color=color, version=version, license_plate=license_plate, serial_number=serial_number, customer_id=customer_id)
    except ValidationError as validation_error:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=validation_error.errors(include_context=False))
    legacy_vin = not 8 <= len(vehicle.serial_number.strip()) <= 17
    if data.serial_number != vehicle.serial_number and not legacy_vin:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="El número de serie (VIN) no puede modificarse.")
    customer_or_error(db, data.customer_id)
    duplicate = db.scalar(select(Vehicle).where(Vehicle.id != vehicle_id, or_(Vehicle.serial_number == data.serial_number, Vehicle.license_plate == data.license_plate)))
    if duplicate:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe otro vehículo con ese número de serie o placas.")
    for field, value in data.model_dump(exclude=set() if legacy_vin else {"serial_number"}).items():
        setattr(vehicle, field, value)
    if photo:
        if not (photo.content_type or "").startswith("image/"):
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="La foto debe ser una imagen.")
        content = await photo.read()
        if len(content) > 15 * 1024 * 1024:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="La foto no puede superar 15 MB.")
        extension = Path(photo.filename or "").suffix.lower() or ".img"
        upload_dir = Path("uploads/vehicles"); upload_dir.mkdir(parents=True, exist_ok=True)
        vehicle.photo_filename = f"{uuid4().hex}{extension}"
        (upload_dir / vehicle.photo_filename).write_bytes(content)
    db.commit()
    db.refresh(vehicle)
    return vehicle_out(db, vehicle)


@router.patch("/vehicles/{vehicle_id}/suspend", response_model=VehicleOut)
def suspend_vehicle(vehicle_id: int, db: Session = Depends(get_db), _: User = Depends(require_exact_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA))):
    vehicle = db.get(Vehicle, vehicle_id)
    if not vehicle:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehículo no encontrado.")
    if not vehicle.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El vehículo ya se encuentra suspendido.")
    vehicle.is_active = False
    db.commit()
    db.refresh(vehicle)
    return vehicle_out(db, vehicle)


@router.patch("/vehicles/{vehicle_id}/activate", response_model=VehicleOut)
def activate_vehicle(vehicle_id: int, db: Session = Depends(get_db), _: User = Depends(require_exact_roles(Role.ADMINISTRADOR, Role.RECEPCIONISTA))):
    vehicle = db.get(Vehicle, vehicle_id)
    if not vehicle:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehículo no encontrado.")
    if vehicle.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El vehículo ya se encuentra activo.")
    vehicle.is_active = True
    db.commit()
    db.refresh(vehicle)
    return vehicle_out(db, vehicle)


@router.get("/consultas", response_model=list[AuditOut])
def list_queries(actor_role: Role | None = None, path: str | None = None, from_date: datetime | None = None, to_date: datetime | None = None, db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMINISTRADOR))):
    query = select(AuditLog).order_by(AuditLog.created_at.desc())
    if actor_role:
        query = query.where(AuditLog.actor_role == actor_role.value)
    if path:
        query = query.where(AuditLog.path.contains(path))
    if from_date:
        query = query.where(AuditLog.created_at >= from_date)
    if to_date:
        query = query.where(AuditLog.created_at <= to_date)
    return list(db.scalars(query))
