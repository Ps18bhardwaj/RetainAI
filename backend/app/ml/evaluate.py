import numpy as np
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, roc_curve
)

def evaluate_model_performance(y_true: np.ndarray, y_pred: np.ndarray, y_prob: np.ndarray) -> dict:
    acc = float(accuracy_score(y_true, y_pred))
    prec = float(precision_score(y_true, y_pred, zero_division=0))
    rec = float(recall_score(y_true, y_pred, zero_division=0))
    f1 = float(f1_score(y_true, y_pred, zero_division=0))
    
    try:
        auc = float(roc_auc_score(y_true, y_prob))
    except Exception:
        auc = 0.5
        
    cm = confusion_matrix(y_true, y_pred).tolist()
    
    # Calculate ROC Curve points for visualization
    try:
        fpr, tpr, thresholds = roc_curve(y_true, y_prob)
        # Sample points to keep payload manageable
        step = max(1, len(fpr) // 20)
        roc_points = [
            {"fpr": round(float(f), 4), "tpr": round(float(t), 4)} 
            for f, t in zip(fpr[::step], tpr[::step])
        ]
    except Exception:
        roc_points = [{"fpr": 0.0, "tpr": 0.0}, {"fpr": 1.0, "tpr": 1.0}]
        
    return {
        "accuracy": round(acc, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1_score": round(f1, 4),
        "roc_auc": round(auc, 4),
        "confusion_matrix": cm, # [[TN, FP], [FN, TP]]
        "roc_curve": roc_points
    }
