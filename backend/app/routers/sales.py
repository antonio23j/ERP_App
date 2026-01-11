from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from ..database import get_db
from .. import models
from pydantic import BaseModel
from typing import List
from datetime import datetime

class SaleItemCreate(BaseModel):
    product_id: int
    quantity: int

class SaleCreate(BaseModel):
    customer_id: int
    items: List[SaleItemCreate]

class SaleResponse(BaseModel):
    id: int
    customer_id: int
    total_amount: float
    date: datetime
    customer: dict
    items: List[dict]

router = APIRouter(prefix="/sales", tags=["sales"])

@router.get("/")
def get_sales(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    sales = db.query(models.Sale).options(
        joinedload(models.Sale.customer),
        joinedload(models.Sale.items).joinedload(models.SaleItem.product)
    ).offset(skip).limit(limit).all()
    return sales

@router.get("/{sale_id}")
def get_sale(sale_id: int, db: Session = Depends(get_db)):
    sale = db.query(models.Sale).filter(models.Sale.id == sale_id).first()
    if not sale:
        raise HTTPException(status_code=404, detail="Sale not found")
    return sale

@router.post("/")
def create_sale(sale: SaleCreate, db: Session = Depends(get_db)):
    # Check if customer exists
    customer = db.query(models.Customer).filter(models.Customer.id == sale.customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    total_amount = 0
    sale_items = []

    # Check stock and calculate total
    for item in sale.items:
        product_query = db.query(models.Product).filter(models.Product.id == item.product_id)
        product = product_query.first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")

        # Check stock by getting the actual value
        stock_result = db.query(models.Product.stock_quantity).filter(models.Product.id == item.product_id).scalar()
        current_stock = stock_result if stock_result is not None else 0
        if current_stock < item.quantity:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for {product.name}")

        total_amount += product.price * item.quantity
        sale_items.append(models.SaleItem(
            product_id=item.product_id,
            quantity=item.quantity,
            unit_price=product.price
        ))

    # Create sale
    db_sale = models.Sale(customer_id=sale.customer_id, total_amount=total_amount)
    db.add(db_sale)
    db.commit()
    db.refresh(db_sale)

    # Add items to sale
    for item in sale_items:
        item.sale_id = db_sale.id
        db.add(item)

    # Update inventory
    for item in sale.items:
        # Get product and update stock
        product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
        if product:
            current_stock = product.stock_quantity
            db.query(models.Product).filter(models.Product.id == item.product_id).update({
                "stock_quantity": current_stock - item.quantity
            })
            db.add(models.InventoryLog(
                product_id=item.product_id,
                change_quantity=-item.quantity,
                reason="Sale"
            ))

    db.commit()

    # Reload sale with relationships
    sale_with_relations = db.query(models.Sale).options(
        joinedload(models.Sale.customer),
        joinedload(models.Sale.items).joinedload(models.SaleItem.product)
    ).filter(models.Sale.id == db_sale.id).first()

    return sale_with_relations

@router.delete("/{sale_id}")
def delete_sale(sale_id: int, db: Session = Depends(get_db)):
    sale = db.query(models.Sale).filter(models.Sale.id == sale_id).first()
    if not sale:
        raise HTTPException(status_code=404, detail="Sale not found")

    # Restore inventory
    for item in sale.items:
        product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
        if product:
            product.stock_quantity += item.quantity
            db.add(models.InventoryLog(
                product_id=item.product_id,
                change_quantity=item.quantity,
                reason="Sale cancellation"
            ))

    db.delete(sale)
    db.commit()
    return {"message": "Sale deleted and inventory restored"}