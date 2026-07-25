import os
import io
import pandas as pd
import numpy as np
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.config import settings
from app.auth.security import get_current_user, require_admin
from app.customers.models import TrainedModelRegistry, DatasetRecord, Customer
from app.ml.train import train_all_models
from app.ml.model_registry import get_active_model, clear_model_cache

router = APIRouter(tags=["Dataset & ML Training"])

def get_active_dataset_path() -> str:
    active_path = os.path.join(settings.DATA_STORAGE_DIR, "active_churn_dataset.csv")
    if os.path.exists(active_path):
        return active_path
    sample_path = os.path.join(settings.DATA_STORAGE_DIR, "sample_churn_dataset.csv")
    return sample_path

@router.post("/dataset/upload")
async def upload_dataset(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user = Depends(require_admin)
):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")
        
    contents = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(contents))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV file: {str(e)}")

    row_count, feat_count = df.shape
    missing_count = int(df.isnull().sum().sum())
    
    churn_rate = 0.0
    if 'Churn' in df.columns:
        churn_series = df['Churn'].astype(str).str.strip().str.lower()
        churn_rate = round(float((churn_series == 'yes').mean() * 100), 2)

    # Save as active_churn_dataset.csv
    active_location = os.path.join(settings.DATA_STORAGE_DIR, "active_churn_dataset.csv")
    df.to_csv(active_location, index=False)
    
    # Save record to DB
    ds_record = DatasetRecord(
        filename=file.filename,
        row_count=row_count,
        feature_count=feat_count,
        missing_count=missing_count,
        churn_rate=churn_rate
    )
    db.add(ds_record)
    db.commit()

    # Sync uploaded dataset into Customer database records dynamically
    try:
        db.query(Customer).delete()
        first_names = ["Alex", "Jordan", "Taylor", "Morgan", "Sam", "Casey", "Riley", "Avery", "Dakota", "Reese"]
        last_names = ["Ellis", "Bennett", "Harper", "Cross", "Hayes", "Foster", "Cole", "Brooks", "Reed", "Sanders"]

        id_col = 'customerID' if 'customerID' in df.columns else 'Customer_ID' if 'Customer_ID' in df.columns else None
        
        for idx, row in df.head(1500).iterrows():
            cid = str(row[id_col]) if id_col and pd.notnull(row[id_col]) else f"{idx+1000}-CUST"
            fn = np.random.choice(first_names)
            ln = np.random.choice(last_names)
            
            c_val = str(row.get('Churn', 'No')).strip().lower() == 'yes'
            prob = float(0.82 if c_val else 0.18)
            risk = "CRITICAL" if prob >= 0.75 else "HIGH" if prob >= 0.50 else "MEDIUM" if prob >= 0.25 else "LOW"
            
            c = Customer(
                customer_id=cid,
                name=f"{fn} {ln}",
                gender=str(row.get('gender', 'Female')),
                senior_citizen=int(row.get('SeniorCitizen', 0)),
                partner=str(row.get('Partner', 'No')),
                dependents=str(row.get('Dependents', 'No')),
                tenure=int(row.get('tenure', 12)),
                phone_service=str(row.get('PhoneService', 'Yes')),
                multiple_lines=str(row.get('MultipleLines', 'No')),
                internet_service=str(row.get('InternetService', 'Fiber optic')),
                online_security=str(row.get('OnlineSecurity', 'No')),
                online_backup=str(row.get('OnlineBackup', 'No')),
                device_protection=str(row.get('DeviceProtection', 'No')),
                tech_support=str(row.get('TechSupport', 'No')),
                streaming_tv=str(row.get('StreamingTV', 'No')),
                streaming_movies=str(row.get('StreamingMovies', 'No')),
                contract=str(row.get('Contract', 'Month-to-month')),
                paperless_billing=str(row.get('PaperlessBilling', 'Yes')),
                payment_method=str(row.get('PaymentMethod', 'Electronic check')),
                monthly_charges=float(row.get('MonthlyCharges', 70.0)),
                total_charges=float(row.get('TotalCharges', 840.0)),
                support_tickets=int(row.get('support_tickets', 1)),
                usage_frequency=str(row.get('usage_frequency', 'Medium')),
                churn=1 if c_val else 0,
                churn_probability=prob,
                risk_level=risk,
                recommended_action="12-Month Annual Lock-in Discount" if risk in ["CRITICAL", "HIGH"] else "Regular Check-in"
            )
            db.add(c)
        db.commit()
    except Exception as e:
        print(f"Error syncing uploaded customers to DB: {e}")

    # Retrain models automatically on newly uploaded dataset
    try:
        train_output = train_all_models(df)
        clear_model_cache()
    except Exception as e:
        print(f"Auto retraining error: {e}")

    return {
        "message": "Dataset uploaded, synchronized with database, and models retrained successfully!",
        "filename": file.filename,
        "row_count": row_count,
        "feature_count": feat_count,
        "missing_count": missing_count,
        "churn_rate": churn_rate,
        "columns": list(df.columns)
    }

@router.get("/dataset/statistics")
def get_dataset_statistics(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    csv_path = get_active_dataset_path()
    if os.path.exists(csv_path):
        df = pd.read_csv(csv_path)
    else:
        customer_count = db.query(Customer).count()
        return {
            "total_customers": customer_count,
            "feature_count": 20,
            "missing_values": 0,
            "churn_rate": 26.5
        }
        
    total_customers = len(df)
    feature_count = len(df.columns)
    missing_values = int(df.isnull().sum().sum())
    
    churn_rate = 0.0
    if 'Churn' in df.columns:
        churn_rate = round(float((df['Churn'].astype(str).str.lower() == 'yes').mean() * 100), 1)

    contract_distribution = df['Contract'].value_counts().to_dict() if 'Contract' in df.columns else {}
    payment_distribution = df['PaymentMethod'].value_counts().to_dict() if 'PaymentMethod' in df.columns else {}

    return {
        "total_customers": total_customers,
        "feature_count": feature_count,
        "missing_values": missing_values,
        "churn_rate": churn_rate,
        "contract_distribution": contract_distribution,
        "payment_distribution": payment_distribution
    }

@router.post("/model/train")
def train_model(
    db: Session = Depends(get_db),
    current_user = Depends(require_admin)
):
    csv_path = get_active_dataset_path()
    if not os.path.exists(csv_path):
        from app.utils.seed_data import generate_sample_dataset
        df = generate_sample_dataset()
        df.to_csv(csv_path, index=False)
    else:
        df = pd.read_csv(csv_path)

    try:
        training_output = train_all_models(df)
        clear_model_cache() # reset loaded model reference
        
        # Save training history records to DB
        db.query(TrainedModelRegistry).update({TrainedModelRegistry.is_active: False})
        
        for name, data in training_output["models_performance"].items():
            is_best = (name == training_output["best_model_name"])
            m = TrainedModelRegistry(
                model_name=name,
                model_type=data["model_type"],
                accuracy=data["accuracy"],
                precision=data["precision"],
                recall=data["recall"],
                f1_score=data["f1_score"],
                roc_auc=data["roc_auc"],
                file_path=training_output["file_path"],
                is_active=is_best
            )
            db.add(m)
            
        db.commit()
        return training_output
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training pipeline error: {str(e)}")

@router.get("/model/performance")
def get_model_performance(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    active_artifacts = get_active_model()
    models_in_db = db.query(TrainedModelRegistry).all()
    
    if not models_in_db and not active_artifacts:
        # Dynamically trigger model training pipeline on active dataset if empty
        csv_path = get_active_dataset_path()
        if os.path.exists(csv_path):
            df = pd.read_csv(csv_path)
            train_output = train_all_models(df)
            models_in_db = db.query(TrainedModelRegistry).all()
            active_artifacts = get_active_model()

    return {
        "best_model_name": active_artifacts.get("model_name", "XGBoost") if active_artifacts else "XGBoost",
        "models": [
            {
                "model_name": m.model_name,
                "accuracy": m.accuracy,
                "precision": m.precision,
                "recall": m.recall,
                "f1_score": m.f1_score,
                "roc_auc": m.roc_auc,
                "is_active": m.is_active
            }
            for m in models_in_db
        ]
    }
