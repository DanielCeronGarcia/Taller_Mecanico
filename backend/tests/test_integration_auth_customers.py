from app.core.security import hash_password
from app.db import SessionLocal
from app.models import Role, User, Vehicle, Workshop
import jwt
from app.core.config import get_settings


def auth(client, email="admin@taller.example.com", password="CambieEstaClave123!"):
    response = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def workshop_id() -> int:
    with SessionLocal() as db:
        workshop = Workshop(name="Taller Prueba", rfc="XAXX010101000", email="taller@example.com", street_and_number="Calle 1", neighborhood="Centro", postal_code="01000", state="CDMX", municipality="Álvaro Obregón")
        db.add(workshop)
        db.commit()
        return workshop.id


def test_private_endpoint_requires_login(client):
    assert client.get("/api/v1/customers").status_code == 401


def test_logout_revokes_token_and_rejects_missing_expiry(client):
    headers = auth(client)
    assert client.get("/api/v1/auth/me", headers=headers).status_code == 200
    assert client.post("/api/v1/auth/logout", headers=headers).status_code == 204
    assert client.get("/api/v1/auth/me", headers=headers).status_code == 401
    settings = get_settings()
    token = jwt.encode({"sub": settings.first_admin_email, "jti": "test", "iat": 1}, settings.jwt_secret, algorithm=settings.jwt_algorithm)
    assert client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"}).status_code == 401


def test_admin_can_register_customer_and_prevents_duplicate(client):
    headers = auth(client)
    payload = {"name": "María López", "email": "maria@example.com", "phone": "5512345678", "workshop_id": workshop_id()}
    assert client.post("/api/v1/customers", json=payload, headers=headers).status_code == 201
    assert client.post("/api/v1/customers", json=payload, headers=headers).status_code == 409


def test_suspended_workshop_cannot_be_assigned_to_new_customer(client):
    headers = auth(client)
    workshop = workshop_id()
    with SessionLocal() as db:
        db.get(Workshop, workshop).photo_filename = ""
        db.commit()
    payload = {"name": "Cliente Ejemplo", "email": "cliente.suspendido@example.com", "phone": "5512345671", "workshop_id": workshop}
    assert client.patch(f"/api/v1/workshops/{workshop}/suspend", headers=headers).status_code == 200
    assert all(item["id"] != workshop for item in client.get("/api/v1/workshops?active_only=true", headers=headers).json())
    assert any(item["id"] == workshop for item in client.get("/api/v1/workshops", headers=headers).json())
    assert client.post("/api/v1/customers", json=payload, headers=headers).status_code == 422
    assert client.patch(f"/api/v1/workshops/{workshop}/activate", headers=headers).status_code == 200
    assert any(item["id"] == workshop for item in client.get("/api/v1/workshops?active_only=true", headers=headers).json())
    assert client.post("/api/v1/customers", json=payload, headers=headers).status_code == 201


def test_user_can_login_with_username(client):
    headers = auth(client)
    payload = {"username": "asesor.login", "first_name": "Usuario", "paternal_surname": "Prueba", "maternal_surname": "Uno", "email": "usuario.login@example.com", "password": "ClaveSegura123", "phone": "5512345687", "age": 27, "role": "Asesor"}
    assert client.post("/api/v1/users", json=payload, headers=headers).status_code == 201
    response = client.post("/api/v1/auth/login", json={"email": "asesor.login", "password": "ClaveSegura123"})
    assert response.status_code == 200
    assert response.json()["access_token"]


def test_receptionist_can_register_but_technician_cannot(client):
    with SessionLocal() as db:
        db.add_all([
            User(email="recepcion@example.com", full_name="Recepción", password_hash=hash_password("ClaveSegura123"), role=Role.RECEPCIONISTA),
            User(email="tecnico@example.com", full_name="Técnico", password_hash=hash_password("ClaveSegura123"), role=Role.TECNICO),
        ])
        db.commit()
    payload = {"name": "Juan Pérez", "email": "juan@example.com", "phone": "5512345679", "workshop_id": workshop_id()}
    assert client.post("/api/v1/customers", json=payload, headers=auth(client, "recepcion@example.com", "ClaveSegura123")).status_code == 201
    rejected = client.post("/api/v1/customers", json={**payload, "email": "otro@example.com", "phone": "5512345680"}, headers=auth(client, "tecnico@example.com", "ClaveSegura123"))
    assert rejected.status_code == 403


def test_customer_can_be_updated_without_changing_workshop_and_suspended(client):
    headers = auth(client)
    workshop = workshop_id()
    created = client.post("/api/v1/customers", json={"name": "Ana Díaz", "email": "ana@example.com", "phone": "5512345688", "workshop_id": workshop}, headers=headers)
    customer_id = created.json()["id"]
    updated = client.patch(f"/api/v1/customers/{customer_id}", json={"name": "Ana Díaz Ramos", "email": "ana.ramos@example.com", "phone": "5512345689"}, headers=headers)
    assert updated.status_code == 200
    assert updated.json()["workshop_id"] == workshop
    suspended = client.patch(f"/api/v1/customers/{customer_id}/suspend", headers=headers)
    assert suspended.status_code == 200
    assert suspended.json()["is_active"] is False
    activated = client.patch(f"/api/v1/customers/{customer_id}/activate", headers=headers)
    assert activated.status_code == 200
    assert activated.json()["is_active"] is True


def test_legacy_vehicle_does_not_block_vehicle_listing(client):
    headers = auth(client)
    customer = client.post("/api/v1/customers", json={"name": "Cliente anterior", "email": "anterior@example.com", "phone": "5512345611", "workshop_id": workshop_id()}, headers=headers).json()
    with SessionLocal() as db:
        db.add(Vehicle(brand="Anterior", model="Modelo", year=2020, color="Gris", version="", license_plate="OLD-123", serial_number="12345678901234567890", customer_id=customer["id"]))
        db.commit()
    response = client.get("/api/v1/vehicles", headers=headers)
    assert response.status_code == 200
    assert response.json()[0]["customer_name"] == "Cliente anterior"
    assert response.json()[0]["serial_number"] == "12345678901234567890"
    vehicle_id = response.json()[0]["id"]
    corrected = client.patch(f"/api/v1/vehicles/{vehicle_id}", data={"brand": "Anterior", "model": "Modelo", "year": "2020", "color": "Gris", "version": "Base", "license_plate": "OLD-123", "serial_number": "12345678901234567", "customer_id": str(customer["id"])}, headers=headers)
    assert corrected.status_code == 200
    assert corrected.json()["serial_number"] == "12345678901234567"


def test_vehicle_is_associated_to_customer_and_soft_deleted(client):
    headers = auth(client)
    customer = client.post("/api/v1/customers", json={"name": "Cliente Vehículo", "email": "cliente.vehiculo@example.com", "phone": "5512345670", "workshop_id": workshop_id()}, headers=headers)
    customer_id = customer.json()["id"]
    vehicle_data = {"brand": "Toyota", "model": "Corolla", "year": "2024", "color": "Blanco", "version": "XLE", "license_plate": "ABC-123-A", "serial_number": "1HGBH41JXMN109186", "customer_id": str(customer_id)}
    created = client.post("/api/v1/vehicles", data=vehicle_data, headers=headers)
    assert created.status_code == 201
    assert created.json()["customer_name"] == "Cliente Vehículo"
    assert created.json()["photo_filename"] == ""
    assert any(vehicle["id"] == created.json()["id"] for vehicle in client.get("/api/v1/vehicles", headers=headers).json())
    assert client.post("/api/v1/vehicles", data=vehicle_data, headers=headers).status_code == 409
    assert client.post("/api/v1/vehicles", data={**vehicle_data, "serial_number": "123456789012345678"}, headers=headers).status_code == 422
    deleted = client.patch(f"/api/v1/vehicles/{created.json()['id']}/suspend", headers=headers)
    assert deleted.status_code == 200
    assert deleted.json()["is_active"] is False
    activated = client.patch(f"/api/v1/vehicles/{created.json()['id']}/activate", headers=headers)
    assert activated.status_code == 200
    assert activated.json()["is_active"] is True


def test_only_administrator_or_receptionist_can_update_vehicle(client):
    admin_headers = auth(client)
    with SessionLocal() as db:
        db.add_all([
            User(email="recepcion.vehiculos@example.com", full_name="Recepción Vehículos", password_hash=hash_password("ClaveSegura123"), role=Role.RECEPCIONISTA),
            User(email="tecnico.vehiculos@example.com", full_name="Técnico Vehículos", password_hash=hash_password("ClaveSegura123"), role=Role.TECNICO),
        ])
        db.commit()
    customer = client.post("/api/v1/customers", json={"name": "Cliente Actualización", "email": "cliente.actualizacion@example.com", "phone": "5512345691", "workshop_id": workshop_id()}, headers=admin_headers)
    vehicle_data = {"brand": "Nissan", "model": "Versa", "year": "2023", "color": "Gris", "version": "Advance", "license_plate": "ACT-123-A", "serial_number": "1HGCM82633A004352", "customer_id": str(customer.json()["id"])}
    created = client.post("/api/v1/vehicles", data=vehicle_data, headers=admin_headers)
    assert created.status_code == 201

    updated = client.patch(f"/api/v1/vehicles/{created.json()['id']}", data={**vehicle_data, "color": "Azul"}, headers=auth(client, "recepcion.vehiculos@example.com", "ClaveSegura123"))
    assert updated.status_code == 200
    assert updated.json()["color"] == "Azul"
    assert updated.json()["version"] == "Advance"
    assert updated.json()["customer_id"] == customer.json()["id"]

    missing_version = client.patch(f"/api/v1/vehicles/{created.json()['id']}", data={**vehicle_data, "version": "   "}, headers=admin_headers)
    assert missing_version.status_code == 422

    vin_change = client.patch(f"/api/v1/vehicles/{created.json()['id']}", data={**vehicle_data, "serial_number": "2HGCM82633A004352"}, headers=admin_headers)
    assert vin_change.status_code == 422
    assert vin_change.json()["detail"] == "El número de serie (VIN) no puede modificarse."

    rejected = client.patch(f"/api/v1/vehicles/{created.json()['id']}", data={**vehicle_data, "color": "Rojo"}, headers=auth(client, "tecnico.vehiculos@example.com", "ClaveSegura123"))
    assert rejected.status_code == 403


def test_admin_can_update_suspend_and_activate_workshop(client):
    headers = auth(client)
    created = client.post("/api/v1/workshops", data={
        "name": "Taller Acciones", "rfc": "TAC010101AA1", "email": "acciones@taller.example.com",
        "street_and_number": "Avenida Uno 10", "neighborhood": "Centro", "postal_code": "01000",
        "state": "Ciudad de México", "municipality": "Álvaro Obregón",
    }, headers=headers)
    assert created.status_code == 201
    workshop_id = created.json()["id"]
    updated = client.patch(f"/api/v1/workshops/{workshop_id}", data={
        "name": "Taller Acciones Actualizado", "rfc": "TAC010101AA1", "email": "actualizado@taller.example.com",
        "street_and_number": "Avenida Dos 20", "neighborhood": "Centro", "postal_code": "01000",
        "state": "Ciudad de México", "municipality": "Álvaro Obregón",
    }, headers=headers)
    assert updated.status_code == 200
    assert updated.json()["name"] == "Taller Acciones Actualizado"
    suspended = client.patch(f"/api/v1/workshops/{workshop_id}/suspend", headers=headers)
    assert suspended.status_code == 200
    assert suspended.json()["is_active"] is False
    activated = client.patch(f"/api/v1/workshops/{workshop_id}/activate", headers=headers)
    assert activated.status_code == 200
    assert activated.json()["is_active"] is True


def test_admin_cannot_create_duplicate_user(client):
    headers = auth(client)
    payload = {"username": "nuevo.asesor", "first_name": "Nuevo", "paternal_surname": "Asesor", "maternal_surname": "Prueba", "email": "asesor@example.com", "password": "ClaveSegura123", "phone": "5512345678", "age": 28, "role": "Asesor"}
    assert client.post("/api/v1/users", json=payload, headers=headers).status_code == 201
    assert client.post("/api/v1/users", json=payload, headers=headers).status_code == 409


def test_admin_can_list_users_and_change_role(client):
    headers = auth(client)
    created = client.post("/api/v1/users", json={"username": "asesor.uno", "first_name": "Asesor", "paternal_surname": "Uno", "maternal_surname": "Prueba", "email": "asesor1@example.com", "password": "ClaveSegura123", "phone": "5512345678", "age": 29, "role": "Asesor"}, headers=headers)
    user_id = created.json()["id"]
    assert client.get("/api/v1/users", headers=headers).status_code == 200
    changed = client.patch(f"/api/v1/users/{user_id}/role", json={"role": "Técnico"}, headers=headers)
    assert changed.status_code == 200
    assert changed.json()["role"] == "Técnico"


def test_admin_cannot_remove_own_administrator_role(client):
    headers = auth(client)
    me = client.get("/api/v1/auth/me", headers=headers).json()
    response = client.patch(f"/api/v1/users/{me['id']}/role", json={"role": "Recepcionista"}, headers=headers)
    assert response.status_code == 400
