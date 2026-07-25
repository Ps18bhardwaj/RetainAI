from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from datetime import datetime
from app.database import Base

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=True)
    gender = Column(String, default="Female")
    senior_citizen = Column(Integer, default=0)
    partner = Column(String, default="No")
    dependents = Column(String, default="No")
    tenure = Column(Integer, default=1)
    phone_service = Column(String, default="Yes")
    multiple_lines = Column(String, default="No")
    internet_service = Column(String, default="Fiber optic")
    online_security = Column(String, default="No")
    online_backup = Column(String, default="No")
    device_protection = Column(String, default="No")
    tech_support = Column(String, default="No")
    streaming_tv = Column(String, default="No")
    streaming_movies = Column(String, default="No")
    contract = Column(String, default="Month-to-month")
    paperless_billing = Column(String, default="Yes")
    payment_method = Column(String, default="Electronic check")
    monthly_charges = Column(Float, default=70.0)
    total_charges = Column(Float, default=70.0)
    support_tickets = Column(Integer, default=1)
    usage_frequency = Column(String, default="Medium")
    
    # ML predicted fields
    churn = Column(Integer, default=0) # 0 = No, 1 = Yes
    churn_probability = Column(Float, default=0.0)
    risk_level = Column(String, default="LOW") # LOW, MEDIUM, HIGH, CRITICAL
    recommended_action = Column(String, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class TrainedModelRegistry(Base):
    __tablename__ = "trained_models"

    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String, nullable=False) # e.g. XGBoost, Random Forest
    model_type = Column(String, nullable=False) # xgb, rf, lr, gb
    accuracy = Column(Float, nullable=False)
    precision = Column(Float, nullable=False)
    recall = Column(Float, nullable=False)
    f1_score = Column(Float, nullable=False)
    roc_auc = Column(Float, nullable=False)
    metrics_json = Column(String, nullable=True) # stores confusion matrix, roc points
    file_path = Column(String, nullable=False)
    is_active = Column(Boolean, default=False)
    trained_at = Column(DateTime, default=datetime.utcnow)

class DatasetRecord(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    row_count = Column(Integer, nullable=False)
    feature_count = Column(Integer, nullable=False)
    missing_count = Column(Integer, nullable=False)
    churn_rate = Column(Float, nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
