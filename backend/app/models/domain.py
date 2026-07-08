"""SQLModel mappings for the existing MariaDB schema."""

from datetime import datetime
from sqlmodel import Field, SQLModel


class StaffRole(SQLModel, table=True):
    __tablename__ = "staff_role"

    id: int | None = Field(default=None, primary_key=True)
    code: str
    name: str
    power_level: int = 10


class Staff(SQLModel, table=True):
    __tablename__ = "staff"

    id: int | None = Field(default=None, primary_key=True)
    role_id: int = Field(foreign_key="staff_role.id")
    employee_code: str
    first_name: str
    last_name: str
    password_hash: str
    is_active: bool = True
    created_at: datetime | None = None
    updated_at: datetime | None = None


class Category(SQLModel, table=True):
    __tablename__ = "category"

    id: int | None = Field(default=None, primary_key=True)
    code: str
    name: str


class Product(SQLModel, table=True):
    __tablename__ = "product"

    id: int | None = Field(default=None, primary_key=True)
    jan_code: str
    category_id: int = Field(foreign_key="category.id")
    name: str
    price_yen: int
    stock_quantity: int = 0
    description: str | None = None
    image_url: str | None = None
    is_active: bool = True
    created_at: datetime | None = None
    updated_at: datetime | None = None


class StockTransaction(SQLModel, table=True):
    __tablename__ = "stock_transaction"

    id: int | None = Field(default=None, primary_key=True)
    product_id: int = Field(foreign_key="product.id")
    staff_id: int = Field(foreign_key="staff.id")
    transaction_type: str
    quantity: int
    transaction_date: datetime | None = None
    notes: str | None = None
