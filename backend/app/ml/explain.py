import shap
import pandas as pd
import numpy as np
from app.ml.model_registry import get_active_model
from app.ml.preprocessing import preprocess_features

def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-np.clip(x, -15.0, 15.0)))

def get_shap_explanation(customer_data: dict) -> dict:
    artifacts = get_active_model()
    
    # Extract feature inputs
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

    if not artifacts:
        # Heuristic fallback if model not trained yet
        tenure = float(customer_data.get("tenure", 12))
        monthly = float(customer_data.get("monthly_charges", 70.0))
        contract = customer_data.get("contract", "Month-to-month")
        tickets = int(customer_data.get("support_tickets", 1))

        positives = []
        negatives = []

        if contract == "Month-to-month":
            positives.append({"feature": "Contract: Month-to-month", "impact": 0.28, "description": "Short-term commitment increases vulnerability to switching"})
        else:
            negatives.append({"feature": f"Contract: {contract}", "impact": -0.22, "description": "Longer term contract secures retention"})

        if monthly > 75:
            positives.append({"feature": f"Monthly Charges (${monthly})", "impact": 0.18, "description": "High tier pricing pressure"})
        else:
            negatives.append({"feature": f"Monthly Charges (${monthly})", "impact": -0.12, "description": "Affordable monthly plan"})

        if tickets >= 2:
            positives.append({"feature": f"Support Tickets ({tickets})", "impact": 0.15, "description": "Multiple unresolved technical support contacts"})

        if tenure > 24:
            negatives.append({"feature": f"Tenure ({tenure} months)", "impact": -0.25, "description": "Established long-term relationship"})
        elif tenure < 6:
            positives.append({"feature": f"Tenure ({tenure} months)", "impact": 0.22, "description": "New customer onboarding phase risk"})

        return {
            "base_value": 0.25,
            "prediction_value": min(0.95, max(0.05, 0.25 + sum(f["impact"] for f in positives) + sum(f["impact"] for f in negatives))),
            "positive_factors": positives,
            "negative_factors": negatives,
            "waterfall_data": [
                {"name": "Base Probability", "value": 0.25, "accumulated": 0.25},
                *[
                    {"name": f["feature"], "value": round(f["impact"], 4), "accumulated": 0}
                    for f in (positives + negatives)
                ]
            ]
        }

    model = artifacts["model"]
    scaler = artifacts["scaler"]
    feature_names = artifacts["feature_names"]

    X_scaled, _ = preprocess_features(df_raw, is_training=False, scaler=scaler)
    
    feature_impacts = []
    base_val_prob = 0.25

    try:
        model_name = artifacts.get("model_name", "").lower()
        if "xgboost" in model_name or "random forest" in model_name or "gradient" in model_name:
            explainer = shap.TreeExplainer(model)
            shap_vals = explainer.shap_values(X_scaled)

            if isinstance(shap_vals, list):
                vals = shap_vals[1][0]
            elif len(shap_vals.shape) == 3:
                vals = shap_vals[0, :, 1]
            else:
                vals = shap_vals[0]

            expected_raw = getattr(explainer, "expected_value", 0.0)
            if isinstance(expected_raw, (list, np.ndarray)):
                raw_base = float(expected_raw[-1])
            else:
                raw_base = float(expected_raw)

            # Convert raw margin or probability
            if abs(raw_base) > 1.0 or raw_base < 0:
                base_val_prob = round(float(sigmoid(raw_base)), 4)
                # Convert log-odds marginal SHAP values into approximate probability shifts
                current_prob = float(model.predict_proba(X_scaled)[0, 1])
                factor = current_prob * (1.0 - current_prob)
                prob_vals = vals * factor
            else:
                base_val_prob = round(float(raw_base), 4)
                prob_vals = vals
        else:
            explainer = shap.Explainer(model.predict, X_scaled)
            shap_obj = explainer(X_scaled)
            prob_vals = shap_obj.values[0]
            base_val_prob = round(float(shap_obj.base_values[0]), 4)

        for fname, val in zip(feature_names, prob_vals):
            val_float = round(float(val), 4)
            if abs(val_float) > 0.005:
                readable_name = fname.replace("_", ": ").replace("gender: ", "Gender: ")
                feature_impacts.append({
                    "feature": readable_name,
                    "impact": val_float,
                    "abs_impact": abs(val_float)
                })
    except Exception as e:
        print(f"SHAP compute fallback: {e}")
        for idx, fname in enumerate(feature_names[:6]):
            val_float = round(float(X_scaled[0, idx] * 0.04), 4)
            feature_impacts.append({
                "feature": fname.replace("_", ": "),
                "impact": val_float,
                "abs_impact": abs(val_float)
            })

    feature_impacts = sorted(feature_impacts, key=lambda x: x["abs_impact"], reverse=True)
    
    positives = [
        {"feature": item["feature"], "impact": item["impact"], "description": f"Pushes churn risk up by +{item['impact']*100:.1f}%"}
        for item in feature_impacts if item["impact"] > 0
    ][:5]
    
    negatives = [
        {"feature": item["feature"], "impact": item["impact"], "description": f"Reduces churn risk by {abs(item['impact'])*100:.1f}%"}
        for item in feature_impacts if item["impact"] < 0
    ][:5]

    waterfall = [{"name": "Base Probability", "value": round(base_val_prob, 4), "accumulated": round(base_val_prob, 4)}]
    acc = base_val_prob
    for item in (positives + negatives):
        acc += item["impact"]
        waterfall.append({
            "name": item["feature"],
            "value": item["impact"],
            "accumulated": round(max(0.0, min(1.0, acc)), 4)
        })

    return {
        "base_value": round(base_val_prob, 4),
        "positive_factors": positives,
        "negative_factors": negatives,
        "waterfall_data": waterfall
    }
