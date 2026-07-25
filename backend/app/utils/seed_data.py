import os
import pandas as pd
import numpy as np
from sqlalchemy.orm import Session
from app.config import settings
from app.customers.models import Customer
from app.ml.train import train_all_models

def generate_sample_dataset() -> pd.DataFrame:
    np.random.seed(42)
    n = 1000 # Default seed sample batch
    
    customer_ids = [f"{i:04d}-TELCO" for i in range(1000, 1000 + n)]
    genders = np.random.choice(["Female", "Male"], size=n)
    senior_citizens = np.random.choice([0, 1], p=[0.84, 0.16], size=n)
    partners = np.random.choice(["Yes", "No"], size=n)
    dependents = np.random.choice(["Yes", "No"], p=[0.3, 0.7], size=n)
    tenures = np.random.randint(1, 73, size=n)
    phone_services = np.random.choice(["Yes", "No"], p=[0.9, 0.1], size=n)
    multiple_lines = np.random.choice(["Yes", "No", "No phone service"], size=n)
    internet_services = np.random.choice(["DSL", "Fiber optic", "No"], p=[0.35, 0.45, 0.20], size=n)
    online_securities = np.random.choice(["Yes", "No", "No internet service"], size=n)
    online_backups = np.random.choice(["Yes", "No", "No internet service"], size=n)
    device_protections = np.random.choice(["Yes", "No", "No internet service"], size=n)
    tech_supports = np.random.choice(["Yes", "No", "No internet service"], size=n)
    streaming_tvs = np.random.choice(["Yes", "No", "No internet service"], size=n)
    streaming_moviess = np.random.choice(["Yes", "No", "No internet service"], size=n)
    contracts = np.random.choice(["Month-to-month", "One year", "Two year"], p=[0.55, 0.25, 0.20], size=n)
    paperless_billings = np.random.choice(["Yes", "No"], p=[0.6, 0.4], size=n)
    payment_methods = np.random.choice([
        "Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"
    ], size=n)
    
    monthly_chargess = np.random.uniform(18.25, 118.75, size=n).round(2)
    total_chargess = (monthly_chargess * tenures + np.random.uniform(-50, 50, size=n)).round(2)
    total_chargess = np.clip(total_chargess, 18.25, None)
    
    support_tickets = np.random.poisson(lam=1.5, size=n)
    usage_frequencies = np.random.choice(["Low", "Medium", "High"], p=[0.25, 0.50, 0.25], size=n)
    
    # Calculate churn logically based on risk factors
    churn_score = (
        (contracts == "Month-to-month") * 0.35 +
        (internet_services == "Fiber optic") * 0.15 +
        (tenures < 12) * 0.25 +
        (monthly_chargess > 80) * 0.15 +
        (support_tickets > 2) * 0.20 +
        (tech_supports == "No") * 0.10
    )
    churn_probs = 1 / (1 + np.exp(-(churn_score - 0.5) * 3))
    churns = (churn_probs > 0.48).astype(int)
    churn_labels = np.where(churns == 1, "Yes", "No")

    df = pd.DataFrame({
        "customerID": customer_ids,
        "gender": genders,
        "SeniorCitizen": senior_citizens,
        "Partner": partners,
        "Dependents": dependents,
        "tenure": tenures,
        "PhoneService": phone_services,
        "MultipleLines": multiple_lines,
        "InternetService": internet_services,
        "OnlineSecurity": online_securities,
        "OnlineBackup": online_backups,
        "DeviceProtection": device_protections,
        "TechSupport": tech_supports,
        "StreamingTV": streaming_tvs,
        "StreamingMovies": streaming_moviess,
        "Contract": contracts,
        "PaperlessBilling": paperless_billings,
        "PaymentMethod": payment_methods,
        "MonthlyCharges": monthly_chargess,
        "TotalCharges": total_chargess,
        "support_tickets": support_tickets,
        "usage_frequency": usage_frequencies,
        "Churn": churn_labels
    })
    
    return df

def seed_database_if_empty(db: Session):
    from app.auth.models import User
    from app.auth.security import hash_password

    # Seed Demo Accounts
    admin_user = db.query(User).filter(User.email == "admin@retain.ai").first()
    if not admin_user:
        admin_user = User(
            email="admin@retain.ai",
            full_name="System Administrator",
            hashed_password=hash_password("AdminPass123!"),
            role="Admin"
        )
        db.add(admin_user)

    analyst_user = db.query(User).filter(User.email == "analyst@retain.ai").first()
    if not analyst_user:
        analyst_user = User(
            email="analyst@retain.ai",
            full_name="Lead Data Analyst",
            hashed_password=hash_password("AnalystPass123!"),
            role="Analyst"
        )
        db.add(analyst_user)

    db.commit()

    count = db.query(Customer).count()
    csv_path = os.path.join(settings.DATA_STORAGE_DIR, "sample_churn_dataset.csv")
    
    df = generate_sample_dataset()
    df.to_csv(csv_path, index=False)
    
    if count == 0:
        print("Seeding database with sample customer dataset...")
        first_names = ["Emma", "Liam", "Olivia", "Noah", "Ava", "Ethan", "Sophia", "Mason", "Isabella", "William"]
        last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"]
        
        for idx, row in df.iterrows():
            fname = np.random.choice(first_names)
            lname = np.random.choice(last_names)
            
            prob = float(0.85 if row["Churn"] == "Yes" else 0.15)
            risk = "CRITICAL" if prob >= 0.75 else "HIGH" if prob >= 0.50 else "MEDIUM" if prob >= 0.25 else "LOW"
            
            rec = "Offer 12-Month Annual Lock-in Discount (20% Off)" if risk in ["CRITICAL", "HIGH"] else "Maintain Regular Engagement"
            
            c = Customer(
                customer_id=row["customerID"],
                name=f"{fname} {lname}",
                gender=row["gender"],
                senior_citizen=int(row["SeniorCitizen"]),
                partner=row["Partner"],
                dependents=row["Dependents"],
                tenure=int(row["tenure"]),
                phone_service=row["PhoneService"],
                multiple_lines=row["MultipleLines"],
                internet_service=row["InternetService"],
                online_security=row["OnlineSecurity"],
                online_backup=row["OnlineBackup"],
                device_protection=row["DeviceProtection"],
                tech_support=row["TechSupport"],
                streaming_tv=row["StreamingTV"],
                streaming_movies=row["StreamingMovies"],
                contract=row["Contract"],
                paperless_billing=row["PaperlessBilling"],
                payment_method=row["PaymentMethod"],
                monthly_charges=float(row["MonthlyCharges"]),
                total_charges=float(row["TotalCharges"]),
                support_tickets=int(row["support_tickets"]),
                usage_frequency=row["usage_frequency"],
                churn=1 if row["Churn"] == "Yes" else 0,
                churn_probability=prob,
                risk_level=risk,
                recommended_action=rec
            )
            db.add(c)
            
        db.commit()
        print("Customer database seeded successfully.")
        
    # Auto-train initial model if no model saved yet
    model_file = os.path.join(settings.MODEL_STORAGE_DIR, "best_churn_model.joblib")
    if not os.path.exists(model_file):
        print("Training initial Machine Learning models...")
        try:
            train_all_models(df)
            print("Initial ML models trained and serialized successfully.")
        except Exception as e:
            print(f"Error training initial ML model: {e}")
