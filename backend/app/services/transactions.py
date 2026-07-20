"""Stock transaction logic."""

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlmodel import Session, select

from app.models.domain import Product, Staff, StaffRole, StockTransaction
from app.schemas.auth import StaffUser
from app.schemas.transaction import TransactionCreate, TransactionRead


NEGATIVE_MOVEMENTS = {"sold", "damaged"}
POSITIVE_MOVEMENTS = {"restock", "return"}


def apply_stock_delta(product: Product, transaction_type: str, quantity: int) -> None:
    if transaction_type in NEGATIVE_MOVEMENTS:
        product.stock_quantity -= quantity
    elif transaction_type in POSITIVE_MOVEMENTS:
        product.stock_quantity += quantity
    elif transaction_type == "adjustment":
        # Adjustment reconciles system stock with a physical count. The provided
        # quantity becomes the new absolute stock level for the product.
        product.stock_quantity = quantity


def create_transaction(session: Session, user: StaffUser, payload: TransactionCreate) -> StockTransaction:
    if payload.transaction_type in {"damaged", "adjustment"} and user.power_level < 50:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="This movement requires Manager access.")

    product = session.get(Product, payload.product_id)
    if not product or not product.is_active:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    apply_stock_delta(product, payload.transaction_type, payload.quantity)
    tx = StockTransaction(
        product_id=payload.product_id,
        staff_id=user.id,
        transaction_type=payload.transaction_type,
        quantity=payload.quantity,
        notes=payload.notes,
    )
    session.add(product)
    session.add(tx)
    session.commit()
    session.refresh(tx)
    return tx


def list_transactions(
    session: Session,
    search: str = "",
    transaction_type: str | None = None,
    staff_id: int | None = None,
    limit: int = 100,
    offset: int = 0,
):
    filters = []
    if transaction_type:
        filters.append(StockTransaction.transaction_type == transaction_type)
    if staff_id:
        filters.append(StockTransaction.staff_id == staff_id)
    if search:
        term = f"%{search}%"
        filters.append((Product.name.like(term)) | (Product.jan_code.like(term)) | (StockTransaction.notes.like(term)))

    base = (
        select(StockTransaction, Product, Staff, StaffRole)
        .join(Product, StockTransaction.product_id == Product.id)
        .join(Staff, StockTransaction.staff_id == Staff.id)
        .join(StaffRole, Staff.role_id == StaffRole.id)
        .where(*filters)
    )
    count_base = (
        select(func.count(StockTransaction.id))
        .join(Product, StockTransaction.product_id == Product.id)
        .join(Staff, StockTransaction.staff_id == Staff.id)
        .where(*filters)
    )
    total = session.exec(count_base).one()
    rows = session.exec(base.order_by(StockTransaction.transaction_date.desc()).offset(offset).limit(limit)).all()
    return [
        TransactionRead(
            id=tx.id or 0,
            product_id=product.id or 0,
            product_name=product.name,
            jan_code=product.jan_code,
            staff_id=staff.id or 0,
            staff_name=f"{staff.first_name} {staff.last_name}",
            role_name=role.name,
            transaction_type=tx.transaction_type,
            quantity=tx.quantity,
            transaction_date=tx.transaction_date,
            notes=tx.notes,
        )
        for tx, product, staff, role in rows
    ], total
