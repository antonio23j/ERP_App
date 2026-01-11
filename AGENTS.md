# AGENTS.md - Development Guidelines for ERP Application

This file provides comprehensive guidelines for agentic coding assistants working on this FastAPI + Angular ERP application.

## Project Overview

This is a full-stack ERP (Enterprise Resource Planning) application with:
- **Backend**: Python FastAPI with SQLAlchemy ORM and SQLite database
- **Frontend**: Angular 17 with TypeScript and standalone components

## Build/Lint/Test Commands

### Backend (Python/FastAPI)

**Development Server:**
```bash
cd backend
source venv/bin/activate  # Linux/Mac
# or venv\Scripts\activate  # Windows
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Install Dependencies:**
```bash
cd backend
pip install -r requirements.txt
```

**Database Operations:**
```bash
# Create/reset database
cd backend
python -c "from app.database import engine; from app import models; models.Base.metadata.create_all(bind=engine)"

# Run Alembic migrations (if configured)
alembic upgrade head
```

**Testing:** No test framework currently configured. Use pytest for unit tests:
```bash
cd backend
pip install pytest httpx
pytest tests/ -v
```

**Single Test Execution:**
```bash
# Run specific test file
pytest tests/test_products.py -v

# Run specific test function
pytest tests/test_products.py::test_create_product -v

# With coverage
pytest --cov=app --cov-report=html
```

### Frontend (Angular/TypeScript)

**Development Server:**
```bash
cd frontend
ng serve --host 0.0.0.0 --port 4200
```

**Install Dependencies:**
```bash
cd frontend
npm install
```

**Build:**
```bash
cd frontend
ng build --configuration production
```

**Testing:**
```bash
cd frontend
ng test --watch=false --browsers=ChromeHeadless
```

**Single Test Execution:**
```bash
# Run specific test file
ng test --include="**/products.component.spec.ts"

# Run tests in watch mode for development
ng test
```

**Linting (when configured):**
```bash
ng lint
```

## Code Style Guidelines

### Python Backend

**Imports:**
- Standard library imports first
- Third-party imports second
- Local imports last
- Use absolute imports within the app package
- Group imports with blank lines between groups

```python
import datetime
from typing import Optional, List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models
```

**Naming Conventions:**
- Classes: `PascalCase` (e.g., `ProductCreate`, `CustomerService`)
- Functions/methods: `snake_case` (e.g., `get_products`, `create_customer`)
- Variables: `snake_case` (e.g., `customer_id`, `total_amount`)
- Constants: `UPPER_SNAKE_CASE` (e.g., `DEFAULT_LIMIT = 100`)

**SQLAlchemy Models:**
- Use singular table names
- Include `id` as primary key with `index=True`
- Use `server_default=func.now()` for timestamps
- Define relationships explicitly
- Use descriptive column names

**FastAPI Patterns:**
- Use Pydantic models for request/response validation
- Use dependency injection for database sessions
- Return appropriate HTTP status codes
- Use descriptive error messages
- Group related endpoints in routers

**Error Handling:**
- Use `HTTPException` for API errors
- Include appropriate status codes and detail messages
- Validate input data with Pydantic
- Handle database errors gracefully

### TypeScript/Angular Frontend

**Imports:**
- Angular imports first
- Third-party imports second
- Local imports last
- Use absolute paths within the app
- Group imports by type

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';

import { ProductsService, Product } from '../products.service';
```

**Naming Conventions:**
- Classes: `PascalCase` (e.g., `ProductsComponent`, `CustomerService`)
- Interfaces: `PascalCase` (e.g., `Product`, `CustomerCreate`)
- Methods/Properties: `camelCase` (e.g., `getProducts()`, `customerName`)
- Constants: `camelCase` or `UPPER_SNAKE_CASE` for global constants

**Component Structure:**
- Use standalone components with explicit imports
- Implement `OnInit` interface when needed
- Use proper TypeScript typing
- Follow Angular lifecycle hooks
- Separate business logic into services

**Service Patterns:**
- Use dependency injection
- Return Observables for async operations
- Use proper TypeScript interfaces for data models
- Handle HTTP errors appropriately
- Use descriptive method names

**TypeScript Configuration:**
- Strict mode enabled (`"strict": true`)
- No implicit returns (`"noImplicitReturns": true`)
- Template type checking enabled
- Use ES2022 features
- Explicit types required for class fields

**Error Handling:**
- Subscribe to observables with proper error handling
- Use Angular's HttpClient error interceptors
- Display user-friendly error messages
- Log errors appropriately for debugging

## File Organization

### Backend Structure
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py           # FastAPI app instance
│   ├── database.py       # SQLAlchemy engine/session
│   ├── models.py         # SQLAlchemy models
│   └── routers/          # API endpoints
│       ├── products.py
│       ├── customers.py
│       ├── sales.py
│       └── accounting.py
├── requirements.txt
├── venv/                 # Virtual environment
└── erp.db               # SQLite database
```

### Frontend Structure
```
frontend/
├── src/
│   ├── app/
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   ├── app.routes.ts
│   │   ├── *.service.ts      # API services
│   │   └── */                # Feature modules
│   │       ├── *.component.ts
│   │       ├── *.component.html
│   │       └── *.component.css
│   ├── styles.css
│   └── index.html
├── angular.json
├── package.json
├── tsconfig.json
└── tsconfig.spec.json
```

## Development Workflow

1. **Backend Changes:**
   - Activate virtual environment
   - Make code changes
   - Restart development server
   - Test API endpoints via `/docs`

2. **Frontend Changes:**
   - Make code changes
   - Angular dev server auto-reloads
   - Test UI interactions

3. **Database Changes:**
   - Modify models in `models.py`
   - Recreate database or run migrations
   - Update API endpoints and frontend services

## Best Practices

### Backend
- Use async/await for database operations when possible
- Validate all input data
- Use descriptive commit messages
- Keep business logic in services/models, not routes
- Document API endpoints with docstrings

### Frontend
- Use reactive forms for complex forms
- Implement proper loading states
- Handle subscription cleanup in ngOnDestroy
- Use Angular signals for reactive state (Angular 17+)
- Follow component communication patterns

### General
- Write descriptive commit messages
- Test changes before committing
- Follow RESTful API conventions
- Use meaningful variable and function names
- Keep components small and focused

## Security Considerations

- Validate all user inputs
- Use parameterized queries (SQLAlchemy handles this)
- Implement proper CORS settings
- Avoid logging sensitive information
- Use HTTPS in production
- Implement authentication/authorization if needed

## Performance Tips

- Use pagination for large data sets
- Implement proper database indexing
- Minimize HTTP requests
- Use lazy loading for Angular routes
- Cache frequently accessed data
- Optimize Angular change detection

## No External Rules Found

No Cursor rules (.cursor/rules/) or Copilot instructions (.github/copilot-instructions.md) were found in this repository. The guidelines above are derived from the existing codebase analysis.</content>
<parameter name="filePath">AGENTS.md