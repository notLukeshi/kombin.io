from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

TransactionKind = Literal["sold", "restock", "damaged", "adjustment", "return"]


class TransactionRead(BaseModel):
    id: int
    product_id: int
    product_name: str
    jan_code: str
    staff_id: int
    staff_name: str
    role_name: str
    transaction_type: TransactionKind
    quantity: int
    transaction_date: datetime
    notes: str | None


class TransactionCreate(BaseModel):
    product_id: int
    transaction_type: TransactionKind
    quantity: int = Field(gt=0)
    notes: str | None = None
