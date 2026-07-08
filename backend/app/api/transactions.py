"""Transaction endpoints."""

from fastapi import APIRouter, Depends
from sqlmodel import Session

from app.core.database import get_session
from app.core.dependencies import get_current_user, require_power
from app.schemas.auth import StaffUser
from app.schemas.transaction import TransactionCreate, TransactionRead
from app.services.transactions import create_transaction, list_transactions

router = APIRouter()


@router.get("/transactions")
def transactions(
    search: str = "",
    transaction_type: str | None = None,
    staff_id: int | None = None,
    limit: int = 100,
    offset: int = 0,
    session: Session = Depends(get_session),
    _: StaffUser = Depends(require_power(50)),
):
    items, total = list_transactions(session, search, transaction_type, staff_id, limit, offset)
    return {"items": items, "total": total, "limit": limit, "offset": offset}


@router.post("/transactions", response_model=TransactionRead | dict)
def create(payload: TransactionCreate, session: Session = Depends(get_session), user: StaffUser = Depends(get_current_user)):
    tx = create_transaction(session, user, payload)
    items, _ = list_transactions(session, limit=1, offset=0)
    return next((item for item in items if item.id == tx.id), {"id": tx.id})
