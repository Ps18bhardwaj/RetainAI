import os
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
import xgboost as xgb

from app.config import settings
from app.ml.preprocessing import preprocess_features
from app.ml.evaluate import evaluate_model_performance

def train_all_models(df: pd.DataFrame):
    # Preprocess dataset
    X_scaled, y, scaler, feature_names = preprocess_features(df, is_training=True)
    
    if y is None or len(np.unique(y)) < 2:
        raise ValueError("Dataset must contain a valid target column 'Churn' with at least 2 classes.")
        
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.25, random_state=42, stratify=y
    )
    
    models = {
        "XGBoost": xgb.XGBClassifier(
            n_estimators=100, max_depth=4, learning_rate=0.08, eval_metric="logloss", random_state=42
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=100, max_depth=8, random_state=42
        ),
        "Gradient Boosting": GradientBoostingClassifier(
            n_estimators=100, learning_rate=0.1, max_depth=3, random_state=42
        ),
        "Logistic Regression": LogisticRegression(
            max_iter=1000, C=1.0, random_state=42
        )
    }
    
    results = {}
    best_model_name = None
    best_f1 = -1.0
    best_artifacts = None
    
    for name, model in models.items():
        model.fit(X_train, y_train)
        
        y_pred = model.predict(X_test)
        if hasattr(model, "predict_proba"):
            y_prob = model.predict_proba(X_test)[:, 1]
        else:
            y_prob = y_pred.astype(float)
            
        eval_metrics = evaluate_model_performance(y_test, y_pred, y_prob)
        
        results[name] = {
            "model_type": name.lower().replace(" ", "_"),
            "model_obj": model,
            "metrics": eval_metrics
        }
        
        # Select best model based on F1-score / ROC-AUC combination
        score = eval_metrics["f1_score"] * 0.6 + eval_metrics["roc_auc"] * 0.4
        if score > best_f1:
            best_f1 = score
            best_model_name = name
            best_artifacts = (model, scaler, feature_names, eval_metrics)

    # Save active best model
    best_model, scaler_obj, feat_list, best_metrics = best_artifacts
    file_path = os.path.join(settings.MODEL_STORAGE_DIR, "best_churn_model.joblib")
    
    joblib.dump({
        "model": best_model,
        "model_name": best_model_name,
        "scaler": scaler_obj,
        "feature_names": feat_list,
        "metrics": best_metrics
    }, file_path)
    
    return {
        "best_model_name": best_model_name,
        "file_path": file_path,
        "models_performance": {
            k: {
                "model_name": k,
                "model_type": v["model_type"],
                "accuracy": v["metrics"]["accuracy"],
                "precision": v["metrics"]["precision"],
                "recall": v["metrics"]["recall"],
                "f1_score": v["metrics"]["f1_score"],
                "roc_auc": v["metrics"]["roc_auc"],
                "confusion_matrix": v["metrics"]["confusion_matrix"],
                "roc_curve": v["metrics"]["roc_curve"]
            }
            for k, v in results.items()
        }
    }
