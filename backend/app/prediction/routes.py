import io
import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.security import get_current_user
from app.ml.predict import predict_single_customer, predict_batch_customers
from app.ml.explain import get_shap_explanation
from app.utils.recommendations import generate_retention_recommendation

router = APIRouter(tags=["Churn Prediction"])

@router.post("/predict")
def predict_churn_endpoint(
    customer_payload: dict,
    current_user = Depends(get_current_user)
):
    pred_res = predict_single_customer(customer_payload)
    prob = pred_res["churn_probability"]
    risk = pred_res["risk_level"]
    
    explanation = get_shap_explanation(customer_payload)
    retention_info = generate_retention_recommendation(customer_payload, prob, risk)
    
    return {
        "customer_id": customer_payload.get("customer_id", "SIMULATION-99"),
        "prediction": pred_res,
        "explanation": explanation,
        "retention_plan": retention_info
    }

@router.post("/predict/bulk")
async def predict_bulk_endpoint(
    file: UploadFile = File(...),
    current_user = Depends(get_current_user)
):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="CSV file required for bulk predictions.")
        
    contents = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(contents))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read CSV file: {str(e)}")

    df_scored = predict_batch_customers(df)
    
    # Format output items
    results = df_scored[['customerID', 'churn_probability', 'risk_level', 'MonthlyCharges', 'Contract']].head(100).to_dict(orient="records")
    
    critical_count = int((df_scored['risk_level'] == 'CRITICAL').sum())
    high_count = int((df_scored['risk_level'] == 'HIGH').sum())
    medium_count = int((df_scored['risk_level'] == 'MEDIUM').sum())
    low_count = int((df_scored['risk_level'] == 'LOW').sum())
    
    return {
        "total_processed": len(df_scored),
        "risk_breakdown": {
            "CRITICAL": critical_count,
            "HIGH": high_count,
            "MEDIUM": medium_count,
            "LOW": low_count
        },
        "sample_predictions": results
    }
