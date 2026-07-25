from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class CustomerBase(BaseModel):
    customer_id: str
    name: Optional[str] = None
    gender: Optional[str] = "Female"
    senior_citizen: Optional[int] = 0
    partner: Optional[str] = "No"
    dependents: Optional[str] = "No"
    tenure: Optional[int] = 12
    phone_service: Optional[str] = "Yes"
    multiple_lines: Optional[str] = "No"
    internet_service: Optional[str] = "Fiber optic"
    online_security: Optional[str] = "No"
    online_backup: Optional[str] = "No"
    device_protection: Optional[str] = "No"
    tech_support: Optional[str] = "No"
    streaming_tv: Optional[str] = "No"
    streaming_movies: Optional[str] = "No"
    contract: Optional[str] = "Month-to-month"
    paperless_billing: Optional[str] = "Yes"
    payment_method: Optional[str] = "Electronic check"
    monthly_charges: Optional[float] = 70.0
    total_charges: Optional[float] = 840.0
    support_tickets: Optional[int] = 1
    usage_frequency: Optional[str] = "Medium"

class CustomerCreate(CustomerBase):
    pass

class CustomerResponse(CustomerBase):
    id: int
    churn: int
    churn_probability: float
    risk_level: str
    recommended_action: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class CustomerPaginatedResponse(BaseModel):
    total: int
    page: int
    size: int
    pages: int
    items: List[CustomerResponse]
