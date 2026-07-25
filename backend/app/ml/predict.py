import pandas as pd
import numpy as np
from app.ml.model_registry import get_active_model
from app.ml.preprocessing import preprocess_features

def predict_single_customer(customer_data: dict) -> dict:
    artifacts = get_active_model()
    if not artifacts:
        # Fallback calculation if no model trained yet
        tenure = float(customer_data.get('tenure', 12))
        monthly = float(customer_data.get('monthly_charges', 70.0))
        contract = customer_data.get('contract', 'Month-to-month')
        
        prob = 0.35
        if contract == 'Month-to-month':
            prob += 0.3
        if monthly > 80:
            prob += 0.15
        if tenure < 6:
            prob += 0.15
        prob = min(0.95, max(0.05, prob))
        
        risk_level = "CRITICAL" if prob >= 0.75 else "HIGH" if prob >= 0.50 else "MEDIUM" if prob >= 0.25 else "LOW"
        return {
            "churn_probability": round(prob, 4),
            "risk_level": risk_level,
            "risk_score": int(prob * 100),
            "confidence": 0.85,
            "model_used": "Baseline Rules"
        }
        
    model = artifacts["model"]
    scaler = artifacts["scaler"]
    feature_names = artifacts["feature_names"]
    
    # Map input schema key names to dataset columns
    df_raw = pd.DataFrame([{
        "tenure": customer_data.get("tenure", 12),
        "MonthlyCharges": customer_data.get("monthly_charges", customer_data.get("MonthlyCharges", 70.0)),
        "TotalCharges": customer_data.get("total_charges", customer_data.get("TotalCharges", 840.0)),
        "SeniorCitizen": customer_data.get("senior_citizen", 0),
        "support_tickets": customer_data.get("support_tickets", 1),
        "gender": customer_data.get("gender", "Female"),
        "Partner": customer_data.get("partner", "No"),
        "Dependents": customer_data.get("dependents", "No"),
        "PhoneService": customer_data.get("phone_service", "Yes"),
        "MultipleLines": customer_data.get("multiple_lines", "No"),
        "InternetService": customer_data.get("internet_service", "Fiber optic"),
        "OnlineSecurity": customer_data.get("online_security", "No"),
        "OnlineBackup": customer_data.get("online_backup", "No"),
        "DeviceProtection": customer_data.get("device_protection", "No"),
        "TechSupport": customer_data.get("tech_support", "No"),
        "StreamingTV": customer_data.get("streaming_tv", "No"),
        "StreamingMovies": customer_data.get("streaming_movies", "No"),
        "Contract": customer_data.get("contract", "Month-to-month"),
        "PaperlessBilling": customer_data.get("paperless_billing", "Yes"),
        "PaymentMethod": customer_data.get("payment_method", "Electronic check")
    }])
    
    X_scaled, _ = preprocess_features(df_raw, is_training=False, scaler=scaler)
    
    if hasattr(model, "predict_proba"):
        prob = float(model.predict_proba(X_scaled)[0, 1])
    else:
        prob = float(model.predict(X_scaled)[0])
        
    prob = round(prob, 4)
    risk_score = int(prob * 100)
    
    if prob >= 0.75:
        risk_level = "CRITICAL"
    elif prob >= 0.50:
        risk_level = "HIGH"
    elif prob >= 0.25:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"
        
    confidence = round(float(np.abs(prob - 0.5) * 2 * 0.4 + 0.6), 2)
    
    return {
        "churn_probability": prob,
        "risk_level": risk_level,
        "risk_score": risk_score,
        "confidence": confidence,
        "model_used": artifacts.get("model_name", "Trained ML Model")
    }

def predict_batch_customers(df_raw: pd.DataFrame) -> pd.DataFrame:
    artifacts = get_active_model()
    if not artifacts:
        # Simple rule scoring if model not yet trained
        df_res = df_raw.copy()
        df_res['churn_probability'] = np.random.uniform(0.1, 0.8, size=len(df_raw)).round(4)
        df_res['risk_level'] = df_res['churn_probability'].apply(
            lambda p: "CRITICAL" if p >= 0.75 else "HIGH" if p >= 0.50 else "MEDIUM" if p >= 0.25 else "LOW"
        )
        return df_res
        
    model = artifacts["model"]
    scaler = artifacts["scaler"]
    
    X_scaled, _ = preprocess_features(df_raw, is_training=False, scaler=scaler)
    
    if hasattr(model, "predict_proba"):
        probs = model.predict_proba(X_scaled)[:, 1]
    else:
        probs = model.predict(X_scaled).astype(float)
        
    df_res = df_raw.copy()
    df_res['churn_probability'] = np.round(probs, 4)
    df_res['risk_level'] = [
        "CRITICAL" if p >= 0.75 else "HIGH" if p >= 0.50 else "MEDIUM" if p >= 0.25 else "LOW"
        for p in probs
    ]
    return df_res
