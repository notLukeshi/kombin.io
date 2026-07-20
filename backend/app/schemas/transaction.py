from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, ValidationInfo, field_validator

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
    quantity: int = Field(ge=0)
    notes: str | None = None

    @field_validator("quantity")
    @classmethod
    def validate_quantity(cls, v: int, info: ValidationInfo) -> int:
        tx_type = info.data.get("transaction_type")
        if tx_type == "adjustment":
            if v < 0:
                raise ValueError("Adjustment quantity cannot be negative")
        elif v <= 0:
            raise ValueError("Quantity must be at least 1 for this movement type")
        return v
