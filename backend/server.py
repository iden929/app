from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Settings
SECRET_KEY = os.environ.get('SECRET_KEY', 'servismuca_secret_key_2024')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

# Admin credentials (hashed password for servisi11@S)
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD_HASH = bcrypt.hashpw("servisi11@S".encode(), bcrypt.gensalt()).decode()

# Create the main app
app = FastAPI(title="Servis Celularesh Muça API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

security = HTTPBearer()

# ================== MODELS ==================

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    username: str

class UserResponse(BaseModel):
    username: str
    role: str

# Daily Sales (Xhirot Ditore)
class DailySaleCreate(BaseModel):
    description: str
    category: str  # riparim, aksesor, pajisje_re
    amount: float
    notes: Optional[str] = None

class DailySale(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    description: str
    category: str
    amount: float
    notes: Optional[str] = None
    date: str = Field(default_factory=lambda: datetime.now(timezone.utc).strftime("%Y-%m-%d"))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Inventory
class InventoryItemCreate(BaseModel):
    name: str
    category: str
    quantity: int
    buy_price: float
    sell_price: float
    description: Optional[str] = None

class InventoryItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: str
    quantity: int
    buy_price: float
    sell_price: float
    description: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class InventoryItemUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    quantity: Optional[int] = None
    buy_price: Optional[float] = None
    sell_price: Optional[float] = None
    description: Optional[str] = None

# Customers
class CustomerCreate(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    notes: Optional[str] = None

class Customer(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    email: Optional[str] = None
    notes: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Repairs
class RepairCreate(BaseModel):
    customer_id: str
    device_type: str
    device_model: str
    problem_description: str
    estimated_cost: float
    status: str = "ne_pritje"  # ne_pritje, ne_progress, perfunduar, anuluar

class Repair(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_id: str
    customer_name: Optional[str] = None
    device_type: str
    device_model: str
    problem_description: str
    estimated_cost: float
    final_cost: Optional[float] = None
    status: str = "ne_pritje"
    notes: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class RepairUpdate(BaseModel):
    status: Optional[str] = None
    final_cost: Optional[float] = None
    notes: Optional[str] = None

# Stats
class DashboardStats(BaseModel):
    total_sales_today: float
    total_sales_week: float
    total_sales_month: float
    active_repairs: int
    completed_repairs_month: int
    low_stock_items: int
    total_customers: int

# Services (Shërbimet - iCloud Bypass, FRP, etc.)
class ServiceCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float = 0.0
    warranty_months: int = 12
    is_active: bool = True

class Service(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    price: float = 0.0
    warranty_months: int = 12
    is_active: bool = True
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    warranty_months: Optional[int] = None
    is_active: Optional[bool] = None

# Warranty (Garancitë)
class WarrantyCreate(BaseModel):
    customer_name: str
    customer_phone: str
    device_type: str
    device_model: str
    imei: Optional[str] = None
    service_type: str  # icloud_bypass, frp_bypass, etc.
    price: float = 0.0
    warranty_months: int = 12
    notes: Optional[str] = None

class Warranty(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    warranty_number: str = Field(default_factory=lambda: f"GAR-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:6].upper()}")
    customer_name: str
    customer_phone: str
    device_type: str
    device_model: str
    imei: Optional[str] = None
    service_type: str
    price: float = 0.0
    warranty_months: int = 12
    start_date: str = Field(default_factory=lambda: datetime.now(timezone.utc).strftime("%Y-%m-%d"))
    end_date: str = ""
    notes: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# ================== AUTH HELPERS ==================

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Token i pavlefshëm")
        return {"username": username, "role": "admin"}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token ka skaduar")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token i pavlefshëm")

# ================== AUTH ROUTES ==================

@api_router.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    # Check admin credentials
    if request.username != ADMIN_USERNAME:
        raise HTTPException(status_code=401, detail="Kredencialet e gabuara")
    
    # Verify password
    if not bcrypt.checkpw(request.password.encode(), ADMIN_PASSWORD_HASH.encode()):
        raise HTTPException(status_code=401, detail="Kredencialet e gabuara")
    
    access_token = create_access_token({"sub": request.username})
    return LoginResponse(access_token=access_token, username=request.username)

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(username=current_user["username"], role=current_user["role"])

# ================== DAILY SALES ROUTES ==================

@api_router.post("/sales", response_model=DailySale)
async def create_sale(sale: DailySaleCreate, current_user: dict = Depends(get_current_user)):
    sale_obj = DailySale(**sale.model_dump())
    doc = sale_obj.model_dump()
    await db.daily_sales.insert_one(doc)
    return sale_obj

@api_router.get("/sales", response_model=List[DailySale])
async def get_sales(
    date: Optional[str] = None,
    category: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if date:
        query["date"] = date
    if category:
        query["category"] = category
    
    sales = await db.daily_sales.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return sales

@api_router.delete("/sales/{sale_id}")
async def delete_sale(sale_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.daily_sales.delete_one({"id": sale_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Shitja nuk u gjet")
    return {"message": "Shitja u fshi me sukses"}

# ================== INVENTORY ROUTES ==================

@api_router.post("/inventory", response_model=InventoryItem)
async def create_inventory_item(item: InventoryItemCreate, current_user: dict = Depends(get_current_user)):
    item_obj = InventoryItem(**item.model_dump())
    doc = item_obj.model_dump()
    await db.inventory.insert_one(doc)
    return item_obj

@api_router.get("/inventory", response_model=List[InventoryItem])
async def get_inventory(
    category: Optional[str] = None,
    low_stock: Optional[bool] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if category:
        query["category"] = category
    if low_stock:
        query["quantity"] = {"$lt": 5}
    
    items = await db.inventory.find(query, {"_id": 0}).sort("name", 1).to_list(1000)
    return items

@api_router.put("/inventory/{item_id}", response_model=InventoryItem)
async def update_inventory_item(
    item_id: str,
    update: InventoryItemUpdate,
    current_user: dict = Depends(get_current_user)
):
    update_data = {k: v for k, v in update.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.inventory.find_one_and_update(
        {"id": item_id},
        {"$set": update_data},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Produkti nuk u gjet")
    
    del result["_id"]
    return InventoryItem(**result)

@api_router.delete("/inventory/{item_id}")
async def delete_inventory_item(item_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.inventory.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Produkti nuk u gjet")
    return {"message": "Produkti u fshi me sukses"}

# ================== CUSTOMERS ROUTES ==================

@api_router.post("/customers", response_model=Customer)
async def create_customer(customer: CustomerCreate, current_user: dict = Depends(get_current_user)):
    customer_obj = Customer(**customer.model_dump())
    doc = customer_obj.model_dump()
    await db.customers.insert_one(doc)
    return customer_obj

@api_router.get("/customers", response_model=List[Customer])
async def get_customers(
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"phone": {"$regex": search, "$options": "i"}}
        ]
    
    customers = await db.customers.find(query, {"_id": 0}).sort("name", 1).to_list(1000)
    return customers

@api_router.get("/customers/{customer_id}", response_model=Customer)
async def get_customer(customer_id: str, current_user: dict = Depends(get_current_user)):
    customer = await db.customers.find_one({"id": customer_id}, {"_id": 0})
    if not customer:
        raise HTTPException(status_code=404, detail="Klienti nuk u gjet")
    return Customer(**customer)

@api_router.delete("/customers/{customer_id}")
async def delete_customer(customer_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.customers.delete_one({"id": customer_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Klienti nuk u gjet")
    return {"message": "Klienti u fshi me sukses"}

# ================== REPAIRS ROUTES ==================

@api_router.post("/repairs", response_model=Repair)
async def create_repair(repair: RepairCreate, current_user: dict = Depends(get_current_user)):
    # Get customer name
    customer = await db.customers.find_one({"id": repair.customer_id}, {"_id": 0})
    customer_name = customer["name"] if customer else "I panjohur"
    
    repair_obj = Repair(**repair.model_dump(), customer_name=customer_name)
    doc = repair_obj.model_dump()
    await db.repairs.insert_one(doc)
    return repair_obj

@api_router.get("/repairs", response_model=List[Repair])
async def get_repairs(
    status: Optional[str] = None,
    customer_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if status:
        query["status"] = status
    if customer_id:
        query["customer_id"] = customer_id
    
    repairs = await db.repairs.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return repairs

@api_router.put("/repairs/{repair_id}", response_model=Repair)
async def update_repair(
    repair_id: str,
    update: RepairUpdate,
    current_user: dict = Depends(get_current_user)
):
    update_data = {k: v for k, v in update.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.repairs.find_one_and_update(
        {"id": repair_id},
        {"$set": update_data},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Riparimi nuk u gjet")
    
    del result["_id"]
    return Repair(**result)

@api_router.delete("/repairs/{repair_id}")
async def delete_repair(repair_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.repairs.delete_one({"id": repair_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Riparimi nuk u gjet")
    return {"message": "Riparimi u fshi me sukses"}

# ================== STATS/REPORTS ROUTES ==================

@api_router.get("/stats/dashboard", response_model=DashboardStats)
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    
    # Calculate week and month dates
    now = datetime.now(timezone.utc)
    week_start = (now - timedelta(days=now.weekday())).strftime("%Y-%m-%d")
    month_start = now.strftime("%Y-%m-01")
    
    # Total sales today
    today_sales = await db.daily_sales.find({"date": today}, {"_id": 0}).to_list(1000)
    total_sales_today = sum(s.get("amount", 0) for s in today_sales)
    
    # Total sales this week
    week_sales = await db.daily_sales.find({"date": {"$gte": week_start}}, {"_id": 0}).to_list(1000)
    total_sales_week = sum(s.get("amount", 0) for s in week_sales)
    
    # Total sales this month
    month_sales = await db.daily_sales.find({"date": {"$gte": month_start}}, {"_id": 0}).to_list(1000)
    total_sales_month = sum(s.get("amount", 0) for s in month_sales)
    
    # Active repairs
    active_repairs = await db.repairs.count_documents({"status": {"$in": ["ne_pritje", "ne_progress"]}})
    
    # Completed repairs this month
    completed_repairs = await db.repairs.count_documents({
        "status": "perfunduar",
        "updated_at": {"$gte": month_start}
    })
    
    # Low stock items
    low_stock = await db.inventory.count_documents({"quantity": {"$lt": 5}})
    
    # Total customers
    total_customers = await db.customers.count_documents({})
    
    return DashboardStats(
        total_sales_today=total_sales_today,
        total_sales_week=total_sales_week,
        total_sales_month=total_sales_month,
        active_repairs=active_repairs,
        completed_repairs_month=completed_repairs,
        low_stock_items=low_stock,
        total_customers=total_customers
    )

@api_router.get("/stats/sales-by-category")
async def get_sales_by_category(
    period: str = "month",
    current_user: dict = Depends(get_current_user)
):
    now = datetime.now(timezone.utc)
    
    if period == "today":
        start_date = now.strftime("%Y-%m-%d")
    elif period == "week":
        start_date = (now - timedelta(days=now.weekday())).strftime("%Y-%m-%d")
    else:  # month
        start_date = now.strftime("%Y-%m-01")
    
    pipeline = [
        {"$match": {"date": {"$gte": start_date}}},
        {"$group": {"_id": "$category", "total": {"$sum": "$amount"}, "count": {"$sum": 1}}},
        {"$project": {"_id": 0, "category": "$_id", "total": 1, "count": 1}}
    ]
    
    results = await db.daily_sales.aggregate(pipeline).to_list(100)
    return results

@api_router.get("/stats/daily-sales")
async def get_daily_sales_stats(
    days: int = 7,
    current_user: dict = Depends(get_current_user)
):
    now = datetime.now(timezone.utc)
    start_date = (now - timedelta(days=days)).strftime("%Y-%m-%d")
    
    pipeline = [
        {"$match": {"date": {"$gte": start_date}}},
        {"$group": {"_id": "$date", "total": {"$sum": "$amount"}, "count": {"$sum": 1}}},
        {"$sort": {"_id": 1}},
        {"$project": {"_id": 0, "date": "$_id", "total": 1, "count": 1}}
    ]
    
    results = await db.daily_sales.aggregate(pipeline).to_list(100)
    return results

# ================== SERVICES ROUTES ==================

@api_router.post("/services", response_model=Service)
async def create_service(service: ServiceCreate, current_user: dict = Depends(get_current_user)):
    service_obj = Service(**service.model_dump())
    doc = service_obj.model_dump()
    await db.services.insert_one(doc)
    return service_obj

@api_router.get("/services", response_model=List[Service])
async def get_services(
    active_only: bool = False,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if active_only:
        query["is_active"] = True
    services = await db.services.find(query, {"_id": 0}).sort("name", 1).to_list(1000)
    return services

@api_router.put("/services/{service_id}", response_model=Service)
async def update_service(
    service_id: str,
    update: ServiceUpdate,
    current_user: dict = Depends(get_current_user)
):
    update_data = {k: v for k, v in update.model_dump().items() if v is not None}
    result = await db.services.find_one_and_update(
        {"id": service_id},
        {"$set": update_data},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Shërbimi nuk u gjet")
    del result["_id"]
    return Service(**result)

@api_router.delete("/services/{service_id}")
async def delete_service(service_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.services.delete_one({"id": service_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Shërbimi nuk u gjet")
    return {"message": "Shërbimi u fshi me sukses"}

# ================== WARRANTY ROUTES ==================

@api_router.post("/warranties", response_model=Warranty)
async def create_warranty(warranty: WarrantyCreate, current_user: dict = Depends(get_current_user)):
    warranty_data = warranty.model_dump()
    warranty_obj = Warranty(**warranty_data)
    
    # Calculate end date
    start = datetime.strptime(warranty_obj.start_date, "%Y-%m-%d")
    end = start + timedelta(days=warranty_obj.warranty_months * 30)
    warranty_obj.end_date = end.strftime("%Y-%m-%d")
    
    doc = warranty_obj.model_dump()
    await db.warranties.insert_one(doc)
    return warranty_obj

@api_router.get("/warranties", response_model=List[Warranty])
async def get_warranties(
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    if search:
        query["$or"] = [
            {"customer_name": {"$regex": search, "$options": "i"}},
            {"customer_phone": {"$regex": search, "$options": "i"}},
            {"warranty_number": {"$regex": search, "$options": "i"}},
            {"device_model": {"$regex": search, "$options": "i"}}
        ]
    warranties = await db.warranties.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return warranties

@api_router.get("/warranties/{warranty_id}", response_model=Warranty)
async def get_warranty(warranty_id: str, current_user: dict = Depends(get_current_user)):
    warranty = await db.warranties.find_one({"id": warranty_id}, {"_id": 0})
    if not warranty:
        raise HTTPException(status_code=404, detail="Garancia nuk u gjet")
    return Warranty(**warranty)

@api_router.delete("/warranties/{warranty_id}")
async def delete_warranty(warranty_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.warranties.delete_one({"id": warranty_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Garancia nuk u gjet")
    return {"message": "Garancia u fshi me sukses"}

# ================== HEALTH CHECK ==================

@api_router.get("/")
async def root():
    return {"message": "Servis Celularesh Muça API", "status": "running"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
