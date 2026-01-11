# Program ERP

A simple ERP application for school project built with Python FastAPI backend and Angular frontend.

## Features

- Product Management
- Customer Management
- Sales Management
- Inventory Tracking
- Accounting (Income/Expenses)
- Reports & Dashboard

## Setup

### Backend

1. cd backend
2. python -m venv venv
3. source venv/bin/activate (Linux/Mac) or venv\Scripts\activate (Windows)
4. pip install -r requirements.txt
5. uvicorn app.main:app --reload

### Frontend

1. cd frontend
2. npm install
3. ng serve

## API Docs

When backend is running, visit http://localhost:8000/docs for interactive API documentation.