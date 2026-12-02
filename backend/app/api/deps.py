from collections.abc import Callable
import unicodedata
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from app.core.config import get_settings
from app.db import get_db
from app.models import RevokedToken, Role, User

bearer = HTTPBearer(auto_error=False)


def get_current_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)) -> User:
    if not credentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Inicie sesión para continuar.", headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(credentials.credentials, get_settings().jwt_secret, algorithms=[get_settings().jwt_algorithm], options={"require": ["exp", "sub", "iat", "jti"]})
        if not isinstance(payload.get("jti"), str) or db.get(RevokedToken, payload["jti"]):
            raise jwt.InvalidTokenError("Token revocado o inválido")
        email = payload.get("sub")
    except jwt.PyJWTError:
        email = None
    user = db.query(User).filter(User.email == email).first() if email else None
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="La sesión no es válida.")
    return user


def require_roles(*roles: Role) -> Callable:
    def checker(user: User = Depends(get_current_user)) -> User:
        normalized_user_role = "".join(char for char in unicodedata.normalize("NFD", user.role.upper()) if unicodedata.category(char) != "Mn")
        # Administrador, Recepcionista y Sistema tienen acceso transversal.
        if normalized_user_role in {"ADMINISTRADOR", "RECEPCIONISTA", "SISTEMA"}:
            return user
        if normalized_user_role not in [role.value for role in roles]:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No tiene permiso para realizar esta acción.")
        return user
    return checker


def require_exact_roles(*roles: Role) -> Callable:
    """Restringe una acción a los roles indicados, sin accesos transversales."""
    def checker(user: User = Depends(get_current_user)) -> User:
        normalized_user_role = "".join(char for char in unicodedata.normalize("NFD", user.role.upper()) if unicodedata.category(char) != "Mn")
        if normalized_user_role not in [role.value for role in roles]:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No tiene permiso para realizar esta acción.")
        return user
    return checker
