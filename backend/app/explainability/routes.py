from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.security import get_current_user
from app.customers.models import Customer
from app.ml.explain import get_shap_explanation

router = APIRouter(prefix="/explanation", tags=["Explainable AI (SHAP)"])

@router.get("/{customer_id}")
def get_customer_explanation(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    customer = db.query(Customer).filter(Customer.customer_id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
        
    cust_dict = {
        "customer_id": customer.customer_id,
        "tenure": customer.tenure,
        "monthly_charges": customer.monthly_charges,
        "total_charges": customer.total_charges,
        "contract": customer.contract,
        "internet_service": customer.internet_service,
        "payment_method": customer.payment_method,
        "support_tickets": customer.support_tickets,
        "tech_support": customer.tech_support,
        "online_security": customer.online_security,
        "gender": customer.gender,
        "senior_citizen": customer.senior_citizen
    }
    
    explanation = get_shap_explanation(cust_dict)
    return {
        "customer_id": customer.customer_id,
        "customer_name": customer.name,
        "churn_probability": customer.churn_probability,
        "risk_level": customer.risk_level,
        "explanation": explanation
    }

@router.post("/realtime")
def get_realtime_explanation(
    payload: dict,
    current_user = Depends(get_current_user)
):
    explanation = get_shap_explanation(payload)
    return explanation
