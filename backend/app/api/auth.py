from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from ..auth import create_access_token, get_current_user, hash_password, verify_password
from ..database import get_db
from ..models import UserRecord

router = APIRouter(prefix="/auth", tags=["Authentication & RBAC"])


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    email: str
    password: str
    full_name: str
    role: str = "analyst"  # admin, analyst, viewer


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    created_at: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(UserRecord).filter(UserRecord.email == payload.email.strip().lower()).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password. Please try again.",
        )

    token = create_access_token(data={"sub": user.email, "role": user.role, "id": user.id})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "created_at": user.created_at.isoformat() if user.created_at else "",
        },
    }


@router.post("/register", response_model=AuthResponse)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email_clean = payload.email.strip().lower()
    existing = db.query(UserRecord).filter(UserRecord.email == email_clean).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"An account with email '{email_clean}' already exists.",
        )

    valid_roles = ["admin", "analyst", "viewer"]
    user_role = payload.role.strip().lower()
    if user_role not in valid_roles:
        user_role = "analyst"

    new_user = UserRecord(
        email=email_clean,
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name.strip(),
        role=user_role,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(data={"sub": new_user.email, "role": new_user.role, "id": new_user.id})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "email": new_user.email,
            "full_name": new_user.full_name,
            "role": new_user.role,
            "created_at": new_user.created_at.isoformat(),
        },
    }


@router.get("/me", response_model=UserResponse)
def get_me(current_user: UserRecord = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role,
        "created_at": current_user.created_at.isoformat() if current_user.created_at else "",
    }


@router.get("/demo-accounts")
def get_demo_accounts():
    return {
        "accounts": [
            {
                "role": "admin",
                "email": "admin@churniq.io",
                "password": "admin123",
                "name": "Sarah Connor",
                "badge": "Full Access (All Privileges)",
                "description": "Can run predictions, delete records, export data, and configure thresholds.",
            },
            {
                "role": "analyst",
                "email": "analyst@churniq.io",
                "password": "analyst123",
                "name": "Alex Mercer",
                "badge": "Operational ML",
                "description": "Can run AI predictions, evaluate what-if scenarios, and export customer datasets.",
            },
            {
                "role": "viewer",
                "email": "viewer@churniq.io",
                "password": "viewer123",
                "name": "Jordan Lee",
                "badge": "Read-Only Observer",
                "description": "Can explore dashboards, inspect customer records, and review model benchmarks.",
            },
        ]
    }
