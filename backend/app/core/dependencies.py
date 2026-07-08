"""FastAPI authentication and RBAC dependencies."""

from typing import Annotated

from fastapi import Cookie, Depends, HTTPException, status
from sqlmodel import Session, select

from app.core.config import settings
from app.core.database import get_session
from app.core.security import verify_token
from app.models.domain import Staff, StaffRole
from app.schemas.auth import StaffUser


def _user_from_staff(staff: Staff, role: StaffRole) -> StaffUser:
    return StaffUser(
        id=staff.id or 0,
        employee_code=staff.employee_code,
        first_name=staff.first_name,
        last_name=staff.last_name,
        role_code=role.code,
        role_name=role.name,
        power_level=role.power_level,
    )


async def get_current_user(
    session: Annotated[Session, Depends(get_session)],
    session_cookie: str | None = Cookie(None, alias=settings.SESSION_COOKIE_NAME),
) -> StaffUser:
    if not session_cookie:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated.")
    payload = verify_token(session_cookie)
    staff_id = payload.get("sub") if payload else None
    if not staff_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid session.")

    statement = (
        select(Staff, StaffRole)
        .join(StaffRole, Staff.role_id == StaffRole.id)
        .where(Staff.id == int(staff_id), Staff.is_active == True)  # noqa: E712
    )
    result = session.exec(statement).first()
    if not result:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Inactive or missing staff account.")
    staff, role = result
    return _user_from_staff(staff, role)


def require_power(min_power_level: int):
    async def dependency(user: Annotated[StaffUser, Depends(get_current_user)]) -> StaffUser:
        if user.power_level < min_power_level:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
        return user

    return dependency
