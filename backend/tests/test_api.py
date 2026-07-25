import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

def test_auth_flow():
    # Register test user
    user_payload = {
        "email": "test_user_fresh@example.com",
        "full_name": "Test Analyst",
        "password": "SecurePassword123!",
        "role": "Analyst"
    }
    response = client.post("/api/v1/auth/register", json=user_payload)
    if response.status_code == 400: # Already exists
        login_res = client.post("/api/v1/auth/login", json={
            "email": "test_user_fresh@example.com",
            "password": "SecurePassword123!"
        })
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]
    else:
        assert response.status_code == 201
        token = response.json()["access_token"]
        
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test me endpoint
    me_res = client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "test_user_fresh@example.com"
    
    # Test prediction endpoint
    pred_res = client.post("/api/v1/predict", headers=headers, json={
        "tenure": 3,
        "monthly_charges": 95.0,
        "contract": "Month-to-month",
        "support_tickets": 4
    })
    assert pred_res.status_code == 200
    data = pred_res.json()
    assert "prediction" in data
    assert "explanation" in data
    assert "retention_plan" in data
