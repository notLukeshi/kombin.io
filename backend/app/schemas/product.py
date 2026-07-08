from datetime import datetime

from pydantic import BaseModel


class CategoryRead(BaseModel):
    id: int
    code: str
    name: str


class ProductRead(BaseModel):
    id: int
    jan_code: str
    category_id: int
    category_name: str
    name: str
    price_yen: int
    stock_quantity: int
    description: str | None
    image_url: str | None
    is_active: bool
    created_at: datetime | None
    updated_at: datetime | None


class ProductCreate(BaseModel):
    jan_code: str
    category_id: int
    name: str
    price_yen: int
    stock_quantity: int = 0
    description: str | None = None
    image_url: str | None = None


class ProductUpdate(BaseModel):
    jan_code: str | None = None
    category_id: int | None = None
    name: str | None = None
    price_yen: int | None = None
    stock_quantity: int | None = None
    description: str | None = None
    image_url: str | None = None
    is_active: bool | None = None
