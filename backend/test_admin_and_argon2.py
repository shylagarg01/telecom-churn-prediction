import pytest
from app.database import SessionLocal, engine, Base
from app.bootstrap import bootstrap_database
from app.models import UserRecord
from app.auth import verify_password, hash_password
from app.api.admin import (
    get_admin_overview,
    list_users,
    update_user_role,
    update_user_status,
    list_admin_predictions,
    get_admin_system_diagnostics,
    RoleUpdateRequest,
    StatusUpdateRequest,
)


def test_argon2_hashing():
    pwd = "SecurePassword123!"
    hashed = hash_password(pwd)
    assert hashed.startswith("$argon2id$")
    assert verify_password(pwd, hashed) is True
    assert verify_password("WrongPassword!", hashed) is False


def test_super_admin_bootstrap_and_admin_endpoints():
    bootstrap_database()
    db = SessionLocal()
    try:
        # Check shylagarg@gmail.com account
        shyla = db.query(UserRecord).filter(UserRecord.email == "shylagarg@gmail.com").first()
        assert shyla is not None
        assert shyla.role == "SUPER_ADMIN"
        assert shyla.is_active is True
        assert shyla.hashed_password.startswith("$argon2id$")

        # 1. Admin Overview
        overview = get_admin_overview(current_user=shyla, db=db)
        assert "user_statistics" in overview
        assert "prediction_statistics" in overview
        assert "system_health" in overview
        assert overview["user_statistics"]["roles_breakdown"]["SUPER_ADMIN"] >= 1

        # 2. List Users
        users_resp = list_users(current_user=shyla, db=db)
        assert users_resp["total_records"] >= 4
        emails = [u["email"] for u in users_resp["users"]]
        assert "shylagarg@gmail.com" in emails

        # 3. System Diagnostics
        sys_status = get_admin_system_diagnostics(current_user=shyla, db=db)
        assert sys_status["model_runtime"]["champion_model"] == "Logistic Regression (Scaled + SMOTE)"
        assert sys_status["configuration"]["has_argon2"] is True

        # 4. Predictions Monitoring
        preds = list_admin_predictions(current_user=shyla, db=db)
        assert "predictions" in preds
        assert "total_records" in preds

        # 5. Role update test
        analyst = db.query(UserRecord).filter(UserRecord.email == "analyst@churniq.com").first()
        if analyst:
            role_res = update_user_role(analyst.id, RoleUpdateRequest(role="VIEWER"), current_user=shyla, db=db)
            assert role_res["new_role"] == "VIEWER"
            # Revert
            update_user_role(analyst.id, RoleUpdateRequest(role="ANALYST"), current_user=shyla, db=db)

        # 6. Status update test
        if analyst:
            stat_res = update_user_status(analyst.id, StatusUpdateRequest(is_active=False), current_user=shyla, db=db)
            assert stat_res["is_active"] is False
            # Revert
            update_user_status(analyst.id, StatusUpdateRequest(is_active=True), current_user=shyla, db=db)

    finally:
        db.close()
