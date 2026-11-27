import datetime
import hashlib
import hmac
import os
import secrets
from typing import List, Optional
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError, VerificationError
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
from sqlalchemy.orm import Session
from .database import get_db
from .models import UserRecord

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "churniq-production-secret-token-2026-key")
if os.getenv("ENVIRONMENT") == "production" and "JWT_SECRET_KEY" not in os.environ:
    raise RuntimeError("JWT_SECRET_KEY must be set in production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days
RESET_TOKEN_EXPIRE_MINUTES = 30  # 30 minutes for password reset

security_bearer = HTTPBearer(auto_error=False)

# Argon2id password hasher with secure defaults
ph = PasswordHasher(time_cost=3, memory_cost=65536, parallelism=4)


class UserRole:
    SUPER_ADMIN = "SUPER_ADMIN"
    ADMIN = "ADMIN"
    ANALYST = "ANALYST"
    VIEWER = "VIEWER"

    ALL_ROLES = [SUPER_ADMIN, ADMIN, ANALYST, VIEWER]

    @classmethod
    def normalize(cls, role_str: Optional[str]) -> str:
        if not role_str:
            return cls.ANALYST
        cleaned = role_str.strip().upper()
        if cleaned in cls.ALL_ROLES:
            return cleaned
        # Map common variations
        if cleaned in ("SUPERADMIN", "SUPER-ADMIN"):
            return cls.SUPER_ADMIN
        if cleaned == "ADMIN":
            return cls.ADMIN
        if cleaned == "VIEWER":
            return cls.VIEWER
        return cls.ANALYST


def hash_password(password: str) -> str:
    """
    Hashes password using Argon2id.
    """
    return ph.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verifies plain password against stored hash.
    Supports Argon2id ($argon2), PBKDF2 (salt$digest), and legacy fixed-salt hashes.
    """
    if not hashed_password or not plain_password:
        return False

    # 1. Argon2id hash
    if hashed_password.startswith("$argon2"):
        try:
            return ph.verify(hashed_password, plain_password)
        except (VerifyMismatchError, VerificationError):
            return False

    # 2. PBKDF2 with salt$digest
    if "$" in hashed_password:
        salt, expected_digest = hashed_password.split("$", 1)
        pwd_bytes = plain_password.encode("utf-8")
        salt_bytes = salt.encode("utf-8")
        computed_digest = hashlib.pbkdf2_hmac("sha256", pwd_bytes, salt_bytes, 100000).hex()
        return hmac.compare_digest(computed_digest, expected_digest)

    # 3. Legacy fixed-salt hash
    pwd_bytes = plain_password.encode("utf-8")
    salt_bytes = b"churniq_salt_2026"
    legacy_digest = hashlib.pbkdf2_hmac("sha256", pwd_bytes, salt_bytes, 100000).hex()
    return hmac.compare_digest(legacy_digest, hashed_password)


def create_access_token(data: dict, expires_delta: Optional[datetime.timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.datetime.utcnow() + expires_delta
    else:
        expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def create_reset_token(email: str) -> str:
    expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=RESET_TOKEN_EXPIRE_MINUTES)
    payload = {"sub": email, "exp": expire, "type": "reset"}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def verify_reset_token(token: str) -> Optional[str]:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("type") != "reset":
            return None
        return payload.get("sub")
    except jwt.PyJWTError:
        return None


def get_current_user_optional(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_bearer),
    db: Session = Depends(get_db),
) -> Optional[UserRecord]:
    if not credentials:
        return None
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            return None
    except jwt.PyJWTError:
        return None

    user = db.query(UserRecord).filter(UserRecord.email == email).first()
    if user and user.is_active is False:
        return None
    return user


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_bearer),
    db: Session = Depends(get_db),
) -> UserRecord:
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token is required to access this resource.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user = get_current_user_optional(credentials=credentials, db=db)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session has expired or credentials are invalid. Please re-authenticate.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if user.is_active is False:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated or suspended. Please contact an administrator.",
        )
    return user


def require_roles(*allowed_roles: str):
    """
    FastAPI dependency factory enforcing Role-Based Access Control.
    """
    normalized_allowed = {r.upper() for r in allowed_roles}

    def role_verifier(current_user: UserRecord = Depends(get_current_user)) -> UserRecord:
        user_role = (current_user.role or "").upper()
        if user_role not in normalized_allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission denied: operation restricted to {list(normalized_allowed)} privileges.",
            )
        return current_user

    return role_verifier


# Concrete RBAC dependency shortcuts
require_super_admin = require_roles(UserRole.SUPER_ADMIN)
require_admin = require_roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
require_analyst = require_roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ANALYST)
require_any_authenticated = require_roles(
    UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER
)
