from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine
from . import models

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="ERP API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],  # Angular dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "ERP API is running"}

from .routers import products, customers, sales, accounting

app.include_router(products.router)
app.include_router(customers.router)
app.include_router(sales.router)
app.include_router(accounting.router)