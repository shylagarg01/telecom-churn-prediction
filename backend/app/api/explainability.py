from fastapi import APIRouter
from ..ml.explain import explainability_engine
from ..schemas import WhatIfRequestSchema, WhatIfResponseSchema

router = APIRouter(prefix="/explainability", tags=["Explainability"])


@router.get("")
def get_explainability():
    feature_importance = explainability_engine.get_feature_importance()

    churn_drivers = [f for f in feature_importance if f["coefficient"] > 0]
    protective_factors = [f for f in feature_importance if f["coefficient"] < 0]

    return {
        "global_feature_importance": feature_importance,
        "churn_drivers": churn_drivers,
        "protective_factors": protective_factors,
        "interpretability_guide": {
            "model_type": "Linear / Logistic Model with Standardized Features",
            "interpretation": (
                "Feature coefficients represent the change in log-odds of customer churn per standard deviation "
                "increase in that feature, holding all other features constant. Positive coefficients increase churn hazard; "
                "negative coefficients act as retention anchors."
            ),
            "correlation_vs_causation_note": (
                "High model importance indicates statistical predictive influence within the trained domain, "
                "not necessarily direct physical causation. A/B testing is recommended when executing retention campaigns."
            ),
        },
    }


@router.post("/what-if", response_model=WhatIfResponseSchema)
def run_what_if_simulation(payload: WhatIfRequestSchema):
    base_data = payload.customer.model_dump()
    modifications = payload.modifications
    result = explainability_engine.simulate_what_if(base_data, modifications)
    return result
