from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class LoginInput(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_login_identifier(cls, value: str) -> str:
        return value.strip().lower()


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    username: str | None = None
    full_name: str
    first_name: str | None = None
    paternal_surname: str | None = None
    maternal_surname: str | None = None
    phone: str | None = None
    age: int | None = None
    role: str


class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=40, pattern=r"^[a-zA-Z0-9._-]+$")
    first_name: str = Field(min_length=2, max_length=60)
    paternal_surname: str = Field(min_length=2, max_length=60)
    maternal_surname: str = Field(min_length=2, max_length=60)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    phone: str = Field(pattern=r"^\+?[0-9]{10,15}$")
    age: int = Field(ge=1, le=120)
    role: str = Field(min_length=2, max_length=80)

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value: str) -> str:
        return value.strip().lower()


class AccountRegister(BaseModel):
    username: str = Field(min_length=3, max_length=40, pattern=r"^[a-zA-Z0-9._-]+$")
    first_name: str = Field(min_length=2, max_length=60)
    paternal_surname: str = Field(min_length=2, max_length=60)
    maternal_surname: str = Field(min_length=2, max_length=60)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    phone: str = Field(pattern=r"^\+?[0-9]{10,15}$")
    age: int = Field(ge=1, le=120)

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value: str) -> str:
        return value.strip().lower()


class PasswordRecoveryRequest(BaseModel):
    email: EmailStr


class PasswordResetRequest(BaseModel):
    token: str = Field(min_length=20, max_length=256)
    password: str = Field(min_length=8, max_length=128)


class UserRoleUpdate(BaseModel):
    role: str = Field(min_length=2, max_length=80)


class RoleCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)


class RoleUpdate(RoleCreate):
    pass


class RoleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    is_active: bool
    updated_at: datetime
    assigned_users: int = 0


class DashboardOut(BaseModel):
    users: int
    active_roles: int
    customers: int


class WorkshopCreate(BaseModel):
    name: str = Field(min_length=3, max_length=150)
    rfc: str = Field(pattern=r"^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$")
    email: EmailStr
    street_and_number: str = Field(min_length=4, max_length=180)
    neighborhood: str = Field(min_length=2, max_length=100)
    postal_code: str = Field(pattern=r"^[0-9]{5}$")
    state: str = Field(min_length=2, max_length=100)
    municipality: str = Field(min_length=2, max_length=100)

    @field_validator("rfc")
    @classmethod
    def uppercase_rfc(cls, value: str) -> str:
        return value.upper()


class WorkshopOut(WorkshopCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    photo_filename: str | None = None
    is_active: bool


class WorkshopUpdate(BaseModel):
    name: str = Field(min_length=3, max_length=150)
    rfc: str = Field(pattern=r"^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$")
    email: EmailStr
    street_and_number: str = Field(min_length=4, max_length=180)
    neighborhood: str = Field(min_length=2, max_length=100)
    postal_code: str = Field(pattern=r"^[0-9]{5}$")
    state: str = Field(min_length=2, max_length=100)
    municipality: str = Field(min_length=2, max_length=100)

    @field_validator("rfc")
    @classmethod
    def uppercase_rfc(cls, value: str) -> str:
        return value.upper()


class PostalCodeOut(BaseModel):
    state: str
    municipality: str
    neighborhoods: list[str]


class CustomerCreate(BaseModel):
    name: str = Field(min_length=3, max_length=120)
    email: EmailStr
    phone: str = Field(pattern=r"^\+?[0-9]{10,15}$")
    workshop_id: int = Field(gt=0)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        return " ".join(value.split())


class CustomerOut(CustomerCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    workshop_id: int | None = None
    is_active: bool
    workshop_name: str | None = None
    vehicle_count: int = 0


class CustomerUpdate(BaseModel):
    name: str = Field(min_length=3, max_length=120)
    email: EmailStr
    phone: str = Field(pattern=r"^\+?[0-9]{10,15}$")

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        return " ".join(value.split())


class VehicleCreate(BaseModel):
    brand: str = Field(min_length=2, max_length=60)
    model: str = Field(min_length=1, max_length=80)
    year: int = Field(ge=1900, le=2100)
    color: str = Field(min_length=2, max_length=40)
    version: str = Field(min_length=1, max_length=80)
    license_plate: str = Field(min_length=4, max_length=20)
    serial_number: str = Field(min_length=8, max_length=17)
    customer_id: int = Field(gt=0)

    @field_validator("brand", "model", "color", "version")
    @classmethod
    def clean_required_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Este campo no puede estar vacío.")
        return value

    @field_validator("license_plate", "serial_number")
    @classmethod
    def normalize_identifiers(cls, value: str) -> str:
        value = value.strip().upper()
        if not value:
            raise ValueError("Este campo no puede estar vacío.")
        return value


class VehicleUpdate(BaseModel):
    brand: str = Field(min_length=2, max_length=60)
    model: str = Field(min_length=1, max_length=80)
    year: int = Field(ge=1900, le=2100)
    color: str = Field(min_length=2, max_length=40)
    version: str = Field(min_length=1, max_length=80)
    license_plate: str = Field(min_length=4, max_length=20)
    serial_number: str = Field(min_length=8, max_length=17)
    customer_id: int = Field(gt=0)

    @field_validator("brand", "model", "color", "version")
    @classmethod
    def clean_required_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Este campo no puede estar vacío.")
        return value

    @field_validator("license_plate", "serial_number")
    @classmethod
    def normalize_identifiers(cls, value: str) -> str:
        value = value.strip().upper()
        if not value:
            raise ValueError("Este campo no puede estar vacío.")
        return value


class VehicleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    brand: str
    model: str
    year: int
    color: str
    version: str | None = None
    license_plate: str
    serial_number: str
    customer_id: int | None = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    customer_name: str | None = None
    photo_filename: str | None = None


class AuditOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    actor_email: str | None
    actor_role: str | None
    method: str
    path: str
    status_code: int
    created_at: datetime
