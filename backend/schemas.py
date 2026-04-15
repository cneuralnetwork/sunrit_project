from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    ADMIN = "admin"
    MANAGER = "manager"
    DEALER = "dealer"
    SUPPLIER = "supplier"


class OrderStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class QuotationStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class UserCreate(BaseModel):
    username: str
    password: str
    role: UserRole
    name: str
    contact: Optional[str] = None


class UserResponse(BaseModel):
    id: int
    username: str
    role: UserRole
    name: str
    contact: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    stock: int = 0


class ProductResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    price: float
    stock: int
    created_at: datetime

    class Config:
        from_attributes = True


class RawMaterialCreate(BaseModel):
    name: str
    quantity: int
    unit: Optional[str] = None


class RawMaterialResponse(BaseModel):
    id: int
    name: str
    quantity: int
    unit: Optional[str]
    updated_at: datetime

    class Config:
        from_attributes = True


class OrderCreate(BaseModel):
    product_id: int
    quantity: int


class OrderResponse(BaseModel):
    id: int
    order_id: str
    dealer_id: int
    product_id: int
    quantity: int
    total_amount: float
    status: OrderStatus
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class BillResponse(BaseModel):
    id: int
    bill_id: str
    order_id: int
    dealer_id: int
    amount: float
    created_at: datetime

    class Config:
        from_attributes = True


class SupplierCreate(BaseModel):
    supplier_id: str
    name: str
    contact: Optional[str] = None


class SupplierResponse(BaseModel):
    id: int
    supplier_id: str
    name: str
    contact: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class QuotationCreate(BaseModel):
    material_name: str
    quantity: int
    price: float


class QuotationResponse(BaseModel):
    id: int
    quotation_id: str
    supplier_id: int
    material_name: str
    quantity: int
    price: float
    status: QuotationStatus
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


class LoginRequest(BaseModel):
    username: str
    password: str
