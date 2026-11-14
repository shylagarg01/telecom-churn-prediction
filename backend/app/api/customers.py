import io
from typing import Optional
from fastapi import APIRouter, HTTPException, Query, Response
import pandas as pd
from .dashboard import load_clean_data

router = APIRouter(prefix="/customers", tags=["Customers"])


@router.get("")
def list_customers(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    churn: Optional[str] = None,
    contract: Optional[str] = None,
    internet_service: Optional[str] = None,
    min_tenure: Optional[int] = None,
    max_tenure: Optional[int] = None,
    min_monthly: Optional[float] = None,
    max_monthly: Optional[float] = None,
    sort_by: Optional[str] = "MonthlyCharges",
    sort_order: Optional[str] = "desc",
):
    df = load_clean_data()
    filtered = df.copy()

    # Search by customerID
    if search:
        search_term = search.strip().lower()
        filtered = filtered[filtered["customerID"].str.lower().str.contains(search_term)]

    # Filter by Churn
    if churn and churn.lower() != "all":
        filtered = filtered[filtered["Churn"].str.lower() == churn.strip().lower()]

    # Filter by Contract
    if contract and contract.lower() != "all":
        filtered = filtered[filtered["Contract"].str.lower() == contract.strip().lower()]

    # Filter by Internet Service
    if internet_service and internet_service.lower() != "all":
        filtered = filtered[filtered["InternetService"].str.lower() == internet_service.strip().lower()]

    # Filter by Tenure
    if min_tenure is not None:
        filtered = filtered[filtered["tenure"] >= min_tenure]
    if max_tenure is not None:
        filtered = filtered[filtered["tenure"] <= max_tenure]

    # Filter by MonthlyCharges
    if min_monthly is not None:
        filtered = filtered[filtered["MonthlyCharges"] >= min_monthly]
    if max_monthly is not None:
        filtered = filtered[filtered["MonthlyCharges"] <= max_monthly]

    # Sorting
    valid_sort_cols = [
        "customerID",
        "tenure",
        "MonthlyCharges",
        "TotalCharges",
        "Contract",
        "Churn",
    ]
    if sort_by in valid_sort_cols:
        ascending = sort_order.lower() == "asc"
        filtered = filtered.sort_values(by=sort_by, ascending=ascending)

    total_records = len(filtered)
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    paginated_slice = filtered.iloc[start_idx:end_idx]

    records = paginated_slice.to_dict(orient="records")

    return {
        "page": page,
        "page_size": page_size,
        "total_records": total_records,
        "total_pages": (total_records + page_size - 1) // page_size if total_records > 0 else 0,
        "customers": records,
    }


@router.get("/export/csv")
def export_customers_csv(
    search: Optional[str] = None,
    churn: Optional[str] = None,
    contract: Optional[str] = None,
    internet_service: Optional[str] = None,
):
    df = load_clean_data()
    filtered = df.copy()

    if search:
        search_term = search.strip().lower()
        filtered = filtered[filtered["customerID"].str.lower().str.contains(search_term)]
    if churn and churn.lower() != "all":
        filtered = filtered[filtered["Churn"].str.lower() == churn.strip().lower()]
    if contract and contract.lower() != "all":
        filtered = filtered[filtered["Contract"].str.lower() == contract.strip().lower()]
    if internet_service and internet_service.lower() != "all":
        filtered = filtered[filtered["InternetService"].str.lower() == internet_service.strip().lower()]

    stream = io.StringIO()
    filtered.to_csv(stream, index=False)
    csv_bytes = stream.getvalue().encode("utf-8")

    return Response(
        content=csv_bytes,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=customers_export.csv"},
    )


@router.get("/{customer_id}")
def get_customer_by_id(customer_id: str):
    df = load_clean_data()
    customer = df[df["customerID"] == customer_id]
    if customer.empty:
        raise HTTPException(status_code=404, detail=f"Customer with ID '{customer_id}' not found")
    record = customer.iloc[0].to_dict()
    return record
