from datetime import datetime, timedelta, timezone
import jwt
from uuid import uuid4
from pwdlib import PasswordHash
from app.core.config import get_settings

password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    return password_hash.verify(password, hashed_password)


def create_access_token(subject: str, role: str) -> str:
    settings = get_settings()
    expires = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_minutes)
    return jwt.encode({"sub": subject, "role": role, "exp": expires, "iat": datetime.now(timezone.utc), "jti": uuid4().hex}, settings.jwt_secret, algorithm=settings.jwt_algorithm)
