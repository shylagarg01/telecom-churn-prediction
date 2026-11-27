import os
import sys
import datetime
from sqlalchemy.orm import Session
from .database import SessionLocal, ensure_columns, Base, engine
from .models import UserRecord
from .auth import hash_password, UserRole

INITIAL_ADMIN_EMAIL = os.getenv("INITIAL_ADMIN_EMAIL", "shylagarg@gmail.com").strip().lower()
INITIAL_ADMIN_PASSWORD = os.getenv("INITIAL_ADMIN_PASSWORD", "Admin@123")
INITIAL_ADMIN_NAME = os.getenv("INITIAL_ADMIN_NAME", "Shyla Garg").strip()


def bootstrap_database(db: Session = None) -> dict:
    """
    Idempotent database seeder:
    1. Ensures all tables and columns exist.
    2. Provisions the initial SUPER_ADMIN account using Argon2 hashing.
    3. Requires a password change on first login for the initial administrator.
    4. Provisions controlled demo accounts for development evaluation.
    """
    Base.metadata.create_all(bind=engine)
    ensure_columns()

    should_close = False
    if db is None:
        db = SessionLocal()
        should_close = True

    results = {"admin_status": "unchanged", "demo_accounts": []}

    try:
        # 1. Provision Primary SUPER_ADMIN Account
        existing_admin = db.query(UserRecord).filter(UserRecord.email == INITIAL_ADMIN_EMAIL).first()
        if not existing_admin:
            super_admin = UserRecord(
                email=INITIAL_ADMIN_EMAIL,
                full_name=INITIAL_ADMIN_NAME,
                hashed_password=hash_password(INITIAL_ADMIN_PASSWORD),
                role=UserRole.SUPER_ADMIN,
                is_active=True,
                must_change_password=True,  # Mandatory password change after first login
                created_at=datetime.datetime.utcnow(),
            )
            db.add(super_admin)
            results["admin_status"] = f"Created SUPER_ADMIN account for {INITIAL_ADMIN_EMAIL}"
        else:
            # Idempotent: Never overwrite password if account exists
            if existing_admin.role != UserRole.SUPER_ADMIN:
                existing_admin.role = UserRole.SUPER_ADMIN
            results["admin_status"] = f"SUPER_ADMIN {INITIAL_ADMIN_EMAIL} verified"

        # 2. Provision Demo Evaluation Accounts (Controlled evaluation)
        demo_accounts = [
            ("admin@churniq.com", "Sarah Connor (Staff Admin)", "Admin@123", UserRole.ADMIN),
            ("analyst@churniq.com", "Alex Mercer (Senior Analyst)", "Analyst@123", UserRole.ANALYST),
            ("viewer@churniq.com", "Jordan Lee (Stakeholder Viewer)", "Viewer@123", UserRole.VIEWER),
        ]

        for email, name, pwd, role in demo_accounts:
            existing = db.query(UserRecord).filter(UserRecord.email == email).first()
            if not existing:
                account = UserRecord(
                    email=email,
                    full_name=name,
                    hashed_password=hash_password(pwd),
                    role=role,
                    is_active=True,
                    must_change_password=False,
                    created_at=datetime.datetime.utcnow(),
                )
                db.add(account)
                results["demo_accounts"].append(f"Created {role}: {email}")
            else:
                results["demo_accounts"].append(f"Verified {role}: {email}")

        db.commit()
    finally:
        if should_close:
            db.close()

    return results


if __name__ == "__main__":
    res = bootstrap_database()
    print("Database bootstrap finished:")
    print(f"  Admin: {res['admin_status']}")
    for d in res["demo_accounts"]:
        print(f"  Demo:  {d}")
