import sys, os
sys.path.insert(0, os.path.join(os.getcwd(), 'backend'))

from app.database import SessionLocal
from app.main import seed_database_defaults
from app.api import auth, predict
from app.schemas import CustomerInputSchema
from fastapi import HTTPException

# Ensure tables & default users seeded
seed_database_defaults()
db = SessionLocal()
try:
    print("Testing Auth Endpoints...")
    # 1. Test Admin Login
    login_req = auth.LoginRequest(email="admin@churniq.io", password="admin123")
    res_admin = auth.login(login_req, db)
    print("  Admin logged in:", res_admin["user"]["full_name"], "Role:", res_admin["user"]["role"])
    assert res_admin["user"]["role"] == "admin"
    assert len(res_admin["access_token"]) > 20

    # 2. Test Analyst Login
    login_analyst = auth.LoginRequest(email="analyst@churniq.io", password="analyst123")
    res_analyst = auth.login(login_analyst, db)
    print("  Analyst logged in:", res_analyst["user"]["full_name"], "Role:", res_analyst["user"]["role"])
    assert res_analyst["user"]["role"] == "analyst"

    # 3. Test Viewer Login
    login_viewer = auth.LoginRequest(email="viewer@churniq.io", password="viewer123")
    res_viewer = auth.login(login_viewer, db)
    print("  Viewer logged in:", res_viewer["user"]["full_name"], "Role:", res_viewer["user"]["role"])
    assert res_viewer["user"]["role"] == "viewer"

    # 4. Test Demo accounts list
    demo_list = auth.get_demo_accounts()
    assert len(demo_list["accounts"]) == 3
    print("  Demo accounts available:", [a["role"] for a in demo_list["accounts"]])

    # 5. Test Viewer restriction on prediction
    high_input = CustomerInputSchema(
        gender="Female", SeniorCitizen=0, Partner="No", Dependents="No",
        tenure=1, PhoneService="Yes", MultipleLines="No",
        InternetService="Fiber optic", OnlineSecurity="No", OnlineBackup="No",
        DeviceProtection="No", TechSupport="No", StreamingTV="Yes", StreamingMovies="Yes",
        Contract="Month-to-month", PaperlessBilling="Yes", PaymentMethod="Electronic check",
        MonthlyCharges=89.85, TotalCharges=89.85
    )
    viewer_user = db.query(auth.UserRecord).filter(auth.UserRecord.email == "viewer@churniq.io").first()
    try:
        predict.create_prediction(high_input, db, current_user=viewer_user)
        print("ERROR: Viewer was able to predict!")
    except HTTPException as e:
        print("  Viewer correctly blocked from creating prediction:", e.detail)
        assert e.status_code == 403

    # 6. Test Analyst can predict
    analyst_user = db.query(auth.UserRecord).filter(auth.UserRecord.email == "analyst@churniq.io").first()
    pred_res = predict.create_prediction(high_input, db, current_user=analyst_user)
    print("  Analyst successfully predicted. ID:", pred_res["id"])
    pred_id = pred_res["id"]

    # 7. Test Analyst cannot delete (only Admin can)
    try:
        predict.delete_prediction(pred_id, db, current_user=analyst_user)
        print("ERROR: Analyst was able to delete!")
    except HTTPException as e:
        print("  Analyst correctly blocked from deleting:", e.detail)
        assert e.status_code == 403

    # 8. Test Admin can delete
    admin_user = db.query(auth.UserRecord).filter(auth.UserRecord.email == "admin@churniq.io").first()
    del_res = predict.delete_prediction(pred_id, db, current_user=admin_user)
    print("  Admin successfully deleted prediction:", del_res["status"])
    assert del_res["status"] == "success"

    print("\nALL AUTH & RBAC VERIFIED SUCCESSFULLY!")
finally:
    db.close()
