"""Staff management endpoints."""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlmodel import Session, select

from app.core.database import get_session
from app.core.dependencies import require_power
from app.core.security import hash_password
from app.models.domain import Staff, StaffRole, StockTransaction
from app.schemas.auth import StaffUser
from app.schemas.staff import RoleRead, StaffCreate, StaffRead, StaffUpdate

router = APIRouter()


@router.get("/roles", response_model=list[RoleRead])
def roles(session: Session = Depends(get_session), _: StaffUser = Depends(require_power(99))):
    return session.exec(select(StaffRole).order_by(StaffRole.power_level)).all()


@router.get("/staff", response_model=list[StaffRead])
def staff(session: Session = Depends(get_session), _: StaffUser = Depends(require_power(99))):
    rows = session.exec(
        select(Staff, StaffRole, func.count(StockTransaction.id))
        .join(StaffRole, Staff.role_id == StaffRole.id)
        .outerjoin(StockTransaction, StockTransaction.staff_id == Staff.id)
        .group_by(Staff.id, StaffRole.id)
        .order_by(Staff.is_active.desc(), Staff.id)
    ).all()
    return [
        StaffRead(
            id=s.id or 0,
            role_id=s.role_id,
            employee_code=s.employee_code,
            first_name=s.first_name,
            last_name=s.last_name,
            role_name=r.name,
            role_code=r.code,
            power_level=r.power_level,
            is_active=s.is_active,
            transaction_count=int(count or 0),
        )
        for s, r, count in rows
    ]


@router.post("/staff", response_model=StaffRead)
def create_staff(payload: StaffCreate, session: Session = Depends(get_session), _: StaffUser = Depends(require_power(99))):
    role = session.get(StaffRole, payload.role_id)
    if not role:
        raise HTTPException(status_code=404, detail="Role not found.")
    existing = session.exec(select(Staff).where(Staff.employee_code == payload.employee_code)).first()
    if existing:
        raise HTTPException(status_code=409, detail="Employee code already exists.")
    now = datetime.utcnow()
    staff_member = Staff(
        role_id=payload.role_id,
        employee_code=payload.employee_code,
        first_name=payload.first_name,
        last_name=payload.last_name,
        password_hash=hash_password(payload.password),
        is_active=True,
        created_at=now,
        updated_at=now,
    )
    session.add(staff_member)
    session.commit()
    session.refresh(staff_member)
    return StaffRead(
        id=staff_member.id or 0,
        role_id=staff_member.role_id,
        employee_code=staff_member.employee_code,
        first_name=staff_member.first_name,
        last_name=staff_member.last_name,
        role_name=role.name,
        role_code=role.code,
        power_level=role.power_level,
        is_active=staff_member.is_active,
        transaction_count=0,
    )


@router.patch("/staff/{staff_id}", response_model=dict)
def update_staff(staff_id: int, payload: StaffUpdate, session: Session = Depends(get_session), _: StaffUser = Depends(require_power(99))):
    staff_member = session.get(Staff, staff_id)
    if not staff_member:
        raise HTTPException(status_code=404, detail="Staff not found.")
    data = payload.model_dump(exclude_unset=True)
    employee_code = data.get("employee_code")
    if employee_code and employee_code != staff_member.employee_code:
        existing = session.exec(select(Staff).where(Staff.employee_code == employee_code, Staff.id != staff_id)).first()
        if existing:
            raise HTTPException(status_code=409, detail="Employee code already exists.")
    password = data.pop("password", None)
    for key, value in data.items():
        setattr(staff_member, key, value)
    if password:
        staff_member.password_hash = hash_password(password)
    staff_member.updated_at = datetime.utcnow()
    session.add(staff_member)
    session.commit()
    return {"ok": True}
