import os
import joblib
from app.config import settings

_LOADED_MODEL_CACHE = None

def get_active_model():
    global _LOADED_MODEL_CACHE
    file_path = os.path.join(settings.MODEL_STORAGE_DIR, "best_churn_model.joblib")
    
    if os.path.exists(file_path):
        try:
            artifacts = joblib.load(file_path)
            _LOADED_MODEL_CACHE = artifacts
            return artifacts
        except Exception as e:
            print(f"Error loading model from disk: {e}")
            
    return None

def clear_model_cache():
    global _LOADED_MODEL_CACHE
    _LOADED_MODEL_CACHE = None
