# RetainAI: AI Customer Churn Prediction & Retention Intelligence Platform

[![Python](https://img.shields.io/badge/Python-3.11-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.0-61DAFB.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6.svg)](https://www.typescriptlang.org/)
[![XGBoost](https://img.shields.io/badge/XGBoost-1.7+-FF6F00.svg)](https://xgboost.readthedocs.io/)
[![SHAP](https://img.shields.io/badge/SHAP-Explainable_AI-10B981.svg)](https://shap.readthedocs.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg)](https://www.docker.com/)

A portfolio-grade, end-to-end **AI Customer Churn Prediction & Prescriptive Retention Intelligence System** built with Python FastAPI, XGBoost, SHAP Explainable AI, and a modern Stripe/Linear-inspired React + TypeScript dashboard.

---

## 🌟 Key Features

1. **JWT Authentication & RBAC**: Role-based access control distinguishing `Admin` (dataset uploads, AutoML retraining) and `Analyst` (analytics, real-time predictions, reports).
2. **Dataset Management**: Drag-and-drop CSV uploader with automated schema validation, missing value imputation, and class distribution profiling.
3. **Automated ML Pipeline (AutoML)**: Parallel model training and multi-metric benchmarking across **XGBoost**, **Random Forest**, **Gradient Boosting**, and **Logistic Regression** (Accuracy, Precision, Recall, F1 Score, ROC-AUC).
4. **Real-time Churn Prediction Studio**: Interactive attribute simulation studio with probability meters, risk classification (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`), and prediction confidence scoring.
5. **SHAP Explainable AI**: Feature attribution waterfall charts displaying exact positive drivers (pushing churn risk up) and protective factors (lowering churn risk).
6. **Prescriptive Retention Recommendation Engine**: Rule-based retention playbook generator mapping risk factors to targeted customer actions with estimated ROI & retention boost metrics.
7. **Executive Command Center & Risk Table**: Interactive Recharts dashboards, global revenue at risk ($), searchable customer tables, risk filtering, and quick drill-down inspection drawers.
8. **Automated PDF & CSV Report Generator**: Downloadable executive PDF summaries (built via ReportLab) and raw CSV exports.

---

## 🏗️ Architecture Overview

```
                          ┌──────────────────────────┐
                          │   React + TypeScript     │
                          │   (Vite + Tailwind CSS)  │
                          └─────────────┬────────────┘
                                        │ REST API (JWT)
                                        ▼
                          ┌──────────────────────────┐
                          │     Python FastAPI       │
                          └─────────────┬────────────┘
                                        │
             ┌──────────────────────────┼──────────────────────────┐
             ▼                          ▼                          ▼
   ┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐
   │  Scikit-Learn &  │       │  SHAP Tree &     │       │   SQLAlchemy &   │
   │  XGBoost Models  │       │  Linear Explainer│       │   SQLite/Postgres│
   └──────────────────┘       └──────────────────┘       └──────────────────┘
```

---

## ⚡ Quick Start & Local Running Guide

### Option 1: Running with Docker Compose (Recommended)

```bash
docker-compose up --build
```
- **Frontend Dashboard**: `http://localhost`
- **FastAPI API & OpenAPI Docs**: `http://localhost:8000/api/v1/docs`

---

### Option 2: Running Locally Without Docker

#### 1. Backend Setup (FastAPI & ML Pipeline)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Start FastAPI server (Auto-seeds database and trains initial model on startup)
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### 2. Frontend Setup (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open your browser at `http://localhost:3000`.

---

## 🔐 Default Demo Login Credentials

- **Admin Account**:
  - Email: `admin@retain.ai`
  - Password: `AdminPass123!`
- **Analyst Account**:
  - Email: `analyst@retain.ai`
  - Password: `AnalystPass123!`

---

## 🧪 Running Automated Test Suite

```bash
cd backend
pytest tests/ -v
```

---

## 📁 Repository Structure

```
.
├── backend/
│   ├── app/
│   │   ├── auth/          # JWT auth & security
│   │   ├── customers/     # Customer database models & schemas
│   │   ├── ml/            # Training, Preprocessing, Predict, SHAP explain, Registry
│   │   ├── analytics/     # Dashboard KPIs & trend aggregations
│   │   ├── reports/       # ReportLab PDF & CSV generators
│   │   └── utils/         # Seed data & retention rules engine
│   ├── tests/             # Pytest API integration tests
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/           # Axios REST client with JWT interceptor
│   │   ├── components/    # Reusable RiskMeter, SHAP Waterfall, RetentionCard, Navbar, Sidebar
│   │   ├── context/       # Auth & Dark/Light Theme contexts
│   │   ├── pages/         # Landing, Login, Dashboard, Customers, Predictor, Training, Reports
│   │   └── types/         # TypeScript interfaces
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── README.md
```

---

## 📄 License
MIT License - Built for portfolio & production demonstration purposes.
