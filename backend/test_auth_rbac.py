import sys, os
sys.path.insert(0, os.path.join(os.getcwd(), 'backend'))

from app.database import SessionLocal, engine, Base
from app.main import seed_database_defaults
from app.bootstrap import bootstrap_database
from app.api import auth, predict
from app.schemas import CustomerInputSchema
from fastapi import HTTPException
from app.models import UserRecord


def test_auth_rbac_flow():
    Base.metadata.create_all(bind=engine)
    seed_database_defaults()
    bootstrap_database()
    db = SessionLocal()
    try:
        # 1. Test Admin Login
        login_req = auth.LoginRequest(email="admin@churniq.io", password="admin123")
        res_admin = auth.login(login_req, db)
        assert res_admin["user"]["role"] == "admin"
        assert len(res_admin["access_token"]) > 20

        # 2. Test Analyst Login
        login_analyst = auth.LoginRequest(email="analyst@churniq.io", password="analyst123")
        res_analyst = auth.login(login_analyst, db)
        assert res_analyst["user"]["role"] == "analyst"

        # 3. Test Viewer Login
        login_viewer = auth.LoginRequest(email="viewer@churniq.io", password="viewer123")
        res_viewer = auth.login(login_viewer, db)
        assert res_viewer["user"]["role"] == "viewer"

        # 4. Test Demo accounts list
        demo_list = auth.get_demo_accounts()
        assert len(demo_list["accounts"]) >= 3

        # 5. Test Viewer restriction on prediction
        high_input = CustomerInputSchema(
            gender="Female", SeniorCitizen=0, Partner="No", Dependents="No",
            tenure=1, PhoneService="Yes", MultipleLines="No",
            InternetService="Fiber optic", OnlineSecurity="No", OnlineBackup="No",
            DeviceProtection="No", TechSupport="No", StreamingTV="Yes", StreamingMovies="Yes",
            Contract="Month-to-month", PaperlessBilling="Yes", PaymentMethod="Electronic check",
            MonthlyCharges=89.85, TotalCharges=89.85
        )
        viewer_user = db.query(UserRecord).filter(UserRecord.email == "viewer@churniq.io").first()
        try:
            predict.create_prediction(high_input, db, current_user=viewer_user)
            assert False, "Viewer should have been blocked"
        except HTTPException as e:
            assert e.status_code == 403

        # 6. Test Analyst can predict
        analyst_user = db.query(UserRecord).filter(UserRecord.email == "analyst@churniq.io").first()
        pred_res = predict.create_prediction(high_input, db, current_user=analyst_user)
        assert "id" in pred_res
        pred_id = pred_res["id"]

        # 7. Test Analyst cannot delete (only Admin can)
        try:
            predict.delete_prediction(pred_id, db, current_user=analyst_user)
            assert False, "Analyst should have been blocked from deletion"
        except HTTPException as e:
            assert e.status_code == 403

        # 8. Test Admin can delete
        admin_user = db.query(UserRecord).filter(UserRecord.email == "admin@churniq.io").first()
        del_res = predict.delete_prediction(pred_id, db, current_user=admin_user)
        assert del_res["status"] == "success"

        # 9. Test Forgot Password and Reset Password
        forgot_res = auth.forgot_password(auth.ForgotPasswordRequest(email="viewer@churniq.io"), db)
        assert forgot_res["status"] == "success"
        reset_tok = forgot_res["reset_token"]
        assert reset_tok is not None

        reset_res = auth.reset_password(auth.ResetPasswordRequest(token=reset_tok, new_password="viewerNewPassword123"), db)
        assert reset_res["status"] == "success"

        # Verify login with new password
        new_login = auth.login(auth.LoginRequest(email="viewer@churniq.io", password="viewerNewPassword123"), db)
        assert new_login["user"]["email"] == "viewer@churniq.io"

        # Reset back to viewer123
        auth.change_password(auth.ChangePasswordRequest(current_password="viewerNewPassword123", new_password="viewer123"), current_user=viewer_user, db=db)

        # 10. Test Update Profile
        prof_res = auth.update_profile(auth.UpdateProfileRequest(full_name="Jordan Lee Analyst"), current_user=viewer_user, db=db)
        assert prof_res["full_name"] == "Jordan Lee Analyst"
        # Revert name
        auth.update_profile(auth.UpdateProfileRequest(full_name="Jordan Lee"), current_user=viewer_user, db=db)
    finally:
        db.close()


if __name__ == "__main__":
    test_auth_rbac_flow()
    print("ALL AUTH & RBAC VERIFIED SUCCESSFULLY!")
