from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, asc
from typing import Optional
from app.database import get_db
from app.customers.models import Customer
from app.customers.schemas import CustomerResponse, CustomerPaginatedResponse, CustomerCreate
from app.auth.security import get_current_user
from app.ml.predict import predict_single_customer
from app.utils.recommendations import generate_retention_recommendation

router = APIRouter(prefix="/customers", tags=["Customer Risk Management"])

@router.get("", response_model=CustomerPaginatedResponse)
def list_customers(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    risk_level: Optional[str] = None,
    contract: Optional[str] = None,
    sort_by: Optional[str] = "churn_probability",
    order: Optional[str] = "desc",
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    query = db.query(Customer)
    
    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            or_(
                Customer.customer_id.ilike(search_pattern),
                Customer.name.ilike(search_pattern)
            )
        )
        
    if risk_level and risk_level != "ALL":
        query = query.filter(Customer.risk_level == risk_level)
        
    if contract and contract != "ALL":
        query = query.filter(Customer.contract == contract)
        
    sort_column = getattr(Customer, sort_by, Customer.churn_probability)
    if order == "desc":
        query = query.order_by(desc(sort_column))
    else:
        query = query.order_by(asc(sort_column))
        
    total = query.count()
    pages = (total + size - 1) // size
    items = query.offset((page - 1) * size).limit(size).all()
    
    return CustomerPaginatedResponse(
        total=total,
        page=page,
        size=size,
        pages=pages,
        items=items
    )

@router.get("/{customer_id}", response_model=CustomerResponse)
def get_customer_details(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    customer = db.query(Customer).filter(
        or_(Customer.customer_id == customer_id, Customer.id == (int(customer_id) if customer_id.isdigit() else -1))
    ).first()
    
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
        
    return customer
