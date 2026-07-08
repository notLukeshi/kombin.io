"""Seed the minimum data needed for a usable development database."""

from datetime import datetime

from sqlalchemy import func
from sqlmodel import Session, select

from app.core.config import settings
from app.core.security import hash_password
from app.models.domain import Category, Staff, StaffRole


DEFAULT_ROLES = [
    {"code": "clerk", "name": "Clerk", "power_level": 10},
    {"code": "manager", "name": "Manager", "power_level": 50},
    {"code": "admin", "name": "Admin", "power_level": 99},
]

DEFAULT_CATEGORIES = [
    {"code": "rice_balls",      "name": "Rice Balls"},
    {"code": "steamed_buns",    "name": "Steamed Buns"},
    {"code": "fried_foods",     "name": "Fried Foods"},
    {"code": "instant_noodles", "name": "Instant Noodles"},
    {"code": "beverages",       "name": "Beverages"},
    {"code": "snacks_sweets",   "name": "Snacks & Sweets"},
    {"code": "pastries_bread",  "name": "Pastries & Bread"},
    {"code": "sandwiches",      "name": "Sandwiches"},
    {"code": "desserts",        "name": "Desserts"},
]


def seed_defaults(session: Session) -> None:
    for role_data in DEFAULT_ROLES:
        role = session.exec(select(StaffRole).where(StaffRole.code == role_data["code"])).first()
        if not role:
            session.add(StaffRole(**role_data))

    for category_data in DEFAULT_CATEGORIES:
        category = session.exec(select(Category).where(Category.code == category_data["code"])).first()
        if not category:
            session.add(Category(**category_data))

    session.commit()

    staff_count = session.exec(select(func.count(Staff.id))).one()
    if staff_count == 0:
        admin_role = session.exec(select(StaffRole).where(StaffRole.code == "admin")).one()
        now = datetime.utcnow()
        session.add(
            Staff(
                role_id=admin_role.id,
                employee_code=settings.INITIAL_ADMIN_EMPLOYEE_CODE,
                first_name=settings.INITIAL_ADMIN_FIRST_NAME,
                last_name=settings.INITIAL_ADMIN_LAST_NAME,
                password_hash=hash_password(settings.INITIAL_ADMIN_PASSWORD),
                is_active=True,
                created_at=now,
                updated_at=now,
            )
        )
        session.commit()
