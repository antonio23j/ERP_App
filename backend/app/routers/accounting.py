from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from ..database import get_db
from .. import models
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ExpenseCreate(BaseModel):
    category: str
    description: str = ""
    amount: float
    date: Optional[datetime] = None

class ExpenseUpdate(BaseModel):
    category: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[float] = None
    date: Optional[datetime] = None

class AccountingSummary(BaseModel):
    total_income: float
    total_expenses: float
    net_profit: float

router = APIRouter(prefix="/accounting", tags=["accounting"])

@router.get("/summary")
def get_accounting_summary(db: Session = Depends(get_db)):
    # Total income from sales
    total_income = db.query(models.Sale.total_amount).all()
    total_income = sum(income[0] for income in total_income) if total_income else 0

    # Total expenses
    total_expenses = db.query(models.Expense.amount).all()
    total_expenses = sum(expense[0] for expense in total_expenses) if total_expenses else 0

    net_profit = total_income - total_expenses

    return AccountingSummary(
        total_income=total_income,
        total_expenses=total_expenses,
        net_profit=net_profit
    )

@router.get("/income")
def get_income(db: Session = Depends(get_db)):
    sales = db.query(models.Sale).options(
        joinedload(models.Sale.customer),
        joinedload(models.Sale.items).joinedload(models.SaleItem.product)
    ).offset(0).limit(100).all()
    return sales

@router.get("/expenses")
def get_expenses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    expenses = db.query(models.Expense).offset(skip).limit(limit).all()
    return expenses

@router.post("/expenses")
def create_expense(expense: ExpenseCreate, db: Session = Depends(get_db)):
    db_expense = models.Expense(**expense.dict())
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    return db_expense

@router.put("/expenses/{expense_id}")
def update_expense(expense_id: int, expense_update: ExpenseUpdate, db: Session = Depends(get_db)):
    expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    for key, value in expense_update.dict(exclude_unset=True).items():
        setattr(expense, key, value)
    db.commit()
    db.refresh(expense)
    return expense

@router.delete("/expenses/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    db.delete(expense)
    db.commit()
    return {"message": "Expense deleted"}