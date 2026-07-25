import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, LabelEncoder
import joblib
import os

FEATURE_COLUMNS = [
    'tenure', 'MonthlyCharges', 'TotalCharges', 'SeniorCitizen', 'support_tickets',
    'gender_Male', 'Partner_Yes', 'Dependents_Yes', 'PhoneService_Yes',
    'MultipleLines_No phone service', 'MultipleLines_Yes',
    'InternetService_Fiber optic', 'InternetService_No',
    'OnlineSecurity_No internet service', 'OnlineSecurity_Yes',
    'OnlineBackup_No internet service', 'OnlineBackup_Yes',
    'DeviceProtection_No internet service', 'DeviceProtection_Yes',
    'TechSupport_No internet service', 'TechSupport_Yes',
    'StreamingTV_No internet service', 'StreamingTV_Yes',
    'StreamingMovies_No internet service', 'StreamingMovies_Yes',
    'Contract_One year', 'Contract_Two year',
    'PaperlessBilling_Yes',
    'PaymentMethod_Credit card (automatic)',
    'PaymentMethod_Electronic check',
    'PaymentMethod_Mailed check'
]

def clean_churn_dataset(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    
    # Handle TotalCharges if present as string
    if 'TotalCharges' in df.columns:
        df['TotalCharges'] = pd.to_numeric(df['TotalCharges'].astype(str).str.strip(), errors='coerce')
        df['TotalCharges'] = df['TotalCharges'].fillna(df['MonthlyCharges'] * df['tenure'])
    
    if 'support_tickets' not in df.columns:
        df['support_tickets'] = np.random.randint(0, 5, size=len(df))
        
    if 'usage_frequency' not in df.columns:
        df['usage_frequency'] = np.random.choice(['Low', 'Medium', 'High'], size=len(df))
        
    return df

def preprocess_features(df: pd.DataFrame, is_training: bool = False, scaler=None):
    df_clean = clean_churn_dataset(df)
    
    # Map target if Churn column exists
    y = None
    if 'Churn' in df_clean.columns:
        y_val = df_clean['Churn']
        if y_val.dtype == object:
            y = (y_val.astype(str).str.strip().str.lower() == 'yes').astype(int).values
        else:
            y = y_val.astype(int).values
            
    # List of categorical features to dummy encode
    cat_cols = ['gender', 'Partner', 'Dependents', 'PhoneService', 'MultipleLines',
                'InternetService', 'OnlineSecurity', 'OnlineBackup', 'DeviceProtection',
                'TechSupport', 'StreamingTV', 'StreamingMovies', 'Contract',
                'PaperlessBilling', 'PaymentMethod']
    
    # Filter only columns present in df
    present_cat_cols = [c for c in cat_cols if c in df_clean.columns]
    
    df_encoded = pd.get_dummies(df_clean, columns=present_cat_cols, drop_first=False)
    
    # Ensure all required FEATURE_COLUMNS exist
    for col in FEATURE_COLUMNS:
        if col not in df_encoded.columns:
            df_encoded[col] = 0
            
    X = df_encoded[FEATURE_COLUMNS].astype(float).fillna(0)
    
    if is_training:
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        return X_scaled, y, scaler, FEATURE_COLUMNS
    else:
        if scaler:
            X_scaled = scaler.transform(X)
            return X_scaled, FEATURE_COLUMNS
        return X.values, FEATURE_COLUMNS
