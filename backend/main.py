from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
import uuid
import secrets
import bcrypt

from database import get_db, init_db
from models import (
    User,
    Product,
    RawMaterial,
    Order,
    Bill,
    Supplier,
    Quotation,
    UserRole,
    OrderStatus,
    QuotationStatus,
)
from schemas import (
    UserCreate,
    UserResponse,
    ProductCreate,
    ProductResponse,
    RawMaterialCreate,
    RawMaterialResponse,
    OrderCreate,
    OrderResponse,
    BillResponse,
    SupplierCreate,
    SupplierResponse,
    QuotationCreate,
    QuotationResponse,
    Token,
    LoginRequest,
    UserRole as SchemaUserRole,
)

app = FastAPI(title="SunRIT API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def verify_password(plain_password, hashed_password):
    return bcrypt.checkpw(plain_password.encode(), hashed_password.encode())


def get_password_hash(password):
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def create_token():
    return secrets.token_urlsafe(32)


@app.on_event("startup")
def startup_event():
    init_db()
    db = next(get_db())
    if not db.query(User).first():
        # Admin accounts
        admin = User(
            username="admin",
            password=get_password_hash("admin123"),
            role=UserRole.ADMIN,
            name="Admin",
            contact="1234567890",
        )
        manager = User(
            username="manager",
            password=get_password_hash("manager123"),
            role=UserRole.MANAGER,
            name="Manager",
            contact="1234567891",
        )

        # Dealer accounts
        dealer1 = User(
            username="dealer1",
            password=get_password_hash("dealer123"),
            role=UserRole.DEALER,
            name="John Dealer",
            contact="9876543210",
        )
        dealer2 = User(
            username="dealer2",
            password=get_password_hash("dealer123"),
            role=UserRole.DEALER,
            name="Sarah Dealer",
            contact="9876543211",
        )
        dealer3 = User(
            username="dealer3",
            password=get_password_hash("dealer123"),
            role=UserRole.DEALER,
            name="Mike Dealer",
            contact="9876543212",
        )

        # Supplier accounts
        supplier1 = User(
            username="supplier1",
            password=get_password_hash("supplier123"),
            role=UserRole.SUPPLIER,
            name="Bob Supplier",
            contact="5551234567",
        )
        supplier2 = User(
            username="supplier2",
            password=get_password_hash("supplier123"),
            role=UserRole.SUPPLIER,
            name="Alice Supplier",
            contact="5551234568",
        )

        db.add_all([admin, manager, dealer1, dealer2, dealer3, supplier1, supplier2])
        db.commit()

        products = [
            Product(
                name="Widget A",
                description="High quality widget",
                price=10.0,
                stock=100,
            ),
            Product(
                name="Widget B", description="Standard widget", price=15.0, stock=50
            ),
            Product(
                name="Gadget X", description="Premium gadget", price=25.0, stock=30
            ),
            Product(name="Gadget Y", description="Basic gadget", price=20.0, stock=75),
            Product(
                name="Tool Z", description="Professional tool", price=35.0, stock=20
            ),
        ]
        for p in products:
            db.add(p)

        materials = [
            RawMaterial(name="Steel", quantity=500, unit="kg"),
            RawMaterial(name="Plastic", quantity=1000, unit="kg"),
            RawMaterial(name="Copper", quantity=200, unit="kg"),
            RawMaterial(name="Aluminum", quantity=300, unit="kg"),
        ]
        for m in materials:
            db.add(m)

        # Add suppliers to Supplier table
        suppliers = [
            Supplier(supplier_id="SUP001", name="Acme Supplies", contact="1112223333"),
            Supplier(
                supplier_id="SUP002", name="Global Materials", contact="4445556666"
            ),
            Supplier(supplier_id="SUP003", name="Prime Parts Co", contact="7778889999"),
        ]
        for s in suppliers:
            db.add(s)

        db.commit()


@app.post("/api/auth/register", response_model=Token)
def register(user: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.username == user.username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already exists")

    db_user = User(
        username=user.username,
        password=get_password_hash(user.password),
        role=UserRole(user.role.value),
        name=user.name,
        contact=user.contact,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    return Token(
        access_token=create_token(),
        token_type="bearer",
        user=UserResponse.model_validate(db_user),
    )


@app.post("/api/auth/login", response_model=Token)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == request.username).first()
    if not user or not verify_password(request.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    return Token(
        access_token=create_token(),
        token_type="bearer",
        user=UserResponse.model_validate(user),
    )


@app.get("/api/users", response_model=List[UserResponse])
def get_users(db: Session = Depends(get_db)):
    return db.query(User).filter(User.role == UserRole.DEALER).all()


@app.post("/api/dealers", response_model=UserResponse)
def create_dealer(user: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.username == user.username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Dealer ID already exists")

    db_user = User(
        username=user.username,
        password=get_password_hash(user.password),
        role=UserRole.DEALER,
        name=user.name,
        contact=user.contact,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


@app.get("/api/products", response_model=List[ProductResponse])
def get_products(db: Session = Depends(get_db)):
    return db.query(Product).all()


@app.post("/api/products", response_model=ProductResponse)
def create_product(product: ProductCreate, db: Session = Depends(get_db)):
    db_product = Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


@app.put("/api/products/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int, product: ProductCreate, db: Session = Depends(get_db)
):
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")

    db_product.name = product.name
    db_product.description = product.description
    db_product.price = product.price
    db_product.stock = product.stock
    db.commit()
    db.refresh(db_product)
    return db_product


@app.delete("/api/products/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")

    db.delete(db_product)
    db.commit()
    return {"message": "Product deleted"}


@app.post("/api/orders", response_model=OrderResponse)
def create_order(order: OrderCreate, db: Session = Depends(get_db), user_id: int = 1):
    product = db.query(Product).filter(Product.id == order.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if product.stock < order.quantity:
        raise HTTPException(status_code=400, detail="Insufficient product stock")

    order_id = f"ORD-{uuid.uuid4().hex[:8].upper()}"
    total_amount = product.price * order.quantity

    db_order = Order(
        order_id=order_id,
        dealer_id=user_id,
        product_id=order.product_id,
        quantity=order.quantity,
        total_amount=total_amount,
        status=OrderStatus.PENDING,
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    return db_order


@app.get("/api/orders", response_model=List[OrderResponse])
def get_orders(
    db: Session = Depends(get_db), user_id: int = None, status_filter: str = None
):
    query = db.query(Order)
    if user_id:
        query = query.filter(Order.dealer_id == user_id)
    if status_filter:
        query = query.filter(Order.status == OrderStatus(status_filter))
    return query.all()


@app.get("/api/orders/pending", response_model=List[OrderResponse])
def get_pending_orders(db: Session = Depends(get_db)):
    return db.query(Order).filter(Order.status == OrderStatus.PENDING).all()


@app.put("/api/orders/{order_id}/approve", response_model=OrderResponse)
def approve_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status != OrderStatus.PENDING:
        raise HTTPException(status_code=400, detail="Order already processed")

    product = db.query(Product).filter(Product.id == order.product_id).first()
    product.stock -= order.quantity

    order.status = OrderStatus.APPROVED
    order.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(order)
    return order


@app.get("/api/bills", response_model=List[BillResponse])
def get_bills(db: Session = Depends(get_db), dealer_id: int = None):
    query = db.query(Bill)
    if dealer_id:
        query = query.filter(Bill.dealer_id == dealer_id)
    return query.all()


@app.post("/api/bills", response_model=BillResponse)
def generate_bill(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status != OrderStatus.APPROVED:
        raise HTTPException(status_code=400, detail="Order not approved")

    existing_bill = db.query(Bill).filter(Bill.order_id == order_id).first()
    if existing_bill:
        raise HTTPException(status_code=400, detail="Bill already generated")

    bill_id = f"BILL-{uuid.uuid4().hex[:8].upper()}"
    bill = Bill(
        bill_id=bill_id,
        order_id=order_id,
        dealer_id=order.dealer_id,
        amount=order.total_amount,
    )
    db.add(bill)
    db.commit()
    db.refresh(bill)
    return bill


@app.get("/api/raw-materials", response_model=List[RawMaterialResponse])
def get_raw_materials(db: Session = Depends(get_db)):
    return db.query(RawMaterial).all()


@app.post("/api/raw-materials", response_model=RawMaterialResponse)
def create_raw_material(material: RawMaterialCreate, db: Session = Depends(get_db)):
    existing = db.query(RawMaterial).filter(RawMaterial.name == material.name).first()
    if existing:
        existing.quantity = material.quantity
        db.commit()
        db.refresh(existing)
        return existing

    db_material = RawMaterial(**material.model_dump())
    db.add(db_material)
    db.commit()
    db.refresh(db_material)
    return db_material


@app.put("/api/raw-materials/{material_id}", response_model=RawMaterialResponse)
def update_raw_material(
    material_id: int, material: RawMaterialCreate, db: Session = Depends(get_db)
):
    db_material = db.query(RawMaterial).filter(RawMaterial.id == material_id).first()
    if not db_material:
        raise HTTPException(status_code=404, detail="Material not found")

    db_material.name = material.name
    db_material.quantity = material.quantity
    db_material.unit = material.unit
    db.commit()
    db.refresh(db_material)
    return db_material


@app.get("/api/suppliers", response_model=List[SupplierResponse])
def get_suppliers(db: Session = Depends(get_db)):
    return db.query(Supplier).all()


@app.post("/api/suppliers", response_model=SupplierResponse)
def create_supplier(supplier: SupplierCreate, db: Session = Depends(get_db)):
    existing = (
        db.query(Supplier).filter(Supplier.supplier_id == supplier.supplier_id).first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="Supplier ID already exists")

    db_supplier = Supplier(**supplier.model_dump())
    db.add(db_supplier)
    db.commit()
    db.refresh(db_supplier)
    return db_supplier


@app.get("/api/quotations", response_model=List[QuotationResponse])
def get_quotations(
    db: Session = Depends(get_db), supplier_id: int = None, status_filter: str = None
):
    query = db.query(Quotation)
    if supplier_id:
        query = query.filter(Quotation.supplier_id == supplier_id)
    if status_filter:
        query = query.filter(Quotation.status == QuotationStatus(status_filter))
    return query.all()


@app.get("/api/quotations/pending", response_model=List[QuotationResponse])
def get_pending_quotations(db: Session = Depends(get_db)):
    return db.query(Quotation).filter(Quotation.status == QuotationStatus.PENDING).all()


@app.post("/api/quotations", response_model=QuotationResponse)
def create_quotation(
    quotation: QuotationCreate, db: Session = Depends(get_db), supplier_id: int = 1
):
    quotation_id = f"QUOT-{uuid.uuid4().hex[:8].upper()}"
    db_quotation = Quotation(
        quotation_id=quotation_id,
        supplier_id=supplier_id,
        material_name=quotation.material_name,
        quantity=quotation.quantity,
        price=quotation.price,
        status=QuotationStatus.PENDING,
    )
    db.add(db_quotation)
    db.commit()
    db.refresh(db_quotation)
    return db_quotation


@app.put("/api/quotations/{quotation_id}/approve", response_model=QuotationResponse)
def approve_quotation(quotation_id: int, db: Session = Depends(get_db)):
    quotation = db.query(Quotation).filter(Quotation.id == quotation_id).first()
    if not quotation:
        raise HTTPException(status_code=404, detail="Quotation not found")

    quotation.status = QuotationStatus.APPROVED
    db.commit()
    db.refresh(quotation)
    return quotation


@app.get("/api/reports/orders")
def get_order_report(db: Session = Depends(get_db)):
    orders = db.query(Order).all()
    return {
        "total_orders": len(orders),
        "pending": len([o for o in orders if o.status == OrderStatus.PENDING]),
        "approved": len([o for o in orders if o.status == OrderStatus.APPROVED]),
        "rejected": len([o for o in orders if o.status == OrderStatus.REJECTED]),
        "orders": orders,
    }


@app.get("/api/reports/bills")
def get_bill_report(db: Session = Depends(get_db)):
    bills = db.query(Bill).all()
    total_amount = sum(b.amount for b in bills)
    return {"total_bills": len(bills), "total_amount": total_amount, "bills": bills}


@app.get("/api/reports/inventory")
def get_inventory_report(db: Session = Depends(get_db)):
    products = db.query(Product).all()
    materials = db.query(RawMaterial).all()
    return {"products": products, "raw_materials": materials}
