"""Authentication routes."""

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlmodel import Session, select

from app.core.config import settings
from app.core.database import get_session
from app.core.dependencies import get_current_user
from app.core.security import create_access_token, verify_password
from app.models.domain import Staff, StaffRole
from app.schemas.auth import LoginRequest, LoginResponse, StaffUser

router = APIRouter()


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, response: Response, session: Session = Depends(get_session)):
    result = session.exec(
        select(Staff, StaffRole)
        .join(StaffRole, Staff.role_id == StaffRole.id)
        .where(Staff.employee_code == payload.employee_code, Staff.is_active == True)  # noqa: E712
    ).first()
    if not result:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials.")
    staff, role = result
    if not verify_password(payload.password, staff.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials.")

    token = create_access_token({"sub": str(staff.id), "power_level": role.power_level})
    response.set_cookie(
        settings.SESSION_COOKIE_NAME,
        token,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        httponly=settings.SESSION_COOKIE_HTTPONLY,
        secure=settings.SESSION_COOKIE_SECURE,
        samesite=settings.SESSION_COOKIE_SAMESITE,
    )
    user = StaffUser(
        id=staff.id or 0,
        employee_code=staff.employee_code,
        first_name=staff.first_name,
        last_name=staff.last_name,
        role_code=role.code,
        role_name=role.name,
        power_level=role.power_level,
    )
    return LoginResponse(user=user)


@router.get("/me", response_model=StaffUser)
def me(user: StaffUser = Depends(get_current_user)):
    return user


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(settings.SESSION_COOKIE_NAME)
    return {"ok": True}
